import { act, render, renderHook } from '@testing-library/react-native'
import { processColor } from 'react-native'
import * as Reanimated from 'react-native-reanimated'

import type { AmbientColors } from '@/components/AmbientLight'
import { type Ambient, AmbientProvider, useAmbient } from '@/hooks/useAmbient'

// Task "Values (MVP)": motion.ambient 1.2 s ease, motion.journey 2.5 s ease-in-out.
const CSS_EASE = [0.25, 0.1, 0.25, 1]
const CSS_EASE_IN_OUT = [0.42, 0, 0.58, 1]

/** The colour React Native draws for a CSS colour string. */
const drawn = (color: string) => processColor(color)

/** Renders the provider and hands back its colours and the hook's API. */
async function renderAmbient() {
  const captured: { colors: AmbientColors | null; api: Ambient | null } = { colors: null, api: null }

  function Probe() {
    captured.api = useAmbient()
    return null
  }

  await render(
    <AmbientProvider>
      {(colors) => {
        captured.colors = colors
        return <Probe />
      }}
    </AmbientProvider>,
  )
  const { colors, api } = captured
  if (colors === null || api === null) throw new Error('AmbientProvider did not render')
  return { colors, api }
}

/** Easing.bezier stand-in that remembers its control points. */
function spyBezier() {
  return jest
    .spyOn(Reanimated.Easing, 'bezier')
    .mockImplementation((x1, y1, x2, y2) => ({ factory: () => (t: number) => t, bezier: [x1, y1, x2, y2] }))
}

/** Duration and curve of every colour transition started since the spy was set. */
function transitions(withTiming: jest.SpyInstance) {
  return withTiming.mock.calls.map(([, config]: [unknown, { duration?: number; easing?: { bezier?: number[] } }]) => ({
    duration: config.duration,
    curve: config.easing?.bezier,
  }))
}

afterEach(() => jest.restoreAllMocks())

describe('useAmbient', () => {
  it('set_ambient_calcula_amb2', async () => {
    const { colors, api } = await renderAmbient()

    await act(async () => api.setAmbient([340, 70, 60]))

    expect(drawn(colors.amb1.get())).toBe(drawn('hsl(340, 70%, 60%)'))
    // (340 + 30) mod 360 = 10; 70 × 0.8 = 56; 60 × 0.6 = 36.
    expect(drawn(colors.amb2.get())).toBe(drawn('hsl(10, 56%, 36%)'))
  })

  it('journey_dura_2500', async () => {
    const { api } = await renderAmbient()
    spyBezier()
    const withTiming = jest.spyOn(Reanimated, 'withTiming')

    await act(async () => api.setAmbient([168, 58, 68], { journey: true }))

    expect(withTiming).toHaveBeenCalled()
    for (const transition of transitions(withTiming)) {
      expect(transition).toEqual({ duration: 2500, curve: CSS_EASE_IN_OUT })
    }
  })

  it('journey_no_se_queda_pegado', async () => {
    const { api } = await renderAmbient()
    spyBezier()
    const withTiming = jest.spyOn(Reanimated, 'withTiming')

    await act(async () => api.setAmbient([168, 58, 68], { journey: true }))
    withTiming.mockClear()
    await act(async () => api.setAmbient([28, 100, 68]))

    expect(withTiming).toHaveBeenCalled()
    for (const transition of transitions(withTiming)) {
      expect(transition).toEqual({ duration: 1200, curve: CSS_EASE })
    }
  })

  it('use_ambient_fuera_del_provider_falla', async () => {
    // React reports the thrown render error on the console; the assertion is on the error itself.
    jest.spyOn(console, 'error').mockImplementation(() => {})

    await expect(renderHook(() => useAmbient())).rejects.toThrow('useAmbient debe usarse dentro de AmbientProvider')
  })
})
