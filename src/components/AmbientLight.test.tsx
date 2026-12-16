import { act, render, screen } from '@testing-library/react-native'
import { processColor, StyleSheet } from 'react-native'
import * as Reanimated from 'react-native-reanimated'

import { AmbientLight } from '@/components/AmbientLight'
import { type Ambient, AmbientProvider, useAmbient } from '@/hooks/useAmbient'
import { collectHostNodes } from '@/testing/collectHostNodes'
import { readSourceFiles } from '@/testing/readSourceFiles'

// Task "Values (MVP)": a 390 × 844 screen has vmax = 8.44.
const SCREEN = { width: 390, height: 844 }
const VMAX = 8.44

/** Unistyles runtime reporting a 390 × 844 screen. The mocked module object itself is spied:
 * a namespace import of it is a copy. */
function useScreen() {
  const unistyles = jest.requireMock<typeof import('react-native-unistyles')>('react-native-unistyles')
  const real = unistyles.useUnistyles
  jest.spyOn(unistyles, 'useUnistyles').mockImplementation(() => {
    const value = real()
    return { ...value, rt: { ...value.rt, screen: SCREEN } }
  })
}

interface ProbeProps {
  onAmbient?: (ambient: Ambient) => void
}

/** Hands the hook's API to the test. */
function Probe({ onAmbient }: ProbeProps) {
  const ambient = useAmbient()
  onAmbient?.(ambient)
  return null
}

/** The light as the tabs layout mounts it: inside the provider, fed by its colours. */
function Light({ onAmbient }: ProbeProps) {
  return (
    <AmbientProvider>
      {(colors) => (
        <>
          <AmbientLight colors={colors} />
          <Probe onAmbient={onAmbient} />
        </>
      )}
    </AmbientProvider>
  )
}

/** Colours drawn by the two blobs, in order. */
const blobFills = () =>
  collectHostNodes(screen.toJSON(), 'RNSVGCircle').map((circle) => (circle.props.fill as { payload?: unknown }).payload)

const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style)

function transformOf(testID: string) {
  const transform = (styleOf(testID).transform ?? []) as Record<string, number>[]
  return Object.assign({ translateX: NaN, translateY: NaN, scale: NaN }, ...transform) as {
    translateX: number
    translateY: number
    scale: number
  }
}

function expectPose(testID: string, pose: { x: number; y: number; scale: number }) {
  const { translateX, translateY, scale } = transformOf(testID)
  expect(translateX).toBeCloseTo(pose.x, 6)
  expect(translateY).toBeCloseTo(pose.y, 6)
  expect(scale).toBeCloseTo(pose.scale, 6)
}

const ORIGIN = { x: 0, y: 0, scale: 1 }

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms)
  })
  await screen.rerender(<Light />)
}

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('AmbientLight', () => {
  it('color_inicial_neutro', async () => {
    await render(<Light />)

    expect(blobFills()).toEqual([processColor('hsl(250, 85%, 73%)'), processColor('hsl(280, 68%, 43.8%)')])
  })

  it('tamano_en_vmax', async () => {
    useScreen()
    await render(<Light />)

    expect(styleOf('ambient-blob-1').width).toBeCloseTo(590.8, 6)
    expect(styleOf('ambient-blob-1').height).toBeCloseTo(590.8, 6)
    expect(styleOf('ambient-blob-2').width).toBeCloseTo(55 * VMAX, 6)
  })

  it('deriva_en_bucle', async () => {
    jest.useFakeTimers()
    useScreen()
    await render(<Light />)
    expectPose('ambient-blob-1', ORIGIN)

    // 20 s: blob 1 reaches translate(7 vmax, 6 vmax) scale 1.12 …
    await advance(20000)
    expectPose('ambient-blob-1', { x: 7 * VMAX, y: 6 * VMAX, scale: 1.12 })

    // … and at 40 s it is back where it started.
    await advance(20000)
    expectPose('ambient-blob-1', ORIGIN)
  })

  it('deriva_del_segundo_blob_dura_24_s', async () => {
    jest.useFakeTimers()
    useScreen()
    await render(<Light />)

    await advance(24000)
    expectPose('ambient-blob-2', { x: -6 * VMAX, y: -7 * VMAX, scale: 1.08 })

    await advance(24000)
    expectPose('ambient-blob-2', ORIGIN)
  })

  it('reduce_motion_sin_deriva', async () => {
    jest.useFakeTimers()
    useScreen()
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true)
    const withRepeat = jest.spyOn(Reanimated, 'withRepeat')
    const ambient: { current: Ambient | null } = { current: null }
    const onAmbient = (value: Ambient) => {
      ambient.current = value
    }
    await render(<Light onAmbient={onAmbient} />)

    await act(async () => {
      jest.advanceTimersByTime(20000)
    })
    await screen.rerender(<Light onAmbient={onAmbient} />)
    expect(withRepeat).not.toHaveBeenCalled()
    expectPose('ambient-blob-1', ORIGIN)
    expectPose('ambient-blob-2', ORIGIN)

    // The colour still changes, as a 200 ms fade, journey included.
    const withTiming = jest.spyOn(Reanimated, 'withTiming')
    await act(async () => ambient.current?.setAmbient([28, 100, 68]))
    await act(async () => ambient.current?.setAmbient([168, 58, 68], { journey: true }))

    expect(withTiming).toHaveBeenCalled()
    for (const [, config] of withTiming.mock.calls) {
      expect(config).toMatchObject({ duration: 200 })
    }
  })

  it('no_usa_blur_view', () => {
    const source = readSourceFiles('src/components').find((file) => file.path === 'src/components/AmbientLight.tsx')

    expect(source).toBeDefined()
    expect(source?.content).not.toMatch(/expo-blur|expo-glass-effect|BlurView/)
  })
})
