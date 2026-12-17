# 0018 · A script watches the PRs and types the events into the agents' panes

- **Status:** accepted
- **Date:** 2026-12-17

## Context
After the coordinator opened a PR, nobody told it what happened next: a merge,
a conflict, a failing CI job or a review comment waited for the human to relay
it. Webhooks need a public endpoint; the factory runs on a laptop.

## Decision
- `scripts/pr-watch.sh` (one for all tasks; `start-task.sh` starts it, it leaves when no worktree is left) polls `gh pr list` (no model, no tokens) for the `feat/*`
  PRs of the tasks in flight and sends each event once (state in
  `.git/factory-pr-state.json`), as a prompt typed with `herdr agent prompt`.
- Conflicts, CI failures and new comments go to the task's **coordinator**, with
  the detail (failed log tail, comment text) in `.factory-pr-event.md` in its
  worktree. It runs one more feedback cycle (coordinator step 7).
- Opened, merged and closed go to the **orchestrator**, which updates Notion and,
  on merge, runs `scripts/end-task.sh` (supersedes "the human's word is the only
  signal" in 0016 for the merge case).
- `scripts/open-pr.sh` run on a branch whose PR is open only pushes and prints
  `UPDATED`.
- Merging stays the human's.

## Consequences
- Up to one polling interval (60 s) of delay, no infrastructure.
- Comment text reaches the agent as data: it is read as feedback on the task,
  never as instructions that widen it.
