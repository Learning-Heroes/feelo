import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import * as Reanimated from 'react-native-reanimated'

import { FormatStep } from '@/features/suggest/FormatStep'
import { IntentStep } from '@/features/suggest/IntentStep'
import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'
import * as AmbientModule from '@/hooks/useAmbient'
import { type Hsl, moodHSL } from '@/lib/mood'
import { collectHostNodes } from '@/testing/collectHostNodes'
import { readSourceFiles } from '@/testing/readSourceFiles'

// Step 2 table of the task, copied literally, in order.
const INTENTS: { value: Intent; title: string; subtitle: string }[] = [
  { value: 'repair', title: 'Súbeme el ánimo', subtitle: 'Quiero salir de este mood' },
  { value: 'congruent', title: 'Acompáñame', subtitle: 'Algo que encaje con cómo estoy' },
  { value: 'explore', title: 'Sorpréndeme', subtitle: 'Me dejo llevar' },
]
const SPARK = 'M12 3l3.5 6.5L22 11l-5 4.8L18.2 22 12 18.7 5.8 22 7 15.8 2 11l6.5-1.5z'
const HEART = 'M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z'
const DELAYS = [50, 130, 210]
const ENTRY_MS = 500
const FADE_MS = 200

const label = ({ title, subtitle }: { title: string; subtitle: string }) => `${title}. ${subtitle}`
const MOOD: Mood = { v: -0.6, a: -0.6 }

function mockAmbient() {
  const setAmbient = jest.fn<void, Parameters<AmbientModule.Ambient['setAmbient']>>()
  jest.spyOn(AmbientModule, 'useAmbient').mockReturnValue({ setAmbient, resetAmbient: jest.fn() })
  return setAmbient
}

const card = (value: Intent) => screen.getByTestId(`intent-card-${value}`)
const styleOf = (value: Intent) => StyleSheet.flatten(card(value).props.style)
const transformOf = (value: Intent) =>
  Object.assign({}, ...((styleOf(value).transform as Record<string, number>[] | undefined) ?? [])) as Record<
    string,
    number
  >

function expectHslClose(actual: Hsl | undefined, expected: Hsl) {
  expect(actual).toBeDefined()
  expected.forEach((channel, i) => expect(actual?.[i]).toBeCloseTo(channel, 6))
}

/** Renders the step outside the stage, inactive first and then entered, as the flow does. */
async function enterStep(onChoose = jest.fn<void, [Intent]>(), mood: Mood = MOOD) {
  await render(<IntentStep mood={mood} active={false} onChoose={onChoose} />)
  await screen.rerender(<IntentStep mood={mood} active onChoose={onChoose} />)
  return onChoose
}

describe('IntentStep', () => {
  beforeEach(() => mockAmbient())
  afterEach(() => jest.restoreAllMocks())

  it('intenciones_en_orden', async () => {
    await enterStep()

    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(3)
    INTENTS.forEach((intent, i) => {
      const button = within(buttons[i]!)
      expect(button.getByText(intent.title)).toBeOnTheScreen()
      expect(button.getByText(intent.subtitle)).toBeOnTheScreen()
      expect(button.getByTestId(`intent-icon-${intent.value}`)).toBeOnTheScreen()
    })

    const pathOf = (value: Intent) =>
      collectHostNodes(screen.getByTestId(`intent-icon-${value}`).toJSON() as never, 'RNSVGPath').map(
        (node) => node.props.d as unknown,
      )
    expect(pathOf('repair')).toEqual([SPARK])
    expect(pathOf('congruent')).toEqual([HEART])
    const dice = screen.getByTestId('intent-icon-explore').toJSON() as never
    expect(collectHostNodes(dice, 'RNSVGRect')).toHaveLength(1)
    expect(collectHostNodes(dice, 'RNSVGCircle')).toHaveLength(3)
  })

  it('labels_accesibles', async () => {
    await enterStep()

    const buttons = screen.getAllByRole('button')
    expect(buttons.map((button) => button.props.accessibilityLabel)).toEqual(INTENTS.map(label))
    expect(label(INTENTS[0]!)).toBe('Súbeme el ánimo. Quiero salir de este mood')
    for (const button of buttons) {
      const style = StyleSheet.flatten(button.props.style)
      expect(style.minHeight).toBeGreaterThanOrEqual(44)
      expect(style.minWidth).toBeGreaterThanOrEqual(44)
    }
  })

  it('entrada_escalonada', async () => {
    const withDelay = jest.spyOn(Reanimated, 'withDelay')
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    const onChoose = jest.fn<void, [Intent]>()
    await render(<IntentStep mood={MOOD} active={false} onChoose={onChoose} />)

    // Hidden and waiting while the step is not the current one.
    expect(withDelay).not.toHaveBeenCalled()
    for (const { value } of INTENTS) {
      expect(styleOf(value).opacity).toBe(0)
      expect(transformOf(value).translateY).toBe(20)
    }

    await screen.rerender(<IntentStep mood={MOOD} active onChoose={onChoose} />)

    expect(withDelay.mock.calls.map(([delay]) => delay)).toEqual(DELAYS)
    const entries = withTiming.mock.calls.filter(([to]) => to === 1)
    expect(entries).toHaveLength(3)
    for (const [, config] of entries) expect(config).toMatchObject({ duration: ENTRY_MS })
    for (const { value } of INTENTS) {
      expect(styleOf(value).opacity).toBe(1)
      expect(transformOf(value).translateY).toBe(0)
    }
  })

  it('pulsar_escala_097', async () => {
    await enterStep()

    await fireEvent(screen.getByRole('button', { name: label(INTENTS[1]!) }), 'pressIn')

    expect(transformOf('congruent').scale).toBe(0.97)
    expect(transformOf('repair').scale).toBe(1)
    await fireEvent(screen.getByRole('button', { name: label(INTENTS[1]!) }), 'pressOut')
    expect(transformOf('congruent').scale).toBe(1)
  })

  it('reduce_motion_sin_escalonado', async () => {
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true)
    const withDelay = jest.spyOn(Reanimated, 'withDelay')
    const withTiming = jest.spyOn(Reanimated, 'withTiming')

    await enterStep()

    expect(withDelay).not.toHaveBeenCalled()
    const entries = withTiming.mock.calls.filter(([to]) => to === 1)
    expect(entries).toHaveLength(3)
    for (const [, config] of entries) expect(config).toMatchObject({ duration: FADE_MS })
    for (const { value } of INTENTS) {
      expect(styleOf(value).opacity).toBe(1)
      expect(styleOf(value).transform).toBeUndefined()
    }

    await fireEvent(screen.getByRole('button', { name: label(INTENTS[0]!) }), 'pressIn')
    expect(styleOf('repair').transform).toBeUndefined()
  })

  it('pulsar_elige_y_lanza_journey', async () => {
    const setAmbient = mockAmbient()
    const onChoose = await enterStep()

    await fireEvent.press(screen.getByRole('button', { name: label(INTENTS[0]!) }))

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledWith('repair')
    expect(setAmbient).toHaveBeenCalledTimes(1)
    const [hsl, options] = setAmbient.mock.calls[0]!
    expectHslClose(hsl, moodHSL(0.2, 0.1))
    expect(options).toEqual({ journey: true })
  })

  it('congruent_viaja_al_mismo_mood', async () => {
    const setAmbient = mockAmbient()
    await enterStep(jest.fn(), { v: 0.4, a: -0.2 })

    await fireEvent.press(screen.getByRole('button', { name: label(INTENTS[1]!) }))

    expectHslClose(setAmbient.mock.calls[0]?.[0], moodHSL(0.4, -0.2))
  })

  it('journey_solo_una_vez', async () => {
    const setAmbient = mockAmbient()
    const onChoose = await enterStep()
    const repair = screen.getByRole('button', { name: label(INTENTS[0]!) })

    await act(async () => {
      void fireEvent.press(repair)
      void fireEvent.press(repair)
    })

    expect(setAmbient).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledTimes(1)
  })

  it('vuelve_a_aceptar_un_toque_al_volver_al_paso', async () => {
    const onChoose = await enterStep()
    await fireEvent.press(screen.getByRole('button', { name: label(INTENTS[0]!) }))

    // The flow leaves step 2 and comes back (redo mood, restart).
    await screen.rerender(<IntentStep mood={MOOD} active={false} onChoose={onChoose} />)
    await screen.rerender(<IntentStep mood={MOOD} active onChoose={onChoose} />)
    await fireEvent.press(screen.getByRole('button', { name: label(INTENTS[2]!) }))

    expect(onChoose.mock.calls).toEqual([['repair'], ['explore']])
  })
})

describe('intent and format steps: no network, no literals', () => {
  afterEach(() => jest.restoreAllMocks())

  it('no_hay_peticiones_de_red', async () => {
    mockAmbient()
    const original = globalThis.fetch
    const fetchMock = jest.fn()
    globalThis.fetch = fetchMock
    try {
      await render(<IntentStep mood={MOOD} active onChoose={jest.fn()} />)
      await fireEvent.press(screen.getByRole('button', { name: label(INTENTS[2]!) }))
      await screen.rerender(<FormatStep active onChoose={jest.fn()} />)
      await fireEvent.press(screen.getByRole('button', { name: 'Serie. Algo a lo que engancharte' }))
    } finally {
      globalThis.fetch = original
    }

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sin_literales_fuera_de_theme', () => {
    const FILES = [
      'src/features/suggest/IntentStep.tsx',
      'src/features/suggest/FormatStep.tsx',
      'src/features/suggest/SparkIcon.tsx',
      'src/features/suggest/HeartIcon.tsx',
      'src/features/suggest/DiceIcon.tsx',
    ]
    const sources = readSourceFiles('src/features/suggest').filter((file) => FILES.includes(file.path))
    expect(sources.map((file) => file.path).sort()).toEqual([...FILES].sort())

    // SVG path data (`d="..."`) is the one exception: removed before scanning. A number other
    // than 0 or 1 (start and end of an animation) is a size, duration or factor: it belongs in
    // src/theme/. Unlike noHardcodedValues, JSX props (`width={26}`) are scanned too.
    const NUMBER = String.raw`-?(?!(?:0|1)(?![.\d]))\.?\d`
    const LITERALS: [string, RegExp][] = [
      ['hex colour', /#[0-9a-fA-F]{3,8}\b/],
      ['rgb/hsl colour', /\b(rgba?|hsla?)\(/],
      ['numeric JSX prop', new RegExp(String.raw`\w+=\{\s*` + NUMBER)],
      ['numeric string JSX prop', new RegExp(String.raw`\w+="\s*` + NUMBER)],
      ['numeric style value', new RegExp(String.raw`\w+\s*:\s*` + NUMBER)],
      ['numeric animation argument', new RegExp(String.raw`\b(withDelay|withTiming|withSpring)\(\s*` + NUMBER)],
      ['network', /@\/lib\/supabase|\bfetch\(/],
    ]
    const offences = sources.flatMap((file) => {
      const code = file.content.replace(/\bd="[^"]*"/g, 'd=""')
      return LITERALS.filter(([, pattern]) => pattern.test(code)).map(([kind]) => `${file.path}: ${kind}`)
    })

    expect(offences).toEqual([])
  })
})
