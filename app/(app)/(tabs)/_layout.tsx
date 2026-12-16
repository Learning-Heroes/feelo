import { Tabs } from 'expo-router/js-tabs'
import { View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { AmbientLight } from '@/components/AmbientLight'
import { DiscoverIcon } from '@/components/DiscoverIcon'
import { GlassTabBar } from '@/components/GlassTabBar'
import { ProfileIcon } from '@/components/ProfileIcon'
import { SuggestIcon } from '@/components/SuggestIcon'
import { useGlassTabBarHeight } from '@/components/useGlassTabBarHeight'
import { AmbientProvider } from '@/hooks/useAmbient'

// No i18n yet (Decision 001): tab labels live here as constants.
const TAB_TITLES = { discover: 'Descubre', suggest: 'Sugerir', profile: 'Perfil' } as const

export default function TabsLayout() {
  const { total } = useGlassTabBarHeight()

  // One ambient light for the 3 tabs, drawn first so it sits behind the scenes and the tab bar.
  return (
    <AmbientProvider>
      {(colors) => (
        <View style={styles.root}>
          <AmbientLight colors={colors} />
          <Tabs
            tabBar={(props) => <GlassTabBar {...props} />}
            screenOptions={{ headerShown: false, sceneStyle: [styles.scene, { paddingBottom: total }] }}
          >
            <Tabs.Screen
              name="index"
              options={{ title: TAB_TITLES.discover, tabBarIcon: ({ color }) => <DiscoverIcon color={color} /> }}
            />
            <Tabs.Screen
              name="sugerir"
              options={{ title: TAB_TITLES.suggest, tabBarIcon: ({ color }) => <SuggestIcon color={color} /> }}
            />
            <Tabs.Screen
              name="perfil"
              options={{ title: TAB_TITLES.profile, tabBarIcon: ({ color }) => <ProfileIcon color={color} /> }}
            />
          </Tabs>
        </View>
      )}
    </AmbientProvider>
  )
}

const styles = StyleSheet.create((theme) => ({
  root: { flex: 1 },
  scene: { backgroundColor: theme.colors.transparent },
}))
