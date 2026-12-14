#!/usr/bin/env bash
# Self-check for the hook that opens the PR when the human says so, with a stub of the delivery script.
# Run: bash scripts/open-pr-on-prompt.test.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
mkdir -p "$t/scripts"
printf '#!/usr/bin/env bash\necho "OPENED: stub args=[$*]"\n' > "$t/scripts/open-pr.sh"; chmod +x "$t/scripts/open-pr.sh"
run() { printf '{"prompt":%s}' "$(jq -Rn --arg p "$1" '$p')" | CLAUDE_PROJECT_DIR="$t" "$root/.claude/hooks/open-pr-on-prompt.sh"; }

# questions, negations, conditions, long messages and unrelated text do nothing
[ -z "$(run '¿abro la PR ya?')" ]
[ -z "$(run 'no abras la PR todavía')" ]
[ -z "$(run 'cuando termines abre la PR')" ]
[ -z "$(run 'revisa la PR de ayer')" ]
[ -z "$(run 'abre el fichero README')" ]
[ -z "$(run 'abre la PR y además cuéntame con todo detalle qué cambios hay en cada fichero del repositorio entero')" ]
# plain request: no arguments
run 'abre la PR' | grep -q 'args=\[\]'
run 'Abre la PR.' | grep -q 'OPENED'
# base branch
run 'abre la PR contra staging' | grep -q 'args=\[ staging\]'
# spec path and base
run 'abre la PR specs/demo.md contra main' | grep -q 'args=\[specs/demo.md main\]'
echo "open-pr-on-prompt: ok"
