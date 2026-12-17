import Svg, { Path } from 'react-native-svg'
import { useUnistyles } from 'react-native-unistyles'

/** Swiper reaction kept in the history: up = loved, right = liked, left = disliked. */
export type HistoryReaction = 'up' | 'right' | 'left'

export interface ReactionIconProps {
  reaction: HistoryReaction
  color: string
}

// Path data copied from the HTML (#view-perfil, REACT_ICON). The left reaction reuses the thumb;
// HistoryList rotates it 180°.
const HEART = 'M12 21.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z'
const THUMB =
  'M4 10h3v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zm5 0l3.5-6.5a1.5 1.5 0 0 1 2.8.9L14.5 9H19a2 2 0 0 1 2 2.3l-1.2 6.5A2.5 2.5 0 0 1 17.3 20H9z'

export function ReactionIcon({ reaction, color }: ReactionIconProps) {
  const { theme } = useUnistyles()
  const size = theme.layout.profile.reactionIcon

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d={reaction === 'up' ? HEART : THUMB} fill={color} />
    </Svg>
  )
}
