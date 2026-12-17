#!/usr/bin/env bash
# Session bypass of checkpoint 1 (decisions/0021). Run by scripts/pr-watch.sh on every pass, never by an agent.
# Approves the draft spec of a task in flight only when ALL of this holds, checked by code:
#   - the human's switch is on and not expired (scripts/auto-approve-switch.sh)
#   - the task came from the Notion intake (`Origin: intake` in its .factory-task.md)
#   - the spec has no `Open:` line (an unknown a human must answer: that task is a BLOCKED, not a bypass)
#   - the estimate is at most FACTORY_AUTO_MAX_SP (default 5)
#   - the coordinator is stopped at the checkpoint (herdr: idle or done) and check-overlap says NO OVERLAP
# The record says `auto`, who set the switch and when. Prints `AUTO-APPROVED <slug> <spec>` per approval.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git rev-parse --show-toplevel)"
sw="$(git rev-parse --path-format=absolute --git-common-dir)/factory-auto-approve"
[ -f "$sw" ] && [ "$(cut -d' ' -f1 "$sw")" -gt "$(date +%s)" ] || exit 0
main=$(git worktree list --porcelain | awk 'NR==1{print $2}')
root="${FACTORY_WORKTREES:-$(dirname "$main")/$(basename "$main")-worktrees}"

waiting() {   # is the coordinator of <slug> stopped, waiting for a human?
  local s
  if [ -n "${FACTORY_AGENT_STATUS:-}" ]; then s="$FACTORY_AGENT_STATUS"
  else
    s=$(herdr workspace list | jq -r --arg l "$1" '[.result.workspaces[] | select(.label == $l) | .workspace_id][0] // empty' \
        | xargs -I{} sh -c "herdr agent list | jq -r --arg w {} '[.result.agents[] | select(.workspace_id == \$w) | .agent_status][0] // empty'")
  fi
  [ "$s" = idle ] || [ "$s" = done ]
}

for wt in "$root"/*/; do
  [ -d "$wt" ] || continue
  slug=$(basename "$wt")
  grep -q '^Origin: intake' "$wt/.factory-task.md" 2>/dev/null || continue
  for spec in "$wt"specs/*.md; do
    [ -f "$spec" ] || continue
    rel="specs/$(basename "$spec")"; [ "$rel" = specs/TEMPLATE.md ] && continue
    grep -q "^- Branch: \`feat/$slug\`" "$spec" || continue
    grep -q '^- Status: draft' "$spec" || continue
    grep -qE '^[-* ]*(\*\*)?Open:' "$spec" && continue
    sp=$(grep -m1 '^- Estimate:' "$spec" | grep -oE '[0-9]+ *SP' | head -1 | grep -oE '[0-9]+' || true)
    [ -n "$sp" ] && [ "$sp" -le "${FACTORY_AUTO_MAX_SP:-5}" ] || continue
    waiting "$slug" || continue
    (cd "$wt" && "$here/check-overlap.sh" "$rel" | grep -q '^NO OVERLAP') || continue
    by="auto (switch set by $(cut -d' ' -f2- "$sw")), $(date +%F), auto-approve"
    if (cd "$wt" && APPROVE_BY="$by" "$here/approve-spec.sh" "$rel" >/dev/null); then
      echo "AUTO-APPROVED $slug $rel"
    fi
  done
done
