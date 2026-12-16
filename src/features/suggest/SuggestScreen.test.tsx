import { act, render, renderHook, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import { useSuggestFlow } from '@/features/suggest/useSuggestFlow'
import { AmbientProvider } from '@/hooks/useAmbient'

// Route files can't live in app/ next to a test, so the real route is imported here.
import SugerirRoute from '../../../app/(app)/(tabs)/sugerir'

/** The rendered tree with every function prop and every `handlerTags` value replaced by a
 * placeholder: two renders create different handler instances and gesture-handler tags, so only
 * which props are functions and where `handlerTags` sits is compared, not identity. */
function withFunctionPlaceholders(tree: unknown): unknown {
  return JSON.parse(
    JSON.stringify(tree, (key, value: unknown) => {
      if (key === 'handlerTags') return '[handlerTags]'
      return typeof value === 'function' ? '[Function]' : value
    }),
  )
}

/** Gesture root and the ambient provider MoodGrid reads. */
function Root({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView>
      <AmbientProvider>{children}</AmbientProvider>
    </GestureHandlerRootView>
  )
}

describe('SuggestScreen', () => {
  afterEach(() => jest.restoreAllMocks())

  it('ruta_sugerir_solo_devuelve_la_pantalla', async () => {
    const { unmount } = await render(<SuggestScreen />, { wrapper: Root })
    const expected = screen.toJSON()
    await unmount()

    await render(<SugerirRoute />, { wrapper: Root })

    expect(withFunctionPlaceholders(screen.toJSON())).toEqual(withFunctionPlaceholders(expected))
  })

  it('no_hay_peticiones_de_red', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.reject(new Error('no network')))

    await render(<SuggestScreen />, { wrapper: Root })
    expect(screen.getByText('Paso 1 · Tu momento')).toBeOnTheScreen()

    const { result } = await renderHook(() => useSuggestFlow())
    await act(async () => result.current.confirmMood({ v: 0.4, a: -0.2 }))
    await act(async () => result.current.chooseIntent('repair'))
    await act(async () => result.current.chooseFormat('series'))
    await act(async () => result.current.confirmTime(90))

    expect(result.current.state.step).toBe(4)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
