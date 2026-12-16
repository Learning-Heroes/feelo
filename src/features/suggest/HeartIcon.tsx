import Svg, { Path } from 'react-native-svg'
import { useUnistyles } from 'react-native-unistyles'

export interface HeartIconProps {
  color: string
}

// "Acompáñame" (congruent): a heart, filled with currentColor.
export function HeartIcon({ color }: HeartIconProps) {
  const { theme } = useUnistyles()
  const { icon, viewBox } = theme.layout.intent

  return (
    <Svg width={icon} height={icon} viewBox={`0 0 ${viewBox} ${viewBox}`} color={color}>
      <Path
        d="M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z"
        fill="currentColor"
      />
    </Svg>
  )
}
