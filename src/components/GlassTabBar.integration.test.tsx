import { Slot } from 'expo-router'
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library'
import { processColor } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

// Route files can't live in app/ next to a test, so the real tab routes are imported here.
import TabsLayout from '../../app/(app)/(tabs)/_layout'
import DiscoverRoute from '../../app/(app)/(tabs)/index'
import PerfilRoute from '../../app/(app)/(tabs)/perfil'
import SugerirRoute from '../../app/(app)/(tabs)/sugerir'
import { hslString, moodColor } from '@/lib/mood'
import { collectHostNodes } from '@/testing/collectHostNodes'
import { layout } from '@/theme/tokens'

jest.mock('@/lib/supabase', () => ({
  supabase: { auth: { onAuthStateChange: jest.fn(), signOut: jest.fn() } },
}))

// Count Discover mounts to prove a tap on the active tab doesn't remount it.
let discoverMounts = 0
jest.mock('@/features/discover/DiscoverScreen', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react')
  const actual = jest.requireActual<typeof import('@/features/discover/DiscoverScreen')>(
    '@/features/discover/DiscoverScreen',
  )
  return {
    DiscoverScreen: () => {
      useEffect(() => {
        discoverMounts += 1
      }, [])
      return <actual.DiscoverScreen />
    },
  }
})

const BAR_WIDTH = 300
const xOf = (index: number) => (index + 0.5) * (BAR_WIDTH / 3)

// Stands in for app/_layout.tsx (auth guards are covered by routeGuard.test.tsx).
function RootLayout() {
  return (
    <GestureHandlerRootView>
      <Slot />
    </GestureHandlerRootView>
  )
}

const routes = {
  _layout: RootLayout,
  '(app)/(tabs)/_layout': TabsLayout,
  '(app)/(tabs)/index': DiscoverRoute,
  '(app)/(tabs)/sugerir': SugerirRoute,
  '(app)/(tabs)/perfil': PerfilRoute,
}

async function openApp() {
  const router = await renderRouter(routes, { initialUrl: '/' })
  await act(async () => {
    fireEvent(screen.getByTestId('glass-tab-bar'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: BAR_WIDTH, height: 64 } },
    })
  })
  return router
}

async function tapTab(index: number) {
  const controller = createGestureController('glass-tab-bar-pan')
  await act(async () => {
    controller.begin({ x: xOf(index) })
    controller.activate({ x: xOf(index) })
    controller.end({ x: xOf(index) })
  })
}

const tab = (name: string) => screen.getByRole('tab', { name })

/** Sugerir shows the step 0 texts and only the first progress dot on. */
function expectSuggestAtStep0() {
  const first = screen.getByTestId('suggest-step-0')
  expect(first.props.pointerEvents).not.toBe('none')
  expect(within(first).getByText('Paso 1 · Tu momento')).toBeOnTheScreen()
  expect(within(first).getByText('¿Cómo estás ahora mismo?')).toBeOnTheScreen()
  expect(screen.getByTestId('suggest-dot-0')).toHaveStyle({ width: layout.dotActiveWidth })
  for (const k of [1, 2, 3]) {
    expect(screen.getByTestId(`suggest-dot-${k}`)).toHaveStyle({ width: layout.dot })
  }
}

let fetchSpy: jest.SpyInstance

beforeEach(() => {
  discoverMounts = 0
  fetchSpy = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('no network in tests'))
})

afterEach(() => jest.restoreAllMocks())

describe('main tab navigation', () => {
  it('arranque_selecciona_descubre', async () => {
    await openApp()

    expect(tab('Descubre')).toBeSelected()
    expect(screen.getByTestId('clip-title')).toBeOnTheScreen()
  })

  it('tap_en_sugerir_navega', async () => {
    const router = await openApp()

    await tapTab(1)

    expect(await screen.findByRole('header', { name: 'Sugerir' })).toBeOnTheScreen()
    expect(tab('Sugerir')).toBeSelected()
    expect(router.getPathname()).toBe('/sugerir')
  })

  it('tap_en_perfil_navega', async () => {
    const router = await openApp()

    await tapTab(2)

    expect(tab('Perfil')).toBeSelected()
    expect(router.getPathname()).toBe('/perfil')
    expect(screen.getByRole('header', { name: 'Perfil' })).toBeOnTheScreen()
  })

  it('tap_en_descubre_vuelve_a_la_home', async () => {
    const router = await openApp()

    await tapTab(2)
    await tapTab(0)

    expect(tab('Descubre')).toBeSelected()
    expect(router.getPathname()).toBe('/')
    expect(screen.getByTestId('clip-title')).toBeOnTheScreen()
  })

  it('tap_en_la_activa_no_renavega', async () => {
    const router = await openApp()
    expect(discoverMounts).toBe(1)

    await tapTab(0)

    expect(router.getPathname()).toBe('/')
    expect(discoverMounts).toBe(1)
  })

  it('la_ruta_descubre_solo_renderiza_discover', async () => {
    await openApp()

    expect(screen.getByTestId('discover-header')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull()
  })

  it('perfil_tiene_el_titulo_y_el_boton_de_cerrar_sesion', async () => {
    await openApp()

    await tapTab(2)

    expect(screen.getByRole('header', { name: 'Perfil' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeOnTheScreen()
  })

  // Reviewer decision 1: checked at step 0 only (no UI control advances the flow yet).
  it('estado_se_conserva_al_cambiar_de_pestana', async () => {
    await openApp()
    await tapTab(1)
    expectSuggestAtStep0()

    await tapTab(2)
    expect(tab('Perfil')).toBeSelected()
    await tapTab(1)

    expect(tab('Sugerir')).toBeSelected()
    expectSuggestAtStep0()
  })

  it('no_hay_peticiones_de_red', async () => {
    await openApp()

    await tapTab(1)
    await tapTab(2)
    await tapTab(0)

    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

// Ambient light: mounted once by the tabs layout, behind every tab and the tab bar.
const light = () => screen.getByTestId('ambient-light')

/** Colours the light draws now: [amb1, amb2]. */
const lightColors = () =>
  collectHostNodes(light().toJSON(), 'RNSVGCircle').map((circle) => (circle.props.fill as { payload?: unknown }).payload)

const GRID = 300
const PAD = layout.moodGrid.pad
const pointOf = (v: number, a: number) => ({
  x: PAD + ((v + 1) / 2) * (GRID - 2 * PAD),
  y: PAD + (1 - (a + 1) / 2) * (GRID - 2 * PAD),
})

/** Lays out the mood grid and touches it where the mood (v, a) sits. */
async function touchMood(v: number, a: number) {
  await act(async () => {
    fireEvent(screen.getByTestId('mood-grid'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: GRID, height: GRID } },
    })
  })
  const { x, y } = pointOf(v, a)
  await act(async () => {
    const controller = createGestureController('mood-grid-pan')
    controller.begin({ x, y })
    controller.fail({ x, y })
  })
}

describe('ambient light in the tabs', () => {
  it('una_sola_luz_detras_de_las_pestanas', async () => {
    await openApp()

    expect(screen.getAllByTestId('ambient-light')).toHaveLength(1)
    expect(light().props.pointerEvents).toBe('none')
    // First child of the layout: drawn before (behind) the tab scenes and the tab bar.
    const layoutRoot = light().parent
    const [first] = layoutRoot?.children ?? []
    expect(typeof first === 'string' ? null : first?.props.testID).toBe('ambient-light')
    expect(layoutRoot && within(layoutRoot).getByTestId('glass-tab-bar')).toBeOnTheScreen()
  })

  it('luz_no_intercepta_toques', async () => {
    const router = await openApp()

    await tapTab(1)

    expect(light().props.pointerEvents).toBe('none')
    expect(tab('Sugerir')).toBeSelected()
    expect(router.getPathname()).toBe('/sugerir')
  })

  it('color_se_mantiene_entre_pestanas', async () => {
    await openApp()
    await tapTab(1)

    await touchMood(-0.6, -0.6)
    const expected = processColor(hslString(moodColor(-0.6, -0.6).hsl))
    const set = lightColors()
    expect(set[0]).toBe(expected)

    await tapTab(2)
    expect(tab('Perfil')).toBeSelected()
    expect(lightColors()).toEqual(set)

    await tapTab(0)
    expect(tab('Descubre')).toBeSelected()
    expect(lightColors()).toEqual(set)
  })
})
