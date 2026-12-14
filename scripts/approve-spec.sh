#!/usr/bin/env bash
# Approve a spec: only a person runs this (through /approve-spec or by hand).
# Sets `Status: approved` and records who and when. Usage: scripts/approve-spec.sh specs/<slug>.md
set -euo pipefail

spec="${1:-}"
case "$spec" in
  specs/TEMPLATE.md) echo "REFUSED: that is the template, not a spec."; exit 1 ;;
  specs/[a-z0-9-]*.md) ;;
  *) echo "REFUSED: give a spec path like specs/<slug>.md"; exit 1 ;;
esac
[ -f "$spec" ] || { echo "REFUSED: $spec does not exist"; exit 1; }

line=$(grep -n '^- Status:' "$spec" | head -1 | cut -d: -f1 || true)
[ -n "$line" ] || { echo "REFUSED: $spec has no '- Status:' line"; exit 1; }
if sed -n "${line}p" "$spec" | grep -q '^- Status: approved'; then
  echo "ALREADY APPROVED: $spec"; exit 0
fi
sed -n "${line}p" "$spec" | grep -q '^- Status: draft' || { echo "REFUSED: Status is not draft"; exit 1; }

who=$(git config user.name || echo unknown)
tmp=$(mktemp)
awk -v n="$line" -v who="$who" -v d="$(date +%F)" \
  'NR==n { print "- Status: approved"; print "- Approved-by: " who ", " d ", /approve-spec"; next } { print }' \
  "$spec" > "$tmp"
mv "$tmp" "$spec"
echo "APPROVED: $spec (by $who)"
