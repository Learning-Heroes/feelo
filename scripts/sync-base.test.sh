#!/usr/bin/env bash
# Self-check of scripts/sync-base.sh with a local bare remote. Run: bash scripts/sync-base.test.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
fail() { echo "FAIL: $*"; exit 1; }

git init -q --bare "$t/remote.git"
git init -q -b main "$t/w"; cd "$t/w"
git config user.email t@t; git config user.name t
mkdir scripts; cp "$root/scripts/sync-base.sh" scripts/
printf 'a\n' > f.txt; printf 'x\n' > g.txt; git add -A; git commit -qm init
git remote add origin "$t/remote.git"; git push -q -u origin main
git switch -qc feat/t; printf 'mine\n' > f.txt; git commit -qam mine; git push -q -u origin feat/t
git switch -q main; printf 'theirs\n' > f.txt; printf 'y\n' > g.txt; git commit -qam theirs; git push -q
git switch -q feat/t

# Conflict: reported, left in the tree.
if out=$(bash scripts/sync-base.sh origin/main); then fail "conflict not detected: $out"; fi
[ "$out" = "CONFLICT f.txt" ] || fail "wrong report: $out"
# Markers left: refused, nothing committed.
if out=$(bash scripts/sync-base.sh main --continue); then fail "markers accepted"; fi
[[ "$out" == REFUSED:*markers* ]] || fail "not a markers refusal: $out"
# Resolved: merge commit pushed.
printf 'mine\ntheirs\n' > f.txt
out=$(bash scripts/sync-base.sh main --continue) || fail "continue: $out"
[[ "$out" == SYNCED:* ]] || fail "no SYNCED: $out"
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/feat/t)" ] || fail "merge not pushed"
git merge-base --is-ancestor origin/main HEAD || fail "base not merged"

# Dirty tree: refused before touching anything.
printf 'dirty\n' > g.txt
if out=$(bash scripts/sync-base.sh main); then fail "dirty tree accepted"; fi
[[ "$out" == REFUSED:*uncommitted* ]] || fail "wrong dirty refusal: $out"
git checkout -q -- g.txt

# Up to date: clean merge, SYNCED.
out=$(bash scripts/sync-base.sh main) || fail "clean sync: $out"
[[ "$out" == SYNCED:* ]] || fail "clean sync: $out"
echo "sync-base: ok"
