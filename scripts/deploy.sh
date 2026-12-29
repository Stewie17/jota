#!/usr/bin/env bash
# Baut Jota und lädt dist/ in den Zweig gh-pages. Der Zweig enthält nur das jeweils letzte Ergebnis.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo 'Erst alle Änderungen speichern (git commit).' >&2; exit 1; }
npm run build
remote=$(git remote get-url origin); rev=$(git rev-parse --short HEAD)
name=$(git config user.name); mail=$(git config user.email)
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp -r dist/. "$tmp"; touch "$tmp/.nojekyll"
git -C "$tmp" init -q -b gh-pages
git -C "$tmp" add -A
git -C "$tmp" -c user.name="$name" -c user.email="$mail" commit -q -m "Jota $rev"
git -C "$tmp" push -q --force "$remote" gh-pages
echo "Hochgeladen: $rev"
