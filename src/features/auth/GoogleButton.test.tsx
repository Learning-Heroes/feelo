import { fireEvent, render, screen } from '@testing-library/react-native'

import { GoogleButton } from '@/features/auth/GoogleButton'

describe('GoogleButton', () => {
  it('boton_google_en_login_y_registro', async () => {
    const onPress = jest.fn()
    await render(<GoogleButton isSubmitting={false} onPress={onPress} />)

    expect(screen.getByText('Continuar con Google')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar con Google' }))

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('is disabled while the Google sign-in is in flight', async () => {
    await render(<GoogleButton isSubmitting onPress={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Continuar con Google' })).toBeDisabled()
    expect(screen.getByTestId('google-button-loading')).toBeTruthy()
  })
})
