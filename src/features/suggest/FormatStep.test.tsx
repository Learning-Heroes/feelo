import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import * as Reanimated from 'react-native-reanimated'

import { FormatStep } from '@/features/suggest/FormatStep'
import type { Format } from '@/features/suggest/useSuggestFlow'
import { collectHostNodes } from '@/testing/collectHostNodes'

// Step 3 table of the task, copied literally (values movie/series per the human decision), top first.
const FORMATS: { value: Format; gradient: [string, string]; emoji: string; title: string; subtitle: string }[] = [
  { value: 'movie', gradient: ['#8B7CF6', '#2a2150'], emoji: '🎬', title: 'Película', subtitle: 'Una historia, un rato, cerrada hoy' },
  { value: 'series', gradient: ['#5b7ce0', '#1a2250'], emoji: '📺', title: 'Serie', subtitle: 'Algo a lo que engancharte' },
]
const DELAYS = [50, 160]
const ENTRY_MS = 500
const FADE_MS = 200

const label = ({ title, subtitle }: { title: string; subtitle: string }) => `${title}. ${subtitle}`

const card = (value: Format) => screen.getByTestId(`format-card-${value}`)
const styleOf = (value: Format) => StyleSheet.flatten(card(value).props.style)
/** Product of every scale in the card's transform (entry and press). */
const scaleOf = (value: Format) =>
  ((styleOf(value).transform as Record<string, number>[] | undefined) ?? [])
    .map((entry) => entry.scale)
    .filter((scale): scale is number => scale !== undefined)
    .reduce((product, scale) => product * scale, 1)

async function enterStep(onChoose = jest.fn<void, [Format]>()) {
  await render(<FormatStep active={false} onChoose={onChoose} />)
  await screen.rerender(<FormatStep active onChoose={onChoose} />)
  return onChoose
}

describe('FormatStep', () => {
  afterEach(() => jest.restoreAllMocks())

  it('formato_muestra_dos_cards', async () => {
    await enterStep()

    const texts = collectHostNodes(screen.toJSON() as never, 'Text').map((node) => node.children.join(''))
    const order = ['Película', 'O', 'Serie'].map((text) => texts.indexOf(text))
    expect(order.every((index) => index >= 0)).toBe(true)
    expect([...order].sort((x, y) => x - y)).toEqual(order)

    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(2)
    FORMATS.forEach((format, i) => {
      const button = within(buttons[i]!)
      expect(button.getByText(format.emoji)).toBeOnTheScreen()
      expect(button.getByText(format.title)).toBeOnTheScreen()
      expect(button.getByText(format.subtitle)).toBeOnTheScreen()
      const gradients = button.getAllByTestId('LinearGradient').map((node) => node.props.colors as unknown)
      expect(gradients).toContainEqual(format.gradient)
    })
  })

  it('labels_accesibles', async () => {
    await enterStep()

    const buttons = screen.getAllByRole('button')
    expect(buttons.map((button) => button.props.accessibilityLabel)).toEqual(FORMATS.map(label))
    for (const button of buttons) {
      const style = StyleSheet.flatten(button.props.style)
      expect(style.minHeight).toBeGreaterThanOrEqual(44)
      expect(style.minWidth).toBeGreaterThanOrEqual(44)
    }

    // The "O" pill is decoration: no role, and neither it nor its text can take focus.
    const o = screen.getByText('O')
    expect(o.props.accessibilityRole).toBeUndefined()
    expect(o.props.accessible).toBe(false)
    const pill = screen.getByTestId('format-or')
    expect(pill.props.accessibilityRole).toBeUndefined()
    expect(pill.props.accessible).toBe(false)
  })

  it('entrada_escalonada', async () => {
    const withDelay = jest.spyOn(Reanimated, 'withDelay')
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    const onChoose = jest.fn<void, [Format]>()
    await render(<FormatStep active={false} onChoose={onChoose} />)

    expect(withDelay).not.toHaveBeenCalled()
    for (const { value } of FORMATS) {
      expect(styleOf(value).opacity).toBe(0)
      expect(scaleOf(value)).toBeCloseTo(0.94, 10)
    }

    await screen.rerender(<FormatStep active onChoose={onChoose} />)

    expect(withDelay.mock.calls.map(([delay]) => delay)).toEqual(DELAYS)
    const entries = withTiming.mock.calls.filter(([to]) => to === 1)
    expect(entries).toHaveLength(2)
    for (const [, config] of entries) expect(config).toMatchObject({ duration: ENTRY_MS })
    for (const { value } of FORMATS) {
      expect(styleOf(value).opacity).toBe(1)
      expect(scaleOf(value)).toBe(1)
    }
  })

  it('pulsar_escala_0965', async () => {
    await enterStep()

    await fireEvent(screen.getByRole('button', { name: label(FORMATS[1]!) }), 'pressIn')

    expect(scaleOf('series')).toBeCloseTo(0.965, 10)
    expect(scaleOf('movie')).toBe(1)
    await fireEvent(screen.getByRole('button', { name: label(FORMATS[1]!) }), 'pressOut')
    expect(scaleOf('series')).toBe(1)
  })

  it('reduce_motion_sin_escalonado', async () => {
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true)
    const withDelay = jest.spyOn(Reanimated, 'withDelay')
    const withTiming = jest.spyOn(Reanimated, 'withTiming')

    await enterStep()

    expect(withDelay).not.toHaveBeenCalled()
    const entries = withTiming.mock.calls.filter(([to]) => to === 1)
    expect(entries).toHaveLength(2)
    for (const [, config] of entries) expect(config).toMatchObject({ duration: FADE_MS })
    for (const { value } of FORMATS) {
      expect(styleOf(value).opacity).toBe(1)
      expect(styleOf(value).transform).toBeUndefined()
    }

    await fireEvent(screen.getByRole('button', { name: label(FORMATS[0]!) }), 'pressIn')
    expect(styleOf('movie').transform).toBeUndefined()
  })

  it('pulsar_elige_su_formato', async () => {
    const onChoose = await enterStep()

    await fireEvent.press(screen.getByRole('button', { name: label(FORMATS[1]!) }))

    expect(onChoose.mock.calls).toEqual([['series']])
  })

  it('doble_toque_elige_una_vez', async () => {
    const onChoose = await enterStep()

    await act(async () => {
      void fireEvent.press(screen.getByRole('button', { name: label(FORMATS[0]!) }))
      void fireEvent.press(screen.getByRole('button', { name: label(FORMATS[1]!) }))
    })

    expect(onChoose.mock.calls).toEqual([['movie']])
  })

  it('vuelve_a_aceptar_un_toque_al_volver_al_paso', async () => {
    const onChoose = await enterStep()
    await fireEvent.press(screen.getByRole('button', { name: label(FORMATS[0]!) }))

    await screen.rerender(<FormatStep active={false} onChoose={onChoose} />)
    await screen.rerender(<FormatStep active onChoose={onChoose} />)
    await fireEvent.press(screen.getByRole('button', { name: label(FORMATS[1]!) }))

    expect(onChoose.mock.calls).toEqual([['movie'], ['series']])
  })

  it('no_hay_peticiones_de_red', async () => {
    const original = globalThis.fetch
    const fetchMock = jest.fn()
    globalThis.fetch = fetchMock
    try {
      await enterStep()
      await fireEvent.press(screen.getByRole('button', { name: label(FORMATS[0]!) }))
    } finally {
      globalThis.fetch = original
    }

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
