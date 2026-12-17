import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'

import { FormatStep } from '@/features/suggest/FormatStep'
import { IntentStep } from '@/features/suggest/IntentStep'
import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import * as FlowModule from '@/features/suggest/useSuggestFlow'
import type { Format, Intent, Mood, SuggestFlow } from '@/features/suggest/useSuggestFlow'
import * as AmbientModule from '@/hooks/useAmbient'
import { moodColor } from '@/lib/mood'
import { collectHostNodes } from '@/testing/collectHostNodes'

// Step 2 table of the task, copied literally (order = table order).
const SPARK = 'M12 3l3.5 6.5L22 11l-5 4.8L18.2 22 12 18.7 5.8 22 7 15.8 2 11l6.5-1.5z'
const HEART = 'M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z'
const INTENTS = [
  { value: 'repair', title: 'Súbeme el ánimo', subtitle: 'Quiero salir de este mood' },
  { value: 'congruent', title: 'Acompáñame', subtitle: 'Algo que encaje con cómo estoy' },
  { value: 'explore', title: 'Sorpréndeme', subtitle: 'Me dejo llevar' },
] as const
const labelOf = (title: string) => INTENTS.find((intent) => intent.title === title)!
const cardButton = (title: string) => {
  const { subtitle } = labelOf(title)
  return screen.getByRole('button', { name: `${title}. ${subtitle}` })
}

// Task data: delays 50/130/210, 500 ms entry, translateY 20, Reduce Motion fade 200 ms.
const DELAYS = [50, 130, 210]
const ENTRY_MS = 500
const ENTRY_OFFSET = 20
const FADE_MS = 200
const TOUCH = 44

function Root({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView>
      <AmbientModule.AmbientProvider>{children}</AmbientModule.AmbientProvider>
    </GestureHandlerRootView>
  )
}

/** Spies on setAmbient while keeping the real light. */
function spyAmbient() {
  const useAmbient = AmbientModule.useAmbient
  const setAmbient = jest.fn<void, Parameters<AmbientModule.Ambient['setAmbient']>>()
  jest.spyOn(AmbientModule, 'useAmbient').mockImplementation(() => {
    const real = useAmbient()
    setAmbient.mockImplementation(real.setAmbient)
    return { ...real, setAmbient }
  })
  return setAmbient
}

async function renderStep(props: { mood?: Mood; active?: boolean; onChoose?: (intent: Intent) => void } = {}) {
  const onChoose = props.onChoose ?? jest.fn<void, [Intent]>()
  const mood = props.mood ?? { v: 0.4, a: -0.2 }
  await render(<IntentStep mood={mood} onChoose={onChoose} active={props.active ?? true} />, { wrapper: Root })
  return { onChoose, mood }
}

const cardStyle = (value: string) => StyleSheet.flatten(screen.getByTestId(`intent-card-${value}`).props.style)
const transformOf = (style: ReturnType<typeof cardStyle>) =>
  Object.assign({}, ...((style.transform as Record<string, number>[] | undefined) ?? [])) as Record<string, number>

/** SuggestScreen with its real flow, spying on chooseIntent and chooseFormat. */
async function renderScreen(mood: Mood = { v: 0.4, a: -0.2 }) {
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
  await render(<SuggestScreen />, { wrapper: Root })
  await act(async () => flow.current?.confirmMood(mood))
  expect(flow.current?.state.step).toBe(1)
  return { flow, chooseIntent, chooseFormat }
}

const isActive = (n: number) => screen.getByTestId(`suggest-step-${n}`).props.pointerEvents !== 'none'

afterEach(() => jest.restoreAllMocks())

describe('IntentStep', () => {
  it('intenciones_en_orden', async () => {
    await renderStep()

    const cards = screen.getAllByRole('button')
    expect(cards).toHaveLength(3)
    INTENTS.forEach(({ title, subtitle }, i) => {
      const card = cards[i]!
      expect(within(card).getByText(title)).toBeOnTheScreen()
      expect(within(card).getByText(subtitle)).toBeOnTheScreen()
    })

    const [repair, congruent, explore] = cards.map((card) => card.toJSON())
    expect(collectHostNodes(repair ?? null, 'RNSVGPath').map((path) => path.props.d)).toEqual([SPARK])
    expect(collectHostNodes(congruent ?? null, 'RNSVGPath').map((path) => path.props.d)).toEqual([HEART])
    const rects = collectHostNodes(explore ?? null, 'RNSVGRect')
    expect(rects).toHaveLength(1)
    expect(rects[0]!.props).toMatchObject({ x: '3', y: '3', width: '18', height: '18', rx: '5' })
    const dots = collectHostNodes(explore ?? null, 'RNSVGCircle').map(({ props }) => [props.cx, props.cy, props.r])
    expect(dots).toEqual([
      ['8.5', '8.5', '1.6'],
      ['12', '12', '1.6'],
      ['15.5', '15.5', '1.6'],
    ])
  })

  it('entrada_escalonada', async () => {
    const withDelay = jest.spyOn(Reanimated, 'withDelay')
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    await renderStep({ active: false })

    // Before the step is shown the cards wait hidden and lowered.
    for (const { value } of INTENTS) {
      expect(cardStyle(value).opacity).toBe(0)
      expect(transformOf(cardStyle(value)).translateY).toBe(ENTRY_OFFSET)
    }

    withDelay.mockClear()
    withTiming.mockClear()
    await screen.rerender(<IntentStep mood={{ v: 0.4, a: -0.2 }} onChoose={jest.fn()} active />)

    expect(withDelay.mock.calls.map(([delay]) => delay)).toEqual(DELAYS)
    const entries = withTiming.mock.calls.filter(([, config]) => config?.duration === ENTRY_MS)
    expect(entries).toHaveLength(DELAYS.length)
    for (const { value } of INTENTS) {
      expect(cardStyle(value).opacity).toBe(1)
      expect(transformOf(cardStyle(value)).translateY).toBe(0)
    }
  })

  it('pulsar_escala_la_card', async () => {
    await renderStep()

    await act(async () => fireEvent(cardButton('Acompáñame'), 'pressIn'))
    expect(transformOf(cardStyle('congruent')).scale).toBe(0.97)

    await act(async () => fireEvent(cardButton('Acompáñame'), 'pressOut'))
    expect(transformOf(cardStyle('congruent')).scale).toBe(1)
  })

  it('labels_accesibles', async () => {
    await renderStep()

    for (const { title, subtitle } of INTENTS) {
      const card = cardButton(title)
      expect(card.props.accessibilityRole).toBe('button')
      expect(card.props.accessibilityLabel).toBe(`${title}. ${subtitle}`)
      const style = StyleSheet.flatten(card.props.style)
      expect(style.minWidth).toBeGreaterThanOrEqual(TOUCH)
      expect(style.minHeight).toBeGreaterThanOrEqual(TOUCH)
    }
  })

  it('reduce_motion_sin_escalonado', async () => {
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true)
    const withDelay = jest.spyOn(Reanimated, 'withDelay')
    const withTiming = jest.spyOn(Reanimated, 'withTiming')

    // Step 2: a 200 ms fade, no stagger, no translate or scale, no press scale.
    await renderStep()
    expect(withDelay).not.toHaveBeenCalled()
    const fades = withTiming.mock.calls.filter(([target]) => target === 1)
    expect(fades.length).toBeGreaterThan(0)
    for (const [, config] of fades) {
      expect(config).toMatchObject({ duration: FADE_MS })
    }
    for (const { value } of INTENTS) {
      expect(cardStyle(value).opacity).toBe(1)
      expect(cardStyle(value).transform).toBeUndefined()
    }
    await act(async () => fireEvent(cardButton('Acompáñame'), 'pressIn'))
    expect(cardStyle('congruent').transform).toBeUndefined()
    await screen.unmount()

    // Step 3: the same.
    withTiming.mockClear()
    await render(<FormatStep onChoose={jest.fn()} active />, { wrapper: Root })
    expect(withDelay).not.toHaveBeenCalled()
    const formatFades = withTiming.mock.calls.filter(([target]) => target === 1)
    expect(formatFades.length).toBeGreaterThan(0)
    for (const [, config] of formatFades) {
      expect(config).toMatchObject({ duration: FADE_MS })
    }
    for (const value of ['movie', 'series']) {
      const style = StyleSheet.flatten(screen.getByTestId(`format-card-${value}`).props.style)
      expect(style.opacity).toBe(1)
      expect(style.transform).toBeUndefined()
    }
    await act(async () =>
      fireEvent(screen.getByRole('button', { name: 'Serie. Algo a lo que engancharte' }), 'pressIn'),
    )
    expect(StyleSheet.flatten(screen.getByTestId('format-card-series').props.style).transform).toBeUndefined()
  })

  it('journey_solo_una_vez', async () => {
    const setAmbient = spyAmbient()
    const onChoose = jest.fn<void, [Intent]>()
    await renderStep({ mood: { v: -0.6, a: -0.6 }, onChoose })

    await act(async () => {
      fireEvent.press(cardButton('Súbeme el ánimo'))
      fireEvent.press(cardButton('Súbeme el ánimo'))
      fireEvent.press(cardButton('Sorpréndeme'))
    })
    await act(async () => fireEvent.press(cardButton('Acompáñame')))

    expect(setAmbient).toHaveBeenCalledTimes(1)
    expect(setAmbient.mock.calls[0]![1]).toEqual({ journey: true })
    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledWith('repair')

    // Leaving the step and coming back releases the lock: one more choice, one more journey.
    await screen.rerender(<IntentStep mood={{ v: -0.6, a: -0.6 }} onChoose={onChoose} active={false} />)
    await screen.rerender(<IntentStep mood={{ v: -0.6, a: -0.6 }} onChoose={onChoose} active />)
    await act(async () => fireEvent.press(cardButton('Acompáñame')))

    expect(setAmbient).toHaveBeenCalledTimes(2)
    expect(onChoose).toHaveBeenLastCalledWith('congruent')
  })
})

describe('IntentStep in the flow', () => {
  afterEach(() => jest.restoreAllMocks())

  it('elegir_intencion_avanza', async () => {
    const { flow, chooseIntent } = await renderScreen()

    await act(async () => fireEvent.press(cardButton('Acompáñame')))

    expect(chooseIntent).toHaveBeenCalledTimes(1)
    expect(chooseIntent).toHaveBeenCalledWith('congruent')
    expect(flow.current?.state.step).toBe(2)
    expect(flow.current?.state.intent).toBe('congruent')
    expect(isActive(2)).toBe(true)
    expect(isActive(1)).toBe(false)
  })

  it('elegir_intencion_lanza_journey', async () => {
    const setAmbient = spyAmbient()
    await renderScreen({ v: -0.6, a: -0.6 })
    setAmbient.mockClear()

    await act(async () => fireEvent.press(cardButton('Súbeme el ánimo')))

    // moodColor of the target (0.2, 0.1), not moodHSL (spec, Scope decisions).
    expect(setAmbient).toHaveBeenCalledTimes(1)
    const [hsl, options] = setAmbient.mock.calls[0]!
    const expected = moodColor(0.2, 0.1).hsl
    hsl.forEach((channel, i) => expect(channel).toBeCloseTo(expected[i]!, 6))
    expect(options).toEqual({ journey: true })
  })

  it('doble_toque_en_intenciones', async () => {
    const { flow, chooseIntent } = await renderScreen()

    await act(async () => {
      fireEvent.press(cardButton('Acompáñame'))
      fireEvent.press(cardButton('Sorpréndeme'))
    })

    expect(chooseIntent).toHaveBeenCalledTimes(1)
    expect(chooseIntent).toHaveBeenCalledWith('congruent')
    expect(flow.current?.state.intent).toBe('congruent')
  })

  it('no_hay_peticiones_de_red', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.reject(new Error('no network')))
    const { flow } = await renderScreen()

    await act(async () => fireEvent.press(cardButton('Sorpréndeme')))
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Película. Una historia, un rato, cerrada hoy' })))

    expect(flow.current?.state.step).toBe(3)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
