# 0007 · A tester that did not write the tests, and mutation testing as the gate

- **Status:** accepted (Stryker added on 2026-12-14 at the owner's request; its entry in Notion → Decisiones is still to be written)
- **Date:** 2026-12-14
- **Supersedes:** —

## Context
When the same agent writes the code and its tests, "tests pass" proves little:
it can weaken a test, or write tests no bug would ever break. A human cannot
read every generated test. The check has to be mechanical, and run by someone
who did not write the work.

## Decision
- `feelo-tester` runs lint, typecheck and tests in a clean context, never edits
  anything, and reports per acceptance criterion of the spec: PASS, FAIL or
  NOT TESTED (no test covers it, or the test is skipped or empty).
- It also lists tests that the diff modified or deleted and silenced errors
  (`FLAG`), for the reviewer to judge (M5.08).
- The orchestrator launches it after every GREEN round of the worker. A round
  counts as GREEN only if the tester says OK. Anything else is a FAILING round
  and goes back to the worker with the tester's report (0006 still caps rounds).
- Mutation testing on the files the task changed is the second level: its
  score must reach a threshold (to be measured on the first real runs, then
  written here) and the surviving mutants go back to the worker. Rigor by
  criticality (auth more than copy) is noted, not built.

## Consequences
- The human reads criteria and the tester's per-criterion table, not generated
  unit tests.
- Mutation testing adds two dev dependencies, `@stryker-mutator/core` and
  `@stryker-mutator/jest-runner`, plus `@babel/core@^7` pinned as a dev
  dependency (without it pnpm moves the whole tree to Babel 8 and every Jest
  suite fails). Config in `stryker.config.json`, command `pnpm test:mutation`
  (`--mutate <file>` for one file). Per-test coverage is off because it breaks
  with jest-expo, so each mutant runs the whole suite: use it on changed
  files only. It is not wired into the loop yet.
- The tester trusts the repo's own commands; a mechanical check that does not
  rely on the agent's report (a gate script over the diff) can come later.
