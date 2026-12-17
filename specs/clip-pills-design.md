# Spec — Discover card: CLIP and duration pills to the design

- Task: https://app.notion.com/p/439bd3bd193b8146b896d0aeba9744fb
- Branch: `feat/clip-pills-design`
- Estimate: 3 SP (files 3–5: +2, layers UI and mock data: +1, schema/dependency: 0, rule break: 0, open unknown: +1 = 4 → 3 SP)
- Status: approved
- Approved-by: auto (switch set by antonicarol, 2026-12-17 16:15), 2026-12-17, auto-approve
- Validation owner: Toni (Frontend Owner)

## Context
The two top pills of the Discover card must look like the design prototype (`feelo-app.html`: CSS `.clip-top`, `.live`, `.dur`; markup `<span class="live"><i></i>CLIP</span><span class="dur">▶ ${item.clip}</span>`). Design capture: "● CLIP" top left and "▶ 1:58" top right, dark pills with a border.

What is true today:
- `src/features/discover/ClipCard.tsx:78-103`: the CLIP badge is a solid `colors.violeta` fill with `colors.noche` text and `theme.typography.label`, top-left at `spacing.md`. The duration pill uses `colors.scrim` as background, `radius.sm`, bottom-right above the progress bar, with no border. The clip-area wrapper (line 16) has no top row yet. `ClipCard.tsx:7,13-26` hold the imports and wrapper.
- `ClipCard.tsx:105-115`: the progress track has no `testID`.
- `src/features/discover/discoverMock.ts:23,35,44,53,65`: the five `durationLabel` values carry `'▶ '` (for example `'▶ 1:42'`).
- `src/theme/tokens.ts`: colors (2-68), typography (91-120), layout (122-233). `src/theme/unistyles.ts:23-41` spreads the groups into the theme, so new keys in existing groups need no wiring.
- Callers of `ClipCard`: `SwipeableClipCard.tsx`, `DiscoverScreen.tsx`, `SwipeDeck.tsx`. `discoverSources.test.ts:36` lists `SwipeableClipCard.tsx`.
- Existing tests: `ClipCard.test.tsx`, `DiscoverScreen.test.tsx`, `SwipeDeck.test.tsx`, `useDiscoverDeck.test.ts`, `discoverSources.test.ts`, `tokens.test.ts` (asserts exact token values per group). Per the scouts, none contains `'1:42'`, `'1:15'`, `'▶'`, `'CLIP'` or `durationLabel` literals.
- `discoverSources.test.ts:52-61` (`sin_literales_fuera_de_theme`) scans all non-test files in `src/features/discover`, `ClipCard.tsx` included: any hex, rgba or `duration: 1` literal fails.
- Glass rule (`app/AGENTS.md:44`): glass only through `GlassSurface`. The pills are plain translucent Views, no blur.

## Scope
**In:**
- Style and position of the two pills in `ClipCard.tsx` (top row, CLIP left, duration right).
- Remove the `▶` from the five duration labels in `discoverMock.ts` (only data change allowed). `ClipCard` paints `"▶ " + durationLabel`.
- The tokens of decision 3 in `src/theme/tokens.ts`, and the `clip-progress` testID.
- Update the Discover tests that depend on the duration text or the old badge (decision 2).

**Out:**
- The blink animation of the dot.
- The rest of the card: progress bar (only the testID is added), type/genre/platform chips, title, description. In the design they overlay the clip; that is another task.
- Changing other mock data, texts in `discoverCopy.ts`, or swipe behaviour.
- `src/lib/mocks/catalog.ts` (has `clipDuration` without `▶`).
- Amending `specs/discover-static-card.md` (see Risks).

## Task data (copied literally)

Task text, in Spanish as written:

> Ajustar las dos píldoras de arriba de la tarjeta de Descubrir para que se vean como en el diseño: CLIP con un punto lavanda, arriba a la izquierda, y la duración con un ▶ delante, arriba a la derecha. Las dos con el mismo estilo oscuro translúcido con borde fino.

### Valores (del prototipo)
| Elemento | Valor |
|---|---|
| Fila superior | Posición absoluta a 14 px de arriba, izquierda y derecha; CLIP a la izquierda y la duración a la derecha, centradas en vertical |
| Píldora (las dos) | Radio pill, fondo rgba(0,0,0,.45), borde 1 px rgba(255,255,255,.15) |
| CLIP | Texto 11,5 px peso 700, padding 6 × 11, gap 6 entre el punto y el texto. Punto de 7 × 7, círculo, color lavanda (colors.lavanda). Sin la animación de parpadeo |
| Duración | Texto 11,5 px peso 600, padding 6 × 10. El texto es "▶ " seguido de la etiqueta de tiempo (▶ 1:58) |

### Decisiones ya tomadas (no son preguntas abiertas)
1. El ▶ lo pone ClipCard, no el dato. durationLabel pasa a ser solo el tiempo ('1:42'). Se quita el ▶ de las 5 etiquetas de discoverMock.ts: es el único cambio de datos permitido. ClipCard pinta "▶ " + durationLabel, sin ninguna lógica para quitar un ▶ previo.
2. Tests que dependan del texto de la duración (SwipeDeck.test.tsx, DiscoverScreen.test.tsx, ClipCard.test.tsx o cualquier otro): se actualizan a ▶ 1:42 / ▶ 1:15 según el mock. Entran en el alcance, no son una duda.
3. Nombres de tokens (en src/theme/tokens.ts): colors.clipPillFill (rgba(0,0,0,.45)), colors.clipPillBorder (rgba(255,255,255,.15)), typography.clipBadge (11,5 / 700), typography.clipDuration (11,5 / 600) y layout.clipPill con inset: 14, dot: 7, paddingY: 6, badgePaddingX: 11 y durationPaddingX: 10. No se reutilizan scrim ni surfaceBorder.
4. testID: clip-badge (la insignia), clip-badge-dot (el punto), clip-duration (la duración) y clip-progress (el track de la barra de progreso, que hoy no tiene).
5. El tamaño del texto usa los tokens tipográficos de arriba, no typography.label.

### Test cases (Casos de prueba)
Happy path:
- insignia_clip_con_punto — render de ClipCard → existe clip-badge-dot dentro de clip-badge y el texto CLIP (unit, criterio 1)
- duracion_con_play — durationLabel = '1:42' → clip-duration muestra ▶ 1:42 (unit, criterio 2)
- duracion_arriba_a_la_derecha — estilo de clip-duration → tiene top y right definidos y no tiene bottom (unit, criterio 2)
- pildoras_comparten_estilo — fondo y borde de clip-badge y clip-duration → iguales a colors.clipPillFill y colors.clipPillBorder (unit, criterio 1 y 2)

Edge cases:
- duracion_larga — durationLabel = '1:58:30' → ▶ 1:58:30 en una sola línea (unit, criterio 2)
- pildoras_a_14px — estilos de la fila superior → top, left y right iguales a layout.clipPill.inset (14) (unit, criterio 3)

Errores y flujos que deben fallar:
- sin_literales_en_clipcard — análisis estático de ClipCard.tsx → ningún color ni tamaño literal (unit, criterio 4)
- resto_de_la_tarjeta_intacto — render → título, chips, descripción y clip-progress siguen presentes (unit, criterio 5)
- mock_sin_play_en_la_etiqueta — todas las durationLabel del mock → ninguna contiene ▶ (unit, criterio 2)

### Implementation hints (copied)
- Fila superior: un View absoluto con flexDirection: 'row', justifyContent: 'space-between' y alignItems: 'center' con las dos píldoras dentro.
- Evitar: backdrop-filter o blur propio (el glass va solo por GlassSurface); la animación de parpadeo.
- Restricciones: TypeScript estricto, sin any, alias @/, tests co-locados.
- Pasos manuales: abrir Descubrir y comparar las píldoras de arriba con feelo-app.html y con la captura del diseño.

## Planned changes
```
src/theme/tokens.ts                              # add colors.clipPillFill, colors.clipPillBorder; typography.clipBadge, typography.clipDuration; layout.clipPill {inset, dot, paddingY, badgePaddingX, durationPaddingX}. Values per Task data
src/features/discover/ClipCard.tsx               # top row (absolute, inset 14 top/left/right, row, space-between, center); CLIP badge with dot; duration pill top-right painting "▶ " + durationLabel; remove old badge and bottom-right duration; testIDs clip-badge, clip-badge-dot, clip-duration, clip-progress (on the existing progress track); no new literals
src/features/discover/discoverMock.ts            # remove '▶ ' from the 5 durationLabel values (lines 23,35,44,53,65); nothing else
src/features/discover/ClipCard.test.tsx          # new cases: insignia_clip_con_punto, duracion_con_play, duracion_arriba_a_la_derecha, pildoras_comparten_estilo, duracion_larga, pildoras_a_14px, resto_de_la_tarjeta_intacto
src/features/discover/discoverMock.test.ts       # new: mock_sin_play_en_la_etiqueta
src/features/discover/discoverSources.test.ts    # add sin_literales_en_clipcard case for ClipCard.tsx (beside sin_literales_fuera_de_theme)
src/theme/tokens.test.ts                         # assert the new tokens' exact values
DiscoverScreen.test.tsx, SwipeDeck.test.tsx      # only if a duration-text or old-badge assertion is found; update to ▶ 1:42 / ▶ 1:15 (decision 2)
```
Nothing generated; no `api:sync`, no `gen types`. Only the discover-test files above are touched if the check finds an assertion that depends on the duration text.

## Acceptance criteria

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Insignia CLIP. Dada una tarjeta, entonces la insignia (clip-badge) muestra un punto lavanda de 7 × 7 (clip-badge-dot) antes del texto CLIP, con colors.clipPillFill de fondo y borde de 1 px colors.clipPillBorder, arriba a la izquierda del área del clip. | `insignia_clip_con_punto`, `pildoras_comparten_estilo` in `ClipCard.test.tsx` |
| 2 | Duración. Dada una tarjeta del mock con durationLabel = '1:42', entonces clip-duration muestra ▶ 1:42, con el mismo fondo y borde que la insignia, arriba a la derecha del área del clip (no abajo). | `duracion_con_play`, `duracion_arriba_a_la_derecha`, `duracion_larga`, `pildoras_comparten_estilo` in `ClipCard.test.tsx`; `mock_sin_play_en_la_etiqueta` in `discoverMock.test.ts` |
| 3 | Posición. Las dos píldoras están a layout.clipPill.inset (14) del borde superior y de sus laterales, centradas en vertical entre sí. | `pildoras_a_14px` in `ClipCard.test.tsx` |
| 4 | Sin literales. Colores y tamaños salen de src/theme/: ningún literal nuevo en ClipCard.tsx. | `sin_literales_en_clipcard` in `discoverSources.test.ts` |
| 5 | Sin regresiones. Título, chips, descripción y barra de progreso siguen igual (la barra con su nuevo testID) y los tests de Descubrir siguen pasando. | `resto_de_la_tarjeta_intacto` in `ClipCard.test.tsx`; full Discover suite green |

## Risks
- Assumption: new tests go co-located (AGENTS.md rule 2). The mock test is a new `discoverMock.test.ts` and the static-literal case joins the existing `discoverSources.test.ts`, which already scans `ClipCard.tsx`. Any of these may be moved by Toni.
- Assumption: typography token shape (`fontSize: 11.5`, `fontWeight: '700'` / `'600'`) follows the existing typography group in `src/theme/tokens.ts:91-120`; the worker mirrors its keys. Toni may change it.
- Assumption: "centradas en vertical entre sí" is met by `alignItems: 'center'` on the top row; the test checks the row style.
- Assumption: the pill radius uses the existing "pill" radius token in `tokens.ts` (the task says "Radio pill"); Check: the worker confirms the token name and reports it. If none exists, add nothing: stop and report.
- Check: `SwipeOverlay.tsx:27-45` places the "up" swipe pill with an anchor and offset from `overlay.up`. The worker verifies the new top pills do not collide with it (read the file and, if possible, the dev build) and reports; no change to swipe behaviour is in scope.
- Check: whether `src/theme/webRootCss.ts` mirrors tokens. If it does, report it; do not edit it unless the spec is amended.
- Check: grep the Discover tests (`DiscoverScreen.test.tsx`, `SwipeDeck.test.tsx`, `useDiscoverDeck.test.ts`) for assertions that depend on duration text or the old badge. The scouts found none; if one exists, update it (decision 2).
- `specs/discover-static-card.md:63,77` (approved) describes the old badge (solid violet, top-left) and `▶ 1:42` at bottom-right. This task reverses that and the spec goes stale. A human decides whether to amend it; this spec does not edit it.
- Overlap with approved specs: `specs/discover-cards-opaque.md` edits `ClipCard.tsx:69` and `ClipCard.test.tsx` (different lines); `specs/suggest-intent-format-steps.md` edits `src/theme/tokens.ts`. Expect a rebase. In `tokens.test.ts`, only exact `toEqual` blocks of touched groups can break; the new keys are not asserted yet.
- `discoverSources.test.ts:52-61`: any hex, rgba or numeric literal in `ClipCard.tsx` fails the existing scan (AGENTS.md rule on tokens; `app/AGENTS.md:44` for the glass rule). Colors and sizes must come from the new tokens.
- Not covered by a test: visual comparison with `feelo-app.html` and the design capture (manual step in the task).
