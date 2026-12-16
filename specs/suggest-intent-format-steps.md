# Spec — Suggest steps 2 and 3: intent (3 cards) and format (movie or series duel)

- Task: https://app.notion.com/p/937bd3bd193b82b3b82f0138deb70de7
- Branch: `feat/suggest-intent-format-steps`
- Estimate: 8 SP (files, 6 or more incl. tests: +3; layers beyond first, UI + logic: +1; schema/dependency: 0; could break an ADR/spec rule, format naming vs the approved flow spec: +1; open unknowns (2): +2; sum 7 factors as given, estimate set at 8)
- Status: approved
- Approved-by: antonicarol, 2026-12-16, /approve-spec
- Validation owner: Toni (Frontend Owner; the task says "Valida: frontend → Antoni Carol")

## Context
- Task title: "[App] — Implementar los pasos de intención (3 tarjetas) y formato (duelo peli o serie) en Sugerir" (Feature, effort M).
- The 4-step Suggest flow exists. `src/features/suggest/SuggestStage.tsx:20-24` `stepBody()` only fills index 0 (MoodGrid); steps 1 and 2 are empty slots and must be wired.
- `src/features/suggest/SuggestStepScreen.tsx:16-22` takes `children`; no change needed.
- `src/features/suggest/useSuggestFlow.ts:26-27,39-40,52-55`: `chooseIntent` and `chooseFormat` exist. The reducer is step-gated: a second dispatch is a no-op once the step has advanced.
- `src/features/suggest/SuggestScreen.tsx:24-40` owns restart and `resetAmbient`.
- `src/features/suggest/MoodGrid.tsx:68,105` calls `setAmbient(moodColor(...).hsl)`.
- `useAmbient.tsx:12-18,46-58`: `setAmbient(hsl, { journey })` exists. `src/lib/mood.ts:55`: `moodHSL` exists.
- `src/theme/tokens.ts` has no intent, duel or format tokens. `motion.tap` is .96 (not .97 / .965). `motion.step` offset 50 is a different meaning and must not be reused for stagger. `toastIn:500` has a different meaning.
- `src/components/noHardcodedValues.test.ts:12-31,48-55`: SCANNED list and SUGGEST_DIR scan cover new files. Its regexes (`:36` hex, `:44` size) do not catch JSX numeric props such as `width={26}`, `rx={5}`.
- `src/components/PrimaryButton.tsx:14-27` is the tap-scale pattern. `src/components/SuggestIcon.tsx` is the react-native-svg icon pattern. `src/components/icons/` does not exist.
- `jest/reanimatedMock.tsx:38`: `useReducedMotion` is fixed to false; the mock lacks `withDelay` and `runOnJS` (see `specs/suggest-flow-steps-and-transitions.md:260`).
- `specs/suggest-flow-steps-and-transitions.md` decision 4 and `useSuggestFlow.ts` use format values `movie` / `series`.
- Dependencies already present and allowed by `decisions/0003` (line 23 allows expo-linear-gradient): react-native-svg, expo-linear-gradient, reanimated 4.7.1. No new dependency.
- Existing tests: `useSuggestFlow.test.ts`, `SuggestStage.test.tsx`, `SuggestScreen.test.tsx`, `SuggestScreen.integration.test.tsx` (setAmbient assertions ~142-183), `MoodGrid.test.tsx`, SuggestStepScreen/SuggestHeader tests, `noHardcodedValues.test.ts`, `mood.test.ts`, `useAmbient.test.tsx`. None yet for IntentStep, FormatStep, targetMood.

## Scope
**In:**
- `IntentStep` and `FormatStep` in `src/features/suggest/`, placed in the empty slots of steps 1 and 2.
- `targetMood` as a pure function in `src/features/suggest/` (random passed as parameter).
- `setAmbient(...)` call when an intent is chosen.
- SVG icons (spark, heart, dice) as components inside the feature.
- Reduce Motion behaviour, new tokens in `src/theme/tokens.ts`, tests (all of Task data test cases).
- Double-tap guard (also protecting `setAmbient`).
- Extend `jest/reanimatedMock.tsx` with `withDelay` and a controllable `useReducedMotion` (test support only).

**Out:**
- Time slider, ranking and result.
- Haptics (separate task). No expo-haptics, no RN `Animated`, no Tailwind/NativeWind.
- Saving the intent in the backend; i18n, network, E2E.
- Changing MoodGrid, `useSuggestFlow` semantics, `useAmbient`, or generated files (`api/`, `postman/`, `database.types.ts`).
- Assumed (not stated by the task, flag for the human): fixing `noHardcodedValues.test.ts` regexes is NOT in scope unless the human approves; see Risks.

## Task data (copied literally)

**Human decision on naming (overrides the task text below).** Format values are `movie` / `series`, not `peli` / `serie`, matching `specs/suggest-flow-steps-and-transitions.md` decision 4 and `src/features/suggest/useSuggestFlow.ts`. Where the task text below says `peli`/`serie`, read `movie`/`series`. Reworded: AC7 -> `chooseFormat('movie'|'series')`; test `elegir_serie_avanza` -> `chooseFormat('series')`; test `doble_toque_en_formato` -> expects `chooseFormat` once with `'movie'`. User-visible labels stay "Película" and "Serie".

Objetivo: Rellenar los pasos 2 y 3 de Sugerir. Paso 2: el usuario elige qué quiere que el contenido haga por él (Súbeme el ánimo, Acompáñame, Sorpréndeme) y la luz ambiental viaja al color del mood objetivo. Paso 3: elige entre Película y Serie con dos cards grandes.

Contexto: tras la tarea del flujo de Sugerir, los pasos 1 y 2 de SuggestScreen muestran sus textos y un hueco vacío; useSuggestFlow expone chooseIntent y chooseFormat. useAmbient().setAmbient(hsl, { journey: true }) existe. Fuente de verdad: Prototipo feelo-app.html (CSS .intent-list, .intent-card, .intent-ic, .duel, .duel-card, .vs, keyframes rise y pop; funciones targetMood, duelCardHTML, buildFormatDuel) y Brand book v0.2 (§7 iconos, §8 glosario, §9 motion.journey/stagger/tap, §12 accesibilidad).

Paso 2 · Intención (en este orden):

| value | Título | Subtítulo | Icono |
|---|---|---|---|
| repair | Súbeme el ánimo | Quiero salir de este mood | Chispa: M12 3l3.5 6.5L22 11l-5 4.8L18.2 22 12 18.7 5.8 22 7 15.8 2 11l6.5-1.5z |
| congruent | Acompáñame | Algo que encaje con cómo estoy | Corazón: M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z |
| explore | Sorpréndeme | Me dejo llevar | Dado: rect x=3 y=3 w=18 h=18 rx=5 + 3 puntos r=1.6 en (8.5,8.5),(12,12),(15.5,15.5) en Noche #0A0A10 |

(The task gives these rows without a header; the header above is added only to label columns.)

Iconos viewBox 0 0 24 24, relleno currentColor.
Lista: columna centrada en vertical, gap 12. Card: GlassSurface, fila gap 14, padding 17×18. Caja icono 50×50, radio 16, fondo rgba(255,255,255,.08), icono 26×26 lavanda #B9AFFF. Título Sora 800 16px · subtítulo 12,5px color.texto.2. Entrada: opacidad 0→1 y translateY 20→0 en 500ms con motion.spring, retrasos 50, 130, 210 ms. Al pulsar: escala .97 con motion.spring.

targetMood (función pura, recibe random como parámetro):
- congruent: tv=v, ta=a
- repair: tv=clamp(v+0.8,−1,1), ta=clamp(a,0.1,0.6)
- explore: tv=clamp(−v×0.6+r1,−1,1), ta=clamp(−a×0.6+r2,−1,1); r1,r2 = random()×0.4−0.2

Al elegir intención: setAmbient(moodHSL(tv, ta), { journey: true }).

Paso 3 · Formato:

| value | Degradado | Emoji | Título | Subtítulo |
|---|---|---|---|---|
| peli (arriba) | degradado 150° #8B7CF6→#2a2150 | 🎬 | Película | Una historia, un rato, cerrada hoy |
| serie (abajo) | degradado 150° #5b7ce0→#1a2250 | 📺 | Serie | Algo a lo que engancharte |

(Value column header added for labelling; per the human decision the values in code are `movie` (top) and `series` (bottom).)

Duelo: columna centrada, gap 12, píldora "O" entre las cards (Sora 800 12px, tracking 10%, color.texto.3, padding 5×13, radio 99, fondo rgba(255,255,255,.06), borde rgba(255,255,255,.1)). Card: alto flexible máx 190, radio 26, padding 18, contenido abajo, borde rgba(255,255,255,.13), sombra 0 16px 36px rgba(0,0,0,.4), brillo superpuesto degradado vertical rgba(255,255,255,.12)→transparente al 30%→rgba(0,0,0,.4). Emoji 38px · título Sora 800 20px · subtítulo 12,5px rgba(255,255,255,.75). Entrada: opacidad 0→1 y escala .94→1 en 500ms motion.spring, retrasos 50 y 160 ms. Al pulsar: escala .965 con motion.spring.

Alcance incluye: IntentStep y FormatStep en src/features/suggest/ (en los huecos de los pasos 1 y 2); targetMood como función pura en src/features/suggest/; llamada a setAmbient al elegir intención; iconos SVG; Reduce Motion, tokens en src/theme/ y tests.
No incluye: slider de tiempo, ranking y resultado; haptics (tarea aparte); guardar intención en backend; i18n, red y E2E.

Criterios de aceptación (verbatim; AC7 reworded per the human decision above, original text: "pulsar Película/Serie llama chooseFormat('peli'|'serie') y el flujo pasa al paso 4"):
1. Tres intenciones en orden: paso 2 muestra 3 cards en el orden de la tabla, con título, subtítulo e icono.
2. Entrada escalonada: al entrar en el paso 2 las cards aparecen con retrasos 50, 130 y 210 ms.
3. Elegir intención: al pulsar una card se llama chooseIntent con su valor y el flujo pasa al paso 3.
4. Journey: dado mood (v,a), al elegir intención se llama una vez a setAmbient(moodHSL(tv,ta), { journey: true }).
5. targetMood: congruent (0.4,−0.2)→(0.4,−0.2); repair (−0.6,−0.6)→(0.2,0.1); repair (0.5,0.9)→(1,0.6); explore (0.5,0.5) con random=()=>0.5 →(−0.3,−0.3); explore (0.5,0.5) con random=()=>0 →(−0.5,−0.5).
6. Dos formatos: paso 3 muestra Película arriba, píldora O y Serie abajo con los valores de la tabla.
7. Elegir formato: pulsar Película/Serie llama chooseFormat('movie'|'series') y el flujo pasa al paso 4.
8. Un toque, una elección: tras un toque en una card, pulsar otra antes de que termine la transición no registra segunda elección.
9. Accesibilidad: cada card accessibilityRole="button", accessibilityLabel con título y subtítulo (p. ej. "Súbeme el ánimo. Quiero salir de este mood"), área táctil mínima 44×44. La píldora O no es enfocable.
10. Reduce Motion: las cards aparecen con fundido de 200ms sin desplazamiento, escala ni escalonado, y no escalan al pulsar.
11. Sin red ni literales: ningún fichero de la tarea llama a fetch ni importa el cliente de Supabase. Sin colores, duraciones ni tamaños literales fuera de src/theme/, salvo trazados SVG.

Casos de prueba (movie/series wording applied where marked):
Happy path:
- intenciones_en_orden — render paso 2 → Súbeme el ánimo, Acompáñame, Sorpréndeme en ese orden (unit, c.1)
- elegir_intencion_avanza — pulsar Acompáñame → chooseIntent('congruent') y paso 3 (integración, c.3)
- elegir_intencion_lanza_journey — mood (−0.6,−0.6) + pulsar Súbeme el ánimo → setAmbient(moodHSL(0.2,0.1), { journey: true }) (integración, c.4)
- target_mood_tabla — los 5 ejemplos del c.5 (unit)
- formato_muestra_dos_cards — paso 3 → Película, O, Serie en ese orden (unit, c.6)
- elegir_serie_avanza — pulsar Serie → chooseFormat('series') y paso 4 (integración, c.7) [task text: chooseFormat('serie')]
Edge:
- entrada_escalonada — paso 2 → animaciones con delay 50, 130, 210 (unit, c.2)
- repair_satura_en_1 — repair (0.9,−0.9) → (1,0.1) (unit, c.5)
- explore_respeta_limites — explore (−1,−1) random=()=>1 → (0.8,0.8) (unit, c.5)
- labels_accesibles — cada card rol button y label título+subtítulo; la O sin rol (unit, c.9)
- reduce_motion_sin_escalonado — mock useReducedMotion=true → sin delay ni translateY (unit, c.10)
Errores:
- doble_toque_en_intenciones — pulsar Acompáñame y Sorpréndeme seguidas → chooseIntent una sola vez, con congruent (integración, c.8)
- doble_toque_en_formato — pulsar Película y Serie seguidas → chooseFormat una sola vez, con movie (integración, c.8) [task text: con peli]
- journey_solo_una_vez — doble toque en una intención → setAmbient una sola vez (unit, c.4)
- no_hay_peticiones_de_red — recorrer pasos 2 y 3 con fetch mockeado → fetch no se llama (unit, c.11)
- sin_literales_fuera_de_theme — análisis estático de IntentStep y FormatStep → ningún literal salvo trazados SVG (unit, c.11)

Hints: src/features/suggest/IntentStep.tsx, FormatStep.tsx, targetMood.ts. Iconos como componentes SVG dentro de la feature (o src/components/icons/ si existe). Cards con Pressable + escala Reanimated (mismo motion.tap que PrimaryButton). Entrada con FadeInDown/ZoomIn de Reanimated con curva del token, o withDelay+withTiming. Bloqueo de doble toque: flag activado al primer toque y liberado al cambiar de paso. Degradados con expo-linear-gradient (Decisión 002). Evitar expo-haptics, Animated de RN, Tailwind, NativeWind. Sin dependencias nuevas. TS estricto, sin any, alias @/, tests co-locados, valores en src/theme/, glass solo vía GlassSurface.

Revisión manual: pnpm ios; Sugerir, burbuja en "De bajón", "Este es mi mood"; ver 3 cards escalonadas; "Súbeme el ánimo": la luz viaja 2,5 s a color más cálido y aparece paso 3; pulsar "Serie" → paso 4; repetir con "Sorpréndeme" (color objetivo varía); VoiceOver y Reduce Motion. Riesgos: doble registro por toques rápidos; journey que se corta al cambiar de pestaña; contraste del texto blanco sobre degradados.

Dependencias: flujo de Sugerir de 4 pasos (mergeado en main) y luz ambiental con journey (mergeada en main).
Valida: frontend → Antoni Carol.

## Planned changes
```
src/features/suggest/targetMood.ts            # new, pure: targetMood(intent, v, a, random) per the formulas above
src/features/suggest/targetMood.test.ts       # new: target_mood_tabla, repair_satura_en_1, explore_respeta_limites
src/features/suggest/IntentStep.tsx           # new: 3 GlassSurface cards, staggered entry, tap scale, double-tap guard, setAmbient(moodHSL(tv,ta), {journey:true}), chooseIntent
src/features/suggest/IntentStep.test.tsx      # new: order, a11y labels, stagger delays, reduce motion, journey once, no fetch, static no-literals
src/features/suggest/FormatStep.tsx           # new: duel of 2 gradient cards + non-focusable "O" pill, entry/tap motion, double-tap guard, chooseFormat('movie'|'series')
src/features/suggest/FormatStep.test.tsx      # new: order Película / O / Serie, a11y, reduce motion, no fetch
src/features/suggest/<icon components>.tsx    # new: spark, heart, dice SVG (react-native-svg, viewBox 0 0 24 24, fill currentColor); file name = export name; src/components/icons/ does not exist
src/features/suggest/SuggestStage.tsx         # stepBody() (:20-24): wire IntentStep at step index 1 and FormatStep at index 2
src/features/suggest/SuggestScreen.integration.test.tsx  # add elegir_intencion_avanza, elegir_intencion_lanza_journey, elegir_serie_avanza, doble_toque_en_intenciones, doble_toque_en_formato
src/theme/tokens.ts                           # new tokens: intent/format press scales (.97, .965), entry durations/delays (50/130/210, 50/160), reduce-motion fade 200, translateY 20, scale .94, intent card padding/gap, icon box 50 / radius 16 / icon 26, duel gradients, card radius 26 / max height 190 / padding 18, border/shadow/shine colours, "O" pill values, lavender #B9AFFF, Noche #0A0A10, emoji 38, font sizes
jest/reanimatedMock.tsx                       # test support: add withDelay; make useReducedMotion controllable (currently fixed false at :38)
src/components/noHardcodedValues.test.ts      # only if the human approves (see Risks): extend regexes or SCANNED to cover JSX numeric props
```
Nothing generated (`api/`, `postman/`, `database.types.ts`) is touched; no migration, no Edge Function.

## Acceptance criteria

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Three intentions in the order of the table, each with title, subtitle and icon | `intenciones_en_orden` (unit) |
| 2 | Staggered entry: cards appear with delays 50, 130, 210 ms | `entrada_escalonada` (unit) |
| 3 | Tapping an intent card calls `chooseIntent` with its value and the flow moves to step 3 | `elegir_intencion_avanza` (integration) |
| 4 | Given mood (v,a), choosing an intent calls `setAmbient(moodHSL(tv,ta), { journey: true })` once | `elegir_intencion_lanza_journey` (integration), `journey_solo_una_vez` (unit) |
| 5 | `targetMood` examples: congruent (0.4,−0.2)→(0.4,−0.2); repair (−0.6,−0.6)→(0.2,0.1); repair (0.5,0.9)→(1,0.6); explore (0.5,0.5) random=()=>0.5 →(−0.3,−0.3); explore (0.5,0.5) random=()=>0 →(−0.5,−0.5); repair (0.9,−0.9)→(1,0.1); explore (−1,−1) random=()=>1 →(0.8,0.8) | `target_mood_tabla`, `repair_satura_en_1`, `explore_respeta_limites` (unit) |
| 6 | Step 3 shows Película on top, pill O, Serie below, with the table values | `formato_muestra_dos_cards` (unit) |
| 7 | Tapping Película/Serie calls `chooseFormat('movie'\|'series')` and the flow moves to step 4 (reworded from peli/serie) | `elegir_serie_avanza` (integration) |
| 8 | One tap, one choice: after tapping one card, tapping another before the transition ends registers no second choice | `doble_toque_en_intenciones`, `doble_toque_en_formato` (integration) |
| 9 | Each card `accessibilityRole="button"`, `accessibilityLabel` = title + subtitle (e.g. "Súbeme el ánimo. Quiero salir de este mood"), touch area at least 44×44; the O pill is not focusable | `labels_accesibles` (unit) |
| 10 | Reduce Motion: cards fade in 200 ms with no translation, scale or stagger, and do not scale on press | `reduce_motion_sin_escalonado` (unit) |
| 11 | No network, no literals: no task file calls fetch or imports the Supabase client; no literal colours, durations or sizes outside `src/theme/` except SVG paths | `no_hay_peticiones_de_red`, `sin_literales_fuera_de_theme` (unit) |

## Risks
Open questions for the human (not decided here):

1. **PROMINENT, confirm at checkpoint 1: moodHSL vs moodColor(...).hsl.** AC4 says `setAmbient(moodHSL(tv,ta), { journey: true })`; this spec follows the task text. But MoodGrid (`MoodGrid.tsx:68,105`) and the existing integration test (`SuggestScreen.integration.test.tsx` ~142-183) use `moodColor(...).hsl`, which differs from `moodHSL` when k<1. The ambient colour could jump at the step 1 to step 2 hand-off. Owner: Toni (frontend), with Rafa if `mood.ts` semantics matter. Test `elegir_intencion_lanza_journey` asserts `moodHSL(0.2,0.1)`.
2. Format naming: task says `peli`/`serie`; human decided `movie`/`series` (flow spec decision 4, `specs/suggest-flow-steps-and-transitions.md`). The task text in Notion should be corrected by its owner so QA does not test the old values.
3. New tokens (rule: values live in `src/theme/`, `context/code-guidelines.md`; AC11): press scales .97 (intent) and .965 (format) differ from existing `motion.tap` .96, so they are new tokens, not a reuse. Entry timings/delays, gradients, icon box and the rest need new tokens in `src/theme/tokens.ts`. Do not reuse `motion.step` (offset 50 means something else) or `toastIn:500`. The Brand book v0.2 §9 values were not verified (Notion not read by the scouts); Notion wins over the repo if they differ. Owner: Toni.
4. Task cites "Decisión 002" for expo-linear-gradient; the repo ADR that allows it is `decisions/0003` (line 23); `decisions/0002` has no gradient mention. Likely a numbering mismatch with Notion Decisiones; unverified.
5. `src/components/noHardcodedValues.test.ts` regexes (`:36` hex, `:44` size) miss JSX numeric props (`width={26}`, `rx={5}`). The `sin_literales_fuera_de_theme` test alone would pass with such literals. Either the human approves extending the regexes (listed in Planned changes as conditional) or the reviewer must check JSX props manually. Owner: Toni.
6. Test infra: `jest/reanimatedMock.tsx` lacks `withDelay` (and `runOnJS`), and `useReducedMotion` is fixed to false (`:38`; flow spec line 260). `entrada_escalonada` and `reduce_motion_sin_escalonado` need the mock extended. Whether `FadeInDown`/`ZoomIn` entering animations work with the Reduce Motion mock is unchecked (scout unknown 4); the worker may prefer `withDelay`+`withTiming`.
7. Double tap: `setAmbient` is called outside the reducer, so the reducer's step gate does not protect it. `IntentStep` needs its own flag, set on first tap and released on step change, covering both `chooseIntent` and `setAmbient` (`journey_solo_una_vez`). Same for `FormatStep`. Rule: `AGENTS.md` code rule 7 (do not improvise) and the task Hints.
8. Quality gate: mutation score at least 80% on new files (`decisions/0007`); tests first and failing (`AGENTS.md` code rule 2).
9. Unverified: contrast of white text on the gradients (task risk); journey cut when changing tab (task risk, manual review); flow and ambient-journey branches reported merged to main (task says yes, scouts did not confirm); Notion Brand book values and Decisiones numbering.
10. Icon location: `src/components/icons/` does not exist, so icons go in the feature folder (task hint allows it).
11. No approved spec existed for this task before this draft. Approval of this spec is a human line.
12. Assumption in Scope "Out": the task's "No incluye" list is complete; nothing else was added except the conditional regex fix, flagged above.
