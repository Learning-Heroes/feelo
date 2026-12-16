import { colors } from '@/theme/tokens'

/** Colour as [hue 0–360, saturation %, lightness %]. */
export type Hsl = readonly [number, number, number]

export type MoodWord =
  | 'Eufórico'
  | 'En paz'
  | 'Estresado'
  | 'De bajón'
  | 'Contento'
  | 'Algo bajo'
  | 'Con energía'
  | 'Sin energía'
  | 'Neutro'

export interface MoodColor {
  /** Intensity: 0 at the centre (the neutral "o"), 1 from 45 % of the way out. */
  k: number
  hsl: Hsl
}

/** |v| or |a| past this names a quadrant (moodWord) and draws brows or closed eyes. */
export const MOOD_THRESHOLD = 0.3

/** Distance from the centre at which the colour and the face are complete. */
const FULL_INTENSITY_AT = 0.45

// Brand book v0.2 §4.2: the four corner anchors of the mood spectrum, HSL.
const ANCH = {
  euf: [28, 100, 68],
  paz: [168, 58, 68],
  ten: [347, 76, 55],
  baj: [228, 37, 42],
} as const

const lerp = (from: number, to: number, t: number) => from + (to - from) * t

/** Hue interpolation along the shortest way round the colour wheel. */
const hlerp = (from: number, to: number, t: number) => {
  const d = ((to - from + 540) % 360) - 180
  return (from + d * t + 360) % 360
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

function blend(from: Hsl, to: Hsl, t: number): Hsl {
  return [hlerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)]
}

/**
 * Mood colour of Brand book §4.2: bilinear HSL interpolation of the four anchors, hue by the
 * shortest way. v = valence [-1, 1], a = arousal [-1, 1].
 */
export function moodHSL(v: number, a: number): Hsl {
  const tx = (v + 1) / 2
  const ty = (a + 1) / 2
  const top = blend(ANCH.ten, ANCH.euf, tx)
  const bottom = blend(ANCH.baj, ANCH.paz, tx)
  return blend(bottom, top, ty)
}

/** `#RRGGBB` → HSL. */
export function hexToHsl(hex: string): Hsl {
  const value = Number.parseInt(hex.replace('#', ''), 16)
  const [r, g, b] = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => channel / 255) as [
    number,
    number,
    number,
  ]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l * 100]

  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(h * 60 + 360) % 360, s * 100, l * 100]
}

/** The neutral mood is the brand: Violeta Feelo at the centre of the grid. */
export const NEUTRAL_HSL: Hsl = hexToHsl(colors.violeta)

/** Colour shown for a mood: from the neutral violeta to moodHSL(v, a) by intensity k. */
export function moodColor(v: number, a: number): MoodColor {
  const k = clamp(Math.hypot(v, a) / FULL_INTENSITY_AT, 0, 1)
  if (k === 0) return { k, hsl: NEUTRAL_HSL }
  return { k, hsl: blend(NEUTRAL_HSL, moodHSL(v, a), k) }
}

/** The mood in one word (task table "Palabra de estado", checked in this order). */
export function moodWord(v: number, a: number): MoodWord {
  const t = MOOD_THRESHOLD
  if (v > t && a > t) return 'Eufórico'
  if (v > t && a < -t) return 'En paz'
  if (v < -t && a > t) return 'Estresado'
  if (v < -t && a < -t) return 'De bajón'
  if (v > t) return 'Contento'
  if (v < -t) return 'Algo bajo'
  if (a > t) return 'Con energía'
  if (a < -t) return 'Sin energía'
  return 'Neutro'
}

/** CSS colour string React Native understands, optionally with alpha. */
export function hslString([h, s, l]: Hsl, alpha?: number): string {
  return alpha === undefined ? `hsl(${h}, ${s}%, ${l}%)` : `hsla(${h}, ${s}%, ${l}%, ${alpha})`
}
