import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'
import * as Reanimated from 'react-native-reanimated'

import * as MoodFaceModule from '@/components/MoodFace'
import { MoodGrid } from '@/features/suggest/MoodGrid'
import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import type { Mood } from '@/features/suggest/useSuggestFlow'
import { AmbientProvider } from '@/hooks/useAmbient'
import { hexToHsl, hslString, moodColor } from '@/lib/mood'
import { colors, layout, motion } from '@/theme/tokens'

const GRID = 300
const HALF_BUBBLE = layout.moodGrid.bubble / 2
const PAN = 'mood-grid-pan'
const CONFIRM = 'Este es mi mood'

// Accessible zones table of the spec: rows a = 0.66, 0, -0.66; columns v = -0.66, 0, 0.66.
const ZONE_WORDS = [
  'Estresado',
  'Con energía',
  'Eufórico',
  'Algo bajo',
  'Neutro',
  'Contento',
  'De bajón',
  'Sin energía',
  'En paz',
]

async function layoutGrid() {
  await act(async () => {
    fireEvent(screen.getByTestId('mood-grid'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: GRID, height: GRID } },
    })
  })
}

async function renderGrid(mood: Mood = { v: 0, a: 0 }) {
  const onConfirm = jest.fn()
  await render(
    <GestureHandlerRootView>
      <AmbientProvider>
        <MoodGrid mood={mood} onConfirm={onConfirm} />
      </AmbientProvider>
    </GestureHandlerRootView>,
  )
  await layoutGrid()
  return { onConfirm }
}

const pan = () => createGestureController(PAN)

/** A still finger: the pan begins where it touches and fails on release (it never moved). */
async function touch(x: number, y: number) {
  await act(async () => {
    const controller = pan()
    controller.begin({ x, y })
    controller.fail({ x, y })
  })
}

/** Begins a drag at `from`, moves to `to` and keeps the finger down (no END). */
async function dragTo(from: [number, number], to: [number, number]) {
  const controller = pan()
  await act(async () => {
    controller.begin({ x: from[0], y: from[1] })
    controller.activate({ x: from[0], y: from[1] })
    controller.update({ x: to[0], y: to[1] })
  })
  return controller
}

function bubbleCentre() {
  const transform = StyleSheet.flatten(screen.getByTestId('mood-bubble').props.style).transform as
    | Record<string, number>[]
    | undefined
  const translate = Object.assign({}, ...(transform ?? [])) as { translateX?: number; translateY?: number }
  return { x: (translate.translateX ?? NaN) + HALF_BUBBLE, y: (translate.translateY ?? NaN) + HALF_BUBBLE }
}

function expectBubbleAt(x: number, y: number) {
  const centre = bubbleCentre()
  expect(centre.x).toBeCloseTo(x, 6)
  expect(centre.y).toBeCloseTo(y, 6)
}

const pill = () => screen.getByTestId('mood-pill')

function pillScale() {
  const transform = StyleSheet.flatten(pill().props.style).transform as Record<string, number>[] | undefined
  const scale = transform?.find((entry) => 'scale' in entry)?.scale
  return scale ?? 1
}

async function confirm() {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: CONFIRM }))
  })
}

const zones = () => within(screen.getByTestId('mood-zones')).getAllByRole('button')

afterEach(() => jest.restoreAllMocks())

describe('MoodGrid', () => {
  it('arranca_neutro_en_el_centro', async () => {
    await renderGrid()

    expect(pill()).toHaveTextContent('Neutro')
    expectBubbleAt(GRID / 2, GRID / 2)
  })

  it('color_inicial_es_violeta', async () => {
    const face = jest.spyOn(MoodFaceModule, 'MoodFace')
    const neutral = hexToHsl(colors.violeta)

    await renderGrid()

    expect(moodColor(0, 0)).toEqual({ k: 0, hsl: neutral })
    expect(face).toHaveBeenCalled()
    const props = face.mock.calls[face.mock.calls.length - 1]![0]
    expect(props).toMatchObject({ k: 0, color: hslString(neutral) })
  })

  it('toque_calcula_v_y_a', async () => {
    const { onConfirm } = await renderGrid()

    await touch(216, 84)

    expectBubbleAt(216, 84)
    expect(pill()).toHaveTextContent('Eufórico')
    await confirm()
    expect(onConfirm).toHaveBeenCalledWith({ v: 0.62, a: 0.62 })
  })

  it('arrastre_actualiza_en_continuo', async () => {
    const face = jest.spyOn(MoodFaceModule, 'MoodFace')
    await renderGrid()

    await dragTo([150, 150], [60, 240])

    expectBubbleAt(60, 240)
    expect(pill()).toHaveTextContent('De bajón')
    // The face follows the drag too: last render at the dragged-to mood, fully formed.
    expect(face.mock.calls[face.mock.calls.length - 1]![0]).toMatchObject({ v: -0.85, a: -0.85, k: 1 })
  })

  it('toque_fuera_queda_en_el_borde', async () => {
    const { onConfirm } = await renderGrid()

    await touch(-20, 400)

    const { pad } = layout.moodGrid
    expectBubbleAt(pad, GRID - pad)
    await confirm()
    expect(onConfirm).toHaveBeenCalledWith({ v: -1, a: -1 })
  })

  it('zona_accesible_coloca_la_burbuja', async () => {
    const { onConfirm } = await renderGrid()

    await act(async () => {
      fireEvent(screen.getByRole('button', { name: 'En paz' }), 'accessibilityAction', {
        nativeEvent: { actionName: 'activate' },
      })
    })

    expect(pill()).toHaveTextContent('En paz')
    const { pad } = layout.moodGrid
    const span = GRID - 2 * pad
    expectBubbleAt(pad + ((0.66 + 1) / 2) * span, pad + (1 - (-0.66 + 1) / 2) * span)
    await confirm()
    expect(onConfirm).toHaveBeenCalledWith({ v: 0.66, a: -0.66 })
  })

  it('nueve_zonas_accesibles', async () => {
    await renderGrid()

    const all = zones()
    expect(all).toHaveLength(9)
    expect(all.map((zone) => zone.props.accessibilityLabel)).toEqual(ZONE_WORDS)
    for (const zone of all) {
      expect(zone.props.accessibilityRole).toBe('button')
    }
  })

  it('bump_solo_si_cambia_la_palabra', async () => {
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    await renderGrid()
    withTiming.mockClear()
    const bumps = () => withTiming.mock.calls.filter(([target]) => target === motion.bump.scale)

    // Neutro → Eufórico: one bump. Second touch is still Eufórico: no new bump.
    await touch(216, 84)
    await touch(230, 60)

    expect(pill()).toHaveTextContent('Eufórico')
    expect(bumps()).toHaveLength(1)
    expect(bumps()[0]![1]).toMatchObject({ duration: motion.bump.duration })
  })

  it('reduce_motion_sin_bump', async () => {
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true)
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    await renderGrid()
    expect(pillScale()).toBe(1)

    await touch(216, 84)
    expect(pill()).toHaveTextContent('Eufórico')
    expect(pillScale()).toBe(1)

    await touch(60, 240)
    expect(pill()).toHaveTextContent('De bajón')
    expect(pillScale()).toBe(1)
    expect(withTiming.mock.calls.filter(([target]) => target === motion.bump.scale)).toHaveLength(0)
  })

  it('gesto_cancelado_mantiene_la_ultima_posicion', async () => {
    const { onConfirm } = await renderGrid()

    const controller = await dragTo([150, 150], [60, 240])
    await act(async () => controller.cancel())

    expectBubbleAt(60, 240)
    expect(pill()).toHaveTextContent('De bajón')
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('sin_confirmar_no_avanza', async () => {
    const { onConfirm } = await renderGrid()
    await touch(216, 84)
    const controller = await dragTo([216, 84], [60, 240])
    await act(async () => controller.end({ x: 60, y: 240 }))
    expect(onConfirm).not.toHaveBeenCalled()
    await screen.unmount()

    // Same through the whole screen: moving the bubble alone leaves the flow on step 1.
    await render(
      <GestureHandlerRootView>
        <AmbientProvider>
          <SuggestScreen />
        </AmbientProvider>
      </GestureHandlerRootView>,
    )
    await layoutGrid()
    await touch(216, 84)

    expect(screen.getByTestId('suggest-step-0').props.pointerEvents).not.toBe('none')
    expect(screen.getByTestId('suggest-step-1').props.pointerEvents).toBe('none')
  })

  it('no_hay_peticiones_de_red', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.reject(new Error('no network')))
    await renderGrid()

    for (const [x, y] of [
      [216, 84],
      [60, 240],
      [-20, 400],
      [150, 150],
      [300, 0],
    ] as const) {
      await touch(x, y)
    }

    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
