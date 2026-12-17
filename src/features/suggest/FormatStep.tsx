import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useRef } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import type { Format } from '@/features/suggest/useSuggestFlow'

interface FormatOption {
  value: Format
  emoji: string
  title: string
  subtitle: string
}

// No i18n yet (Decision 001 = decisions/0002): the task's step 3 texts as constants, in order.
const FORMATS: readonly FormatOption[] = [
  { value: 'movie', emoji: '🎬', title: 'Película', subtitle: 'Una historia, un rato, cerrada hoy' },
  { value: 'series', emoji: '📺', title: 'Serie', subtitle: 'Algo a lo que engancharte' },
]
const VS_LABEL = 'O'

/** Start and end points (0–1 of the box) of a CSS linear-gradient angle: 0° = to top, clockwise. */
function gradientPoints(angleDeg: number) {
  const radians = (angleDeg * Math.PI) / 180
  const dx = Math.sin(radians) / 2
  const dy = -Math.cos(radians) / 2
  return { start: { x: 0.5 - dx, y: 0.5 - dy }, end: { x: 0.5 + dx, y: 0.5 + dy } }
}

export interface FormatStepProps {
  onChoose: (format: Format) => void
  /** True while this is the current step: the cards enter and the one-tap lock is released. */
  active?: boolean
}

// Suggest step 3: a duel of two big gradient cards with an "O" pill between them. The first
// tap wins; any further tap is ignored until the step is shown again.
export function FormatStep({ onChoose, active = true }: FormatStepProps) {
  const { theme } = useUnistyles()
  const locked = useRef(false)

  useEffect(() => {
    if (active) locked.current = false
  }, [active])

  function choose(format: Format) {
    if (locked.current) return
    locked.current = true
    onChoose(format)
  }

  const [movie, series] = FORMATS as [FormatOption, FormatOption]
  const [movieDelay, seriesDelay] = theme.motion.duelEntry.delays

  return (
    <View style={styles.duel}>
      <DuelCard
        option={movie}
        gradient={theme.colors.duelMovie}
        delay={movieDelay}
        active={active}
        onPress={() => choose(movie.value)}
      />
      <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.vs}
      >
        <Text style={styles.vsText}>{VS_LABEL}</Text>
      </View>
      <DuelCard
        option={series}
        gradient={theme.colors.duelSeries}
        delay={seriesDelay}
        active={active}
        onPress={() => choose(series.value)}
      />
    </View>
  )
}

interface DuelCardProps {
  option: FormatOption
  gradient: readonly [string, string]
  delay: number
  active: boolean
  onPress: () => void
}

// One card: pops in after its delay when the step becomes active, scales down while pressed.
// Reduce Motion: a short fade only, no stagger, no scale.
function DuelCard({ option, gradient, delay, active, onPress }: DuelCardProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const progress = useSharedValue(0)
  const press = useSharedValue(1)

  const { duration, entry, duelEntry, cardPress, spring } = theme.motion

  useEffect(() => {
    if (!active) return
    progress.set(0)
    if (reduceMotion) {
      progress.set(withTiming(1, { duration: duration.reduceMotionFade, easing: Easing.linear }))
      return
    }
    progress.set(withDelay(delay, withTiming(1, { duration: entry.duration, easing: Easing.bezier(...spring) })))
  }, [active, reduceMotion, delay, duration, entry, spring, progress])

  // Entry scale and press scale multiply, so the press lives in its own shared value.
  function pressTo(target: number) {
    if (reduceMotion) return
    press.set(withTiming(target, { duration: duration.press, easing: Easing.bezier(...spring) }))
  }

  const cardStyle = useAnimatedStyle(() => {
    const p = progress.get()
    if (reduceMotion) return { opacity: p }
    return {
      opacity: p,
      transform: [{ scale: (duelEntry.scale * (1 - p) + p) * press.get() }],
    }
  }, [reduceMotion])

  const { start, end } = gradientPoints(theme.layout.duel.gradientAngle)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${option.title}. ${option.subtitle}`}
      onPress={onPress}
      onPressIn={() => pressTo(cardPress.duel)}
      onPressOut={() => pressTo(1)}
      style={styles.pressable}
    >
      <Animated.View testID={`format-card-${option.value}`} style={[styles.card, cardStyle]}>
        <View style={styles.clip}>
          <LinearGradient colors={gradient} start={start} end={end} style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={theme.colors.duelSheen}
            locations={theme.layout.duel.sheenStops}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.emoji}>{option.emoji}</Text>
          <Text style={styles.title}>{option.title}</Text>
          <Text style={styles.subtitle}>{option.subtitle}</Text>
        </View>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create((theme) => ({
  duel: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.layout.duel.gap,
  },
  pressable: {
    flex: 1,
    maxHeight: theme.layout.duel.maxHeight,
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
  },
  card: {
    flex: 1,
    borderRadius: theme.radius.card,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: theme.layout.duel.shadow.offsetY,
        blurRadius: theme.layout.duel.shadow.blur,
        color: theme.colors.duelShadow,
      },
    ],
  },
  clip: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: theme.layout.duel.padding,
    borderRadius: theme.radius.card,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.duelBorder,
    overflow: 'hidden',
  },
  emoji: {
    ...theme.typography.duelEmoji,
  },
  title: {
    ...theme.typography.duelTitle,
    color: theme.colors.white,
  },
  subtitle: {
    ...theme.typography.duelSubtitle,
    color: theme.colors.duelSubtitle,
  },
  vs: {
    alignSelf: 'center',
    paddingVertical: theme.layout.duel.vsPadding.vertical,
    paddingHorizontal: theme.layout.duel.vsPadding.horizontal,
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.vsBorder,
    backgroundColor: theme.colors.vsFill,
  },
  vsText: {
    ...theme.typography.vs,
    color: theme.colors.texto3,
  },
}))
