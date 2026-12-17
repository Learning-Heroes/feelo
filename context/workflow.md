# Workflow

How work reaches the repo and how it leaves it. Summarises `AGENTS.md` → Workflow; if they disagree, that file wins and this one gets fixed the same day. Full process lives in Notion → [Metodología de trabajo](https://app.notion.com/p/3cdbd3bd193b80eb920ec3a2d2de61fa).

## Where tasks come from

Tasks live on the **Notion task board**, not in this repo. Notion owns the task (status, owner, acceptance criteria, test cases); the repo owns the spec and the code. A request typed in chat is also a task (decisions/0014): the orchestrator drafts its criteria and test cases and the human confirms them; it then follows the same flow, with no Notion page.

- Agents read tasks through the `notion` MCP (fetch, search, query, comments). Format: [Definición de tarea](https://app.notion.com/p/3c6bd3bd193b80218f87cdfa1dba7165).
- A task **without acceptance criteria and test cases is not ready**: don't start it.
- Blocked or ambiguous: comment on the Notion task, move it to `Blocked`, mention the owner. Never decide alone.
- A bug found mid-task becomes a new Notion task, not a fix inside someone else's PR.

## From task to merge

1. **Check it is ready** (criteria + test cases present).
2. **Estimate** with `context/estimation.md`. Below 3 SP: implement directly. 3 SP or more: technical spec in `specs/` first, reviewed by a human before any code.
3. **Tests first**, red, then implement until green.
4. **One branch and one PR per task** (`feat/…`, `fix/…`, `docs/…`, `chore/…`), Conventional Commits, PR linking task and spec.
5. **Review:** CodeRabbit + area owner sign-off → merge to `staging` → QA by a different agent → CI deploys.

## Roles in the factory

- **Orchestrator** receives tasks, checks each is ready and starts a coordinator for it in its own worktree (`scripts/start-task.sh`). Never writes code.
- **Coordinator** (one per task, in its worktree and herdr pane) sends scouts, estimates, picks the path, reports (never blocks on) files another task in flight also plans to change, runs the worker loop and opens the PR. Never writes code (decisions/0013).
- **Scouts** report only what their focus (`code` or `risk`) asks. Read-only.
