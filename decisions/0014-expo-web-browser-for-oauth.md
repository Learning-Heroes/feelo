# 0014 · expo-web-browser for the OAuth sign-in flow

- **Status:** accepted
- **Date:** 2026-12-17
- **Proposed by:** Google sign-in task · **Decided by:** Antoni (Toni)
- **Source:** Notion task "[App] — Iniciar sesión con Google con Supabase OAuth"; the Notion → Decisiones entry is made by a human before merge
- **Supersedes:** — (the deep link `feelo://auth/callback` supersedes `specs/auth-email-password.md` for that callback only)

## Context

Sign-in with Google goes through Supabase Auth's OAuth provider. The app has to open Google's
consent page in the system browser and get the redirect back (`feelo://auth/callback`) with the
code to exchange for a session. `expo-linking` alone can open a URL but cannot hold an auth
session and hand back its result.

## Decision

| Piece | Choice | Why |
|---|---|---|
| Browser auth session | `expo-web-browser` (`openAuthSessionAsync`) | Part of the Expo SDK; uses `ASWebAuthenticationSession` on iOS and Custom Tabs on Android, and resolves with the redirect URL or `cancel`/`dismiss` |

Installed with `pnpm expo install expo-web-browser`. Rules that come with it:
- Only `src/features/auth/useGoogleSignIn.ts` imports it.
- Supabase builds the authorize URL (`signInWithOAuth` with `skipBrowserRedirect`); the app never talks to Google directly and holds no Google secret.
- Its config plugin is not added: it only does something with `experimentalLauncherActivity`, which we do not use.

## Consequences

- A new dev build is needed (native module).
- Jest tests mock `expo-web-browser`; the real Google round trip is unverified until Google Cloud credentials exist.
