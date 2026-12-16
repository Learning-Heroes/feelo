# Workflow learnings

One line per trap: date · source · what not to repeat. When a line is
confirmed twice, promote it to `AGENTS.md` and mark it `promoted`.

- 2026-10-27 · fix(auth) 58863c3 · A later commit silently regressed RLS, env handling and error handling; re-check those three on every auth change.
- 2026-12-10 · AGENTS.md · `db reset --linked` would wipe the shared staging DB; only `--local` is ever safe.
- 2026-12-10 · AGENTS.md · `api/`, `postman/` and `src/lib/database.types.ts` are generated; edit the source and regenerate, never the output.
