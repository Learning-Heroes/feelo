// Stand-in for react-native-reanimated under Jest. The package's own mock imports the real
// entry point, which can't initialise here (pnpm + worklets), so package.json maps
// `react-native-reanimated/mock` to this file and jest.setup.tsx mocks the package with it.
// Animations resolve to their target at once: tests assert targets and timing configs.
import { useRef } from 'react'
import { Text, View } from 'react-native'

const identity = <T,>(value: T) => value

const Animated = { View, Text, createAnimatedComponent: identity, call: () => {} }

export default Animated
export const Easing = { bezier: () => identity, linear: identity }
// Gesture Handler probes these when Reanimated is installed.
export const isSharedValue = () => false
export const setGestureState = () => {}
export const useComposedEventHandler =
  <E,>(handlers: (((event: E) => void) | null)[]) =>
  (event: E) =>
    handlers.forEach((handler) => handler?.(event))
export const useAnimatedStyle = <T,>(updater: () => T) => updater()
export const useReducedMotion = () => false
// The stored value persists across renders like the real hook, so writes from handlers survive
// a re-render. The wrapper is still a new object per render, as this mock always returned:
// existing tests rely on effects that list a shared value re-running. get/set are the
// React Compiler-safe accessors of Reanimated 4.
export function useSharedValue<T>(initial: T) {
  const cellRef = useRef(initial)
  return {
    get value() {
      return cellRef.current
    },
    set value(next: T) {
      cellRef.current = next
    },
    get: () => cellRef.current,
    set: (next: T) => {
      cellRef.current = next
    },
  }
}
export const withTiming = identity
// A sequence resolves to its last step.
export const withSequence = <T,>(...animations: T[]) => animations[animations.length - 1]
