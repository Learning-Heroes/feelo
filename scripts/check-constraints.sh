#!/usr/bin/env bash
# CI gate: the repo rules a machine can check over a PR's diff (decisions/0012). Same checks for a human, an agent or CI.
# Usage: scripts/check-constraints.sh <base-ref>   (default origin/main)
set -uo pipefail

base="${1:-origin/main}"
git rev-parse --verify -q "$base" >/dev/null || { echo "check-constraints: base '$base' not found"; exit 2; }

fail=0
bad() { echo "FAIL: $1"; fail=1; }

changed=$(git diff --name-only --diff-filter=ACMR "$base"...HEAD)
[ -z "$changed" ] && { echo "check-constraints: no changes against $base"; exit 0; }

# Added lines of code (not tests) under app/ and src/.
added=$(git diff -U0 --diff-filter=ACMR "$base"...HEAD -- 'app/*.ts' 'app/*.tsx' 'src/*.ts' 'src/*.tsx' ':!*.test.ts' ':!*.test.tsx' | grep -E '^\+[^+]' || true)

# 1. No secrets files.
grep -Eq '(^|/)\.env($|\.)' <<<"$(grep -v '\.env\.example$' <<<"$changed")" && bad ".env file in the PR (only .env.example is versioned)"

# 2. Generated files are not hand-edited: they must come with their source (schema, Zod, migrations).
gen=$(grep -E '^(api/|postman/|src/lib/database\.types\.ts$)' <<<"$changed" || true)
if [ -n "$gen" ]; then
  grep -Eq '^(supabase/(migrations|functions)/|src/.*[Ss]chema)' <<<"$changed" \
    || bad "generated files changed without their source (migration, function or schema): $(echo $gen | tr '\n' ' ')"
fi

# 3. Code rules (AGENTS.md, Code rules 1, 3): no any, no @ts-ignore, no env fallbacks, no service_role in the app.
grep -Eq '@ts-ignore|:\s*any\b|as any\b' <<<"$added" && bad "any / @ts-ignore added (AGENTS.md, code rule 1)"
grep -Eq 'process\.env\.[A-Z_]+\s*(\|\||\?\?)' <<<"$added" && bad "process.env.X || fallback added (AGENTS.md, code rule 3)"
grep -Eq 'service_role' <<<"$added" && bad "service_role in app code: only the anon key reaches the client (code rule 3)"

# 4. A spec marked approved carries its record (decisions/0010).
for f in $(grep -E '^specs/.*\.md$' <<<"$changed" | grep -v '^specs/TEMPLATE\.md$'); do
  [ -f "$f" ] || continue
  if grep -q '^- Status: approved' "$f" && ! grep -q '^- Approved-by:' "$f"; then
    bad "$f is approved without an Approved-by record"
  fi
done

# 5. A change to the code has its changelog line (decisions/0011).
if grep -Eq '^(app|src|supabase)/' <<<"$changed" && ! grep -q '^CHANGELOG\.md$' <<<"$changed"; then
  bad "code changed but CHANGELOG.md did not"
fi

[ "$fail" -eq 0 ] && echo "check-constraints: ok ($(wc -l <<<"$changed" | tr -d ' ') files against $base)"
exit "$fail"
