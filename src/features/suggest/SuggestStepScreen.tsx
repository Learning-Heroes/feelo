import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

export interface SuggestStepTexts {
  label: string
  title: string
  /** The result screen has none. */
  subtitle?: string
}

/** Where a step screen sits relative to the active one. */
export type StepPlacement = 'previous' | 'active' | 'next'

export interface SuggestStepScreenProps {
  index: number
  texts: SuggestStepTexts
  placement: StepPlacement
  /** Body of the step; empty until each step's own task fills it. */
  children?: ReactNode
}

// One screen of the Suggest stage. Active: visible, in place, receives touches. Previous/next:
// hidden, shifted left/right and scaled down, no touches. Reduce Motion: a fade only.
export function SuggestStepScreen({ index, texts, placement, children }: SuggestStepScreenProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const { duration, ease, spring, step } = theme.motion

  const active = placement === 'active'
  const opacity = active ? 1 : 0
  const translateX = placement === 'previous' ? -step.offset : placement === 'next' ? step.offset : 0
  const scale = active ? 1 : step.scale

  const screenStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { opacity: withTiming(opacity, { duration: duration.reduceMotionFade, easing: Easing.linear }) }
    }
    const transformTiming = { duration: duration.stepTransform, easing: Easing.bezier(...spring) }
    return {
      opacity: withTiming(opacity, { duration: duration.stepOpacity, easing: Easing.bezier(...ease) }),
      transform: [{ translateX: withTiming(translateX, transformTiming) }, { scale: withTiming(scale, transformTiming) }],
    }
  }, [opacity, translateX, scale, reduceMotion])

  return (
    <Animated.View
      testID={`suggest-step-${index}`}
      pointerEvents={active ? 'auto' : 'none'}
      style={[styles.screen, screenStyle]}
    >
      <Text style={styles.label}>{texts.label}</Text>
      <Text style={styles.title}>{texts.title}</Text>
      {texts.subtitle === undefined ? null : (
        <Text testID="suggest-step-subtitle" style={styles.subtitle}>
          {texts.subtitle}
        </Text>
      )}
      <View style={styles.body}>{children}</View>
    </Animated.View>
  )
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: theme.spacing.lg,
  },
  label: {
    ...theme.typography.stepTag,
    color: theme.colors.violeta,
    marginBottom: theme.layout.stepTagGap,
  },
  title: {
    ...theme.typography.stepTitle,
    color: theme.colors.texto1,
    marginBottom: theme.layout.stepTitleGap,
  },
  subtitle: {
    ...theme.typography.stepSubtitle,
    color: theme.colors.texto2,
    marginBottom: theme.layout.stepSubtitleGap,
  },
  body: {
    flex: 1,
  },
}))
