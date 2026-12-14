# 0011 · Reviewer before the human, and only the human opens the PR

- **Status:** accepted
- **Date:** 2026-12-14

## Context
Checkpoint 1 (0005, 0010) stops a bad plan. Checkpoint 2 stops a bad change:
the human's time is the most expensive thing in the factory, so only a change
that already passed the tester and a second reviewer should reach them. Opening
a PR commits, pushes and touches the remote (AGENTS.md: it needs explicit
confirmation), so it cannot be something an agent decides.

## Decision
- **`feelo-reviewer`** reads the change after the tester says OK. Read-only: it
  judges the code against the spec criteria, the scope ("Planned changes" and
  "Out"), the repo rules and the changelog line. Verdict `OK | CHANGES |
  BLOCKED`, every claim with `file:line`.
- The orchestrator runs it once per round. `CHANGES` is a failing round and
  goes back to the worker under the same limit of 3 (0006). The tester's FLAGs
  and the reviewer's "For a human" items are passed on word for word.
- With reviewer OK the orchestrator answers `READY FOR CHECKPOINT 2` and stops.
- **The worker adds one line to `CHANGELOG.md`** (`## Unreleased`) in every
  change; the reviewer checks it.
- **Only the human opens the PR**, by saying "abre la PR" (optionally "contra
  staging" or a spec path). A `UserPromptSubmit` hook
  (`.claude/hooks/open-pr-on-prompt.sh`) runs `scripts/open-pr.sh` on that
  message: it needs the spec approved with a record, refuses on `main` or
  `staging`, commits only the task's paths (`app src supabase decisions
  CHANGELOG.md package.json pnpm-lock.yaml` and the spec), pushes the branch
  without force and opens the PR with the body built from the spec and the
  PR template. It never merges. Base: `staging` if the remote has it, else
  `main`.
- Agents cannot run the script or `gh pr create|merge`:
  `.claude/hooks/block-agent-approval.sh` blocks it.
- CodeRabbit (`.coderabbit.yaml`) is the third reading, outside the factory,
  with the same rules.

## Consequences
- The human sees one table: criteria, tester, reviewer, FLAGs. They decide
  "does this come in?", not "does it work?".
- Files outside those paths that sit in the tree stay uncommitted and are the
  human's.
- Merging, release and deploy stay with the area owner and CI.
