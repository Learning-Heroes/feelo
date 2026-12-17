#!/usr/bin/env bash
# Watch the PRs of the tasks in flight and tell the agent that owns each one (decisions/0018).
# Also runs the checkpoint-1 bypass pass when the human switched it on (decisions/0021).
# Usage: scripts/pr-watch.sh [--once]      start-task.sh starts it (one for all tasks); Ctrl-C to leave. Polls every FACTORY_WATCH_SECS (default 60).
# No model, no tokens: gh + jq + herdr. It only reads GitHub and types a prompt into a herdr agent.
#   conflicts / CI failed / new comments -> the task's coordinator, detail in <worktree>/.factory-pr-event.md
#   opened / merged / closed             -> the orchestrator (Notion status, scripts/end-task.sh)
# Each event is sent once: the last state seen per PR lives in .git/factory-pr-state.json.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
main=$(git worktree list --porcelain | awk 'NR==1{print $2}')
root="${FACTORY_WORKTREES:-$(dirname "$main")/$(basename "$main")-worktrees}"
state="$(git rev-parse --path-format=absolute --git-common-dir)/factory-pr-state.json"
[ -f "$state" ] || echo '{}' > "$state"

# send <coordinator slug | orchestrator> <text>: type the text as a prompt into that agent's pane.
send() {
  if [ -n "${FACTORY_SEND:-}" ]; then "$FACTORY_SEND" "$1" "$2"; return; fi
  local agents ws pane
  agents=$(herdr agent list)
  if [ "$1" = orchestrator ]; then
    pane=$(jq -r '[.result.agents[] | select(.terminal_title_stripped == "feelo-orchestrator") | .pane_id][0] // empty' <<<"$agents")
  else
    ws=$(herdr workspace list | jq -r --arg s "$1" '[.result.workspaces[] | select(.label == $s) | .workspace_id][0] // empty')
    pane=$(jq -r --arg w "$ws" '[.result.agents[] | select(.workspace_id == $w) | .pane_id][0] // empty' <<<"$agents")
  fi
  [ -n "$pane" ] && herdr agent prompt "$pane" "$2" >/dev/null
}

# detail <slug> <pr> <title> <text>: write the event file the coordinator reads (git never sees it).
detail() {
  local wt="$root/$1"; [ -d "$wt" ] || return 1
  local excl; excl=$(git -C "$wt" rev-parse --path-format=absolute --git-path info/exclude)
  grep -qxF '.factory-pr-event.md' "$excl" 2>/dev/null || echo '.factory-pr-event.md' >> "$excl"
  printf '# PR #%s: %s\n\n%s\n' "$2" "$3" "$4" > "$wt/.factory-pr-event.md"
}

once() {
  local prs line
  # Checkpoint-1 bypass (decisions/0021): a no-op unless the human switched it on.
  bash "$(dirname "$0")/auto-approve.sh" 2>/dev/null | while read -r _ aslug aspec; do
    send "$aslug" "SPEC-AUTO-APPROVED $aspec: approved by the human's session switch, nobody read it. Read the file and go on."
  done
  prs=${FACTORY_PR_JSON:-$(gh pr list --state all --limit 40 --json number,headRefName,state,mergeable,url,title,statusCheckRollup,comments,reviews)}
  jq -c '.[] | select(.headRefName | startswith("feat/"))' <<<"$prs" | while read -r pr; do
    n=$(jq -r .number <<<"$pr"); slug=$(jq -r '.headRefName | ltrimstr("feat/")' <<<"$pr")
    [ -d "$root/$slug" ] || continue   # only the tasks in flight, not old PRs
    st=$(jq -r .state <<<"$pr"); url=$(jq -r .url <<<"$pr")
    seen=$(jq -c --arg n "$n" '.[$n] // {}' "$state")
    new=$seen
    # opened / merged / closed -> orchestrator, once each
    if [ "$st" = OPEN ] && [ "$(jq -r '.opened // false' <<<"$seen")" != true ]; then
      send orchestrator "PR-EVENT $slug opened #$n $url: set its Notion task to In review." && new=$(jq -c '.opened=true' <<<"$new")
    fi
    if [ "$st" = MERGED ] && [ "$(jq -r '.ended // false' <<<"$seen")" != true ]; then
      send orchestrator "PR-EVENT $slug merged #$n $url: set its Notion task to Deployed with MergedAt, then run scripts/end-task.sh $slug." && new=$(jq -c '.ended=true' <<<"$new")
    fi
    if [ "$st" = CLOSED ] && [ "$(jq -r '.ended // false' <<<"$seen")" != true ]; then
      send orchestrator "PR-EVENT $slug closed without merge #$n $url: tell the human; do not end the task." && new=$(jq -c '.ended=true' <<<"$new")
    fi
    # the rest only while the PR is open -> coordinator
    if [ "$st" = OPEN ]; then
      conflict=$(jq -r '.mergeable == "CONFLICTING"' <<<"$pr")
      if [ "$conflict" = true ] && [ "$(jq -r '.conflict // false' <<<"$seen")" != true ]; then
        detail "$slug" "$n" "conflicts with the base" "The PR cannot merge: it conflicts with its base. Follow section 6 (scripts/sync-base.sh)." \
          && send "$slug" "PR-EVENT #$n: conflicts with the base. Read .factory-pr-event.md and follow it." && new=$(jq -c '.conflict=true' <<<"$new")
      fi
      [ "$conflict" = false ] && new=$(jq -c '.conflict=false' <<<"$new")
      failed=$(jq -r '[.statusCheckRollup[]? | select(.conclusion == "FAILURE") | .name] | sort | join(", ")' <<<"$pr")
      if [ -n "$failed" ] && [ "$failed" != "$(jq -r '.ci // ""' <<<"$seen")" ]; then
        log=$(gh run list --branch "feat/$slug" --limit 1 --json databaseId -q '.[0].databaseId' 2>/dev/null \
              | xargs -I{} gh run view {} --log-failed 2>/dev/null | tail -60)
        detail "$slug" "$n" "CI failed" "Failed checks: $failed ($url/checks)

Tail of the failing log:

$log" && send "$slug" "PR-EVENT #$n: CI failed ($failed). Read .factory-pr-event.md and follow it." && new=$(jq -c --arg f "$failed" '.ci=$f' <<<"$new")
      fi
      [ -z "$failed" ] && new=$(jq -c '.ci=""' <<<"$new")
      # comments: issue comments + review bodies + inline comments, newer than the last one sent
      last=$(jq -r '.last // ""' <<<"$seen")
      items=$( { jq -r '(.comments[]?, .reviews[]?) | select((.body // "") != "") | "\(.createdAt // .submittedAt)\t\(.author.login)\t\(.body)"' <<<"$pr"
                 [ -z "${FACTORY_PR_JSON:-}" ] && gh api "repos/{owner}/{repo}/pulls/$n/comments" \
                   -q '.[] | "\(.created_at)\t\(.user.login)\t\(.path):\(.line // .original_line): \(.body)"' 2>/dev/null
               } | sort | awk -F'\t' -v l="$last" '$1 > l')
      if [ -n "$items" ]; then
        newest=$(cut -f1 <<<"$items" | tail -1)
        detail "$slug" "$n" "new review comments" "$(awk -F'\t' '{print "- " $2 ": " $3}' <<<"$items")" \
          && send "$slug" "PR-EVENT #$n: new comments. Read .factory-pr-event.md and follow it." && new=$(jq -c --arg t "$newest" '.last=$t' <<<"$new")
      fi
    fi
    [ "$new" != "$seen" ] && { tmp=$(mktemp); jq --arg n "$n" --argjson v "$new" '.[$n]=$v' "$state" > "$tmp" && mv "$tmp" "$state"; }
  done
}

if [ "${1:-}" = --once ]; then once; exit 0; fi
echo "pr-watch: every ${FACTORY_WATCH_SECS:-60}s, Ctrl-C to leave"
# One watcher for every task. It leaves when the last worktree is gone; start-task.sh brings it back.
while [ -n "$(ls -A "$root" 2>/dev/null)" ]; do once; sleep "${FACTORY_WATCH_SECS:-60}"; done
