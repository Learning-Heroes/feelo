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
  human's message. When a short message (up to 90 characters) says a spec is
  approved (`aprobada`, `aprobado`, `apruebo`, `approved`...), it approves that
  spec with the approval script, which sets `Status: approved` and records
  `Approved-by: <git user>, <date>`.
- Which spec: a `specs/<slug>.md` path anywhere in the message; else the only
  spec in `draft` whose name shares a word with the message ("spec de google
  aprobada"); else the only draft there is. If it is not clear, or none is in
  draft, it approves nothing and says so.
- It ignores questions, negations and conditions (`?`, `no`, `sin`, `cuando`,
  `si`, `todavía`, `falta`...) and anything long, so "¿está aprobada?" or "no
  está aprobada todavía" do nothing. When in doubt it does nothing; the human
  can always add the path.
- The hook hands the orchestrator the result and the orchestrator goes straight
  to the worker loop (0006), after reading the file itself.
- `/approve-spec` and editing the line by hand still work. The block on agent
  tool calls (`.claude/hooks/block-agent-approval.sh`) stays: an agent still
  cannot run the script or write `Status: approved`.
- A change to an approved spec voids the approval (0009); tasks under 3 SP skip
  the checkpoint (0008).

## Consequences
- The approval is one word in the chat and an attributed line in git.
- Anything the human types as a message counts as theirs: a pasted short text
  that says a spec is approved approves too. Paste with care.
- A false negative costs one more message; a false positive would approve
  something unread, so the guards lean towards doing nothing.
