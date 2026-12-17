#!/usr/bin/env bash
# Approve a spec: only a person runs this (through the chat hook, /approve-spec or by hand).
# Sets `Status: approved` and records who and when (`Approved-by:`). An approved spec with no
# `Approved-by:` line has no record: running this again records it.
# Usage: scripts/approve-spec.sh specs/<slug>.md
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
who=$(git config user.name || echo unknown)
stamp="- Approved-by: ${APPROVE_BY:-$who, $(date +%F), /approve-spec}"   # APPROVE_BY: only auto-approve.sh sets it (decisions/0021)
tmp=$(mktemp)

if sed -n "${line}p" "$spec" | grep -q '^- Status: approved'; then
  if grep -q '^- Approved-by:' "$spec"; then echo "ALREADY APPROVED: $spec"; exit 0; fi
  awk -v n="$line" -v s="$stamp" '{ print } NR==n { print s }' "$spec" > "$tmp"
  mv "$tmp" "$spec"
  echo "APPROVED: $spec (by $who, recorded: the file said approved with no record)"
  exit 0
fi

sed -n "${line}p" "$spec" | grep -q '^- Status: draft' || { echo "REFUSED: Status is neither draft nor approved"; exit 1; }
awk -v n="$line" -v s="$stamp" 'NR==n { print "- Status: approved"; print s; next } { print }' "$spec" > "$tmp"
mv "$tmp" "$spec"
echo "APPROVED: $spec (by $who)"
