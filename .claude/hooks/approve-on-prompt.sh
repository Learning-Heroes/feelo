#!/usr/bin/env bash
# UserPromptSubmit: when the human's whole message is "aprobada" (optionally followed by a spec path),
# approve that spec. It runs on the human's message, outside any agent tool call (decisions/0010).
set -euo pipefail

in=$(cat)
prompt=$(jq -r '.prompt // empty' <<<"$in")
norm=$(printf '%s' "$prompt" | tr '[:upper:]' '[:lower:]' | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')
re='^(aprobada|apruebo|aprobado|approved|approve)([[:space:]]+(specs/[a-z0-9-]+\.md))?[.!]*$'
[[ "$norm" =~ $re ]] || exit 0

cd "${CLAUDE_PROJECT_DIR:-.}"
spec="${BASH_REMATCH[3]:-}"
if [ -z "$spec" ]; then
  drafts=()
  for f in specs/*.md; do
    [ "$f" = specs/TEMPLATE.md ] && continue
    grep -q '^- Status: draft' "$f" && drafts+=("$f")
  done
  if [ "${#drafts[@]}" -eq 1 ]; then
    spec="${drafts[0]}"
  elif [ "${#drafts[@]}" -eq 0 ]; then
    msg="The human said \"$prompt\" but no spec is in draft. Tell them in one line; approve nothing."
  else
    msg="The human said \"$prompt\" but several specs are in draft: ${drafts[*]}. Ask which one: they answer \"aprobada specs/<slug>.md\". Approve nothing."
  fi
fi

if [ -n "$spec" ]; then
  out=$(scripts/approve-spec.sh "$spec" 2>&1 || true)
  msg="The human approved by typing \"$prompt\". Result: $out. If it starts with APPROVED or ALREADY APPROVED: read the spec, check its Status line says approved, and go to step 7 (worker loop) at once with that path. Do not ask again and do not summarise the spec. If it starts with REFUSED: say why in one line and stop."
fi

jq -n --arg m "$msg" '{hookSpecificOutput: {hookEventName: "UserPromptSubmit", additionalContext: $m}}'
