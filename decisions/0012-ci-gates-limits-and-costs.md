# 0012 · The gates move to CI, the limits are written down, and the cost is read

- **Status:** accepted
- **Date:** 2026-12-15

## Context
Until now every gate lived in a prompt or in a developer's habit: the tester,
the reviewer, mutation testing, the PR rules. A gate that is not in CI is
optional: a person who skips the factory skips the gate. And the factory has no
number on what a run costs or on what stops a runaway one.

## Decision
- **CI** (`.github/workflows/ci.yml`) runs on every pull request: lint,
  typecheck and tests (`checks`); the self-checks of every hook and script
  (`factory`); the repo rules over the diff, `scripts/check-constraints.sh`
  (`constraints`); and mutation testing on the changed code files,
  `scripts/mutation-gate.sh` (`mutation`).
- **Constraints gate**: no `.env` file, no hand-edited generated files without
  their source, no `any`/`@ts-ignore`, no `process.env.X ||` fallback, no
  `service_role` in app code, a spec marked approved carries `Approved-by`, and
  code changes come with a `CHANGELOG.md` line.
- **Mutation threshold: 80 %** (`thresholds.break` in `stryker.config.json`).
  Measured on `mapAuthError.ts`: 86.67 % before improving its tests, 93.33 %
  after; the two survivors are equivalent mutants, so 100 % is not the goal.
  This closes the open threshold of 0007.
- **Review in CI** stays with CodeRabbit (`.coderabbit.yaml`). An agent review
  in CI would need a model key as a repository secret, and agents never handle
  secrets: it is a human's decision, not part of this one.
- **Limits**: every subagent has `maxTurns` (scout 30, spec 20, worker 100,
  tester 30, reviewer 30), about double the largest observed run, to be tuned
  with real runs. The 3-round cap (0006) stays. Agent files set no time or
  money cap; `scripts/guardrails.test.sh` checks that every limit is in place.
- **Model per role**: `haiku` scout; `sonnet` orchestrator, spec, tester;
  `opus` worker and reviewer. No `inherit`: a factory whose cost depends on
  which model the person launched it with cannot be reasoned about.
- **Cost is read, not predicted**: `scripts/run-cost.mjs` prints tokens, tool
  calls and time per subagent from the session transcript; orders of magnitude
  are in `context/guardrails.md`, with no prices.
- `context/guardrails.md` lists what the factory never does alone, which
  mechanism stops each one, and how to recover.

## Consequences
- A PR from a person, an agent or CI gets the same gates. Skipping the factory
  does not skip them.
- The repository's branch protection must require these checks to be green; that
  is a GitHub setting for the area owner, not something a file can enforce.
- Mutation testing on a PR costs minutes (each mutant runs the whole suite, see
  0007): it only mutates the files the PR changed.
- The turn limits and the models are the first estimate. Revisit them after
  three real runs per task size.
