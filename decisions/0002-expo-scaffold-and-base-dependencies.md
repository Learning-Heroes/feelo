# 0002 · Expo scaffold and base dependencies

- **Status:** accepted (pending frontend validation in PR #2)
- **Date:** 2026-10-20
- **Decided by:** Rafa
- **Source:** Notion → Decisiones, entry 001
- **Supersedes:** —

## Context

The Discover task depended on an initialised Expo project that did not exist.
To avoid blocking it, the project was created on the same branch with the
minimum the task needs.

## Decision

| Piece | Choice |
|---|---|
| SDK | Expo SDK 58 (React Native 0.88, React 19.3), New Architecture |
| Navigation | `expo-router`, routes in `app/` at the repo root |
| Styles | `react-native-unistyles` 3 + `react-native-nitro-modules`, configured in `index.ts` before `expo-router/entry` |
| Running | `expo-dev-client`: a **dev build** is required (`pnpm ios`), Expo Go does not work |
| Typography | `expo-font` + `@expo-google-fonts/sora` (400 / 600 / 800) |
| Tests | `jest-expo` + `@testing-library/react-native` 14 |
| Lint | ESLint 9 + `eslint-config-expo`; `no-explicit-any` and `no-console` are errors |
| TypeScript | `strict`, alias `@/*` → `src/*` |
| Identifiers | name `Feelo`, scheme `feelo`, bundle id `com.learningheroes.feelo` (**provisional**, confirm before creating store apps) |

Left out on purpose: TanStack Query, Zustand, i18n, Reanimated / Gesture
Handler and the glass libraries. Each enters with the first task that uses it.

## Consequences

- `ios/` and `android/` come from prebuild and are not versioned.
- Until i18n exists, fixed UI text lives as constants in the component.
- Unistyles forces a dev build for everyone, including QA.
