import { Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { profileCopy } from '@/features/profile/profileCopy'

// Mock plan card: no RevenueCat or real plan data yet.
export function PlanCard() {
  const { plan } = profileCopy

  return (
    <GlassSurface variant="panel" style={styles.card}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{plan.name}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{plan.badge}</Text>
        </View>
      </View>
      <Text style={styles.text}>{plan.price}</Text>
      <Text style={styles.text}>{plan.features}</Text>
    </GlassSurface>
  )
}

const styles = StyleSheet.create((theme) => ({
  card: {
    padding: theme.layout.profile.cardPadding,
    borderRadius: theme.radius.card,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.layout.profile.planTitleGap,
  },
  title: {
    ...theme.typography.planTitle,
    color: theme.colors.texto1,
  },
  badge: {
    paddingVertical: theme.layout.profile.badgePadding.vertical,
    paddingHorizontal: theme.layout.profile.badgePadding.horizontal,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.lavanda,
  },
  badgeText: {
    ...theme.typography.planBadge,
    color: theme.colors.noche,
  },
  text: {
    ...theme.typography.planText,
    color: theme.colors.texto2,
  },
}))
