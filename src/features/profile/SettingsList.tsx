import { Pressable, Text, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { SettingsIcon } from '@/features/profile/icons/SettingsIcon'
import { profileCopy, settingRows } from '@/features/profile/profileCopy'

// The 5 settings rows with their icon and chevron. No action yet: tapping a row does nothing.
export function SettingsList() {
  const { theme } = useUnistyles()

  return (
    <GlassSurface variant="panel" style={styles.list}>
      {settingRows.map((row) => (
        <Pressable
          key={row.key}
          testID="settings-row"
          accessibilityRole="button"
          accessibilityLabel={row.label}
          style={styles.row}
        >
          <View style={styles.iconBox}>
            <SettingsIcon setting={row.key} color={theme.colors.lavanda} />
          </View>
          <Text style={styles.label}>{row.label}</Text>
          <Text style={styles.chevron}>{profileCopy.chevron}</Text>
        </Pressable>
      ))}
    </GlassSurface>
  )
}

const styles = StyleSheet.create((theme) => ({
  list: {
    borderRadius: theme.radius.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.profile.settingsRow.gap,
    minHeight: theme.layout.touchTarget,
    paddingVertical: theme.layout.profile.settingsRow.paddingVertical,
    paddingHorizontal: theme.layout.profile.settingsRow.paddingHorizontal,
  },
  iconBox: {
    width: theme.layout.profile.settingsIconBox.size,
    height: theme.layout.profile.settingsIconBox.size,
    borderRadius: theme.layout.profile.settingsIconBox.radius,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...theme.typography.settingsRow,
    flex: 1,
    color: theme.colors.texto1,
  },
  chevron: {
    ...theme.typography.chevron,
    color: theme.colors.texto3,
  },
}))
