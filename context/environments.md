# Environments

Which environments Feelo has, how to bring one up, and what an agent may do in each. Summarises `AGENTS.md`, `supabase/AGENTS.md` and `README.md` → Supabase; if they disagree, those win and this file gets fixed the same day. Infra detail lives in Notion → [Infraestructura](https://app.notion.com/p/3c6bd3bd193b80e6be49c1a873aeefa4).

| | Local | Staging | Production |
|---|---|---|---|
| What | Supabase in Docker | Shared Supabase cloud project (Free plan) | Supabase cloud project (Free plan) |
| Data | Private, disposable | Shared by the team, seeded | Real users |
| Supabase CLI flag | `--local` | `--linked` | never used by agents |
| Agent access | Full | `db push` + read-only MCP | **None** |

## Local

**Bring it up**

1. Docker running, `pnpm install`.
2. `pnpm dlx supabase start` (Studio: http://localhost:54323).
3. Point `.env` at the local API URL and anon key that `supabase start` prints.
4. `pnpm ios` (dev build, not Expo Go).

**Reset:** `pnpm dlx supabase db reset --local` re-applies migrations + seed.
**MCP:** `supabase-local` only answers after `supabase start`.

**Agent may:** everything here, including `db reset --local`, risky SQL, new migrations. Try risky SQL here first.
**Agent may not:** touch staging "to compare". If local is broken, fix local.

**Env vars (names only):** `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (local values).

**Promotion:** none. Local is where a migration is written and verified before it goes to staging.

## Staging

**Bring it up:** already running. A human links their checkout once (`README.md` → Supabase) and sets `.env` to the staging URL and anon key. Agents never `link`.

**Agent may:**
- `pnpm dlx supabase db push [--include-seed]` to the already-linked project.
- `pnpm dlx supabase migration list`, `gen types --linked`.
- Inspect schema, data and logs through the `supabase` MCP (`read_only`, scoped to `$SUPABASE_PROJECT_REF`).

**Agent may not:** `link`, `db reset --linked` (wipes the shared DB), `functions deploy`, `secrets`, schema changes from the dashboard or the MCP, write through the MCP.

**Env vars (names only):** `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_PROJECT_REF` (staging). Only the `anon` key reaches the client.

**Promotion:** branch + PR → CodeRabbit + area owner sign-off → merge to `staging` → QA by a different agent on seeded data → CI deploys. Seeds must be idempotent (`on conflict do nothing`) so `--include-seed` can rerun.

## Production

**Bring it up:** not an agent task. Humans only.

**Agent may:** nothing. No CLI against it, no MCP, no reading its data, no secrets, no EAS submit/update, no store consoles. If a task seems to need prod, stop and ask Rafa (Backend Owner) via the Notion task.

**Env vars:** never in the repo or in an agent's session. Production values live in CI / EAS secrets, set by humans.

**Promotion:** only CI promotes from `staging`; a human confirms. Migrations reach prod only through that path, never by `db push` from a laptop.

## Rules that hold everywhere

- Never commit `.env` or any secret; only `.env.example` (empty values) is versioned.
- No hand-written production URLs, no `process.env.X || 'fallback'`.
- Never change the schema from the dashboard or the MCP: migration + `db push`.
- `main` and `staging` only via PR. No force-push.

## Open (to confirm with Rafa)

- Exact name of the CI workflow(s) that deploy staging and production (no `.github/workflows` yet).
- EAS build profiles and RevenueCat keys per environment.
