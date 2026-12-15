# Guardrails

What the factory never does alone, who stops it, and how to recover. Summarises `AGENTS.md`, `.claude/settings.json`, `.claude/hooks/` and `decisions/` 0005–0012; if they disagree, those win and this file gets fixed the same day. Check that the limits exist with `bash scripts/guardrails.test.sh`.

## What it never does alone

| Action | Who stops it | Kind |
|---|---|---|
| Approve a spec | Hook `block-agent-approval.sh` (agents), `approve-on-prompt.sh` (only the human's message approves) | Mechanical |
| Merge, force-push, push to `main` or `staging` | `permissions.deny` (`git push -f`, `origin main`, `origin staging`); the PR script refuses on those branches and never merges | Mechanical |
| Open a PR | Only `scripts/open-pr.sh`, which needs an approved spec with a record; a raw `gh pr create`/`merge` is blocked by hook | Mechanical |
| Production, `link`, `functions deploy`, `secrets`, `db reset --linked`, `--project-ref`, `--db-url` | `permissions.deny` | Mechanical |
| EAS submit / update / production build | `permissions.deny` | Mechanical |
| Read secrets (`.env*`) | `permissions.deny` | Mechanical |
| Edit generated files (`api/`, `postman/`, `database.types.ts`) | `permissions.deny` + hook `protect-generated.sh`; CI constraints gate | Mechanical |
| Hand-write schema in the dashboard or through the MCP | `supabase` MCP is `read_only` | Mechanical |
| Write code outside the plan, weaken a test | Worker prompt; tester `FLAG`; reviewer; CI mutation gate | Prompt + gates |
| Decide what the task does not define | Prompts: stop and report `BLOCKED` | Prompt only |
| Add a dependency or a service | AGENTS.md + reviewer; needs an ADR | Prompt + review |

"Prompt only" is the honest gap: nothing but the instructions holds it, so a human reads it at checkpoint 1 (spec) and checkpoint 2 (PR).

## Limits on effort

- **Rounds:** 3 worker rounds per task, counted by the coordinator, then `BLOCKED` (decisions/0006).
- **Turns:** `maxTurns` on every subagent, about double the largest observed run (scout 30, spec 20, worker 100, tester 30, reviewer 30). A subagent that hits it stops and returns partial output, which counts as a failing round. The orchestrator runs as the main agent: no `maxTurns` there (not documented for that mode).
- **Time and money:** no field in an agent file caps either. Read them after the run (below) and watch the first runs of each new task type.

## What it costs

One run, in order of magnitude (no prices: they expire):

| Task | Subagent tokens | Where it goes |
|---|---|---|
| Small (3 SP, one function) | ~200 k | Scouts and spec ~35 k each, worker ~30 k, tester and reviewer ~30 k each |
| Large (8 SP, 23 files) | 270 k for scouts, spec and **one** worker round | The worker round alone ~135 k and 11 min |

- The worker is the expensive role and the one that repeats: each failed round costs about one more worker. That is why the model goes where the judgement is and the limit goes on rounds.
- **Model per role:** `haiku` scout (reads and reports), `sonnet` orchestrator, coordinator, spec and tester (follow a procedure), `opus` worker (writes the code) and reviewer (the second pair of eyes that must not miss). Change it in the agent's `model:` line.
- **Read a run:** `node scripts/run-cost.mjs ~/.claude/projects/<project>/<session>.jsonl` prints tokens, tool calls and seconds per subagent. The orchestrator's own cost and the estimated total are in `/usage` of that session.

## When something fails

| It happened | Recovery |
|---|---|
| Worker left a half change | Nothing is committed. `git restore` the touched files, delete the new ones and the task branch (`git branch -d`). Copy first if you want to keep it |
| A round turned `BLOCKED` | Read the three reports, decide what is missing (spec, task, decision), fix that, and the coordinator starts again from the spec |
| Bad PR opened | Close it; the branch holds only the task's paths. Nothing was merged |
| Spec approved by mistake | Edit the spec, it goes back to `draft`, say "aprobada" again |
| A gate blocks a good change | Fix the cause. Never lower a threshold in the same PR (`stryker.config.json` and `.github/` need the area owner) |
