import { LinearGradient } from 'expo-linear-gradient'
import { Text, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { ReactionIcon, type HistoryReaction } from '@/features/profile/icons/ReactionIcon'
import { historyMeta, profileCopy } from '@/features/profile/profileCopy'
import { catalog, type CatalogItem } from '@/lib/mocks/catalog'

export interface HistoryEntry {
  /** Catalog `id` of the title. */
  titleId: string
  reaction: HistoryReaction
}

export interface HistoryListProps {
  entries: readonly HistoryEntry[]
}

/** Most items the list shows. */
const MAX_ITEMS = 6

interface HistoryRow {
  item: CatalogItem
  reaction: HistoryReaction
}

// Recently rated titles: the first 6 entries found in the catalog (unknown ids are skipped), or
// the empty text when there are none.
export function HistoryList({ entries }: HistoryListProps) {
  const rows = entries
    .flatMap((entry): HistoryRow[] => {
      const item = catalog.find((candidate) => candidate.id === entry.titleId)
      return item ? [{ item, reaction: entry.reaction }] : []
    })
    .slice(0, MAX_ITEMS)

  return (
    <GlassSurface variant="panel" style={styles.list}>
      {rows.length === 0 ? (
        <Text style={styles.empty}>{profileCopy.historyEmpty}</Text>
      ) : (
        rows.map((row) => <HistoryItem key={row.item.id} {...row} />)
      )}
    </GlassSurface>
  )
}

function HistoryItem({ item, reaction }: HistoryRow) {
  const { theme } = useUnistyles()
  const { start, end } = theme.layout.profile.historyThumb

  return (
    <View testID="history-item" style={styles.item}>
      <View testID="history-thumb" style={styles.thumb}>
        <LinearGradient colors={item.gradient} start={start} end={end} style={StyleSheet.absoluteFill} />
        <Text style={styles.emoji}>{item.emoji}</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.meta}>{historyMeta(item)}</Text>
      </View>
      <View testID="history-reaction" style={reaction === 'left' ? styles.rotated : undefined}>
        <ReactionIcon reaction={reaction} color={theme.colors.lavanda} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  list: {
    borderRadius: theme.radius.card,
  },
  empty: {
    ...theme.typography.historyEmpty,
    color: theme.colors.texto3,
    textAlign: 'center',
    padding: theme.layout.profile.historyEmptyPadding,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.profile.historyItem.gap,
    paddingVertical: theme.layout.profile.historyItem.paddingVertical,
    paddingHorizontal: theme.layout.profile.historyItem.paddingHorizontal,
  },
  thumb: {
    width: theme.layout.profile.historyThumb.size,
    height: theme.layout.profile.historyThumb.size,
    borderRadius: theme.layout.profile.historyThumb.radius,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: theme.typography.historyEmoji,
  texts: { flex: 1 },
  title: {
    ...theme.typography.historyTitle,
    color: theme.colors.texto1,
  },
  meta: {
    ...theme.typography.historyMeta,
    color: theme.colors.texto3,
  },
  rotated: {
    transform: [{ rotate: theme.layout.profile.reactionLeftRotate }],
  },
}))
