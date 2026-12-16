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
if err=$(git worktree remove "$path" 2>&1); then
  echo "REMOVED: $path (branch feat/$slug kept)"
else
  echo "REFUSED: ${err//$'\n'/ }"; exit 1
fi
