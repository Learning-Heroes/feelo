import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { PrimaryButton } from '@/components/PrimaryButton'
import { AlternativesCarousel } from '@/features/suggest/AlternativesCarousel'
import { type GradientPoints, HeroCard } from '@/features/suggest/HeroCard'
import type { Suggestion } from '@/features/suggest/rankSuggestions'
import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'
import type { PlatformKey } from '@/lib/mocks/platforms'

// No i18n yet (Decision 001 = decisions/0002): the task's button texts as constants.
const REDO_MOOD = 'Cambiar mood'
const RESTART = 'Empezar de nuevo'
/** Alternatives shown: ranking positions 2–6. */
const MAX_ALTERNATIVES = 5

/** Start and end points (0–1 of the box) of a CSS linear-gradient angle: 0° = to top, clockwise. */
function gradientPoints(angleDeg: number): GradientPoints {
  const radians = (angleDeg * Math.PI) / 180
  const dx = Math.sin(radians) / 2
  const dy = -Math.cos(radians) / 2
  return { start: { x: 0.5 - dx, y: 0.5 - dy }, end: { x: 0.5 + dx, y: 0.5 + dy } }
}

export interface ResultStepProps {
  /** Already ranked, best first: the mock today, the Algoritmo endpoint later. */
  suggestions: readonly Suggestion[]
  mood: Mood
  intent: Intent
  userPlatforms: ReadonlySet<PlatformKey>
  onRedoMood: () => void
  onRestart: () => void
}

interface Pick {
  /** The ranking the pick was made on: a new ranking starts again from its first title. */
  suggestions: readonly Suggestion[]
  id: string
}

// Suggest result: the hero card, up to 5 alternatives (tapping one swaps it with the hero; the
// previous hero goes back to its ranking position) and the two final buttons.
export function ResultStep({ suggestions, mood, intent, userPlatforms, onRedoMood, onRestart }: ResultStepProps) {
  const { theme } = useUnistyles()
  const [pick, setPick] = useState<Pick | null>(null)

  const pickedId = pick !== null && pick.suggestions === suggestions ? pick.id : undefined
  const hero = suggestions.find((s) => s.title.id === pickedId) ?? suggestions[0]
  if (hero === undefined) return null

  const alternatives = suggestions.filter((s) => s !== hero).slice(0, MAX_ALTERNATIVES)
  const gradient = gradientPoints(theme.layout.result.posterGradientAngle)

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <HeroCard
        key={hero.title.id}
        suggestion={hero}
        topMatch={hero === suggestions[0]}
        mood={mood}
        intent={intent}
        userPlatforms={userPlatforms}
        gradient={gradient}
      />
      <AlternativesCarousel
        alternatives={alternatives}
        gradient={gradient}
        onChoose={(s) => setPick({ suggestions, id: s.title.id })}
      />
      <View style={styles.buttons}>
        <Pressable
          testID="result-redo-mood"
          accessibilityRole="button"
          accessibilityLabel={REDO_MOOD}
          onPress={onRedoMood}
          style={styles.ghost}
        >
          <Text style={styles.ghostText}>{REDO_MOOD}</Text>
        </Pressable>
        <View style={styles.primary}>
          <PrimaryButton label={RESTART} onPress={onRestart} />
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create((theme) => ({
  content: {
    gap: theme.layout.result.gap,
    paddingBottom: theme.spacing.sm,
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.layout.result.buttonGap,
  },
  ghost: {
    flex: 1,
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
    padding: theme.layout.result.ghostPadding,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.surfaceBorder,
    backgroundColor: theme.colors.ghostFill,
  },
  ghostText: {
    ...theme.typography.ghostButton,
    color: theme.colors.white,
  },
  primary: {
    flex: 1,
  },
}))
