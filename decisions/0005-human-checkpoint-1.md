# 0005 · Checkpoint 1: no code without an approved spec

- **Status:** superseded by 0009
- **Date:** 2026-12-10
- **Supersedes:** —

## Context
Tasks of 5 SP or more get a technical spec first (0004). A spec nobody has
read is just paperwork: the factory needs a point where a human says yes or
no before a worker writes a line.

## Decision
The spec is written from `specs/TEMPLATE.md` with `Status: draft`. The factory
stops there and shows the human a summary and the file path. Only a human
changes the line to `Status: approved`. No worker starts on a spec that is not
`approved`. If the human rejects it, the spec is corrected or discarded, never
implemented as is.

## Consequences
- Approval is one visible line in the file, in git, not a chat message.
- The orchestrator never needs write access to approve anything.
- Tasks under 5 SP skip this checkpoint; the final review still applies.
