import { ActivityIndicator, Pressable, Text } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { messages } from '@/features/auth/messages'

interface GoogleButtonProps {
  isSubmitting: boolean
  onPress: () => void
}

export function GoogleButton({ isSubmitting, onPress }: GoogleButtonProps) {
  const { theme } = useUnistyles()
  const label = messages.google.continue

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
      disabled={isSubmitting}
      onPress={onPress}
      style={styles.button}
    >
      {isSubmitting ? (
        <ActivityIndicator testID="google-button-loading" color={theme.colors.texto1} />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create((theme) => ({
  button: {
    minHeight: theme.layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.chip,
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.texto1,
  },
}))
