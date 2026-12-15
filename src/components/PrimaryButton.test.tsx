import { fireEvent, render, screen } from '@testing-library/react-native'

import { PrimaryButton } from '@/components/PrimaryButton'

describe('PrimaryButton', () => {
  it('primary_button_dispara_on_press', async () => {
    const onPress = jest.fn()
    await render(<PrimaryButton label="Este es mi mood" onPress={onPress} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Este es mi mood' }))

    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
