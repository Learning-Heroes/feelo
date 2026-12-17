#!/usr/bin/env bash
# pr-watch sends each PR event once, to the right agent. Fixtures replace gh and herdr.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
cd "$d" && git init -q repo && cd repo && git commit -q --allow-empty -m init
export FACTORY_WORKTREES="$d/wt"; git worktree add -q -b feat/demo "$d/wt/demo"
printf '#!/bin/sh\necho "$1 | $2" >> "%s/sent"\n' "$d" > "$d/send"; chmod +x "$d/send"; export FACTORY_SEND="$d/send"
run() { FACTORY_PR_JSON="$1" "$here/pr-watch.sh" --once; }
pr() { echo "[{\"number\":7,\"headRefName\":\"feat/demo\",\"url\":\"u\",\"title\":\"t\",\"state\":\"$1\",\"mergeable\":\"$2\",\"statusCheckRollup\":$3,\"comments\":$4,\"reviews\":[]}]"; }
fail='[{"name":"lint","conclusion":"FAILURE"}]'; none='[]'
c='[{"body":"rename x","createdAt":"2026-01-01T00:00:00Z","author":{"login":"bot"}}]'

run "$(pr OPEN MERGEABLE "$none" "$none")"; run "$(pr OPEN MERGEABLE "$none" "$none")"
[ "$(grep -c 'orchestrator | PR-EVENT demo opened' "$d/sent")" = 1 ] || { echo "opened not sent exactly once"; exit 1; }
run "$(pr OPEN CONFLICTING "$fail" "$c")"; run "$(pr OPEN CONFLICTING "$fail" "$c")"
for k in conflicts 'CI failed' 'new comments'; do
  [ "$(grep -c "^demo | PR-EVENT #7: .*$k" "$d/sent")" = 1 ] || { echo "$k not sent exactly once"; exit 1; }
done
grep -q 'rename x' "$d/wt/demo/.factory-pr-event.md" || { echo "comment text not in the event file"; exit 1; }
run "$(pr MERGED UNKNOWN "$none" "$none")"; run "$(pr MERGED UNKNOWN "$none" "$none")"
[ "$(grep -c 'orchestrator | PR-EVENT demo merged' "$d/sent")" = 1 ] || { echo "merged not sent exactly once"; exit 1; }
echo "pr-watch: ok"
