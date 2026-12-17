// User-facing strings and mock data of Profile. Constants until the app has i18n (Decision 001).
import type { SettingKey } from '@/features/profile/icons/SettingsIcon'
import type { CatalogItem } from '@/lib/mocks/catalog'

export const profileCopy = {
  title: 'Perfil',
  settingsPill: 'Ajustes',
  name: 'Alex Ferrer',
  handle: '@alexf · desde 2026',
  stats: { rated: 'Valorados', loved: 'Me encantó', toWatch: 'Por ver' },
  sections: { platforms: 'Mis plataformas', history: 'Visto recientemente', plan: 'Mi plan' },
  historyEmpty: 'Valora clips en Descubre y aparecerán aquí',
  plan: {
    name: 'Feelo Pro',
    badge: 'Activo',
    price: '4,99 €/mes · Se renueva el 12 sep 2026',
    features: 'Sugerencias ilimitadas · Sin anuncios · Icono "mi mood"',
  },
  chevron: '›',
} as const

/** Content type as shown in the history meta. */
export const contentTypeLabels: Record<CatalogItem['type'], string> = {
  movie: 'Película',
  series: 'Serie',
}

/** "<Película|Serie> · <genre>". */
export const historyMeta = (item: Pick<CatalogItem, 'type' | 'genre'>) => `${contentTypeLabels[item.type]} · ${item.genre}`

/** Stat as announced by VoiceOver, e.g. "0 Valorados". */
export const statLabel = (count: number, label: string) => `${count} ${label}`

export interface SettingRow {
  key: SettingKey
  label: string
}

// Display order of the settings rows.
export const settingRows: readonly SettingRow[] = [
  { key: 'notifications', label: 'Notificaciones' },
  { key: 'language', label: 'Idioma y región' },
  { key: 'privacy', label: 'Privacidad y datos' },
  { key: 'subscription', label: 'Gestionar suscripción' },
  { key: 'logout', label: 'Cerrar sesión' },
]

/** Mock avatar: a smiling MoodFace (v 0.8, a 0, k 1) in lavanda. */
export const avatarMood = { v: 0.8, a: 0, k: 1 } as const
