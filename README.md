# pig-monkey.com

This is source of my [personal website](http://pig-monkey.com).

Search uses [Pagefind](https://pagefind.app/). To search a local build, index it first:

```bash
uv run pelican content
uv run python -m pagefind --site output
uv run pelican --listen
```
