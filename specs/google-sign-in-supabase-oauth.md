# Spec — Google sign-in with Supabase OAuth (button on Login and Register)

- Task: [[App] — Iniciar sesión con Google con Supabase OAuth (botón en Login y Registro)](https://app.notion.com/p/433bd3bd193b81a8a4d5eff0563218ef)
- Branch: `feat/google-sign-in-supabase-oauth`
- Estimate: 8 SP. Files to change, source and tests: 6 or more (3) + layers beyond the first: UI, hook/logic, data, no Edge Function (+2) + schema/migration/new dependency: trigger migration and `expo-web-browser` (+2) + could break a rule: security-definer trigger on every signup, secrets, auth-change learning, dependency approval (+1) + open unknowns, capped at 2 (+2) = 10 → 8 SP. Path: spec first from 3 SP (`decisions/0008-spec-first-from-3-sp.md`), human approval through the command (`decisions/0009-approve-spec-command.md`).
- Status: approved
- Approved-by: antonicarol, 2026-12-14, /approve-spec
- Validation owner: Toni (frontend: button, screens, hook, `expo-web-browser`), Rafa (data, RLS, Auth configuration)

## Context
Today the only way in is email and password. This task adds Google through the Supabase Auth OAuth provider: a «Continuar con Google» button, the flow in the system browser, the return to the app through `feelo://auth/callback`, and a session. Google accounts bring no `username`, so the trigger that creates their `public.user` row has to change.

What is true today (from the scout reports):

- **Screens and hooks.** `LoginScreen` and `RegisterScreen` render the submit button after the fields (`src/features/auth/LoginScreen.tsx:43`, `src/features/auth/RegisterScreen.tsx:60`). Their hooks are built on `useAuthSubmit` (`src/features/auth/useLogin.ts:7`, `src/features/auth/useRegister.ts:10`). The thin route wrappers are `app/(auth)/login.tsx`, `app/(auth)/register.tsx` and `app/(auth)/_layout.tsx`.
- **Session.** `useAuthStore` is the session source (`src/features/auth/useAuthStore.ts:17-18`). `app/_layout.tsx:15,31-35` calls `useAuthStore.init()` and holds the route guard, so a session set by a hook reaches the private area with no extra navigation.
- **Client.** `src/lib/supabase.ts:11-19` is the only Supabase client and sets `detectSessionInUrl: false`, so the code-for-session exchange must be explicit.
- **Texts and errors.** `src/features/auth/messages.ts:2-34` has no Google label and no `providerUnavailable` key. `src/features/auth/mapAuthError.ts:10-21` has no `provider_disabled` branch: it falls through to `errors.unknown`.
- **Deep link.** `app.config.ts:9` already sets `scheme: 'feelo'`. No route file for `feelo://auth/callback` exists under `app/`.
- **Dependency.** `package.json:26` has `expo-linking` but not `expo-web-browser`.
- **Trigger.** `public.handle_new_user` is defined in `supabase/migrations/20261027100348_create_user_and_auth_trigger.sql:24-41`. Per the task, it inserts into `public."user"` with `username` taken from `raw_user_meta_data`. The column is `not null` with a format `check` and a unique index.
- **Auth config.** `supabase/config.toml:156-164` holds `site_url` and `additional_redirect_urls`. `supabase/config.toml:320-335` contains only `[auth.external.apple]`, which is disabled and reads its secret through `env(...)` (`:323-329`). There is no Google block.
- **Earlier spec.** `specs/auth-email-password.md:11` left deep links (`feelo://auth/callback`) out of scope. This task needs them.
- **Tests.** Unit tests are in `src/features/auth/`: `LoginScreen.test.tsx`, `RegisterScreen.test.tsx`, `useAuthSubmit.test.ts`, `mapAuthError.test.ts`, `useAuthStore.test.ts`, `routeGuard.test.tsx` and `schemas.test.ts`. The integration test is `supabase/tests/user.rls.test.ts`, with a local-only URL guard at `:3-14,39`. No test covers Google or username generation in `handle_new_user`.
- **Environment.** Everything is tested against the local Docker stack. Nothing touches staging.

## Scope
**In** (the task's pieces table plus its Alcance):
- **Auth config.** Enable `[auth.external.google]` in `supabase/config.toml`, with client ID and secret read through `env(...)`. Add `feelo://auth/callback` to `additional_redirect_urls`. Add the new variables to `.env.example` with empty values.
- **Dependency.** Add `expo-web-browser` to open and close the OAuth session. Approved by the human; the record is entry 004 in Notion → Decisiones (written by the human's session). It needs no `app.config.ts` plugin, only a new dev build (`pnpm ios`).
- **Client.** `src/lib/supabase.ts` gets `flowType: 'pkce'` so the return carries a code.
- **Hook.** `useGoogleSignIn` in `src/features/auth/` asks for the URL with `signInWithOAuth` without an automatic redirect, opens it, and exchanges the returned code for a session. The redirect URL is built with `Linking.createURL('auth/callback')`. Errors go through `mapAuthError`.
- **UI.** `GoogleButton`, used in `LoginScreen` and `RegisterScreen`, plus the route `app/auth/callback.tsx`.
- **Texts.** All texts live in `messages.ts`; this spec adds only the Google button label there.
- **Prerequisite.** The task «Mapear los errores del acceso con proveedor» ([task](https://app.notion.com/p/433bd3bd193b81958358cac75bb509bd)) must be merged first: this task reuses `errors.providerUnavailable` and `errors.accountExists` from `messages.ts` and the `mapAuthError` mapping. If they are not on the branch when the worker starts, the worker stops and reports it; it does not implement them here. Owner of the ordering: Génesis.
- **Data.** A new migration adapts `handle_new_user` for accounts with no `username`. The username comes only from the email local part (the Google name is not used), with the rule in Planned changes and criteria 6 and 7.
- **Tests.** Unit tests for the hook and the button, and local integration tests for the trigger with an account that has no `username`.
- **Docs.** A `README.md` note with the steps to set up Google credentials locally.

**Out** (from the task):
- Apple or any other provider. On iOS, offering Google later forces «Iniciar sesión con Apple»; that is a separate task.
- Linking several identities to one account.
- Setting up credentials in the Google Cloud console. That is manual and Rafa does it.
- Any change on staging or production: no `link`, no `--linked`, no `db push` of this migration, no `functions deploy`.
- Password recovery, email confirmation and E2E (Maestro).
- Editing the existing migration `20261027100348_create_user_and_auth_trigger.sql`.
- Changes to the RLS policies of `public.user`.
- The mapping of the provider error codes (`email_exists`, `identity_already_exists`, `provider_disabled`, `oauth_provider_not_supported`) and its texts: separate task «Mapear los errores del acceso con proveedor» (link in Scope, Prerequisite).

## Planned changes
```
src/lib/supabase.ts:11-19                     # + flowType: 'pkce' in the client options
src/lib/supabase.test.ts                      # new test: cliente_se_crea_con_pkce (client created with flowType 'pkce')
src/features/auth/useGoogleSignIn.ts          # new: hook on the useAuthSubmit pattern (useLogin.ts:7, useRegister.ts:10); signInWithOAuth({ provider: 'google', redirectTo: Linking.createURL('auth/callback') from expo-linking (package.json:26, scheme from app.config.ts:9), skipBrowserRedirect }) → open in system browser → exchangeCodeForSession; cancel → no error, no session; errors → mapAuthError
src/features/auth/useGoogleSignIn.test.ts     # new: pulsar_pide_url_con_redirect, retorno_con_codigo_crea_sesion, cancelar_navegador_no_muestra_error, proveedor_deshabilitado_muestra_mensaje (mocked `mapAuthError`), retorno_sin_codigo_no_crea_sesion
src/features/auth/GoogleButton.tsx            # new: «Continuar con Google» button, text from messages.ts
src/features/auth/GoogleButton.test.tsx       # new: button unit test
src/features/auth/LoginScreen.tsx:43          # render GoogleButton next to the submit button
src/features/auth/RegisterScreen.tsx:60       # render GoogleButton next to the submit button
src/features/auth/LoginScreen.test.tsx        # boton_google_en_login_y_registro (Login half)
src/features/auth/RegisterScreen.test.tsx     # boton_google_en_login_y_registro (Register half)
src/features/auth/messages.ts:2-34            # + Google button label only (error texts come from the prerequisite task)
app/auth/callback.tsx                         # new: outside the (auth) and (app) groups (their Stack.Protected guards flip with the session); renders only <Redirect href="/" />, the guard in app/_layout.tsx decides where the person goes
app/auth/callback.test.tsx                    # new: callback_redirige_a_raiz (renders <Redirect href="/" />)
supabase/migrations/<ts>_handle_new_user_without_username.sql   # new: create or replace handle_new_user (from 20261027100348_…sql:24-41); keeps security definer + set search_path = ''; username from metadata if present (email registration unchanged), else generated from the email local part only: lowercase, keep a-z 0-9 _, if shorter than 3 prefix `user_`, truncate to 20, must match ^[a-z0-9_]{3,20}$; if lower(candidate) exists append a numeric suffix, truncating the base so the total stays ≤ 20; loop with an exception handler on unique_violation, retry with a new suffix, up to 5 attempts, then fail
supabase/tests/<handle_new_user test>.test.ts # new, local only, reuses the URL guard of user.rls.test.ts:3-14: usuario_google_crea_fila_con_username, username_colision_genera_otro, email_con_caracteres_raros (local part only of invalid characters → `user_…`), email_local_part_corta (very short local part → `user_` prefix), email_local_part_larga (longer than 20 → truncated to 20), registro_email_mantiene_username; race/unique_violation retry only if the local test can force it (otherwise review, see Risks)
supabase/tests/user.rls.test.ts               # + rls_user_intacta (A cannot read B's row after the trigger change)
supabase/config.toml:156-164                  # + feelo://auth/callback in additional_redirect_urls (config, the only place the literal lives)
supabase/config.toml:320-335                  # + [auth.external.google] modelled on the apple block (:323-329), client_id and secret via env(...)
.env.example                                  # + Google client ID / secret variables, empty values (file not found by the scout, see Risks)
package.json:26                               # + expo-web-browser (approved by the human, Notion → Decisiones 004); no app.config.ts plugin, new dev build needed (pnpm ios); lockfile changes
README.md                                     # + Spanish note: how to set local Google credentials (Supabase section not read by the scout)
```
Layers: UI (GoogleButton, Login and Register, callback route) → hook/logic (useGoogleSignIn, messages) → data (migration, config.toml). No Edge Function.

Generated: no table or contract changes are planned, so `src/lib/database.types.ts`, `api/` and `postman/` should not change. Run `pnpm dlx supabase gen types typescript --local` to confirm. If anything differs, regenerate it (and run `pnpm api:sync` if the contract changes) in the same PR. Never edit generated files by hand.

Nothing outside this list gets touched.

## Acceptance criteria
Copied from the task. Every test is written first and must fail first.

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Botón visible. Dadas las pantallas de Login y de Registro, entonces muestran «Continuar con Google» (texto desde `messages.ts`). | `boton_google_en_login_y_registro` (unit: `LoginScreen.test.tsx`, `RegisterScreen.test.tsx`) |
| 2 | Inicio del flujo. Cuando la persona pulsa el botón, entonces se pide a Supabase la URL de Google con redirección a `feelo://auth/callback` y se abre en el navegador del sistema. | `pulsar_pide_url_con_redirect` (unit, mocked Supabase client: `signInWithOAuth` with `provider: 'google'` and `redirectTo` equal to the value `Linking.createURL('auth/callback')` returns, same helper or mocked; in a real build that is `feelo://auth/callback`; returned URL opened). Plus `cliente_se_crea_con_pkce` (unit: `src/lib/supabase.test.ts`) and `callback_redirige_a_raiz` (unit: `app/auth/callback.test.tsx`) |
| 3 | Sesión al volver. Dado un retorno correcto con código, entonces se canjea por una sesión y `useAuthStore` la refleja (el guard de rutas lleva al área privada). | `retorno_con_codigo_crea_sesion` (unit: `exchangeCodeForSession` called, store has the session); guard behaviour already covered by `routeGuard.test.tsx` |
| 4 | Cancelación. Si la persona cierra el navegador sin completar el flujo, entonces la pantalla queda como estaba, sin error visible y sin sesión. | `cancelar_navegador_no_muestra_error` (unit: browser returns `cancel`) |
| 5 | Errores. Un error de Supabase se muestra con el texto de `mapAuthError`; los inesperados se registran como hasta ahora. | `proveedor_deshabilitado_muestra_mensaje` (unit, mocked `mapAuthError`: a Supabase error makes `useGoogleSignIn` call `mapAuthError` and show the text it returns; the code mapping itself is tested in the prerequisite task); `retorno_sin_codigo_no_crea_sesion` (unit: no session, error message) |
| 6 | Cuenta nueva sin username. Dada una cuenta nueva de Google, entonces el trigger crea su fila en `public.user` con un `username` válido (3–20 caracteres, minúsculas, números o guion bajo) y único. | `usuario_google_crea_fila_con_username`, `email_con_caracteres_raros`, `email_local_part_corta`, `email_local_part_larga` (integration, local; every result matches `^[a-z0-9_]{3,20}$`) |
| 7 | Colisión. Si el username generado ya existe, entonces se genera otro distinto y no falla el alta. | `username_colision_genera_otro` (integration, local, suffix keeps the total ≤ 20); `unique_violation` retry only if the local test can force it, otherwise review |
| 8 | Sin regresión en email y contraseña. El registro con email sigue exigiendo y guardando su `username` como hasta ahora. | `registro_email_mantiene_username` (integration, local) plus the existing `RegisterScreen.test.tsx` and `schemas.test.ts` staying green |
| 9 | Seguridad y configuración. Ningún secreto en el repo; `.env.example` solo con valores vacíos; `handle_new_user` conserva `security definer` y `search_path` fijado; RLS de `public.user` intacta. | `sin_secretos_en_el_repo` (review: search for the client secret in the repo and `config.toml`, only `env(...)` references); `rls_user_intacta` (integration, local). `security definer` / `search_path`: review of the new migration (the task gives no test case) |
| 10 | Dependencia y decisión. `expo-web-browser` está aprobado y registrado en Decisiones antes del merge. | Manual: the approval is given by the human and the record is entry 004 in Notion → Decisiones; link it from the PR before merge (the task gives no test case) |
| 11 | Sin literales. Textos solo en `messages.ts`; ningún valor de configuración escrito a mano. | Review: no UI string literals in `GoogleButton`, `useGoogleSignIn` or the callback route; no hand-written config values: the redirect URL comes from `Linking.createURL('auth/callback')`, and the literal `feelo://auth/callback` appears only in `supabase/config.toml` (the task gives no test case, see Risks) |

## Risks
- **Spec gate.** No code until a human sets this spec to `approved`. Sources: `AGENTS.md:88`, `decisions/0008-spec-first-from-3-sp.md`, `decisions/0009-approve-spec-command.md` (they supersede 0004 and 0005). This revision reset the status to `draft`; the human approves again.
- **New dependency.** `expo-web-browser` is approved by the human; the entry is 004 in Notion → Decisiones, being written by the human's session (`AGENTS.md:29`). Criterion 10 stays a manual check. It needs no `app.config.ts` plugin, only a new dev build (`pnpm ios`, not Expo Go); the lockfile changes.
- **Trigger runs on every signup.** A bug in the new `handle_new_user` breaks signup for everyone, including email and password. It must keep `security definer` and `set search_path = ''`, and it must be a new migration, never an edit of the applied one (`supabase/AGENTS.md`). Try it locally first (`AGENTS.md`, "Supabase has two dev modes"). Decides: Rafa.
- **Username rule.** Human decision of 2026-12-14, owner Rafa: email local part only, rule in Planned changes. The unique_violation retry (5 attempts) may not be testable in the local integration test; if not, it is covered by review of the migration. After 5 failed attempts the signup fails, which is the accepted limit for criterion 7.
- **Auth changes need a re-check.** `learnings/workflow.md:6` says to re-check RLS, env handling and error handling on every auth change.
- **Secrets.** No secret goes in the repo; only `.env.example` with empty values is versioned (`AGENTS.md:68`, `AGENTS.md:98`). `.claude/settings.json` denies reading `.env` and `.env.*`, so a human must set the local Google credentials. The credentials are pending from Rafa: until they arrive, only mocks are possible, with no end-to-end run. Génesis tracks that block (`AGENTS.md:106`).
- **PKCE (closed).** Decided by Rafa and Toni: `flowType: 'pkce'` is set in `src/lib/supabase.ts`. Without PKCE Google returns tokens, not a code, and `exchangeCodeForSession` fails. Covered by `cliente_se_crea_con_pkce`. Changing the client options affects every auth call, so re-run the existing auth tests.
- **Callback route (closed).** `app/auth/callback.tsx` sits outside `(auth)` and `(app)` and only redirects to `/`. A wrong path could still show «Unmatched Route» (the task lists "el deep link no llegando a la ruta correcta" as a risk zone); this needs a manual check on a dev build, as no automated test covers a real deep link.
- **Test mocks.** Where `expo-web-browser` gets mocked in tests (per test or in a shared setup) was not reported.
- **Prerequisite (decided).** The task «Mapear los errores del acceso con proveedor» ([task](https://app.notion.com/p/433bd3bd193b81958358cac75bb509bd)) is not absorbed; it must be merged first, because this task reuses `errors.providerUnavailable` and `errors.accountExists` from `messages.ts` and the `mapAuthError` mapping. If they are not on the branch when the worker starts, the worker stops and reports it; it does not implement them here. Owner of the ordering: Génesis.
- **Seed may depend on the trigger.** The scout did not read `supabase/seed.sql`. `specs/auth-email-password.md:48` says the seed users A and B get their `public."user"` rows through the trigger, with `username` in the metadata. The new trigger must keep that path, or `db reset --local` breaks.
- **Files the scout did not find or read.** The scout's glob found no `.env.example`, so it may need to be created (`AGENTS.md:98` says it is versioned). The `README.md` Supabase section was not read. Whether `app/(auth)/login.tsx` and `register.tsx` contain more than the wrapper is unknown. Adding the dependency also changes the pnpm lockfile, which the scouts did not report.
- **Text location.** `app/AGENTS.md:51` says all text goes through i18n. `decisions/0002-expo-scaffold-and-base-dependencies.md:35` allows constants until i18n exists, and the task asks for `messages.ts`. Confirm with Toni.
- **Generated types.** A trigger-only change should leave `database.types.ts` and `api/` unchanged (`AGENTS.md:97`). This is unconfirmed until `gen types --local` runs.
- **Apple sign-in on iOS.** Offering Google on iOS later requires Apple sign-in, which is out of scope here. This can block an iOS release until the Apple task ships. Decides: Iskren.
- **Criteria without a task test case.** Criteria 10, 11 and the `security definer` / `search_path` part of 9 have no test case in the task. They are verified only by manual review. Génesis can add test cases if that is not enough.
