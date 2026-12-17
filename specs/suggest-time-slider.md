# Spec — Suggest: available-time slider (step 4)

- Task: https://app.notion.com/p/252bd3bd193b83e597ff8108b3bfbfa1
- Branch: `feat/suggest-time-slider`
- Estimate: 8 SP (files 6+ = 3, layers UI + pure logic = 1, schema/dep = 0, could break a rule (literal scan / GlassSurface-only) = 1, unknowns = 2; sum 7 as scored by the estimate step, carried as 8 SP)
- Status: approved
- Approved-by: antonicarol, 2026-12-17, /approve-spec
- Validation owner: Toni (Frontend Owner; the task is validated by Antoni Carol)

## Context
- Suggest is a 5-screen stage (4 steps + result). `SuggestStage.stepBody` mounts MoodGrid (index 0), IntentStep (1), FormatStep (2) and returns `null` for index 3 and 4 (`src/features/suggest/SuggestStage.tsx:23-29`). Step 4 (index 3) has its texts already: label `Paso 4 · Tu tiempo`, title `¿De cuánto tiempo dispones?`, subtitle `Desliza para ajustar tu rato disponible.` (copied in `src/features/suggest/SuggestStage.test.tsx:18`). The task calls this "paso 3 de SuggestScreen" (0-based index 3 = "paso 4").
- The flow contract already exports `TimeLimit = number | 'unlimited'` (minutes; `'unlimited'` = 3 h or more) and `confirmTime(time: TimeLimit)` (`src/features/suggest/useSuggestFlow.ts:7,28`). `confirmTime` only applies on step 3 and moves to step 4 (`:56-57`). `redoMood` only changes `step` to 0 and keeps `time` (`:58-59`). `restart` returns `INITIAL_STATE` with `time: null` (`:45,60-61`). So "remember last confirmed value on redoMood; restart -> 90" needs no reducer change: the step reads `flow.state.time`, falling back to the initial 90 when it is `null`.
- Pattern to follow: `FormatStep` takes `onChoose` and `active`, reads tokens with `useUnistyles()`, uses `LinearGradient` and Reanimated, and builds styles with `StyleSheet.create((theme) => ...)` (`src/features/suggest/FormatStep.tsx:46,162`). `MoodGrid` uses `PrimaryButton` (`src/features/suggest/MoodGrid.tsx:16,242`). `PrimaryButton` has only `label` and `onPress` (`src/components/PrimaryButton.tsx:7,14`).
- Glass: `GlassSurface` takes a required `variant` and spreads `ViewProps` (`src/components/GlassSurface.tsx:11-17`); features already use it: `variant="panel"` in `IntentStep.tsx:129` and `MoodGrid.tsx:181`, `variant="pill"` in `MoodGrid.tsx:234`. The time box uses `GlassSurface` (task, "Caja").
- Tokens: `layout.touchTarget: 44` exists (`src/theme/tokens.ts:118`); `layout` starts at `:112`, `motion` at `:213`; the glass `panel` surface is around `:283`. Slider sizes, gradient colours, thumb tokens and the range constants do not exist yet and go in `src/theme/`.
- Prototype to match (`context/design/feelo-app.html:143-148,275-280,465-467`): big value text 40px/800 in lavender with glow; track 6px high, gradient `rgba(139,124,246,.7)` to `rgba(255,255,255,.12)`; thumb 32px with radial gradient, 1px border `rgba(255,255,255,.7)`, shadows; scale row `15 min` / `3 h+`; CTA `Buscar mi match`; `fmtTime` (copied below).
- Existing callers of `confirmTime(90)`: `SuggestStage.test.tsx:31`, `SuggestScreen.test.tsx:56`, `SuggestScreen.integration.test.tsx:144`, `useSuggestFlow.test.ts:18-88`. No TimeStep/TimeSlider tests exist.
- Literal scan: `src/components/noHardcodedValues.test.ts` scans every non-test file under `src/features/suggest/` automatically (`:53-59`) plus an explicit `SCANNED` list for `src/components` (`:12-36`); new `TimeSlider.tsx` is not in that list. Its regexes catch hex/rgb colours, radius, duration, delay and style-key sizes (`:40-51`); plain numeric constants are not caught. It also forbids `@/lib/supabase` and `fetch(` in scanned files (`:76-82`).
- Deps already installed: `react-native-gesture-handler` (`package.json:39`), `react-native-svg` (`:45`, used with `RadialGradient` in `src/components/MoodFace.tsx:1,45`), `expo-linear-gradient`, `react-native-reanimated`. `GestureDetector` + `usePanGesture` pattern exists in `src/components/GlassTabBar.tsx:5`; gesture tests use `createGestureController` (`src/components/GlassTabBar.test.tsx:5`).
- Rules: `scripts/check-constraints.sh:42` requires a `CHANGELOG.md` line for any change under `app/`, `src/` or `supabase/`; `:36` requires `Approved-by` for an approved spec. `app/AGENTS.md`: a feature never imports another feature; reusable UI lives in `src/components/`; no hardcoded values; touch target >= 44x44; respect Reduce Motion. `decisions/0003` covers gesture-handler/reanimated/svg/linear-gradient; glass only through `<GlassSurface>`.

## Scope
**In:**
- `TimeStep` (`src/features/suggest/`), mounted for index 3 in `SuggestStage`.
- Generic `TimeSlider` (`src/components/`) with props `min`, `max`, `step`, `value`, `onChange`, `accessibilityLabel`, `formatValue`.
- Pure `formatTime` (`src/features/suggest/`).
- `Buscar mi match` `PrimaryButton` calling `confirmTime(min | 'unlimited')`.
- Box in `GlassSurface`; range 15-190, step 5, initial 90, 190 = `'unlimited'`; last confirmed value remembered after `redoMood`; `restart` goes back to 90.
- Accessibility as an adjustable control: increment/decrement of 5, thumb touch target 44x44.
- New tokens and range constants in `src/theme/tokens.ts`; extend the literal scan list; tests; one CHANGELOG line.

**Out** (from the task):
- Applying the time filter to the catalog (task of the result screen).
- Haptics per step.
- Remembering the last time between sessions.
- i18n, network and E2E.
- Also out (assumed, nothing else given): result screen (index 4) body; any change to the `useSuggestFlow` reducer or `TimeLimit` type; new dependencies, Supabase, schema, Edge Functions and generated files (`api/`, `postman/`, `database.types.ts`); slider libraries (`@react-native-community/slider`) and React Native `Animated`.

## Task data (copied literally)

Title: `[App] — Implementar el slider de tiempo disponible (15 min a 3 h o más) en el paso 4 de Sugerir`. Effort S, Feature. Validates: frontend, Antoni Carol. An agent implements.

Summary (Spanish, literal):
> Rellenar el paso 4 de Sugerir con el slider de tiempo disponible: de 15 minutos a 3 horas o más, con el valor en grande. Al pulsar «Buscar mi match» se guarda el tiempo y se pasa al resultado. El tiempo es un filtro duro de la sugerencia: duración total en películas y duración por capítulo en series.

Context (literal):
- Hoy: tras la tarea del flujo de Sugerir, el paso 3 de SuggestScreen muestra sus textos y un hueco vacío; useSuggestFlow expone confirmTime(time: TimeLimit), con TimeLimit = number | 'unlimited'.
- Fuente de verdad del comportamiento: Prototipo (sección «Paso 4 — ¿De cuánto tiempo dispones?») → feelo-app.html: CSS .time-box, .time-big, #timeRange, .time-scale; markup del paso 4 y función fmtTime.
- Marca: Brand book v0.2: Slider de tiempo §10 («pista degradada violeta, thumb esférico con glow, valor en display 800») y accesibilidad §12 (gestos con alternativa).
- Stack y reglas: Estándares de código y Decisiones 002 (Gesture Handler y Reanimated aprobados).

Valores (MVP), table (literal, all rows):

| Concepto | Valor |
|---|---|
| Rango | Mínimo 15, máximo 190, paso 5, valor inicial 90 |
| Texto del valor (formatTime) | Si el valor es 190 → `3 h o más`. Si no, con h = floor(valor / 60) y m = valor mod 60: si h > 0 → `{h} h` más ` {m} min` si m > 0; si h = 0 → `{m} min`. Ejemplos: 15 → `15 min`, 60 → `1 h`, 90 → `1 h 30 min`, 185 → `3 h 5 min` |
| Valor guardado | 15–185 → ese número de minutos. 190 → 'unlimited' |
| Caja | GlassSurface, contenido centrado en columna, gap 26, padding 28 × 24 |
| Valor en grande | Sora 800 40 px, tracking −3%, lavanda #B9AFFF, glow 0 0 26px rgba(139,124,246,.4) |
| Pista | Ancho completo, alto 6, radio 3, degradado horizontal rgba(139,124,246,.7) → rgba(255,255,255,.12) |
| Thumb | 32 × 32, círculo con degradado radial (centro 35% / 30%) blanco → lavanda al 40% → #6C5CE0, borde rgba(255,255,255,.7), sombras 0 4px 14px rgba(0,0,0,.4) y 0 0 24px rgba(139,124,246,.55) |
| Escala | Fila con `15 min` a la izquierda y `3 h+` a la derecha, Sora 600 11,5 px color.texto.3 |
| Botón | PrimaryButton con `Buscar mi match`, margen superior 12 |

Alcance (literal):
> Incluye: TimeStep en src/features/suggest/ en el hueco del paso 3; TimeSlider propio en src/components/, genérico (props min, max, step, value, onChange, accessibilityLabel, formatValue); formatTime como función pura en src/features/suggest/; botón Buscar mi match que llama a confirmTime; accesibilidad como control ajustable; tokens en src/theme/ y tests.
> No incluye: aplicar el filtro de tiempo al catálogo (tarea del resultado); haptics por paso; recordar el último tiempo entre sesiones; i18n, red y E2E.

Hints (literal):
- Dónde encaja: src/components/TimeSlider.tsx (genérico) y src/features/suggest/TimeStep.tsx + formatTime.ts.
- Gesto: Gesture.Pan().minDistance(0) sobre la pista: posición del thumb en useSharedValue, valor = min + round(fracción × (max − min) / step) × step, con clamp. El texto se actualiza con runOnJS solo cuando cambia el valor.
- Thumb y pista: react-native-svg (degradado radial) y expo-linear-gradient.
- Evitar: @react-native-community/slider u otras librerías de slider, Animated de React Native. Sin dependencias nuevas.
- Restricciones: TypeScript estricto, sin any, alias @/, tests co-locados, valores en src/theme/, glass solo vía GlassSurface.
- Zonas de riesgo: conflicto con el Pan de la tab bar o con el gesto atrás de iOS en los bordes; redondeo en los extremos; re-renders por frame.
- Manual steps: recorrer Sugerir hasta el paso 4 (1 h 30 min); arrastrar a extremos (15 min / 3 h o más); tocar puntos de la pista; pulsar Buscar mi match; VoiceOver arriba/abajo cambia de 5 en 5; comparar con feelo-app.html.
- Dependencias: el flujo de Sugerir ya está mergeado (confirmTime, PrimaryButton).

Names and types:
- Existing: `export type TimeLimit = number | 'unlimited'` (`useSuggestFlow.ts:7`); `confirmTime(time: TimeLimit)`.
- New: `TimeStep` (`src/features/suggest/TimeStep.tsx`), `TimeSlider` (`src/components/TimeSlider.tsx`), `formatTime` (`src/features/suggest/formatTime.ts`, pure).
- `TimeSlider` props: `min`, `max`, `step`, `value`, `onChange`, `accessibilityLabel`, `formatValue`.
- Accessibility: `accessibilityRole="adjustable"`, `accessibilityLabel="Tiempo disponible"`, `accessibilityValue` with the `formatTime` text, actions `increment` and `decrement`.

Texts of step 4 already in the repo (`SuggestStage.test.tsx:18`): `Paso 4 · Tu tiempo` / `¿De cuánto tiempo dispones?` / `Desliza para ajustar tu rato disponible.`

Prototype formatter (`context/design/feelo-app.html:465`), reference for `formatTime`:
`const fmtTime=v=>{v=+v;if(v>=190)return"3 h o más";const h=Math.floor(v/60),m=v%60;return h?`${h} h${m?` ${m} min`:""}`:`${m} min`;};`

Test cases (literal, Spanish): see section "Acceptance criteria" below, which carries criteria 1-8 and all 16 test cases.

## Planned changes
```
src/features/suggest/formatTime.ts                  # new, pure: minutes -> label (15 -> "15 min", 60 -> "1 h", 90 -> "1 h 30 min", 185 -> "3 h 5 min", 190 -> "3 h o más"); no React
src/features/suggest/formatTime.test.ts             # new: format_time_ejemplos
src/components/TimeSlider.tsx                       # new, generic (min, max, step, value, onChange, accessibilityLabel, formatValue): Gesture.Pan().minDistance(0) on the track, thumb position in useSharedValue, LinearGradient track, svg radial-gradient thumb, role adjustable + increment/decrement actions, 44x44 thumb hit area; no suggest imports
src/components/TimeSlider.test.tsx                  # new: arrastre_actualiza_valor, arrastre_fuera_de_la_pista_satura, toque_en_la_pista, increment_y_decrement, increment_en_el_maximo, decrement_en_el_minimo, gesto_cancelado_conserva_valor (createGestureController; track width 300 via onLayout)
src/features/suggest/TimeStep.tsx                   # new: GlassSurface box, big value text (formatTime), TimeSlider, scale row, "Buscar mi match" PrimaryButton; initial = flow time or INITIAL; 190 -> 'unlimited'
src/features/suggest/TimeStep.test.tsx              # new: arranca_en_90, sin_confirmar_no_avanza, no_hay_peticiones_de_red
src/features/suggest/TimeStep.integration.test.tsx  # new (name as SuggestScreen.integration.test.tsx): confirmar_120, confirmar_190_es_sin_limite, recuerda_el_ultimo_valor, restart_vuelve_a_90 with the real useSuggestFlow
src/features/suggest/SuggestStage.tsx               # index 3 mounts <TimeStep> (like FormatStep at :27), passing flow.confirmTime, flow.state.time, active
src/features/suggest/SuggestStage.test.tsx          # adjust only if step-4 expectations change (body no longer null)
src/theme/tokens.ts                                 # new: `timeRange` {min 15, max 190, step 5, initial 90}; slider tokens (track height/radius/gradient colours, thumb size/border/gradient stops/shadows, big-value typography, box gap/padding, scale typography); touchTarget (:118) reused
src/components/noHardcodedValues.test.ts            # add 'src/components/TimeSlider.tsx' to SCANNED (:12-36); sin_literales_fuera_de_theme lives here (TimeStep is scanned automatically, :53-59)
jest.setup.tsx                                      # only if react-native-svg needs a mock (see Risks, unknown 2); otherwise untouched
CHANGELOG.md                                        # one line (scripts/check-constraints.sh:42)
```
Nothing generated; no `api:sync`, no `gen types`.

## Acceptance criteria
Copied literally from the task (criteria 1-8) with its test cases (test names are the task's).

| # | Criterion (literal) | Tests (written first, must fail) |
|---|---|---|
| 1 | Estado inicial. Dado el paso 4 abierto por primera vez, entonces el slider está en 90 y el valor muestra `1 h 30 min`. | `arranca_en_90` — render del paso 4 → texto `1 h 30 min` (unit) |
| 2 | Arrastrar. Dado el thumb, cuando el usuario lo arrastra, entonces el valor sigue al dedo en saltos de 5, limitado a 15–190, y el texto se actualiza en continuo con formatTime. | `arrastre_actualiza_valor` — pista de 300 de ancho, arrastre del thumb al 50% → valor 105 (15 + 0.5 × 175 = 102,5 → múltiplo de 5 más cercano) y texto `1 h 45 min` (unit); `arrastre_fuera_de_la_pista_satura` — arrastre a x = −50 → 15; a x = ancho + 50 → 190 (unit); `gesto_cancelado_conserva_valor` — arrastre hasta 150 con estado CANCELLED → valor 150 y sin confirmTime (unit) |
| 3 | Tocar la pista. Dado un toque en un punto de la pista, entonces el thumb salta al valor más cercano a ese punto (múltiplo de 5). | `toque_en_la_pista` — toque al 0% → 15 y al 100% → 190 (unit) |
| 4 | Formato. formatTime devuelve los ejemplos de la tabla, y `3 h o más` para 190. | `format_time_ejemplos` — 15, 60, 90, 185 y 190 → `15 min`, `1 h`, `1 h 30 min`, `3 h 5 min`, `3 h o más` (unit) |
| 5 | Confirmar. Dado el slider en 120, cuando el usuario pulsa `Buscar mi match`, entonces se llama a confirmTime(120) y el flujo pasa al resultado. Con el slider en 190 se llama a confirmTime('unlimited'). | `confirmar_120` — slider en 120 + pulsar `Buscar mi match` → confirmTime(120) y paso 4 del flujo (resultado) (integración); `confirmar_190_es_sin_limite` — slider en 190 + pulsar → confirmTime('unlimited') (integración); `sin_confirmar_no_avanza` — mover el slider sin pulsar el botón → confirmTime no se llama y el flujo sigue en el paso de tiempo (unit) |
| 6 | Volver al paso. Dado un tiempo confirmado, cuando el flujo vuelve al paso 4 (redoMood y avance), entonces el slider muestra el último valor confirmado. Tras restart, vuelve a 90. | `recuerda_el_ultimo_valor` — confirmar 60, redoMood y volver al paso 4 → `1 h` (integración); `restart_vuelve_a_90` — confirmar 60 + restart + llegar al paso 4 → `1 h 30 min` (integración) |
| 7 | Accesibilidad. El slider tiene accessibilityRole="adjustable", accessibilityLabel="Tiempo disponible", accessibilityValue con el texto de formatTime y las acciones increment y decrement que suben o bajan 5 dentro del rango. El thumb tiene área táctil mínima de 44 × 44. | `increment_y_decrement` — acción increment desde 90 → 95; decrement → 90 (unit); `increment_en_el_maximo` — en 190, increment → sigue en 190 (unit); `decrement_en_el_minimo` — en 15, decrement → sigue en 15 (unit) |
| 8 | Sin red ni literales. Ningún fichero de la tarea llama a fetch ni importa el cliente de Supabase. No hay colores ni tamaños literales fuera de src/theme/. | `no_hay_peticiones_de_red` — render, arrastre y confirmación con fetch mockeado → fetch no se llama (unit); `sin_literales_fuera_de_theme` — análisis estático de TimeStep y TimeSlider → ningún literal (unit) |

Totals: 8 criteria, 16 test cases (6 happy path, 6 edge, 4 errors/must-fail). The 44 × 44 thumb area in criterion 7 has no named test case in the task; the worker adds an assertion to `TimeSlider.test.tsx` that the thumb container uses `theme.layout.touchTarget` (derived, flagged in Risks, assumption 6).

## Risks
Open unknowns (need a human):
1. Task text says "Brand book §10/§12" and "Decisiones 002" for gesture-handler/reanimated; the repo cites `decisions/0003` for gesture-handler/reanimated/svg/linear-gradient. Treated as the same approval; confirm with Toni that no new decision is needed. Rule: `AGENTS.md` (no new dependency without a recorded decision); no new dependency is added.
2. `react-native-svg` has no Jest mock in `jest.setup.tsx`; the thumb radial gradient renders unmocked. `MoodFace`/`AmbientLight` already use it, so it may work as is; if not, a `jest.setup.tsx` or `jest/` mock is planned above and the worker must say so. Owner: Toni.
3. Task "Zonas de riesgo": the pan on the track may conflict with the tab-bar Pan (`GlassTabBar.tsx:5`) or the iOS back gesture at the edges; not testable in Jest, covered by the manual steps. Owner: Toni.
4. Hard filter semantics (total duration for movies, per-episode for series) belong to the result task (Out); this spec only stores the value.

Assumptions (change by the owner named):
- Assumption 1: range constants (min 15, max 190, step 5, initial 90) go in `src/theme/tokens.ts` as `timeRange`, because the task says values live in `src/theme/` and no better fit was found in the repo (`src/theme/` holds only tokens, unistyles setup and web CSS). Owner: Toni.
- Assumption 2: `TimeSlider` is added to `SCANNED` in `noHardcodedValues.test.ts`, as `MoodFace` was (`:22`); `sin_literales_fuera_de_theme` runs there. Owner: Toni.
- Assumption 3: `GlassSurface` variant for the box is `panel` (as `IntentStep.tsx:129`, `MoodGrid.tsx:181`); the task fixes only "GlassSurface". Owner: Toni.
- Assumption 4: `TimeStep` takes props `time: TimeLimit | null`, `onConfirm: (time: TimeLimit) => void`, `active?: boolean`; the slider position is local `useState` initialised from `time` (number; `'unlimited'` -> 190) or 90. `TimeStep` stays mounted while hidden, so the value is re-synced from `time` when `active` becomes true (needed for criterion 6). Owner: Toni.
- Assumption 5: pan gesture via `GestureDetector` + `usePanGesture` as in `GlassTabBar.tsx:5` (hint says `Gesture.Pan().minDistance(0)`; same call if the repo hook wraps it, else use `Gesture.Pan()`); tests drive it with `createGestureController`. Owner: Toni.
- Assumption 6: the task has no test case for the 44 × 44 thumb area, so a style assertion on `theme.layout.touchTarget` is added in `TimeSlider.test.tsx`. Owner: Toni.
- Assumption 7: integration tests live in a new `TimeStep.integration.test.tsx` using the real `useSuggestFlow`, rather than editing the existing `SuggestScreen.integration.test.tsx`. Owner: Toni.
- Assumption 8: `TimeLimit` is exported by `useSuggestFlow.ts:7` (verified), so `TimeStep` imports the type from there like `FormatStep` imports `Format`.

Rules at risk: literal scan (`src/components/noHardcodedValues.test.ts:40-51`), GlassSurface-only (`decisions/0003`, `app/AGENTS.md`), CHANGELOG line (`scripts/check-constraints.sh:42`), tests first red to green (`AGENTS.md` code rule 2), feature never imports a feature (`app/AGENTS.md`): `TimeSlider` in `src/components/` must not import from `@/features/suggest`; re-renders per frame (update React state only when the value changes).
Overlap: no other spec covers the time slider; `specs/suggest-flow-steps-and-transitions.md:39` and `specs/suggest-intent-format-steps.md:38,80` leave it to this task; the intent/format branch is merged (PR #19). `specs/suggest-mood-grid.md:231` plans a generic MoodFace under the same literal scan.
