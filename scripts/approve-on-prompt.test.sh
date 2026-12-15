#!/usr/bin/env bash
# Self-check for the hook that approves a spec when the human says so. Run: bash scripts/approve-on-prompt.test.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
mkdir -p "$t/specs" "$t/scripts"
cp "$root/scripts/approve-spec.sh" "$t/scripts/"
mk() { printf '# S\n\n- Task: x\n- Status: draft <!-- c -->\n' > "$t/specs/$1.md"; }
run() { printf '{"prompt":%s}' "$(jq -Rn --arg p "$1" '$p')" | CLAUDE_PROJECT_DIR="$t" "$root/.claude/hooks/approve-on-prompt.sh"; }
draft() { grep -q 'Status: draft' "$t/specs/$1.md"; }
approved() { grep -q '^- Status: approved$' "$t/specs/$1.md"; }

mk google-sign-in; mk perfil-usuario
# questions, negations and conditions do nothing
[ -z "$(run '¿está aprobada la spec de google?')" ]
[ -z "$(run 'la spec de google no está aprobada todavía')" ]
[ -z "$(run 'cuando esté aprobada la spec de google avísame')" ]
[ -z "$(run 'revisa la spec de google y dime qué le falta para quedar aprobada por mí, que luego la reviso otra vez con calma')" ]
draft google-sign-in; draft perfil-usuario
# two drafts and no clue: asks
run 'aprobada' | grep -q 'not clear which spec'; draft google-sign-in
# natural sentence matching the slug
run 'Spec de google aprobada' | grep -q 'APPROVED'; approved google-sign-in; draft perfil-usuario
# a path anywhere in the message
run '@specs/perfil-usuario.md queda aprobada' | grep -q 'APPROVED'; approved perfil-usuario
# nothing in draft
run 'aprobada' | grep -q 'no spec is waiting for approval'
# a single draft, no clue in the sentence: approves it
mk solo-una; run 'queda aprobada' | grep -q 'APPROVED'; approved solo-una
# "aprobemos" counts too
mk otra; run 'con eso aprobemos la spec' | grep -q 'APPROVED'; approved otra
# approved with no record: saying it records it
printf '# S\n\n- Status: approved\n' > "$t/specs/sin-registro.md"
run 'aprobada specs/sin-registro.md' | grep -q 'recorded'; grep -q '^- Approved-by:' "$t/specs/sin-registro.md"
echo "approve-on-prompt: ok"
