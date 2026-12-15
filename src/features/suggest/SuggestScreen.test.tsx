import { act, render, renderHook, screen } from '@testing-library/react-native'

import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import { useSuggestFlow } from '@/features/suggest/useSuggestFlow'

// Route files can't live in app/ next to a test, so the real route is imported here.
import SugerirRoute from '../../../app/(app)/(tabs)/sugerir'

describe('SuggestScreen', () => {
  afterEach(() => jest.restoreAllMocks())

  it('ruta_sugerir_solo_devuelve_la_pantalla', async () => {
    const { unmount } = await render(<SuggestScreen />)
    const expected = screen.toJSON()
    await unmount()

    await render(<SugerirRoute />)

    expect(screen.toJSON()).toEqual(expected)
  })

  it('no_hay_peticiones_de_red', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.reject(new Error('no network')))

    await render(<SuggestScreen />)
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
