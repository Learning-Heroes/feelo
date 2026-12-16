import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'

// Task "targetMood": repair lifts the valence and keeps the arousal in a calm-but-awake band;
// explore mirrors the mood at 60 % with a random nudge of up to ±0.2 on each axis.
const REPAIR_LIFT = 0.8
const REPAIR_AROUSAL = { min: 0.1, max: 0.6 }
const EXPLORE_MIRROR = 0.6
const EXPLORE_NUDGE = 0.2

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
const clampUnit = (value: number) => clamp(value, -1, 1)

/** random() in [0, 1) → a nudge in [−0.2, 0.2). */
const nudge = (random: () => number) => random() * 2 * EXPLORE_NUDGE - EXPLORE_NUDGE

/**
 * The mood the content should take the user to, for their mood (v, a) and chosen intent.
 * `random` is a parameter so the result is reproducible; explore draws twice (valence first).
 */
export function targetMood(intent: Intent, v: number, a: number, random: () => number): Mood {
  switch (intent) {
    case 'congruent':
      return { v, a }
    case 'repair':
      return { v: clampUnit(v + REPAIR_LIFT), a: clamp(a, REPAIR_AROUSAL.min, REPAIR_AROUSAL.max) }
    case 'explore': {
      const r1 = nudge(random)
      const r2 = nudge(random)
      return { v: clampUnit(-v * EXPLORE_MIRROR + r1), a: clampUnit(-a * EXPLORE_MIRROR + r2) }
    }
  }
}
