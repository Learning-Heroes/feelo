# Spec — Profile view mock (Perfil tab)

- Task: https://app.notion.com/p/dfebd3bd193b82dda4dd019add6a72e5
- Branch: `feat/profile-view-mock`
- Estimate: 5 SP (files 6+ (+3), layers beyond first (+0), schema/dependency (+0), rule at risk: i18n rule in AGENTS.md vs hardcoded Spanish, and removing real LogoutButton (+1), open unknowns (+2) = 6 → 5 SP; estimate unchanged by the added app/_layout.tsx)
- Status: approved
- Approved-by: antonicarol, 2026-12-17, /approve-spec
- Validation owner: Toni (Frontend Owner), Antoni Carol per the task

## Context
- `app/(app)/(tabs)/perfil.tsx:1-15` is a placeholder that mounts `ScreenTitle` and the real `LogoutButton` (lines 7-12). `src/features/profile/` does not exist.
- `src/features/auth/LogoutButton.tsx:9` has a comment saying it lives there until the Profile task.
- `src/components/GlassTabBar.integration.test.tsx:54,155-161` expects header "Perfil" and a button "Cerrar sesión" on this route.
- `src/features/discover/discoverSources.test.ts:10` lists `perfil.tsx` in a literal and network scan.
- `src/components/noHardcodedValues.test.ts:57-62` scans `app/(app)/(tabs)/*` via a SCANNED list and LITERALS regexes. Known gaps: opacity 0.45, font weights, string colors.
- Reusable: `MoodFace` (props `v,a,k,color,size`, `src/components/MoodFace.tsx:6-17`); `GlassSurface` and variants (`src/theme/tokens.ts:304-366`); `src/lib/mocks/platforms.ts` (5 platforms; hbo "Max", apple "TV+"); `src/lib/mocks/catalog.ts` (17 titles with `id,title,type,genre,durationLabel,emoji,platforms`); `react-native-svg` 15.16.0 (existing ProfileIcon/SuggestIcon pattern); colors `lavanda`, `texto2`, `texto3`, `violetaDim` exist.
- Fonts: `app/_layout.tsx:1,15` loads only `Sora_400Regular`, `Sora_600SemiBold`, `Sora_800ExtraBold` via `useFonts`; `src/theme/tokens.ts:87-90` `fonts` has `regular`, `semibold`, `extrabold`; `src/theme/tokens.ts:129` `sectionTitle` uses `fonts.semibold` (600). The task needs 700: `Sora_700Bold` ships in the installed `@expo-google-fonts/sora` ^0.4.2 (no new dependency).
- Missing tokens: opacity 0.45 and the border rgba(139,124,246,.45). Tokens go in `src/theme/tokens.ts` (`app/AGENTS.md:43`).
- `useGlassTabBarHeight.ts:14-16` gives the scroll bottom padding for the floating tab bar.
- `jest.setup.tsx` mocks neither expo-router nor fetch; tests mock per file (`LoginScreen.test.tsx:8`). No global svg mock; query `RNSVGSvgView` host nodes.
- Tests are co-located as `src/features/<x>/<Screen>.test.tsx`.

## Scope
**In:**
- `ProfileScreen` in `src/features/profile/`, mounted by `perfil.tsx`, with scroll and tab-bar bottom padding.
- Components `ProfileHeader`, `StatsRow`, `PlatformToggles`, `HistoryList`, `PlanCard`, `SettingsList`.
- `PlatformToggles` and `StatsRow` controlled by props (value + onChange); `ProfileScreen` is the only place with local state.
- `HistoryList` receives `entries`; `ProfileScreen` passes an empty list.
- SVG icons with react-native-svg; new tokens in `src/theme/`.
- Copy constants in one `profileCopy.ts`.
- Tests for the 14 test cases; update the two existing tests the change breaks.

**Out:**
- RevenueCat, real plan data or subscription management.
- Navigation or action on settings rows, the Ajustes pill and Cerrar sesión.
- Connection to Descubre or Sugerir (real stats, history, platforms): task "[App] — Conectar el estado compartido entre Descubre, Sugerir y Perfil".
- Persistence, i18n, E2E.
- Schema, RLS, new dependencies, generated files (`api/`, `postman/`, `database.types.ts`).

## Task data (copied literally)

Title: [App] — Maquetar la vista Perfil con cabecera, stats, plataformas, visto recientemente, plan y ajustes con datos mock

### Valores (MVP, del HTML)
| Elemento | Valor |
|---|---|
| Cabecera | Título Perfil y píldora Ajustes a la derecha (sin acción) |
| Avatar | 62 × 62, MoodFace con v = 0,8, a = 0, k = 1, color #B9AFFF |
| Nombre | Alex Ferrer, Sora 800 19 px; debajo "@alexf · desde 2026" en color.texto.3 |
| Stats | 3 columnas: Valorados, Me encantó, Por ver, todas a 0. Número 22 px 800 lavanda; etiqueta 11 px 600 color.texto.3 |
| Títulos de sección | Mis plataformas, Visto recientemente, Mi plan: 13 px 700 color.texto.2 |
| Plataformas | Las 5 de platforms.ts. Iniciales activas: netflix, prime, disney. Off: opacidad 0,45. On: fondo rgba(139,124,246,.16), borde rgba(139,124,246,.45) |
| Historial vacío | Valora clips en Descubre y aparecerán aquí |
| Item de historial | Thumb 44 × 44 radio 12 (degradado + emoji), título 14 px, meta "Película · Feelgood" 11,5 px, icono de reacción: up = corazón, right = pulgar arriba, left = pulgar girado 180°. Máximo 6 |
| Plan | Feelo Pro • badge Activo; "4,99 €/mes · Se renueva el 12 sep 2026"; "Sugerencias ilimitadas · Sin anuncios · Icono "mi mood"" |
| Ajustes | 5 filas con icono SVG del HTML y chevron ›: Notificaciones, Idioma y región, Privacidad y datos, Gestionar suscripción, Cerrar sesión |

### Props / types (Alcance)
- PlatformToggles y StatsRow controlados por props (valor + onChange); en esta tarea los alimenta estado local de ProfileScreen.
- HistoryList recibe entries: { titleId, reaction: 'up' | 'right' | 'left' }[]; en esta tarea, lista vacía.
- Stats rerender shape (test stats_actualizan_por_props): `{ rated: 3, loved: 1, toWatch: 2 }`.
- Iconos SVG con react-native-svg y tokens en src/theme/.

### Hints
- Dónde encaja: src/features/profile/; perfil.tsx solo monta ProfileScreen.
- Reutilizar: MoodFace de src/components/, GlassSurface, mocks de src/lib/mocks/.
- Props pensadas para el estado compartido: que ProfileScreen sea el único sitio con estado local, para que luego baste con cambiarlo por el store.
- Iconos: copiar los path del HTML a componentes SVG pequeños (the HTML is in `context/design/feelo-app.html`, view #view-perfil).
- Restricciones: TypeScript estricto, sin any, alias @/, tests co-locados, sin dependencias nuevas.
- Zonas de riesgo: scroll con la tab bar flotante (padding inferior), tamaño del avatar con MoodFace.

### Casos de prueba
Happy path:
- render_cabecera — render de ProfileScreen → textos de cabecera y avatar (unit, criterio 1)
- stats_a_cero — render → tres stats con 0 (unit, criterio 2)
- plataformas_iniciales — render → netflix, prime y disney con checked: true; el resto false (unit, criterio 3)
- toggle_plataforma — tocar la cuarta plataforma → checked: true y onChange con 4 plataformas (unit, criterio 3)
- historial_vacio — entries = [] → texto vacío (unit, criterio 4)
- plan_y_ajustes — render → Feelo Pro, Activo, precio y las 5 filas (unit, criterio 6)

Edge cases:
- historial_maximo_6 — 8 entradas → 6 items (unit, criterio 5)
- iconos_por_reaccion — entradas up, right y left → corazón, pulgar arriba y pulgar girado (unit, criterio 5)
- stats_actualizan_por_props — rerender con { rated: 3, loved: 1, toWatch: 2 } → 3, 1 y 2 (unit, criterio 2)
- desactivar_todas — desactivar las 3 activas → ninguna activa, sin error (unit, criterio 3)

Errores y flujos que deben fallar:
- ajustes_no_navegan — tocar cada fila con el router mockeado → no se llama a push (unit, criterio 6)
- entrada_con_id_desconocido — entrada con titleId que no está en el catálogo → se omite sin romper (unit, criterio 5)
- no_hay_peticiones_de_red — render con fetch mockeado → no se llama (unit, criterio 8)
- sin_literales_fuera_de_theme — análisis estático → ningún literal (unit, criterio 8)

## Planned changes
```
app/(app)/(tabs)/perfil.tsx                          # mounts ProfileScreen only; drops ScreenTitle + LogoutButton
src/features/profile/ProfileScreen.tsx               # scroll, bottom padding via useGlassTabBarHeight, sole local state (platforms set, stats, entries=[])
src/features/profile/ProfileHeader.tsx               # title Perfil, Ajustes pill (no action), avatar MoodFace 62x62, name, handle
src/features/profile/StatsRow.tsx                    # 3 columns, props value; a11y "0 Valorados"
src/features/profile/PlatformToggles.tsx             # controlled (value + onChange), role switch, >=44x44 touch
src/features/profile/HistoryList.tsx                 # entries prop, empty text, max 6, skips unknown titleId
src/features/profile/PlanCard.tsx                    # Feelo Pro card, badge Activo, price, features
src/features/profile/SettingsList.tsx                # 5 rows, icon + chevron, no action
src/features/profile/profileCopy.ts                  # Spanish copy constants (no i18n yet)
src/features/profile/icons/*.tsx                     # small SVG components (reaction icons, settings icons, chevron), paths from the HTML
src/features/profile/ProfileScreen.test.tsx          # 14 test cases (components may have co-located tests)
app/_layout.tsx                                      # import Sora_700Bold from @expo-google-fonts/sora and add it to the useFonts call (line 1, 15)
src/theme/tokens.ts                                  # new profile tokens: opacity 0.45, rgba(139,124,246,.45) border, sizes, font sizes/weights; add `bold: 'Sora_700Bold'` to `fonts` (line 87-90); set `sectionTitle` (line 129) to `fonts.bold` so section titles are 13 px 700
src/components/noHardcodedValues.test.ts             # add src/features/profile files to SCANNED; cover opacity/font weights gaps if needed
src/components/GlassTabBar.integration.test.tsx      # lines 54,155-161: update expectations for the new Perfil content
src/features/discover/discoverSources.test.ts        # only if perfil.tsx scan fails after the change
src/features/auth/LogoutButton.tsx                   # untouched file; becomes unused from perfil.tsx (see Risks)
```
No generated files to regenerate. No `jest/` mocks planned: tests mock expo-router and fetch per file.

## Acceptance criteria

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | Cabecera. Dada la pestaña Perfil, entonces se ven Perfil, la píldora Ajustes, el avatar con MoodFace sonriente, Alex Ferrer y @alexf · desde 2026. | render_cabecera |
| 2 | Stats. Entonces se ven Valorados, Me encantó y Por ver con valor 0, y si las props cambian, el número se actualiza. | stats_a_cero, stats_actualizan_por_props |
| 3 | Plataformas. Dadas las 5 plataformas, entonces Netflix, Prime y Disney+ están activas y el resto inactivas con opacidad 0,45. Cuando el usuario toca una, entonces cambia de estado y se llama a onChange con el nuevo conjunto. | plataformas_iniciales, toggle_plataforma, desactivar_todas |
| 4 | Historial vacío. Dado entries = [], entonces se muestra "Valora clips en Descubre y aparecerán aquí". | historial_vacio |
| 5 | Historial con datos. Dadas 8 entradas, entonces se muestran las 6 primeras con thumb, título, meta e icono según la reacción. | historial_maximo_6, iconos_por_reaccion, entrada_con_id_desconocido |
| 6 | Plan y ajustes. Se ven la tarjeta del plan con los textos de la tabla y las 5 filas de ajustes con icono y chevron. Tocar una fila no navega ni falla. | plan_y_ajustes, ajustes_no_navegan |
| 7 | Accesibilidad. Cada toggle tiene accessibilityRole="switch", label con el nombre de la plataforma y accessibilityState.checked. Los stats se anuncian como "0 Valorados". Áreas táctiles ≥ 44 × 44. | plataformas_iniciales (role, label, checked); stats_a_cero (label "0 Valorados"); touch size asserted in toggle test. Manual: VoiceOver |
| 8 | Sin red ni literales. Ningún fichero llama a fetch ni importa Supabase; sin colores ni tamaños literales fuera de src/theme/. | no_hay_peticiones_de_red, sin_literales_fuera_de_theme |

## Risks
- Assumption: i18n. `AGENTS.md:51` says no hardcoded visible text, but the task excludes i18n and `perfil.tsx:4` cites "No i18n yet (Decision 001)". Copy goes as constants in one `profileCopy.ts`. Toni may change it.
- Assumption: logout. The task makes "Cerrar sesión" a non-acting settings row and lists "Cerrar sesión" under Out, so the real `LogoutButton` is removed from `perfil.tsx`. Consequence: the app has no working logout until a later task. `GlassTabBar.integration.test.tsx:54,155-161` expects a "Cerrar sesión" button on this route; the settings row exposes `accessibilityRole="button"` with that label so the lookup may still pass, otherwise the test is updated. Toni may change it.
- Assumption: `entries` keep the task field `titleId`, matched against `id` in `catalog.ts` (catalog has no `titleId`). Toni may change it.
- Assumption: history meta is `<Película|Serie> · <genre>` built from catalog `type` and `genre`; the strings "Película"/"Serie" go in `profileCopy.ts`.
- Assumption: new tokens (opacity 0.45, border rgba(139,124,246,.45), sizes, font weights) are added to `src/theme/tokens.ts` (`app/AGENTS.md:43`); the avatar colour #B9AFFF and the mock texts live in mock/copy files, not in components.
- Assumption: features may not import other features (`app/AGENTS.md:16`), so ProfileScreen must not import from `src/features/auth`; glass only via `GlassSurface`.
- Check: catalog `type` values and the shape of `platforms.ts` ids (netflix, prime, disney) before writing the copy mapping.
- Check: the exact SVG paths and the "mi mood" quotes in `context/design/feelo-app.html` #view-perfil.
- Check: whether `noHardcodedValues.test.ts` LITERALS catch opacity, font weights and string colours; extend it if not (criterion 8).
- Assumption: changing `sectionTitle` to `fonts.bold` also affects any other consumer of that token; the worker greps its usages and reports them. Adding `Sora_700Bold` to `useFonts` is no new dependency (already in `@expo-google-fonts/sora` ^0.4.2). Toni chose this option.
- Stryker 80% gate on mutation (`decisions/0007`, `decisions/0012`): tests must assert behaviour (checked state, onChange payload, 6-item cap).
- Tests do not cover the scroll/tab-bar padding or avatar sizing; manual check against the prototype.
