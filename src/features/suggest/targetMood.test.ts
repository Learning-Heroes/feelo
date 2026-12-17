import { targetMood } from '@/features/suggest/targetMood'
import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'

const never = () => {
  throw new Error('random must not be called')
}

function expectMood(actual: Mood, expected: Mood) {
  expect(actual.v).toBeCloseTo(expected.v, 10)
  expect(actual.a).toBeCloseTo(expected.a, 10)
}

describe('targetMood', () => {
  it('target_mood_tabla', () => {
    // Criterion 5: the 5 examples of the task, copied literally.
    const cases: [Intent, Mood, () => number, Mood][] = [
      ['congruent', { v: 0.4, a: -0.2 }, never, { v: 0.4, a: -0.2 }],
      ['repair', { v: -0.6, a: -0.6 }, never, { v: 0.2, a: 0.1 }],
      ['repair', { v: 0.5, a: 0.9 }, never, { v: 1, a: 0.6 }],
      ['explore', { v: 0.5, a: 0.5 }, () => 0.5, { v: -0.3, a: -0.3 }],
      ['explore', { v: 0.5, a: 0.5 }, () => 0, { v: -0.5, a: -0.5 }],
    ]

    for (const [intent, mood, random, expected] of cases) {
      expectMood(targetMood(mood, intent, random), expected)
    }
  })

  it('repair_satura_en_1', () => {
    expectMood(targetMood({ v: 0.9, a: -0.9 }, 'repair', never), { v: 1, a: 0.1 })
  })

  it('explore_respeta_limites', () => {
    expectMood(targetMood({ v: -1, a: -1 }, 'explore', () => 1), { v: 0.8, a: 0.8 })
  })

  it('explore_usa_dos_tiradas', () => {
    // r1 drives v, r2 drives a: with draws 0 then 1, r1 = -0.2 and r2 = 0.2.
    const draws = [0, 1]
    const random = jest.fn(() => draws.shift() ?? NaN)

    expectMood(targetMood({ v: 0.5, a: 0.5 }, 'explore', random), { v: -0.5, a: -0.1 })
    expect(random).toHaveBeenCalledTimes(2)
  })
})
