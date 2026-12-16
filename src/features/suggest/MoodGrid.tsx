import { useCallback, useEffect, useRef, useState } from 'react'
import { type AccessibilityActionEvent, type LayoutChangeEvent, Text, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { MoodFace } from '@/components/MoodFace'
import { PrimaryButton } from '@/components/PrimaryButton'
import type { Mood } from '@/features/suggest/useSuggestFlow'
import { useAmbient } from '@/hooks/useAmbient'
import { hslString, moodColor, moodWord } from '@/lib/mood'

// No i18n yet (Decision 001 = decisions/0002): fixed UI text lives here as constants.
const CONFIRM_LABEL = 'Este es mi mood'
const AXIS = { top: 'Con energía', bottom: 'Tranquilo', left: 'Bajón', right: 'Bien' } as const

export interface MoodGridProps {
  /** Saved mood from the flow: where the bubble starts, and where it goes when the flow resets it. */
  mood: Mood
  onConfirm: (mood: Mood) => void
}

interface Size {
  width: number
  height: number
}

interface Point {
  x: number
  y: number
}

const round2 = (value: number) => Number(value.toFixed(2))
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Touch point limited to the useful rectangle (pad on the 4 sides). */
function clampPoint({ x, y }: Point, { width, height }: Size, pad: number): Point {
  return { x: clamp(x, pad, width - pad), y: clamp(y, pad, height - pad) }
}

/** Task "Posición → valores": v left → right, a bottom → top, both rounded to 2 decimals. */
function moodAt({ x, y }: Point, { width, height }: Size, pad: number): Mood {
  return {
    v: round2(((x - pad) / (width - 2 * pad)) * 2 - 1),
    a: round2((1 - (y - pad) / (height - 2 * pad)) * 2 - 1),
  }
}

/** Inverse of moodAt: the grid point of a mood. */
function pointOf({ v, a }: Mood, { width, height }: Size, pad: number): Point {
  return { x: pad + ((v + 1) / 2) * (width - 2 * pad), y: pad + (1 - (a + 1) / 2) * (height - 2 * pad) }
}

// Suggest step 1 (Brand book §10): a glass panel with valence × arousal axes where a single
// Pan moves a face bubble. The position lives in shared values (no render per frame); v, a and
// the word reach React state only when they change. 9 accessible zones place the bubble too.
export function MoodGrid({ mood, onConfirm }: MoodGridProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const { setAmbient } = useAmbient()
  const grid = theme.layout.moodGrid
  const { pad } = grid

  const [size, setSize] = useState<Size>({ width: 0, height: 0 })
  const [current, setCurrent] = useState<Mood>(mood)

  // Gesture events arrive faster than renders, so they read and write this copy.
  const live = useRef({ size: { width: 0, height: 0 } as Size, mood })
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const pillScale = useSharedValue(1)

  /** Stores the new mood; true when it changed. */
  const commit = useCallback((next: Mood) => {
    if (next.v === live.current.mood.v && next.a === live.current.mood.a) return false
    live.current.mood = next
    setCurrent(next)
    return true
  }, [])

  const placeAt = useCallback(
    (next: Mood) => {
      const { size: known } = live.current
      if (known.width > 0 && known.height > 0) {
        const point = pointOf(next, known, pad)
        x.set(point.x)
        y.set(point.y)
      }
      return commit(next)
    },
    [commit, pad, x, y],
  )

  // The user moved the bubble to a new colour: the ambient light follows it. A flow reset
  // (restart) brings the light back itself, through resetAmbient.
  function lightUp(next: Mood) {
    setAmbient(moodColor(next.v, next.a).hsl)
  }

  function moveTo(touch: Point) {
    const { size: known } = live.current
    if (known.width <= 0 || known.height <= 0) return
    const point = clampPoint(touch, known, pad)
    x.set(point.x)
    y.set(point.y)
    const next = moodAt(point, known, pad)
    if (commit(next)) lightUp(next)
  }

  // The flow changed the saved mood (restart centres it; redoMood keeps it): follow it.
  const saved = useRef(mood)
  useEffect(() => {
    if (saved.current === mood) return
    saved.current = mood
    placeAt(mood)
  }, [mood, placeAt])

  function onLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout
    live.current.size = { width, height }
    const point = pointOf(live.current.mood, live.current.size, pad)
    x.set(point.x)
    y.set(point.y)
    setSize({ width, height })
  }

  const pan = usePanGesture({
    testID: 'mood-grid-pan',
    minDistance: 0,
    runOnJS: true,
    onBegin: (event) => moveTo({ x: event.x, y: event.y }),
    onUpdate: (event) => moveTo({ x: event.x, y: event.y }),
  })

  // Bump only when the word changes, never under Reduce Motion.
  const word = moodWord(current.v, current.a)
  const lastWord = useRef(word)
  const { bump, spring } = theme.motion
  useEffect(() => {
    if (lastWord.current === word) return
    lastWord.current = word
    if (reduceMotion) return
    const timing = { duration: bump.duration, easing: Easing.bezier(...spring) }
    pillScale.set(withSequence(withTiming(bump.scale, timing), withTiming(1, timing)))
  }, [word, reduceMotion, bump, spring, pillScale])

  const half = grid.bubble / 2
  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() - half }, { translateY: y.get() - half }],
  }))
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ scale: reduceMotion ? 1 : pillScale.get() }] }))

  const { k, hsl } = moodColor(current.v, current.a)
  const color = hslString(hsl)
  const glow = hslString(hsl, grid.bubbleGlow.alpha)

  const c = grid.zoneCentre
  const zoneRows = [c, 0, -c]
  const zoneColumns = [-c, 0, c]

  function onZoneAction(zone: Mood) {
    return (event: AccessibilityActionEvent) => {
      if (event.nativeEvent.actionName === 'activate' && placeAt(zone)) lightUp(zone)
    }
  }

  const measured = size.width > 0 && size.height > 0

  return (
    <View style={styles.root}>
      <GestureDetector gesture={pan}>
        <View testID="mood-grid" style={styles.grid} onLayout={onLayout}>
          <GlassSurface variant="panel" style={styles.panel} pointerEvents="none" />
          <View style={styles.lines} pointerEvents="none">
            <View style={styles.verticalTrack}>
              <View style={styles.verticalLine} />
            </View>
            <View style={styles.horizontalTrack}>
              <View style={styles.horizontalLine} />
            </View>
          </View>
          {measured ? (
            <>
              <View style={styles.axisTop} pointerEvents="none">
                <Text style={styles.axisText}>{AXIS.top}</Text>
              </View>
              <View style={styles.axisBottom} pointerEvents="none">
                <Text style={styles.axisText}>{AXIS.bottom}</Text>
              </View>
              <View style={styles.axisLeft(size.height)} pointerEvents="none">
                <Text style={styles.axisText}>{AXIS.left}</Text>
              </View>
              <View style={styles.axisRight(size.height)} pointerEvents="none">
                <Text style={styles.axisText}>{AXIS.right}</Text>
              </View>
            </>
          ) : null}
          <View testID="mood-zones" style={styles.zones}>
            {zoneRows.map((a) => (
              <View key={`a${a}`} style={styles.zoneRow}>
                {zoneColumns.map((v) => (
                  <View
                    key={`v${v}`}
                    accessible
                    accessibilityRole="button"
                    accessibilityLabel={moodWord(v, a)}
                    accessibilityActions={[{ name: 'activate' }]}
                    onAccessibilityAction={onZoneAction({ v, a })}
                    style={styles.zone}
                  />
                ))}
              </View>
            ))}
          </View>
          {measured ? (
            <Animated.View
              testID="mood-bubble"
              pointerEvents="none"
              style={[styles.bubble(glow), bubbleStyle]}
            >
              <MoodFace v={current.v} a={current.a} k={k} color={color} size={grid.bubble} />
            </Animated.View>
          ) : null}
          <View style={styles.pillRow} pointerEvents="none">
            <Animated.View testID="mood-pill" style={[styles.pillGlow, pillStyle]}>
              <GlassSurface variant="pill" style={styles.pill}>
                <Text style={styles.pillText}>{word}</Text>
              </GlassSurface>
            </Animated.View>
          </View>
        </View>
      </GestureDetector>
      <View style={styles.confirm}>
        <PrimaryButton label={CONFIRM_LABEL} onPress={() => onConfirm(live.current.mood)} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  root: {
    flex: 1,
  },
  grid: {
    flex: 1,
  },
  panel: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.radius.card,
  },
  lines: {
    ...StyleSheet.absoluteFillObject,
    opacity: theme.layout.moodGrid.line.opacity,
  },
  verticalTrack: {
    position: 'absolute',
    top: theme.layout.moodGrid.line.inset,
    bottom: theme.layout.moodGrid.line.inset,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  verticalLine: {
    flex: 1,
    width: theme.layout.moodGrid.line.width,
    backgroundColor: theme.colors.moodGridLine,
  },
  horizontalTrack: {
    position: 'absolute',
    left: theme.layout.moodGrid.line.inset,
    right: theme.layout.moodGrid.line.inset,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  horizontalLine: {
    height: theme.layout.moodGrid.line.width,
    backgroundColor: theme.colors.moodGridLine,
  },
  axisText: {
    ...theme.typography.moodAxis,
    color: theme.colors.texto3,
  },
  axisTop: {
    position: 'absolute',
    top: theme.layout.moodGrid.axisOffset,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  axisBottom: {
    position: 'absolute',
    bottom: theme.layout.moodGrid.axisOffset,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  // Vertical axes: a strip as wide as the panel is tall, rotated about its top corner so its
  // outer edge sits axisOffset from the panel edge and its text is centred vertically.
  axisLeft: (height: number) => ({
    position: 'absolute',
    left: theme.layout.moodGrid.axisOffset,
    top: height,
    width: height,
    alignItems: 'center',
    transformOrigin: 'left top',
    transform: [{ rotate: theme.layout.moodGrid.axisRotation.left }],
  }),
  axisRight: (height: number) => ({
    position: 'absolute',
    right: theme.layout.moodGrid.axisOffset,
    top: height,
    width: height,
    alignItems: 'center',
    transformOrigin: 'right top',
    transform: [{ rotate: theme.layout.moodGrid.axisRotation.right }],
  }),
  zones: {
    ...StyleSheet.absoluteFillObject,
  },
  zoneRow: {
    flex: 1,
    flexDirection: 'row',
  },
  zone: {
    flex: 1,
  },
  bubble: (glow: string) => ({
    position: 'absolute',
    top: 0,
    left: 0,
    width: theme.layout.moodGrid.bubble,
    height: theme.layout.moodGrid.bubble,
    borderRadius: theme.layout.moodGrid.bubble / 2,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: theme.layout.moodGrid.bubbleShadow.offsetY,
        blurRadius: theme.layout.moodGrid.bubbleShadow.blur,
        color: theme.colors.moodBubbleShadow,
      },
      { offsetX: 0, offsetY: 0, blurRadius: theme.layout.moodGrid.bubbleGlow.blur, color: glow },
    ],
  }),
  pillRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: theme.layout.moodGrid.pillOffset,
    alignItems: 'center',
  },
  pillGlow: {
    borderRadius: theme.radius.pill,
    boxShadow: [{ offsetX: 0, offsetY: 0, blurRadius: theme.layout.moodGrid.pillGlowBlur, color: theme.colors.moodPillGlow }],
  },
  pill: {
    borderRadius: theme.radius.pill,
    paddingVertical: theme.layout.moodGrid.pillPadding.vertical,
    paddingHorizontal: theme.layout.moodGrid.pillPadding.horizontal,
  },
  pillText: {
    ...theme.typography.moodPill,
    color: theme.colors.texto1,
  },
  confirm: {
    marginTop: theme.layout.moodGrid.buttonGap,
  },
}))
