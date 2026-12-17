import { Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import type { ClipCardData } from '@/features/discover/discoverMock'

// Fixed UI labels; move to i18n once the app has it.
const CLIP_BADGE = 'CLIP'
const PLAY_PREFIX = '▶ '

interface ClipCardProps {
  clip: ClipCardData
}

export function ClipCard({ clip }: ClipCardProps) {
  return (
    <View testID="clip-card" style={styles.card} accessible accessibilityLabel={clip.title}>
      <View testID="clip-area" style={styles.clipArea}>
        <View style={styles.topRow}>
          <View testID="clip-badge" style={[styles.pill, styles.badge]}>
            <View testID="clip-badge-dot" style={styles.badgeDot} />
            <Text style={styles.badgeText}>{CLIP_BADGE}</Text>
          </View>
          <View testID="clip-duration" style={[styles.pill, styles.duration]}>
            <Text style={styles.durationText} numberOfLines={1}>
              {PLAY_PREFIX + clip.durationLabel}
            </Text>
          </View>
        </View>
        <View testID="clip-progress" style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${clip.progress * 100}%` }]} />
        </View>
      </View>

      <Text testID="clip-title" style={styles.title} numberOfLines={2} ellipsizeMode="tail">
        {clip.title}
      </Text>

      <View testID="clip-tags" style={styles.chipRow}>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{clip.type}</Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{clip.genre}</Text>
        </View>
      </View>

      {clip.platforms.length > 0 && (
        <View testID="clip-platforms" style={styles.chipRow}>
          {clip.platforms.map((platform) => (
            <View key={platform.name} style={styles.chip}>
              <View style={[styles.platformDot, { backgroundColor: platform.color }]} />
              <Text style={styles.chipText}>{platform.name}</Text>
            </View>
          ))}
        </View>
      )}

      <Text testID="clip-description" style={styles.description}>
        {clip.description}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  card: {
    width: '100%',
    maxWidth: theme.layout.cardMaxWidth,
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
    borderRadius: theme.radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.surfaceBorder,
    // Opaque so the stacked cards behind never show through.
    backgroundColor: theme.glass.panel.solid,
  },
  clipArea: {
    aspectRatio: theme.layout.clipAspectRatio,
    overflow: 'hidden',
    borderRadius: theme.radius.card - theme.spacing.md,
    backgroundColor: theme.colors.clipPlaceholder,
  },
  // Top row of the clip (prototype .clip-top): CLIP left, duration right.
  topRow: {
    position: 'absolute',
    top: theme.layout.clipPill.inset,
    left: theme.layout.clipPill.inset,
    right: theme.layout.clipPill.inset,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Shared by both pills: translucent dark fill with a thin border, no blur.
  pill: {
    paddingVertical: theme.layout.clipPill.paddingY,
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.clipPillBorder,
    backgroundColor: theme.colors.clipPillFill,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.dotGap,
    paddingHorizontal: theme.layout.clipPill.badgePaddingX,
  },
  badgeDot: {
    width: theme.layout.clipPill.dot,
    height: theme.layout.clipPill.dot,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.lavanda,
  },
  badgeText: {
    ...theme.typography.clipBadge,
    color: theme.colors.texto1,
  },
  duration: {
    paddingHorizontal: theme.layout.clipPill.durationPaddingX,
  },
  durationText: {
    ...theme.typography.clipDuration,
    color: theme.colors.texto1,
  },
  progressTrack: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: theme.layout.progressHeight,
    backgroundColor: theme.colors.track,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.violeta,
  },
  title: {
    ...theme.typography.title,
    paddingHorizontal: theme.spacing.sm,
    color: theme.colors.texto1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.chip,
  },
  chipText: {
    ...theme.typography.label,
    color: theme.colors.texto1,
  },
  platformDot: {
    width: theme.layout.platformDot,
    height: theme.layout.platformDot,
    borderRadius: theme.radius.pill,
  },
  description: {
    ...theme.typography.body,
    paddingHorizontal: theme.spacing.sm,
    color: theme.colors.texto2,
  },
}))
