import { View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { FormatStep } from '@/features/suggest/FormatStep'
import { IntentStep } from '@/features/suggest/IntentStep'
import { MoodGrid } from '@/features/suggest/MoodGrid'
import { type StepPlacement, type SuggestStepTexts, SuggestStepScreen } from '@/features/suggest/SuggestStepScreen'
import { TimeStep } from '@/features/suggest/TimeStep'
import type { SuggestFlow } from '@/features/suggest/useSuggestFlow'

export interface SuggestStageProps {
  /** Flow state and actions; the step bodies will receive them when their tasks add them. */
  flow: SuggestFlow
  /** Texts of the 5 screens: 4 steps and the result. */
  steps: readonly SuggestStepTexts[]
}

function placementOf(index: number, step: number): StepPlacement {
  if (index === step) return 'active'
  return index < step ? 'previous' : 'next'
}

/** Body of each step; the result is filled by its own task. */
function stepBody(index: number, flow: SuggestFlow) {
  const active = index === flow.state.step
  if (index === 0) return <MoodGrid mood={flow.state.mood} onConfirm={flow.confirmMood} />
  if (index === 1) return <IntentStep mood={flow.state.mood} onChoose={flow.chooseIntent} active={active} />
  if (index === 2) return <FormatStep onChoose={flow.chooseFormat} active={active} />
  if (index === 3) return <TimeStep time={flow.state.time} onConfirm={flow.confirmTime} active={active} />
  return null
}

// The 5 screens stacked on top of each other; only the current step is active.
export function SuggestStage({ flow, steps }: SuggestStageProps) {
  return (
    <View style={styles.stage}>
      {steps.map((texts, index) => (
        <SuggestStepScreen key={texts.label} index={index} texts={texts} placement={placementOf(index, flow.state.step)}>
          {stepBody(index, flow)}
        </SuggestStepScreen>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    overflow: 'hidden',
  },
})
