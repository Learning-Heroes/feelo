# Spec — Suggest step 1: mood grid (valence × arousal) with draggable face bubble and state pill

- Task: [[App] — Implementar el grid de mood (ánimo × energía) con burbuja-cara arrastrable y píldora de estado en el paso 1 de Sugerir](https://app.notion.com/p/287bd3bd193b83e990870172a3a51900)
- Branch: `feat/suggest-mood-grid`
- Estimate: 8 SP (raw sum 7: files 6+ (MoodGrid, MoodFace, mood.ts, SuggestStage, tokens.ts, GlassSurface variant, noHardcodedValues.test.ts + co-located tests) → 3 · layers beyond UI: hook/logic (pure `lib/mood.ts`, reading `useSuggestFlow` state) → +1 · schema/migration/RLS/new dependency → 0 · could break a rule (no literals outside `src/theme/`, glass only via `GlassSurface`, `MoodFace` not in `SCANNED`) → +1 · open unknowns (9-Pressable overlay + grid Pan vs each other and vs the tab bar Pan on device; `motion.morph` token missing) → +2)
- Status: approved
- Approved-by: antonicarol, 2026-12-16, /approve-spec
- Validation owner: Toni (Frontend Owner)

## Context
Step 0 of the Suggest flow is an empty slot today. This task fills it with the 2D mood grid: the capture of `v` (valence) and `a` (arousal) on which the whole suggestion depends. On confirm it calls the flow's `confirmMood({ v, a })` and the flow moves to the next step.

Facts (from the scout reports):
- The dependency "[App] — Crear el flujo de Sugerir con 4 pasos…" is merged on this branch (commit `77bc784`, merge `c597688`, PR #9). Notion still shows it as not done / this task as `Blocked`: Notion is stale, not a blocker.
- `src/features/suggest/SuggestStage.tsx:20-28` renders `SuggestStepScreen` without `children`; the step 0 body is never filled. `src/features/suggest/SuggestStepScreen.tsx:60` already renders `{children}`.
- `src/features/suggest/SuggestScreen.tsx:29` passes `flow` to the stage. `src/features/suggest/useSuggestFlow.ts:24-31,66-82` provides `confirmMood`, `redoMood`, `restart`. `confirmMood` only applies on step 0 (`useSuggestFlow.ts:51`) and sets `mood`. `redoMood` (`useSuggestFlow.ts:58-61`) moves step 4 → 0 and keeps `state.mood`; `restart` returns `INITIAL_STATE` (mood at the centre). So the grid's starting position must come from `flow.state.mood` (criterion 11).
- `src/components/PrimaryButton.tsx:14-45` (props `label`, `onPress`) is the button to reuse.
- `src/components/GlassSurface.tsx:13` is the glass primitive; it only accepts `variant: 'bar'` (`GlassSurface.tsx:8`). The panel needs a new variant with its theme entry. Only `GlassSurface.tsx` may import `expo-glass-effect` / `expo-blur` (`decisions/0003-animation-gestures-and-glass-dependencies.md:27-28`, test-enforced).
- Gesture pattern to follow: `src/components/GlassTabBar.tsx:74-91` (`usePanGesture`, `minDistance: 0`, `runOnJS`), `:101` (`useCompetingGestures` with a tap), `GestureDetector` at `:150`.
- `react-native-svg` is already used in `DiscoverIcon.tsx:1`, `ProfileIcon.tsx:1`, `SuggestIcon.tsx:1`. Dependencies already present (`package.json:24,28,39,42,45,48`): expo-blur, expo-glass-effect, react-native-gesture-handler 3.3, react-native-reanimated 4.7.1, react-native-svg 15.16.0, react-native-worklets 0.13.0. `expo-haptics`, `chroma-js`, `tinycolor` are not present.
- `src/theme/tokens.ts:2-145` holds the tokens. `colors.violeta` `#8B7CF6` exists (`tokens.ts:4`); `fonts.extrabold` (Sora 800) exists (`tokens.ts:50`); `motion` (`tokens.ts:85-104`) has `spring`, `ease`, `duration`, `step`, `tap`; there is no `motion.morph`.
- `src/components/noHardcodedValues.test.ts:6-22` scans the files listed in `SCANNED` plus non-test files of `src/features/suggest/` through the `SUGGEST_DIR` filter (`:44`). `src/components/MoodFace.tsx` is not covered unless added to `SCANNED`. `src/lib/` is not scanned. It uses `src/testing/readSourceFiles` (`:1`).
- Jest: gesture handler `jestSetup` at `jest.setup.tsx:2` (gives `fireGestureHandler`); Reanimated mocked via `jest/reanimatedMock.tsx` (`jest.setup.tsx:26`, mapped in `package.json:78`); glass, blur and gradient mocked at `jest.setup.tsx:29-43`; no `react-native-svg` mock (existing SVG icons render unmocked).
- Existing tests to extend: `src/features/suggest/SuggestStage.test.tsx`, `SuggestScreen.test.tsx:12-36`, `SuggestScreen.integration.test.tsx`, `useSuggestFlow.test.ts`; `src/components/noHardcodedValues.test.ts`.
- Prototype (behaviour source): `context/design/feelo-app.html` — CSS `#moodGrid`, `.axis`, `.gridlines`, `#bubble`, `#moodLabel`; functions `renderBubble`, `setBubble`, `moodWord`, `faceSVG` (line numbers not reported by the scouts).

## Scope
**In** (copied from the task's "Incluye"):
- `MoodGrid` in `src/features/suggest/` with panel, quadrant lines, axes, bubble, pill and gesture.
- `MoodFace` in `src/components/` (props `v`, `a`, `k`, `color`, `size`), generic: Profile's avatar reuses it.
- Pure functions `moodHSL`, `moodColor(v, a)` (with intensity `k`) and `moodWord` in `src/lib/mood.ts`: ambient light and the result reuse them.
- 9 accessible focusable zones (Brand book §12).
- Button `Este es mi mood` that calls `confirmMood({ v, a })`.
- Reduce Motion, tokens in `src/theme/` and tests.
- Wiring `MoodGrid` into the step 0 slot of `SuggestStage` (`SuggestStage.tsx:20-28`), and a panel variant in `GlassSurface` (`GlassSurface.tsx:8`) — both needed by the above (code scout).
- From the human decisions at checkpoint 1 (below, Task data → "Human decisions"): new token `motion.morph` in `src/theme/tokens.ts` (D1) with `src/theme/tokens.test.ts` updated; a pill variant in `GlassSurface` (D4); face geometry tokenised in `src/theme/` (D5); two extra tests, `restart_vuelve_al_centro` and `color_inicial_es_violeta` (D6).
- From the human decision at the checkpoint after worker round 1 (D7): rewrite the existing test `ruta_sugerir_solo_devuelve_la_pantalla` in `src/features/suggest/SuggestScreen.test.tsx` so it no longer compares function props by reference.
- From the human decisions at the checkpoint after worker round 1, second pass (D7 extended, D8, D9): `ruta_sugerir_solo_devuelve_la_pantalla` also normalises `handlerTags`; `reduce_motion_usa_fundido` in `src/features/suggest/SuggestStage.test.tsx` limits its 200 ms assertion to the step-screen transition animations; the worker's open choices are confirmed; the existing Suggest tests render with `{ wrapper: GestureHandlerRootView }` and `jest/reanimatedMock.tsx` gains the additions listed in D9.

**Out** (copied from the task's "No incluye"):
- Ambient app light by mood: its own task.
- Haptics when releasing the bubble (Brand book §9): needs `expo-haptics` approval; separate task.
- Steps 2, 3, 4 and result.
- Saving the mood to the backend or to shared state (beyond the existing `confirmMood`).
- i18n, network and E2E.
- Also out (from the task's hints): colour libraries (`chroma-js`, `tinycolor`), `expo-haptics`, Skia, React Native `Animated`, any new dependency. No change to `useSuggestFlow`'s contract (code scout: it already supports criteria 10 and 11).

## Task data (copied literally)

Note on numbers: the task is in Spanish and writes decimals with a comma in prose (`0,9`, `−0,66`, `2,4`, `11,5 px`). They mean `0.9`, `-0.66`, `2.4`, `11.5`. Values in backticks with a dot (`0.3`, `-0.2`) are already code. The minus sign `−` in the task is the mathematical minus; in code it is `-`.

### Callout
Rellenar el paso 1 de Sugerir con el grid 2D de mood: un panel glass con ejes de ánimo y energía donde el usuario arrastra una burbuja. La burbuja toma el color del espectro de mood y se convierte en una cara según su posición, y una píldora muestra el estado en palabras. El botón «Este es mi mood» guarda los dos valores y pasa al paso 2. Es la captura del mood de la que depende toda la sugerencia.

### Contexto (task text)
- Cómo funciona hoy: tras [App] — Crear el flujo de Sugerir con 4 pasos, pantalla de resultado, barra de progreso y transiciones entre pasos, el paso 0 de `SuggestScreen` muestra sus textos y un hueco vacío. `useSuggestFlow` expone `confirmMood({ v, a })`.
- Fuente de verdad del comportamiento: Prototipo → `feelo-app.html` (repo: `context/design/feelo-app.html`): CSS `#moodGrid`, `.axis`, `.gridlines`, `#bubble`, `#moodLabel`; funciones `renderBubble`, `setBubble`, `moodWord` y `faceSVG`.
- Fuente de verdad de marca: Brand book v0.2: espectro de mood §4.2 (interpolación bilineal en HSL con hue por el camino más corto, función `hlerp`: se usa esta versión, no el `lerp` simple del HTML), set de caras §6, motion §9 (`motion.morph`), Grid de mood §10 y accesibilidad §12 («el grid acepta 9 zonas con foco»; «todo mood lleva cara + palabra»).
- Stack y reglas: Stack tecnológico, Estándares de código y Decisiones 001 y 002 (Reanimated 4, Gesture Handler y `react-native-svg` aprobados; glass solo vía `GlassSurface`).
- Valida: frontend → Antoni Carol. Implementa un agente.

### Posición → valores
| Elemento | Valor |
| --- | --- |
| Margen interior útil (`pad`) | 44 en los 4 lados. La burbuja no sale de ese rectángulo (`clamp`) |
| Valencia `v` | `((x − pad) / (ancho − 2·pad)) × 2 − 1`, redondeada a 2 decimales. −1 a la izquierda (Bajón), +1 a la derecha (Bien) |
| Energía `a` | `(1 − (y − pad) / (alto − 2·pad)) × 2 − 1`, redondeada a 2 decimales. +1 arriba (Con energía), −1 abajo (Tranquilo) |
| Inicio | Burbuja en el centro: `v = 0`, `a = 0` |
| Interacción | Tocar o arrastrar en cualquier punto del grid mueve la burbuja a ese punto y la sigue mientras dura el gesto |

### Palabra de estado (`moodWord(v, a)`, en este orden)
| Condición | Palabra |
| --- | --- |
| `v > 0.3` y `a > 0.3` | `Eufórico` |
| `v > 0.3` y `a < −0.3` | `En paz` |
| `v < −0.3` y `a > 0.3` | `Estresado` |
| `v < −0.3` y `a < −0.3` | `De bajón` |
| `v > 0.3` | `Contento` |
| `v < −0.3` | `Algo bajo` |
| `a > 0.3` | `Con energía` |
| `a < −0.3` | `Sin energía` |
| resto | `Neutro` |

### Color y cara de la burbuja
- Color del mood: `moodHSL(v, a)` del Brand book §4.2 con anclas HSL Euforia `[28,100,68]`, En paz `[168,58,68]`, Tensión `[347,76,55]`, Bajón `[228,37,42]`.
- Intensidad `k = clamp(√(v² + a²) / 0.45, 0, 1)`. Color mostrado = interpolación de Neutro (Violeta, HSL `[250,85,73]`) a `moodHSL(v, a)` por `k`. En el centro la burbuja es la «o» violeta sin rasgos; a partir del 45% del recorrido la cara está completa.
- Cara (`viewBox 0 0 40 40`, rasgos en Noche `#0A0A10` con opacidad `k`): esfera `r=18` con degradado radial (blanco .95 → color → color .8, centro 35% / 30%) y borde `rgba(255,255,255,.4)`. Boca: `M14 (26 − 2,8v) Q20 (26 + 7v) 26 (26 − 2,8v)`, trazo 2,4 redondeado. Ojos: círculos en x 14 y 26, `y = 16 + max(0, −a) × 2`, `r = 1,6 + max(0, a) × 1,6`. Si `v < −0.3` y `a > 0.3`, cejas de tensión `M10.5 12l6 2` y `M29.5 12l-6 2` (trazo 2,2). Si `v > 0.3` y `a < −0.3`, ojos cerrados `M11 16q3 2 6 0` y `M23 16q3 2 6 0` (trazo 2,4) en lugar de los círculos. Es la función `faceSVG` del HTML.

(In the mouth path, `2,8v` means `2.8·v`, `7v` means `7·v`; in the eyes, `1,6` means `1.6`; strokes `2,4` / `2,2` mean `2.4` / `2.2`.)

(Neutro: the task text above says "Violeta, HSL `[250,85,73]`". By human decision D3 (below) the code uses `colors.violeta` instead. The task line is kept literal here; D3 wins.)

### Valores visuales (MVP)
| Elemento | Valor |
| --- | --- |
| Panel | `GlassSurface` que ocupa el espacio entre el subtítulo y el botón |
| Líneas de cuadrante | Vertical y horizontal por el centro, 1 px, `rgba(255,255,255,.08)`, del 8% al 92% del lado, opacidad del conjunto .5 |
| Ejes | Sora 600 11,5 px `color.texto.3`, a 12 del borde: arriba `Con energía`, abajo `Tranquilo`, izquierda `Bajón` (vertical, girado 180°), derecha `Bien` (vertical) |
| Burbuja | 76 × 76 centrada en el punto. Sombras `0 10px 24px rgba(0,0,0,.45)` y glow `0 0 22px` del color mostrado al 55% |
| Píldora de estado | Centrada, a 34 del borde inferior del panel. Sora 800 17 px, tracking −1%, padding 12 × 22, radio 99, fondo `rgba(10,10,16,.6)` con blur 14, borde `rgba(139,124,246,.4)`, glow `0 0 26px rgba(139,124,246,.22)`, highlight interno `rgba(255,255,255,.2)`. Texto = `moodWord(v, a)` |
| Bump de la píldora | Cuando cambia la palabra: escala 1.1 con `motion.spring` durante 260 ms y vuelve a 1 |
| Botón | `PrimaryButton` con `Este es mi mood`, margen superior 12 |

### User-visible texts (all from the tables above)
- Axes: `Con energía` (top), `Tranquilo` (bottom), `Bajón` (left, vertical, rotated 180°), `Bien` (right, vertical).
- Pill words: `Eufórico`, `En paz`, `Estresado`, `De bajón`, `Contento`, `Algo bajo`, `Con energía`, `Sin energía`, `Neutro`.
- Button: `Este es mi mood`.
- Each accessible zone: `accessibilityRole="button"`, `accessibilityLabel` = its word.

### Accessible zones (criterion 12, derived only by applying the task's `moodWord` table to the task's zone centres)
| `a` \ `v` | `-0.66` | `0` | `0.66` |
|---|---|---|---|
| `0.66` | `Estresado` | `Con energía` | `Eufórico` |
| `0` | `Algo bajo` | `Neutro` | `Contento` |
| `-0.66` | `De bajón` | `Sin energía` | `En paz` |

### Casos de prueba (copied literally)
Happy path:
- `arranca_neutro_en_el_centro` — render del paso 1 → píldora `Neutro` y burbuja en el centro (unit, criterio 1)
- `toque_calcula_v_y_a` — grid de 300 × 300, toque en (216, 84) → `v = 0.62`, `a = 0.62`, píldora `Eufórico` (unit, criterios 2 y 5)
- `arrastre_actualiza_en_continuo` — `fireGestureHandler` de (150, 150) a (60, 240) sin `END` → burbuja en (60, 240) y píldora `De bajón` (unit, criterio 3)
- `mood_word_tabla_completa` — `moodWord` con un punto de cada fila → la palabra de la tabla (unit, criterio 5)
- `mood_hsl_en_las_esquinas` — `moodHSL(1,1)`, `(−1,1)`, `(1,−1)`, `(−1,−1)` → las 4 anclas (unit, criterio 7)
- `confirmar_llama_a_confirm_mood` — burbuja en (0,4, −0,2) + pulsar `Este es mi mood` → `confirmMood({ v: 0.4, a: -0.2 })` (integración, criterio 10)
- `zona_accesible_coloca_la_burbuja` — activar la zona `En paz` → `v = 0.66`, `a = -0.66` y píldora `En paz` (unit, criterio 12)

Edge cases:
- `toque_fuera_queda_en_el_borde` — grid de 300 × 300, toque en (−20, 400) → `v = -1`, `a = -1` (unit, criterio 4)
- `hue_por_el_camino_corto` — `moodHSL(0, 1)` → hue ≈ 7,5 (tolerancia 0,5), nunca entre 90 y 270 (unit, criterio 8)
- `k_cero_sin_rasgos` — `MoodFace` con `k = 0` → rasgos con opacidad 0 (unit, criterio 9)
- `cejas_en_estresado` — `MoodFace` con (−0,6, 0,6) → existen los dos trazos de cejas (unit, criterio 9)
- `ojos_cerrados_en_paz` — `MoodFace` con (0,6, −0,6) → arcos en lugar de círculos (unit, criterio 9)
- `bump_solo_si_cambia_la_palabra` — dos toques dentro de `Eufórico` → un único bump (unit, criterio 6)
- `redo_mood_restaura_la_posicion` — mood guardado (0,4, −0,2) + `redoMood` → burbuja en la posición de (0,4, −0,2) (integración, criterio 11)
- `reduce_motion_sin_bump` — mock `useReducedMotion = true` + cambio de palabra → escala de la píldora siempre 1 (unit, criterio 13)
- `nueve_zonas_accesibles` — render → 9 elementos con rol `button` y las 9 palabras (unit, criterio 12)

Errores y flujos que deben fallar:
- `gesto_cancelado_mantiene_la_ultima_posicion` — arrastre a (60, 240) y estado `CANCELLED` → burbuja en (60, 240), sin `confirmMood` (unit, criterio 3)
- `sin_confirmar_no_avanza` — mover la burbuja sin pulsar el botón → el flujo sigue en el paso 1 y `confirmMood` no se llama (unit, criterio 10)
- `no_hay_peticiones_de_red` — render y 5 toques con `fetch` mockeado → `fetch` no se llama (unit, criterio 14)
- `sin_literales_fuera_de_theme` — análisis estático de `MoodGrid` y `MoodFace` → ningún literal de color ni tamaño (unit, criterio 14)

Checked arithmetic (risk scout): 300 × 300, `pad` 44, touch (216, 84) → `v = (172/212)·2 − 1 = 0.62`, `a = (1 − 40/212)·2 − 1 = 0.62` → `Eufórico`. Drag to (60, 240) → `v = a ≈ -0.85` → `De bajón`. Touch (−20, 400) clamped → `v = -1`, `a = -1`. `moodHSL(0, 1)`: top anchors 347 → 28 by the short path (+41 through 0), midpoint `347 + 20.5 = 7.5`; a plain lerp gives 187.5.

### Hints de implementación (copied from the task)
- Dónde encaja: `src/features/suggest/MoodGrid.tsx` en el hueco del paso 0; `src/components/MoodFace.tsx`; `src/lib/mood.ts` con funciones puras y tipadas.
- Gesto: un único `Gesture.Pan().minDistance(0)` (mismo patrón que la tab bar): `onBegin` y `onUpdate` colocan la burbuja. Posición en `useSharedValue`; `v`, `a` y la palabra se pasan a JS con `runOnJS` solo cuando cambian, para no re-renderizar en cada frame.
- Cara: `react-native-svg` con `RadialGradient`. Si la cara se anima en el hilo de UI, `useAnimatedProps`.
- Zonas accesibles: 9 `Pressable` transparentes en una rejilla 3 × 3 sobre el grid, que no interceptan el gesto de arrastre (o `accessibilityElementsHidden` en la capa gestual, según convenga).
- Evitar: librerías de color (`chroma-js`, `tinycolor`), `expo-haptics`, Skia, Animated de React Native. Sin dependencias nuevas.
- Restricciones: TypeScript estricto, sin `any`, alias `@/`, tests co-locados, valores en `src/theme/`, glass solo vía `GlassSurface`.

### Cómo revisar y reproducir (copied from the task)
- Comandos: `pnpm install` · `pnpm ios` · `pnpm test` · lint y tipos.
- Datos de prueba: ninguno. No hace falta Supabase.
- Pasos manuales: 1) Abrir Sugerir: burbuja violeta en el centro y `Neutro`. 2) Arrastrar a cada esquina: la burbuja toma el color del cuadrante, le nace la cara y la píldora cambia con bump. 3) Arrastrar fuera del panel: la burbuja se queda en el borde. 4) Pulsar `Este es mi mood`: pasa al paso 2. 5) Con VoiceOver: se recorren 9 zonas con su palabra y al activarlas la burbuja salta. 6) Comparar al lado de `feelo-app.html`: colores, cara, ejes y píldora.
- Zonas de riesgo: conflicto entre el Pan del grid y el de la tab bar; re-renders por frame al arrastrar; que la capa accesible bloquee el gesto; diferencias de color entre el `lerp` del HTML y el `hlerp` del Brand book (gana el Brand book).

### Human decisions (Toni, Frontend Owner and validator, 2026-12-15, checkpoint 1)
Answers to the six open points of the first draft. They are not task text; where they differ from the task, they win (see Risks → "Deviation from the task text").

**D1 — `motion.morph`: add it as a new token** in `src/theme/tokens.ts`. Brand book §9 defines it literally as:

| Token | Valor | Uso |
| --- | --- | --- |
| `motion.morph` | "continuo, ligado al gesto" | "La "o" convirtiéndose en cara mientras se arrastra" |

So it has **no duration**: the face (`k`, features) and the colour are a pure function of the bubble position and follow the gesture continuously, with no `withTiming` / `withSpring` between positions. The token is modelled as a non-numeric entry of `motion` (e.g. `morph: { mode: 'continuous', drivenBy: 'gesture' }`), not as a duration. The exact-match assertions on `motion` in `src/theme/tokens.test.ts` are updated in the same PR to include it. The pill bump is unchanged: `motion.spring`, 260 ms, as the task says.

**D2 — `hlerp`: Brand book v0.2 §4.2 code** (https://app.notion.com/p/3c6bd3bd193b8070be4bc17609c8fd55), copied verbatim. It is the reference for `src/lib/mood.ts`: a typed TypeScript port with the same order of interpolation — horizontal by `tx` on the top row (Tensión → Euforia) and the bottom row (Bajón → En paz), then vertical by `ty` from bottom to top; `moodHSL` returns HSL `[h, s, l]`.
```javascript
const ANCH = { euf:[28,100,68], paz:[168,58,68], ten:[347,76,55], baj:[228,37,42] }; // HSL
const lerp  = (a,b,t) => a + (b-a)*t;
const hlerp = (a,b,t) => { const d = ((b-a+540)%360)-180; return (a+d*t+360)%360; };
function moodHSL(v, a) {            // v = valencia [-1,1], a = energía [-1,1]
  const tx=(v+1)/2, ty=(a+1)/2;
  const top=[hlerp(ANCH.ten[0],ANCH.euf[0],tx), lerp(ANCH.ten[1],ANCH.euf[1],tx), lerp(ANCH.ten[2],ANCH.euf[2],tx)];
  const bot=[hlerp(ANCH.baj[0],ANCH.paz[0],tx), lerp(ANCH.baj[1],ANCH.paz[1],tx), lerp(ANCH.baj[2],ANCH.paz[2],tx)];
  return [hlerp(bot[0],top[0],ty), lerp(bot[1],top[1],ty), lerp(bot[2],top[2],ty)];
}
```
The Brand book also says: "El centro (0,0) es Violeta Feelo: el estado neutro es la marca."

Check against the task's test cases: `moodHSL(0, 1)` → `ty = 1`, result = top row at `tx = 0.5` → `hlerp(347, 28, 0.5)`: `d = ((28 − 347 + 540) % 360) − 180 = 41`, hue `(347 + 20.5 + 360) % 360 = 7.5` (`hue_por_el_camino_corto`). Corners give the 4 anchors exactly (`mood_hsl_en_las_esquinas`).

**D3 — Neutro colour: use `colors.violeta` (`#8B7CF6`) from `src/theme/tokens.ts`**, not HSL `[250,85,73]`. `moodColor` interpolates from violeta to `moodHSL(v, a)` by `k`. Criterion 1's "color HSL `[250,85,73]`" becomes "`colors.violeta`" (deviation from the task text, by human decision). How violeta enters the HSL interpolation: `src/lib/mood.ts` holds a pure `hexToHsl` and derives the neutral as `NEUTRAL_HSL = hexToHsl(colors.violeta)` (imported via `@/theme/tokens`). No second literal of the colour exists outside `src/theme/`; the converted value (≈ `[247.4, 87.1, 72.5]`) is informative only and must not appear in code. At `k = 0`, `moodColor` returns exactly `NEUTRAL_HSL`.

**D4 — Pill blur: use `GlassSurface` for the pill.** A new pill variant (alongside the panel variant) with its entries in theme tokens (background `rgba(10,10,16,.6)`, blur 14, border, glow, inner highlight, radius 99). `expo-blur` stays imported only by `GlassSurface.tsx` (`decisions/0003-animation-gestures-and-glass-dependencies.md:27-28`).

**D5 — SVG geometry numbers in `MoodFace` (viewBox, paths, radii, stroke widths): accepted as the face's geometry.** Handling vs the `noHardcodedValues` scanner: the geometry is tokenised in `src/theme/` as a face-geometry group (viewBox size 40, sphere `r` 18, gradient stops and centre 35% / 30%, mouth coefficients 14 / 20 / 26 / 2.8 / 7, eye x 14 / 26, eye y 16 + 2·max(0, −a), eye r 1.6 + 1.6·max(0, a), brow paths `M10.5 12l6 2` / `M29.5 12l-6 2`, closed-eye paths `M11 16q3 2 6 0` / `M23 16q3 2 6 0`, strokes 2.4 / 2.2, Noche `#0A0A10`, sphere border `rgba(255,255,255,.4)`). `MoodFace.tsx` builds the paths from those tokens, so it holds no literal and needs no scanner exception. `src/components/MoodFace.tsx` is added to `SCANNED` (`noHardcodedValues.test.ts:6-22`).

**D6 — Missing tests: add them.** Added by the human at checkpoint 1, **not from the task**:
- `restart_vuelve_al_centro` — mood confirmado, luego `restart`, de vuelta en el paso 1 → burbuja en el centro, píldora `Neutro` (integración, criterio 11)
- `color_inicial_es_violeta` — primer render del paso 1 → el color de la burbuja es `colors.violeta` con `k = 0`: `moodColor(0, 0)` devuelve `k = 0` y HSL igual a `hexToHsl(colors.violeta)`, y el `MoodFace` de la burbuja recibe `k = 0` y ese color (unit, criterio 1). The test name is chosen by this spec; Toni gave the content, not the name.

### Human decision (Toni, Frontend Owner and validator, 2026-12-15, checkpoint after worker round 1)
**Not task text.** Added after worker round 1 (FAILING 148/149; lint and typecheck green, every other test passing).

**D7 — Rewrite `ruta_sugerir_solo_devuelve_la_pantalla` in `src/features/suggest/SuggestScreen.test.tsx`.** Cause: the test (`SuggestScreen.test.tsx:12-20`) renders `<SuggestScreen />`, keeps `screen.toJSON()`, unmounts, renders `<SugerirRoute />` (the real route `app/(app)/(tabs)/sugerir`, imported at `:7`) and asserts `expect(screen.toJSON()).toEqual(expected)` (`:19`). `toEqual` compares function props (`onLayout`, `Pressable` handlers, the `PrimaryButton` `onPress`) by reference, and two separate renders create different function instances. Any interactive step 0 — which criterion 10 (`PrimaryButton`) and criterion 12 (9 zones) require — makes it fail.

Approaches offered to and accepted by Toni: (a) assert that the route renders `SuggestScreen` (root testID / element type), or (b) compare a serialised tree with function props ignored.

**Choice: (b), serialised tree with functions replaced by a placeholder.** It is the smallest change to the current test (only the comparison changes; both renders, the unmount and the `toEqual` stay) and it keeps the full intent — the `sugerir` route renders exactly the Suggest screen and nothing else: same host elements, same nesting, same text, same non-function props, and the same set of prop names, including which props are functions. Shape:
- Serialise both `toJSON()` results with a `JSON.stringify` replacer that maps any function value to a fixed placeholder string (e.g. `'[Function]'`), then `JSON.parse`, and compare the two with `toEqual`. A local helper in the test file is enough; no new file, no new dependency.
- Do not drop function props entirely (a plain JSON round-trip would): replacing them with a placeholder keeps the assertion that the same handlers exist on the same elements. Only the by-reference comparison of functions is removed.
- No other weakening: no `expect.anything()` on subtrees, no partial match (`toMatchObject`), no snapshot file, no skipping of nodes.
- The test name and the second test in the file (`no_hay_peticiones_de_red`, `:22-36`) stay unchanged.

### Human decisions (Toni, Frontend Owner and validator, checkpoint after worker round 1, second pass)
**Not task text.** Worker round 1 ended FAILING: all 22 task tests passing, lint and typecheck green, 2 existing tests failing (`ruta_sugerir_solo_devuelve_la_pantalla` and `reduce_motion_usa_fundido`). Worker report: after the D7 placeholders the two trees still differ only in `handlerTags: [1]` vs `[2]` (the gesture-handler tag, a value that changes between renders); and the `PrimaryButton` that criterion 10 adds to step 0 calls `withTiming(1, {duration: 250})` (`motion.tap.duration`) on every render, even under Reduce Motion, so `reduce_motion_usa_fundido` (which expects every `withTiming` call to last 200 ms) fails.

**D7 (extended) — `ruta_sugerir_solo_devuelve_la_pantalla` also normalises `handlerTags`.** The comparison in `src/features/suggest/SuggestScreen.test.tsx` replaces the value of every `handlerTags` prop with a fixed placeholder, the same way it already replaces function props. Same renders, same `toEqual`, same test name; every other rule of D7 holds (no partial match, no snapshot, no skipped nodes, `handlerTags` keeps being present on the same elements). If the trees still differ for any other reason, the worker stops and asks Toni again.

**D8 — `reduce_motion_usa_fundido` in `src/features/suggest/SuggestStage.test.tsx`: option (a).** The 200 ms assertion is limited to the step-screen transition animations (the `withTiming` calls that drive the step change), not to every `withTiming` call in the tree. `src/components/PrimaryButton.tsx` is **not** changed: its `withTiming(1, {duration: 250})` (`motion.tap.duration`) is the button's own tap animation, outside the step transition. This is not a weakened test: the criterion it checks (step transitions fade at 200 ms under Reduce Motion) is unchanged; only calls from a component that the test never covered before step 0 had a button are left out.

**D9 — Worker's open choices, confirmed as decided:**
- The violeta → mood colour blend by `k` uses `hlerp` for hue (closes the first point of Risks → "Residual of §4.2").
- Pill bump: scale up over 260 ms, then back to 1 over 260 ms (closes Risks → "Bump timing ambiguity").
- Panel: `GlassSurface` panel variant with the Niebla tokens, `radius.card` and blur 60.
- Pill: `GlassSurface` pill variant with blur intensity 30.
- The 9 zones are accessible `View`s with an `activate` accessibility action, not `Pressable`s, because a `Pressable` would catch the still tap meant for the Pan (deviation from the task's hint "9 `Pressable` transparentes", by this decision).
- The "sin `END`" drag test (`arrastre_actualiza_en_continuo`) uses `createGestureController`, because `fireGestureHandler` adds `END` on its own.
- Already done and kept: the existing Suggest tests (`SuggestScreen.test.tsx`, `SuggestScreen.integration.test.tsx`, `SuggestStage.test.tsx`) render with `{ wrapper: GestureHandlerRootView }`, which react-native-gesture-handler 3 requires.
- Already done and kept: `jest/reanimatedMock.tsx` additions — a shared value kept across renders, `get` / `set` on shared values, and `withSequence`.

## Planned changes
```
src/lib/mood.ts                                   # NEW. Pure, typed port of the Brand book §4.2 code (D2): lerp, hlerp, moodHSL(v, a) → HSL [h, s, l] with the anchors ANCH (euf/paz/ten/baj; allowed by criterion 14), same interpolation order; hexToHsl and NEUTRAL_HSL = hexToHsl(colors.violeta) (D3, no colour literal); moodColor(v, a) (intensity k = clamp(√(v²+a²)/0.45, 0, 1), NEUTRAL_HSL → moodHSL by k); moodWord(v, a) (table "Palabra de estado", in order). No colour library.
src/lib/mood.test.ts                              # mood_word_tabla_completa, mood_hsl_en_las_esquinas, hue_por_el_camino_corto
src/components/MoodFace.tsx                       # NEW, generic. Props v, a, k, color, size. react-native-svg (as DiscoverIcon.tsx:1) with RadialGradient; sphere, mouth, eyes, tension brows, closed eyes per "Color y cara"; features in Noche with opacity k. Geometry from the face-geometry tokens and colours from src/theme/ (D5, criterion 14); no own animation timing (motion.morph, D1).
src/components/MoodFace.test.tsx                  # k_cero_sin_rasgos, cejas_en_estresado, ojos_cerrados_en_paz
src/features/suggest/MoodGrid.tsx                 # NEW. GlassSurface panel, quadrant lines, 4 axes, bubble (MoodFace + moodColor), pill (moodWord + bump, none under Reduce Motion), single Pan with minDistance 0 (pattern GlassTabBar.tsx:74-91), 9 accessible zones (table above), PrimaryButton `Este es mi mood` (PrimaryButton.tsx:14-45) → confirmMood({ v, a }). Initial position from flow.state.mood (useSuggestFlow.ts:58-61; criterion 11).
src/features/suggest/MoodGrid.test.tsx            # arranca_neutro_en_el_centro, color_inicial_es_violeta (D6), toque_calcula_v_y_a, arrastre_actualiza_en_continuo, toque_fuera_queda_en_el_borde, zona_accesible_coloca_la_burbuja, nueve_zonas_accesibles, bump_solo_si_cambia_la_palabra, reduce_motion_sin_bump, gesto_cancelado_mantiene_la_ultima_posicion, sin_confirmar_no_avanza, no_hay_peticiones_de_red
src/features/suggest/SuggestStage.tsx             # fill the step 0 slot (SuggestStage.tsx:20-28; SuggestStepScreen.tsx:60 renders children) with MoodGrid, passing flow.state.mood and flow.confirmMood
src/features/suggest/SuggestStage.test.tsx        # keep green; render with { wrapper: GestureHandlerRootView } (D9, RNGH 3). D8 (human decision, not from the task): reduce_motion_usa_fundido limits its 200 ms assertion to the step-screen transition animations; PrimaryButton's tap withTiming (motion.tap.duration, 250 ms) is not asserted. Same test name
src/features/suggest/SuggestScreen.test.tsx       # D7 (human decision after worker round 1, not from the task): ruta_sugerir_solo_devuelve_la_pantalla (:12-20) compares the two toJSON() trees after serialising function props and handlerTags values to a placeholder (replacer + JSON.parse), instead of by reference (:19). Same renders, same toEqual, same name; render with { wrapper: GestureHandlerRootView } (D9); no_hay_peticiones_de_red (:22-36) otherwise untouched
src/features/suggest/SuggestScreen.integration.test.tsx  # confirmar_llama_a_confirm_mood, redo_mood_restaura_la_posicion, restart_vuelve_al_centro (D6) (flow from SuggestScreen.tsx:29 / useSuggestFlow.ts:24-31,66-82); render with { wrapper: GestureHandlerRootView } (D9)
src/components/GlassSurface.tsx                   # add a panel variant and a pill variant (D4) (today only 'bar', GlassSurface.tsx:8,13) with their theme entries; glass stays here only (decisions/0003:27-28)
src/theme/tokens.ts                               # new tokens (tokens.ts:2-145): pad 44, bubble 76, axis offset 12, axis font 11.5, pill offset 34, pill font 17 / tracking −1% / padding 12 × 22 / radius 99, button margin 12; quadrant line colour/width/8%–92%/.5; bubble shadow and glow (22, 55%); pill variant: background, blur 14 (task CSS value; GlassSurface blur intensity 30 per D9), border, glow, inner highlight (D4); panel variant: Niebla tokens, radius.card, blur 60 (D9); face-geometry group, Noche #0A0A10, sphere border (D5); bump scale 1.1 and 260 ms; zone centre 0.66; motion.morph, no duration (D1). colors.violeta (tokens.ts:4) is reused, not duplicated (D3)
src/theme/tokens.test.ts                          # update the exact-match assertions on motion to include motion.morph (D1); and for 260 ms if it lands in motion.duration
src/components/noHardcodedValues.test.ts          # add src/components/MoodFace.tsx to SCANNED (:6-22); MoodGrid.tsx is already covered by SUGGEST_DIR (:44) → sin_literales_fuera_de_theme
jest/reanimatedMock.tsx                           # D9 (already done): shared value kept across renders, get / set on shared values, withSequence. Plus, only if needed: runOnJS, useAnimatedProps, overridable useReducedMotion
```
`src/components/PrimaryButton.tsx` is not changed (D8).
Layers: UI (`features/suggest`, `components`) · logic (pure `lib/mood.ts`, reading `useSuggestFlow` state through props) · theme. No DB, RLS, Edge Function, network, generated file (`api/`, `postman/`, `src/lib/database.types.ts`) or new dependency. `useSuggestFlow.ts` is not changed.

## Acceptance criteria
Copied from the task.

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Estado inicial. Dado el paso 1, entonces la burbuja está en el centro, es la «o» violeta sin rasgos (`k = 0`, color `colors.violeta`) y la píldora muestra `Neutro`. **Deviation from the task text** (which says "color HSL `[250,85,73]`"): replaced by `colors.violeta` by human decision D3 (Toni, 2026-12-15, checkpoint 1). | `arranca_neutro_en_el_centro`; `color_inicial_es_violeta` (added by the human, D6); "sin rasgos" via `k_cero_sin_rasgos` |
| 2 | Tocar mueve la burbuja. Dado el grid, cuando el usuario toca un punto, entonces la burbuja se centra en ese punto (limitado al rectángulo útil) y `v` y `a` se calculan con las fórmulas de la tabla. | `toque_calcula_v_y_a` |
| 3 | Arrastrar. Dado un arrastre, entonces la burbuja sigue al dedo en cada frame y la cara, el color y la palabra se actualizan en continuo. | `arrastre_actualiza_en_continuo`, `gesto_cancelado_mantiene_la_ultima_posicion`; per-frame smoothness by manual step 2 |
| 4 | Límites. Dado un toque fuera del rectángulo útil, entonces la burbuja queda en el borde del rectángulo y `v` y `a` valen −1 o +1 en el eje que se sale. | `toque_fuera_queda_en_el_borde`; manual step 3 |
| 5 | Palabra. Dados `v` y `a`, entonces la píldora muestra la palabra de la tabla «Palabra de estado». Ejemplos: (0,9, 0,9) → `Eufórico`; (−0,6, −0,6) → `De bajón`; (0,2, −0,2) → `Neutro`. | `mood_word_tabla_completa`, `toque_calcula_v_y_a` |
| 6 | Bump. Cuando la palabra cambia, entonces la píldora hace el bump de 260 ms. Si la palabra no cambia, no hay bump. | `bump_solo_si_cambia_la_palabra` |
| 7 | Color. Dados `v` y `a`, entonces el color de la burbuja es `moodColor(v, a)`: en (1, 1) es Euforia `[28,100,68]`, en (−1, 1) Tensión `[347,76,55]`, en (1, −1) En paz `[168,58,68]`, en (−1, −1) Bajón `[228,37,42]`. | `mood_hsl_en_las_esquinas` (at the corners `k = 1`, so `moodColor` = `moodHSL`); bubble uses `moodColor` by review + manual steps 2 and 6 |
| 8 | Hue por el camino corto. Dado `a = 1` y `v = 0`, entonces el hue de `moodHSL` está entre Tensión y Euforia pasando por el rojo (≈ 7,5°), no por el cian. | `hue_por_el_camino_corto` |
| 9 | Cara. La cara sigue las reglas de «Color y cara»: con `k = 0` no hay rasgos visibles; con `v < −0.3` y `a > 0.3` aparecen las cejas; con `v > 0.3` y `a < −0.3` los ojos son arcos cerrados. | `k_cero_sin_rasgos`, `cejas_en_estresado`, `ojos_cerrados_en_paz` |
| 10 | Confirmar. Dada la burbuja en (0,4, −0,2), cuando el usuario pulsa `Este es mi mood`, entonces se llama a `confirmMood({ v: 0.4, a: -0.2 })` y el flujo pasa al paso 2. | `confirmar_llama_a_confirm_mood`, `sin_confirmar_no_avanza`; manual step 4 |
| 11 | Volver al paso 1. Dado un mood confirmado, cuando el flujo vuelve al paso 1 con `redoMood`, entonces la burbuja aparece en la posición del mood guardado. Con `restart`, en el centro. | `redo_mood_restaura_la_posicion`; `restart_vuelve_al_centro` (added by the human, D6) |
| 12 | Accesibilidad. El grid expone 9 zonas con foco, cada una con `accessibilityRole="button"` y `accessibilityLabel` igual a su palabra. Activar una zona coloca la burbuja en su centro: `v` ∈ {−0,66, 0, 0,66} × `a` ∈ {0,66, 0, −0,66}, y la píldora muestra la palabra de la zona. Las 9 palabras son las 9 de la tabla. | `nueve_zonas_accesibles`, `zona_accesible_coloca_la_burbuja`; manual step 5 (VoiceOver) |
| 13 | Reduce Motion. Con Reduce Motion activo, no hay bump de la píldora; la burbuja sigue al dedo igual (el movimiento lo hace el usuario). | `reduce_motion_sin_bump` |
| 14 | Sin red ni literales. Ningún fichero de la tarea llama a `fetch` ni importa el cliente de Supabase. No hay colores ni tamaños literales fuera de `src/theme/` y de las anclas de `src/lib/mood.ts`. | `no_hay_peticiones_de_red`, `sin_literales_fuera_de_theme` |

## Risks
- **Spec before code.** Root `AGENTS.md` → Workflow step 2 and `decisions/0008-spec-first-from-3-sp.md` (8 SP ≥ 3): no code until a human approves this spec (`decisions/0010-approve-by-saying-so.md`). Owner: Toni.
- **Notion is stale.** The task is `Blocked` on a dependency that is merged (`77bc784`, `c597688`). Root `AGENTS.md` → Source of truth: the stale side is fixed the same day. Owner: Génesis (task status).
- **Deviation from the task text (D3).** Criterion 1 and "Color y cara" in Notion say Neutro is HSL `[250,85,73]`; by Toni's decision at checkpoint 1 the code uses `colors.violeta` (`#8B7CF6`, `tokens.ts:4`). Root `AGENTS.md` → Source of truth (Notion wins; the stale side is fixed the same day): the Notion task should be updated to match, or a reviewer comparing against Notion will flag criterion 1. Owner: Toni (decision), Génesis (task text).
- **Residual of §4.2 not covered by D2/D3.** The blend's hue interpolation is closed by D9 (`hlerp`). One point stays open: the return type of `moodColor` and the format `MoodFace`'s `color` prop receives (HSL triple, `hsl()` string, hex). Neither changes the task's test cases (`k = 0` and `k = 1` are exact either way). Owner: Toni.
- **`GlassSurface` variants.** Only `variant: 'bar'` exists (`GlassSurface.tsx:8`). Two new variants (panel, pill per D4) and theme entries; any existing `GlassSurface` test is not reported by the scouts.
- **Literal scan regexes unknown.** D5 tokenises the face geometry so `MoodFace.tsx` holds no literal, and it is added to `SCANNED` (`noHardcodedValues.test.ts:6-22`). The scanner's regexes were not reported: small arithmetic factors (e.g. the `2` in `max(0, −a) × 2`) may or may not be flagged; if flagged they go to the face-geometry tokens too, never as a scanner exception (`app/AGENTS.md` → "Styles and glass").
- **`color.texto.3`** is named by the task for the axes; the scouts did not confirm the token exists in `tokens.ts`. Add it if missing (`app/AGENTS.md` → "Styles and glass").
- **Gesture API.** The hint says `Gesture.Pan().minDistance(0)`; the tab bar, "same pattern", uses `usePanGesture` with `minDistance: 0` on gesture handler 3.3 (`GlassTabBar.tsx:74-91`). Follow the codebase pattern; owner Toni if they diverge.
- **Pan vs tab bar Pan, and 9-zone overlay vs Pan** (task risk zones). No precedent in the repo; `GlassTabBar.tsx:101` uses `useCompetingGestures` with a tap. Coexistence can only be confirmed on device (manual steps 2, 3, 5). Owner: Toni.
- **Per-frame re-renders** (task risk zone). Position in a shared value; `v`, `a` and word cross to JS with `runOnJS` only on change (task hint). Checked by review and manual step 2.
- **Jest support unknowns.** `jest/reanimatedMock.tsx` was not read: `runOnJS`, `useAnimatedProps` and an overridable `useReducedMotion` (needed by `reduce_motion_sin_bump`) may be missing; `specs/suggest-flow-steps-and-transitions.md:260` recorded that the mock then lacked `runOnJS` and returned `false` for `useReducedMotion`. `react-native-svg` `RadialGradient` under the jest preset is unchecked (no svg mock in `jest.setup.tsx`). The 300 × 300 test cases need a way to give the grid its size in tests (layout event or prop) — not decided here.
- **`tokens.test.ts` exact assertions.** `specs/suggest-flow-steps-and-transitions.md:259` recorded an exact `toEqual` on `motion.duration` in `src/theme/tokens.test.ts`. D1 adds `motion.morph`, so the `motion` assertions must be updated in the same PR (and for 260 ms if it goes into `motion.duration`). The exact shape of those assertions was not re-checked by the scouts.
- **D7 test rewrite (not from the task).** `ruta_sugerir_solo_devuelve_la_pantalla` is an existing test, not one of the task's test cases; changing it is Toni's decision after worker round 1 (Task data → D7), recorded here so a reviewer does not read it as a weakened test. Root `AGENTS.md` → Code rules 7 (don't improvise): if, after the placeholder serialisation, the two trees still differ for another reason (e.g. non-function values that change between renders), the worker stops and asks Toni rather than loosening the assertion further or switching to approach (a). Updated by D7 (extended): `handlerTags` values are now normalised too; if the two trees still differ for any other reason, the worker stops and asks Toni again. Owner: Toni.
- **D8 test scope change (not from the task).** `reduce_motion_usa_fundido` in `src/features/suggest/SuggestStage.test.tsx` now asserts 200 ms only on the step-screen transition animations, because step 0's `PrimaryButton` runs its own tap `withTiming` (`motion.tap.duration`, 250 ms) on every render. Toni's decision, recorded so a reviewer does not read it as a weakened test; `src/components/PrimaryButton.tsx` stays untouched (root `AGENTS.md` → Code rules 7; Planned changes is the full list). Owner: Toni.
- **Pill blur 14 vs intensity 30 (D9).** The task's pill row says "blur 14" (CSS); D9 sets the `GlassSurface` pill to blur intensity 30. Read here as the expo-blur intensity chosen to render the task's blur 14, not as a replacement of the task value; if a reviewer reads it as a deviation, Toni confirms. Owner: Toni.
- **Zones as `View`s, not `Pressable`s (D9).** The task hint says "9 `Pressable` transparentes"; by Toni's decision the zones are accessible `View`s with an `activate` action so the Pan keeps the still tap. Criterion 12 (role `button`, label = word, activation moves the bubble) is unchanged. A reviewer comparing against the hint should read D9. Owner: Toni.
- **Step-0 screen may stay mounted across steps.** For `redo_mood_restaura_la_posicion` and `restart_vuelve_al_centro` (D6) the grid must follow `flow.state.mood` when it changes, not only on mount.
- **Criteria only partly covered by tests.** Criterion 7 (bubble wired to `moodColor`) and 3 (every frame) have no dedicated test case. Covered by review and manual steps 2 and 6. Owner: Toni.
- **Bump timing ambiguity — closed by D9.** "escala 1.1 con `motion.spring` durante 260 ms y vuelve a 1": Toni decided 260 ms up, then 260 ms back to 1. Owner: Toni.
- **i18n.** `app/AGENTS.md` asks for i18n on visible text; the task puts i18n out and `decisions/0002-expo-scaffold-and-base-dependencies.md:35` allows constants until i18n exists.
- **Haptics and new deps.** Root `AGENTS.md` → Stack (no new dependency without approval). `expo-haptics` is out of scope; no colour library.
