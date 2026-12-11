# Estimation rubric

How the orchestrator turns the scouts' reports into story points. Visible on
purpose: when an estimate looks wrong, fix the rubric, not the answer.
The threshold (5 SP) is decided in `decisions/0004-*`.

| Factor | Points |
|---|---|
| Files to change, source and tests: 1–2 / 3–5 / 6 or more | 1 / 2 / 3 |
| Each layer crossed beyond the first (UI, hook or logic, data, Edge Function) | +1 |
| Schema, migration, RLS or a new dependency | +2 |
| The change could actually break a rule from an ADR, a learning or `AGENTS.md` (not merely sit near it) | +1 |
| Each open unknown the scouts could not close (max 2) | +1 |

Minimum 1 SP. Always show the sum, factor by factor.

## Fibonacci scale

Story points are Fibonacci: **1, 2, 3, 5, 8, 13, 21**. The rubric sum is a raw
score; round it to the nearest Fibonacci value, and that value is the estimate
(`4` is the only tie and goes down to `3`, so a raw 5 or more is exactly 5 SP or
more and the 5 SP threshold keeps its meaning). Always show both: the sum and
the Fibonacci value, e.g. `4 → 3 SP`.

| Raw sum | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9–10 | 11–17 | 18+ |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Estimate (SP) | 1 | 2 | 3 | 3 | 5 | 5 | 8 | 8 | 8 | 13 | 21 |

Above 13 the task is too big for one branch and one PR: ask to split it.
