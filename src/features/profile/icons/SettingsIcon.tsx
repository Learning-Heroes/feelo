import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { useUnistyles } from 'react-native-unistyles'

export type SettingKey = 'notifications' | 'language' | 'privacy' | 'subscription' | 'logout'

export interface SettingsIconProps {
  setting: SettingKey
  color: string
}

// Settings row icons, geometry copied from the HTML (#view-perfil .set-row). viewBox 0 0 24 24,
// filled with the icon colour; the cut-outs in Noche. Path data stays literal.
export function SettingsIcon({ setting, color }: SettingsIconProps) {
  const { theme } = useUnistyles()
  const size = theme.layout.profile.settingsIcon
  const ink = theme.colors.noche

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      {setting === 'notifications' ? (
        <>
          <Path d="M12 2a7 7 0 0 0-7 7v3.5L3 16h18l-2-3.5V9a7 7 0 0 0-7-7z" fill={color} />
          <Circle cx="12" cy="20" r="2" fill={color} />
        </>
      ) : null}
      {setting === 'language' ? (
        <>
          <Circle cx="12" cy="12" r="9.5" fill={color} />
          <Path d="M3 12h18M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19" stroke={ink} strokeWidth="1.6" fill="none" />
        </>
      ) : null}
      {setting === 'privacy' ? (
        <>
          <Rect x="4" y="10" width="16" height="11" rx="4" fill={color} />
          <Path d="M8 10V7a4 4 0 0 1 8 0v3" stroke={color} strokeWidth="2.2" fill="none" />
        </>
      ) : null}
      {setting === 'subscription' ? (
        <>
          <Rect x="2.5" y="5" width="19" height="14" rx="4" fill={color} />
          <Rect
            x="2.5"
            y="9"
            width="19"
            height="3"
            fill={ink}
            opacity={theme.layout.profile.cardCutoutOpacity}
          />
        </>
      ) : null}
      {setting === 'logout' ? (
        <>
          <Path
            d="M4 4h8a2 2 0 0 1 2 2v2h-2V6H5v12h7v-2h2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
            fill={color}
          />
          <Path d="M15 8l5 4-5 4v-3H9v-2h6z" fill={color} />
        </>
      ) : null}
    </Svg>
  )
}
