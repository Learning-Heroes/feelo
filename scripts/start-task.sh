#!/usr/bin/env bash
# Start one task in its own git worktree and branch, and launch its coordinator there (decisions/0013).
# Usage: scripts/start-task.sh <slug> <base-branch> <task-file | - (task text on stdin)>
# Inside a herdr pane it opens a new pane in the worktree and starts the coordinator in it; anywhere else it
# prints the command to run. It never touches the current checkout, never copies .env, never pushes.
set -euo pipefail
refuse() { echo "REFUSED: $*"; exit 1; }

slug="${1:-}"; base="${2:-}"; task="${3:-}"
[[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || refuse "slug must be lowercase words joined by hyphens (got '$slug')."
if [ "$task" = "-" ]; then   # the task text on stdin (the orchestrator has no Write tool)
  tf=$(mktemp); trap 'rm -f "$tf"' EXIT; cat > "$tf"; task="$tf"
  [ -s "$task" ] || refuse "empty task text."
fi
[ -f "$task" ] || refuse "task file '$task' does not exist."
task="$(cd "$(dirname "$task")" && pwd)/$(basename "$task")"

cd "$(git rev-parse --show-toplevel)"
git rev-parse --verify -q "$base^{commit}" >/dev/null || refuse "base branch '$base' does not exist."
# A worktree only sees what is committed in its base: without the coordinator there, the pane would fail.
git cat-file -e "$base:.claude/agents/feelo-coordinator.md" 2>/dev/null \
  || refuse "base '$base' has no .claude/agents/feelo-coordinator.md. Merge the factory into that base, or name a base that has it."

main=$(git worktree list --porcelain | awk 'NR==1{print $2}')
root="${FACTORY_WORKTREES:-$(dirname "$main")/$(basename "$main")-worktrees}"
path="$root/$slug"; branch="feat/$slug"
[ ! -e "$path" ] || refuse "$path already exists."
git show-ref -q "refs/heads/$branch" && refuse "branch $branch already exists."

# The tasks in flight are capped: the cost multiplies with every one of them (decisions/0013).
mkdir -p "$root"
real=$(cd "$root" && pwd -P)   # git reports real paths (macOS: /var is /private/var)
max="${FACTORY_MAX:-3}"
active=$(git worktree list --porcelain | grep -c "^worktree $real/" || true)
[ "$active" -lt "$max" ] || refuse "$active tasks already in flight (limit $max, FACTORY_MAX). Finish or close one first."

git worktree add -q -b "$branch" "$path" "$base"

# The task travels in a file that git never sees.
excl=$(git -C "$path" rev-parse --path-format=absolute --git-path info/exclude)
grep -qxF '.factory-task.md' "$excl" 2>/dev/null || echo '.factory-task.md' >> "$excl"
{ echo "Base: $base"; echo "Branch: $branch"; echo; cat "$task"; } > "$path/.factory-task.md"

if [ -z "${FACTORY_SKIP_INSTALL:-}" ]; then
  (cd "$path" && pnpm install --frozen-lockfile >/dev/null 2>&1) \
    || refuse "pnpm install failed in $path (the worktree is kept; remove it with scripts/end-task.sh $slug)."
fi

cmd="claude --agent feelo-coordinator 'Run the task in .factory-task.md.'"
if [ "${HERDR_ENV:-}" = 1 ] && command -v herdr >/dev/null && command -v jq >/dev/null; then
  # Each task is its own space in herdr's sidebar (not a split of the orchestrator's pane).
  out=$(herdr workspace create --cwd "$path" --label "$slug" --no-focus)
  ws=$(jq -r '[.. | .workspace_id? // empty][0] // empty' <<<"$out")
  [ -n "$ws" ] || refuse "herdr returned no workspace id (the worktree is kept at $path)."
  pane=$(jq -r '[.. | .pane_id? // empty][0] // empty' <<<"$out")
  [ -n "$pane" ] || pane=$(herdr pane list --workspace "$ws" | jq -r '[.. | .pane_id? // empty][0] // empty')
  [ -n "$pane" ] || refuse "herdr returned no pane in workspace $ws (the worktree is kept at $path)."
  herdr pane run "$pane" "$cmd" >/dev/null
  # One PR watcher for all tasks (decisions/0018): start it if it is not running.
  pidf=$(git rev-parse --path-format=absolute --git-common-dir)/factory-pr-watch.pid
  if [ -x "$main/scripts/pr-watch.sh" ] && ! kill -0 "$(cat "$pidf" 2>/dev/null)" 2>/dev/null; then
    (cd "$main" && nohup scripts/pr-watch.sh >"$root/.pr-watch.log" 2>&1 & echo $! > "$pidf")
  fi
  echo "STARTED: $branch in $path (herdr space $slug, pane $pane)"
else
  echo "STARTED: $branch in $path"
  echo "LAUNCH: cd $path && $cmd"
fi
