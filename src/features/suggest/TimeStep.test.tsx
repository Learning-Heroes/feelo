import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

import { TimeStep } from '@/features/suggest/TimeStep'
import { type TimeLimit, useSuggestFlow } from '@/features/suggest/useSuggestFlow'

const TRACK = 300
const CONFIRM = 'Buscar mi match'
const xOf = (value: number) => ((value - 15) / (190 - 15)) * TRACK

async function renderStep(onConfirm: (time: TimeLimit) => void = jest.fn(), time: TimeLimit | null = null) {
  await render(
    <GestureHandlerRootView>
      <TimeStep time={time} onConfirm={onConfirm} active />
    </GestureHandlerRootView>,
  )
  await act(async () => {
    fireEvent(screen.getByRole('adjustable', { name: 'Tiempo disponible' }), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: TRACK, height: 44 } },
    })
  })
}

async function drag(from: number, to: number) {
  await act(async () => {
    const controller = createGestureController('time-slider-pan')
    controller.begin({ x: from, y: 22 })
    controller.activate({ x: from, y: 22 })
    controller.update({ x: to, y: 22 })
    controller.end({ x: to, y: 22 })
  })
}

describe('TimeStep', () => {
  afterEach(() => jest.restoreAllMocks())

  it('arranca_en_90', async () => {
    await renderStep()

    expect(screen.getByTestId('time-value')).toHaveTextContent('1 h 30 min')
    expect(screen.getByRole('adjustable', { name: 'Tiempo disponible' }).props.accessibilityValue).toMatchObject({
      now: 90,
      text: '1 h 30 min',
    })
    // The scale is decorative (the slider announces its range), so it is hidden from assistive tech.
    expect(screen.getByText('15 min', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByText('3 h+', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: CONFIRM })).toBeOnTheScreen()
  })

  it('sin_confirmar_no_avanza', async () => {
    const { result } = await renderHook(() => useSuggestFlow())
    await act(async () => result.current.confirmMood({ v: 0, a: 0 }))
    await act(async () => result.current.chooseIntent('repair'))
    await act(async () => result.current.chooseFormat('movie'))
    expect(result.current.state.step).toBe(3)
    const confirmTime = jest.fn<void, [TimeLimit]>((time) => result.current.confirmTime(time))

    await renderStep(confirmTime)
    await drag(xOf(90), xOf(120))

    expect(screen.getByTestId('time-value')).toHaveTextContent('2 h')
    expect(confirmTime).not.toHaveBeenCalled()
    expect(result.current.state.step).toBe(3)
    expect(result.current.state.time).toBeNull()
  })

  it('no_hay_peticiones_de_red', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.reject(new Error('no network')))
    const onConfirm = jest.fn()

    await renderStep(onConfirm)
    await drag(xOf(90), xOf(150))
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: CONFIRM }))
    })

    expect(onConfirm).toHaveBeenCalledWith(150)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
