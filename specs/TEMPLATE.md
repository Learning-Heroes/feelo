# Spec — <short title>

- Task: <link to the Notion task, or "chat request YYYY-MM-DD">
- Branch: `<feat|fix|chore>/<slug>`
- Estimate: <N> SP (sum, factor by factor)
- Status: draft <!-- draft → approved. Only a human changes this line. -->
- Validation owner: <owner from the AGENTS.md table>

## Context
Why this task exists and what is true today. Facts with `path:line`, no opinions.

## Scope
**In:** what this delivery does.
**Out:** what it deliberately does not do (an empty "Out" means the spec is not finished).

## Task data (copied literally)
Everything the task defines that code or tests must match, pasted as the task
writes it, never summarised: types and signatures, field names and values,
user-visible texts, tables, and the exact inputs and outputs of the test cases.
The worker cannot read Notion: what is not here does not exist for it. "None"
only if the task defines no such thing.

## Planned changes
```
path/to/file.ts   # what changes and why
```
Files, layers and anything generated that must be regenerated. Nothing outside this list gets touched.

## Acceptance criteria
Numbered, each one verifiable by a test or a manual step. Copied from the task; never invented.

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | | |

## Risks
Rule or ADR it could break (cite the file), open unknowns, who decides (owner table in AGENTS.md).
