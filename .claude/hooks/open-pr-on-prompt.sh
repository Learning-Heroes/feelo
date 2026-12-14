#!/usr/bin/env bash
# UserPromptSubmit: when the human's short message asks to open the PR ("abre la PR", "abre la PR contra staging"),
# run the delivery script. It runs on the human's message, outside any agent tool call (decisions/0011).
set -euo pipefail

in=$(cat)
prompt=$(jq -r '.prompt // empty' <<<"$in")
norm=$(printf '%s' "$prompt" | tr '[:upper:]' '[:lower:]' | tr '\n' ' ' | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')

# Guards: short, no question, an "open" word and a "PR" word, no negation or condition.
[ "${#norm}" -le 90 ] || exit 0
[[ "$norm" != *\?* && "$norm" != *¿* ]] || exit 0
b='(^|[^a-záéíóúñ])'; e='([^a-záéíóúñ]|$)'
[[ "$norm" =~ ${b}(abre|abrela|abrelo|abrir|crea|crearla|open)${e} ]] || exit 0
[[ "$norm" =~ ${b}(pr|pull request|pull-request)${e} ]] || exit 0
[[ "$norm" =~ ${b}(no|sin|antes|cuando|si|todavía|aún|falta|pendiente)${e} ]] && exit 0

cd "${CLAUDE_PROJECT_DIR:-.}"
args=()
[[ "$norm" =~ (specs/[a-z0-9-]+\.md) ]] && args+=("${BASH_REMATCH[1]}")
if [[ "$norm" =~ contra[[:space:]]+([a-z0-9._/-]+) ]]; then
  [ "${#args[@]}" -eq 0 ] && args+=("")
  args+=("${BASH_REMATCH[1]}")
fi

out=$(scripts/open-pr.sh ${args[@]+"${args[@]}"} 2>&1 || true)
msg="The human asked to open the PR by saying \"$prompt\". Result: $out. If it starts with OPENED: answer with the URL, the base and what was committed, and say that merging is the human's decision. Do not summarise the change. If it starts with REFUSED or FAILED: say why in one line and stop; do not retry and do not run git or gh yourself."
jq -n --arg m "$msg" '{hookSpecificOutput: {hookEventName: "UserPromptSubmit", additionalContext: $m}}'
