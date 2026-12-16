import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { processColor, StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'
import * as Reanimated from 'react-native-reanimated'

import { AmbientLight } from '@/components/AmbientLight'
import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import * as StageModule from '@/features/suggest/SuggestStage'
import * as FlowModule from '@/features/suggest/useSuggestFlow'
import type { Format, Intent, Mood, SuggestFlow } from '@/features/suggest/useSuggestFlow'
import * as AmbientModule from '@/hooks/useAmbient'
import { hslString, moodColor, moodHSL } from '@/lib/mood'
import { collectHostNodes } from '@/testing/collectHostNodes'
import { colors, layout } from '@/theme/tokens'

const DOT_ON = { width: layout.dotActiveWidth, backgroundColor: colors.lavanda }
const DOT_OFF = { width: layout.dot, backgroundColor: colors.dotOff }

/** The app around the screen: gesture root, ambient provider and the light behind it. */
function App({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView>
      <AmbientModule.AmbientProvider>
        {(ambient) => (
          <>
            <AmbientLight colors={ambient} />
            {children}
          </>
        )}
      </AmbientModule.AmbientProvider>
    </GestureHandlerRootView>
  )
}

/** The light's colour transitions: withTiming calls towards an HSL colour (dots tween hex and rgba). */
const isLightTransition = ([target]: unknown[]) => typeof target === 'string' && target.startsWith('hsl')

/** Colours the light draws now: [amb1, amb2]. */
const lightColors = () =>
  collectHostNodes(screen.getByTestId('ambient-light').toJSON(), 'RNSVGCircle').map(
    (circle) => (circle.props.fill as { payload?: unknown }).payload,
  )

describe('SuggestScreen (header + stage + flow)', () => {
  it('arranca_en_el_paso_0', async () => {
    await render(<SuggestScreen />, { wrapper: App })

    const first = screen.getByTestId('suggest-step-0')
    expect(first.props.pointerEvents).not.toBe('none')
    expect(StyleSheet.flatten(first.props.style).opacity).toBe(1)
    expect(within(first).getByText('Paso 1 · Tu momento')).toBeOnTheScreen()
    expect(within(first).getByText('¿Cómo estás ahora mismo?')).toBeOnTheScreen()

    expect(screen.getByTestId('suggest-dot-0')).toHaveStyle(DOT_ON)
    for (const k of [1, 2, 3]) {
      expect(screen.getByTestId(`suggest-dot-${k}`)).toHaveStyle(DOT_OFF)
    }
  })
})

// Mood grid (step 1) wired to the real flow.
const GRID = 300
const PAD = layout.moodGrid.pad
const SPAN = GRID - 2 * PAD
const HALF_BUBBLE = layout.moodGrid.bubble / 2
/** Grid point of a mood (inverse of the task's position → values formulas). */
const pointOf = (v: number, a: number) => ({ x: PAD + ((v + 1) / 2) * SPAN, y: PAD + (1 - (a + 1) / 2) * SPAN })

/** Renders SuggestScreen with its real flow, exposing the flow and a spy on confirmMood. */
async function renderScreen() {
  const useSuggestFlow = FlowModule.useSuggestFlow
  const flow: { current: SuggestFlow | null } = { current: null }
  const confirmMood = jest.fn<void, [Mood]>()
  jest.spyOn(FlowModule, 'useSuggestFlow').mockImplementation(() => {
    const real = useSuggestFlow()
    confirmMood.mockImplementation(real.confirmMood)
    flow.current = { ...real, confirmMood }
    return flow.current
  })

  await render(
    <App>
      <SuggestScreen />
    </App>,
  )
  await act(async () => {
    fireEvent(screen.getByTestId('mood-grid'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: GRID, height: GRID } },
    })
  })
  return { flow, confirmMood }
}

async function touch({ x, y }: { x: number; y: number }) {
  await act(async () => {
    const controller = createGestureController('mood-grid-pan')
    controller.begin({ x, y })
    controller.fail({ x, y })
  })
}

async function confirmMoodOnScreen() {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Este es mi mood' }))
  })
}

function expectBubbleAt({ x, y }: { x: number; y: number }) {
  const transform = StyleSheet.flatten(screen.getByTestId('mood-bubble').props.style).transform as
    | Record<string, number>[]
    | undefined
  const translate = Object.assign({}, ...(transform ?? [])) as { translateX?: number; translateY?: number }
  expect((translate.translateX ?? NaN) + HALF_BUBBLE).toBeCloseTo(x, 6)
  expect((translate.translateY ?? NaN) + HALF_BUBBLE).toBeCloseTo(y, 6)
}

const isActive = (n: number) => screen.getByTestId(`suggest-step-${n}`).props.pointerEvents !== 'none'

describe('SuggestScreen (mood grid + flow)', () => {
  afterEach(() => jest.restoreAllMocks())

  it('confirmar_llama_a_confirm_mood', async () => {
    const { flow, confirmMood } = await renderScreen()

    await touch(pointOf(0.4, -0.2))
    await confirmMoodOnScreen()

    expect(confirmMood).toHaveBeenCalledTimes(1)
    expect(confirmMood).toHaveBeenCalledWith({ v: 0.4, a: -0.2 })
    expect(flow.current?.state.step).toBe(1)
    expect(isActive(1)).toBe(true)
    expect(isActive(0)).toBe(false)
  })

  it('redo_mood_restaura_la_posicion', async () => {
    const { flow } = await renderScreen()
    await touch(pointOf(0.4, -0.2))
    await confirmMoodOnScreen()

    await act(async () => flow.current?.chooseIntent('repair'))
    await act(async () => flow.current?.chooseFormat('series'))
    await act(async () => flow.current?.confirmTime(90))
    await act(async () => flow.current?.redoMood())

    expect(flow.current?.state.step).toBe(0)
    expect(isActive(0)).toBe(true)
    expectBubbleAt(pointOf(0.4, -0.2))
    expect(screen.getByTestId('mood-pill')).toHaveTextContent('Contento')
  })

  it('restart_vuelve_al_centro', async () => {
    const { flow } = await renderScreen()
    await touch(pointOf(0.4, -0.2))
    await confirmMoodOnScreen()

    await act(async () => flow.current?.restart())

    expect(flow.current?.state.step).toBe(0)
    expect(isActive(0)).toBe(true)
    expectBubbleAt({ x: GRID / 2, y: GRID / 2 })
    expect(screen.getByTestId('mood-pill')).toHaveTextContent('Neutro')
  })
})

describe('SuggestScreen (mood grid + ambient light)', () => {
  afterEach(() => jest.restoreAllMocks())

  it('grid_actualiza_la_luz', async () => {
    const useAmbient = AmbientModule.useAmbient
    const setAmbient = jest.fn<void, Parameters<AmbientModule.Ambient['setAmbient']>>()
    jest.spyOn(AmbientModule, 'useAmbient').mockImplementation(() => {
      const real = useAmbient()
      setAmbient.mockImplementation(real.setAmbient)
      return { ...real, setAmbient }
    })
    await renderScreen()
    const withTiming = jest.spyOn(Reanimated, 'withTiming')

    await touch(pointOf(-0.6, -0.6))

    expect(setAmbient).toHaveBeenLastCalledWith(moodColor(-0.6, -0.6).hsl)
    // The light takes the new colour with the normal 1.2 s transition.
    const [h, s, l] = moodColor(-0.6, -0.6).hsl
    expect(lightColors()[0]).toBe(processColor(hslString([h, s, l])))
    const colourTransitions = withTiming.mock.calls.filter(isLightTransition)
    expect(colourTransitions).not.toHaveLength(0)
    for (const [, config] of colourTransitions) {
      expect(config).toMatchObject({ duration: 1200 })
    }
  })

  it('restart_resetea_la_luz', async () => {
    const stage = jest.spyOn(StageModule, 'SuggestStage')
    await renderScreen()
    const initial = lightColors()
    await touch(pointOf(0.4, -0.2))
    await confirmMoodOnScreen()
    expect(lightColors()).not.toEqual(initial)

    // restart as the stage (the flow's UI) receives it.
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    const restart = stage.mock.calls[stage.mock.calls.length - 1]![0].flow.restart
    await act(async () => restart())

    expect(screen.getByTestId('suggest-step-0').props.pointerEvents).not.toBe('none')
    expect(lightColors()).toEqual([processColor('hsl(250, 85%, 73%)'), processColor('hsl(280, 68%, 43.8%)')])
    const colourTransitions = withTiming.mock.calls.filter(isLightTransition)
    expect(colourTransitions).not.toHaveLength(0)
    for (const [, config] of colourTransitions) {
      expect(config).toMatchObject({ duration: 1200 })
    }
  })
})

// Steps 2 (intent) and 3 (format) wired to the real flow.
describe('SuggestScreen (intent and format steps)', () => {
  afterEach(() => jest.restoreAllMocks())

  /** SuggestScreen with its real flow, spies on chooseIntent and chooseFormat, standing on step 2. */
  async function renderAtIntentStep(mood: Mood) {
    const useSuggestFlow = FlowModule.useSuggestFlow
    const flow: { current: SuggestFlow | null } = { current: null }
    const chooseIntent = jest.fn<void, [Intent]>()
    const chooseFormat = jest.fn<void, [Format]>()
    jest.spyOn(FlowModule, 'useSuggestFlow').mockImplementation(() => {
      const real = useSuggestFlow()
      chooseIntent.mockImplementation(real.chooseIntent)
      chooseFormat.mockImplementation(real.chooseFormat)
      flow.current = { ...real, chooseIntent, chooseFormat }
      return flow.current
    })
    await render(
      <App>
        <SuggestScreen />
      </App>,
    )
    await act(async () => {
      fireEvent(screen.getByTestId('mood-grid'), 'layout', {
        nativeEvent: { layout: { x: 0, y: 0, width: GRID, height: GRID } },
      })
    })
    await touch(pointOf(mood.v, mood.a))
    await confirmMoodOnScreen()
    expect(flow.current?.state.step).toBe(1)
    return { flow, chooseIntent, chooseFormat }
  }

  const card = (name: string) => screen.getByRole('button', { name })
  const ACOMPANAME = 'Acompáñame. Algo que encaje con cómo estoy'
  const SORPRENDEME = 'Sorpréndeme. Me dejo llevar'
  const SUBEME = 'Súbeme el ánimo. Quiero salir de este mood'
  const PELICULA = 'Película. Una historia, un rato, cerrada hoy'
  const SERIE = 'Serie. Algo a lo que engancharte'

  it('elegir_intencion_avanza', async () => {
    const { flow, chooseIntent } = await renderAtIntentStep({ v: 0.4, a: -0.2 })

    await fireEvent.press(card(ACOMPANAME))

    expect(chooseIntent).toHaveBeenCalledTimes(1)
    expect(chooseIntent).toHaveBeenCalledWith('congruent')
    expect(flow.current?.state.step).toBe(2)
    expect(isActive(2)).toBe(true)
    expect(isActive(1)).toBe(false)
  })

  it('elegir_intencion_lanza_journey', async () => {
    const useAmbient = AmbientModule.useAmbient
    const setAmbient = jest.fn<void, Parameters<AmbientModule.Ambient['setAmbient']>>()
    jest.spyOn(AmbientModule, 'useAmbient').mockImplementation(() => {
      const real = useAmbient()
      setAmbient.mockImplementation(real.setAmbient)
      return { ...real, setAmbient }
    })
    await renderAtIntentStep({ v: -0.6, a: -0.6 })
    setAmbient.mockClear()

    await fireEvent.press(card(SUBEME))

    expect(setAmbient).toHaveBeenCalledTimes(1)
    const [hsl, options] = setAmbient.mock.calls[0]!
    const expected = moodHSL(0.2, 0.1)
    expected.forEach((channel, i) => expect(hsl[i]).toBeCloseTo(channel, 6))
    expect(options).toEqual({ journey: true })
  })

  it('elegir_serie_avanza', async () => {
    const { flow, chooseFormat } = await renderAtIntentStep({ v: 0.4, a: -0.2 })
    await fireEvent.press(card(ACOMPANAME))

    await fireEvent.press(card(SERIE))

    expect(chooseFormat).toHaveBeenCalledTimes(1)
    expect(chooseFormat).toHaveBeenCalledWith('series')
    expect(flow.current?.state.step).toBe(3)
    expect(isActive(3)).toBe(true)
    expect(isActive(2)).toBe(false)
  })

  it('doble_toque_en_intenciones', async () => {
    const { flow, chooseIntent } = await renderAtIntentStep({ v: 0.4, a: -0.2 })

    // Both taps land before the screen changes step.
    await act(async () => {
      void fireEvent.press(card(ACOMPANAME))
      void fireEvent.press(card(SORPRENDEME))
    })

    expect(chooseIntent).toHaveBeenCalledTimes(1)
    expect(chooseIntent).toHaveBeenCalledWith('congruent')
    expect(flow.current?.state.intent).toBe('congruent')
  })

  it('doble_toque_en_formato', async () => {
    const { flow, chooseFormat } = await renderAtIntentStep({ v: 0.4, a: -0.2 })
    await fireEvent.press(card(ACOMPANAME))

    await act(async () => {
      void fireEvent.press(card(PELICULA))
      void fireEvent.press(card(SERIE))
    })

    expect(chooseFormat).toHaveBeenCalledTimes(1)
    expect(chooseFormat).toHaveBeenCalledWith('movie')
    expect(flow.current?.state.format).toBe('movie')
  })
})
