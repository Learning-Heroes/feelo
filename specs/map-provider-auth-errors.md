# Spec — Map provider sign-in errors (account exists, provider unavailable) in mapAuthError

- Task: [[App] — Mapear los errores del acceso con proveedor (cuenta ya existente, proveedor no disponible) en mapAuthError](https://app.notion.com/p/433bd3bd193b81958358cac75bb509bd)
- Branch: `feat/map-provider-auth-errors`
- Estimate: 5 SP (files 2 + layers 0 + schema/dependency 0 + rule at risk 1 + open unknowns 2)
- Status: approved
- Approved-by: antonicarol, 2026-12-14, /approve-spec
- Validation owner: Toni (Frontend Owner)

## Context
- `src/features/auth/mapAuthError.ts:7-16` maps Supabase errors to `messages.errors`: `invalid_credentials`, `weak_password`, status 429 / rate-limit codes (`:13`, `RATE_LIMIT_CODES` pattern), offline; anything else becomes `errors.unknown` and is logged with `console.error`. Provider sign-in codes fall into «Algo ha fallado» today.
- `src/features/auth/messages.ts:20-33` holds the `errors` texts.
- `src/features/auth/mapAuthError.test.ts:16-52` covers the current branches and asserts on hardcoded Spanish literals, not on `messages`.
- Callers that will also receive the new branches: `useAuthSubmit.ts:3,20`, `useLogin.ts:1,10`, `useRegister.ts:14,24` (its `signUp` at `:19-24` is where `email_exists` would come from), `LogoutButton.tsx:4,14`.
- `specs/auth-email-password.md:105` and `:118` left an already-registered email on the generic message, pending Iskren. Decided at checkpoint 1 (human reviewer): this spec supersedes those lines for `email_exists` (see Scope).
- Supabase Auth codes `email_exists`, `identity_already_exists`, `provider_disabled` and `oauth_provider_not_supported`: confirmed to exist by the human reviewer at checkpoint 1.
- This task is the base for `specs/google-sign-in-supabase-oauth.md`.

## Scope
**In:**
- Two texts in `messages.errors`, worded exactly as in the Notion task (confirmed at checkpoint 1, no rewording): `accountExists` («Ya existe una cuenta con ese email. Entra con tu método habitual.») and `providerUnavailable` («Este método de acceso no está disponible ahora.»).
- `accountExists` also shows on the register screen, reached through `useRegister` → `signUp` (`useRegister.ts:19-24`). Accepted, deliberate decision of the human reviewer at checkpoint 1; it supersedes `specs/auth-email-password.md:105,118` for `email_exists`.
- Two code Sets in `mapAuthError.ts`, following `RATE_LIMIT_CODES`: account exists = `email_exists`, `identity_already_exists`; provider unavailable = `provider_disabled`, `oauth_provider_not_supported`. Existing branches keep their behaviour.
- Tests in `mapAuthError.test.ts`.

**Out:**
- Provider login flow, button and hooks (the Google sign-in task).
- User cancelling in the browser (not a Supabase error; handled by the Google sign-in task).
- `useAuthSubmit`, `useLogin`, `useRegister`, `LogoutButton` and the screens: not touched.
- i18n, network and E2E tests.
- Rewriting the existing literal-based tests to use `messages`: decided out by the human reviewer at checkpoint 1; they stay as they are.

## Planned changes
```
src/features/auth/messages.ts          # add errors.accountExists, errors.providerUnavailable
src/features/auth/mapAuthError.ts      # add two code Sets + two branches; existing branches unchanged
src/features/auth/mapAuthError.test.ts # add the 8 cases below, asserting against messages.errors.*
```
Layer: hook/logic plus its text source. No schema, RLS, dependency or generated file (`api/`, `postman/`, `database.types.ts`) is touched.

## Acceptance criteria
| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Cuenta ya existente: error with code `email_exists` or `identity_already_exists` → `mapAuthError` returns `messages.errors.accountExists`. | `email_exists_devuelve_cuenta_existente`, `identity_already_exists_devuelve_cuenta_existente` |
| 2 | Proveedor no disponible: code `provider_disabled` or `oauth_provider_not_supported` → returns `messages.errors.providerUnavailable`. | `provider_disabled_devuelve_no_disponible`, `oauth_provider_not_supported_devuelve_no_disponible` |
| 3 | Sin regresiones: `invalid_credentials`, `weak_password`, rate limit, offline and unknown return the same texts as before. | `invalid_credentials_no_cambia`, `rate_limit_no_cambia` (429), `codigo_desconocido_sigue_en_unknown` (+ `console.error`), `error_no_auth_no_se_confunde` (generic `Error` → unknown, never accountExists); existing tests in `mapAuthError.test.ts:16-52` |
| 4 | Sin literales: the new texts live only in `messages.ts`. | Manual: search the repo for both new strings; only `messages.ts` matches. |

Checks: `pnpm test` · `pnpm lint` · `pnpm typecheck`. Test data: none.

## Risks
- **Branch order.** A new code could shadow an existing branch if checks are reordered (`mapAuthError.ts:11-15`). The new branches go after the existing ones; whether any code matches two branches was not checked.
- **Auth regressions.** `learnings/workflow.md:6` (2026-10-27): auth changes silently regressed error handling. The regression tests for criterion 3 pass before the change (guards, not red tests). Only `invalid_credentials`, 429 and unknown get new cases; `weak_password` and offline rely on existing tests that the scout did not read in detail.
- **Callers not read.** `useAuthSubmit.ts` and the caller tests (`useAuthSubmit.test.ts`, `LoginScreen.test.tsx`, `RegisterScreen.test.tsx`, `LogoutButton.test.tsx`) were not checked for how they assert on returned strings. Run the full suite.
