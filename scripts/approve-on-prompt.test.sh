#!/usr/bin/env bash
# Self-check for the hook that approves a spec when the human says "aprobada". Run: bash scripts/approve-on-prompt.test.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
mkdir -p "$t/specs" "$t/scripts"
cp "$root/scripts/approve-spec.sh" "$t/scripts/"
mk() { printf '# S\n\n- Task: x\n- Status: draft <!-- c -->\n' > "$t/specs/$1.md"; }
run() { printf '{"prompt":%s}' "$(jq -Rn --arg p "$1" '$p')" | CLAUDE_PROJECT_DIR="$t" "$root/.claude/hooks/approve-on-prompt.sh"; }

# a longer sentence does nothing
mk a; [ -z "$(run 'la spec aprobada queda en specs/a.md')" ]; grep -q 'Status: draft' "$t/specs/a.md"
# exact word, one draft: approves it
run 'Aprobada.' | grep -q 'APPROVED'; grep -q '^- Status: approved$' "$t/specs/a.md"
# nothing left in draft
run 'aprobada' | grep -q 'no spec is in draft'
# two drafts: asks, approves nothing
mk b; mk c
run 'aprobada' | grep -q 'several specs'; grep -q 'Status: draft' "$t/specs/b.md"
# with a path: approves only that one
run 'aprobada specs/b.md' | grep -q 'APPROVED'
grep -q '^- Status: approved$' "$t/specs/b.md"; grep -q 'Status: draft' "$t/specs/c.md"
echo "approve-on-prompt: ok"
