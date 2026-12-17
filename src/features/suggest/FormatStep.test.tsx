import { act, fireEvent, isHiddenFromAccessibility, render, screen, within } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'

import { FormatStep } from '@/features/suggest/FormatStep'
import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import * as FlowModule from '@/features/suggest/useSuggestFlow'
import type { Format, SuggestFlow } from '@/features/suggest/useSuggestFlow'
import { AmbientProvider } from '@/hooks/useAmbient'

// Step 3 of the task, copied literally: movie on top, series below.
const FORMATS = [
  { value: 'movie', emoji: '🎬', title: 'Película', subtitle: 'Una historia, un rato, cerrada hoy', gradient: ['#8B7CF6', '#2a2150'] },
  { value: 'series', emoji: '📺', title: 'Serie', subtitle: 'Algo a lo que engancharte', gradient: ['#5b7ce0', '#1a2250'] },
] as const
const labelOf = ({ title, subtitle }: { title: string; subtitle: string }) => `${title}. ${subtitle}`
const DELAYS = [50, 160]
const ENTRY_MS = 500
const ENTRY_SCALE = 0.94
const PRESS_SCALE = 0.965
const TOUCH = 44

function Root({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView>
      <AmbientProvider>{children}</AmbientProvider>
    </GestureHandlerRootView>
  )
}

const cardStyle = (value: string) => StyleSheet.flatten(screen.getByTestId(`format-card-${value}`).props.style)
const transformOf = (style: ReturnType<typeof cardStyle>) =>
  Object.assign({}, ...((style.transform as Record<string, number>[] | undefined) ?? [])) as Record<string, number>

/** SuggestScreen with its real flow, taken to step 3, spying on chooseFormat. */
async function renderScreenAtFormat() {
  const useSuggestFlow = FlowModule.useSuggestFlow
  const flow: { current: SuggestFlow | null } = { current: null }
  const chooseFormat = jest.fn<void, [Format]>()
  jest.spyOn(FlowModule, 'useSuggestFlow').mockImplementation(() => {
    const real = useSuggestFlow()
    chooseFormat.mockImplementation(real.chooseFormat)
    flow.current = { ...real, chooseFormat }
    return flow.current
  })
  await render(<SuggestScreen />, { wrapper: Root })
  await act(async () => flow.current?.confirmMood({ v: 0.4, a: -0.2 }))
  await act(async () => flow.current?.chooseIntent('congruent'))
  expect(flow.current?.state.step).toBe(2)
  return { flow, chooseFormat }
}

const isActive = (n: number) => screen.getByTestId(`suggest-step-${n}`).props.pointerEvents !== 'none'

afterEach(() => jest.restoreAllMocks())

describe('FormatStep', () => {
  it('formato_muestra_dos_cards', async () => {
    await render(<FormatStep onChoose={jest.fn()} active />, { wrapper: Root })

    const cards = screen.getAllByRole('button')
    expect(cards).toHaveLength(2)
    FORMATS.forEach((format, i) => {
      const card = cards[i]!
      expect(card.props.accessibilityLabel).toBe(labelOf(format))
      expect(within(card).getByText(format.emoji)).toBeOnTheScreen()
      expect(within(card).getByText(format.title)).toBeOnTheScreen()
      expect(within(card).getByText(format.subtitle)).toBeOnTheScreen()
      const [background] = within(card).getAllByTestId('LinearGradient')
      expect(background!.props.colors).toEqual(format.gradient)
    })

    // Película on top, the "O" pill between, Serie below.
    const order = screen
      .getAllByText(/^(Película|O|Serie)$/, { includeHiddenElements: true })
      .map((node) => node.props.children as string)
    expect(order).toEqual(['Película', 'O', 'Serie'])
  })

  it('entrada_escalonada_del_duelo', async () => {
    const withDelay = jest.spyOn(Reanimated, 'withDelay')
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    await render(<FormatStep onChoose={jest.fn()} active={false} />, { wrapper: Root })

    for (const { value } of FORMATS) {
      expect(cardStyle(value).opacity).toBe(0)
      expect(transformOf(cardStyle(value)).scale).toBe(ENTRY_SCALE)
    }

    withDelay.mockClear()
    withTiming.mockClear()
    await screen.rerender(<FormatStep onChoose={jest.fn()} active />)

    expect(withDelay.mock.calls.map(([delay]) => delay)).toEqual(DELAYS)
    expect(withTiming.mock.calls.filter(([, config]) => config?.duration === ENTRY_MS)).toHaveLength(DELAYS.length)
    for (const { value } of FORMATS) {
      expect(cardStyle(value).opacity).toBe(1)
      expect(transformOf(cardStyle(value)).scale).toBe(1)
    }

    await act(async () => fireEvent(screen.getByRole('button', { name: labelOf(FORMATS[0]) }), 'pressIn'))
    expect(transformOf(cardStyle('movie')).scale).toBe(PRESS_SCALE)
  })

  it('labels_accesibles_del_duelo', async () => {
    await render(<FormatStep onChoose={jest.fn()} active />, { wrapper: Root })

    for (const format of FORMATS) {
      const card = screen.getByRole('button', { name: labelOf(format) })
      expect(card.props.accessibilityRole).toBe('button')
      const style = StyleSheet.flatten(card.props.style)
      expect(style.minWidth).toBeGreaterThanOrEqual(TOUCH)
      expect(style.minHeight).toBeGreaterThanOrEqual(TOUCH)
    }

    // The "O" pill is decoration: not focusable by a screen reader.
    const pill = screen.getByText('O', { includeHiddenElements: true })
    expect(isHiddenFromAccessibility(pill)).toBe(true)
  })

  it('doble_toque_en_formato_sin_flujo', async () => {
    const onChoose = jest.fn<void, [Format]>()
    await render(<FormatStep onChoose={onChoose} active />, { wrapper: Root })

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: labelOf(FORMATS[1]) }))
      fireEvent.press(screen.getByRole('button', { name: labelOf(FORMATS[0]) }))
    })

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledWith('series')

    // Leaving the step and coming back releases the lock.
    await screen.rerender(<FormatStep onChoose={onChoose} active={false} />)
    await screen.rerender(<FormatStep onChoose={onChoose} active />)
    await act(async () => fireEvent.press(screen.getByRole('button', { name: labelOf(FORMATS[0]) })))
    expect(onChoose).toHaveBeenLastCalledWith('movie')
  })
})

describe('FormatStep in the flow', () => {
  it('elegir_serie_avanza', async () => {
    const { flow, chooseFormat } = await renderScreenAtFormat()

    await act(async () => fireEvent.press(screen.getByRole('button', { name: labelOf(FORMATS[1]) })))

    expect(chooseFormat).toHaveBeenCalledTimes(1)
    expect(chooseFormat).toHaveBeenCalledWith('series')
    expect(flow.current?.state.step).toBe(3)
    expect(flow.current?.state.format).toBe('series')
    expect(isActive(3)).toBe(true)
    expect(isActive(2)).toBe(false)
  })

  it('doble_toque_en_formato', async () => {
    const { flow, chooseFormat } = await renderScreenAtFormat()

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: labelOf(FORMATS[1]) }))
      fireEvent.press(screen.getByRole('button', { name: labelOf(FORMATS[0]) }))
    })

    expect(chooseFormat).toHaveBeenCalledTimes(1)
    expect(chooseFormat).toHaveBeenCalledWith('series')
    expect(flow.current?.state.format).toBe('series')
  })
})
