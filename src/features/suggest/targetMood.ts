import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'

// Task "targetMood": constants of the formulas, copied literally.
const REPAIR_LIFT = 0.8
const REPAIR_AROUSAL = { min: 0.1, max: 0.6 } as const
const EXPLORE_MIRROR = -0.6
/** r = random() * JITTER_SPAN - JITTER_HALF, so r is in [-0.2, 0.2]. */
const JITTER_SPAN = 0.4
const JITTER_HALF = 0.2

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
const clampUnit = (value: number) => clamp(value, -1, 1)

/**
 * Mood the suggestion aims for, given the user's mood and intent. congruent keeps it; repair
 * lifts valence and settles arousal; explore mirrors both with a small jitter (two draws of
 * `random`: r1 for v, then r2 for a).
 */
export function targetMood({ v, a }: Mood, intent: Intent, random: () => number): Mood {
  switch (intent) {
    case 'congruent':
      return { v, a }
    case 'repair':
      return { v: clampUnit(v + REPAIR_LIFT), a: clamp(a, REPAIR_AROUSAL.min, REPAIR_AROUSAL.max) }
    case 'explore': {
      const jitter = () => random() * JITTER_SPAN - JITTER_HALF
      const r1 = jitter()
      const r2 = jitter()
      return { v: clampUnit(v * EXPLORE_MIRROR + r1), a: clampUnit(a * EXPLORE_MIRROR + r2) }
    }
  }
}
