import { render, screen } from '@testing-library/react-native'

import { MoodFace } from '@/components/MoodFace'
import { collectHostNodes } from '@/testing/collectHostNodes'

const COLOR = 'hsl(28, 100%, 68%)'
const SIZE = 76

// Task "Color y cara": tension brows and closed eyes, path data copied literally.
const BROWS = ['M10.5 12l6 2', 'M29.5 12l-6 2']
const CLOSED_EYES = ['M11 16q3 2 6 0', 'M23 16q3 2 6 0']

const circles = () => collectHostNodes(screen.toJSON(), 'RNSVGCircle')
const paths = () => collectHostNodes(screen.toJSON(), 'RNSVGPath')
const pathData = () => paths().map((path) => path.props.d as string)

describe('MoodFace', () => {
  it('k_cero_sin_rasgos', async () => {
    await render(<MoodFace v={0} a={0} k={0} color={COLOR} size={SIZE} />)

    // The first circle is the sphere; everything after it is a feature (eyes, mouth).
    const [sphere, ...eyes] = circles()
    const features = [...eyes, ...paths()]
    expect(sphere).toBeDefined()
    expect(features.length).toBeGreaterThan(0)
    for (const feature of features) {
      expect(feature.props.opacity).toBe(0)
    }
  })

  it('cejas_en_estresado', async () => {
    await render(<MoodFace v={-0.6} a={0.6} k={1} color={COLOR} size={SIZE} />)

    expect(pathData()).toEqual(expect.arrayContaining(BROWS))
    // Eyes stay open circles next to the brows.
    expect(circles()).toHaveLength(3)
  })

  it('ojos_cerrados_en_paz', async () => {
    await render(<MoodFace v={0.6} a={-0.6} k={1} color={COLOR} size={SIZE} />)

    expect(pathData()).toEqual(expect.arrayContaining(CLOSED_EYES))
    // Arcs instead of circles: only the sphere is left as a circle.
    expect(circles()).toHaveLength(1)
    expect(pathData()).not.toEqual(expect.arrayContaining([BROWS[0]]))
  })
})
