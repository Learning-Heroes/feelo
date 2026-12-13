# Workflow

How work reaches the repo and how it leaves it. Summarises `AGENTS.md` → Workflow; if they disagree, that file wins and this one gets fixed the same day. Full process lives in Notion → [Metodología de trabajo](https://app.notion.com/p/3cdbd3bd193b80eb920ec3a2d2de61fa).

## Where tasks come from

The whole task system is the **Notion task board**, not this repo. Notion owns the task (status, owner, acceptance criteria, test cases); the repo owns the spec and the code.

- Agents read tasks through the `notion` MCP (fetch, search, query, comments). Format: [Definición de tarea](https://app.notion.com/p/3c6bd3bd193b80218f87cdfa1dba7165).
- A task **without acceptance criteria and test cases is not ready**: don't start it.
- Blocked or ambiguous: comment on the Notion task, move it to `Blocked`, mention the owner. Never decide alone.
- A bug found mid-task becomes a new Notion task, not a fix inside someone else's PR.

## From task to merge

1. **Check it is ready** (criteria + test cases present).
2. **Estimate** with `context/estimation.md`. Below 5 SP: implement directly. 5 SP or more: technical spec in `specs/` first, reviewed by a human before any code.
3. **Tests first**, red, then implement until green.
4. **One branch and one PR per task** (`feat/…`, `fix/…`, `docs/…`, `chore/…`), Conventional Commits, PR linking task and spec.
5. **Review:** CodeRabbit + area owner sign-off → merge to `staging` → QA by a different agent → CI deploys.

## Roles in the factory

- **Orchestrator** receives the task, checks readiness, sends scouts, estimates and picks the path. Never writes code.
- **Scouts** report only what their focus (`code` or `risk`) asks. Read-only.
