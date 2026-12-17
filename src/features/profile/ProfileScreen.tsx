import { useState } from 'react'
import { ScrollView, Text } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { useGlassTabBarHeight } from '@/components/useGlassTabBarHeight'
import { HistoryList, type HistoryEntry } from '@/features/profile/HistoryList'
import { PlanCard } from '@/features/profile/PlanCard'
import { PlatformToggles } from '@/features/profile/PlatformToggles'
import { ProfileHeader } from '@/features/profile/ProfileHeader'
import { profileCopy } from '@/features/profile/profileCopy'
import { SettingsList } from '@/features/profile/SettingsList'
import { StatsRow, type ProfileStats } from '@/features/profile/StatsRow'
import type { PlatformKey } from '@/lib/mocks/platforms'

const INITIAL_PLATFORMS: PlatformKey[] = ['netflix', 'prime', 'disney']
const INITIAL_STATS: ProfileStats = { rated: 0, loved: 0, toWatch: 0 }
const INITIAL_HISTORY: HistoryEntry[] = []

// The only place with Profile state (mock, local): swap it for the shared store later.
export function ProfileScreen() {
  const [userPlatforms, setUserPlatforms] = useState<PlatformKey[]>(INITIAL_PLATFORMS)
  const [stats] = useState<ProfileStats>(INITIAL_STATS)
  const [history] = useState<HistoryEntry[]>(INITIAL_HISTORY)
  const { total } = useGlassTabBarHeight()

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: total }]}
      showsVerticalScrollIndicator={false}
    >
      <ProfileHeader />
      <StatsRow value={stats} />
      <Text accessibilityRole="header" style={styles.section}>
        {profileCopy.sections.platforms}
      </Text>
      <PlatformToggles value={userPlatforms} onChange={setUserPlatforms} />
      <Text accessibilityRole="header" style={styles.section}>
        {profileCopy.sections.history}
      </Text>
      <HistoryList entries={history} />
      <Text accessibilityRole="header" style={styles.section}>
        {profileCopy.sections.plan}
      </Text>
      <PlanCard />
      <SettingsList />
    </ScrollView>
  )
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.transparent,
  },
  content: {
    gap: theme.layout.profile.gap,
    paddingTop: rt.insets.top,
    paddingHorizontal: theme.spacing.lg,
  },
  section: {
    ...theme.typography.sectionTitle,
    color: theme.colors.texto2,
    paddingTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xs,
  },
}))
