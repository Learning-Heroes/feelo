// Shared mock genres (prototype feelo-app.html GENRE_META): the 8 in-house vibes with their emoji,
// keyed by genre name in the prototype's order.
export interface Genre {
  emoji: string
}

export const genres = {
  Feelgood: { emoji: '🌤️' },
  Comedia: { emoji: '😂' },
  Drama: { emoji: '🎭' },
  Thriller: { emoji: '🫣' },
  Acción: { emoji: '💥' },
  Relax: { emoji: '🧘' },
  Romance: { emoji: '💞' },
  Intenso: { emoji: '🔥' },
} as const satisfies Record<string, Genre>

export type GenreName = keyof typeof genres
