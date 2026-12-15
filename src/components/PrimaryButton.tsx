import { LinearGradient } from 'expo-linear-gradient'
import { useState } from 'react'
import { Pressable, Text } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

export interface PrimaryButtonProps {
  label: string
  onPress: () => void
}

// Full-width CTA (Brand book §10): vertical lavanda → violetaDeep gradient, shadow and inner
// top highlight. Pressing scales it down with motion.tap; never under Reduce Motion.
export function PrimaryButton({ label, onPress }: PrimaryButtonProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const [pressed, setPressed] = useState(false)

  const { tap, spring } = theme.motion
  const targetScale = pressed && !reduceMotion ? tap.scale : 1

  const scaleStyle = useAnimatedStyle(
    () => ({
      transform: [{ scale: withTiming(targetScale, { duration: tap.duration, easing: Easing.bezier(...spring) }) }],
    }),
    [targetScale],
  )

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={styles.pressable}
    >
      <Animated.View style={[styles.button, scaleStyle]}>
        <LinearGradient colors={[theme.colors.lavanda, theme.colors.violetaDeep]} style={styles.fill}>
          <Text style={styles.label}>{label}</Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create((theme) => ({
  pressable: {
    alignSelf: 'stretch',
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
  },
  button: {
    borderRadius: theme.radius.pill,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: theme.layout.buttonShadow.offsetY,
        blurRadius: theme.layout.buttonShadow.blur,
        color: theme.colors.buttonShadow,
      },
    ],
  },
  fill: {
    minHeight: theme.layout.touchTarget,
    padding: theme.layout.buttonPadding,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: [{ inset: true, offsetX: 0, offsetY: theme.glass.borderWidth, color: theme.colors.buttonHighlight }],
  },
  label: {
    ...theme.typography.button,
    color: theme.colors.white,
  },
}))
