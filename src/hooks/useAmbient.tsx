import { createContext, type ReactNode, useCallback, useContext, useMemo } from 'react'
import { Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useUnistyles } from 'react-native-unistyles'

import type { AmbientColors } from '@/components/AmbientLight'
import { type Hsl, hslString } from '@/lib/mood'
import { ambient } from '@/theme/tokens'

// No i18n yet (Decision 001 = decisions/0002): fixed text lives here as a constant.
const OUTSIDE_PROVIDER = 'useAmbient debe usarse dentro de AmbientProvider'

export interface SetAmbientOptions {
  /** Slow colour change (motion.journey) instead of the normal one (motion.ambient). */
  journey?: boolean
}

export interface Ambient {
  setAmbient: (hsl: Hsl, options?: SetAmbientOptions) => void
  /** Back to the initial colour, with the normal transition. */
  resetAmbient: () => void
}

export interface AmbientProviderProps {
  /** Content, or a function of the light's colours for the place that draws the light. */
  children: ReactNode | ((colors: AmbientColors) => ReactNode)
}

const AmbientContext = createContext<Ambient | null>(null)

/** Second blob colour: hue turned, less saturated, darker. */
function secondColor([h, s, l]: Hsl): Hsl {
  const { hueShift, saturation, lightness } = ambient.amb2
  return [(h + hueShift) % ambient.hueTurn, s * saturation, l * lightness]
}

// The colour lives in shared values: setAmbient starts a UI-thread transition and never
// re-renders the app. Reanimated tweens colour strings in RGB, so the HSL target is written as
// a CSS colour string (hslString).
export function AmbientProvider({ children }: AmbientProviderProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const amb1 = useSharedValue(hslString(ambient.initial))
  const amb2 = useSharedValue(hslString(secondColor(ambient.initial)))

  const { duration, ambientEase, easeInOut } = theme.motion
  const setAmbient = useCallback(
    (hsl: Hsl, { journey = false }: SetAmbientOptions = {}) => {
      // Reduce Motion: the colour is information, so it still changes, as a short fade.
      const timing = reduceMotion
        ? { duration: duration.reduceMotionFade, easing: Easing.linear }
        : journey
          ? { duration: duration.journey, easing: Easing.bezier(...easeInOut) }
          : { duration: duration.ambient, easing: Easing.bezier(...ambientEase) }
      amb1.set(withTiming(hslString(hsl), timing))
      amb2.set(withTiming(hslString(secondColor(hsl)), timing))
    },
    [reduceMotion, duration, ambientEase, easeInOut, amb1, amb2],
  )
  const resetAmbient = useCallback(() => setAmbient(ambient.initial), [setAmbient])

  const value = useMemo<Ambient>(() => ({ setAmbient, resetAmbient }), [setAmbient, resetAmbient])

  return (
    <AmbientContext.Provider value={value}>
      {typeof children === 'function' ? children({ amb1, amb2 }) : children}
    </AmbientContext.Provider>
  )
}

/** Changes the ambient light behind the tabs. Only inside AmbientProvider. */
export function useAmbient(): Ambient {
  const value = useContext(AmbientContext)
  if (value === null) throw new Error(OUTSIDE_PROVIDER)
  return value
}
