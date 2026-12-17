# 0022 · The intake is triggered by a ticker outside the session

- **Status:** accepted
- **Date:** 2026-12-17
- **Supersedes:** the self-scheduling (CronCreate) part of 0020

## Context
0020 made the orchestrator schedule its own `*/5` job. In use it was noisy
(scheduling messages in the pane), the job lived only inside the session, it
fired up to half a period late and the human could not force a pass. Notion is
reachable only through the MCP, so a script cannot query it itself.

## Decision
- `scripts/intake.sh` types `INTAKE` into the orchestrator's herdr pane
  (`herdr agent prompt`). `once` forces a pass now; `start` runs a background
  ticker (default every 300 s, `FACTORY_INTAKE_SECS`); `stop` and `status`.
- It skips a tick while the orchestrator is busy, so passes never queue up.
- The ticker has no model and no tokens of its own. Each tick still costs one
  orchestrator turn (one SQL query, `INTAKE: nothing new` when empty): lengthen
  the interval for long idle periods.
- The orchestrator no longer schedules anything: `CronCreate`, `CronList` and
  `CronDelete` leave its tools and the settings allowlist. A message that is
  exactly `INTAKE` means one pass, from whoever sends it.
- Everything else in 0019 and 0020 stands (who is "the human", the SQL query,
  `In progress` as the lock, NOT READY said once).

## Consequences
- The pass survives a restarted orchestrator session: only the ticker has to be on.
- The ticker finds the orchestrator by its pane title (`feelo-orchestrator`); a
  session started another way is not found, and `once` says so.
- Off switch: `scripts/intake.sh stop`.
