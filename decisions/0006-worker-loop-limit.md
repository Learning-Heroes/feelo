# 0006 · The worker loop has a limit, and the worker does not count it

- **Status:** accepted
- **Date:** 2026-12-14
- **Supersedes:** —

## Context
A worker that builds, checks and corrects itself can also loop forever,
burning time and tokens on something that cannot be fixed (a contradictory
criterion, a missing credential). The limit cannot live in the agent that
would be tempted to skip it.

## Decision
- A round is one launch of `feelo-worker`: tests, code, lint, typecheck, test.
- Whoever coordinates the task launches the rounds and counts them. Today that
  is `feelo-orchestrator`. The worker never retries by itself.
- Maximum 3 rounds. Each new round gets the previous report, nothing else.
- If round 3 does not end GREEN, the coordinator stops and answers `BLOCKED`
  to the human, with the three reports condensed. It does not start a fourth.
- A `REFUSED` or a contradictory criterion stops the loop at once: more rounds
  cannot fix it.
- The worker does not commit. Delivery is a separate step.

## Consequences
- The cost of one task is bounded: at most 3 worker runs.
- The coordinator trusts the command output the worker pastes. A mechanical
  check that does not rely on that trust comes later (mutation testing, M5.07).
- When several tasks run in parallel, the coordinator role can move out of the
  orchestrator without changing the worker or its report.
