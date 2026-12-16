# Spec — Ambient light (mood-tinted background)

- Task: [App] — Añadir la luz ambiental de fondo que cambia de color con el mood — https://app.notion.com/p/03bbd3bd193b82b388ca0158cd48dec7
- Branch: `feat/ambient-light`
- Estimate: 5 SP (sum: files 6+ (+3) · layers beyond first: UI + hook/logic (+1) · schema/dependency (0) · ADR/AGENTS rule break (0) · open unknowns (+2: HSL handling in Reanimated interpolateColor unverified; where the restart UI lives))
- Status: approved
- Approved-by: antonicarol, 2026-12-16, /approve-spec
- Validation owner: Toni (Frontend Owner, Antoni Carol)

## Context
Goal: behind the whole app, the prototype's ambient light: two blurred blobs drifting slowly, tinted by the mood colour while the user drags the bubble in Suggest. Brand principle "Feelo es el lienzo, tu mood es el color". Afterwards the background of the 3 tabs responds to mood and other tasks can launch a slow colour change (motion.journey).

Facts today:
- Screens have a flat Noche background. `app/(app)/(tabs)/_layout.tsx:16-35` is the tabs layout; its `scene.backgroundColor` at `:38` is opaque `noche`.
- The mood grid computes `moodColor(v, a)` (`src/lib/mood.ts:86`; `hslString` at `:107`) and uses it for the bubble at `src/features/suggest/MoodGrid.tsx:150`, but does not propagate it. `MoodGrid.tsx:107-113` re-centres the bubble when `mood` changes.
- Opaque screen backgrounds: `src/features/discover/DiscoverScreen.tsx:23`, `src/features/suggest/SuggestScreen.tsx:38`, `src/components/ScreenTitle.tsx:26` (used by `app/(app)/(tabs)/perfil.tsx:7`). `index.tsx` and `sugerir.tsx` only compose.
- Tokens: `src/theme/tokens.ts:77-160` (layout, motion); colours in `colors` at `:2-39`.
- Restart flow: reducer in `src/features/suggest/useSuggestFlow.ts:48-63` (`redoMood` goes to step 0, `restart` returns `INITIAL_STATE`, `:58-61`), actions at `:75-76`. No `src/` caller of `restart()`/`redoMood()` outside tests (grep).
- No `src/hooks/` directory exists.
- Jest: `jest.setup.tsx:26` maps Reanimated to `jest/reanimatedMock.tsx`: `useReducedMotion` always false (`:22`), `withTiming` identity (`:42`), `withSequence` resolves to its last step (`:44`), `useSharedValue` persists across renders (`:27-41`). `useAnimatedProps`, `interpolateColor`, `withRepeat`, `cancelAnimation`, `withSpring`, `runOnJS` are not mocked. Tests override reduce motion with `jest.spyOn(Reanimated, 'useReducedMotion')`. `react-native-svg` is not mocked (`specs/suggest-mood-grid.md:23`).
- `src/components/noHardcodedValues.test.ts` scans a fixed `SCANNED` list (`:9-24`); `src/lib/` is not scanned. `src/theme/tokens.test.ts:44-51` has an exact `toEqual` that adding tokens breaks.
- Dependencies already approved: `react-native-svg` 15.16.0, `react-native-reanimated` 4.7.1 (`package.json:42,45`; `decisions/0003`).
- Dependency: the grid task is marked Blocked in Notion, but commit 1016bcc with the grid is on this branch and `src/lib/mood.ts` exists.
- `specs/suggest-mood-grid.md:41` and `specs/suggest-flow-steps-and-transitions.md:40` defer the ambient light to "its own task".
- Source of truth: Prototipo feelo-app.html (CSS `/* ===== ambiente: la luz es el mood ===== */`, #ambient, .blob, .b1, .b2, .journey, @keyframes dr1/dr2, vars --amb1/--amb2, function setAmbient); Brand book v0.2 §0.3, motion §9 (motion.ambient 1.2 s ease, "nunca más rápido"; motion.journey 2.5 s ease-in-out), a11y §12 ("la luz cambia de color, es información, pero deja de moverse"); Stack §8 (blur perf risk on Android); Decisiones 002.

## Scope
**In:**
- `AmbientLight` in `src/components/`: blobs, drift, vignette, mounted once behind the tabs in `app/(app)/(tabs)/_layout.tsx`.
- `AmbientProvider` and hook `useAmbient()` in `src/hooks/` with `setAmbient(hsl, { journey?: boolean })` and `resetAmbient()`. Minimal React Context just for the light; the shared-state task may migrate it.
- Grid connection: each bubble colour change calls `setAmbient(moodColor(v, a))`; flow `restart` calls `resetAmbient()`.
- Descubre, Sugerir and Perfil screen backgrounds transparent so the light shows (nothing else changed in them).
- Reduce Motion, tokens in `src/theme/`, tests (including adding the new files to `noHardcodedValues.test.ts` SCANNED and updating `tokens.test.ts`).

**Out:**
- Triggering journey on intent choice (other task uses this API).
- Light-theme tints (Brand §12).
- Tinting logo/icon/tab bar.
- Changes to Descubre beyond its background colour.
- Network, persistence, E2E.
- Assumed (not in the task, flagged): building a restart button/UI; only wiring `resetAmbient()` to the existing `restart` flow (see Risks).
- Assumed: no changes to `useSuggestFlow` reducer logic, no new dependency, no Zustand, no generated files.

## Task data (copied literally)

**Values (MVP):**
- Blob 1: circle 70 vmax, −25 vmax from left, −30 vmax from top, colour amb1, opacity .28, very soft edges (equiv. blur 80)
- Blob 2: circle 55 vmax, −20 vmax from right, −18 vmax from bottom, colour amb2, opacity .26, same softness
- Drift 1: back-and-forth loop 20 s ease-in-out to translate(7 vmax, 6 vmax), scale 1.12
- Drift 2: back-and-forth loop 24 s ease-in-out to translate(−6 vmax, −7 vmax), scale 1.08
- Vignette: elliptical radial gradient centred (50%, 130%): transparent to 35% → rgba(5,5,10,.7)
- Colour from HSL (h,s,l): amb1 = hsl(h,s,l); amb2 = hsl((h+30) mod 360, s×0.8, l×0.6)
- Initial colour (250,85,73) Neutro violeta: amb1 = hsl(250 85% 73%), amb2 = hsl(280 68% 43.8%)
- Normal transition 1.2 s ease (motion.ambient); journey 2.5 s ease-in-out (motion.journey)
- vmax = max(screenWidth, screenHeight)/100

**API:** `setAmbient(hsl, { journey?: boolean })` and `resetAmbient()`; hook `useAmbient()`; `AmbientProvider`; component `AmbientLight` (generic: receives colours). Existing: `moodColor(v, a)` in `src/lib/mood.ts`.

**User-visible / error text:** `useAmbient debe usarse dentro de AmbientProvider`

**Files named by the task:** `src/components/AmbientLight.tsx`, `src/hooks/useAmbient.tsx` (provider + hook); provider wraps the tabs layout (`app/(app)/(tabs)/_layout.tsx`); MoodGrid calls `useAmbient().setAmbient`.

**Implementation hints from the task:** Blobs: react-native-svg RadialGradient with opacity decreasing to the edge to mimic blur 80; colour animated with `useAnimatedProps` + `interpolateColor` from Reanimated, or HSL values in `useSharedValue`. Drift: `withRepeat(withTiming(..., {duration: 20000, easing: Easing.inOut(Easing.ease)}), -1, true)`. Avoid: expo-blur for blobs, Skia, react-native-linear-gradient (not approved), Zustand (undecided), RN Animated. Constraints: strict TS, no `any`, `@/` alias, co-located tests, values in `src/theme/`. Risk zones from the task: Android perf; opaque screen backgrounds hiding the light; text contrast over light colours (En paz, Euforia); whole-app re-renders if Context changes every frame — colour must live in shared values, not React state.

**Test cases:**

Happy path:
- `una_sola_luz_detras_de_las_pestanas` — render tabs layout → a single AmbientLight, first child, `pointerEvents="none"` (integration, crit 1)
- `color_inicial_neutro` — render → colours hsl(250 85% 73%) and hsl(280 68% 43.8%) (unit, crit 2)
- `set_ambient_calcula_amb2` — setAmbient([340,70,60]) → amb2 = hsl(10 56% 36%) (unit, crit 3)
- `grid_actualiza_la_luz` — step 1, tap that puts bubble at (−0.6, −0.6) → setAmbient called with moodColor(-0.6, -0.6) (integration, crit 4)
- `journey_dura_2500` — setAmbient(c,{journey:true}) → withTiming 2500 ms ease-in-out (unit, crit 5)
- `restart_resetea_la_luz` — colour set + restart() → initial colour (integration, crit 6)

Edge cases:
- `color_se_mantiene_entre_pestanas` — set colour in Suggest, navigate to Perfil → same colour (integration, crit 7)
- `journey_no_se_queda_pegado` — journey then setAmbient(c2) → 1200 ms (unit, crit 5)
- `deriva_en_bucle` — advance timers 20 s and 40 s → blob 1 at the extreme and back at origin (unit, crit 8)
- `reduce_motion_sin_deriva` — mock useReducedMotion = true → no transform animation and colour change in 200 ms (unit, crit 9)
- `tamano_en_vmax` — 390×844 screen → blob 1 diameter 590.8 (unit, table)

Errors / must-fail:
- `use_ambient_fuera_del_provider_falla` — useAmbient() without AmbientProvider → error message `useAmbient debe usarse dentro de AmbientProvider` (unit)
- `no_usa_blur_view` — static analysis of AmbientLight.tsx → imports neither expo-blur nor expo-glass-effect (unit, crit 10)
- `luz_no_intercepta_toques` — press Sugerir in tab bar with light mounted → navigates (integration, crit 1)
- `sin_literales_fuera_de_theme` — static analysis of task files → no literals (unit, crit 11)

## Planned changes
```
src/theme/tokens.ts                                   # add ambient tokens: blob sizes/offsets/opacities, drift paths/scales/durations (20 s, 24 s), vignette, initial colour (250,85,73), amb2 factors (+30 hue, s×0.8, l×0.6), durations 1200 / 2500 / 200 ms
src/theme/tokens.test.ts                              # update the exact toEqual (:44-51) for the new tokens
src/components/AmbientLight.tsx                       # new: two SVG RadialGradient blobs, drift, vignette, pointerEvents="none", colours in shared values, Reduce Motion
src/components/AmbientLight.test.tsx                  # new: tests above (initial colour, size vmax, drift, reduce motion, no blur import)
src/hooks/useAmbient.tsx                              # new: AmbientProvider + useAmbient (setAmbient, resetAmbient), throws the error text outside the provider
src/hooks/useAmbient.test.tsx                         # new: amb2 formula, journey/1200 ms, error outside provider
app/(app)/(tabs)/_layout.tsx                          # wrap tabs with AmbientProvider, mount one AmbientLight as first child, scene backgroundColor (:38) transparent
src/features/suggest/MoodGrid.tsx                     # call setAmbient(moodColor(v, a)) on each bubble colour change (near :150; follows saved mood :107-113)
src/features/suggest/SuggestScreen.tsx                # background transparent (:38); call resetAmbient() on restart flow
src/features/discover/DiscoverScreen.tsx              # background transparent only (:23)
src/components/ScreenTitle.tsx                        # background transparent (:26), used by Perfil
src/features/suggest/SuggestScreen.integration.test.tsx  # extend restart (:105-132) and grid cases with ambient; wrap in provider
src/features/suggest/MoodGrid.test.tsx                # wrap in provider / ambient call case (spy on Reanimated reduce motion at :188-204)
app/(app)/(tabs)/ (tabs layout integration test)      # new/extended: single light, pointerEvents none, colour persists to Perfil, tab press navigates (GlassTabBar.integration.test.tsx:13,19,78 mocks tab screens)
src/components/noHardcodedValues.test.ts              # add AmbientLight, useAmbient and touched files to SCANNED (:9-24)
jest/reanimatedMock.tsx                               # only if needed: add useAnimatedProps, interpolateColor, withRepeat, cancelAnimation so the new code runs under Jest; drift loop must be testable
```
Nothing generated (`api/`, `postman/`, `database.types.ts`) is touched. No schema, no dependency.

## Acceptance criteria

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Single mount: one `AmbientLight` behind the content of the 3 tabs and the tab bar, intercepts no touches. | `una_sola_luz_detras_de_las_pestanas`, `luz_no_intercepta_toques` |
| 2 | Initial colour: amb1 = hsl(250 85% 73%), amb2 = hsl(280 68% 43.8%). | `color_inicial_neutro` |
| 3 | amb2 formula: `setAmbient([340, 70, 60])` → amb1 = hsl(340 70% 60%), amb2 = hsl(10 56% 36%) (hue wraps at 360). | `set_ambient_calcula_amb2` |
| 4 | Follows grid: in Suggest step 1, when the bubble changes colour, `setAmbient` is called with `moodColor(v, a)` and the light transitions to the new colour in 1.2 s ease. | `grid_actualiza_la_luz` |
| 5 | Journey: `setAmbient(hsl, { journey: true })` → colour transition 2.5 s ease-in-out. The next call without journey returns to 1.2 s. | `journey_dura_2500`, `journey_no_se_queda_pegado` |
| 6 | Reset: `restart` in Suggest → light returns to the initial colour with the normal transition. | `restart_resetea_la_luz` |
| 7 | Global: colour set in Suggest persists when switching to Descubre or Perfil. | `color_se_mantiene_entre_pestanas` |
| 8 | Drift: at rest, blobs drift in a loop with the table's paths, scales and durations. | `deriva_en_bucle`, `tamano_en_vmax` |
| 9 | Reduce Motion: blobs do not drift (stay at initial position); colour changes with a 200 ms fade; journey also 200 ms. | `reduce_motion_sin_deriva` |
| 10 | Performance: no `BlurView`, no real-time blur; softness is a radial gradient. Animations run on the UI thread. | `no_usa_blur_view` (UI-thread part: manual review, no test given) |
| 11 | No network or literals: no task file calls `fetch` or imports the Supabase client. No colours, durations or sizes as literals outside `src/theme/`. | `sin_literales_fuera_de_theme` |

Also required by the task test list, no numbered criterion: `use_ambient_fuera_del_provider_falla`.

## Risks
- Unknown (+2 in estimate): whether `interpolateColor` accepts HSL in Reanimated 4.7.1 (not verified in `node_modules`). Reanimated works in RGB; HSL needs a conversion (`hslString` exists in `src/lib/mood.ts:107`). Task offers either `interpolateColor` or HSL values in `useSharedValue`; the worker must pick one and state it. Owner: Toni.
- Unknown: where the restart UI lives. No `src/` caller of `restart()`/`redoMood()` exists outside tests (`useSuggestFlow.ts:58-61`); whether `SuggestStage`/`SuggestHeader` call `confirmMood` or `restart` was not verified. Crit 6 may only be testable via the hook/flow. Owner: Toni; product scope: Iskren.
- Unknown: where `AmbientProvider` mounts. Task says it wraps the tabs layout; `app/(app)/_layout.tsx` and `app/_layout.tsx:51` were not read in depth. Crit 7 needs one provider above all 3 tabs.
- Unknown: the Profile screen file and its background (`perfil.tsx:7` uses `ScreenTitle`); not located.
- Undefined by the task (AGENTS.md rule 7, do not improvise; ask): rounding of 43.8, 56, 36 in amb2 (inputs 68, 56, 43.8 are shown as given; 70×0.8=56, 60×0.6=36, 73×0.6=43.8); meaning of `journey` beyond the 2.5 s duration; Reduce Motion beyond what crit 9 states. Owner: Iskren (Reduce Motion, journey), Toni (look).
- Criterion 10 "animations run on the UI thread" has no test in the task list; verify by review. Android blur performance (Stack §8) cannot be tested in Jest.
- Jest gaps (`jest/reanimatedMock.tsx`): no `useAnimatedProps`, `interpolateColor`, `withRepeat`, `cancelAnimation`; `withTiming`/`withSequence` resolve at once so `deriva_en_bucle` and the duration asserts (2500 ms ease-in-out) need mock changes or spies. `react-native-svg` is real under Jest. Editing the shared mock affects other suites.
- `noHardcodedValues.test.ts` does not scan `src/lib/` or new files; add them or crit 11 is unenforced (`code-guidelines`: zero magic values). `tokens.test.ts:44-51` exact `toEqual` will break on new tokens (`specs/suggest-flow-steps-and-transitions.md:259`).
- Opaque backgrounds hiding the light: `DiscoverScreen.tsx:23`, `SuggestScreen.tsx:38`, `ScreenTitle.tsx:26`, tabs scene `_layout.tsx:38`. Missing one hides the light on that tab. Task excludes other Descubre changes; its background change is the only allowed one.
- Text contrast over light colours (En paz, Euforia): named by the task as a risk zone, not specified. Owner: Toni.
- Re-renders: Context must not change every frame; colour lives in shared values, not React state (task constraint).
- `decisions/0003` (accepted): only `src/components/GlassSurface.tsx` may import expo-blur or glass; "no BlurView" is consistent. `decisions/0002`: Zustand is in `package.json:50` but the task forbids it; keep it out.
- Process: AGENTS.md Workflow and `context/code-guidelines.md` §1.9: a human reviews this spec before code. The grid task is Blocked in Notion although its code is on this branch; confirm with Génesis.
- No schema, RLS, network or secrets; Rafa not needed.
