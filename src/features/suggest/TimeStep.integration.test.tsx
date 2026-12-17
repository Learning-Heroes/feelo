import { act, fireEvent, render, screen, within } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import * as FlowModule from '@/features/suggest/useSuggestFlow'
import type { SuggestFlow, TimeLimit } from '@/features/suggest/useSuggestFlow'
import { AmbientProvider } from '@/hooks/useAmbient'

const TRACK = 300
const CONFIRM = 'Buscar mi match'
const xOf = (value: number) => ((value - 15) / (190 - 15)) * TRACK

function App({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView>
      <AmbientProvider>{children}</AmbientProvider>
    </GestureHandlerRootView>
  )
}

/** SuggestScreen with its real flow, exposing the flow and a spy on confirmTime. */
async function renderScreen() {
  const useSuggestFlow = FlowModule.useSuggestFlow
  const flow: { current: SuggestFlow | null } = { current: null }
  const confirmTime = jest.fn<void, [TimeLimit]>()
  jest.spyOn(FlowModule, 'useSuggestFlow').mockImplementation(() => {
    const real = useSuggestFlow()
    confirmTime.mockImplementation(real.confirmTime)
    flow.current = { ...real, confirmTime }
    return flow.current
  })

  await render(<SuggestScreen />, { wrapper: App })
  await act(async () => {
    fireEvent(slider(), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: TRACK, height: 44 } } })
  })
  return { flow, confirmTime }
}

const timeStep = () => within(screen.getByTestId('suggest-step-3'))
const slider = () => timeStep().getByRole('adjustable', { name: 'Tiempo disponible' })

/** Steps 1-3 answered through the flow's actions: the time step becomes the current one. */
async function reachTimeStep(flow: { current: SuggestFlow | null }) {
  await act(async () => flow.current?.confirmMood({ v: 0.4, a: -0.2 }))
  await act(async () => flow.current?.chooseIntent('repair'))
  await act(async () => flow.current?.chooseFormat('series'))
  expect(flow.current?.state.step).toBe(3)
}

async function dragTo(value: number) {
  await act(async () => {
    const controller = createGestureController('time-slider-pan')
    controller.begin({ x: xOf(90), y: 22 })
    controller.activate({ x: xOf(90), y: 22 })
    controller.update({ x: xOf(value), y: 22 })
    controller.end({ x: xOf(value), y: 22 })
  })
}

async function confirm() {
  await act(async () => {
    fireEvent.press(timeStep().getByRole('button', { name: CONFIRM }))
  })
}

describe('TimeStep + useSuggestFlow', () => {
  afterEach(() => jest.restoreAllMocks())

  it('confirmar_120', async () => {
    const { flow, confirmTime } = await renderScreen()
    await reachTimeStep(flow)

    await dragTo(120)
    expect(timeStep().getByTestId('time-value')).toHaveTextContent('2 h')
    await confirm()

    expect(confirmTime).toHaveBeenCalledTimes(1)
    expect(confirmTime).toHaveBeenCalledWith(120)
    expect(flow.current?.state.step).toBe(4)
    expect(flow.current?.state.time).toBe(120)
  })

  it('confirmar_190_es_sin_limite', async () => {
    const { flow, confirmTime } = await renderScreen()
    await reachTimeStep(flow)

    await dragTo(190)
    expect(timeStep().getByTestId('time-value')).toHaveTextContent('3 h o más')
    await confirm()

    expect(confirmTime).toHaveBeenCalledWith('unlimited')
    expect(flow.current?.state.step).toBe(4)
    expect(flow.current?.state.time).toBe('unlimited')
  })

  it('recuerda_el_ultimo_valor', async () => {
    const { flow } = await renderScreen()
    await reachTimeStep(flow)
    await dragTo(60)
    await confirm()

    await act(async () => flow.current?.redoMood())
    await reachTimeStep(flow)

    expect(timeStep().getByTestId('time-value')).toHaveTextContent('1 h')
    expect(slider().props.accessibilityValue).toMatchObject({ now: 60, text: '1 h' })
  })

  it('restart_vuelve_a_90', async () => {
    const { flow } = await renderScreen()
    await reachTimeStep(flow)
    await dragTo(60)
    await confirm()

    await act(async () => flow.current?.restart())
    await reachTimeStep(flow)

    expect(timeStep().getByTestId('time-value')).toHaveTextContent('1 h 30 min')
    expect(slider().props.accessibilityValue).toMatchObject({ now: 90, text: '1 h 30 min' })
  })
})
