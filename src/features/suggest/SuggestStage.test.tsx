import { act, render, renderHook, screen, within } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import type { ReactNode } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'

import { SUGGEST_STEPS } from '@/features/suggest/SuggestScreen'
import { SuggestStage } from '@/features/suggest/SuggestStage'
import { useSuggestFlow } from '@/features/suggest/useSuggestFlow'
import { motion } from '@/theme/tokens'
import { AmbientProvider } from '@/hooks/useAmbient'

// Texts table of the task, copied literally. The result screen (4) has no subtitle.
const TEXTS = [
  { label: 'Paso 1 · Tu momento', title: '¿Cómo estás ahora mismo?', subtitle: 'Arrastra la burbuja hasta donde sientas que estás.' },
  { label: 'Paso 2 · Tu plan', title: '¿Qué buscas para este rato?', subtitle: 'Elige qué quieres que el contenido haga por ti.' },
  { label: 'Paso 3 · Formato', title: '¿Peli o serie?', subtitle: 'Toca la que te pida el cuerpo hoy.' },
  { label: 'Paso 4 · Tu tiempo', title: '¿De cuánto tiempo dispones?', subtitle: 'Desliza para ajustar tu rato disponible.' },
  { label: 'Listo en 4 toques', title: 'Tu match', subtitle: undefined },
]

const STEPS = [0, 1, 2, 3, 4] as const

/** The flow reached through useSuggestFlow's actions, advanced to the given step. */
async function flowAt(step: (typeof STEPS)[number]) {
  const { result } = await renderHook(() => useSuggestFlow())
  const actions = [
    () => result.current.confirmMood({ v: 0.4, a: -0.2 }),
    () => result.current.chooseIntent('repair'),
    () => result.current.chooseFormat('series'),
    () => result.current.confirmTime(90),
  ]
  for (const action of actions.slice(0, step)) {
    await act(async () => action())
  }
  expect(result.current.state.step).toBe(step)
  return result
}

const stepScreen = (n: number) => screen.getByTestId(`suggest-step-${n}`)
const styleOf = (n: number) => StyleSheet.flatten(stepScreen(n).props.style)

/** Gesture root and the ambient provider MoodGrid reads. */
function Root({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView>
      <AmbientProvider>{children}</AmbientProvider>
    </GestureHandlerRootView>
  )
}

describe('SuggestStage', () => {
  afterEach(() => jest.restoreAllMocks())

  it('cada_paso_muestra_sus_textos', async () => {
    for (const n of STEPS) {
      const flow = await flowAt(n)
      const { unmount } = await render(<SuggestStage flow={flow.current} steps={SUGGEST_STEPS} />, { wrapper: Root })

      const active = within(stepScreen(n))
      expect(stepScreen(n).props.pointerEvents).not.toBe('none')
      expect(styleOf(n).opacity).toBe(1)
      expect(active.getByText(TEXTS[n]!.label)).toBeOnTheScreen()
      expect(active.getByText(TEXTS[n]!.title)).toBeOnTheScreen()
      const subtitle = TEXTS[n]!.subtitle
      if (subtitle === undefined) {
        expect(active.queryByTestId('suggest-step-subtitle')).toBeNull()
      } else {
        expect(active.getByTestId('suggest-step-subtitle')).toHaveTextContent(subtitle)
      }

      await unmount()
    }
  })

  it('el_paso_4_muestra_el_resultado', async () => {
    const before = await flowAt(3)
    const { unmount } = await render(<SuggestStage flow={before.current} steps={SUGGEST_STEPS} />, { wrapper: Root })
    // No time chosen yet: the result screen has no body.
    expect(within(stepScreen(4)).queryByTestId('result-hero')).toBeNull()
    await unmount()

    const flow = await flowAt(4)
    await render(<SuggestStage flow={flow.current} steps={SUGGEST_STEPS} />, { wrapper: Root })

    const result = within(stepScreen(4))
    expect(result.getByTestId('result-hero')).toBeOnTheScreen()
    expect(result.getByText('Top match')).toBeOnTheScreen()
    expect(result.getByRole('button', { name: 'Cambiar mood' })).toBeOnTheScreen()
    expect(result.getByRole('button', { name: 'Empezar de nuevo' })).toBeOnTheScreen()
  })

  it('solo_la_activa_recibe_toques', async () => {
    const flow = await flowAt(2)

    await render(<SuggestStage flow={flow.current} steps={SUGGEST_STEPS} />, { wrapper: Root })

    expect(stepScreen(2).props.pointerEvents).not.toBe('none')
    for (const n of [0, 1, 3, 4]) {
      expect(stepScreen(n).props.pointerEvents).toBe('none')
    }
  })

  it('reduce_motion_usa_fundido', async () => {
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true)
    // D8: only the step-screen transition animations are asserted. Each call records whether it
    // came from SuggestStepScreen; other components' own animations (PrimaryButton's tap) are
    // left out.
    const fromStepScreen: boolean[] = []
    const originalWithTiming = Reanimated.withTiming
    const withTiming = jest.spyOn(Reanimated, 'withTiming').mockImplementation((...args) => {
      fromStepScreen.push(new Error().stack?.includes('SuggestStepScreen.tsx') ?? false)
      return originalWithTiming(...args)
    })
    const flow = await flowAt(0)
    await render(<SuggestStage flow={flow.current} steps={SUGGEST_STEPS} />, { wrapper: Root })
    withTiming.mockClear()
    fromStepScreen.length = 0

    await act(async () => flow.current.confirmMood({ v: 0.4, a: -0.2 }))
    await screen.rerender(<SuggestStage flow={flow.current} steps={SUGGEST_STEPS} />)

    for (const n of STEPS) {
      expect(styleOf(n).transform).toBeUndefined()
      expect(styleOf(n).opacity).toBe(n === 1 ? 1 : 0)
    }
    const stepTransitionCalls = withTiming.mock.calls.filter((_call, i) => fromStepScreen[i])
    expect(stepTransitionCalls.length).toBeGreaterThan(0)
    for (const [, config] of stepTransitionCalls) {
      expect(config).toMatchObject({ duration: motion.duration.reduceMotionFade })
    }
  })
})
