import { useEffect, useRef } from 'react'
import { View } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, Mask, RadialGradient, Rect, Stop } from 'react-native-svg'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

/** The two blob colours, as CSS colour strings in shared values. */
export interface AmbientColors {
  amb1: SharedValue<string>
  amb2: SharedValue<string>
}

export interface AmbientLightProps {
  colors: AmbientColors
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

/**
 * Size of CSS `radial-gradient(ellipse at cx cy)` (farthest-corner), as fractions of the box:
 * the closest-side ellipse scaled until it reaches the farthest corner.
 */
function farthestCorner(cx: number, cy: number) {
  const side = { x: Math.min(Math.abs(cx), Math.abs(1 - cx)), y: Math.min(Math.abs(cy), Math.abs(1 - cy)) }
  const corner = { x: Math.max(Math.abs(cx), Math.abs(1 - cx)), y: Math.max(Math.abs(cy), Math.abs(1 - cy)) }
  const k = Math.hypot(corner.x / side.x, corner.y / side.y)
  return { rx: k * side.x, ry: k * side.y }
}

// Behind the whole app (Brand book "Feelo es el lienzo, tu mood es el color"): two soft blobs
// in the mood colours drifting slowly, and a vignette at the bottom. Softness is a radial
// gradient mask, not a real-time blur. Colour and drift run on the UI thread; it takes no touches.
export function AmbientLight({ colors }: AmbientLightProps) {
  const { theme, rt } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const { blob1, blob2, fade, vignette } = theme.layout.ambient
  const { drift, easeInOut } = theme.motion
  const vmax = Math.max(rt.screen.width, rt.screen.height) / theme.layout.ambient.vmax

  const progress1 = useSharedValue(0)
  const progress2 = useSharedValue(0)
  const progress = useRef([progress1, progress2] as const)

  // Back-and-forth loops; under Reduce Motion the blobs stay where they start.
  useEffect(() => {
    const loops = progress.current
    if (reduceMotion) {
      loops.forEach((value) => {
        cancelAnimation(value)
        value.set(0)
      })
      return
    }
    const easing = Easing.bezier(...easeInOut)
    const [first, second] = loops
    first.set(withRepeat(withTiming(1, { duration: drift.blob1.duration, easing }), -1, true))
    second.set(withRepeat(withTiming(1, { duration: drift.blob2.duration, easing }), -1, true))
    return () => loops.forEach((value) => cancelAnimation(value))
  }, [reduceMotion, drift, easeInOut])

  const drift1 = useAnimatedStyle(() => {
    const p = progress1.get()
    return {
      transform: [
        { translateX: p * drift.blob1.x * vmax },
        { translateY: p * drift.blob1.y * vmax },
        { scale: p * (drift.blob1.scale - 1) + 1 },
      ],
    }
  })
  const drift2 = useAnimatedStyle(() => {
    const p = progress2.get()
    return {
      transform: [
        { translateX: p * drift.blob2.x * vmax },
        { translateY: p * drift.blob2.y * vmax },
        { scale: p * (drift.blob2.scale - 1) + 1 },
      ],
    }
  })
  const fill1 = useAnimatedProps(() => ({ fill: colors.amb1.get() }))
  const fill2 = useAnimatedProps(() => ({ fill: colors.amb2.get() }))

  const size1 = blob1.size * vmax
  const size2 = blob2.size * vmax
  const { rx, ry } = farthestCorner(vignette.cx, vignette.cy)

  /** A disc of the given diameter, its colour fading to nothing at the edge. */
  function softDisc(id: string, size: number, fill: Partial<{ fill: string }>) {
    const radius = size / 2
    return (
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={`${id}-fade`}>
            {fade.map((stop) => (
              <Stop key={stop.offset} offset={stop.offset} stopColor={theme.colors.white} stopOpacity={stop.opacity} />
            ))}
          </RadialGradient>
          <Mask id={`${id}-mask`}>
            <Rect width={size} height={size} fill={`url(#${id}-fade)`} />
          </Mask>
        </Defs>
        <AnimatedCircle cx={radius} cy={radius} r={radius} mask={`url(#${id}-mask)`} animatedProps={fill} />
      </Svg>
    )
  }

  return (
    <View testID="ambient-light" pointerEvents="none" style={styles.root}>
      <Animated.View testID="ambient-blob-1" style={[styles.blob1(vmax), drift1]}>
        {softDisc('ambient-blob-1', size1, fill1)}
      </Animated.View>
      <Animated.View testID="ambient-blob-2" style={[styles.blob2(vmax), drift2]}>
        {softDisc('ambient-blob-2', size2, fill2)}
      </Animated.View>
      <Svg style={styles.fill} width={rt.screen.width} height={rt.screen.height}>
        <Defs>
          <RadialGradient id="ambient-vignette" cx={vignette.cx} cy={vignette.cy} rx={rx} ry={ry}>
            {vignette.stops.map((stop) => (
              <Stop key={stop.offset} offset={stop.offset} stopColor={theme.colors.vignette} stopOpacity={stop.opacity} />
            ))}
          </RadialGradient>
        </Defs>
        <Rect width={rt.screen.width} height={rt.screen.height} fill="url(#ambient-vignette)" />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  root: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: theme.colors.noche,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
  },
  blob1: (vmax: number) => ({
    position: 'absolute',
    left: theme.layout.ambient.blob1.left * vmax,
    top: theme.layout.ambient.blob1.top * vmax,
    width: theme.layout.ambient.blob1.size * vmax,
    height: theme.layout.ambient.blob1.size * vmax,
    opacity: theme.layout.ambient.blob1.opacity,
  }),
  blob2: (vmax: number) => ({
    position: 'absolute',
    right: theme.layout.ambient.blob2.right * vmax,
    bottom: theme.layout.ambient.blob2.bottom * vmax,
    width: theme.layout.ambient.blob2.size * vmax,
    height: theme.layout.ambient.blob2.size * vmax,
    opacity: theme.layout.ambient.blob2.opacity,
  }),
}))
