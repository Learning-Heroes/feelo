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
