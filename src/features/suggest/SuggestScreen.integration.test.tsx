import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import * as FlowModule from '@/features/suggest/useSuggestFlow'
import type { Mood, SuggestFlow } from '@/features/suggest/useSuggestFlow'
import { colors, layout } from '@/theme/tokens'

const DOT_ON = { width: layout.dotActiveWidth, backgroundColor: colors.lavanda }
const DOT_OFF = { width: layout.dot, backgroundColor: colors.dotOff }

describe('SuggestScreen (header + stage + flow)', () => {
  it('arranca_en_el_paso_0', async () => {
    await render(<SuggestScreen />, { wrapper: GestureHandlerRootView })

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
    <GestureHandlerRootView>
      <SuggestScreen />
    </GestureHandlerRootView>,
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
