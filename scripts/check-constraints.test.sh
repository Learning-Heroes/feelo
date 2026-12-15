#!/usr/bin/env bash
# Self-check for the constraints gate, in a throwaway repo. Run: bash scripts/check-constraints.test.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
cd "$t"
git init -q -b main . && git config user.name T && git config user.email t@example.test
mkdir -p src app specs
echo 'export const a = 1' > src/a.ts
printf '# Changelog\n\n## Unreleased\n\n' > CHANGELOG.md
git add -A && git commit -q -m base
gate() { bash "$root/scripts/check-constraints.sh" main 2>&1 || true; }
fresh() { git switch -q main && git branch -D -q t 2>/dev/null || true; git switch -q -c t; }

# clean change with changelog: ok
fresh; echo 'export const b = 2' > src/b.ts; echo '- Added: b.' >> CHANGELOG.md; git add -A; git commit -q -m ok
gate | grep -q '^check-constraints: ok'

# code without changelog
fresh; echo 'export const c = 3' > src/c.ts; git add -A; git commit -q -m x
gate | grep -q 'FAIL: code changed but CHANGELOG.md did not'

# any, ts-ignore, env fallback, service_role
fresh; printf 'export const d: any = 1\n// @ts-ignore\nexport const e = process.env.X || "y"\nconst s = "service_role"\n' > src/d.ts
echo '- Added: d.' >> CHANGELOG.md; git add -A; git commit -q -m x
out=$(gate)
grep -q 'any / @ts-ignore added' <<<"$out"
grep -q 'process.env.X || fallback' <<<"$out"
grep -q 'service_role in app code' <<<"$out"

# a test file with any is not judged here (lint covers tests)
fresh; echo 'const x: any = 1' > src/z.test.ts; echo '- Added: z.' >> CHANGELOG.md; git add -A; git commit -q -m x
gate | grep -q '^check-constraints: ok'

# .env in the PR; generated file without source; approved spec without record
fresh; echo 'A=1' > .env; mkdir -p api; echo '{}' > api/openapi.json
printf '# Spec\n\n- Status: approved\n' > specs/s.md; git add -A -f; git commit -q -m x
out=$(gate)
grep -q 'FAIL: .env file' <<<"$out"
grep -q 'generated files changed without their source' <<<"$out"
grep -q 'specs/s.md is approved without an Approved-by' <<<"$out"
echo "check-constraints: ok"
