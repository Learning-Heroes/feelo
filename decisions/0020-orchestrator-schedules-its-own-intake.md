# 0020 · The orchestrator schedules its own Notion intake

- **Status:** accepted
- **Date:** 2026-12-17
- **Supersedes:** the `/loop 5m <name>` trigger in 0019

## Context
The first real run of 0019 did not work: the orchestrator had no scheduling
tool (so `/loop` could not repeat), it had to discover the Notion schema and
look up the person by name (one lookup failed), and the human had to type the
loop every session.

## Decision
- The orchestrator is started with `claude --agent feelo-orchestrator INTAKE`.
  On `INTAKE` it does one pass; the first time in a session it also creates a
  `*/5 * * * *` job (CronCreate) whose prompt is `INTAKE`. `CronCreate`,
  `CronList` and `CronDelete` are in its tools and in the settings allowlist.
- "The human" is the Notion user the connection runs as (`notion-get-self`),
  not a name typed by hand.
- The agent file holds the one SQL query on the task database (collection id,
  `Status = 'Not started'`, assignee matched by user id): nothing is discovered
  at run time.
- Everything else in 0019 stands: the `In progress` status is the lock, NOT
  READY is said once, the task limit applies.

## Consequences
- The job lives only while the session is open and expires after 30 days; a
  fired pass runs only when the orchestrator is idle and can be up to half a
  period late. Close the session and the intake stops: that is the off switch.
- A new session needs `INTAKE` again (nothing is persisted on disk).
