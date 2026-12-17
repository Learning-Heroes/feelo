import { Text, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { MoodFace } from '@/components/MoodFace'
import { avatarMood, profileCopy } from '@/features/profile/profileCopy'

// Title row (Perfil + the Ajustes pill, no action yet) and the user card: avatar, name, handle.
export function ProfileHeader() {
  const { theme } = useUnistyles()

  return (
    <>
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={styles.title}>
          {profileCopy.title}
        </Text>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{profileCopy.settingsPill}</Text>
        </View>
      </View>
      <GlassSurface variant="panel" style={styles.card}>
        <View testID="profile-avatar" style={styles.avatar}>
          <MoodFace {...avatarMood} color={theme.colors.lavanda} size={theme.layout.profile.avatar} />
        </View>
        <View style={styles.identity}>
          <Text style={styles.name}>{profileCopy.name}</Text>
          <Text style={styles.handle}>{profileCopy.handle}</Text>
        </View>
      </GlassSurface>
    </>
  )
}

const styles = StyleSheet.create((theme) => ({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: theme.discoverHeader.padding.top,
    paddingHorizontal: theme.discoverHeader.padding.x,
  },
  title: {
    ...theme.typography.title,
    color: theme.colors.texto1,
  },
  pill: {
    paddingHorizontal: theme.counter.paddingX,
    paddingVertical: theme.counter.paddingY,
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.violetaBorder,
    backgroundColor: theme.colors.violetaDim,
  },
  pillText: {
    ...theme.typography.counter,
    color: theme.colors.lavanda,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.profile.headerGap,
    padding: theme.layout.profile.cardPadding,
    borderRadius: theme.radius.card,
  },
  avatar: {
    width: theme.layout.profile.avatar,
    height: theme.layout.profile.avatar,
  },
  identity: { flex: 1 },
  name: {
    ...theme.typography.profileName,
    color: theme.colors.texto1,
  },
  handle: {
    ...theme.typography.profileHandle,
    color: theme.colors.texto3,
  },
}))
