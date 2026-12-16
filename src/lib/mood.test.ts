import { hexToHsl, moodColor, moodHSL, moodWord } from '@/lib/mood'
import { colors } from '@/theme/tokens'

// Anchors of the task ("Color y cara de la burbuja"), HSL.
const EUFORIA = [28, 100, 68]
const TENSION = [347, 76, 55]
const EN_PAZ = [168, 58, 68]
const BAJON = [228, 37, 42]

function expectHsl(actual: readonly number[], expected: readonly number[]) {
  expect(actual).toHaveLength(3)
  expected.forEach((value, index) => expect(actual[index]).toBeCloseTo(value, 6))
}

describe('moodWord', () => {
  it('mood_word_tabla_completa', () => {
    // One point per row of the task's "Palabra de estado" table, in order.
    const rows: [number, number, string][] = [
      [0.9, 0.9, 'Eufórico'],
      [0.9, -0.9, 'En paz'],
      [-0.9, 0.9, 'Estresado'],
      [-0.6, -0.6, 'De bajón'],
      [0.9, 0, 'Contento'],
      [-0.9, 0, 'Algo bajo'],
      [0, 0.9, 'Con energía'],
      [0, -0.9, 'Sin energía'],
      [0.2, -0.2, 'Neutro'],
    ]

    for (const [v, a, word] of rows) {
      expect(moodWord(v, a)).toBe(word)
    }
    // The thresholds are strict: exactly 0.3 is not past them.
    expect(moodWord(0.3, 0.3)).toBe('Neutro')
    expect(moodWord(-0.3, -0.3)).toBe('Neutro')
  })
})

describe('moodHSL', () => {
  it('mood_hsl_en_las_esquinas', () => {
    expectHsl(moodHSL(1, 1), EUFORIA)
    expectHsl(moodHSL(-1, 1), TENSION)
    expectHsl(moodHSL(1, -1), EN_PAZ)
    expectHsl(moodHSL(-1, -1), BAJON)

    // At the corners k = 1, so the colour shown is moodHSL itself (criterion 7).
    expect(moodColor(1, 1).k).toBe(1)
    expectHsl(moodColor(1, 1).hsl, EUFORIA)
    expectHsl(moodColor(-1, 1).hsl, TENSION)
    expectHsl(moodColor(1, -1).hsl, EN_PAZ)
    expectHsl(moodColor(-1, -1).hsl, BAJON)
  })

  it('hue_por_el_camino_corto', () => {
    const [hue] = moodHSL(0, 1)

    expect(Math.abs(hue - 7.5)).toBeLessThanOrEqual(0.5)
    expect(hue > 90 && hue < 270).toBe(false)
  })
})

describe('moodColor', () => {
  it('color_inicial_es_violeta (neutral is colors.violeta at k = 0)', () => {
    const { k, hsl } = moodColor(0, 0)

    expect(k).toBe(0)
    expect(hsl).toEqual(hexToHsl(colors.violeta))
  })
})
