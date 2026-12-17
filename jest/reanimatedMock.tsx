// Stand-in for react-native-reanimated under Jest. The package's own mock imports the real
// entry point, which can't initialise here (pnpm + worklets), so package.json maps
// `react-native-reanimated/mock` to this file and jest.setup.tsx mocks the package with it.
// Animations resolve to their target at once: tests assert targets and timing configs.
// The one exception is withRepeat(withTiming(...)): it runs on the clock (jest fake timers),
// so a looping animation can be checked by advancing time and re-rendering.
// useAnimatedProps re-renders when a shared value it read is set, as the real mapper re-runs on
// the UI thread; useAnimatedStyle keeps resolving only on render.
import { type ComponentType, createElement, forwardRef, useEffect, useReducer, useState } from 'react'
import { Text, View } from 'react-native'

const identity = <T,>(value: T) => value

// Animated components get their animated props merged into the plain ones, so the rendered
// tree shows the values an animated prop resolves to.
function createAnimatedComponent<P extends object>(Component: ComponentType<P>) {
  return forwardRef<unknown, P & { animatedProps?: Partial<P> }>(function AnimatedComponent(
    { animatedProps, ...props },
    ref,
  ) {
    return createElement(Component as ComponentType<object>, { ...props, ...animatedProps, ref })
  })
}

const Animated = { View, Text, createAnimatedComponent, call: () => {} }

export default Animated
// Like the real one, bezier() returns a new function per call (it can't be a stable dependency).
export const Easing = { bezier: () => (t: number) => t, linear: identity }
// Gesture Handler probes these when Reanimated is installed.
export const isSharedValue = () => false
export const setGestureState = () => {}
export const useComposedEventHandler =
  <E,>(handlers: (((event: E) => void) | null)[]) =>
  (event: E) =>
    handlers.forEach((handler) => handler?.(event))
export const useAnimatedStyle = <T,>(updater: () => T) => updater()
export const useReducedMotion = () => false

interface TimingConfig {
  duration?: number
  easing?: unknown
}

interface Repeat {
  toValue: number
  duration: number
  easing: unknown
  reps: number
  reverse: boolean
}

interface RunningRepeat extends Repeat {
  from: number
  startedAt: number
}

const REPEAT = Symbol('withRepeat')
const RUNNING = Symbol('runningRepeat')

type RepeatMarker = { [REPEAT]: Repeat }
type RunningMarker = { [RUNNING]: RunningRepeat }

const isRepeat = (value: unknown): value is RepeatMarker =>
  typeof value === 'object' && value !== null && REPEAT in value
const isRunning = (value: unknown): value is RunningMarker =>
  typeof value === 'object' && value !== null && RUNNING in value

/** A running repeat read at the current (fake) time; any other value as it is. */
function resolve(value: unknown): unknown {
  if (!isRunning(value)) return value
  const { from, toValue, duration, easing, reps, reverse, startedAt } = value[RUNNING]
  const laps = (Date.now() - startedAt) / duration
  const done = reps > 0 && laps >= reps
  const lap = done ? reps - 1 : Math.floor(laps)
  const t = done ? 1 : laps - lap
  const progress = !reverse || lap % 2 === 0 ? t : 1 - t
  const eased = typeof easing === 'function' ? (easing as (x: number) => number)(progress) : progress
  return from + (toValue - from) * eased
}

/** A repeat starts from the value it replaces, at the current (fake) time. */
function start(next: unknown, current: unknown): unknown {
  if (!isRepeat(next)) return next
  const from = typeof current === 'number' ? current : 0
  const running: RunningMarker = { [RUNNING]: { ...next[REPEAT], from, startedAt: Date.now() } }
  return running
}

interface Cell {
  value: unknown
  listeners: Set<() => void>
}

// Cells read while a useAnimatedProps updater runs, innermost last.
const readers: Set<Cell>[] = []

/** Runs the updater and reports which shared values it read. */
function track<T>(updater: () => T) {
  const read = new Set<Cell>()
  readers.push(read)
  try {
    return { props: updater(), read }
  } finally {
    readers.pop()
  }
}

export function useAnimatedProps<T>(updater: () => T): T {
  const [, rerender] = useReducer((count: number) => count + 1, 0)
  const { props, read } = track(updater)
  useEffect(() => {
    const listener = () => rerender()
    read.forEach((cell) => cell.listeners.add(listener))
    return () => read.forEach((cell) => cell.listeners.delete(listener))
  })
  return props
}

// The stored value persists across renders like the real hook, so writes from handlers survive
// a re-render, and the wrapper is the same object every render (effects that list a shared
// value run once, as in the real library). get/set are the React Compiler-safe accessors of
// Reanimated 4. Writing a new value re-renders the owner so useAnimatedStyle re-reads it, but
// writing the same value does not: an effect that does that on every render must not loop.
export function useSharedValue<T>(initial: T) {
  const [, tick] = useReducer((count: number) => count + 1, 0)
  const [shared] = useState(() => create(initial, tick))
  return shared
}

function create<T>(initial: T, rerender: () => void) {
  const cell: Cell = { value: initial, listeners: new Set() }
  const read = () => {
    readers[readers.length - 1]?.add(cell)
    return resolve(cell.value) as T
  }
  const write = (next: T) => {
    const before = cell.value
    cell.value = start(next, resolve(cell.value))
    cell.listeners.forEach((listener) => listener())
    if (!Object.is(before, cell.value)) rerender()
  }
  return {
    get value() {
      return read()
    },
    set value(next: T) {
      write(next)
    },
    get: read,
    set: write,
  }
}

// withTiming resolves to its target at once; it leaves its config for a withRepeat around it.
let lastTiming: { toValue: unknown; config: TimingConfig | undefined } | null = null
export function withTiming<T>(toValue: T, config?: TimingConfig): T {
  lastTiming = { toValue, config }
  return toValue
}

// withDelay resolves to the animation it wraps at once (its target, as withTiming leaves it):
// tests spy on it to read the delay and the wrapped target.
export function withDelay<T>(_delayMs: number, animation: T): T {
  return animation
}

// A sequence resolves to its last step.
export const withSequence = <T,>(...animations: T[]) => animations[animations.length - 1]

// withRepeat(withTiming(n, { duration })) becomes a clock-driven loop; anything else resolves
// at once like the rest of this mock.
export function withRepeat<T>(animation: T, numberOfReps = 2, reverse = false): T {
  const timing = lastTiming
  lastTiming = null
  const duration = timing?.config?.duration
  if (typeof animation !== 'number' || timing?.toValue !== animation || !duration) return animation
  const marker: RepeatMarker = {
    [REPEAT]: { toValue: animation, duration, easing: timing.config?.easing, reps: numberOfReps, reverse },
  }
  return marker as unknown as T
}

/** Stops a running animation where it is. */
export function cancelAnimation<T>(sharedValue: { get: () => T; set: (value: T) => void }) {
  sharedValue.set(sharedValue.get())
}
