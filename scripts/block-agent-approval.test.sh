#!/usr/bin/env bash
# Self-check for the hook that stops agents from approving a spec. Run: bash scripts/block-agent-approval.test.sh
set -euo pipefail
h="$(dirname "$0")/../.claude/hooks/block-agent-approval.sh"
code() { printf '%s' "$1" | "$h" >/dev/null 2>&1 && echo 0 || echo $?; }
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"scripts/approve-spec.sh specs/x.md"}}')" = 2 ]
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"pnpm test"}}')" = 0 ]
[ "$(code '{"tool_name":"Edit","tool_input":{"file_path":"/r/specs/a.md","new_string":"- Status: approved"}}')" = 2 ]
[ "$(code '{"tool_name":"Write","tool_input":{"file_path":"/r/specs/a.md","content":"- Status: draft"}}')" = 0 ]
[ "$(code '{"tool_name":"MultiEdit","tool_input":{"file_path":"/r/specs/a.md","edits":[{"new_string":"Status: approved"}]}}')" = 2 ]
[ "$(code '{"tool_name":"Edit","tool_input":{"file_path":"/r/src/a.ts","new_string":"Status: approved"}}')" = 0 ]
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"scripts/open-pr.sh specs/x.md"}}')" = 0 ]
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"gh pr create --title x"}}')" = 2 ]
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"gh pr merge 3"}}')" = 2 ]
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"gh pr view 3"}}')" = 0 ]
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"scripts/auto-approve-switch.sh on"}}')" = 2 ]
[ "$(code '{"tool_name":"Bash","tool_input":{"command":"echo 1 > .git/factory-auto-approve"}}')" = 2 ]
[ "$(code '{"tool_name":"Write","tool_input":{"file_path":"/r/.git/factory-auto-approve","content":"1"}}')" = 2 ]
[ "$(code '{"tool_name":"Edit","tool_input":{"file_path":"/r/scripts/auto-approve.sh","new_string":"x"}}')" = 2 ]
echo "block-agent-approval: ok"
