# 0011 · Reviewer before the human; the factory opens the PR

- **Status:** accepted
- **Date:** 2026-12-14

## Context
Checkpoint 1 (0005, 0010) stops a bad plan. Checkpoint 2 stops a bad change:
the human's time is the most expensive thing in the factory, so only a change
that already passed the tester and a second reviewer should reach them. The PR
is where they look at it, together with CodeRabbit. Opening a PR is not a
merge: it takes no decision away from the human.

## Decision
- **`feelo-reviewer`** reads the change after the tester says OK. Read-only: it
  judges the code against the spec criteria, the scope ("Planned changes" and
  "Out"), the repo rules and the changelog line. Verdict `OK | CHANGES |
  BLOCKED`, every claim with `file:line`.
- The orchestrator runs it once per round. `CHANGES` is a failing round and
  goes back to the worker under the same limit of 3 (0006). The tester's FLAGs
  and the reviewer's "For a human" items are passed on word for word.
- With reviewer OK the orchestrator runs `scripts/open-pr.sh` itself and
  answers `READY FOR CHECKPOINT 2` with the PR URL. The `tools:` field cannot
  scope Bash to one command, so it gets Bash and its prompt limits it to that
  script; the script's own checks are the real limit. A dedicated delivery
  agent would not enforce more, so there is none. **Checkpoint 2 is the PR**:
  the human approves, asks for changes or closes it.
- **The worker adds one line to `CHANGELOG.md`** (`## Unreleased`) in every
  change; the reviewer checks it.
- **The script holds the limits**, not the agent: it needs the spec approved with
  a record, refuses on `main` or `staging`, commits only the task's paths
  (`app src supabase decisions CHANGELOG.md package.json pnpm-lock.yaml` and the
  spec), pushes the branch without force, opens the PR with the body built from
  the spec and the PR template, and never merges. Base: `staging` if the remote
  has it, else `main`.
- This is a standing authorization in the repo for that one script. It settles
  the "push needs confirmation" rule of CLAUDE.md for the factory's task
  branches only. Merge, `main`, `staging` and force-push stay human.
- `.claude/hooks/block-agent-approval.sh` still blocks a raw `gh pr create` or
  `gh pr merge` typed by an agent: a PR only comes out of the script.
- CodeRabbit (`.coderabbit.yaml`) is the third reading, outside the factory,
  with the same rules.

## Consequences
- The human sees one PR with criteria, tester and reviewer reports, FLAGs.
  They decide "does this come in?", not "does it work?".
- Files outside those paths that sit in the tree stay uncommitted and are the
  human's.
- Merge, release and deploy stay with the area owner and CI.
