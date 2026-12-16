import Svg, { Circle, Rect } from 'react-native-svg'
import { useUnistyles } from 'react-native-unistyles'

export interface DiceIconProps {
  color: string
}

// "Sorpréndeme" (explore): a die filled with currentColor, its 3 dots in Noche.
export function DiceIcon({ color }: DiceIconProps) {
  const { theme } = useUnistyles()
  const { icon, viewBox, dice } = theme.layout.intent
  const { rect } = dice

  return (
    <Svg width={icon} height={icon} viewBox={`0 0 ${viewBox} ${viewBox}`} color={color}>
      <Rect x={rect.x} y={rect.y} width={rect.size} height={rect.size} rx={rect.radius} fill="currentColor" />
      {dice.dots.map((dot) => (
        <Circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={dice.dotRadius} fill={theme.colors.noche} />
      ))}
    </Svg>
  )
}
