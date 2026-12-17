#!/usr/bin/env bash
# PreToolUse: an agent cannot approve a spec (decisions/0009). The human's /approve-spec runs outside tool calls.
# Exit 2 = blocked, stderr goes back to Claude.
set -euo pipefail

in=$(cat)
tool=$(jq -r '.tool_name // empty' <<<"$in")
deny() { echo "Blocked: only a human approves a spec, by saying so in the chat or typing /approve-spec <path> (decisions/0010)." >&2; exit 2; }

case "$tool" in
  Bash)
    cmd=$(jq -r '.tool_input.command // empty' <<<"$in")
    grep -q 'approve-spec\.sh' <<<"$cmd" && deny
    # The bypass switch (decisions/0021) is the human's: no agent turns it on, and none touches its file.
    grep -Eq 'auto-approve|factory-auto-approve' <<<"$cmd" \
      && { echo "Blocked: only a human turns the checkpoint-1 bypass on or off (decisions/0021)." >&2; exit 2; }
    grep -Eq 'gh +pr +(create|merge)' <<<"$cmd" \
      && { echo "Blocked: the PR is opened by scripts/open-pr.sh and merged by a human; no raw gh pr create or merge (decisions/0011)." >&2; exit 2; }
    ;;
  Edit|MultiEdit|Write)
    file=$(jq -r '.tool_input.file_path // empty' <<<"$in")
    case "$file" in
      *factory-auto-approve*|*/auto-approve*.sh)
        echo "Blocked: only a human changes the checkpoint-1 bypass (decisions/0021)." >&2; exit 2 ;;
      */specs/*.md|specs/*.md)
        jq -r '[.tool_input.new_string, .tool_input.content, (.tool_input.edits[]?.new_string)] | map(select(. != null)) | join("\n")' <<<"$in" \
          | grep -q 'Status: approved' && deny
        ;;
    esac
    ;;
esac
exit 0
