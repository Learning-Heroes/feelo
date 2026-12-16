# 0003 · Animation, gestures, SVG and glass dependencies

- **Status:** accepted
- **Date:** 2026-11-13 (approved 2026-11-18)
- **Proposed by:** Iskren · **Decided by:** Antoni
- **Source:** Notion → Decisiones, entry 002 (glass tab bar task)
- **Supersedes:** — (fulfils the "enters with the first task that uses it" clause of 0002)

## Context

The floating glass tab bar is the first UI that needs UI-thread animation,
gestures (tap and hold & drag), SVG icons and glass with fallbacks.

## Decision

| Piece | Choice | Why |
|---|---|---|
| Animation | `react-native-reanimated` 4 + `react-native-worklets` | Indicator and scale on the UI thread; peer of `expo-router` 58 |
| Gestures | `react-native-gesture-handler` | One `Pan` for tap and hold & drag; needs `GestureHandlerRootView` in the root layout |
| Icons | `react-native-svg` | MVP icons as-is (`viewBox 0 0 24 24`) |
| Native glass | `expo-glass-effect` | Liquid Glass on iOS 26+ |
| Fallback | `expo-blur` | iOS < 26 and Android |
| Gradient | `expo-linear-gradient` | Vertical gradient on the indicator |

All come from the Expo SDK and are installed with `pnpm expo install`.

Rules that come with it:
- Only `src/components/GlassSurface.tsx` imports `expo-glass-effect` / `expo-blur` (a test enforces it).
- `@callstack/liquid-glass` stays **out**.
- Tabs live in `app/(app)/(tabs)/`, inside the authenticated group, not `app/(tabs)/`: the task was written before login existed. This leaves the `Stack.Protected` guards untouched and keeps `/` as Discover. Validated by the PO.

## Consequences

- A new dev build is needed (native modules).
- Jest adds mocks for Gesture Handler, Reanimated and the glass modules.
- If a piece is rejected, the design is adjusted before merge (the indicator can use a solid tint without `expo-linear-gradient`).
