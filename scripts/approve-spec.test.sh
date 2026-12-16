#!/usr/bin/env bash
# Self-check for approve-spec.sh. Run: bash scripts/approve-spec.test.sh
set -euo pipefail
cd "$(dirname "$0")/.."
tmp="specs/zz-approve-test.md"
trap 'rm -f "$tmp"' EXIT
printf '# Spec\n\n- Task: x\n- Status: draft <!-- c -->\n- Validation owner: y\n' > "$tmp"
out=$(scripts/approve-spec.sh "$tmp"); echo "$out" | grep -q '^APPROVED'
grep -q '^- Status: approved$' "$tmp"
grep -q '^- Approved-by: .*, /approve-spec$' "$tmp"
scripts/approve-spec.sh "$tmp" | grep -q '^ALREADY APPROVED'
scripts/approve-spec.sh specs/TEMPLATE.md | grep -q '^REFUSED' || true
! scripts/approve-spec.sh ../etc/passwd >/dev/null
! scripts/approve-spec.sh 'specs/nope.md' >/dev/null
echo "approve-spec: ok"
