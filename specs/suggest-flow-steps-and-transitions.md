# Spec — Suggest flow skeleton: 4 steps, result screen, progress dots and step transitions

- Task: [[App] — Crear el flujo de Sugerir con 4 pasos, pantalla de resultado, barra de progreso y transiciones entre pasos](https://app.notion.com/p/9dcbd3bd193b83eaa5498154bf0bb360)
- Branch: `feat/suggest-flow-steps-and-transitions`
- Estimate: 8 SP (files 6+ → 3 · layers beyond UI: hook/logic +1, static mock data +1 → +2 · schema/migration/RLS/new dependency → 0 · could break an AGENTS.md rule (no literals outside `src/theme`, exact-match `tokens.test.ts`) → +1 · open unknowns (tab state persistence under `detachInactiveScreens`; `id` slug rule for titles with punctuation) → +2)
- Status: approved
- Approved-by: antonicarol, 2026-12-15, /approve-spec
- Validation owner: Toni (Frontend Owner)

## Context
The Suggest tab is an empty placeholder today. This task turns it into the skeleton of the prototype's flow (header with 4 progress dots, 5 screens with a lateral transition, a flow-state hook), plus a shared `PrimaryButton` and shared mock data that Suggest, Profile and Discover will use. Later tasks only fill the body of each step.

Facts (from the scout reports):
- `app/(app)/(tabs)/sugerir.tsx:1-8` is a `ScreenTitle` placeholder (`sugerir.tsx:7`); it is the only edit point for the route.
- `app/(app)/(tabs)/_layout.tsx:13-35` mounts `sugerir`; `_layout.tsx:26-27` registers it; `_layout.tsx:19` sets `sceneStyle paddingBottom: total` from `useGlassTabBarHeight` (`src/components/useGlassTabBarHeight.ts:11-17`) and sets no `lazy` or `unmountOnBlur`. The scene is already padded by the tab bar height, so the screen body must not add its own bottom offset. Descubre uses insets-based padding (`src/features/discover/DiscoverScreen.tsx:15-25`).
- expo-router defaults `lazy=true` with no unmount (`node_modules/expo-router/build/ui/TabSlot.js:102-107`); `detachInactiveScreens` defaults on for iOS/Android (`TabSlot.js:61-65`).
- `src/theme/tokens.ts:61-71` `motion` has `spring` and durations (`press` 300, `indicatorTap` 450, `reduceMotionFade` 200). There is no step-transition duration (500), no opacity easing `cubic-bezier(.25,.8,.25,1)`, no `motion.tap`, and no `#6C5CE0` colour (`colors` at `tokens.ts:2-22`). `src/theme/unistyles.ts:5` needs no change unless a new token group is added.
- `src/theme/tokens.test.ts:44-51` asserts `motion.duration` with an exact `toEqual` (tab-bar tokens at `tokens.test.ts:3-4`).
- `src/components/noHardcodedValues.test.ts:5-13` holds the `SCANNED` list (it lacks `src/features/suggest/` and `PrimaryButton.tsx`); literal regexes at `:15-21`; fetch/Supabase check at `:43-49`. Helper `src/testing/readSourceFiles.ts` exists for static tests.
- `src/components/GlassTabBar.integration.test.tsx:10,49` imports the real `SugerirRoute` and taps tabs; it spies `fetch` (~line 78) and mocks Supabase (lines 12-14).
- Animation pattern: Reanimated + `useReducedMotion` + `Easing.bezier(...theme.motion.spring)` + `withTiming` in `src/components/GlassTabBar.tsx:9-12,32,103-137`. Gradient: `expo-linear-gradient` at `GlassTabBar.tsx:2,159`. Pressable pattern: `src/features/auth/AuthSubmitButton.tsx:14` (no shared button exists). Title styles: `src/components/ScreenTitle.tsx:19-32` + `typography` tokens.
- Jest: `package.json:69-78` preset `jest-expo`; Reanimated mocked via `jest.setup.tsx:26` and `jest/reanimatedMock.tsx` (no `withSpring`, `withDelay`, `runOnJS`; `useReducedMotion` returns `false` at line 21); `expo-linear-gradient` mocked at `jest.setup.tsx:40-43`; `jest.integration.config.js` exists. Template for screen tests: `src/features/discover/DiscoverScreen.test.tsx`.
- Reanimated 4.7.1 and `expo-linear-gradient` are already in `package.json:29,42`: no new dependency.
- `src/lib/mocks/` does not exist yet; no `PrimaryButton*` exists.
- Prototype: `context/design/feelo-app.html:101-109` (`#sgStage`, `.sgs`, `.sgs.left`, `.step-tag`, `.dots`), `:121-123` (`.cta`), `:426` (`sgGo`: `active` when `i===n`, `left` when `i<n`, dot `on` when `i<=Math.min(n,3)`), mock data at `:332`, `:333-351`, `:352`.
- The task's "Decisión 001" is the Notion entry recorded as `decisions/0002-expo-scaffold-and-base-dependencies.md` ("Until i18n exists, fixed UI text lives as constants in the component", line 35); "Decisión 002" is `decisions/0003-animation-gestures-and-glass-dependencies.md`.

## Scope
**In:**
- `SuggestScreen` in `src/features/suggest/`: header with dots and a stage with the 5 screens, each with its label, title and subtitle, and an empty slot for the step body.
- `useSuggestFlow` hook with the flow state and actions (contract below), `useReducer` local, no Zustand, no TanStack Query.
- Transitions between screens and dots, including Reduce Motion.
- Generic `PrimaryButton` in `src/components/`.
- Shared mock data in `src/lib/mocks/` (`catalog.ts`, `platforms.ts`, `genres.ts`).
- New tokens in `src/theme/`.
- Unit and integration tests.

**Out** (copied from the task's "No incluye"):
- Step content (mood grid, intent, format, time slider) and the result content: each has its own task.
- Ambient light.
- Changing `discoverMock.ts` or Descubre to use the shared catalog: the shared-state task does it.
- Back button or gesture between steps, and the Android back button.
- Haptics, sound and i18n (texts are constants, Decision 001 = `decisions/0002`).
- Network, Supabase, persistence and E2E.
- Also out: no UI control advances the steps in this task (manual step 2 of the task); `react-native-pager-view`, stepper/carousel libraries, React Native `Animated`, Tailwind, NativeWind and any new dependency.
- Also out (reviewer decisions 1, 5, 6 below): no test-only step body and no initial-step prop on `SuggestScreen`; no extra tests for criteria 5, 11, 12, 13 beyond the task's test cases; Zustand or any other lifting of the flow state.

## Task data (copied literally)

### Textos de cada pantalla
| Paso (índice) | Etiqueta | Título | Subtítulo |
|---|---|---|---|
| 0 · Mood | `Paso 1 · Tu momento` | `¿Cómo estás ahora mismo?` | `Arrastra la burbuja hasta donde sientas que estás.` |
| 1 · Intención | `Paso 2 · Tu plan` | `¿Qué buscas para este rato?` | `Elige qué quieres que el contenido haga por ti.` |
| 2 · Formato | `Paso 3 · Formato` | `¿Peli o serie?` | `Toca la que te pida el cuerpo hoy.` |
| 3 · Tiempo | `Paso 4 · Tu tiempo` | `¿De cuánto tiempo dispones?` | `Desliza para ajustar tu rato disponible.` |
| 4 · Resultado | `Listo en 4 toques` | `Tu match` | — |

### Valores visuales (MVP)
| Elemento | Valor |
|---|---|
| Cabecera | Título `Sugerir` a la izquierda y dots a la derecha, igual que la cabecera de Descubre |
| Dots | 4 dots con gap 6. Apagado: 6 × 6, radio 3, `rgba(255,255,255,.2)`. Encendido: ancho 18, color lavanda `#B9AFFF`. Transición 450 ms con `motion.spring`. El dot `k` (0–3) está encendido si `k ≤ min(paso, 3)` |
| Etiqueta del paso | Sora 600, 12 px, Violeta `#8B7CF6`, margen inferior 6 |
| Título del paso | Sora 800, 23 px, tracking −2%, interlineado 1,15, margen inferior 4 |
| Subtítulo | Sora 400, 14 px, `color.texto.2`, interlineado 1,4, margen inferior 14 |
| Pantalla activa | Opacidad 1, sin desplazamiento, escala 1, recibe toques |
| Pantallas anteriores a la activa | Opacidad 0, `translateX −50`, escala .97, sin toques |
| Pantallas posteriores a la activa | Opacidad 0, `translateX +50`, escala .97, sin toques |
| Transición | Opacidad 450 ms con `cubic-bezier(.25,.8,.25,1)`; transform 500 ms con `motion.spring` |
| Botón primario (`PrimaryButton`) | Ancho completo, padding 15, radio 99, Sora 800 16 px blanco, degradado vertical `#B9AFFF` → `#6C5CE0`, sombra `0 10px 26px rgba(139,124,246,.35)`, highlight interno superior `rgba(255,255,255,.5)`. Al pulsar: escala .96 en 250 ms con spring (`motion.tap`) |

(The task's table has two columns with no header row; the header "Elemento | Valor" is added only for Markdown.)

Brand sources named by the task: Brand book v0.2 color §4.1, tipografía §5, motion §9 (`motion.spring`, `motion.tap`, Reduce Motion), Botón primario §10. "No usar la paleta verde del texto del Prototipo: el HTML ya usa Noche y Violeta."

### Contratos y datos
```ts
type Intent = 'repair' | 'congruent' | 'explore'
type Format = 'movie' | 'series'   // reviewer decision 4; the Notion task says 'peli' | 'serie'
type TimeLimit = number | 'unlimited' // minutos; 'unlimited' = 3 h o más
type SuggestFlowState = {
  step: 0 | 1 | 2 | 3 | 4
  mood: { v: number; a: number }   // inicial { v: 0, a: 0 }
  intent: Intent | null
  format: Format | null
  time: TimeLimit | null
}
// acciones: confirmMood(mood) · chooseIntent(intent) · chooseFormat(format) · confirmTime(time) · redoMood() · restart()
```
"Estos tipos los reutilizan las tareas de cada paso y del resultado: no se cambian sin actualizarlas."

### Datos mock compartidos (task text)
- `src/lib/mocks/platforms.ts`: las 5 plataformas de `PLATFORMS`, en este orden: `netflix` (Netflix, `N`, `#e50914`), `prime` (Prime, `P`, `#00a8e1`), `disney` (Disney+, `D+`, `#2456e6`), `hbo` (Max, `M`, `#8a2be2`), `apple` (TV+, sin letra, `#555a60`).
- `src/lib/mocks/catalog.ts`: los 17 títulos de `CATALOG` en el mismo orden, tipados. Cada uno con `id` (slug del título, p. ej. `ted-lasso`), `title`, `type` (`movie` · `series`; the Notion task says `peli` · `serie`, reviewer decision 4), `genre`, `emoji`, `durationLabel` (texto tal cual, p. ej. `30 min/cap` o `1h 36m`), `durationMin` (minutos totales en pelis, minutos por capítulo en series), `clipDuration`, `year`, `gradient` (2 colores), `valence` (`v`), `arousal` (`a`), `platforms` y `description`.
- `src/lib/mocks/genres.ts`: los 8 géneros con su emoji de `GENRE_META`: Feelgood 🌤️, Comedia 😂, Drama 🎭, Thriller 🫣, Acción 💥, Relax 🧘, Romance 💞, Intenso 🔥.

### Prototype source (verbatim, `context/design/feelo-app.html:332-352`)
```js
const PLATFORMS={netflix:{name:"Netflix",ch:"N",c:"#e50914"},prime:{name:"Prime",ch:"P",c:"#00a8e1"},disney:{name:"Disney+",ch:"D+",c:"#2456e6"},hbo:{name:"Max",ch:"M",c:"#8a2be2"},apple:{name:"TV+",ch:"",c:"#555a60"}};
const CATALOG=[
  {t:"Ted Lasso",type:"serie",genre:"Feelgood",emoji:"⚽️",dur:"30 min/cap",clip:"1:42",year:2020,g:["#1fb46a","#0c5c3a"],v:0.9,a:0.4,plats:["apple"],desc:"Un entrenador de fútbol americano aterriza en la Premier sin tener ni idea. Optimismo letal."},
  {t:"Intensamente 2",type:"peli",genre:"Feelgood",emoji:"🌈",dur:"1h 36m",clip:"1:28",year:2024,g:["#ff9f43","#c23bd8"],v:0.9,a:0.6,plats:["disney"],desc:"La ansiedad llega al cuartel general de Riley. Caos emocional adolescente."},
  {t:"Brooklyn 99",type:"serie",genre:"Comedia",emoji:"🚓",dur:"22 min/cap",clip:"1:15",year:2013,g:["#2f6ee8","#12356e"],v:0.9,a:0.7,plats:["netflix","prime"],desc:"La comisaría más disfuncional (y divertida) de Nueva York. Noice."},
  {t:"Superbad",type:"peli",genre:"Comedia",emoji:"🍻",dur:"1h 53m",clip:"1:51",year:2007,g:["#e8b23a","#a04a12"],v:0.8,a:0.8,plats:["netflix"],desc:"Dos amigos, una fiesta y la peor identificación falsa de la historia."},
  {t:"The Bear",type:"serie",genre:"Drama",emoji:"🔪",dur:"30 min/cap",clip:"1:33",year:2022,g:["#4a5568","#1a202c"],v:-0.3,a:0.7,plats:["disney","hbo"],desc:"Un chef estrella hereda la bocatería familiar en Chicago. Yes, chef."},
  {t:"Her",type:"peli",genre:"Drama",emoji:"💌",dur:"2h 6m",clip:"1:47",year:2013,g:["#e86a5a","#7a2740"],v:-0.2,a:-0.4,plats:["prime"],desc:"Se enamora de su sistema operativo. Y tiene todo el sentido."},
  {t:"Dark",type:"serie",genre:"Thriller",emoji:"🕳️",dur:"50 min/cap",clip:"1:58",year:2017,g:["#2c3440","#0a0e14"],v:-0.5,a:0.8,plats:["netflix"],desc:"Niños desaparecen en un pueblo alemán. El tiempo no es lo que crees."},
  {t:"El hoyo",type:"peli",genre:"Thriller",emoji:"🍽️",dur:"1h 34m",clip:"1:24",year:2019,g:["#5a6472","#141a22"],v:-0.7,a:0.9,plats:["netflix"],desc:"Una plataforma con comida baja piso a piso. Arriba se come. Abajo no."},
  {t:"Fallout",type:"serie",genre:"Acción",emoji:"☢️",dur:"55 min/cap",clip:"1:49",year:2024,g:["#e8c53a","#7a4212"],v:0.4,a:0.9,plats:["prime"],desc:"200 años tras el apocalipsis, alguien tiene que salir del búnker."},
  {t:"Mad Max: Furia",type:"peli",genre:"Acción",emoji:"🏜️",dur:"2h 0m",clip:"1:36",year:2015,g:["#e8722a","#6e1a1a"],v:0.3,a:1,plats:["hbo"],desc:"Una persecución de dos horas por el desierto. Qué día tan bonito."},
  {t:"GdG: Vol. 3",type:"peli",genre:"Acción",emoji:"🦝",dur:"2h 30m",clip:"1:55",year:2023,g:["#7a3de8","#1a2a6e"],v:0.7,a:0.85,plats:["disney"],desc:"La última misión de la familia más rota de la galaxia."},
  {t:"Nuestro planeta",type:"serie",genre:"Relax",emoji:"🌍",dur:"48 min/cap",clip:"1:30",year:2019,g:["#2aa8a0","#0e3a4a"],v:0.7,a:-0.7,plats:["netflix"],desc:"La Tierra como nunca la has visto. Narrado para ponerte la piel de gallina."},
  {t:"Perfect Days",type:"peli",genre:"Relax",emoji:"🌿",dur:"2h 4m",clip:"1:26",year:2023,g:["#6aa06a","#22402a"],v:0.7,a:-0.8,plats:["prime"],desc:"Un limpiador de baños en Tokio y su rutina perfecta. Zen puro."},
  {t:"Amor y anarquía",type:"serie",genre:"Romance",emoji:"💘",dur:"40 min/cap",clip:"1:38",year:2020,g:["#ff6aa0","#7a2050"],v:0.8,a:0.2,plats:["netflix"],desc:"Una consultora y un joven informático juegan a retarse. Se les va de las manos."},
  {t:"About Time",type:"peli",genre:"Romance",emoji:"⏳",dur:"2h 3m",clip:"1:44",year:2013,g:["#ff8a7a","#8a3060"],v:0.9,a:0.1,plats:["prime","hbo"],desc:"Puede viajar en el tiempo y lo usa para... enamorarse mejor."},
  {t:"Chernobyl",type:"serie",genre:"Intenso",emoji:"🧯",dur:"60 min/cap",clip:"1:52",year:2019,g:["#7a8a6a","#20281a"],v:-0.8,a:0.6,plats:["hbo"],desc:"El coste de las mentiras. La miniserie que te deja sin aire."},
  {t:"Whiplash",type:"peli",genre:"Intenso",emoji:"🥁",dur:"1h 47m",clip:"1:40",year:2014,g:["#c8a03a","#3a230a"],v:-0.4,a:1,plats:["netflix","prime"],desc:"¿Mi tempo o tu sangre? Jazz llevado al límite."},
];
const GENRE_META={Feelgood:{emoji:"🌤️"},Comedia:{emoji:"😂"},Drama:{emoji:"🎭"},Thriller:{emoji:"🫣"},Acción:{emoji:"💥"},Relax:{emoji:"🧘"},Romance:{emoji:"💞"},Intenso:{emoji:"🔥"}};
```

Field mapping (prototype key → task field): `t` → `title` · `type` → `type` (`"peli"` → `'movie'`, `"serie"` → `'series'`, reviewer decision 4) · `genre` → `genre` · `emoji` → `emoji` · `dur` → `durationLabel` (as-is) · `clip` → `clipDuration` · `year` → `year` · `g` → `gradient` · `v` → `valence` · `a` → `arousal` · `plats` → `platforms` · `desc` → `description`. Values are copied exactly (strings, emoji with their variation selectors, numbers, hex colours), except `type`, mapped as above.

Derived fields, in catalog order (`durationMin` follows the task's rule: total minutes for `movie`, minutes per episode for `series`; `id` slugs confirmed by the reviewer, decision 2):

| # | `title` | `id` | `durationLabel` | `durationMin` |
|---|---|---|---|---|
| 1 | Ted Lasso | `ted-lasso` | 30 min/cap | 30 |
| 2 | Intensamente 2 | `intensamente-2` | 1h 36m | 96 |
| 3 | Brooklyn 99 | `brooklyn-99` | 22 min/cap | 22 |
| 4 | Superbad | `superbad` | 1h 53m | 113 |
| 5 | The Bear | `the-bear` | 30 min/cap | 30 |
| 6 | Her | `her` | 2h 6m | 126 |
| 7 | Dark | `dark` | 50 min/cap | 50 |
| 8 | El hoyo | `el-hoyo` | 1h 34m | 94 |
| 9 | Fallout | `fallout` | 55 min/cap | 55 |
| 10 | Mad Max: Furia | `mad-max-furia` | 2h 0m | 120 |
| 11 | GdG: Vol. 3 | `gdg-vol-3` | 2h 30m | 150 |
| 12 | Nuestro planeta | `nuestro-planeta` | 48 min/cap | 48 |
| 13 | Perfect Days | `perfect-days` | 2h 4m | 124 |
| 14 | Amor y anarquía | `amor-y-anarquia` | 40 min/cap | 40 |
| 15 | About Time | `about-time` | 2h 3m | 123 |
| 16 | Chernobyl | `chernobyl` | 60 min/cap | 60 |
| 17 | Whiplash | `whiplash` | 1h 47m | 107 |

### Casos de prueba (copied literally)
Changed by the reviewer: `peli`/`serie` replaced by `movie`/`series` (decision 4); the scope of `cada_paso_muestra_sus_textos`, `estado_se_conserva_al_cambiar_de_pestana` and `no_hay_peticiones_de_red` is narrowed by decision 1 (see "Reviewer decisions" below, which wins over the text of these three cases).

Happy path:
- `ruta_sugerir_solo_devuelve_la_pantalla` — render de la ruta → solo `SuggestScreen` (unit, criterio 1)
- `arranca_en_el_paso_0` — render → textos `Paso 1 · Tu momento` y `¿Cómo estás ahora mismo?` visibles y 1 dot encendido (integración, criterios 2 y 4)
- `cada_paso_muestra_sus_textos` — avanzar con las acciones del hook hasta cada paso → etiqueta, título y subtítulo de la tabla (integración, criterio 3)
- `avance_completo_guarda_el_estado` — `confirmMood({ v: 0.4, a: -0.2 })`, `chooseIntent('repair')`, `chooseFormat('series')`, `confirmTime(90)` → paso 4 y estado `{ mood: { v: 0.4, a: -0.2 }, intent: 'repair', format: 'series', time: 90 }` (unit, criterio 6)
- `redo_mood_conserva_el_estado` — desde el paso 4, `redoMood()` → paso 0 y mismos valores (unit, criterio 8)
- `restart_vuelve_al_inicio` — desde el paso 3, `restart()` → paso 0 y estado inicial (unit, criterio 9)
- `primary_button_dispara_on_press` — pulsar `PrimaryButton` con `label="Este es mi mood"` → `onPress` llamado una vez (unit, criterio 11)
- `catalogo_tiene_17_titulos_en_orden` — import de `catalog.ts` → 17 elementos, primero `Ted Lasso`, último `Whiplash`, `id` únicos (unit, criterio 12)

Edge cases:
- `dots_en_el_resultado` — paso 4 → 4 dots encendidos (unit, criterio 4)
- `solo_la_activa_recibe_toques` — paso 2 → las pantallas 0, 1, 3 y 4 tienen `pointerEvents="none"` (unit, criterio 5)
- `estado_se_conserva_al_cambiar_de_pestana` — avanzar a paso 2, navegar a Perfil y volver → paso 2 (integración, criterio 10)
- `reduce_motion_usa_fundido` — mock `useReducedMotion = true` + cambio de paso → sin `translateX` ni escala, fundido de 200 ms (unit, criterio 13)
- `durationMin_de_series_es_por_capitulo` — `Brooklyn 99` → `durationMin: 22`; `Superbad` → `113` (unit, criterio 12)

Errores y flujos que deben fallar:
- `accion_fuera_de_paso_se_ignora` — en el paso 0, `chooseFormat('movie')` → paso 0 y `format: null` (unit, criterio 7)
- `confirm_time_antes_de_tiempo_se_ignora` — en el paso 1, `confirmTime(60)` → paso 1 y `time: null` (unit, criterio 7)
- `no_hay_peticiones_de_red` — render y avance completo con `fetch` mockeado → `fetch` no se llama (unit, criterio 14)
- `sin_literales_fuera_de_theme` — análisis estático de `src/features/suggest/` y `PrimaryButton.tsx` → ningún literal de color, duración ni tamaño (unit, criterio 14)

### Implementation hints (copied from the task)
- Dónde encaja: `src/features/suggest/` (`SuggestScreen`, `SuggestHeader`, `SuggestStage`, `SuggestStepScreen`, `useSuggestFlow`). `PrimaryButton` en `src/components/`. Mocks en `src/lib/mocks/` para que Sugerir, Perfil y Descubre los compartan sin romper la regla de no importar entre features.
- Estado: `useReducer` local dentro de `useSuggestFlow`, sin Zustand ni TanStack Query. Las pantallas de los pasos reciben el estado y las acciones por props.
- Patrón: el de la tab bar y el swiper: `useSharedValue` + `useAnimatedStyle` de Reanimated, `withTiming` con `Easing.bezier` a partir de los tokens de `motion`, y `useReducedMotion`.
- Layout: el escenario ocupa el espacio entre la cabecera y la tab bar flotante (reserva su altura, como Descubre).
- Evitar: `react-native-pager-view`, librerías de stepper o carrusel, Animated de React Native, Tailwind y NativeWind. Sin dependencias nuevas.
- Restricciones: TypeScript estricto, sin `any`, alias `@/`, tests co-locados (`*.test.tsx`), valores en `src/theme/`.

### Manual review steps (copied from the task)
- Comandos: `pnpm install` · dev build con `pnpm ios` (no funciona en Expo Go por Unistyles) · `pnpm test` · lint y tipos del `package.json`.
- Datos de prueba: solo los mocks de `src/lib/mocks/`. No hace falta Supabase ni seeders.
- Pasos manuales: 1. Abrir Sugerir: se ve la cabecera con un dot encendido y los textos del paso 1. 2. La navegación entre pasos todavía no tiene controles en UI: se revisa con los tests de `useSuggestFlow` y del escenario. 3. Cambiar a Perfil y volver: Sugerir sigue igual. 4. Comparar cabecera, dots y tipografía con `feelo-app.html`.
- Zonas de riesgo: que la pantalla tape o quede tapada por la tab bar; romper la ruta vacía de Sugerir que creó la tab bar; que los mocks compartidos no coincidan con el prototipo.

### Dependency (copied from the task)
| Dependencia | Responsable | Estado |
|---|---|---|
| Tab bar con la ruta `app/(app)/(tabs)/sugerir.tsx` | Antoni Carol, al aprobar la PR de la tab bar | En `In review`. Si no está mergeada al arrancar, se parte de su rama. No bloquea |

### Reviewer decisions (Antoni Carol, frontend owner and task validator, spec review 2026-12-15)
These answers win over any other line of this spec. Original answers quoted.

1. **Screen-level tests do not drive the screen through steps 1–4** ("No los tengamos en cuenta"). No test-only step body that calls the hook's actions, and no initial-step prop on `SuggestScreen`. Per-step behaviour is covered by the `useSuggestFlow` tests and the stage tests (the task's manual step 2 says the same). Effect on the test cases:
   - `cada_paso_muestra_sus_textos` — **now covers:** `SuggestStage` rendered, for each step 0–4, with the state reached by calling `useSuggestFlow`'s actions and passed by props (task hint: step screens receive state by props) → the active screen shows the label, title and subtitle of its row; step 4 has no subtitle (criterion 3). Lives in `SuggestStage.test.tsx`, unit. **No longer covers:** the rendered `SuggestScreen` (route → hook → stage wiring) showing steps 1–4.
   - `estado_se_conserva_al_cambiar_de_pestana` — **now covers:** with the real `SugerirRoute` (`GlassTabBar.integration.test.tsx:10,49`), at step 0, go to Perfil and back → Sugerir shows `Paso 1 · Tu momento`, `¿Cómo estás ahora mismo?` and 1 dot on. **No longer covers:** step 2 or any non-initial state surviving the tab switch (criterion 10 as written). See Risks.
   - `no_hay_peticiones_de_red` — **now covers:** render of `SuggestScreen` (step 0) plus a full advance through `useSuggestFlow`'s actions (`confirmMood` → `chooseIntent` → `chooseFormat` → `confirmTime`), with `fetch` mocked → `fetch` not called; the static fetch/Supabase check (`src/components/noHardcodedValues.test.ts:43-49`) covers every scanned file. **No longer covers:** the rendered screen at steps 1–4.
   - Unchanged: `arranca_en_el_paso_0` (screen at step 0), `dots_en_el_resultado` (header with step 4 by props), `solo_la_activa_recibe_toques` and `reduce_motion_usa_fundido` (stage with step by props), and all hook, button and mock tests.
2. **`id` slugs are valid** ("Si son valido"). Use the ids in the derived-fields table as they are (`mad-max-furia`, `gdg-vol-3`, `amor-y-anarquia`, …).
3. **Shape of the shared mocks: all proposals accepted** ("todos"). As this spec states it: values and field names follow the prototype source above; `platforms.ts` keeps the prototype's `PLATFORMS` property names (`name`, `ch`, `c`) under the platform keys `netflix`, `prime`, `disney`, `hbo`, `apple`, in the task order; `catalog.platforms` holds those platform keys (copied from `plats`); `genre` holds the genre name copied from the prototype (one of the 8 in `genres.ts`).
4. **Use `movie` / `series`** ("use movie/series"). `Format = 'movie' | 'series'`, catalog `type` is `'movie'` or `'series'`, and the test cases use `chooseFormat('series')`, `chooseFormat('movie')` and `format: 'series'`. Visible UI text stays as in the texts table (`¿Peli o serie?`). **This deviates from the Notion task**: a human must update the task page (and, since the task says the types are reused by the step and result tasks, those tasks too).
5. **No extra tests for criteria 5, 11, 12 and 13** ("Enough"). The parts without a task test case are checked by review, `sin_literales_fuera_de_theme` and manual step 4.
6. **Zustand stays out of this task** ("I'll decide in the future and we will use Zustand, don't bother on that"). State is the local `useReducer`. Moving the flow state to Zustand is a future decision by Antoni, not an open question here.

## Planned changes
```
app/(app)/(tabs)/sugerir.tsx                 # replace the ScreenTitle placeholder (sugerir.tsx:7); only returns <SuggestScreen />
src/features/suggest/SuggestScreen.tsx       # composes SuggestHeader + SuggestStage, owns useSuggestFlow; no initial-step prop (reviewer decision 1); step texts (table above) as constants (decisions/0002:35); no bottom offset (scene already padded, _layout.tsx:19)
src/features/suggest/SuggestHeader.tsx       # title `Sugerir` left (reuse ScreenTitle, src/components/ScreenTitle.tsx:19-32) + 4 dots right; dot k on if k ≤ min(step, 3)
src/features/suggest/SuggestStage.tsx        # renders the 5 SuggestStepScreen absolutely stacked; active / previous / next per the visual table
src/features/suggest/SuggestStepScreen.tsx   # label, title, optional subtitle (none on step 4), empty body slot; animated opacity/translateX/scale; pointerEvents="none" when inactive; Reduce Motion = 200 ms fade only
src/features/suggest/useSuggestFlow.ts       # useReducer (no Zustand, reviewer decision 6); exports Intent, Format, TimeLimit, SuggestFlowState and the 6 actions; actions out of their step are no-ops
src/components/PrimaryButton.tsx             # generic: label, onPress; Pressable (AuthSubmitButton.tsx:14 pattern), expo-linear-gradient (GlassTabBar.tsx:2,159), press scale via motion.tap, no scale under Reduce Motion; accessibilityRole="button", accessibilityLabel={label}, ≥ 44 × 44
src/lib/mocks/platforms.ts                   # exports `platforms` (file name = export name, root AGENTS.md code rule 6): 5 items in the task order, shape per reviewer decision 3
src/lib/mocks/catalog.ts                     # exports `catalog`: 17 typed items in prototype order, fields and derived values above; type 'movie' | 'series' (reviewer decision 4)
src/lib/mocks/genres.ts                      # exports `genres`: 8 genres with emoji in GENRE_META order
src/theme/tokens.ts                          # add the missing tokens (tokens.ts:2-22, :61-71): lavanda #B9AFFF (if absent), #6C5CE0, dot off rgba(255,255,255,.2), button shadow rgba(139,124,246,.35) and highlight rgba(255,255,255,.5); motion.tap (scale .96, 250 ms), step opacity 450 ms + easing (.25,.8,.25,1), step transform 500 ms, dots 450 ms; step offset 50 and scale .97; dot sizes 6/18/radius 3/gap 6; typography for tag/title/subtitle; button padding 15, font 16, min hit 44
src/theme/tokens.test.ts                     # update the exact motion.duration assertion (tokens.test.ts:44-51) and assert the new tokens
src/components/noHardcodedValues.test.ts     # add src/features/suggest/ and src/components/PrimaryButton.tsx to SCANNED (:5-13) → sin_literales_fuera_de_theme; fetch/Supabase check (:43-49) covers them
src/features/suggest/useSuggestFlow.test.ts  # criteria 6, 7, 8, 9
src/features/suggest/SuggestHeader.test.tsx  # dots_en_el_resultado
src/features/suggest/SuggestStage.test.tsx   # solo_la_activa_recibe_toques, reduce_motion_usa_fundido, cada_paso_muestra_sus_textos (stage-level, reviewer decision 1)
src/features/suggest/SuggestScreen.test.tsx  # ruta_sugerir_solo_devuelve_la_pantalla (imports the route; a test file inside app/ would become a route), no_hay_peticiones_de_red (screen at step 0 + hook advance, reviewer decision 1)
src/features/suggest/SuggestScreen.integration.test.tsx  # arranca_en_el_paso_0
src/components/GlassTabBar.integration.test.tsx          # add estado_se_conserva_al_cambiar_de_pestana at step 0 (already renders the real SugerirRoute, :10,49; reviewer decision 1)
src/components/PrimaryButton.test.tsx        # primary_button_dispara_on_press
src/lib/mocks/catalog.test.ts                # catalogo_tiene_17_titulos_en_orden, durationMin_de_series_es_por_capitulo
jest/reanimatedMock.tsx                      # only if needed: let a test override useReducedMotion (line 21 returns false)
```
Layers: UI (route, `features/suggest`, `components/PrimaryButton`) · hook/logic (`useSuggestFlow`) · static data (`src/lib/mocks`). No DB, RLS, Edge Function, generated file (`api/`, `postman/`, `src/lib/database.types.ts`) or new dependency. Import direction stays `app → features → components → lib/theme` (`app/AGENTS.md:16`).

## Acceptance criteria
Copied from the task.

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Pantalla fina. `app/(app)/(tabs)/sugerir.tsx` solo devuelve `<SuggestScreen />`. | `ruta_sugerir_solo_devuelve_la_pantalla` |
| 2 | Estado inicial. Dada la pestaña Sugerir recién abierta, entonces se ve la pantalla del paso 0 con los textos de la tabla y solo el primer dot encendido. | `arranca_en_el_paso_0` |
| 3 | Textos. Dada cualquier pantalla `n`, cuando está activa, entonces muestra la etiqueta, el título y el subtítulo de su fila de la tabla. La pantalla de resultado no tiene subtítulo. | `cada_paso_muestra_sus_textos` (stage-level, reviewer decision 1) |
| 4 | Dots. Dado el paso `n`, entonces los dots encendidos son los de índice `≤ min(n, 3)`: en el paso 0 uno, en el 3 cuatro y en el resultado (4) cuatro. | `arranca_en_el_paso_0`, `dots_en_el_resultado` |
| 5 | Transición. Dado un cambio del paso `n` al `m`, entonces la pantalla `m` queda activa y las demás con la opacidad, el desplazamiento y la escala de la tabla, con las duraciones y curvas indicadas. Solo la pantalla activa recibe toques. | `solo_la_activa_recibe_toques`; durations and curves by review + `sin_literales_fuera_de_theme` (reviewer decision 5) |
| 6 | Avance por acciones. Dado el hook, cuando se llama en orden a `confirmMood`, `chooseIntent`, `chooseFormat` y `confirmTime`, entonces el paso pasa a 1, 2, 3 y 4, respectivamente, y el estado guarda cada valor. | `avance_completo_guarda_el_estado` |
| 7 | Acciones fuera de su paso. Dado un paso `n`, cuando se llama a una acción que no corresponde a ese paso (p. ej. `chooseFormat` en el paso 0), entonces ni el paso ni el estado cambian. | `accion_fuera_de_paso_se_ignora`, `confirm_time_antes_de_tiempo_se_ignora` |
| 8 | Cambiar mood. Dado el paso 4, cuando se llama a `redoMood`, entonces el paso vuelve a 0 y se conservan `mood`, `intent`, `format` y `time`. | `redo_mood_conserva_el_estado` |
| 9 | Empezar de nuevo. Dado cualquier paso, cuando se llama a `restart`, entonces el paso vuelve a 0 y el estado vuelve a sus valores iniciales. | `restart_vuelve_al_inicio` |
| 10 | Persistencia entre pestañas. Dado el flujo en el paso 2, cuando el usuario va a Perfil y vuelve a Sugerir, entonces sigue en el paso 2 con el mismo estado. | `estado_se_conserva_al_cambiar_de_pestana` at step 0 only + manual step 3 (reviewer decision 1); step 2 not verifiable in this task: see Risks |
| 11 | Botón primario. `PrimaryButton` recibe `label` y `onPress`, usa los valores de la tabla, tiene `accessibilityRole="button"`, `accessibilityLabel` igual a su texto y área táctil mínima de 44 × 44. | `primary_button_dispara_on_press` (found by role `button` and name `Este es mi mood`); visual values and 44 × 44 by review + manual step 4 (reviewer decision 5) |
| 12 | Datos mock. `catalog.ts` exporta 17 títulos en el orden del prototipo, con `id` únicos y todos los campos tipados; `platforms.ts` exporta las 5 plataformas en el orden indicado; `genres.ts`, los 8 géneros con su emoji. | `catalogo_tiene_17_titulos_en_orden`, `durationMin_de_series_es_por_capitulo`; `pnpm typecheck` for the types; `platforms.ts` order and `genres.ts` by review (reviewer decision 5) |
| 13 | Reduce Motion. Con Reduce Motion activo, el cambio de pantalla es un fundido de 200 ms sin desplazamiento ni escala, los dots cambian sin spring y `PrimaryButton` no escala. | `reduce_motion_usa_fundido`; dots and button by review (reviewer decision 5) |
| 14 | Sin red ni literales. Ningún fichero de la tarea llama a `fetch` ni importa el cliente de Supabase. No hay colores, duraciones ni tamaños literales fuera de `src/theme/`, salvo los colores de plataforma y los degradados de los mocks. | `no_hay_peticiones_de_red` (screen at step 0 + hook advance, reviewer decision 1), `sin_literales_fuera_de_theme` |

## Risks
- **Spec before code.** Root `AGENTS.md` → Workflow step 2 and `decisions/0008-spec-first-from-3-sp.md` (8 SP ≥ 3): no code until a human approves this spec (`decisions/0010-approve-by-saying-so.md`). Owner: Toni.
- **Screen-level coverage narrowed (decided, reviewer decision 1).** No test drives the rendered `SuggestScreen` past step 0; the route → hook → stage wiring at steps 1–4 is checked only by review. Accepted by Antoni (frontend owner).
- **Criterion 10 at step 2 is not verifiable in this task.** State lives in a local `useReducer` (task hint; Zustand out, reviewer decision 6), so criterion 10 holds only if the Sugerir scene stays mounted. `_layout.tsx:19` sets no `unmountOnBlur`; expo-router does not unmount (`TabSlot.js:102-107`) but detaches inactive screens (`TabSlot.js:61-65`). With decision 1, `estado_se_conserva_al_cambiar_de_pestana` only checks step 0, which a remount would also pass; on a device no UI control reaches step 2 either (manual step 2), so manual step 3 also only sees step 0. Per `AGENTS.md` → Workflow (criteria must be verifiable), the step-2 part of criterion 10 stays unverified until a step task adds a control. If it fails then, moving the state to Zustand is a future decision by Antoni, not part of this task.
- **`peli` / `serie` → `movie` / `series` deviates from the Notion task (reviewer decision 4).** Aligns with root `AGENTS.md` → Domain (`content_type` `movie` / `series`). The Notion task fixes `Format = 'peli' | 'serie'` and says the types are reused by the step and result tasks and must not change without updating them. A human must update the Notion task page and those tasks (`AGENTS.md`: Notion is the source of truth; the stale side is fixed the same day). Owner: Antoni as validator; Génesis (task status / coordination).
- **i18n rule.** `app/AGENTS.md:51` says all visible text goes through i18n; `decisions/0002-expo-scaffold-and-base-dependencies.md:35` (Notion Decision 001, confirmed by the orchestrator) allows constants until i18n exists. The spec follows the ADR.
- **Tokens and exact-match tests.** `app/AGENTS.md:43` (missing token → theme, never hardcoded). Adding motion durations breaks the exact `toEqual` at `src/theme/tokens.test.ts:44-51`; it is updated in the same PR. `motion.indicatorTap` (450) belongs to the tab indicator; reusing it for the step opacity or dots would be a misuse, so new named tokens are added. Whether `#B9AFFF` already exists as a token is not reported by the scouts; reuse it if present.
- **Reanimated Jest mock.** `jest/reanimatedMock.tsx` has no `withSpring`, `withDelay`, `runOnJS` and `useReducedMotion` returns `false` (line 21). The task's pattern uses `withTiming` + `Easing.bezier(motion.spring)` (as `GlassTabBar.tsx:103-137`), so `withSpring` should not be needed; `reduce_motion_usa_fundido` needs the mock to be overridable.
- **Criteria only partly covered by the task's test cases.** Criterion 5 (durations 450/500 ms and curves), 11 (visual values, 44 × 44 hit area), 12 (`platforms.ts` order, `genres.ts` 8 entries) and 13 (dots without spring, button without scale under Reduce Motion) have no dedicated test case in the task. They are checked by review, `sin_literales_fuera_de_theme` (values must come from tokens) and manual step 4. Decided: no extra tests (reviewer decision 5).
- **Tab bar overlap.** The scene is already padded by the tab bar height (`_layout.tsx:19`); adding another bottom offset in `SuggestScreen` would double it, removing the padding would put content under the bar (task's risk zone).
- **Prototype `.cta` extras.** `feelo-app.html:121` adds `margin-top:12px` to `.cta`; the task's table does not list it, so `PrimaryButton` follows the table and the caller owns spacing. Owner: Toni.
- **Tab bar dependency.** The m4-03 tab bar merge is on this branch (risk scout); its PR status on `main` is not visible in the repo. The task says it does not block.
