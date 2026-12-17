# 0021 · A session bypass for checkpoint 1, switched on by a human

- **Status:** accepted, temporary
- **Date:** 2026-12-17
- **Refines:** 0010 (an agent never approves a spec)

## Context
With the Notion intake (0019, 0020) a task can reach checkpoint 1 at night and
wait until morning. To see the whole automation run, and only for that, the
human wants specs of those tasks to approve themselves. The factory is not
complete (no cap on feedback cycles, the chain has not been run end to end),
so this is a barrier lowered on purpose for a session, not a new way of working.

## Decision
- **The human turns it on**, per session, with
  `scripts/auto-approve-switch.sh on [hours]` (`off`, `status`). It writes a
  file inside `.git` with who and when, and **expires by itself** (8 h default).
  The hook `block-agent-approval.sh` stops any agent from running that script,
  touching the file or editing the approval scripts.
- **Code approves, not an agent.** `scripts/auto-approve.sh` runs inside the
  PR watcher (0018), outside tool calls, like the chat hook of 0010. It approves
  a draft spec only if all of these hold:
  - the switch is on and not expired;
  - the task came from the intake (`Origin: intake` in `.factory-task.md`);
  - the spec has no `Open:` line (an unknown for a human is a BLOCKED, not a bypass);
  - the estimate is at most `FACTORY_AUTO_MAX_SP` (default 5);
  - the coordinator is stopped at the checkpoint and `check-overlap.sh` says `NO OVERLAP`.
- **It is never silent.** The spec says `Approved-by: auto (switch set by <who>, <when>)`,
  the coordinator says "spec approved automatically, no human read it" in every
  answer, and the PR opens with that warning at the top.
- A chat task, a task with open questions, a big task or an overlapping task
  keeps checkpoint 1 as before. Checkpoint 2 (the merge) is untouched.

## Consequences
- The spec stops being a human gate for those tasks: a badly written task now
  produces a fast, wrong PR. The only human read left is the PR.
- `Origin: intake` is written by the orchestrator, an agent; a prompt-injected
  task could try to fake it, but it still needs the human's switch, the SP cap,
  no `Open:` lines and no overlap.
- Remove the switch (or this ADR) once the factory is complete: the aim is to
  show the automation, not to live with it.
