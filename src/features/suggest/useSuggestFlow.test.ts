import { act, renderHook } from '@testing-library/react-native'

import { useSuggestFlow } from '@/features/suggest/useSuggestFlow'

const INITIAL = { step: 0, mood: { v: 0, a: 0 }, intent: null, format: null, time: null }

async function renderFlow() {
  return renderHook(() => useSuggestFlow())
}

type Flow = Awaited<ReturnType<typeof renderFlow>>['result']

async function advanceTo(result: Flow, step: 1 | 2 | 3 | 4) {
  const actions = [
    () => result.current.confirmMood({ v: 0.4, a: -0.2 }),
    () => result.current.chooseIntent('repair'),
    () => result.current.chooseFormat('series'),
    () => result.current.confirmTime(90),
  ]
  for (const action of actions.slice(0, step)) {
    await act(async () => action())
  }
}

describe('useSuggestFlow', () => {
  it('avance_completo_guarda_el_estado', async () => {
    const { result } = await renderFlow()

    await act(async () => result.current.confirmMood({ v: 0.4, a: -0.2 }))
    expect(result.current.state.step).toBe(1)
    await act(async () => result.current.chooseIntent('repair'))
    expect(result.current.state.step).toBe(2)
    await act(async () => result.current.chooseFormat('series'))
    expect(result.current.state.step).toBe(3)
    await act(async () => result.current.confirmTime(90))

    expect(result.current.state).toEqual({
      step: 4,
      mood: { v: 0.4, a: -0.2 },
      intent: 'repair',
      format: 'series',
      time: 90,
    })
  })

  it('redo_mood_conserva_el_estado', async () => {
    const { result } = await renderFlow()
    await advanceTo(result, 4)

    await act(async () => result.current.redoMood())

    expect(result.current.state).toEqual({
      step: 0,
      mood: { v: 0.4, a: -0.2 },
      intent: 'repair',
      format: 'series',
      time: 90,
    })
  })

  it('restart_vuelve_al_inicio', async () => {
    const { result } = await renderFlow()
    await advanceTo(result, 3)
    expect(result.current.state.step).toBe(3)

    await act(async () => result.current.restart())

    expect(result.current.state).toEqual(INITIAL)
  })

  it('accion_fuera_de_paso_se_ignora', async () => {
    const { result } = await renderFlow()

    await act(async () => result.current.chooseFormat('movie'))

    expect(result.current.state.step).toBe(0)
    expect(result.current.state.format).toBeNull()
    expect(result.current.state).toEqual(INITIAL)
  })

  it('confirm_time_antes_de_tiempo_se_ignora', async () => {
    const { result } = await renderFlow()
    await advanceTo(result, 1)

    await act(async () => result.current.confirmTime(60))

    expect(result.current.state.step).toBe(1)
    expect(result.current.state.time).toBeNull()
  })
})
