#!/usr/bin/env bash
# Remove a task's worktree once its PR is merged or closed (decisions/0013).
# Usage: scripts/end-task.sh <slug>
# git itself refuses a worktree with uncommitted work, and this never forces it. The branch is kept.
set -euo pipefail
slug="${1:-}"
[[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || { echo "REFUSED: give the task slug."; exit 1; }
cd "$(git rev-parse --show-toplevel)"
main=$(git worktree list --porcelain | awk 'NR==1{print $2}')
path="${FACTORY_WORKTREES:-$(dirname "$main")/$(basename "$main")-worktrees}/$slug"
[ -d "$path" ] || { echo "REFUSED: no worktree at $path (never started, or already closed)."; exit 1; }
branch=$(git -C "$path" branch --show-current)
if err=$(git worktree remove "$path" 2>&1); then
  echo "REMOVED: $path (branch $branch kept)"
  # Inside herdr, also close the task's space (its label is the slug).
  if [ "${HERDR_ENV:-}" = 1 ] && command -v herdr >/dev/null && command -v jq >/dev/null; then
    herdr workspace list | jq -r --arg s "$slug" '.result.workspaces[] | select(.label == $s) | .workspace_id' |
      while read -r id; do herdr workspace close "$id" >/dev/null; done
  fi
else
  echo "REFUSED: ${err//$'\n'/ }"; exit 1
fi
