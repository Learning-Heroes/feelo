#!/usr/bin/env bash
# Self-check of the parallel-task scripts (decisions/0013). Run: bash scripts/parallel.test.sh
# Builds a throw-away git repo; touches nothing else. herdr is replaced by a stub.
set -euo pipefail
unset HERDR_ENV   # run from a herdr pane, start-task would open real spaces
here=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
fail() { echo "FAIL: $*"; exit 1; }

for s in start-task end-task check-overlap; do [ -f "$here/scripts/$s.sh" ] || fail "missing scripts/$s.sh"; done

repo="$tmp/feelo"; wt="$tmp/wt"
git init -q -b main "$repo"; cd "$repo"
git config user.email t@t; git config user.name t
mkdir scripts; cp "$here"/scripts/{start-task,end-task,check-overlap}.sh scripts/
echo base > file.txt; git add -A; git commit -qm base; git branch old   # `old` has no coordinator
mkdir -p .claude/agents; echo coordinator > .claude/agents/feelo-coordinator.md; git add -A; git commit -qm coordinator
export FACTORY_WORKTREES="$wt" FACTORY_SKIP_INSTALL=1 FACTORY_MAX=2
printf 'Add a thing.\n' > "$tmp/task.md"

refuses() { if out=$("$@" 2>&1); then fail "expected REFUSED: $*"; fi; [[ "$out" == REFUSED:* ]] || fail "not a REFUSED line: $out"; }

# 1. A task gets its own worktree and branch, from the base given, with the task text.
out=$(bash scripts/start-task.sh a-task main "$tmp/task.md") || fail "start a-task: $out"
[[ "$out" == STARTED:* ]] || fail "no STARTED line: $out"
[[ "$out" == *"claude --agent feelo-coordinator"* ]] || fail "no launch command: $out"
[ "$(git -C "$wt/a-task" rev-parse --abbrev-ref HEAD)" = feat/a-task ] || fail "wrong branch"
[ "$(git -C "$wt/a-task" rev-parse HEAD)" = "$(git rev-parse main)" ] || fail "not created from the base"
[ "$(head -1 "$wt/a-task/.factory-task.md")" = "Base: main" ] || fail "base not recorded"
grep -q 'Add a thing.' "$wt/a-task/.factory-task.md" || fail "task text missing"
[ -z "$(git -C "$wt/a-task" status --porcelain)" ] || fail "task file would be committed"

# 1b. The task text can come on stdin ("-"); an empty one is refused.
out=$(printf 'From stdin.\n' | bash scripts/start-task.sh s-task main -) || fail "start s-task from stdin: $out"
grep -q 'From stdin.' "$wt/s-task/.factory-task.md" || fail "stdin task text missing"
bash scripts/end-task.sh s-task >/dev/null || fail "end s-task"
refuses bash scripts/start-task.sh e-task main - </dev/null

# 2. It refuses what would collide or is malformed.
refuses bash scripts/start-task.sh a-task main "$tmp/task.md"
refuses bash scripts/start-task.sh "Bad Slug" main "$tmp/task.md"
refuses bash scripts/start-task.sh c-task nope "$tmp/task.md"
refuses bash scripts/start-task.sh c-task old "$tmp/task.md"   # a base without the coordinator
[[ "$out" == *feelo-coordinator.md* ]] || fail "refusal does not say what is missing: $out"
refuses bash scripts/start-task.sh c-task main "$tmp/missing.md"

# 3. The number of tasks in flight is capped.
bash scripts/start-task.sh b-task main "$tmp/task.md" >/dev/null || fail "start b-task"
refuses bash scripts/start-task.sh c-task main "$tmp/task.md"

# 4. Closing removes the worktree, keeps the branch, and never throws work away.
touch "$wt/b-task/unsaved.txt"
refuses bash scripts/end-task.sh b-task
rm "$wt/b-task/unsaved.txt"
out=$(bash scripts/end-task.sh a-task) || fail "end a-task: $out"
[[ "$out" == REMOVED:*"branch feat/a-task kept"* ]] || fail "no REMOVED line: $out"
refuses bash scripts/end-task.sh never-started
[ ! -d "$wt/a-task" ] || fail "worktree still there"
git show-ref -q refs/heads/feat/a-task || fail "branch was deleted"

# 5. Inside herdr the task opens as its own space (sidebar entry); the stub records what was asked.
mkdir "$tmp/bin"
cat > "$tmp/bin/herdr" <<'STUB'
#!/usr/bin/env bash
echo "$*" >> "$HERDR_LOG"
[ "$1 $2" = "workspace list" ] && echo '{"result":{"workspaces":[{"label":"d-task","workspace_id":"w7"},{"label":"ORCH","workspace_id":"w1"}]}}'
[ "$1 $2" = "workspace create" ] && echo '{"result":{"workspace":{"workspace_id":"w7"},"root_pane":{"pane_id":"w7:p1"}}}'
exit 0
STUB
chmod +x "$tmp/bin/herdr"
out=$(HERDR_LOG="$tmp/herdr.log" HERDR_ENV=1 PATH="$tmp/bin:$PATH" bash scripts/start-task.sh d-task main "$tmp/task.md") || fail "start d-task: $out"
[[ "$out" == *"herdr space d-task, pane w7:p1"* ]] || fail "pane not reported: $out"
grep -q -- "workspace create --cwd $wt/d-task --label d-task" "$tmp/herdr.log" || fail "space not created in the worktree with the task label"
grep -q 'pane run w7:p1 claude --agent feelo-coordinator' "$tmp/herdr.log" || fail "coordinator not launched in the pane"

# 6. Two tasks that plan to touch the same file are caught from their specs, by code.
spec() { # <worktree> <name> <paths...>
  local d="$1" n="$2"; shift 2; mkdir -p "$d/specs"
  { echo "# Spec — $n"; echo "- Branch: \`feat/$n-task\`"; echo; echo "## Planned changes"; echo '```'
    for p in "$@"; do echo "$p   # note"; done; echo '```'; echo; echo "## Acceptance criteria"; } > "$d/specs/$n.md"
}
spec "$wt/b-task" b src/x.ts src/y.ts
spec "$wt/d-task" d src/y.ts src/z.ts
cd "$wt/d-task"
out=$(bash scripts/check-overlap.sh specs/d.md 2>&1) || fail "overlap must report, not fail: $out"
[[ "$out" == *"OVERLAP src/y.ts"* && "$out" == *feat/b-task* ]] || fail "overlap report wrong: $out"
spec "$wt/d-task" d src/z.ts
out=$(bash scripts/check-overlap.sh specs/d.md) || fail "false overlap: $out"
[ "$out" = "NO OVERLAP" ] || fail "unexpected output: $out"

# Ending the task inside herdr closes its space, and only that one.
rm -rf "$wt/d-task/specs"; cd "$repo"
HERDR_LOG="$tmp/herdr.log" HERDR_ENV=1 PATH="$tmp/bin:$PATH" bash scripts/end-task.sh d-task >/dev/null || fail "end d-task"
grep -q 'workspace close w7' "$tmp/herdr.log" || fail "space of d-task not closed"
grep -q 'workspace close w1' "$tmp/herdr.log" && fail "closed a space that is not the task's"

echo "parallel: ok"
