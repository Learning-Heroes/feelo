import { useEffect, useRef, useState } from 'react'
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

import { GlassSurface } from '@/components/GlassSurface'
import { IntentIcon } from '@/features/suggest/IntentIcon'
import { targetMood } from '@/features/suggest/targetMood'
import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'
import { useAmbient } from '@/hooks/useAmbient'
import { moodColor } from '@/lib/mood'

interface IntentOption {
  value: Intent
  title: string
  subtitle: string
}

// No i18n yet (Decision 001 = decisions/0002): the task's step 2 table as constants, in order.
const INTENTS: readonly IntentOption[] = [
  { value: 'repair', title: 'Súbeme el ánimo', subtitle: 'Quiero salir de este mood' },
  { value: 'congruent', title: 'Acompáñame', subtitle: 'Algo que encaje con cómo estoy' },
  { value: 'explore', title: 'Sorpréndeme', subtitle: 'Me dejo llevar' },
]

export interface IntentStepProps {
  /** Mood confirmed on step 1: the journey goes from it to the intent's target mood. */
  mood: Mood
  onChoose: (intent: Intent) => void
  /** True while this is the current step: the cards enter and the one-tap lock is released. */
  active?: boolean
}

// Suggest step 2: three glass cards. The first tap wins: it sends the ambient light on its
// journey to the target mood's colour and chooses the intent; any further tap is ignored until
// the step is shown again.
export function IntentStep({ mood, onChoose, active = true }: IntentStepProps) {
  const { theme } = useUnistyles()
  const { setAmbient } = useAmbient()
  const locked = useRef(false)

  useEffect(() => {
    if (active) locked.current = false
  }, [active])

  function choose(intent: Intent) {
    if (locked.current) return
    locked.current = true
    const target = targetMood(mood, intent, Math.random)
    setAmbient(moodColor(target.v, target.a).hsl, { journey: true })
    onChoose(intent)
  }

  const { delays } = theme.motion.intentEntry

  return (
    <View style={styles.list}>
      {INTENTS.map((option, index) => (
        <IntentCard
          key={option.value}
          option={option}
          delay={delays[index] ?? 0}
          active={active}
          onPress={() => choose(option.value)}
        />
      ))}
    </View>
  )
}

interface IntentCardProps {
  option: IntentOption
  delay: number
  active: boolean
  onPress: () => void
}

// One card: rises in after its delay when the step becomes active, scales down while pressed.
// Reduce Motion: a short fade only, no stagger, no movement.
function IntentCard({ option, delay, active, onPress }: IntentCardProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const [pressed, setPressed] = useState(false)
  const progress = useSharedValue(0)

  const { duration, entry, intentEntry, cardPress, spring } = theme.motion

  useEffect(() => {
    if (!active) return
    progress.set(0)
    if (reduceMotion) {
      progress.set(withTiming(1, { duration: duration.reduceMotionFade, easing: Easing.linear }))
      return
    }
    progress.set(withDelay(delay, withTiming(1, { duration: entry.duration, easing: Easing.bezier(...spring) })))
  }, [active, reduceMotion, delay, duration, entry, spring, progress])

  const pressScale = pressed && !reduceMotion ? cardPress.intent : 1

  const cardStyle = useAnimatedStyle(() => {
    const p = progress.get()
    if (reduceMotion) return { opacity: p }
    return {
      opacity: p,
      transform: [
        { translateY: (1 - p) * intentEntry.offsetY },
        { scale: withTiming(pressScale, { duration: duration.press, easing: Easing.bezier(...spring) }) },
      ],
    }
  }, [reduceMotion, pressScale])

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${option.title}. ${option.subtitle}`}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={styles.pressable}
    >
      <Animated.View testID={`intent-card-${option.value}`} style={cardStyle}>
        <GlassSurface variant="panel" style={styles.card}>
          <View style={styles.iconBox}>
            <IntentIcon intent={option.value} color={theme.colors.lavanda} />
          </View>
          <View style={styles.texts}>
            <Text style={styles.title}>{option.title}</Text>
            <Text style={styles.subtitle}>{option.subtitle}</Text>
          </View>
        </GlassSurface>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create((theme) => ({
  list: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.layout.intentList.gap,
  },
  pressable: {
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.intentCard.gap,
    paddingVertical: theme.layout.intentCard.paddingVertical,
    paddingHorizontal: theme.layout.intentCard.paddingHorizontal,
  },
  iconBox: {
    width: theme.layout.intentCard.iconBox,
    height: theme.layout.intentCard.iconBox,
    borderRadius: theme.layout.intentCard.iconBoxRadius,
    backgroundColor: theme.colors.intentIconBox,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
  },
  title: {
    ...theme.typography.intentTitle,
    color: theme.colors.texto1,
  },
  subtitle: {
    ...theme.typography.intentSubtitle,
    color: theme.colors.texto2,
  },
}))
