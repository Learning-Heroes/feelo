# 0004 · Technical spec first from 5 story points

- **Status:** superseded by 0008
- **Date:** 2026-12-10
- **Supersedes:** —

## Context

The factory should not write a spec for every change: for a one-file fix the
spec costs more than the work. It should not skip it for big changes either:
the cheapest error is the one that is still a sentence in a spec.

## Decision

The orchestrator estimates each task in story points from the scouts' reports,
using the rubric in `context/estimation.md`. Story points are Fibonacci
(1, 2, 3, 5, 8, 13, 21): the rubric sum is rounded to the nearest value. Then it
picks the path:

- **5 SP or more** → technical spec first, human checkpoint, then implementation.
- **Fewer than 5 SP** → direct implementation.

## Consequences

- The threshold is one number in one place; moving it needs a new ADR.
- Fibonacci gaps widen with size, so a big estimate is openly less precise than
  a small one. A task above 13 SP is split, not estimated.
- The estimate is only as good as the scouts' reports. When they disagree or
  leave open unknowns, the orchestrator asks instead of guessing.
- Small tasks skip the first human checkpoint; the final review still applies.
