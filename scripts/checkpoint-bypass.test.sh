#!/usr/bin/env bash
# The checkpoint-1 bypass approves only when every guard holds (decisions/0021). Run: bash scripts/checkpoint-bypass.test.sh
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
cd "$d" && git init -q repo && cd repo && git commit -q --allow-empty -m init
export FACTORY_WORKTREES="$d/wt" FACTORY_AGENT_STATUS=idle
git worktree add -q -b feat/demo "$d/wt/demo"
wt="$d/wt/demo"; mkdir -p "$wt/specs"; sw="$(git rev-parse --path-format=absolute --git-common-dir)/factory-auto-approve"
spec() { printf '# Spec\n\n- Task: x\n- Branch: `feat/demo`\n- Estimate: %s SP\n- Status: draft <!-- c -->\n\n## Risks\n%s\n' "${1:-3}" "${2:-Assumption: a name.}" > "$wt/specs/demo.md"; }
task() { printf 'Base: origin/main\n%s\n\nthe task\n' "${1-Origin: intake}" > "$wt/.factory-task.md"; }
on() { echo "$(( $(date +%s) + 3600 )) Tester, 2026-01-01 00:00" > "$sw"; }
run() { bash "$here/auto-approve.sh"; }
none() { [ -z "$(run)" ] || { echo "approved when it must not: $1"; exit 1; }; grep -q 'Status: draft' "$wt/specs/demo.md" || { echo "spec changed: $1"; exit 1; }; }

spec; task
none "switch off"
on
spec 3 'Open: which copy?'; none "open question"
spec 8; none "estimate above the cap"
spec; task ""; none "task not from the intake"
task; FACTORY_AGENT_STATUS=working none "coordinator still working"
echo "$(( $(date +%s) - 10 )) Tester, old" > "$sw"; none "switch expired"

on; spec; task
[ "$(run)" = "AUTO-APPROVED demo specs/demo.md" ] || { echo "did not approve"; exit 1; }
grep -q '^- Status: approved$' "$wt/specs/demo.md"
grep -q '^- Approved-by: auto (switch set by Tester, 2026-01-01 00:00)' "$wt/specs/demo.md" || { echo "no auto record"; exit 1; }
[ -z "$(run)" ] || { echo "approved twice"; exit 1; }
echo "checkpoint-bypass: ok"
