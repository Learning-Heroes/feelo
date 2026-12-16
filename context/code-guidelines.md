# Code guidelines

What the code must look like. Short on purpose: Notion owns the standard
([Estándares de código](https://app.notion.com/p/9762fb909e9b443fbbe8422b6849a47c));
this file keeps what an agent needs while writing or judging a change. If it
disagrees with Notion, Notion wins and this file gets fixed the same day.

## How the reviewer uses it

- It is the yardstick for step 4 of `feelo-reviewer`: every blocker quotes the
  rule it breaks as `code-guidelines §N`, next to `file:line`.
- A rule only counts if it is written here, in `AGENTS.md` or in the folder's
  `AGENTS.md`. A taste ("I would name it differently") is not a finding.
- A rule that needs a decision the spec did not take (product, copy, a new
  library) goes under "For a human", not to blockers.
- Libraries named below that are not installed yet (TanStack Query, Zustand,
  React Hook Form, FlashList, i18n) enter with the first task that needs them,
  with a decision in `decisions/`. Their absence is not a finding.

## §1 Non-negotiable

1. TypeScript strict. No `any` (use `unknown` and narrow), no `@ts-ignore`.
2. Data types come from the Supabase schema, generated, never hand-written.
3. RLS on every table; schema only through migrations, never the dashboard.
4. The app never decides permissions or sensitive business rules.
5. No secrets in the repo, no hand-written production URLs.
6. Tests before code, and they fail first.
7. One task, one PR, linking task and spec.
8. The API contract (`api/`, `postman/`) is generated, never edited by hand.
9. If the spec does not define it, do not improvise: stop and ask.

## §2 TypeScript

- `@ts-expect-error` only with a comment and a task. `type` for unions and
  shapes, `interface` for component props.
- Props, hook returns and network responses are typed. The same entity is not
  redefined in two features.

## §3 Structure and imports

- Imports go one way: `app → features → components/hooks → lib/theme`.
- A feature never imports another feature: shared code moves up to `src/*`.
- Always the `@/` alias, never chained `../../`. `src/lib` never imports from
  `features`.
- File name = export name; a component file exports only that component.

## §4 Components and screens

- Function components, no classes. A screen composes: over ~150 lines or
  holding a business rule, extract a hook or a feature component.
- `src/components` knows nothing of the domain and never calls Supabase.
- Long lists: `FlashList` with a stable `keyExtractor`, never the index.
- Memoise only with a measurement behind it.

## §5 State and data

- Server data in TanStack Query, never copied into a store. UI state in
  Zustand (small, per domain). Local state in `useState` by default.
- One Supabase client, in `src/lib/supabase.ts`. No screen calls Supabase
  directly: always through a feature data hook.
- Every network operation handles loading, error (with a recovery action) and
  empty.

## §6 Styles

- Unistyles reading `src/theme`. No Tailwind. Zero magic values: colors,
  spacing, radii and type come from tokens; a missing token is added to the
  theme.
- Glass only through `<GlassSurface>`, always with its fallback (Android,
  iOS < 26, Reduce Transparency).

## §7 Accessibility and text

- Interactive elements: `accessibilityRole` and `accessibilityLabel`, touch
  target at least 44×44, respect Reduce Motion.
- No visible hardcoded text: through i18n, errors included. Until i18n exists,
  fixed UI text lives as constants in the component (decision 001).

## §8 Backend

- One responsibility per migration. RLS policy per verb, never `for all`.
- Business logic in Postgres functions; Edge Functions for secrets and third
  parties. Each Edge Function validates input with Zod first; that schema feeds
  the OpenAPI.
- Stable error codes, nothing internal leaked, no secret in a log. Anything a
  phone can retry is idempotent.

## §9 Testing

- Co-located `*.test.ts(x)`. Test behaviour, not internal state.
- RLS is tested with several users (A, B, anonymous), not just a 200.
- Complex test setup is a sign the code should be split.

## §10 Errors

- Expected errors are handled and shown in the user's language with a way out.
- No `console.log` reaching `main`. No empty `catch`.

## §11 Git and PRs

- Conventional Commits, one branch per task. A bug found mid-task is a new
  task, never a fix slipped into the PR.

## §12 Definition of Done

Meets the spec's criteria · types and lint green · new tests and the whole
suite green · migration and RLS included and tested · contract regenerated if
the API changed · seeders updated · no secrets, no `any`, no hardcoded values.
