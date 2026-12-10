# Structural context

How the repo is organised. **Generated, never hand-written:** a hand-kept map
goes stale at the next commit.

```bash
/graphify . --no-viz        # in Claude Code: builds graphify-out/ (not versioned)
graphify query "what do I touch if I change mapAuthError?"
graphify explain "useAuthStore"
```

- Output: `graphify-out/GRAPH_REPORT.md` (god nodes, communities) and `graph.json`.
- Code only for now; docs and images are not extracted yet.
- Rebuild after structural changes: `/graphify . --update`.
- Folder conventions (routes, features, Supabase) are in `app/AGENTS.md` and `supabase/AGENTS.md`.
