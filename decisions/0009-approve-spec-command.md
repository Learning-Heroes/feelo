# 0009 · A spec is approved with a human command

- **Status:** superseded by 0010
- **Date:** 2026-12-14
- **Supersedes:** 0005

## Context
0005 asked the human to edit `Status: approved` by hand. That works, but the
human is already in the chat, the edit can collide with the spec agent writing
the same file, and nothing records who approved. The principle stays: an agent
never approves.

## Decision
- The human approves by typing `/approve-spec specs/<slug>.md`. The command
  runs `scripts/approve-spec.sh` itself, outside any agent tool call, which sets
  `Status: approved` and adds `Approved-by: <git user>, <date>, /approve-spec`.
  Editing the line by hand still works.
- Then the orchestrator reads the file and goes straight to the worker loop
  (0006): no second confirmation.
- Mechanical lock: `.claude/hooks/block-agent-approval.sh` blocks any agent
  tool call that runs the script or writes `Status: approved` into a spec. The
  command is invoked by the user and is not an agent tool call.
- Any change to an approved spec voids the approval: `feelo-spec` sets the line
  back to `draft` and the human approves again.
- Tasks under 3 SP skip this checkpoint (0008).

## Consequences
- The approval is a visible, attributed line in git, one command from the chat.
- The orchestrator still cannot approve or edit decisions: a change to a rule
  is a chore with its own ADR, not a chat request.
- Whoever has a shell can still edit the file by hand; the hook stops agents,
  not people.
