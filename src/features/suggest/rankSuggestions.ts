import { targetMood } from '@/features/suggest/targetMood'
import type { Format, Intent, Mood, TimeLimit } from '@/features/suggest/useSuggestFlow'
import { catalog, type CatalogItem } from '@/lib/mocks/catalog'
import type { GenreName } from '@/lib/mocks/genres'
import type { PlatformKey } from '@/lib/mocks/platforms'

// Temporary in-app mock of the Algoritmo (task "Mock ranking"): the endpoint replaces it later,
// so callers hand the ranked list to the UI and never score themselves.

export interface Suggestion {
  title: CatalogItem
  score: number
  /** round(score · 100), shown as "{match}% match". */
  match: number
}

export interface RankInput {
  mood: Mood
  intent: Intent
  format: Format
  time: TimeLimit
}

export interface RankContext {
  taste: Readonly<Record<GenreName, number>>
  /** Title ids already reacted to: left out of the pool. */
  seen: ReadonlySet<string> | ReadonlyMap<string, unknown>
  /** Title ids marked as not seen: a small bonus. */
  unseen: ReadonlySet<string>
  userPlatforms: ReadonlySet<PlatformKey>
}

// Task "Score", copied literally.
const WEIGHT = { taste: 0.45, moodFit: 0.35, prior: 0.2, unseen: 0.05 } as const
/** ≈ √8, the longest distance in the (v, a) plane. */
const MAX_DISTANCE = 2.83
const PRIOR_FIRST = 0.15
const PRIOR_SECOND = 0.1
/** The platform filter only applies if it leaves at least this many titles. */
const MIN_PLATFORM_POOL = 3
const DECIMALS = 1000

type Quadrant = 'V+A+' | 'V+A-' | 'V-A+' | 'V-A-'

// Task "Prior table": per quadrant of the user's mood and intent, the first and second genre.
const PRIOR_TABLE: Record<Quadrant, Record<Intent, readonly [GenreName, GenreName]>> = {
  'V+A+': { repair: ['Feelgood', 'Comedia'], congruent: ['Acción', 'Comedia'], explore: ['Thriller', 'Drama'] },
  'V+A-': { repair: ['Acción', 'Comedia'], congruent: ['Relax', 'Romance'], explore: ['Thriller', 'Intenso'] },
  'V-A+': { repair: ['Comedia', 'Feelgood'], congruent: ['Thriller', 'Intenso'], explore: ['Relax', 'Romance'] },
  'V-A-': { repair: ['Comedia', 'Feelgood'], congruent: ['Drama', 'Romance'], explore: ['Acción', 'Thriller'] },
}

const quadrantOf = ({ v, a }: Mood): Quadrant => `${v >= 0 ? 'V+' : 'V-'}${a >= 0 ? 'A+' : 'A-'}`

function priorOf(genre: GenreName, mood: Mood, intent: Intent): number {
  const [first, second] = PRIOR_TABLE[quadrantOf(mood)][intent]
  if (genre === first) return PRIOR_FIRST
  if (genre === second) return PRIOR_SECOND
  return 0
}

/** Applies a filter only when what it leaves has at least `min` titles. */
function softFilter(pool: readonly CatalogItem[], keep: (title: CatalogItem) => boolean, min: number) {
  const filtered = pool.filter(keep)
  return filtered.length >= min ? filtered : pool
}

function poolFor({ format, time }: RankInput, { seen, userPlatforms }: RankContext): readonly CatalogItem[] {
  const ofFormat = catalog.filter((title) => title.type === format)
  let pool: readonly CatalogItem[] = ofFormat.filter((title) => !seen.has(title.id))
  if (time !== 'unlimited') pool = softFilter(pool, (title) => title.durationMin <= time, 1)
  pool = softFilter(pool, (title) => title.platforms.some((p) => userPlatforms.has(p)), MIN_PLATFORM_POOL)
  return pool.length > 0 ? pool : ofFormat
}

/**
 * Mock ranking of the catalog for a Suggest check-in: pool (format, not seen, time and platform
 * filters), then score = taste + mood fit + prior (+ unseen bonus), rounded to 3 decimals and
 * sorted high to low. `random` feeds targetMood for explore.
 */
export function rankSuggestions(input: RankInput, context: RankContext, random: () => number = Math.random): Suggestion[] {
  const target = targetMood(input.mood, input.intent, random)

  return poolFor(input, context)
    .map((title) => {
      const distance = Math.hypot(title.valence - target.v, title.arousal - target.a)
      const raw =
        WEIGHT.taste * context.taste[title.genre] +
        WEIGHT.moodFit * (1 - distance / MAX_DISTANCE) +
        WEIGHT.prior * (priorOf(title.genre, input.mood, input.intent) / PRIOR_FIRST) +
        (context.unseen.has(title.id) ? WEIGHT.unseen : 0)
      const score = Math.round(raw * DECIMALS) / DECIMALS
      return { title, score, match: Math.round(score * 100) }
    })
    .sort((a, b) => b.score - a.score)
}
