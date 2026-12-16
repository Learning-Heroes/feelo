import { Text, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import type { SuggestStep } from '@/features/suggest/useSuggestFlow'

const DOT_COUNT = 4

export interface SuggestHeaderProps {
  title: string
  step: SuggestStep
}

// Title on the left, 4 progress dots on the right. Dot k is on when k ≤ min(step, 3).
export function SuggestHeader({ title, step }: SuggestHeaderProps) {
  const lastOn = Math.min(step, DOT_COUNT - 1)

  return (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.dots}>
        {Array.from({ length: DOT_COUNT }, (_, k) => (
          <Dot key={k} index={k} on={k <= lastOn} />
        ))}
      </View>
    </View>
  )
}

interface DotProps {
  index: number
  on: boolean
}

function Dot({ index, on }: DotProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()

  const width = on ? theme.layout.dotActiveWidth : theme.layout.dot
  const color = on ? theme.colors.lavanda : theme.colors.dotOff
  const timing = { duration: theme.motion.duration.dots, easing: Easing.bezier(...theme.motion.spring) }

  // Reduce Motion: the dot changes at once, without the spring.
  const dotStyle = useAnimatedStyle(
    () => ({
      width: reduceMotion ? width : withTiming(width, timing),
      backgroundColor: reduceMotion ? color : withTiming(color, timing),
    }),
    [width, color, reduceMotion],
  )

  return <Animated.View testID={`suggest-dot-${index}`} style={[styles.dot, dotStyle]} />
}

const styles = StyleSheet.create((theme, rt) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: rt.insets.top,
    paddingHorizontal: theme.spacing.lg,
  },
  title: {
    ...theme.typography.title,
    color: theme.colors.texto1,
  },
  dots: {
    flexDirection: 'row',
    gap: theme.layout.dotGap,
  },
  dot: {
    height: theme.layout.dot,
    borderRadius: theme.radius.dot,
  },
}))
