import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { Linking, StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'

import { rankSuggestions, type RankInput } from '@/features/suggest/rankSuggestions'
import { ResultStep } from '@/features/suggest/ResultStep'
import { suggestDefaults } from '@/features/suggest/suggestDefaults'
import { SUGGEST_STEPS } from '@/features/suggest/SuggestScreen'
import { SuggestStage } from '@/features/suggest/SuggestStage'
import { useSuggestFlow } from '@/features/suggest/useSuggestFlow'
import { AmbientProvider } from '@/hooks/useAmbient'
import { catalog } from '@/lib/mocks/catalog'
import { layout, motion } from '@/theme/tokens'

const BAJON: RankInput = { mood: { v: -0.6, a: -0.6 }, intent: 'repair', format: 'series', time: 'unlimited' }
const BAJON_RANKING = rankSuggestions(BAJON, suggestDefaults)

function Root({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView>
      <AmbientProvider>{children}</AmbientProvider>
    </GestureHandlerRootView>
  )
}

/** The real flow taken through the 4 steps with the bajón choices; redoMood and restart spied. */
async function stageAtResult() {
  const { result } = await renderHook(() => useSuggestFlow())
  await act(async () => result.current.confirmMood(BAJON.mood))
  await act(async () => result.current.chooseIntent(BAJON.intent))
  await act(async () => result.current.chooseFormat(BAJON.format))
  await act(async () => result.current.confirmTime(BAJON.time))
  const redoMood = jest.fn()
  const restart = jest.fn()
  await render(<SuggestStage flow={{ ...result.current, redoMood, restart }} steps={SUGGEST_STEPS} />, { wrapper: Root })
  return { redoMood, restart }
}

/** ResultStep alone, fed with a ranking. */
async function renderResult(suggestions = BAJON_RANKING, onRedoMood = jest.fn(), onRestart = jest.fn()) {
  await render(
    <ResultStep
      suggestions={suggestions}
      mood={BAJON.mood}
      intent={BAJON.intent}
      userPlatforms={suggestDefaults.userPlatforms}
      onRedoMood={onRedoMood}
      onRestart={onRestart}
    />,
    { wrapper: Root },
  )
}

const hero = () => within(screen.getByTestId('result-hero'))
const altCards = () => screen.queryAllByTestId(/^result-alt-/)
const altTitles = () => altCards().map((card) => card.props.accessibilityLabel as string)
const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style)

describe('ResultStep', () => {
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('hero_bajon_repair_serie', async () => {
    await stageAtResult()

    const result = within(screen.getByTestId('suggest-step-4'))
    expect(result.getByTestId('result-hero')).toBeOnTheScreen()
    expect(hero().getByText('Top match')).toBeOnTheScreen()
    expect(hero().getByText('75% match')).toBeOnTheScreen()
    expect(hero().getByText('Serie · 2013')).toBeOnTheScreen()
    expect(hero().getByTestId('result-title')).toHaveTextContent('Brooklyn 99')
    for (const chip of ['😂 Comedia', '22 min/cap', 'Netflix', 'Prime']) {
      expect(hero().getByText(chip)).toBeOnTheScreen()
    }
    expect(hero().getByTestId('result-why')).toHaveTextContent(
      'Estás de bajón y quieres subir el ánimo: Brooklyn 99 encaja con ese objetivo y con tus gustos.',
    )
    expect(hero().getByText('▶ Ver en Netflix')).toBeOnTheScreen()
    expect(styleOf('result-watch')).toMatchObject({ backgroundColor: '#e50914' })
    expect(hero().getByText('Disponibilidad por JustWatch')).toBeOnTheScreen()
  })

  it('porque_con_negritas_en_text_anidados', async () => {
    await renderResult()

    const bold = within(hero().getByTestId('result-why')).getAllByTestId('result-why-bold')
    expect(bold).toHaveLength(2)
    expect(bold[0]).toHaveTextContent('de bajón')
    expect(bold[1]).toHaveTextContent('Brooklyn 99')
  })

  it('pulsar_ver_en_plataforma', async () => {
    jest.useFakeTimers()
    await renderResult()

    await fireEvent.press(screen.getByTestId('result-watch'))
    expect(hero().getByText('Abriendo Netflix…')).toBeOnTheScreen()

    await act(async () => jest.advanceTimersByTime(1399))
    expect(hero().getByText('Abriendo Netflix…')).toBeOnTheScreen()

    await act(async () => jest.advanceTimersByTime(1))
    expect(hero().getByText('▶ Ver en Netflix')).toBeOnTheScreen()
    expect(hero().queryByText('Abriendo Netflix…')).toBeNull()
  })

  it('no_abre_url', async () => {
    jest.useFakeTimers()
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined)
    await renderResult()

    await fireEvent.press(screen.getByTestId('result-watch'))
    await act(async () => jest.advanceTimersByTime(1400))

    expect(openURL).not.toHaveBeenCalled()
  })

  it('elegir_alternativa', async () => {
    await stageAtResult()
    expect(altTitles()).toEqual([
      'Fallout, 56% match',
      'The Bear, 50% match',
      'Amor y anarquía, 50% match',
      'Dark, 50% match',
      'Nuestro planeta, 46% match',
    ])

    await fireEvent.press(screen.getByTestId('result-alt-fallout'))

    expect(hero().getByTestId('result-title')).toHaveTextContent('Fallout')
    expect(hero().getByText('56% match')).toBeOnTheScreen()
    expect(hero().queryByText('Top match')).toBeNull()
    expect(altTitles()[0]).toBe('Brooklyn 99, 75% match')
    expect(altTitles()).toHaveLength(5)
    expect(altTitles()).not.toContain('Fallout, 56% match')

    // Back to the first one: the badge returns.
    await fireEvent.press(screen.getByTestId('result-alt-brooklyn-99'))
    expect(hero().getByText('Top match')).toBeOnTheScreen()
  })

  it('botones_finales', async () => {
    const { redoMood, restart } = await stageAtResult()

    await fireEvent.press(screen.getByRole('button', { name: 'Cambiar mood' }))
    expect(redoMood).toHaveBeenCalledTimes(1)

    await fireEvent.press(screen.getByRole('button', { name: 'Empezar de nuevo' }))
    expect(restart).toHaveBeenCalledTimes(1)
  })

  it('menos_de_6_resultados', async () => {
    await renderResult(BAJON_RANKING.slice(0, 3))

    expect(hero().getByTestId('result-title')).toHaveTextContent('Brooklyn 99')
    expect(altTitles()).toEqual(['Fallout, 56% match', 'The Bear, 50% match'])
  })

  it('hasta_5_alternativas', async () => {
    const many = rankSuggestions(BAJON, { ...suggestDefaults, userPlatforms: new Set(['apple']) })
    expect(many.length).toBeGreaterThan(6)

    await renderResult(many)

    expect(altCards()).toHaveLength(5)
  })

  it('sin_alternativas_no_hay_carrusel', async () => {
    await renderResult(BAJON_RANKING.slice(0, 1))

    expect(altCards()).toHaveLength(0)
    expect(screen.queryByText('¿No te convence?')).toBeNull()
  })

  it('carrusel_con_titulo_y_subtitulo', async () => {
    await renderResult()

    expect(screen.getByText('¿No te convence?')).toBeOnTheScreen()
    expect(screen.getByText('Toca otra opción')).toBeOnTheScreen()
    const fallout = within(screen.getByTestId('result-alt-fallout'))
    expect(fallout.getByText('Fallout')).toBeOnTheScreen()
    expect(fallout.getByText('Acción')).toBeOnTheScreen()
    expect(fallout.getByText('56%')).toBeOnTheScreen()
  })

  it('chip_plataforma_sin_coincidencia', async () => {
    const tedLasso = catalog.find((title) => title.id === 'ted-lasso')!
    await renderResult([{ title: tedLasso, score: 0.659, match: 66 }])

    expect(hero().getByText('TV+')).toBeOnTheScreen()
    expect(hero().getByText('▶ Ver en TV+')).toBeOnTheScreen()
    expect(styleOf('result-watch')).toMatchObject({ backgroundColor: '#555a60' })
  })

  it('accesibilidad', async () => {
    await renderResult()

    expect(screen.getByLabelText('Brooklyn 99, 75% match')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Fallout, 56% match' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: '▶ Ver en Netflix' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Cambiar mood' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Empezar de nuevo' })).toBeOnTheScreen()

    // Jest does not lay out: the touch areas are checked by the token they use.
    expect(layout.touchTarget).toBeGreaterThanOrEqual(44)
    for (const id of ['result-watch', 'result-redo-mood', 'result-alt-fallout']) {
      expect(styleOf(id)).toMatchObject({ minHeight: layout.touchTarget, minWidth: layout.touchTarget })
    }
  })

  it('entrada_con_spring_y_stagger', async () => {
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    const withDelay = jest.spyOn(Reanimated, 'withDelay')

    await renderResult()

    const durations = withTiming.mock.calls.map(([, config]) => config?.duration)
    expect(durations).toContain(motion.result.heroEntry)
    expect(motion.result.heroEntry).toBe(550)
    const delays = withDelay.mock.calls.map(([delay]) => delay)
    expect(motion.result.stagger).toBe(60)
    expect(delays).toEqual(expect.arrayContaining([0, 60, 120, 180, 240]))
  })

  it('no_hay_peticiones_de_red', async () => {
    jest.useFakeTimers()
    const fetchSpy = jest.fn()
    const original = globalThis.fetch
    globalThis.fetch = fetchSpy
    try {
      await renderResult()
      await fireEvent.press(screen.getByTestId('result-watch'))
      await fireEvent.press(screen.getByTestId('result-alt-fallout'))
      await act(async () => jest.advanceTimersByTime(1400))
    } finally {
      globalThis.fetch = original
    }
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('no_ajusta_gustos', async () => {
    const before = { ...suggestDefaults.taste }
    await renderResult()

    await fireEvent.press(screen.getByTestId('result-alt-fallout'))

    expect(suggestDefaults.taste).toEqual(before)
  })
})
