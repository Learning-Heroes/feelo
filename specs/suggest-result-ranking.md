# Spec — Suggest result step: mock ranking, hero card and alternatives carousel

- Task: https://app.notion.com/p/372bd3bd193b82fba93e0125d3b142ef
- Branch: `feat/suggest-result-ranking`
- Estimate: 5 SP (files 6+ = 3; layers beyond the first, UI + pure logic = +1; schema/dependency = 0; could break a rule, client-side scoring vs AGENTS.md code rule 4 / ADR 0001 = +1; open unknowns, ghost button has no component and tokens.test may pin the token set = +1; sum 6, reported as 5 SP)
- Status: approved
- Approved-by: antonicarol, 2026-12-17, /approve-spec
- Validation owner: Toni (Frontend Owner). The task text says "Valida: frontend → Antoni Carol". Algorithm questions: Rafa (Backend Owner).

## Context
- Step 5 (index 4) of Suggest is an empty hole: `stepBody` returns `null` for index 4 in `src/features/suggest/SuggestStage.tsx:30`.
- `useSuggestFlow` already exposes `mood`, `intent`, `format`, `time`, `redoMood` (step 4 to 0) and `restart` in `src/features/suggest/useSuggestFlow.ts:14-35,59,61`. No change needed there.
- `SuggestScreen.tsx:37` passes `restart` wrapped with `resetAmbient()`. ResultStep's "Empezar de nuevo" must use that wrapped one. `SuggestScreen.tsx:14-19` holds the `SUGGEST_STEPS` result texts.
- `targetMood(mood, intent, random)` exists at `src/features/suggest/targetMood.ts:19`; `IntentStep.tsx:56` passes `Math.random`.
- Mocks: `src/lib/mocks/catalog.ts:6-24` exports `CatalogItem` (the task contract calls it `CatalogTitle`), `catalog` at `:26` with 20 titles; `src/lib/mocks/platforms.ts:9-17` (`platforms`, `PlatformKey`, colour `c`); `src/lib/mocks/genres.ts:7-18` (`genres`, `GenreName`, 8 keys). Nothing touches Supabase.
- Tokens: `src/theme/tokens.ts:2` colors (lavanda `:19`, noche `:3`, violetaDeep `:29`), `:70` radius, `:77` spacing.
- `src/components/noHardcodedValues.test.ts:8,28,57-63` auto-scans non-test files in `src/features/suggest/` for hex, radius, duration, delay and size literals, so every new file must take values from theme tokens.
- `src/components/PrimaryButton.tsx:7-14` has only `label`/`onPress`: there is no ghost variant. `src/components/GlassSurface.tsx:11-17` is the only glass path (decisions/0003 line 28).
- Existing tests touched by the change: `src/features/suggest/SuggestStage.test.tsx:19` (asserts the step-4 label/title; `:58-104` renders the stage), `SuggestScreen.integration.test.tsx:195` (spies on `SuggestStage`), `src/theme/tokens.test.ts`.
- Reanimated, worklets, gesture-handler, expo-glass-effect, expo-blur and expo-linear-gradient are already in `package.json`. The task adds no dependency.

## Scope
**In:**
- `rankSuggestions` and `suggestDefaults.ts` in `src/features/suggest/`: pure functions with tests.
- `ResultStep`, `HeroCard` and `AlternativesCarousel` in `src/features/suggest/`, mounted at step index 4 in `SuggestStage.tsx`.
- Tapping an alternative makes it the hero (the previous hero returns to the carousel at its ranking position; the "Top match" badge only at ranking index 0).
- "Why" texts, platform button with temporary state, entry animations.
- New tokens in `src/theme/`.
- Update of existing tests that assert the empty step 4.

**Out:**
- Adjusting taste when picking an alternative, and reading real taste/seen data (belongs to "[App] — Conectar el estado compartido entre Descubre, Sugerir y Perfil").
- Real algorithm, endpoint, Supabase or JustWatch.
- Deeplinks to platforms.
- Haptics and sound (need `expo-haptics` approval; separate task).
- i18n and E2E.
- Seeders and any backend change (mock-only, see Risks).

## Task data (copied literally)

### Contract
```ts
type Suggestion = { title: CatalogTitle; score: number; match: number };
function rankSuggestions(
  input: { mood: { v: number; a: number }; intent: Intent; format: Format; time: TimeLimit },
  context: { taste: Record<Genre, number>; seen: ReadonlySet<string> | ReadonlyMap<string, unknown>; unseen: ReadonlySet<string>; userPlatforms: ReadonlySet<PlatformId> },
  random?: () => number,
): Suggestion[];
```

### Mock ranking (rankSuggestions(input, context, random))
| Entrada | input = { mood: {v, a}, intent, format, time }; context = { taste, seen, unseen, userPlatforms }; random inyectable (para targetMood en explore) |
|---|---|
| Objetivo | (tv, ta) = targetMood(mood, intent, random) |
| Pool | Títulos del mismo format que no están en seen |
| Filtro de tiempo | Si time es número: durationMin ≤ time (en series, por capítulo). Solo se aplica si deja al menos 1 resultado. 'unlimited' → sin filtro |
| Filtro de plataformas | Títulos con alguna plataforma en userPlatforms. Solo se aplica si quedan ≥ 3 |
| Pool vacío | Si tras todo queda vacío → todos los títulos del formato |
| Score | 0,45 · taste[genre] + 0,35 · (1 − dist((v,a),(tv,ta)) / 2,83) + 0,20 · (prior / 0,15) + 0,05 si el título está en unseen. Redondeo a 3 decimales. Orden descendente |
| Prior | Por cuadrante del mood del usuario (V+ si v ≥ 0, A+ si a ≥ 0): primer género de la tabla = 0,15, segundo = 0,10, resto = 0 |
| Match % | round(score · 100) |

Prior table:

| Cuadrante | repair | congruent | explore |
|---|---|---|---|
| V+A+ | Feelgood, Comedia | Acción, Comedia | Thriller, Drama |
| V+A− | Acción, Comedia | Relax, Romance | Thriller, Intenso |
| V−A+ | Comedia, Feelgood | Thriller, Intenso | Relax, Romance |
| V−A− | Comedia, Feelgood | Drama, Romance | Acción, Thriller |

Default context (src/features/suggest/suggestDefaults.ts, hasta que exista el estado compartido): taste = { Comedia: 0,7, Acción: 0,7, Feelgood: 0,6, Thriller: 0,6, Drama: 0,55, Romance: 0,5, Relax: 0,5, Intenso: 0,55 }, seen y unseen vacíos, userPlatforms = netflix, prime, disney.

### Result screen (valores del HTML)
| Elemento | Valor |
|---|---|
| Hero card | GlassSurface; póster de alto 140 con degradado 150° de los colores del título y emoji de 56 |
| Badge «Top match» | Solo cuando el hero es el índice 0 del ranking. 11 px 800, fondo lavanda #B9AFFF, texto Noche |
| Match | {n}% match arriba a la derecha del póster |
| Meta | Película · {año} o Serie · {año} |
| Título | Sora 800 21 px |
| Chips | {emoji} {género}, durationLabel, y las plataformas del título que tiene el usuario (si ninguna, la primera del título) |
| Porqué | Estás **{moodWord en minúsculas}** y {texto de intención}: **{título}** encaja con ese objetivo y con tus gustos. Textos: repair → quieres subir el ánimo; congruent → quieres algo acorde a tu mood; explore → te apetece sorpresa |
| Botón | ▶ Ver en {plataforma} con el color de la plataforma (primera del usuario que tenga el título; si no, la primera del título). Al pulsar: texto Abriendo {plataforma}… durante 1.400 ms y vuelve. Sin deeplink |
| Atribución | Disponibilidad por JustWatch, 10,5 px, color.texto.3 |
| Entrada | Spring de 0,55 s (escala + opacidad) |
| Alternativas | Título ¿No te convence? y subtítulo Toca otra opción. Hasta 5 cards horizontales (ancho 100, póster 64, badge %, título 11,5 px, género 10 px), entrada con stagger |
| Botones finales | Cambiar mood (ghost, redoMood) y Empezar de nuevo (PrimaryButton, restart) |

### Test cases (inputs and outputs)
Happy path:
- ranking_bajon_repair_serie — mood (−0,6, −0,6), repair, serie, 'unlimited' → Brooklyn 99 0,751, Fallout 0,563, The Bear 0,501, Amor y anarquía 0,5, Dark 0,498, Nuestro planeta 0,458 (unit, criterios 1 y 5)
- hero_bajon_repair_serie — mismo caso renderizado → 75% match, Serie · 2013, chips 😂 Comedia, 22 min/cap, Netflix, Prime; porqué "Estás de bajón y quieres subir el ánimo: Brooklyn 99 encaja con ese objetivo y con tus gustos."; botón ▶ Ver en Netflix con color #e50914 (integración, criterio 6)
- ranking_euforico_congruent_peli_100 — mood (0,7, 0,7), congruent, peli, 100 → top Intensamente 2 0,592 y El hoyo 0,445; el filtro de plataformas no aplica porque quedarían menos de 3 (unit, criterios 3–5)
- pulsar_ver_en_plataforma — pulsar el botón → Abriendo Netflix…; tras 1.400 ms (timers falsos) → ▶ Ver en Netflix (unit, criterio 7)
- elegir_alternativa — tocar Fallout → hero Fallout sin badge «Top match», Brooklyn 99 vuelve al carrusel en primera posición (integración, criterio 8)
- botones_finales — Cambiar mood → redoMood; Empezar de nuevo → restart (integración, criterio 9)

Edge cases:
- solo_apple_no_filtra — userPlatforms = {apple}, caso del bajón → no se filtra (quedarían menos de 3): Brooklyn 99 0,751, Ted Lasso 0,659… (unit, criterio 4)
- tiempo_15_peli_se_ignora — peli con time = 15 → ninguna película cabe, el filtro se ignora; top Guardianes de la Galaxia Vol. 3 0,729 y Superbad 0,658 (unit, criterio 3)
- seen_y_unseen — caso del bajón con seen = {Brooklyn 99} y unseen = {Dark} → Fallout 0,563 primero y Dark 0,548 (con +0,05) (unit, criterios 2 y 5)
- explore_random_05 — intent explore con random = () => 0.5 → objetivo sin offset aleatorio, ranking estable (unit, criterio 1)
- menos_de_6_resultados — pool con 3 títulos → hero + 2 alternativas, sin huecos (unit, criterio 8)
- chip_plataforma_sin_coincidencia — título sin plataformas del usuario → chip y botón con la primera plataforma del título (unit, criterio 6)

Errors and flows that must fail:
- no_abre_url — pulsar el botón con Linking.openURL mockeado → no se llama (unit, criterio 7)
- no_hay_peticiones_de_red — ranking y render con fetch mockeado → no se llama (unit, criterio 11)
- sin_literales_fuera_de_theme — análisis estático de los componentes nuevos → ningún literal (unit, criterio 11)
- no_ajusta_gustos — elegir alternativa → taste del contexto por defecto no cambia (unit, alcance)

### Implementation hints (from the task)
- Contrato pensado para sustituirse: que ResultStep reciba la lista ya rankeada (o un hook useSuggestions(input)) para cambiar el mock por el endpoint del Algoritmo sin tocar la UI.
- Distancia: euclídea en el plano (v, a); 2,83 ≈ √8 es la diagonal máxima.
- Animaciones: Reanimated FadeIn/ZoomIn con springify() y delay(i × 60) para el stagger. Sin Animated de React Native.
- Porqué: renderizar las negritas con Text anidados, no con markdown.
- Restricciones: TypeScript estricto, sin any, alias @/, tests co-locados, glass solo vía GlassSurface, sin dependencias nuevas.
- Zonas de riesgo: redondeos (comparar con 3 decimales), coordenadas del mood (rango −1..1), re-renders del carrusel al cambiar hero.

### Manual review steps (from the task)
1. Sugerir: mood abajo a la izquierda, «Subir el ánimo», Serie, «3 h o más» → Brooklyn 99, 75%. 2. Pulsar «Ver en Netflix» → «Abriendo Netflix…» y vuelve. 3. Tocar una alternativa → pasa a hero. 4. «Cambiar mood» vuelve al paso 1; «Empezar de nuevo» reinicia. 5. Comparar con feelo-app.html usando las mismas elecciones.

## Planned changes
```
src/features/suggest/rankSuggestions.ts          # NEW pure ranking (filters, score, prior table, rounding) + Suggestion type
src/features/suggest/rankSuggestions.test.ts     # NEW unit tests: ranking, filters, edge cases, no fetch
src/features/suggest/suggestDefaults.ts          # NEW default context (taste, seen, unseen, userPlatforms)
src/features/suggest/ResultStep.tsx              # NEW result step: receives the ranked list, owns hero selection, final buttons (ghost "Cambiar mood" local Pressable style, PrimaryButton "Empezar de nuevo")
src/features/suggest/HeroCard.tsx                # NEW hero card on GlassSurface, badge, chips, why text, platform button with 1.400 ms state
src/features/suggest/AlternativesCarousel.tsx    # NEW horizontal carousel, up to 5 cards, stagger entry
src/features/suggest/ResultStep.test.tsx         # NEW integration tests: hero, platform button, alternative swap, final buttons, a11y, no-openURL, no-fetch, taste unchanged
src/features/suggest/SuggestStage.tsx            # step index 4 renders ResultStep fed by flow state; calls rankSuggestions with suggestDefaults
src/features/suggest/SuggestStage.test.tsx       # update the step-4 assertions that expect an empty hole
src/features/suggest/SuggestScreen.integration.test.tsx  # adjust only if the SuggestStage spy (:195) breaks
src/theme/tokens.ts                              # new tokens: poster heights/emoji size, badge, carousel card width, text sizes, gradient angle, durations/delays (1.400 ms, 0.55 s spring, 60 ms stagger)
src/theme/tokens.test.ts                         # only if it pins the exact token set (Check below)
```
No generated files (`api/`, `postman/`, `database.types.ts`) are touched. No migration, no `api:sync`. No `jest/` mock is planned: tests use `jest.useFakeTimers` and `jest.spyOn`/`jest.fn` for `fetch` and `Linking.openURL`.

## Acceptance criteria

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Ranking determinista. Dado el contexto por defecto, cuando se llama a rankSuggestions con la misma entrada y el mismo random, entonces devuelve siempre la misma lista ordenada con scores redondeados a 3 decimales. | ranking_bajon_repair_serie, explore_random_05 (unit) |
| 2 | Pool. Dado un formato, entonces solo entran títulos de ese formato y que no estén en seen. | seen_y_unseen (unit) |
| 3 | Filtro de tiempo. Dado time numérico, entonces se excluyen títulos con durationMin > time, salvo que eso deje el pool vacío, en cuyo caso se ignora. Con 'unlimited' no se filtra. | ranking_euforico_congruent_peli_100, tiempo_15_peli_se_ignora (unit) |
| 4 | Filtro de plataformas. Dadas las plataformas del usuario, entonces se filtra por ellas solo si quedan al menos 3 títulos. | solo_apple_no_filtra, ranking_euforico_congruent_peli_100 (unit) |
| 5 | Score y prior. El score sigue la fórmula y la tabla de priors de esta tarea; los valores de los casos de prueba coinciden exactamente. | ranking_bajon_repair_serie, ranking_euforico_congruent_peli_100, seen_y_unseen (unit) |
| 6 | Hero. Dado el resultado, entonces la hero card muestra el primer título con badge «Top match», % match, meta, título, chips y porqué según la tabla. | hero_bajon_repair_serie (integration), chip_plataforma_sin_coincidencia (unit) |
| 7 | Botón de plataforma. Cuando el usuario pulsa ▶ Ver en {plataforma}, entonces el texto cambia a Abriendo {plataforma}… durante 1.400 ms y vuelve, sin abrir nada fuera de la app. | pulsar_ver_en_plataforma, no_abre_url (unit) |
| 8 | Alternativas. Entonces se muestran hasta 5 alternativas (posiciones 2–6). Cuando el usuario toca una, entonces pasa a ser el hero (sin badge «Top match» si no es la primera) y el hero anterior vuelve al carrusel. | elegir_alternativa (integration), menos_de_6_resultados (unit), no_ajusta_gustos (unit) |
| 9 | Botones finales. Cambiar mood llama a redoMood y Empezar de nuevo a restart. | botones_finales (integration) |
| 10 | Accesibilidad. Hero, alternativas y botones tienen accessibilityRole="button" donde aplica y labels con título y % de match (p. ej. "Brooklyn 99, 75% match"); áreas táctiles ≥ 44 × 44. | Assertions inside ResultStep.test.tsx: role and label queries on hero, alternatives and both buttons. The ≥ 44 × 44 size is checked by token value, not by layout (see Risks). |
| 11 | Sin red ni literales. Ningún fichero llama a fetch ni importa Supabase; sin colores ni tamaños literales fuera de src/theme/ (los colores de póster y plataforma salen de los mocks). | no_hay_peticiones_de_red, sin_literales_fuera_de_theme (unit; the latter is covered by the existing noHardcodedValues scan once the new files exist) |

## Risks
- Rule: AGENTS.md "Code rules" 4 (sensitive business rules server-side) against an in-app `rankSuggestions` replica of the Algoritmo. The task calls it temporary and says the endpoint replaces it later; nothing written authorises client-side scoring. decisions/0001-deterministic-recommender.md:22-23 says mood data "never leaves our backend"; scoring in the client does not send it out, but the spirit is server-side. Algorithm owner: Rafa.
- Rule: AGENTS.md Workflow "Seeders are part of the deliverable". This task is mock-only and has no seed. Owner must accept the mock-only scope.
- Rule: decisions/0008 and decisions/0005 require a human-approved spec before code for Effort L. This spec is `draft`.
- Rule: decisions/0003 line 28, only `GlassSurface` imports glass modules; `HeroCard` must use it and import no glass module itself.
- Rule: AGENTS.md code rule 7 and no new dependency without approval. Haptics are out of scope. No new dependency is planned.
- Assumption: the ghost "Cambiar mood" button is a local `Pressable` style inside `ResultStep.tsx` using theme tokens, not a new shared component or a `PrimaryButton` variant, because `PrimaryButton` has only `label`/`onPress` (`src/components/PrimaryButton.tsx:7-14`). Toni may ask to promote it to `src/components/`.
- Assumption: `ResultStep` receives the already ranked `Suggestion[]` plus `mood`, `intent`, `redoMood` and `restart` as props; `SuggestStage` computes the ranking (memoised on the flow state) with `suggestDefaults` and `Math.random` for explore. This is the "contrato pensado para sustituirse" hint, so the later endpoint swaps only the caller. Rafa/Toni may change it.
- Assumption: the "Empezar de nuevo" prop is the `restart` that `SuggestScreen.tsx:37` already wraps with `resetAmbient()`; `ResultStep` does not call `resetAmbient` itself.
- Assumption: texts (Top match, ¿No te convence?, Toca otra opción, Ver en, Abriendo, Disponibilidad por JustWatch, Cambiar mood, Empezar de nuevo, the why sentence and the three intent phrases) are constants in one `suggestResultCopy.ts` file while the app has no i18n. Any `moodWord` source is the existing mood label logic; the worker reuses it if present (Check below).
- Assumption: tests with the 44 × 44 touch area verify the token values used for `minHeight`/`minWidth`, since Jest does not lay out. Toni may add a manual check.
- Check: whether `src/theme/tokens.test.ts` pins the exact token set. If it does, update it in the same change and report it.
- Check: whether a Sora font token exists (title "Sora 800 21 px"). If none exists, report it and use the font family already used by other titles in `src/features/suggest/`; do not add a font dependency.
- Check: real names in the code for `Intent`, `Format`, `TimeLimit`, `PlatformId` and `Genre` (the contract uses these; scouts confirmed `GenreName`, `PlatformKey`, `CatalogItem`). Use the existing type; if one does not exist, derive it from the mock/flow types and report it.
- Check: where the mood word (`moodWord`) comes from for the "Estás **{moodWord}**" sentence ("bajón" in the test case). Reuse the existing mood-grid label if there is one; do not invent a new word table.
- Check: the title values quoted in the test cases (names, years, `durationLabel` "22 min/cap", platform lists) match `src/lib/mocks/catalog.ts`; if a number from the task cannot be reproduced with the formula and the mocks, stop and report instead of adjusting the formula.
- Open: Rafa to approve, or reject, a temporary client-side ranking replica in the app (AGENTS.md code rule 4 / decisions/0001).
- Open: Rafa/Génesis to confirm whether a mock-only task is exempt from the "seeded data" rule of AGENTS.md Workflow.
- Open: Toni to decide the type name. The task contract says `CatalogTitle` but the code exports `CatalogItem` (`src/lib/mocks/catalog.ts:6`): use `CatalogItem` as is, or rename the export. The worker does not rename without an answer.
- Open: Toni to confirm who validates the frontend ("Antoni Carol" in the task text) and that Decisiones 002 (referenced by the task) adds no rules beyond those cited here; the spec writer could not read it.
