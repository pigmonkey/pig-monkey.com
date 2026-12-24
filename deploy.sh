#!/bin/bash

cd "$(dirname "$0")"

git push silicon
git push github

uv run pelican content -s publishconf.py
uv run python -m pagefind --site output || exit 1

rsync -av --delete output/ havenaut.net:/var/www/pig-monkey.com/

cd "$OLDPWD"
