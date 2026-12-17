import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

import { TimeSlider } from '@/components/TimeSlider'
// The task's formatter is the one the test cases name ("texto `1 h 45 min`"); the slider
// itself stays generic and only receives it through formatValue.
import { formatTime } from '@/features/suggest/formatTime'

const TRACK = 300
const MIN = 15
const MAX = 190
const STEP = 5
const LABEL = 'Tiempo disponible'
const PAN = 'time-slider-pan'

/** x on a 300-wide track for a value (inverse of the task's value formula). */
const xOf = (value: number) => ((value - MIN) / (MAX - MIN)) * TRACK

interface HarnessProps {
  initial: number
  onChange: (value: number) => void
}

// Holds the value like a parent would: the slider is controlled.
function Harness({ initial, onChange }: HarnessProps) {
  const [value, setValue] = useState(initial)
  return (
    <TimeSlider
      min={MIN}
      max={MAX}
      step={STEP}
      value={value}
      onChange={(next) => {
        onChange(next)
        setValue(next)
      }}
      accessibilityLabel={LABEL}
      formatValue={formatTime}
    />
  )
}

async function renderSlider(initial = 90) {
  const onChange = jest.fn<void, [number]>()
  await render(
    <GestureHandlerRootView>
      <Harness initial={initial} onChange={onChange} />
    </GestureHandlerRootView>,
  )
  await act(async () => {
    fireEvent(slider(), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: TRACK, height: 44 } } })
  })
  return { onChange }
}

const slider = () => screen.getByRole('adjustable', { name: LABEL })
const current = () => slider().props.accessibilityValue as { min: number; max: number; now: number; text: string }

async function drag(xs: number[], end: 'end' | 'cancel' = 'end') {
  await act(async () => {
    const controller = createGestureController(PAN)
    const [first = 0] = xs
    controller.begin({ x: first, y: 22 })
    controller.activate({ x: first, y: 22 })
    for (const x of xs.slice(1)) controller.update({ x, y: 22 })
    const last = xs[xs.length - 1] ?? first
    if (end === 'end') controller.end({ x: last, y: 22 })
    else controller.cancel({ x: last, y: 22 })
  })
}

/** A still finger on the track: the pan begins where it touches and fails on release. */
async function touch(x: number) {
  await act(async () => {
    const controller = createGestureController(PAN)
    controller.begin({ x, y: 22 })
    controller.fail({ x, y: 22 })
  })
}

async function action(actionName: 'increment' | 'decrement') {
  await act(async () => {
    fireEvent(slider(), 'accessibilityAction', { nativeEvent: { actionName } })
  })
}

describe('TimeSlider', () => {
  it('arrastre_actualiza_valor', async () => {
    const { onChange } = await renderSlider()

    // Thumb dragged to 50 %: 15 + 0.5 × 175 = 102.5 → nearest multiple of 5 = 105.
    await drag([xOf(90), TRACK / 2])

    expect(onChange).toHaveBeenLastCalledWith(105)
    expect(current().now).toBe(105)
    expect(current().text).toBe('1 h 45 min')
  })

  it('arrastre_fuera_de_la_pista_satura', async () => {
    const { onChange } = await renderSlider()

    await drag([xOf(90), -50])
    expect(onChange).toHaveBeenLastCalledWith(15)
    expect(current().now).toBe(15)

    await drag([0, TRACK + 50])
    expect(onChange).toHaveBeenLastCalledWith(190)
    expect(current().now).toBe(190)
    expect(current().text).toBe('3 h o más')
  })

  it('toque_en_la_pista', async () => {
    const { onChange } = await renderSlider()

    await touch(0)
    expect(onChange).toHaveBeenLastCalledWith(15)
    expect(current().now).toBe(15)

    await touch(TRACK)
    expect(onChange).toHaveBeenLastCalledWith(190)
    expect(current().now).toBe(190)
  })

  it('gesto_cancelado_conserva_valor', async () => {
    const { onChange } = await renderSlider()

    await drag([xOf(90), xOf(120), xOf(150)], 'cancel')

    expect(onChange).toHaveBeenLastCalledWith(150)
    expect(current().now).toBe(150)
    expect(current().text).toBe('2 h 30 min')
  })

  it('increment_y_decrement', async () => {
    const { onChange } = await renderSlider(90)

    expect(slider().props.accessibilityActions).toEqual(
      expect.arrayContaining([{ name: 'increment' }, { name: 'decrement' }]),
    )

    await action('increment')
    expect(onChange).toHaveBeenLastCalledWith(95)
    expect(current().now).toBe(95)
    expect(current().text).toBe('1 h 35 min')

    await action('decrement')
    expect(onChange).toHaveBeenLastCalledWith(90)
    expect(current().now).toBe(90)
    expect(current().text).toBe('1 h 30 min')
  })

  it('increment_en_el_maximo', async () => {
    await renderSlider(190)

    await action('increment')

    expect(current().now).toBe(190)
    expect(current().text).toBe('3 h o más')
  })

  it('decrement_en_el_minimo', async () => {
    await renderSlider(15)

    await action('decrement')

    expect(current().now).toBe(15)
    expect(current().text).toBe('15 min')
  })

  // Criterion 7, "área táctil mínima de 44 × 44" (no named test case: spec assumption 6).
  it('thumb_tiene_area_tactil_de_44', async () => {
    await renderSlider()

    const thumb = StyleSheet.flatten(screen.getByTestId('time-slider-thumb').props.style)
    expect(thumb.width).toBeGreaterThanOrEqual(44)
    expect(thumb.height).toBeGreaterThanOrEqual(44)
    expect(slider().props.accessibilityValue).toMatchObject({ min: MIN, max: MAX })
  })
})
