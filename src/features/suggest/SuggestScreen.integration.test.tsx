import { render, screen, within } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'

import { SuggestScreen } from '@/features/suggest/SuggestScreen'
import { colors, layout } from '@/theme/tokens'

const DOT_ON = { width: layout.dotActiveWidth, backgroundColor: colors.lavanda }
const DOT_OFF = { width: layout.dot, backgroundColor: colors.dotOff }

describe('SuggestScreen (header + stage + flow)', () => {
  it('arranca_en_el_paso_0', async () => {
    await render(<SuggestScreen />)

    const first = screen.getByTestId('suggest-step-0')
    expect(first.props.pointerEvents).not.toBe('none')
    expect(StyleSheet.flatten(first.props.style).opacity).toBe(1)
    expect(within(first).getByText('Paso 1 · Tu momento')).toBeOnTheScreen()
    expect(within(first).getByText('¿Cómo estás ahora mismo?')).toBeOnTheScreen()

    expect(screen.getByTestId('suggest-dot-0')).toHaveStyle(DOT_ON)
    for (const k of [1, 2, 3]) {
      expect(screen.getByTestId(`suggest-dot-${k}`)).toHaveStyle(DOT_OFF)
    }
  })
})
