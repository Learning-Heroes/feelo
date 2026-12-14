import { AuthApiError, AuthRetryableFetchError, AuthUnknownError } from '@supabase/supabase-js'

import { mapAuthError } from '@/features/auth/mapAuthError'
import { messages } from '@/features/auth/messages'

describe('mapAuthError', () => {
  let consoleError: jest.SpyInstance

  beforeEach(() => {
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('credenciales_incorrectas', () => {
    expect(mapAuthError(new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'))).toBe(
      'Email o contraseña incorrectos.',
    )
  })

  it('contrasena_debil_segun_servidor', () => {
    expect(mapAuthError(new AuthApiError('Weak password', 422, 'weak_password'))).toBe(
      'La contraseña no cumple los requisitos de seguridad.',
    )
  })

  it.each([
    new AuthApiError('Too many requests', 429, undefined),
    new AuthApiError('Rate limit', 429, 'over_request_rate_limit'),
    new AuthApiError('Email rate limit', 429, 'over_email_send_rate_limit'),
  ])('rate_limit', (error) => {
    expect(mapAuthError(error)).toBe('Demasiados intentos. Espera unos minutos y vuelve a intentarlo.')
  })

  it('sin_conexion', () => {
    expect(mapAuthError(new AuthRetryableFetchError('Network request failed', 0))).toBe(
      'No hay conexión. Revisa tu red e inténtalo de nuevo.',
    )
    expect(mapAuthError(new TypeError('Network request failed'))).toBe('No hay conexión. Revisa tu red e inténtalo de nuevo.')
  })

  it('error_desconocido', () => {
    const error = new AuthUnknownError('boom', null)

    expect(mapAuthError(error)).toBe('Algo ha fallado. Inténtalo de nuevo.')
    expect(consoleError).toHaveBeenCalledWith(error)
  })

  it('a 5xx is not reported as offline', () => {
    expect(mapAuthError(new AuthRetryableFetchError('Bad gateway', 502))).toBe('Algo ha fallado. Inténtalo de nuevo.')
  })

  it('email_exists_devuelve_cuenta_existente', () => {
    expect(mapAuthError(new AuthApiError('User already registered', 422, 'email_exists'))).toBe(
      messages.errors.accountExists,
    )
  })

  it('identity_already_exists_devuelve_cuenta_existente', () => {
    expect(mapAuthError(new AuthApiError('Identity already exists', 422, 'identity_already_exists'))).toBe(
      messages.errors.accountExists,
    )
  })

  it('provider_disabled_devuelve_no_disponible', () => {
    expect(mapAuthError(new AuthApiError('Provider disabled', 400, 'provider_disabled'))).toBe(
      messages.errors.providerUnavailable,
    )
  })

  it('oauth_provider_not_supported_devuelve_no_disponible', () => {
    expect(mapAuthError(new AuthApiError('Provider not supported', 400, 'oauth_provider_not_supported'))).toBe(
      messages.errors.providerUnavailable,
    )
  })

  it('invalid_credentials_no_cambia', () => {
    expect(mapAuthError(new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'))).toBe(
      messages.errors.invalidCredentials,
    )
  })

  it('rate_limit_no_cambia', () => {
    expect(mapAuthError(new AuthApiError('Too many requests', 429, undefined))).toBe(messages.errors.rateLimited)
  })

  it('codigo_desconocido_sigue_en_unknown', () => {
    const error = new AuthApiError('Something new', 400, 'some_future_code')

    expect(mapAuthError(error)).toBe(messages.errors.unknown)
    expect(consoleError).toHaveBeenCalledWith(error)
  })

  it('error_no_auth_no_se_confunde', () => {
    const result = mapAuthError(new Error('email_exists'))

    expect(result).toBe(messages.errors.unknown)
    expect(result).not.toBe(messages.errors.accountExists)
  })
})
