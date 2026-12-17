import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { useUnistyles } from 'react-native-unistyles'

import type { Intent } from '@/features/suggest/useSuggestFlow'

export interface IntentIconProps {
  intent: Intent
  color: string
}

// Task "Step 2 table": spark (repair), heart (congruent), dice (explore). viewBox 0 0 24 24,
// filled with the icon colour; the dice dots in Noche. Path data stays literal.
export function IntentIcon({ intent, color }: IntentIconProps) {
  const { theme } = useUnistyles()
  const size = theme.layout.intentCard.icon

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      {intent === 'repair' ? (
        <Path d="M12 3l3.5 6.5L22 11l-5 4.8L18.2 22 12 18.7 5.8 22 7 15.8 2 11l6.5-1.5z" fill={color} />
      ) : null}
      {intent === 'congruent' ? (
        <Path
          d="M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z"
          fill={color}
        />
      ) : null}
      {intent === 'explore' ? (
        <>
          <Rect x="3" y="3" width="18" height="18" rx="5" fill={color} />
          <Circle cx="8.5" cy="8.5" r="1.6" fill={theme.colors.noche} />
          <Circle cx="12" cy="12" r="1.6" fill={theme.colors.noche} />
          <Circle cx="15.5" cy="15.5" r="1.6" fill={theme.colors.noche} />
        </>
      ) : null}
    </Svg>
  )
}
