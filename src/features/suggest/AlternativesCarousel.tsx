import { LinearGradient } from 'expo-linear-gradient'
import { useEffect } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import type { GradientPoints } from '@/features/suggest/HeroCard'
import { matchLabel } from '@/features/suggest/matchLabel'
import type { Suggestion } from '@/features/suggest/rankSuggestions'

// No i18n yet (Decision 001 = decisions/0002): the task's texts as constants.
const TITLE = '¿No te convence?'
const SUBTITLE = 'Toca otra opción'

export interface AlternativesCarouselProps {
  /** Up to 5 alternatives, in ranking order; the caller leaves the hero out. */
  alternatives: readonly Suggestion[]
  gradient: GradientPoints
  onChoose: (suggestion: Suggestion) => void
}

// "¿No te convence?": horizontal row of small cards; tapping one makes it the hero. Hidden when
// there is nothing to show, so no empty gaps.
export function AlternativesCarousel({ alternatives, gradient, onChoose }: AlternativesCarouselProps) {
  if (alternatives.length === 0) return null

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Text style={styles.headTitle}>{TITLE}</Text>
        <Text style={styles.headSubtitle}>{SUBTITLE}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {alternatives.map((suggestion, index) => (
          <AltCard
            key={suggestion.title.id}
            suggestion={suggestion}
            index={index}
            gradient={gradient}
            onPress={() => onChoose(suggestion)}
          />
        ))}
      </ScrollView>
    </View>
  )
}

interface AltCardProps {
  suggestion: Suggestion
  index: number
  gradient: GradientPoints
  onPress: () => void
}

// One alternative: rises in after index × motion.result.stagger ms. Reduce Motion: fade only.
function AltCard({ suggestion, index, gradient, onPress }: AltCardProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const progress = useSharedValue(0)
  const { title, match } = suggestion

  const { duration, spring, result } = theme.motion
  const delay = index * result.stagger

  useEffect(() => {
    progress.set(0)
    if (reduceMotion) {
      progress.set(withTiming(1, { duration: duration.reduceMotionFade, easing: Easing.linear }))
      return
    }
    progress.set(withDelay(delay, withTiming(1, { duration: result.altEntry, easing: Easing.bezier(...spring) })))
  }, [reduceMotion, delay, duration, result, spring, progress])

  const entryStyle = useAnimatedStyle(() => {
    const p = progress.get()
    if (reduceMotion) return { opacity: p }
    return { opacity: p, transform: [{ translateY: result.altOffsetY * (1 - p) }] }
  }, [reduceMotion])

  return (
    <Pressable
      testID={`result-alt-${title.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${title.title}, ${matchLabel(match)}`}
      onPress={onPress}
      style={styles.pressable}
    >
      <Animated.View style={entryStyle}>
        <GlassSurface variant="panel" style={styles.card}>
          <View style={styles.poster}>
            <LinearGradient colors={title.gradient} start={gradient.start} end={gradient.end} style={StyleSheet.absoluteFill} />
            <Text style={styles.emoji}>{title.emoji}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{`${match}%`}</Text>
            </View>
          </View>
          <View style={styles.info}>
            <Text numberOfLines={1} style={styles.title}>
              {title.title}
            </Text>
            <Text style={styles.genre}>{title.genre}</Text>
          </View>
        </GlassSurface>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create((theme) => ({
  section: {
    gap: theme.spacing.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: theme.layout.result.altHeadPadding,
  },
  headTitle: {
    ...theme.typography.altHeadTitle,
    color: theme.colors.texto1,
  },
  headSubtitle: {
    ...theme.typography.altHeadSubtitle,
    color: theme.colors.texto3,
  },
  row: {
    gap: theme.layout.result.altGap,
  },
  pressable: {
    width: theme.layout.result.altCardWidth,
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
  },
  card: {
    borderRadius: theme.radius.md,
  },
  poster: {
    height: theme.layout.result.altPosterHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    ...theme.typography.altEmoji,
  },
  badge: {
    position: 'absolute',
    bottom: theme.layout.result.altBadgeInset.bottom,
    right: theme.layout.result.altBadgeInset.right,
    paddingVertical: theme.layout.result.altBadgePadding.vertical,
    paddingHorizontal: theme.layout.result.altBadgePadding.horizontal,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.altBadgeFill,
  },
  badgeText: {
    ...theme.typography.altBadge,
    color: theme.colors.lavanda,
  },
  info: {
    paddingTop: theme.layout.result.altInfoPadding.top,
    paddingHorizontal: theme.layout.result.altInfoPadding.horizontal,
    paddingBottom: theme.layout.result.altInfoPadding.bottom,
  },
  title: {
    ...theme.typography.altTitle,
    color: theme.colors.texto1,
  },
  genre: {
    ...theme.typography.altGenre,
    color: theme.colors.texto3,
  },
}))
