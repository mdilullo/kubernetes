#!/usr/bin/env bash
# Uso: ./scripts/release.sh <ejercicio> <carpeta>
# Agrega el link al README, commitea, pushea y crea el release.
set -euo pipefail

[ $# -eq 2 ] || { echo "Uso: $0 <ejercicio> <carpeta>" >&2; exit 1; }
ex="$1"
dir="${2%/}"
cd "$(dirname "$0")/.."

[[ "$ex" =~ ^[0-9]+\.[0-9]+$ ]] || { echo "Ejercicio inválido: $ex" >&2; exit 1; }
[ -d "$dir" ] || { echo "No existe la carpeta $dir" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "Hay cambios sin commitear" >&2; exit 1; }
command -v gh >/dev/null || { echo "Falta GitHub CLI (gh)" >&2; exit 1; }
gh auth status >/dev/null
if git rev-parse -q --verify "refs/tags/$ex" >/dev/null; then
  echo "El tag $ex ya existe" >&2; exit 1
fi

repo="$(gh repo view --json url --jq .url)"
row="| $ex | [$dir]($repo/tree/$ex/$dir) |"
awk -v row="$row" '$0 == "<!-- ejercicios -->" { print row } { print }' README.md > README.tmp
mv README.tmp README.md

git commit -qm "Ejercicio $ex" README.md
git push -q origin HEAD
gh release create "$ex" --target "$(git rev-parse HEAD)" --title "$ex" --notes "Ejercicio $ex"
