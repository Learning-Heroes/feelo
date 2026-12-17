import { Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { profileCopy, statLabel } from '@/features/profile/profileCopy'

export interface ProfileStats {
  rated: number
  loved: number
  toWatch: number
}

export interface StatsRowProps {
  value: ProfileStats
}

const STAT_KEYS = ['rated', 'loved', 'toWatch'] as const

// Three columns (Valorados, Me encantó, Por ver), each announced as one element, e.g. "0 Valorados".
export function StatsRow({ value }: StatsRowProps) {
  return (
    <View style={styles.row}>
      {STAT_KEYS.map((key) => {
        const label = profileCopy.stats[key]
        return (
          <GlassSurface
            key={key}
            variant="panel"
            accessible
            accessibilityLabel={statLabel(value[key], label)}
            style={styles.stat}
          >
            <Text style={styles.value}>{value[key]}</Text>
            <Text style={styles.label}>{label}</Text>
          </GlassSurface>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    gap: theme.layout.profile.statsGap,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.layout.profile.statPadding.vertical,
    paddingHorizontal: theme.layout.profile.statPadding.horizontal,
    borderRadius: theme.radius.card,
  },
  value: {
    ...theme.typography.statValue,
    color: theme.colors.lavanda,
  },
  label: {
    ...theme.typography.statLabel,
    color: theme.colors.texto3,
  },
}))
