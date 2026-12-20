#!/usr/bin/env bash
# Usage: ./scripts/release.sh <exercise> <folder>
# Creates the tag/release and adds the exercise link to the README.
set -euo pipefail

# Adds "row" to the "### chapter" section of the README, keeping the
# exercises in numeric order (or creates the section before "## Layout").
add_row() {
  local chapter="$1" row="$2" mode
  if grep -qxF "### $chapter" README.md; then
    mode=append
  else
    mode=create
  fi
  awk -v h="$chapter" -v row="$row" -v mode="$mode" '
    # "- [1.10.](...)" -> 1010, so 1.10 sorts after 1.9
    function ver(s,    t, a) {
      t = substr(s, index(s, "[") + 1)
      split(t, a, ".")
      return a[1] * 1000 + a[2]
    }
    mode == "create" && $0 == "## Layout" {
      print "### " h
      print ""
      print row
      print ""
      print $0
      next
    }
    mode == "append" && $0 == "### " h {
      print $0
      in_chapter = 1
      next
    }
    in_chapter && /^#/ {
      if (!done) print row
      print ""
      in_chapter = 0
      print $0
      next
    }
    in_chapter && /^$/ {
      blanks++
      next
    }
    in_chapter {
      for (i = 0; i < blanks; i++) print ""
      blanks = 0
      if (!done && /^- \[/ && ver($0) > ver(row)) {
        print row
        done = 1
      }
      print $0
      next
    }
    { print }
    END {
      if (in_chapter && !done) print row
    }
  ' README.md > README.tmp
  mv README.tmp README.md
}

[ $# -eq 2 ] || { echo "Usage: $0 <exercise> <folder>" >&2; exit 1; }
ex="$1"
dir="${2%/}"
cd "$(dirname "$0")/.."

[[ "$ex" =~ ^[0-9]+\.[0-9]+$ ]] || { echo "Invalid exercise: $ex" >&2; exit 1; }
[ -d "$dir" ] || { echo "Folder $dir does not exist" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "There are uncommitted changes" >&2; exit 1; }
command -v gh >/dev/null || { echo "GitHub CLI (gh) is missing" >&2; exit 1; }
gh auth status >/dev/null
if git rev-parse -q --verify "refs/tags/$ex" >/dev/null; then
  echo "Tag $ex already exists" >&2; exit 1
fi

repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
chapter="Chapter $(( ${ex%%.*} + 1 ))"
row="- [$ex.](https://github.com/$repo/tree/$ex/$dir)"
add_row "$chapter" "$row"

git commit -qm "Exercise $ex" README.md
git tag "$ex"
git push -q origin HEAD
git push -q origin "refs/tags/$ex"
gh release create "$ex" --target "$(git rev-parse HEAD)" --title "$ex" --notes "Exercise $ex"
