# 0014 · A request typed in chat is a task

- **Status:** accepted
- **Date:** 2026-12-17

## Context
The orchestrator only took Notion tasks: a request typed in chat came back
NOT READY asking for a Notion task, even for small chores the human wanted done
now. The point of the gate is that criteria and test cases come from a human,
not that they live in Notion.

## Decision
- The orchestrator accepts a Notion task **or** a request typed in chat. It
  never asks for a Notion task.
- A chat request without criteria or test cases is not NOT READY for that
  alone: the orchestrator drafts them from the request and shows them. It starts
  the coordinator only after the human says "ok" (or corrects them); from then
  on they are the human's.
- The task text carries `Source: chat (no Notion task)`. The spec's `Task:` line
  says `chat request <date>`. Everything after that is the same flow: scouts,
  estimate, spec from 3 SP, checkpoint 1, worker loop, tester, reviewer, PR.

## Consequences
- A chat task has no Notion status or owner; blocking questions go to the human
  in the pane instead of a Notion comment.
- One extra round-trip ("ok") when the request has no criteria.
