import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useRef, useState } from 'react'
import { type AccessibilityActionEvent, type LayoutChangeEvent, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

export interface TimeSliderProps {
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
  accessibilityLabel: string
  /** Text of a value, read by assistive tech as the slider's value. */
  formatValue: (value: number) => string
}

// Gradient ids are scoped to their own <Svg> in react-native-svg, so a fixed id is safe.
const GRADIENT_ID = 'timeSliderThumb'

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)

// Horizontal slider (Brand book §10 "Slider de tiempo"): violet gradient track and a glowing
// sphere thumb. A Pan with minDistance 0 covers both tap and drag on the track: the value is
// the step nearest to the finger, clamped to [min, max]. The thumb position lives in a shared
// value; the parent only hears about it (onChange) when the stepped value changes. As an
// adjustable control, increment and decrement move one step within the range.
export function TimeSlider({ min, max, step, value, onChange, accessibilityLabel, formatValue }: TimeSliderProps) {
  const { theme } = useUnistyles()
  const slider = theme.layout.timeSlider
  const span = max - min

  const fractionOf = (v: number) => (span > 0 ? (v - min) / span : 0)

  const [width, setWidth] = useState(0)
  // Gesture events arrive faster than renders, so they read and write this copy.
  const live = useRef({ width: 0, value })
  const position = useSharedValue(fractionOf(value))

  // The parent changed the value (accessibility action, a reset): the thumb follows it.
  useEffect(() => {
    live.current.value = value
    position.set(span > 0 ? (value - min) / span : 0)
  }, [value, min, span, position])

  function commit(next: number) {
    const stepped = clamp(next, min, max)
    position.set(fractionOf(stepped))
    if (stepped === live.current.value) return
    live.current.value = stepped
    onChange(stepped)
  }

  function moveTo(x: number) {
    const known = live.current.width
    if (known <= 0) return
    const fraction = clamp(x / known, 0, 1)
    commit(min + Math.round((fraction * span) / step) * step)
  }

  const pan = usePanGesture({
    testID: 'time-slider-pan',
    minDistance: 0,
    runOnJS: true,
    onBegin: (event) => moveTo(event.x),
    onUpdate: (event) => moveTo(event.x),
  })

  function onAccessibilityAction(event: AccessibilityActionEvent) {
    const { actionName } = event.nativeEvent
    if (actionName === 'increment') commit(live.current.value + step)
    if (actionName === 'decrement') commit(live.current.value - step)
  }

  function onLayout(event: LayoutChangeEvent) {
    live.current.width = event.nativeEvent.layout.width
    setWidth(event.nativeEvent.layout.width)
  }

  const half = theme.layout.touchTarget / 2
  const thumbStyle = useAnimatedStyle(
    () => ({ transform: [{ translateX: position.get() * width - half }] }),
    [width, half],
  )

  const { thumbGradient } = slider
  const [highlightAt, colorAt, edgeAt] = thumbGradient.offsets
  const centre = slider.thumb / 2

  return (
    <GestureDetector gesture={pan}>
      <View
        testID="time-slider"
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ min, max, now: value, text: formatValue(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={onAccessibilityAction}
        onLayout={onLayout}
        style={styles.root}
      >
        <LinearGradient
          colors={theme.colors.timeTrack}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.track}
          pointerEvents="none"
        />
        {width > 0 ? (
          <Animated.View testID="time-slider-thumb" pointerEvents="none" style={[styles.thumbArea, thumbStyle]}>
            <View style={styles.thumb}>
              <Svg width={slider.thumb} height={slider.thumb}>
                <Defs>
                  <RadialGradient id={GRADIENT_ID} cx={thumbGradient.cx} cy={thumbGradient.cy}>
                    <Stop offset={highlightAt} stopColor={theme.colors.white} />
                    <Stop offset={colorAt} stopColor={theme.colors.lavanda} />
                    <Stop offset={edgeAt} stopColor={theme.colors.violetaDeep} />
                  </RadialGradient>
                </Defs>
                <Circle
                  cx={centre}
                  cy={centre}
                  r={centre - theme.glass.borderWidth / 2}
                  fill={`url(#${GRADIENT_ID})`}
                  stroke={theme.colors.timeThumbBorder}
                  strokeWidth={theme.glass.borderWidth}
                />
              </Svg>
            </View>
          </Animated.View>
        ) : null}
      </View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create((theme) => ({
  root: {
    alignSelf: 'stretch',
    minHeight: theme.layout.touchTarget,
    justifyContent: 'center',
  },
  track: {
    height: theme.layout.timeSlider.trackHeight,
    borderRadius: theme.layout.timeSlider.trackRadius,
  },
  // Hit area of the thumb: touchTarget × touchTarget, centred on the value.
  thumbArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: theme.layout.touchTarget,
    height: theme.layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: theme.layout.timeSlider.thumb,
    height: theme.layout.timeSlider.thumb,
    borderRadius: theme.radius.pill,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: theme.layout.timeSlider.thumbShadow.offsetY,
        blurRadius: theme.layout.timeSlider.thumbShadow.blur,
        color: theme.colors.timeThumbShadow,
      },
      { offsetX: 0, offsetY: 0, blurRadius: theme.layout.timeSlider.thumbGlowBlur, color: theme.colors.timeThumbGlow },
    ],
  },
}))
