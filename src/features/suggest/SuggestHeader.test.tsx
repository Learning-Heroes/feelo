import { render, screen } from '@testing-library/react-native'

import { SuggestHeader } from '@/features/suggest/SuggestHeader'
import { colors, layout } from '@/theme/tokens'

const DOT_ON = { width: layout.dotActiveWidth, backgroundColor: colors.lavanda }

describe('SuggestHeader', () => {
  it('dots_en_el_resultado', async () => {
    await render(<SuggestHeader title="Sugerir" step={4} />)

    expect(screen.getByRole('header', { name: 'Sugerir' })).toBeOnTheScreen()
    for (const k of [0, 1, 2, 3]) {
      expect(screen.getByTestId(`suggest-dot-${k}`)).toHaveStyle(DOT_ON)
    }
    expect(screen.queryByTestId('suggest-dot-4')).toBeNull()
  })
})
