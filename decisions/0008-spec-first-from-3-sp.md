# 0008 · Technical spec first from 3 story points

- **Status:** accepted
- **Date:** 2026-12-14
- **Supersedes:** 0004

## Context
0004 sent tasks of 5 SP or more to a spec. In practice 3 and 4 SP tasks
(rounded to 3 SP) already cross several files and carry open unknowns that a
spec closes cheaply, while a 1 or 2 SP task is one change the worker can do
from the task text.

## Decision
The threshold moves from 5 to 3 SP. The rest of 0004 stands (Fibonacci scale,
rubric in `context/estimation.md`, above 13 SP the task is split):

- **3 SP or more** → technical spec first, human checkpoint (0009), then worker.
- **Fewer than 3 SP** (1 or 2) → no spec: straight to the worker with the
  task text.

## Consequences
- More tasks get a spec. To keep it cheap, `feelo-spec` sizes the spec to the
  task (a 3 SP spec fits one screen) and revises with targeted edits.
- A raw rubric sum of 3 or 4 is 3 SP and now needs a spec; 1 or 2 does not.
- Material written for 5 SP (session pages, slides, guides) is out of date.
