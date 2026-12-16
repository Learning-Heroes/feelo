import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg'
import { useUnistyles } from 'react-native-unistyles'

import { MOOD_THRESHOLD } from '@/lib/mood'

export interface MoodFaceProps {
  /** Valence [-1, 1]: shapes the mouth. */
  v: number
  /** Arousal [-1, 1]: shapes the eyes. */
  a: number
  /** Intensity [0, 1]: opacity of the features (0 = the plain "o"). */
  k: number
  /** Fill colour of the sphere. */
  color: string
  /** Rendered width and height. */
  size: number
}

// Gradient ids are scoped to their own <Svg> in react-native-svg, so a fixed id is safe.
const GRADIENT_ID = 'moodFaceSphere'

// Parametric mood face (Brand book §6, the prototype's faceSVG): a sphere in the mood colour
// with Noche features at opacity k. A pure function of its props, so it follows the gesture
// continuously (motion.morph) with no tween of its own.
export function MoodFace({ v, a, k, color, size }: MoodFaceProps) {
  const { theme } = useUnistyles()
  const face = theme.layout.moodFace
  const { mouth, eye, gradient } = face
  const ink = theme.colors.noche
  const centre = face.viewBox / 2

  const mouthEnd = mouth.y - mouth.endFactor * v
  const mouthControl = mouth.y + mouth.controlFactor * v
  const mouthPath = `M${mouth.left} ${mouthEnd} Q${mouth.centre} ${mouthControl} ${mouth.right} ${mouthEnd}`
  const eyeY = eye.y + Math.max(0, -a) * eye.droop
  const eyeRadius = eye.radius + Math.max(0, a) * eye.grow

  const tense = v < -MOOD_THRESHOLD && a > MOOD_THRESHOLD
  const calm = v > MOOD_THRESHOLD && a < -MOOD_THRESHOLD
  const [highlightAt, colorAt, edgeAt] = gradient.offsets

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${face.viewBox} ${face.viewBox}`}>
      <Defs>
        <RadialGradient id={GRADIENT_ID} cx={gradient.cx} cy={gradient.cy}>
          <Stop offset={highlightAt} stopColor={theme.colors.white} stopOpacity={gradient.highlightOpacity} />
          <Stop offset={colorAt} stopColor={color} />
          <Stop offset={edgeAt} stopColor={color} stopOpacity={gradient.edgeOpacity} />
        </RadialGradient>
      </Defs>
      <Circle
        cx={centre}
        cy={centre}
        r={face.sphereRadius}
        fill={`url(#${GRADIENT_ID})`}
        stroke={theme.colors.moodFaceBorder}
      />
      {calm ? (
        face.closedEyes.map((d) => (
          <Path
            key={d}
            d={d}
            stroke={ink}
            strokeWidth={face.closedEyeStroke}
            strokeLinecap="round"
            fill="none"
            opacity={k}
          />
        ))
      ) : (
        <>
          <Circle cx={eye.left} cy={eyeY} r={eyeRadius} fill={ink} opacity={k} />
          <Circle cx={eye.right} cy={eyeY} r={eyeRadius} fill={ink} opacity={k} />
        </>
      )}
      {tense
        ? face.brows.map((d) => (
            <Path key={d} d={d} stroke={ink} strokeWidth={face.browStroke} strokeLinecap="round" opacity={k} />
          ))
        : null}
      <Path d={mouthPath} stroke={ink} strokeWidth={mouth.stroke} strokeLinecap="round" fill="none" opacity={k} />
    </Svg>
  )
}
