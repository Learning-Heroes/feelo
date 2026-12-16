// Shared mock platforms (prototype feelo-app.html PLATFORMS), keyed by platform in the task's order.
// name: display name · ch: badge letter ('' for none) · c: brand colour (mock data, not a theme token).
export interface Platform {
  name: string
  ch: string
  c: string
}

export const platforms = {
  netflix: { name: 'Netflix', ch: 'N', c: '#e50914' },
  prime: { name: 'Prime', ch: 'P', c: '#00a8e1' },
  disney: { name: 'Disney+', ch: 'D+', c: '#2456e6' },
  hbo: { name: 'Max', ch: 'M', c: '#8a2be2' },
  apple: { name: 'TV+', ch: '', c: '#555a60' },
} as const satisfies Record<string, Platform>

export type PlatformKey = keyof typeof platforms
