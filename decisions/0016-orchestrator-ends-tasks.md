# 0016 · The orchestrator closes a task when the human says it is done

- **Status:** accepted
- **Date:** 2026-12-17
- **Supersedes:** "removing the worktree afterwards stays with the human" in 0013

## Context
Closing a task (`scripts/end-task.sh`) was left to the human. No agent was
allowed to run it and it was not in the settings allowlist, so asking the
orchestrator or the coordinator to clean up did nothing. Finished worktrees
kept counting toward `FACTORY_MAX` and blocked new tasks.

## Decision
- When the human says a task is finished or asks to close it, the
  **orchestrator** runs `scripts/end-task.sh <slug>` and answers with its line.
- The coordinator never closes its own task: it runs inside the worktree it
  would remove. It points the human to the orchestrator.
- `scripts/end-task.sh` is allowed in `.claude/settings.json`.
- The script still never forces: a worktree with uncommitted or untracked work
  is `REFUSED`, and the human decides. It keeps the branch.
- Merging stays the human's.

## Consequences
- The human's "it is done" is the only signal; the orchestrator does not check
  that the PR is merged.
