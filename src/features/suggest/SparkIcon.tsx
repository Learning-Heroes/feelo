import Svg, { Path } from 'react-native-svg'
import { useUnistyles } from 'react-native-unistyles'

export interface SparkIconProps {
  color: string
}

// "Súbeme el ánimo" (repair): a spark, filled with currentColor.
export function SparkIcon({ color }: SparkIconProps) {
  const { theme } = useUnistyles()
  const { icon, viewBox } = theme.layout.intent

  return (
    <Svg width={icon} height={icon} viewBox={`0 0 ${viewBox} ${viewBox}`} color={color}>
      <Path d="M12 3l3.5 6.5L22 11l-5 4.8L18.2 22 12 18.7 5.8 22 7 15.8 2 11l6.5-1.5z" fill="currentColor" />
    </Svg>
  )
}
