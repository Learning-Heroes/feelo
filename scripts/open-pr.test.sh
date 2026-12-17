#!/usr/bin/env bash
# Self-check for the delivery script, with a local bare remote and a stub for gh. Run: bash scripts/open-pr.test.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT

git init -q --bare "$t/remote.git"
git init -q -b main "$t/w"
mkdir -p "$t/bin" "$t/w/scripts" "$t/w/specs" "$t/w/src" "$t/w/.github" "$t/w/prompts-clases"
cp "$root/scripts/open-pr.sh" "$t/w/scripts/"
cp "$root/.github/pull_request_template.md" "$t/w/.github/"
printf '# Changelog\n\n## Unreleased\n\n' > "$t/w/CHANGELOG.md"
cat > "$t/bin/gh" <<EOF
#!/usr/bin/env bash
if [ "\$1 \$2" = "pr view" ]; then [ -f "$t/pr_exists" ] && echo https://example.test/pr/1; [ -f "$t/pr_exists" ]; exit; fi
echo "\$@" > "$t/gh_args.txt"
while [ \$# -gt 0 ]; do [ "\$1" = --body-file ] && cp "\$2" "$t/gh_body.txt"; shift; done
echo https://example.test/pr/1
EOF
chmod +x "$t/bin/gh"
cd "$t/w"
git config user.name Tester; git config user.email t@example.test
git add -A; git commit -q -m init; git remote add origin "$t/remote.git"; git push -q origin main
run() { PATH="$t/bin:$PATH" bash scripts/open-pr.sh "$@" 2>&1 || true; }

# on main: refused
run | grep -q '^REFUSED: you are on'

git switch -q -c feat/demo
cat > specs/demo.md <<'EOF'
# Spec — Demo flow

- Task: https://example.test/task
- Branch: `feat/demo`
- Status: draft

## Scope
**In:** the demo screen.
**Out:** nothing else.

## Acceptance criteria

| # | Criterion | Test |
|---|---|---|
| 1 | Shows the demo | `shows_demo` |

## Risks
none
EOF
echo 'export const a = 1' > src/a.ts
echo 'my notes' > prompts-clases/guide.md
printf '# Changelog\n\n## Unreleased\n\n- Added: the demo screen.\n' > CHANGELOG.md

# draft spec: refused, nothing committed
run | grep -q '^REFUSED: specs/demo.md is not approved'
[ "$(git rev-list --count origin/main..HEAD)" = 0 ]

# approved with a record: delivered
sed -i.bak 's/^- Status: draft/- Status: approved\n- Approved-by: Someone, 2026-01-01, test/' specs/demo.md && rm specs/demo.md.bak
out=$(run)
echo "$out" | grep -q '^OPENED: https://example.test/pr/1 (base main'
git show --name-only --format=%s HEAD | grep -q '^feat: Demo flow$'
git show --name-only --format= HEAD | grep -qx 'src/a.ts'
git show --name-only --format= HEAD | grep -qx 'specs/demo.md'
git show --name-only --format= HEAD | grep -qx 'CHANGELOG.md'
if git show --name-only --format= HEAD | grep -q 'prompts-clases'; then echo "the human's file went into the commit"; exit 1; fi
git status --short | grep -q '^?? prompts-clases/'
git --git-dir="$t/remote.git" rev-parse --verify -q refs/heads/feat/demo >/dev/null
grep -q -- '--base main --head feat/demo' "$t/gh_args.txt"
grep -q 'the demo screen' "$t/gh_body.txt"
grep -q 'Shows the demo' "$t/gh_body.txt"
grep -q 'Definition of Done' "$t/gh_body.txt"

# the task file names its base as origin/main: accepted, and the PR goes to main
echo 'export const a = 2' > src/a.ts
mkdir -p jest; echo 'export const m = 1' > jest/mock.tsx   # a worker edits the Jest mocks: they ship with the PR
printf '# Changelog\n\n## Unreleased\n\n- Added: the demo screen.\n- Changed: the demo.\n' > CHANGELOG.md
out=$(run specs/demo.md origin/main)
echo "$out" | grep -q '^OPENED: https://example.test/pr/1 (base main' || { echo "origin/main as base failed: $out"; exit 1; }
grep -q -- '--base main --head feat/demo' "$t/gh_args.txt"
git show --name-only --format= HEAD | grep -qx 'jest/mock.tsx' || { echo "jest/ not delivered"; exit 1; }
touch "$t/pr_exists"; echo 'export const a = 3' > src/a.ts
out=$(run specs/demo.md origin/main)
echo "$out" | grep -q '^UPDATED: https://example.test/pr/1' || { echo "second round should update the PR: $out"; exit 1; }
echo "open-pr: ok"
