#!/usr/bin/env bash
# CI gate: mutation testing on the code files the PR changed (decisions/0007, 0012). Fails below the
# threshold in stryker.config.json ("break"). Tests and generated files are not mutated.
# Usage: scripts/mutation-gate.sh <base-ref>   (default origin/main)
set -euo pipefail

base="${1:-origin/main}"
git rev-parse --verify -q "$base" >/dev/null || { echo "mutation-gate: base '$base' not found"; exit 2; }

files=$(git diff --name-only --diff-filter=ACMR "$base"...HEAD -- 'src/*.ts' 'src/*.tsx' 'app/*.ts' 'app/*.tsx' \
  ':!*.test.ts' ':!*.test.tsx' ':!src/lib/database.types.ts' | paste -sd, -)

if [ -z "$files" ]; then
  echo "mutation-gate: no code files changed, nothing to mutate"
  exit 0
fi

echo "mutation-gate: mutating $files"
exec pnpm test:mutation --mutate "$files"
