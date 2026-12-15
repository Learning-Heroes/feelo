# 0013 · One coordinator per task, each in its own worktree

- **Status:** accepted
- **Date:** 2026-12-15

## Context
Until now one session carried one task and the human waited. Running a second
task in the same checkout does not work: the factory already collided with
itself several times through the shared working tree (a commit landed on the
task's branch because another run had switched branches; a worker branched from
whatever branch was checked out instead of from `main`). And the cost of a run
(0012) is multiplied by every task in flight.

## Decision
- **The orchestrator becomes thin.** It receives tasks, checks each is ready
  (restate and check, as before) and starts a coordinator for it. It no longer
  scouts, sizes, writes specs or runs the loop.
- **A coordinator (`feelo-coordinator`) carries one task end to end**: scouts,
  estimate, spec and checkpoint 1, worker loop (3 rounds, 0006), tester,
  reviewer and PR (0011). Same gates, same checkpoints; the text moved from the
  orchestrator, it was not rewritten.
- **Each coordinator works in its own git worktree and branch**, created by
  `scripts/start-task.sh <slug> <base> <task>` from a base branch that is always
  explicit (`origin/main` unless the task names one: the local `main` can be behind). The task text travels in
  `.factory-task.md`, excluded from git. `scripts/end-task.sh <slug>` removes the
  worktree and never forces it; the branch stays.
- **herdr is optional.** Inside a herdr pane (`HERDR_ENV=1`) the script opens a
  pane in the worktree and starts the coordinator in it, with the two
  documented commands `pane split` and `pane run`. Outside herdr it prints the
  command to run. Nothing else in the factory depends on herdr.
- **Overlap is checked by code, not judgement.** `scripts/check-overlap.sh`
  compares the "Planned changes" paths of this spec with those of the specs in
  the other worktrees. The coordinator runs it at checkpoint 1 and before the
  first worker round; any `OVERLAP` line is `BLOCKED` and the human decides.
- **Tasks in flight are capped** (`FACTORY_MAX`, default 3): the cost multiplies.
- **Approval stays human and per pane.** The approval hook reads the specs of
  the worktree it runs in, so "aprobada" typed in a pane approves that task only.
- **The three scripts are allowed one by one** in `.claude/settings.json`. As
  0011 showed, a sentence in an ADR authorizes nothing.

## Consequences
- The cost grows with the tasks in flight; read each session with
  `scripts/run-cost.mjs` (0012).
- A task under 3 SP has no spec, so there is no overlap check for it: the
  coordinator would need the scouts' file list, which is not built.
- A new worktree is a new folder for Claude Code: the human accepts its trust
  prompt once per worktree. Nothing in the factory bypasses it.
- Each worktree installs its dependencies (`pnpm install --frozen-lockfile`).
  `.env` is never copied. Tasks that touch the local Supabase share one
  instance and can still collide there.
- Merging, and removing the worktree afterwards, stay with the human.

## Not built
- Reacting to a red CI or to review comments after the PR is opened.
- Starting tasks from events or on a schedule (the next session).
