# 0001 · The recommender is in-house and deterministic

- **Status:** accepted
- **Date:** 2026-12-10
- **Supersedes:** —

## Context

Feelo recommends movies and series from the user's mood. An LLM could pick
titles, but it would be non-reproducible, hard to test, costly per request and
would send user mood data to a third party.

## Decision

Scoring is a deterministic function in our own code, with no LLM API and no
external inference: hard filters, then
`score = 0.45·taste + 0.35·mood_fit + 0.20·prior`. The prior is a code
constant, not a DB table.

## Consequences

- Same input, same output: red → green tests are possible.
- Zero inference cost, and mood data never leaves our backend.
- Taste and mood fit are only as good as the catalog's `valence`/`arousal`
  signature; improving them means changing the model, not a prompt.
- Reversing this needs a new ADR that supersedes this one. Do not edit it.
