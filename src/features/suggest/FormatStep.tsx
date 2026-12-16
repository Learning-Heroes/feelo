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
  gradient: 'duelMovie' | 'duelSeries'
}

// No i18n yet (Decision 001 = decisions/0002): fixed UI text lives here as constants.
// Task "Paso 3 · Formato": movie on top, series below (values per the human decision).
const MOVIE: FormatOption = {
  value: 'movie',
  emoji: '🎬',
  title: 'Película',
  subtitle: 'Una historia, un rato, cerrada hoy',
  gradient: 'duelMovie',
}
const SERIES: FormatOption = {
  value: 'series',
  emoji: '📺',
  title: 'Serie',
  subtitle: 'Algo a lo que engancharte',
  gradient: 'duelSeries',
}
const OR = 'O'

export interface FormatStepProps {
  /** True while step 3 is the current step: the cards enter, and a new choice is accepted. */
  active: boolean
  onChoose: (format: Format) => void
}

// Suggest step 3: a duel of two gradient cards with an "O" pill between them. Only the first
// tap counts until the step changes.
export function FormatStep({ active, onChoose }: FormatStepProps) {
  const { theme } = useUnistyles()
  const chosen = useRef(false)

  // Leaving or coming back to the step (redo mood, restart) accepts a new choice.
  useEffect(() => {
    chosen.current = false
  }, [active])

  function choose(format: Format) {
    if (chosen.current) return
    chosen.current = true
    onChoose(format)
  }

  const [movieDelay, seriesDelay] = theme.motion.duel.entry.delays

  return (
    <View style={styles.duel}>
      <FormatCard option={MOVIE} delay={movieDelay} active={active} onPress={() => choose(MOVIE.value)} />
      {/* Decoration between the two buttons: not focusable. */}
      <View testID="format-or" accessible={false} importantForAccessibility="no" style={styles.or}>
        <Text accessible={false} importantForAccessibility="no" style={styles.orText}>
          {OR}
        </Text>
      </View>
      <FormatCard option={SERIES} delay={seriesDelay} active={active} onPress={() => choose(SERIES.value)} />
    </View>
  )
}

interface FormatCardProps {
  option: FormatOption
  /** Entry delay of this card, ms. */
  delay: number
  active: boolean
  onPress: () => void
}

// One format card. Enters when the step becomes active: fade and grow with motion.spring after
// its delay; Reduce Motion: a plain fade, no scale or stagger, and no press scale.
function FormatCard({ option, delay, active, onPress }: FormatCardProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const { duration, duel, spring, tap } = theme.motion
  const entry = useSharedValue(0)
  const press = useSharedValue(1)

  useEffect(() => {
    if (!active) return
    entry.set(0)
    entry.set(
      reduceMotion
        ? withTiming(1, { duration: duration.reduceMotionFade, easing: Easing.linear })
        : withDelay(delay, withTiming(1, { duration: duel.entry.duration, easing: Easing.bezier(...spring) })),
    )
  }, [active, reduceMotion, delay, duration, duel, spring, entry])

  function pressTo(scale: number) {
    if (reduceMotion) return
    press.set(withTiming(scale, { duration: tap.duration, easing: Easing.bezier(...spring) }))
  }

  const from = duel.entry.scale
  const cardStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: entry.get() }
    return {
      opacity: entry.get(),
      transform: [{ scale: from + (1 - from) * entry.get() }, { scale: press.get() }],
    }
  }, [reduceMotion, from])

  const { value, emoji, title, subtitle, gradient } = option
  const layout = theme.layout.duel
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      onPressIn={() => pressTo(duel.pressScale)}
      onPressOut={() => pressTo(1)}
      style={styles.pressable}
    >
      <Animated.View testID={`format-card-${value}`} style={[styles.card, cardStyle]}>
        <LinearGradient
          colors={theme.colors[gradient]}
          start={layout.gradientStart}
          end={layout.gradientEnd}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={theme.colors.duelShine}
          locations={layout.shineLocations}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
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
    alignSelf: 'stretch',
    maxHeight: theme.layout.duel.cardMaxHeight,
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
  },
  card: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: theme.layout.duel.cardPadding,
    borderRadius: theme.radius.card,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.surfaceBorder,
    overflow: 'hidden',
    boxShadow: [
      {
        offsetX: 0,
        offsetY: theme.layout.duel.shadow.offsetY,
        blurRadius: theme.layout.duel.shadow.blur,
        color: theme.colors.duelShadow,
      },
    ],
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
  or: {
    alignSelf: 'center',
    paddingVertical: theme.layout.duel.orPadding.vertical,
    paddingHorizontal: theme.layout.duel.orPadding.horizontal,
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.duelOrBorder,
    backgroundColor: theme.colors.duelOr,
  },
  orText: {
    ...theme.typography.duelOr,
    color: theme.colors.texto3,
  },
}))
