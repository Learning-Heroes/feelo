import { Pressable, Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { platforms, type PlatformKey } from '@/lib/mocks/platforms'

export interface PlatformTogglesProps {
  /** Active platforms. */
  value: readonly PlatformKey[]
  /** Called with the new active set, in platforms.ts order. */
  onChange: (next: PlatformKey[]) => void
}

const KEYS = Object.keys(platforms) as PlatformKey[]

// The 5 mock platforms as switches. Controlled: the parent owns the active set.
export function PlatformToggles({ value, onChange }: PlatformTogglesProps) {
  const toggle = (key: PlatformKey) => {
    const on = value.includes(key)
    onChange(KEYS.filter((k) => (k === key ? !on : value.includes(k))))
  }

  return (
    <GlassSurface variant="panel" style={styles.grid}>
      {KEYS.map((key) => {
        const platform = platforms[key]
        const on = value.includes(key)
        return (
          <Pressable
            key={key}
            accessibilityRole="switch"
            accessibilityLabel={platform.name}
            accessibilityState={{ checked: on }}
            onPress={() => toggle(key)}
            style={[styles.toggle, on ? styles.on : styles.off]}
          >
            <View style={[styles.initial, { backgroundColor: platform.c }]}>
              <Text style={styles.initialText}>{platform.ch}</Text>
            </View>
            <Text style={styles.name}>{platform.name}</Text>
          </Pressable>
        )
      })}
    </GlassSurface>
  )
}

const styles = StyleSheet.create((theme) => ({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.layout.profile.platformGrid.gap,
    padding: theme.layout.profile.platformGrid.padding,
    borderRadius: theme.radius.card,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.profile.platformToggle.gap,
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
    paddingVertical: theme.layout.profile.platformToggle.paddingVertical,
    paddingLeft: theme.layout.profile.platformToggle.paddingLeft,
    paddingRight: theme.layout.profile.platformToggle.paddingRight,
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
  },
  on: {
    backgroundColor: theme.colors.violetaDim,
    borderColor: theme.colors.platformOnBorder,
  },
  off: {
    opacity: theme.layout.profile.platformToggle.offOpacity,
    backgroundColor: theme.colors.chip,
    borderColor: theme.colors.surfaceBorder,
  },
  initial: {
    width: theme.layout.profile.platformInitial,
    height: theme.layout.profile.platformInitial,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: {
    ...theme.typography.platformInitial,
    color: theme.colors.white,
  },
  name: {
    ...theme.typography.platformName,
    color: theme.colors.texto1,
  },
}))
