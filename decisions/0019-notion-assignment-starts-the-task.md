# 0019 · A Notion task assigned to the human starts by itself

- **Status:** accepted
- **Date:** 2026-12-17

## Context
Every task needed the human to paste a link into the orchestrator.

## Decision
- The orchestrator, under `/loop 5m`, reads the Tareas database for pages with
  Status `Not started` assigned to the named person, and starts each one with
  the usual checks (steps 1 to 3). Blocked pages are never picked.
- Its only Notion writes: Status `In progress` + StartedAt when the coordinator
  starts (this is what prevents a second start), `In review` when the PR opens,
  `Deployed` + MergedAt on merge.
- A page that is NOT READY stays `Not started` and is reported once.
- The task limit (`FACTORY_MAX`) and every checkpoint stay as they are: the
  spec approval is still the human's.

## Consequences
- Notion is no longer read-only for the orchestrator (supersedes that line in
  the agent file); the coordinator and the rest still never write to it.
