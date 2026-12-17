#!/usr/bin/env bash
# Bring the base into the task's branch (decisions/0017). Merge, never rebase: the push never needs force.
# Usage: scripts/sync-base.sh <base>              fetch + merge origin/<base>
#        scripts/sync-base.sh <base> --continue   after the worker resolved: check, commit the merge, push
# Lines: SYNCED (merged and pushed) · CONFLICT <file> (left in the tree, exit 1) · REFUSED (exit 1).
set -euo pipefail
refuse() { echo "REFUSED: $*"; exit 1; }
cd "$(git rev-parse --show-toplevel)"

base="${1:-}"; base="${base#origin/}"; mode="${2:-}"
[ -n "$base" ] || refuse "give the base branch."
branch=$(git branch --show-current)
case "$branch" in main|staging|"") refuse "you are on '${branch:-detached HEAD}', not a task branch." ;; esac

push() { if git rev-parse -q --verify '@{u}' >/dev/null; then git push -q; fi; }   # no upstream yet: open-pr.sh pushes

if [ "$mode" = --continue ]; then
  git rev-parse -q --verify MERGE_HEAD >/dev/null || refuse "no merge in progress."
  files=$(git diff --name-only --diff-filter=U)
  [ -n "$files" ] && left=$(grep -nE '^(<<<<<<<|=======|>>>>>>>)( |$)' $files || true) \
    && [ -n "$left" ] && refuse "conflict markers left: ${left//$'\n'/ | }"
  [ -n "$files" ] && git add -- $files
  git commit -q --no-edit
  push; echo "SYNCED: $branch merged origin/$base"; exit 0
fi

[ -z "$(git status --porcelain --untracked-files=no)" ] || refuse "uncommitted changes in the tree: deliver or discard them first."
git fetch -q origin "$base"
if git merge -q --no-edit "origin/$base" >/dev/null 2>&1; then
  push; echo "SYNCED: $branch merged origin/$base"; exit 0
fi
files=$(git diff --name-only --diff-filter=U)
[ -n "$files" ] || { git merge --abort; refuse "merge failed without conflicts; aborted."; }
while read -r f; do echo "CONFLICT $f"; done <<<"$files"
exit 1
