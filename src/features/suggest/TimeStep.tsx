import { useState } from 'react'
import { Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { PrimaryButton } from '@/components/PrimaryButton'
import { TimeSlider } from '@/components/TimeSlider'
import { formatTime } from '@/features/suggest/formatTime'
import type { TimeLimit } from '@/features/suggest/useSuggestFlow'
import { timeRange } from '@/theme/tokens'

// No i18n yet (Decision 001 = decisions/0002): the task's step 4 texts as constants.
const CONFIRM_LABEL = 'Buscar mi match'
const SLIDER_LABEL = 'Tiempo disponible'
const SCALE = { min: '15 min', max: '3 h+' } as const

/** Slider position of a saved time: 'unlimited' is the maximum; nothing saved yet, the initial. */
function positionOf(time: TimeLimit | null) {
  if (time === null) return timeRange.initial
  return time === 'unlimited' ? timeRange.max : time
}

/** Saved value of a slider position: the maximum means 3 h or more. */
function limitOf(value: number): TimeLimit {
  return value >= timeRange.max ? 'unlimited' : value
}

export interface TimeStepProps {
  /** Last confirmed time in the flow (null after a restart): where the slider starts. */
  time: TimeLimit | null
  onConfirm: (time: TimeLimit) => void
  /** True while this is the current step: the slider goes back to the flow's time on entry. */
  active?: boolean
}

// Suggest step 4: a glass box with the time in big text, the slider and its scale, then
// "Buscar mi match". The value only reaches the flow when the button is pressed.
export function TimeStep({ time, onConfirm, active = true }: TimeStepProps) {
  const [value, setValue] = useState(() => positionOf(time))

  // The step stays mounted while hidden: on entry it shows the last confirmed time (or the
  // initial one after a restart). Adjusted while rendering, when active or time change.
  const [seen, setSeen] = useState({ active, time })
  if (seen.active !== active || seen.time !== time) {
    setSeen({ active, time })
    if (active) setValue(positionOf(time))
  }

  return (
    <View style={styles.root}>
      <GlassSurface variant="panel" style={styles.box}>
        <Text testID="time-value" style={styles.value}>
          {formatTime(value)}
        </Text>
        <TimeSlider
          min={timeRange.min}
          max={timeRange.max}
          step={timeRange.step}
          value={value}
          onChange={setValue}
          accessibilityLabel={SLIDER_LABEL}
          formatValue={formatTime}
        />
        <View style={styles.scale} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.scaleText}>{SCALE.min}</Text>
          <Text style={styles.scaleText}>{SCALE.max}</Text>
        </View>
      </GlassSurface>
      <View style={styles.confirm}>
        <PrimaryButton label={CONFIRM_LABEL} onPress={() => onConfirm(limitOf(value))} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  root: {
    flex: 1,
  },
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.layout.timeBox.gap,
    paddingVertical: theme.layout.timeBox.paddingVertical,
    paddingHorizontal: theme.layout.timeBox.paddingHorizontal,
    borderRadius: theme.radius.card,
  },
  value: {
    ...theme.typography.timeValue,
    color: theme.colors.lavanda,
    textShadowColor: theme.colors.timeValueGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: theme.layout.timeBox.valueGlowBlur,
  },
  scale: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scaleText: {
    ...theme.typography.timeScale,
    color: theme.colors.texto3,
  },
  confirm: {
    marginTop: theme.layout.timeBox.buttonGap,
  },
}))
