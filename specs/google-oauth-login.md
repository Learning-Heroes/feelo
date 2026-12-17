# Spec — Google sign-in with Supabase OAuth (button in Login and Register)

- Task: [[App] — Iniciar sesión con Google con Supabase OAuth (botón en Login y Registro)](https://app.notion.com/p/433bd3bd193b81a8a4d5eff0563218ef)
- Branch: `feat/google-oauth-login`
- Estimate: 8 SP (scored 10, mapped to 8; task effort L)
- Status: approved
- Approved-by: antonicarol, 2026-12-17, /approve-spec
- Revision: round 2 (2026-12-17). Worker round 1 produced every file in the planned list and was GREEN (255 unit tests, 20 integration tests). **Remaining work for the worker: only the PKCE change in `src/lib/supabase.ts` and its test in `src/lib/supabase.test.ts`.** The `.env.example` lines are a human step (see Planned changes).
- Validation owner: Toni (frontend), Rafa (migration, config, auth)

## Context
- Login and Register only offer email + password. Buttons live in `src/features/auth/LoginScreen.tsx:43` and `RegisterScreen.tsx`, next to `AuthSubmitButton`; submit state comes from `useAuthSubmit.ts:6`. Hook pattern: `useLogin.ts:8`, `useRegister.ts:11`.
- `src/features/auth/mapAuthError.ts:10-16` maps known codes, everything else is generic + `console.error`. Texts live in `src/features/auth/messages.ts:20-33`.
- `src/lib/supabase.ts:11-19` creates the client with `detectSessionInUrl: false` (`:17`) and **no `flowType`**, so supabase-js uses the implicit flow: a real Google return carries tokens and no `code`, and the `exchangeCodeForSession` path of `useGoogleSignIn` would fail outside the mocked test (round 1 finding). The code exchange after OAuth is manual, so the client must use PKCE.
- `src/lib/supabase.test.ts:21-52` already tests the client (`withEnv()`, `loadClient()` via `jest.requireActual`, `jest.resetModules()` in `afterEach`); extend it for `flowType`.
- `app.config.ts:9` already has scheme `feelo`. There is no `auth/callback` route under `app/` and `expo-web-browser` is not in `package.json` (`expo-linking` is).
- `app/_layout.tsx:39-43` guards routes by session (`Stack.Protected`); the callback must not break it.
- `supabase/config.toml:320-336` has `[auth.external.apple]` (uses `env(...)` for the secret) as template; no `[auth.external.google]`. `skip_nonce_check` (`:333`) is "required for local sign in with Google auth", currently `false`. Redirect URLs at `:160`/`:164` are http only.
- `supabase/migrations/20261027100348_create_user_and_auth_trigger.sql:5` has `username text not null check (username ~ '^[a-z0-9_]{3,20}$')`; `handle_new_user` (`:24-41`) inserts `raw_user_meta_data ->> 'username'`, which is NULL for Google accounts, so the insert fails. Revokes at `:43` and `:62-63`.
- `specs/auth-email-password.md:11` and `:101` put deep links (`feelo://auth/callback`) out of scope. This task supersedes that for the callback only.
- `src/lib/database.types.ts:26-47` is generated.

## Scope
**In:**
- "Continuar con Google" button in Login and Register.
- `useGoogleSignIn` hook: `supabase.auth.signInWithOAuth` + `expo-web-browser` + `exchangeCodeForSession`, redirect `feelo://auth/callback`.
- Handling of the `feelo://auth/callback` URL (see Risks, assumption A2).
- `provider_disabled` mapped to a new message.
- `[auth.external.google]` in `supabase/config.toml` via `env(...)`, `feelo://auth/callback` added to `additional_redirect_urls`.
- New migration replacing `handle_new_user` so accounts without username work (username generated inside the function; column stays `not null`).
- `.env.example` empty vars (added by a human by hand, not by an agent) + README note.
- PKCE: `flowType: 'pkce'` on the Supabase client in `src/lib/supabase.ts` (keep `detectSessionInUrl: false`) and a test for it.
- ADR `decisions/0014-*.md` approving `expo-web-browser` (criterion 10).
- Tests with mocks only.

**Out:**
- End-to-end test against real Google (no Google Cloud credentials; Toni, 2026-12-17).
- Apple sign-in, other providers, account linking UI.
- Email confirmation, password recovery, other deep links (still out per `specs/auth-email-password.md`).
- Staging: no `link`, `db push`, `config push`, `--linked`; local Docker only.
- Edge Function, RLS policy changes, making `username` nullable.
- Hand-editing generated files.

## Task data (copied literally)
Pasted verbatim from the Notion task (Spanish). Type Feature, Effort L.

**Título:** [App] — Iniciar sesión con Google con Supabase OAuth (botón en Login y Registro)

**Resumen:** Permitir entrar con Google desde Login y Registro usando el proveedor OAuth de Supabase Auth: botón «Continuar con Google», flujo en el navegador del sistema, vuelta a la app por feelo://auth/callback y sesión iniciada. Las cuentas de Google no traen username, así que hay que adaptar el trigger que crea su fila en public.user.

**Contexto:** hoy solo email y contraseña. LoginScreen y RegisterScreen usan useLogin / useRegister sobre useAuthSubmit; la sesión la gestiona useAuthStore (onAuthStateChange). El esquema feelo:// ya está en app.config.ts. Trigger actual: public.handle_new_user inserta en public."user" con username tomado de raw_user_meta_data; la columna es not null con check de formato. La spec de auth dejó fuera los deep links (feelo://auth/callback); esta tarea los necesita. config.toml no tiene ningún proveedor externo habilitado. Todo con el stack local en Docker; nada toca staging. Valida: frontend → Toni; datos, RLS y config de Auth → Rafa.

**Piezas:**
- Configuración de Auth: habilitar [auth.external.google] en config.toml leyendo cliente y secreto de env(...); añadir feelo://auth/callback a las URLs de redirección. Variables nuevas en .env.example (valores vacíos).
- Dependencia: expo-web-browser para abrir y cerrar la sesión OAuth. Requiere aprobación de Toni y entrada en Decisiones.
- Hook: useGoogleSignIn en src/features/auth/: pide la URL con signInWithOAuth sin redirección automática, la abre, y al volver canjea el código por sesión. Errores por mapAuthError.
- UI: GoogleButton y su uso en LoginScreen y RegisterScreen.
- Textos: todos en messages.ts.
- Datos: migración que adapta handle_new_user para cuentas sin username: se genera uno válido y único a partir del email o el nombre, respetando el formato y el índice único.

**Alcance incluye:** todas las piezas; tests unitarios del hook y del botón; test de integración local del trigger con una cuenta sin username; nota en README.md con los pasos para configurar credenciales de Google en local.

**No incluye:** Apple u otros proveedores; vincular varias identidades; configuración en la consola de Google Cloud y cualquier cambio en staging/producción; recuperación de contraseña, confirmación por email y E2E.

**Casos de prueba:**

Happy path:
- boton_google_en_login_y_registro — render de ambas pantallas → texto «Continuar con Google» (unit, crit 1)
- pulsar_pide_url_con_redirect — pulsar con cliente Supabase mockeado → signInWithOAuth con provider:'google' y redirectTo:'feelo://auth/callback', y se abre la URL devuelta (unit, crit 2)
- retorno_con_codigo_crea_sesion — navegador devuelve URL con código → se llama exchangeCodeForSession y el store tiene sesión (unit, crit 3)
- usuario_google_crea_fila_con_username — insertar en auth.users un usuario sin username en metadatos (local) → fila en public.user con username que cumple el formato (integración, crit 6)

Edge cases:
- cancelar_navegador_no_muestra_error — el navegador devuelve cancel → sin error y sin sesión (unit, crit 4)
- username_colision_genera_otro — ya existe un usuario con el username que saldría → se crea con otro y sin fallo (integración, crit 7)
- email_con_caracteres_raros — email con puntos, signos y mayúsculas → username que cumple el check (integración, crit 6)
- registro_email_mantiene_username — alta con email y contraseña con su username → se guarda ese username (integración, crit 8)

Errores:
- proveedor_deshabilitado_muestra_mensaje — Supabase devuelve provider_disabled → texto de providerUnavailable (unit, crit 5)
- retorno_sin_codigo_no_crea_sesion — URL de vuelta sin código → sin sesión y con mensaje de error (unit, crit 5)
- sin_secretos_en_el_repo — búsqueda del secreto de cliente en el repo y en config.toml → solo referencias env(...) (revisión, crit 9)
- rls_user_intacta — usuario A no lee la fila de B tras el cambio del trigger (integración, crit 9)

**Hints:** src/features/auth/useGoogleSignIn.ts y GoogleButton.tsx (tests co-locados), supabase/migrations/<ts>_handle_new_user_without_username.sql, supabase/config.toml, .env.example, README.md. Migración nueva, nunca editar la existente. Patrón: resto de hooks de src/features/auth/ y sus tests; supabase/tests/user.rls.test.ts para el test de integración (con guardián de URL local). Redirección: el esquema feelo ya existe; falta añadir feelo://auth/callback a additional_redirect_urls y registrar la ruta que recibe el retorno. Username generado: parte local del email o nombre, normalizado al formato, recortado, sufijo numérico si hay colisión. Regenerar tipos: pnpm dlx supabase gen types typescript --local y pnpm api:sync si cambia el contrato; nunca editar a mano api/, postman/ ni database.types.ts.

**Restricciones:** TS estricto, sin any, alias @/, Zod en los bordes, todo en local (sin link, --linked ni functions deploy).

**Reproducir:** pnpm install · pnpm dlx supabase start · pnpm dlx supabase db reset --local · pnpm test · lint y tipos. Datos de prueba: usuarios A y B de la seed y un usuario simulado de Google sin username (en el test de integración). Zonas de riesgo: el trigger rompiendo el alta; secretos en el repo; el deep link no llegando a la ruta; regresión del registro por email.

**Dependencias:** credenciales de Google Cloud (Rafa, pendiente: se prueba con mocks); aprobación expo-web-browser y Decisiones (Toni: aprobada, ver arriba); tarea «Mapear errores del acceso con proveedor en mapAuthError» (recomendable antes, no bloquea).

**Human answers (Antoni Carol, frontend owner, 2026-12-17):**
1. expo-web-browser is APPROVED by Toni: record it in a new ADR `decisions/0014-*.md` (criterion 10).
2. Everything goes in ONE branch and ONE PR (frontend + migration + config).
3. Google Cloud credentials are not available: mocks only for the Google flow, no end-to-end test.

**Names fixed by the task:** `useGoogleSignIn`, `GoogleButton`, `feelo://auth/callback`, `[auth.external.google]`, `handle_new_user`, `provider_disabled`, `providerUnavailable`, `mapAuthError`, `messages.ts`, label `Continuar con Google`. Test names above are the exact test names (use them as `it`/`test` titles).

## Planned changes
```
package.json, pnpm-lock.yaml                      # add expo-web-browser (pnpm expo install)
decisions/0014-expo-web-browser-for-oauth.md      # new ADR, format of 0003; accepted, decided by Antoni (Toni), 2026-12-17
src/features/auth/useGoogleSignIn.ts              # hook: signInWithOAuth(skipBrowserRedirect) -> openAuthSessionAsync -> exchangeCodeForSession; uses useAuthSubmit pattern
src/features/auth/useGoogleSignIn.test.ts         # mocks supabase + expo-web-browser
src/features/auth/GoogleButton.tsx                # shared button (name per task), label from messages.ts, a11y role/label, touch target 44
src/features/auth/GoogleButton.test.tsx
src/features/auth/LoginScreen.tsx                 # render button
src/features/auth/RegisterScreen.tsx              # render button
src/features/auth/LoginScreen.test.tsx            # extend
src/features/auth/RegisterScreen.test.tsx         # extend
src/features/auth/mapAuthError.ts                 # provider_disabled -> errors.providerUnavailable
src/features/auth/mapAuthError.test.ts            # extend
src/features/auth/messages.ts                     # googleButton text + errors.providerUnavailable (+ cancelled if needed)
app/auth/callback.tsx (or equivalent)             # thin route for feelo://auth/callback, see A2; must not break the guard
src/features/auth/routeGuard.test.tsx             # extend: callback route does not break guard
jest.setup.ts / jest/ mocks                       # only if expo-web-browser needs a mock; list exact file when implementing
supabase/config.toml                              # [auth.external.google] enabled, client_id/secret env(...), skip_nonce_check per A1; additional_redirect_urls += feelo://auth/callback
supabase/migrations/<ts>_handle_new_user_without_username.sql  # create or replace handle_new_user: generate username when metadata has none; keep security definer, set search_path = '', revoke at original :43
supabase/tests/user.rls.test.ts                   # extend: OAuth-style auth user (no username) gets a valid public.user row; existing tests intact
src/lib/database.types.ts                         # regenerate only if it changes (gen types --local)
README.md                                         # note (Spanish) on Google setup
src/lib/supabase.ts                               # ROUND 2: add flowType: 'pkce' to the auth options; keep detectSessionInUrl: false
src/lib/supabase.test.ts                          # ROUND 2: new test (must fail first): the client is created with auth flowType 'pkce' (and detectSessionInUrl false); existing tests intact
```

HUMAN STEP, not a worker task: `.env.example` gets the two empty lines `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=`, added by hand by Antoni Carol in the worktree before round 2 (agents cannot read or edit `.env.*`: deny rule). The worker and the tester must NOT try to read or edit `.env.example`. The tester checks it only through `git status`, `git diff --stat` and `git diff --name-only`, never by opening it.

Round 2 scope for the worker: only `src/lib/supabase.ts` and `src/lib/supabase.test.ts`. Everything else above was done in round 1 (GREEN) and must not change.
Generated (`api/`, `postman/`, `database.types.ts`) only via `api:sync` / `gen types` in the same PR, never by hand.

## Acceptance criteria
Copied from the task, numbered as the task numbers them.

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Botón visible: Login y Registro muestran «Continuar con Google» (texto desde messages.ts). | `boton_google_en_login_y_registro` (unit; in `LoginScreen.test.tsx` and `RegisterScreen.test.tsx` and/or `GoogleButton.test.tsx`) |
| 2 | Inicio del flujo: al pulsar, se pide a Supabase la URL de Google con redirección a feelo://auth/callback y se abre en el navegador del sistema. | `pulsar_pide_url_con_redirect` (unit, `useGoogleSignIn.test.ts`) |
| 3 | Sesión al volver: con retorno correcto con código, se canjea por sesión y useAuthStore la refleja (el guard de rutas lleva al área privada). | `retorno_con_codigo_crea_sesion` (unit, `useGoogleSignIn.test.ts`) |
| 4 | Cancelación: si se cierra el navegador sin completar, la pantalla queda como estaba, sin error visible y sin sesión. | `cancelar_navegador_no_muestra_error` (unit, `useGoogleSignIn.test.ts`) |
| 5 | Errores: un error de Supabase se muestra con el texto de mapAuthError; los inesperados se registran como hasta ahora. | `proveedor_deshabilitado_muestra_mensaje` (unit), `retorno_sin_codigo_no_crea_sesion` (unit) |
| 6 | Cuenta nueva sin username: el trigger crea su fila en public.user con username válido (3–20 caracteres, minúsculas, números o guion bajo) y único. | `usuario_google_crea_fila_con_username`, `email_con_caracteres_raros` (integración, `supabase/tests/user.rls.test.ts`) |
| 7 | Colisión: si el username generado ya existe, se genera otro distinto y no falla el alta. | `username_colision_genera_otro` (integración) |
| 8 | Sin regresión en email y contraseña: el registro con email sigue exigiendo y guardando su username. | `registro_email_mantiene_username` (integración) |
| 9 | Seguridad y configuración: ningún secreto en el repo; .env.example solo con valores vacíos; handle_new_user conserva security definer y search_path fijado; RLS de public.user intacta. | `sin_secretos_en_el_repo` (revisión), `rls_user_intacta` (integración) |
| 10 | Dependencia y decisión: expo-web-browser aprobado y registrado en Decisiones antes del merge. | Review: ADR `decisions/0014-*.md` exists, status accepted (the Notion Decisiones entry is made by a human) |
| 11 | Sin literales: textos solo en messages.ts; ningún valor de configuración escrito a mano. | Review + lint (no hard-coded strings or config values; redirect URL and texts come from constants/messages) |

Round-2 addition (from the round 1 finding, not a task criterion): the Supabase client uses PKCE so the real Google return carries a `code`. Test: in `src/lib/supabase.test.ts`, loading the client with env set shows it was created with `auth.flowType === 'pkce'` (e.g. mock `createClient` from `@supabase/supabase-js` and assert the options include `flowType: 'pkce'` and `detectSessionInUrl: false`, or read the client's `flowType`). Must fail before the change.

## Risks
- Assumption A6: test cases `retorno_sin_codigo_no_crea_sesion` shows "un mensaje de error" but the task gives no text: use the existing generic error text from `messages.ts` (or `mapAuthError` fallback) and do not add copy; Iskren may change it. `routeGuard.test.tsx` extension and double-tap guard from the earlier draft stay as extras of the planned changes, not criteria.
- Assumption A7: task dependency "Mapear errores del acceso con proveedor en mapAuthError" is recommended, not blocking: if `provider_disabled` -> `providerUnavailable` is not yet in `mapAuthError.ts`, this PR adds it (and the text in `messages.ts`); if it already is, reuse it. Owner: Toni.
- Assumption A8: the button is named `GoogleButton` (task) and the test names from the task are used verbatim as test titles. Integration tests need local stack and the local-URL guard of `supabase/tests/user.rls.test.ts`; they are not run by `pnpm test` without the stack.
- Criterion 10: the ADR file is in the PR; the "Decisiones" entry in Notion is a human step before merge (open item for Toni).
- **Supersedes** `specs/auth-email-password.md:11,:101` for the `feelo://auth/callback` deep link only.
- **Migration** (`supabase/AGENTS.md`: new migration only, never edit applied ones): keep `security definer`, `set search_path = ''`, the `revoke execute ... from public, anon, authenticated`, and RLS of `public.user` untouched. Generated username must satisfy `^[a-z0-9_]{3,20}$` and the unique `lower(username)` index (collision retry). `learnings/workflow.md:6`: re-check RLS, env handling and error handling on every auth change. Owner: Rafa.
- **New dependency** `expo-web-browser` needs an ADR (AGENTS.md "No new dependency..."): approved by Toni, ADR 0014 planned. Needs a new dev build.
- Assumption A1: `skip_nonce_check = true` under `[auth.external.google]` in local config only, as the comment at `config.toml:333` says it is required for local Google sign-in; the flow is browser-based so nonce may not matter. Whoever owns config (Rafa) may flip it.
- Assumption A2: the callback is handled by the hook (`openAuthSessionAsync` returns the URL, hook exchanges the code), plus a thin route `app/auth/callback.tsx` that redirects to `/` so a cold-start deep link does not hit "Unmatched Route". Exact route path may change in implementation; Toni decides.
- Assumption A3: a dismissed/cancelled browser is silent (no message), since the task gives no text for it. Adding copy is a product call (Iskren).
- Assumption A4 (replaced in round 2): `.env.example` is edited by a human (Antoni Carol), by hand, before round 2, with empty `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=` (names follow the apple template at `config.toml:327`). Agents never read or edit `.env*` (deny rule); the tester verifies it only with `git status`/`git diff --stat`/`git diff --name-only`. Criterion 9 ("solo valores vacíos") is therefore a human review of that diff.
- Assumption A9 (PKCE): set `flowType: 'pkce'` on the client; `detectSessionInUrl` stays `false`. Why: with the implicit flow a real Google return has tokens and no `code`, so `exchangeCodeForSession` fails (criterion 3 passed only with mocks). Toni/Rafa must confirm PKCE does not affect email/password login: `signInWithPassword` and `signUp` are not flow-dependent, and the existing tests for them (`useLogin`, `useRegister`, screens, `supabase.test.ts`) must stay green. Also confirm no other code relies on implicit-flow behaviour. The new test only covers the client option; a real PKCE round trip stays unverified until Google credentials exist.
- Unverified (record, not solve): whether `supabase start` accepts `[auth.external.google] enabled = true` with an empty `env(...)` client_id. The human will test it locally; if it fails, `supabase/config.toml` needs a follow-up revision (owner: Rafa).
- Assumption A5: `providerUnavailable` Spanish text is drafted by the worker if the task gives none: product copy to confirm with Iskren.
- Unknown: whether `config.toml` accepts a custom scheme in `additional_redirect_urls` (possible local `supabase start` validation failure); whether `gen types` needs the local stack running.
- Unknown: env substitution for the Google secret locally may need the var set when `supabase start` runs; with no credentials, keep `enabled` behaviour verified only by boot, not by a real login.
- Local only (`/memory`: never touch staging); no end-to-end test is possible, so real Google login stays unverified until credentials exist.
