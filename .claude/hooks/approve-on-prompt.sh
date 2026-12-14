#!/usr/bin/env bash
# UserPromptSubmit: when the human's short message says a spec is approved ("spec de google aprobada",
# "queda aprobada", "aprobada specs/x.md"), approve that spec. It runs on the human's message, outside
# any agent tool call (decisions/0010).
set -euo pipefail

in=$(cat)
prompt=$(jq -r '.prompt // empty' <<<"$in")
norm=$(printf '%s' "$prompt" | tr '[:upper:]' '[:lower:]' | tr '\n' ' ' | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')

# Guards: short, no question, an approval word, no negation or condition.
[ "${#norm}" -le 90 ] || exit 0
[[ "$norm" != *\?* && "$norm" != *¿* ]] || exit 0
[[ "$norm" =~ (^|[^a-záéíóúñ])(aprobada|aprobado|apruebo|aprueba|aprobar|approved|approve)([^a-záéíóúñ]|$) ]] || exit 0
[[ "$norm" =~ (^|[^a-záéíóúñ])(no|sin|antes|cuando|si|todavía|aún|falta|pendiente)([^a-záéíóúñ]|$) ]] && exit 0

cd "${CLAUDE_PROJECT_DIR:-.}"
spec=""; msg=""
if [[ "$norm" =~ (specs/[a-z0-9-]+\.md) ]]; then
  spec="${BASH_REMATCH[1]}"
else
  drafts=()
  for f in specs/*.md; do
    [ "$f" = specs/TEMPLATE.md ] && continue
    grep -q '^- Status: draft' "$f" && drafts+=("$f")
  done
  if [ "${#drafts[@]}" -eq 0 ]; then
    msg="The human said \"$prompt\" but no spec is in draft. Tell them in one line; approve nothing."
  else
    # Drafts whose slug shares a word (4+ letters) with the message.
    matches=()
    for f in "${drafts[@]}"; do
      slug=$(basename "$f" .md)
      for w in ${slug//-/ }; do
        if [ "${#w}" -ge 4 ] && [[ " ${norm//[^a-z0-9áéíóúñ]/ } " == *" $w "* ]]; then matches+=("$f"); break; fi
      done
    done
    if [ "${#matches[@]}" -eq 1 ]; then spec="${matches[0]}"
    elif [ "${#matches[@]}" -eq 0 ] && [ "${#drafts[@]}" -eq 1 ]; then spec="${drafts[0]}"
    else msg="The human said \"$prompt\" but it is not clear which spec: drafts are ${drafts[*]}. Ask which one; they can answer with its path. Approve nothing."
    fi
  fi
fi

if [ -n "$spec" ]; then
  out=$(scripts/approve-spec.sh "$spec" 2>&1 || true)
  msg="The human approved by saying \"$prompt\". Result: $out. If it starts with APPROVED or ALREADY APPROVED: read the spec, check its Status line says approved, and go to step 7 (worker loop) at once with that path. Do not ask again and do not summarise the spec. If it starts with REFUSED: say why in one line and stop."
fi

jq -n --arg m "$msg" '{hookSpecificOutput: {hookEventName: "UserPromptSubmit", additionalContext: $m}}'
