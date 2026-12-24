const pageSize = Number(document.querySelector("#search-script").dataset.pageSize);
const status = document.querySelector("#search-status");
const params = new URLSearchParams(location.search);
const query = params.get("q")?.trim();
const requestedPage = Math.max(1, parseInt(params.get("page"), 10) || 1);

function element(tag, properties, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

function renderResult({ url, meta, excerpt, content }) {
  // Pagefind escapes excerpts, adding only <mark>.
  const text = element("div", { innerHTML: excerpt });
  const plain = text.textContent.trim();
  if (!content.trim().startsWith(plain)) text.prepend("... ");
  if (!plain.endsWith(".")) text.append(" ...");
  const title = element("div", {}, element("a", { href: url, textContent: meta.title }));
  return element("div", { className: "search-result" }, title, text);
}

function renderPages(page, count) {
  const link = (number, label = number) =>
    element("li", {}, element("a", { href: `?${new URLSearchParams({ q: query, page: number })}` }, label));
  const first = page <= 3 ? 1 : page - 1;
  const items = [];
  if (page > 1) items.push(link(page - 1, "<"));
  for (let number = first; number <= Math.min(first + 2, count); number++) {
    items.push(number === page ? element("li", { ariaCurrent: "page" }, number) : link(number));
  }
  if (page < count) items.push(link(page + 1, ">"));
  return items;
}

async function search() {
  const start = performance.now();
  const pagefind = await import("/pagefind/pagefind.js");
  await pagefind.options({ excerptLength: 25 });
  const { results } = await pagefind.search(query);
  const pages = Math.ceil(results.length / pageSize);
  const page = Math.min(requestedPage, pages);
  const shown = await Promise.all(
    results.slice((page - 1) * pageSize, page * pageSize).map((result) => result.data()),
  );
  const seconds = ((performance.now() - start) / 1000).toFixed(2);

  if (!results.length) {
    status.textContent = "Nothing found.";
    return;
  }
  const count = results.length === 1 ? "1 result" : `${results.length.toLocaleString("en")} results`;
  status.textContent = `${count} (${seconds} seconds)`;
  document.querySelector("#search-results").append(...shown.map(renderResult));
  if (pages > 1) document.querySelector("#search-pages").append(...renderPages(page, pages));
}

if (query) {
  document.querySelector("#search-input").value = query;
  search().catch((error) => {
    console.error(error);
    status.textContent = "Search failed.";
  });
}
