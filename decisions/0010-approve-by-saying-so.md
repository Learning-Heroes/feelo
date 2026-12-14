# 0010 · A spec is approved by the human saying so

- **Status:** accepted
- **Date:** 2026-12-14
- **Supersedes:** 0009

## Context
0009 asked the human to type `/approve-spec <path>`. In the chat the natural
move is to say "aprobada". The principle of 0005 and 0009 stays: an agent never
approves. What matters is who triggers the approval, not which words.

## Decision
- A `UserPromptSubmit` hook (`.claude/hooks/approve-on-prompt.sh`) runs on the
  human's message. When the whole message is `aprobada` (also `apruebo`,
  `aprobado`, `approved`, `approve`), optionally followed by `specs/<slug>.md`,
  it approves that spec with `scripts/approve-spec.sh`, which sets
  `Status: approved` and records `Approved-by: <git user>, <date>`.
- Without a path it approves the only spec in `draft`. With none or several it
  approves nothing and says so.
- It only matches the whole message, so a sentence that mentions approval
  ("¿está aprobada la spec?") does nothing.
- The hook hands the orchestrator the result and the orchestrator goes straight
  to the worker loop (0006), after reading the file itself.
- `/approve-spec` and editing the line by hand still work. The block on agent
  tool calls (`.claude/hooks/block-agent-approval.sh`) stays: an agent still
  cannot run the script or write `Status: approved`.
- A change to an approved spec voids the approval (0009); tasks under 3 SP skip
  the checkpoint (0008).

## Consequences
- The approval is one word in the chat and an attributed line in git.
- Anything the human types as a message counts as theirs: a pasted message that
  is exactly "aprobada" approves too. Paste with care.
