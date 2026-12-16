import { type ComponentType, useEffect, useRef } from 'react'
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
import { DiceIcon } from '@/features/suggest/DiceIcon'
import { HeartIcon } from '@/features/suggest/HeartIcon'
import { SparkIcon } from '@/features/suggest/SparkIcon'
import { targetMood } from '@/features/suggest/targetMood'
import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'
import { useAmbient } from '@/hooks/useAmbient'
import { moodHSL } from '@/lib/mood'

interface IntentOption {
  value: Intent
  title: string
  subtitle: string
  Icon: ComponentType<{ color: string }>
}

// No i18n yet (Decision 001 = decisions/0002): fixed UI text lives here as constants.
// Task "Paso 2 · Intención", in this order.
const INTENTS: readonly IntentOption[] = [
  { value: 'repair', title: 'Súbeme el ánimo', subtitle: 'Quiero salir de este mood', Icon: SparkIcon },
  { value: 'congruent', title: 'Acompáñame', subtitle: 'Algo que encaje con cómo estoy', Icon: HeartIcon },
  { value: 'explore', title: 'Sorpréndeme', subtitle: 'Me dejo llevar', Icon: DiceIcon },
]

export interface IntentStepProps {
  /** Mood confirmed on step 1: where the ambient light's journey starts from. */
  mood: Mood
  /** True while step 2 is the current step: the cards enter, and a new choice is accepted. */
  active: boolean
  onChoose: (intent: Intent) => void
}

// Suggest step 2: three glass cards. Choosing one sends the ambient light on a journey to the
// target mood's colour and moves the flow on. Only the first tap counts until the step changes.
export function IntentStep({ mood, active, onChoose }: IntentStepProps) {
  const { theme } = useUnistyles()
  const { setAmbient } = useAmbient()
  const chosen = useRef(false)

  // Leaving or coming back to the step (redo mood, restart) accepts a new choice.
  useEffect(() => {
    chosen.current = false
  }, [active])

  function choose(intent: Intent) {
    if (chosen.current) return
    chosen.current = true
    const target = targetMood(intent, mood.v, mood.a, Math.random)
    setAmbient(moodHSL(target.v, target.a), { journey: true })
    onChoose(intent)
  }

  const { delays } = theme.motion.intent.entry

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
  /** Entry delay of this card, ms. */
  delay: number
  active: boolean
  onPress: () => void
}

// One intent card. Enters when the step becomes active: fade and rise with motion.spring after
// its delay; Reduce Motion: a plain fade, no rise, stagger or press scale.
function IntentCard({ option, delay, active, onPress }: IntentCardProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const { duration, intent, spring, tap } = theme.motion
  const entry = useSharedValue(0)
  const press = useSharedValue(1)

  useEffect(() => {
    if (!active) return
    entry.set(0)
    entry.set(
      reduceMotion
        ? withTiming(1, { duration: duration.reduceMotionFade, easing: Easing.linear })
        : withDelay(delay, withTiming(1, { duration: intent.entry.duration, easing: Easing.bezier(...spring) })),
    )
  }, [active, reduceMotion, delay, duration, intent, spring, entry])

  function pressTo(scale: number) {
    if (reduceMotion) return
    press.set(withTiming(scale, { duration: tap.duration, easing: Easing.bezier(...spring) }))
  }

  const rise = intent.entry.translateY
  const cardStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: entry.get() }
    return {
      opacity: entry.get(),
      transform: [{ translateY: (1 - entry.get()) * rise }, { scale: press.get() }],
    }
  }, [reduceMotion, rise])

  const { value, title, subtitle, Icon } = option
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      onPressIn={() => pressTo(intent.pressScale)}
      onPressOut={() => pressTo(1)}
      style={styles.pressable}
    >
      <Animated.View testID={`intent-card-${value}`} style={cardStyle}>
        <GlassSurface variant="panel" style={styles.card}>
          <View testID={`intent-icon-${value}`} style={styles.iconBox}>
            <Icon color={theme.colors.lavanda} />
          </View>
          <View style={styles.texts}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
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
    gap: theme.layout.intent.listGap,
  },
  pressable: {
    alignSelf: 'stretch',
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.intent.cardGap,
    paddingVertical: theme.layout.intent.cardPadding.vertical,
    paddingHorizontal: theme.layout.intent.cardPadding.horizontal,
  },
  iconBox: {
    width: theme.layout.intent.iconBox,
    height: theme.layout.intent.iconBox,
    borderRadius: theme.layout.intent.iconBoxRadius,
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
