# Spec — Suggest: intent step (3 cards) and format step (movie or series duel)

- Task: https://app.notion.com/p/937bd3bd193b82b3b82f0138deb70de7 ("[App] — Implementar los pasos de intención (3 tarjetas) y formato (duelo peli o serie) en Sugerir")
- Branch: `feat/suggest-intent-format-steps`
- Estimate: 5 SP (raw sum 6, capped to 5: files 6+ = 3, UI + logic layers = +1, rule risk (noHardcodedValues / tokens) = +1, unknowns = +1)
- Status: approved
- Approved-by: antonicarol, 2026-12-17, /approve-spec
- Validation owner: Toni (Frontend Owner; validator Antoni Carol)

## Context
Steps 2 and 3 of Sugerir are empty today. Facts:
- `src/features/suggest/SuggestStage.tsx:21-24`: `stepBody` renders only step 0 (`MoodGrid`); slots for steps 1 and 2 are empty.
- `src/features/suggest/useSuggestFlow.ts:45-57,69-79`: the reducer already moves step 1 to 2 on `chooseIntent` and 2 to 3 on `chooseFormat`. There is no double-tap lock, so the lock lives in the new steps.
- `src/features/suggest/SuggestScreen.tsx:14-20`: `SUGGEST_STEPS` holds the step texts.
- `src/theme/tokens.ts:223-286`: `glass` has no card variant (only bar/panel/pill/toast/overlay*). `src/theme/tokens.ts:171-212`: `motion` has no delay or stagger tokens. No token exists for gradient angle, icon size or intent card.
- `jest/reanimatedMock.tsx:156-181` exports `withTiming`, `withSequence`, `withRepeat`, `cancelAnimation`; it has no `withDelay`.
- `src/hooks/useAmbient.tsx:39-75`: `setAmbient(hsl, {journey})`, must be used inside `AmbientProvider`.
- `src/lib/mood.ts:55` `moodHSL`, `src/lib/mood.ts:86` `moodColor`. `MoodGrid` uses `moodColor(v, a).hsl` (`src/features/suggest/MoodGrid.tsx:105`).
- `src/components/noHardcodedValues.test.ts:5-13` has a `SCANNED` list without the new files; `:26-30,49-53` scans non-test files under `src/features/suggest/` with regexes that flag `delay: 50`, `scale: 0.97`, `duration: N`.
- `src/components/GlassSurface.tsx:17-51` is the only glass entry point; it takes a `variant` keyed by `theme.glass`. ADR `decisions/0003` (line 28): only `GlassSurface` imports expo-blur/glass.
- Dependencies present: `expo-linear-gradient` (`package.json:29`), `react-native-svg` (`package.json:45`).
- Visible text as typed constants is allowed until i18n exists: `decisions/0002` (line 35) and `specs/suggest-flow-steps-and-transitions.md:258`. `Format = 'movie' | 'series'` is fixed by `specs/suggest-flow-steps-and-transitions.md:80,257`.
- Criterion 10 (Reduce Motion) of the suggest-flow spec at steps 1/2 was deferred (`specs/suggest-flow-steps-and-transitions.md:256`); this task adds the controls.
- Affected existing tests: `SuggestStage.test.tsx`, `SuggestScreen.test.tsx`, `SuggestScreen.integration.test.tsx:195` (spies on `SuggestStage`), `MoodGrid.test.tsx:244`; route `app/(app)/(tabs)/sugerir.tsx:4`.
- Layers: UI, hook/logic, ambient state. No data, no Edge Function, no schema.

## Scope
**In:**
- `IntentStep` and `FormatStep` in `src/features/suggest/`, wired into the empty slots (indexes 1 and 2) of `SuggestStage`, which passes `mood` and `onChoose` to each step.
- Pure `targetMood` function in `src/features/suggest/targetMood.ts` (reused later by the result).
- `setAmbient` call on choosing an intent with `{journey: true}`, using `moodColor` (decision below).
- SVG icons for the three intents (paths literal).
- Style literals as tokens in `src/theme/`.
- Reduce Motion behaviour, accessibility, one-tap lock, tests.
- `withDelay` added to `jest/reanimatedMock.tsx` (records delay and target like `withTiming`).
- New files added to the `SCANNED` list of `noHardcodedValues.test.ts`.

**Out:** time slider, ranking and result, haptics, saving the intent in the backend, i18n, network, E2E.

Decisions already taken (copied from the task owner):
- Format values are `movie` / `series` (type `Format` of `useSuggestFlow`).
- The journey color uses `moodColor`, same as the mood grid, NOT `moodHSL`. The Notion text (criterion 4 and test names) says `moodHSL`; the decision wins. Criteria and tests below use `moodColor`.
- Signature `targetMood(mood: Mood, intent: Intent, random: () => number): Mood`, with existing `Mood {v,a}` and `Intent` types.
- Tab change: state is kept in the flow and the user returns to the same step.
- Double tap: the lock is released on step change.
- Entry animation uses `withDelay` + `withTiming`.
- Visible texts are typed constants per step, no i18n.
- The 44x44 touch area is checked by an assertion inside `labels_accesibles`.

## Task data (copied literally)

**Goal:** fill steps 2 and 3 of Sugerir. Step 2: the user picks Súbeme el ánimo / Acompáñame / Sorpréndeme and the ambient light travels to the target mood's color. Step 3: Película / Serie as two big cards. Source of truth: prototype `context/design/feelo-app.html` (`.intent-list`, `.intent-card`, `.intent-ic`, `.duel`, `.duel-card`, `.vs`, keyframes `rise`/`pop`, `targetMood`, `duelCardHTML`, `buildFormatDuel`) and Brand book v0.2 (§7 icons, §8 glossary, §9 motion.journey/stagger/tap, §12 a11y).

**Step 2 table (order):**

| intent value | title | subtitle | icon |
|---|---|---|---|
| repair | Súbeme el ánimo | Quiero salir de este mood | spark: `M12 3l3.5 6.5L22 11l-5 4.8L18.2 22 12 18.7 5.8 22 7 15.8 2 11l6.5-1.5z` |
| congruent | Acompáñame | Algo que encaje con cómo estoy | heart: `M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z` |
| explore | Sorpréndeme | Me dejo llevar | dice: rect x3 y3 w18 h18 rx5 + 3 dots r1.6 at (8.5,8.5),(12,12),(15.5,15.5) in #0A0A10 |

Icons: viewBox `0 0 24 24`, `fill currentColor`.

**Step 2 layout:** List: centered column gap 12. Card: `GlassSurface`, row gap 14, padding 17x18; icon box 50x50 radius 16 bg `rgba(255,255,255,.08)`, icon 26x26 lavender `#B9AFFF`; title Sora 800 16px, subtitle 12.5px `color.texto.2`; entry opacity 0→1 + translateY 20→0, 500ms `motion.spring`, delays 50/130/210; press scale .97 `motion.spring`.

**targetMood:**
- congruent: `(v, a)`
- repair: `(clamp(v+0.8, -1, 1), clamp(a, 0.1, 0.6))`
- explore: `(clamp(-v*0.6 + r1, -1, 1), clamp(-a*0.6 + r2, -1, 1))`, with `r = random()*0.4 - 0.2` (r1 and r2 are two draws); `random` is a parameter.
- On choosing an intent the light travels to the target color with `journey`.

Signature: `targetMood(mood: Mood, intent: Intent, random: () => number): Mood`.

**Step 3:**
- movie (top): gradient 150° `#8B7CF6`→`#2a2150`, emoji 🎬, title "Película", subtitle "Una historia, un rato, cerrada hoy".
- series (bottom): gradient `#5b7ce0`→`#1a2250`, emoji 📺, title "Serie", subtitle "Algo a lo que engancharte".
- Duel: centered column gap 12 with pill "O" between (Sora 800 12px, tracking 10%, `color.texto.3`, padding 5x13, radius 99, bg `rgba(255,255,255,.06)`, border `rgba(255,255,255,.1)`).
- Card: flexible height max 190, radius 26, padding 18, content at bottom, border `rgba(255,255,255,.13)`, shadow `0 16px 36px rgba(0,0,0,.4)`, overlay vertical gradient `rgba(255,255,255,.12)`→transparent at 30%→`rgba(0,0,0,.4)`. Emoji 38px, title Sora 800 20px, subtitle 12.5px `rgba(255,255,255,.75)`. Entry opacity 0→1, scale .94→1, 500ms `motion.spring`, delays 50 and 160. Press scale .965.

**Out (task):** time slider, ranking and result, haptics, saving intent in backend, i18n, network, E2E.

**Risk zones (task):** double registration on fast taps; journey cut on tab switch; contrast of white text over gradients. Dependencies: PR #9 (suggest flow) and PR #13 (useAmbient) merged.

**Test cases (exact):**
- `intenciones_en_orden` (unit, criterion 1)
- `elegir_intencion_avanza` (integration, 3)
- `elegir_intencion_lanza_journey`: mood (-0.6,-0.6) + "Súbeme el ánimo" → `setAmbient(moodColor of (0.2,0.1), {journey:true})` (integration, 4)
- `target_mood_tabla` (unit, 5), 5 examples:
  - congruent (0.4,-0.2) → (0.4,-0.2)
  - repair (-0.6,-0.6) → (0.2,0.1)
  - repair (0.5,0.9) → (1,0.6)
  - explore (0.5,0.5) random=()=>0.5 → (-0.3,-0.3)
  - explore (0.5,0.5) random=()=>0 → (-0.5,-0.5)
- `formato_muestra_dos_cards` (unit, 6)
- `elegir_serie_avanza` (integration, 7)
- `entrada_escalonada`: delays 50, 130, 210 (unit, 2)
- `repair_satura_en_1`: repair (0.9,-0.9) → (1,0.1) (unit, 5)
- `explore_respeta_limites`: explore (-1,-1) random=()=>1 → (0.8,0.8) (unit, 5)
- `labels_accesibles` (unit, 9)
- `reduce_motion_sin_escalonado` (unit, 10)
- `doble_toque_en_intenciones`: "Acompáñame" then "Sorpréndeme" → `chooseIntent` once with `congruent` (integration, 8)
- `doble_toque_en_formato` (integration, 8)
- `journey_solo_una_vez` (unit, 4)
- `no_hay_peticiones_de_red` (unit, 11)
- `sin_literales_fuera_de_theme` (unit, 11)

## Planned changes
```
src/features/suggest/targetMood.ts            # new: pure targetMood(mood, intent, random): Mood, clamp helper
src/features/suggest/targetMood.test.ts       # new: target_mood_tabla, repair_satura_en_1, explore_respeta_limites
src/features/suggest/IntentStep.tsx           # new: 3 cards (GlassSurface), staggered entry, press scale, one-tap lock, setAmbient journey, Reduce Motion
src/features/suggest/IntentStep.test.tsx      # new: intenciones_en_orden, entrada_escalonada, labels_accesibles, reduce_motion_sin_escalonado, elegir_intencion_*, doble_toque_en_intenciones, journey_solo_una_vez
src/features/suggest/FormatStep.tsx           # new: two duel cards with LinearGradient, pill "O" (not focusable), entry, press, lock, Reduce Motion
src/features/suggest/FormatStep.test.tsx      # new: formato_muestra_dos_cards, elegir_serie_avanza, doble_toque_en_formato, a11y of cards
src/features/suggest/IntentIcon.tsx           # new: SVG icons spark/heart/dice (paths literal; reuse src/components/SuggestIcon.tsx instead if it already holds them, see Risks)
src/features/suggest/SuggestStage.tsx         # edit: render IntentStep (1) and FormatStep (2) with flow.state.mood, chooseIntent, chooseFormat
src/features/suggest/SuggestStage.test.tsx    # edit: adapt to new slots
src/theme/tokens.ts                           # edit: tokens for intent card, duel card, gradient angle, icon sizes, press scales, entry offsets/scales, stagger delays (50/130/210, 50/160), pill O, Reduce Motion fade 200ms (reuse existing token if present)
jest/reanimatedMock.tsx                       # edit: add withDelay(delay, animation) recording delay and target like withTiming
src/components/noHardcodedValues.test.ts      # edit: add IntentStep, FormatStep, targetMood (and IntentIcon) to SCANNED
```
Existing tests that spy on or render `SuggestStage` (`SuggestScreen.test.tsx`, `SuggestScreen.integration.test.tsx`, `MoodGrid.test.tsx`) are touched only if they break; any such edit must be reported. Nothing generated (`api/`, `postman/`, `database.types.ts`) is touched. No new dependency, no migration.

## Acceptance criteria

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Three intents in table order with title, subtitle and icon | `intenciones_en_orden` |
| 2 | Staggered entry delays 50, 130, 210 | `entrada_escalonada` |
| 3 | Pressing a card calls `chooseIntent(value)` and the flow goes to step 3 | `elegir_intencion_avanza` |
| 4 | Journey: given mood (v,a), choosing an intent calls `setAmbient` once with the `moodColor` of (tv,ta) and `{journey:true}` (moodColor, not moodHSL: see Scope decisions) | `elegir_intencion_lanza_journey`, `journey_solo_una_vez` |
| 5 | `targetMood`: congruent (0.4,-0.2)→(0.4,-0.2); repair (-0.6,-0.6)→(0.2,0.1); repair (0.5,0.9)→(1,0.6); explore (0.5,0.5) random=()=>0.5→(-0.3,-0.3); explore (0.5,0.5) random=()=>0→(-0.5,-0.5) | `target_mood_tabla`, `repair_satura_en_1`, `explore_respeta_limites` |
| 6 | Two formats: Película top, pill "O", Serie bottom | `formato_muestra_dos_cards` |
| 7 | Pressing calls `chooseFormat('movie'|'series')` and the flow goes to step 4 | `elegir_serie_avanza` |
| 8 | One tap, one choice: a second tap before the transition ends registers nothing | `doble_toque_en_intenciones`, `doble_toque_en_formato` |
| 9 | A11y: each card `accessibilityRole` button, `accessibilityLabel` "title. subtitle" (e.g. "Súbeme el ánimo. Quiero salir de este mood"), min touch 44x44; pill "O" not focusable | `labels_accesibles` (includes the 44x44 assertion) |
| 10 | Reduce Motion: 200ms fade, no translate, scale or stagger, no press scale | `reduce_motion_sin_escalonado` |
| 11 | No fetch, no Supabase client import; no literal colors, durations or sizes outside `src/theme` except SVG paths | `no_hay_peticiones_de_red`, `sin_literales_fuera_de_theme` |

## Risks
- **Spec before code** (AGENTS.md Workflow 2; decisions 0008, 0010): no code until Toni approves this spec.
- **Assumption: moodColor over moodHSL.** The Notion criterion 4 and test names say `moodHSL`; the owner decision says `moodColor` (same as the grid, `specs/ambient-light.md:31`). Tests are named as in the task but assert `moodColor`. Génesis should fix the Notion text.
- **Assumption: glass on cards.** The intent cards use `GlassSurface` as the task says; since `theme.glass` has no card variant, a new `card` variant (or reuse of `panel`) is a token in `src/theme/tokens.ts`. Toni may change it. If a new variant needs changes inside `GlassSurface.tsx`, that file is not planned: stop and ask (ADR 0003 line 28).
- **Assumption: i18n.** Texts as typed constants per step, per `decisions/0002:35`, although `app/AGENTS.md:51` mentions i18n.
- **Assumption: two random draws.** explore calls `random()` twice (r1 then r2); with a constant `random` both are equal, as in the expected values.
- **Assumption: lock.** A ref-based lock set on first press, reset when the step changes (step unmount/index change); the lock also covers the `setAmbient` call so journey fires once.
- **Assumption: Reduce Motion for journey.** The task does not say whether journey is shortened under Reduce Motion; the spec leaves `setAmbient(..., {journey:true})` as-is and only changes the card animations. Iskren (journey semantics, `specs/ambient-light.md:132`) may change it.
- **Assumption: Reduce Motion fade** reuses an existing motion token if one exists, else a new token of 200ms in `src/theme`.
- **Open unknown:** `src/components/SuggestIcon.tsx` was not read; it may already hold spark/heart/dice. The worker must check before creating `IntentIcon.tsx`; if it exists, reuse it and drop `IntentIcon.tsx` from the plan (report it).
- **Open unknown:** whether `withDelay` needs more than an export in the mock (e.g. `useReducedMotion` handling); the worker confirms against how `withTiming` records values.
- **Open unknown:** `PrimaryButton` press pattern not checked for reuse; the worker may reuse it if it matches (scale via `motion.spring`), else implement locally.
- **Rule risk:** `noHardcodedValues` scanner (`src/components/noHardcodedValues.test.ts:26-30,49-53`) flags `delay: 50`, `scale: 0.97`, `duration: N`; app/AGENTS.md:43 and AGENTS.md code rules. All such values go through `src/theme`; only SVG paths and their numeric props stay literal. Colors in gradients (#8B7CF6 etc.) must be tokens too.
- **Tab switch:** a journey cut by leaving the tab is a task risk zone, but no test for the tab switch at steps 1/2 is in the task's list; the state-kept behavior comes from the flow. Not tested here unless Toni asks.
- **Contrast** of white text over the gradients is a task risk zone with no criterion; checked manually by Toni on a dev build (`pnpm ios`).
- **Layers:** no schema, RLS, auth or dependency change; client only. Business rules stay out of the app beyond the pure `targetMood`, which the task assigns to the client.
