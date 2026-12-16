import { View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { SuggestHeader } from '@/features/suggest/SuggestHeader'
import { SuggestStage } from '@/features/suggest/SuggestStage'
import type { SuggestStepTexts } from '@/features/suggest/SuggestStepScreen'
import { useSuggestFlow } from '@/features/suggest/useSuggestFlow'
import { useAmbient } from '@/hooks/useAmbient'

// No i18n yet (Decision 001 = decisions/0002): fixed UI text lives here as constants.
const TITLE = 'Sugerir'

/** Texts of the 4 steps and the result screen, in step order. */
export const SUGGEST_STEPS: readonly SuggestStepTexts[] = [
  { label: 'Paso 1 · Tu momento', title: '¿Cómo estás ahora mismo?', subtitle: 'Arrastra la burbuja hasta donde sientas que estás.' },
  { label: 'Paso 2 · Tu plan', title: '¿Qué buscas para este rato?', subtitle: 'Elige qué quieres que el contenido haga por ti.' },
  { label: 'Paso 3 · Formato', title: '¿Peli o serie?', subtitle: 'Toca la que te pida el cuerpo hoy.' },
  { label: 'Paso 4 · Tu tiempo', title: '¿De cuánto tiempo dispones?', subtitle: 'Desliza para ajustar tu rato disponible.' },
  { label: 'Listo en 4 toques', title: 'Tu match' },
]

// Header with progress dots over the stage. The tab scene is already padded by the tab bar
// height (app/(app)/(tabs)/_layout.tsx), so no bottom offset here.
export function SuggestScreen() {
  const flow = useSuggestFlow()
  const { resetAmbient } = useAmbient()

  // Starting over also brings the ambient light back to its initial colour.
  function restart() {
    flow.restart()
    resetAmbient()
  }

  return (
    <View style={styles.screen}>
      <SuggestHeader title={TITLE} step={flow.state.step} />
      <SuggestStage flow={{ ...flow, restart }} steps={SUGGEST_STEPS} />
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    gap: theme.spacing.lg,
    backgroundColor: theme.colors.transparent,
  },
}))
