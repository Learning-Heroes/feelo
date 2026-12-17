import type { RankContext } from '@/features/suggest/rankSuggestions'

// Task "Default context", copied literally: the ranking context until the shared state between
// Discover, Suggest and Profile exists. Frozen: picking an alternative never changes the taste.
export const suggestDefaults: RankContext = Object.freeze({
  taste: Object.freeze({
    Comedia: 0.7,
    Acción: 0.7,
    Feelgood: 0.6,
    Thriller: 0.6,
    Drama: 0.55,
    Romance: 0.5,
    Relax: 0.5,
    Intenso: 0.55,
  }),
  seen: new Set<string>(),
  unseen: new Set<string>(),
  userPlatforms: new Set(['netflix', 'prime', 'disney'] as const),
})
