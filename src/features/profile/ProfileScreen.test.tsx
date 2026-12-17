import { fireEvent, render, screen, within } from '@testing-library/react-native'
import { router } from 'expo-router'
import { StyleSheet } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import * as MoodFaceModule from '@/components/MoodFace'
import { HistoryList, type HistoryEntry } from '@/features/profile/HistoryList'
import { PlatformToggles } from '@/features/profile/PlatformToggles'
import { ProfileScreen } from '@/features/profile/ProfileScreen'
import { StatsRow } from '@/features/profile/StatsRow'
import { collectHostNodes } from '@/testing/collectHostNodes'
import { readSourceFiles } from '@/testing/readSourceFiles'

jest.mock('expo-router', () => {
  const push = jest.fn()
  const navigate = jest.fn()
  const replace = jest.fn()
  return { router: { push, navigate, replace }, useRouter: () => ({ push, navigate, replace }) }
})

// Task data "Valores (MVP, del HTML)", copied literally.
const HEADER = { title: 'Perfil', pill: 'Ajustes', name: 'Alex Ferrer', handle: '@alexf · desde 2026' }
const AVATAR = { v: 0.8, a: 0, k: 1, color: '#B9AFFF', size: 62 }
const STATS = ['Valorados', 'Me encantó', 'Por ver']
// The 5 platforms of platforms.ts, in order; netflix, prime and disney start active.
const PLATFORMS = ['Netflix', 'Prime', 'Disney+', 'Max', 'TV+']
const ACTIVE = ['Netflix', 'Prime', 'Disney+']
const OFF_OPACITY = 0.45
const EMPTY_HISTORY = 'Valora clips en Descubre y aparecerán aquí'
const PLAN = {
  name: 'Feelo Pro',
  badge: 'Activo',
  price: '4,99 €/mes · Se renueva el 12 sep 2026',
  features: 'Sugerencias ilimitadas · Sin anuncios · Icono "mi mood"',
}
const SETTINGS = ['Notificaciones', 'Idioma y región', 'Privacidad y datos', 'Gestionar suscripción', 'Cerrar sesión']
const CHEVRON = '›'
const TOUCH = 44
const THUMB = { size: 44, radius: 12 }
const MAX_HISTORY = 6
const SECTION_TITLES = ['Mis plataformas', 'Visto recientemente', 'Mi plan']
// Sora at weight 700, as shipped by @expo-google-fonts/sora.
const SECTION_TITLE_FONT = 'Sora_700Bold'

// Reaction icons, path data copied from the HTML (#view-perfil, REACT_ICON).
const HEART_PATH = 'M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z'
const THUMB_PATH =
  'M4 10h3v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zm5 0l3.5-6.5a1.5 1.5 0 0 1 2.8.9L14.5 9H19a2 2 0 0 1 2 2.3l-1.2 6.5A2.5 2.5 0 0 1 17.3 20H9z'

const toggle = (name: string) => screen.getByRole('switch', { name })
const items = () => screen.queryAllByTestId('history-item')
const pathsIn = (element: ReturnType<typeof screen.getByTestId>) =>
  collectHostNodes(element.toJSON(), 'RNSVGPath').map((path) => path.props.d as string)
const svgsIn = (element: ReturnType<typeof screen.getByTestId>) => collectHostNodes(element.toJSON(), 'RNSVGSvgView')

// In the app, expo-router provides the safe area the tab bar height reads.
const renderScreen = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <ProfileScreen />
    </SafeAreaProvider>,
  )

let fetchSpy: jest.SpyInstance

beforeEach(() => {
  jest.clearAllMocks()
  fetchSpy = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('no network in tests'))
})

afterEach(() => jest.restoreAllMocks())

describe('ProfileScreen', () => {
  it('render_cabecera', async () => {
    const moodFace = jest.spyOn(MoodFaceModule, 'MoodFace')
    await renderScreen()

    expect(screen.getByRole('header', { name: HEADER.title })).toBeOnTheScreen()
    expect(screen.getByText(HEADER.pill)).toBeOnTheScreen()
    expect(screen.getByText(HEADER.name)).toBeOnTheScreen()
    expect(screen.getByText(HEADER.handle)).toBeOnTheScreen()
    // Avatar: a smiling MoodFace, 62 × 62.
    expect(moodFace).toHaveBeenCalled()
    expect(moodFace.mock.calls[0][0]).toEqual(AVATAR)
    expect(svgsIn(screen.getByTestId('profile-avatar'))).toHaveLength(1)
  })

  it('titulos_de_seccion', async () => {
    await renderScreen()

    // Task data "Títulos de sección": Mis plataformas, Visto recientemente, Mi plan: 13 px 700.
    for (const title of SECTION_TITLES) {
      expect(screen.getByText(title)).toHaveStyle({ fontFamily: SECTION_TITLE_FONT, fontSize: 13 })
    }
  })

  it('stats_a_cero', async () => {
    await renderScreen()

    for (const label of STATS) {
      const stat = screen.getByLabelText(`0 ${label}`)
      expect(within(stat).getByText('0')).toBeOnTheScreen()
      expect(within(stat).getByText(label)).toBeOnTheScreen()
    }
  })

  it('plataformas_iniciales', async () => {
    await renderScreen()

    expect(screen.getAllByRole('switch')).toHaveLength(PLATFORMS.length)
    for (const name of PLATFORMS) {
      const on = ACTIVE.includes(name)
      expect(toggle(name).props.accessibilityState).toMatchObject({ checked: on })
      if (on) expect(toggle(name)).not.toHaveStyle({ opacity: OFF_OPACITY })
      else expect(toggle(name)).toHaveStyle({ opacity: OFF_OPACITY })
    }
  })

  it('toggle_plataforma', async () => {
    await renderScreen()

    await fireEvent.press(toggle(PLATFORMS[3]))

    expect(toggle(PLATFORMS[3]).props.accessibilityState).toMatchObject({ checked: true })
    expect(toggle(PLATFORMS[3])).not.toHaveStyle({ opacity: OFF_OPACITY })
    expect(toggle(PLATFORMS[4]).props.accessibilityState).toMatchObject({ checked: false })
    // Touch area ≥ 44 × 44.
    for (const name of PLATFORMS) {
      const style = StyleSheet.flatten(toggle(name).props.style) as { minWidth?: number; minHeight?: number }
      expect(style.minWidth).toBeGreaterThanOrEqual(TOUCH)
      expect(style.minHeight).toBeGreaterThanOrEqual(TOUCH)
    }
  })

  it('toggle_plataforma llama a onChange con 4 plataformas', async () => {
    const onChange = jest.fn()
    await render(<PlatformToggles value={['netflix', 'prime', 'disney']} onChange={onChange} />)

    await fireEvent.press(toggle(PLATFORMS[3]))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(['netflix', 'prime', 'disney', 'hbo'])
    // Controlled: nothing changes until the parent passes the new value.
    expect(toggle(PLATFORMS[3]).props.accessibilityState).toMatchObject({ checked: false })
  })

  it('historial_vacio', async () => {
    await renderScreen()

    expect(screen.getByText(EMPTY_HISTORY)).toBeOnTheScreen()
    expect(items()).toHaveLength(0)
  })

  it('historial_vacio con entries = []', async () => {
    await render(<HistoryList entries={[]} />)

    expect(screen.getByText(EMPTY_HISTORY)).toBeOnTheScreen()
    expect(items()).toHaveLength(0)
  })

  it('plan_y_ajustes', async () => {
    await renderScreen()

    expect(screen.getByText(PLAN.name)).toBeOnTheScreen()
    expect(screen.getByText(PLAN.badge)).toBeOnTheScreen()
    expect(screen.getByText(PLAN.price)).toBeOnTheScreen()
    expect(screen.getByText(PLAN.features)).toBeOnTheScreen()

    const rows = screen.getAllByTestId('settings-row')
    expect(rows).toHaveLength(SETTINGS.length)
    SETTINGS.forEach((label, index) => {
      const row = screen.getByRole('button', { name: label })
      expect(row).toBe(rows[index])
      expect(within(row).getByText(label)).toBeOnTheScreen()
      expect(within(row).getByText(CHEVRON)).toBeOnTheScreen()
      expect(svgsIn(row)).toHaveLength(1)
    })
  })

  it('historial_maximo_6', async () => {
    const ids = ['ted-lasso', 'intensamente-2', 'brooklyn-99', 'superbad', 'the-bear', 'her', 'dark', 'el-hoyo']
    const entries: HistoryEntry[] = ids.map((titleId) => ({ titleId, reaction: 'right' }))
    await render(<HistoryList entries={entries} />)

    expect(items()).toHaveLength(MAX_HISTORY)
    expect(screen.getByText('Ted Lasso')).toBeOnTheScreen()
    expect(screen.getByText('Her')).toBeOnTheScreen()
    expect(screen.queryByText('Dark')).toBeNull()
    expect(screen.queryByText('El hoyo')).toBeNull()
    expect(screen.queryByText(EMPTY_HISTORY)).toBeNull()
  })

  it('iconos_por_reaccion', async () => {
    const entries: HistoryEntry[] = [
      { titleId: 'intensamente-2', reaction: 'up' },
      { titleId: 'ted-lasso', reaction: 'right' },
      { titleId: 'dark', reaction: 'left' },
    ]
    await render(<HistoryList entries={entries} />)

    const [up, right, left] = items()
    expect(pathsIn(up)).toEqual([HEART_PATH])
    expect(pathsIn(right)).toEqual([THUMB_PATH])
    expect(pathsIn(left)).toEqual([THUMB_PATH])

    const rotation = (item: typeof up) => within(item).getByTestId('history-reaction')
    expect(rotation(left)).toHaveStyle({ transform: [{ rotate: '180deg' }] })
    expect(rotation(right)).not.toHaveStyle({ transform: [{ rotate: '180deg' }] })
    expect(rotation(up)).not.toHaveStyle({ transform: [{ rotate: '180deg' }] })

    // Thumb, title and meta of each item.
    expect(within(up).getByText('Intensamente 2')).toBeOnTheScreen()
    expect(within(up).getByText('Película · Feelgood')).toBeOnTheScreen()
    expect(within(right).getByText('Serie · Feelgood')).toBeOnTheScreen()
    const thumb = within(up).getByTestId('history-thumb')
    expect(thumb).toHaveStyle({ width: THUMB.size, height: THUMB.size, borderRadius: THUMB.radius })
    expect(within(thumb).getByText('🌈')).toBeOnTheScreen()
  })

  it('stats_actualizan_por_props', async () => {
    await render(<StatsRow value={{ rated: 0, loved: 0, toWatch: 0 }} />)
    expect(screen.getByLabelText('0 Valorados')).toBeOnTheScreen()

    await screen.rerender(<StatsRow value={{ rated: 3, loved: 1, toWatch: 2 }} />)

    expect(screen.getByLabelText('3 Valorados')).toBeOnTheScreen()
    expect(screen.getByLabelText('1 Me encantó')).toBeOnTheScreen()
    expect(screen.getByLabelText('2 Por ver')).toBeOnTheScreen()
    expect(within(screen.getByLabelText('3 Valorados')).getByText('3')).toBeOnTheScreen()
    expect(screen.queryByLabelText('0 Valorados')).toBeNull()
  })

  it('desactivar_todas', async () => {
    await renderScreen()

    for (const name of ACTIVE) {
      await fireEvent.press(toggle(name))
    }

    for (const name of PLATFORMS) {
      expect(toggle(name).props.accessibilityState).toMatchObject({ checked: false })
      expect(toggle(name)).toHaveStyle({ opacity: OFF_OPACITY })
    }
  })

  it('desactivar_todas llama a onChange con un conjunto vacío', async () => {
    const onChange = jest.fn()
    await render(<PlatformToggles value={['netflix']} onChange={onChange} />)

    await fireEvent.press(toggle('Netflix'))

    expect(onChange).toHaveBeenCalledWith([])
  })

  it('ajustes_no_navegan', async () => {
    await renderScreen()

    for (const label of SETTINGS) {
      await fireEvent.press(screen.getByRole('button', { name: label }))
    }

    expect(router.push).not.toHaveBeenCalled()
    expect(router.navigate).not.toHaveBeenCalled()
    expect(router.replace).not.toHaveBeenCalled()
    expect(screen.getByRole('header', { name: HEADER.title })).toBeOnTheScreen()
  })

  it('entrada_con_id_desconocido', async () => {
    const entries: HistoryEntry[] = [
      { titleId: 'no-existe', reaction: 'up' },
      { titleId: 'dark', reaction: 'right' },
    ]
    await render(<HistoryList entries={entries} />)

    expect(items()).toHaveLength(1)
    expect(screen.getByText('Dark')).toBeOnTheScreen()
    expect(screen.getByText('Serie · Thriller')).toBeOnTheScreen()
  })

  it('no_hay_peticiones_de_red', async () => {
    await renderScreen()

    await fireEvent.press(toggle(PLATFORMS[4]))
    await fireEvent.press(screen.getByRole('button', { name: SETTINGS[0] }))

    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

// Criterion 8: every colour, size, opacity and weight of the Profile view comes from src/theme/.
const PROFILE_DIR = 'src/features/profile/'
const ROUTE = 'app/(app)/(tabs)/perfil.tsx'

const LITERALS: [string, RegExp][] = [
  ['hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['radius', /[rR]adius\s*:\s*-?\d/],
  ['duration', /duration\s*:\s*\d/],
  ['delay', /delay\s*:\s*\d/],
  [
    'size',
    /(?<![.\w])(width|height|minWidth|minHeight|maxWidth|maxHeight|fontSize|lineHeight|letterSpacing|gap|padding\w*|margin\w*|top|bottom|left|right|offset[XY]|translate[XY]|scale|size)\s*[:=]\s*\{?\s*-?(?!0(?![.\d]))\d/,
  ],
  ['opacity', /(?<![.\w])opacity\s*[:=]\s*\{?\s*\d*\.\d/],
  ['font weight', /fontWeight\s*:/],
  ['rotation', /rotate\s*:\s*['"]/],
]

const profileSources = () =>
  readSourceFiles(PROFILE_DIR, 'app/(app)/(tabs)').filter(
    (file) => (file.path.startsWith(PROFILE_DIR) && !/\.test\.tsx?$/.test(file.path)) || file.path === ROUTE,
  )

describe('profile sources', () => {
  it('sin_literales_fuera_de_theme', () => {
    const files = profileSources()
    expect(files.map((file) => file.path)).toEqual(
      expect.arrayContaining([
        ROUTE,
        `${PROFILE_DIR}ProfileScreen.tsx`,
        `${PROFILE_DIR}ProfileHeader.tsx`,
        `${PROFILE_DIR}StatsRow.tsx`,
        `${PROFILE_DIR}PlatformToggles.tsx`,
        `${PROFILE_DIR}HistoryList.tsx`,
        `${PROFILE_DIR}PlanCard.tsx`,
        `${PROFILE_DIR}SettingsList.tsx`,
        `${PROFILE_DIR}profileCopy.ts`,
      ]),
    )

    const offences = files.flatMap((file) =>
      LITERALS.filter(([, pattern]) => pattern.test(file.content)).map(([kind]) => `${file.path}: ${kind}`),
    )
    expect(offences).toEqual([])

    const network = files.filter((file) => /@\/lib\/supabase|\bfetch\(/.test(file.content)).map((file) => file.path)
    expect(network).toEqual([])
  })
})
