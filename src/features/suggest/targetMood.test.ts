import { targetMood } from '@/features/suggest/targetMood'
import type { Intent } from '@/features/suggest/useSuggestFlow'

const fixed = (value: number) => () => value

/** [intent, v, a, random, expected tv, expected ta], from criterion 5 of the task. */
type Example = [Intent, number, number, () => number, number, number]

function expectTarget([intent, v, a, random, tv, ta]: Example) {
  const target = targetMood(intent, v, a, random)
  expect(target.v).toBeCloseTo(tv, 10)
  expect(target.a).toBeCloseTo(ta, 10)
}

describe('targetMood', () => {
  it('target_mood_tabla', () => {
    const examples: Example[] = [
      ['congruent', 0.4, -0.2, fixed(0.5), 0.4, -0.2],
      ['repair', -0.6, -0.6, fixed(0.5), 0.2, 0.1],
      ['repair', 0.5, 0.9, fixed(0.5), 1, 0.6],
      ['explore', 0.5, 0.5, fixed(0.5), -0.3, -0.3],
      ['explore', 0.5, 0.5, fixed(0), -0.5, -0.5],
    ]
    examples.forEach(expectTarget)
  })

  it('repair_satura_en_1', () => {
    expectTarget(['repair', 0.9, -0.9, fixed(0.5), 1, 0.1])
  })

  it('explore_respeta_limites', () => {
    expectTarget(['explore', -1, -1, fixed(1), 0.8, 0.8])
  })

  it('explore_usa_dos_numeros_aleatorios', () => {
    // r1 moves the valence, r2 the arousal: each takes its own draw, in that order.
    const draws = [1, 0]
    const target = targetMood('explore', 0, 0, () => draws.shift() ?? NaN)
    expect(target.v).toBeCloseTo(0.2, 10)
    expect(target.a).toBeCloseTo(-0.2, 10)
  })

  it('explore_recorta_a_menos_1', () => {
    expectTarget(['explore', 1, 1, fixed(0), -0.8, -0.8])
  })
})
