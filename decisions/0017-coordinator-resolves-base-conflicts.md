# 0017 · The coordinator resolves conflicts with the base

- **Status:** accepted
- **Date:** 2026-12-17

## Context
With several tasks in flight, a PR often conflicts with the base once another
one is merged (`CHANGELOG.md`, `src/theme/tokens.ts`…). The coordinator could
not merge, commit or push, so every conflict went back to the human by hand.

## Decision
- `scripts/sync-base.sh <base>` fetches and **merges** `origin/<base>` into the
  task's branch. Merge, not rebase: the push never needs force (forbidden).
  A clean merge is pushed at once (`SYNCED`); conflicts stay in the tree
  (`CONFLICT <file>` lines). It refuses a tree with uncommitted changes.
- The coordinator hands the conflicted files to feelo-worker in conflict mode:
  it edits only those files, keeps both sides' intent, removes the markers and
  runs test, lint and typecheck. Same limit of 3 rounds (0006).
- `scripts/sync-base.sh <base> --continue` refuses if any marker is left,
  commits the merge and pushes. Agents still never run git by hand.
- Allowed in `.claude/settings.json`. Merging the PR stays the human's.

## Consequences
- Tester and reviewer do not run again after a resolution; the worker's green
  run and the PR's CI are the check. A conflict the worker cannot settle
  without choosing a side is BLOCKED for the human.
- Worktrees created before this is in their base do not have the rule: they
  need the base merged once by hand (or this script run by a human).
