---
name: approve-spec
description: Approve a technical spec (checkpoint 1) and send it straight to the worker. Only the human types it.
disable-model-invocation: true
allowed-tools: Bash(scripts/approve-spec.sh:*)
argument-hint: specs/<slug>.md
---

Result of the approval, run by the harness when the human typed the command:

!`scripts/approve-spec.sh "$ARGUMENTS"`

If the result starts with `APPROVED` or `ALREADY APPROVED`: read the spec file,
check its `Status:` line says `approved`, and go to step 7 (worker loop) at
once with that path. Do not ask again, do not summarise the spec again.
If it starts with `REFUSED`: say why in one line and stop.
