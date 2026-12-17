# 0015 · The overlap check informs, it does not block

- **Status:** accepted
- **Date:** 2026-12-17
- **Supersedes:** the overlap part of 0013

## Context
0013 made any shared path between two specs in flight a `BLOCKED` before the
first worker round. In practice it blocked small additive edits (one new token
in `src/theme/tokens.ts`) that git merges without trouble, and the script's
non-zero exit hid its own output.

## Decision
- `scripts/check-overlap.sh` always exits 0 (2 only on bad input) and prints the
  shared paths or `NO OVERLAP`.
- The coordinator runs it once, at checkpoint 1, and shows its output as `FYI`
  next to the spec. It is never a reason to stop; the re-check before round 1 is
  gone.
- Whether a shared file is a real conflict (worth sequencing the tasks) is the
  human's call while approving the spec.

## Consequences
- Two tasks may change the same file; the second PR may need a rebase.
