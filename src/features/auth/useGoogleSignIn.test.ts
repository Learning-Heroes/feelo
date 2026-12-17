import { AuthApiError, type AuthChangeEvent, type Session } from '@supabase/supabase-js'
import { act, renderHook } from '@testing-library/react-native'
import { openAuthSessionAsync, type WebBrowserAuthSessionResult } from 'expo-web-browser'

import { useAuthStore } from '@/features/auth/useAuthStore'
import { GOOGLE_REDIRECT_URL, useGoogleSignIn } from '@/features/auth/useGoogleSignIn'
import { supabase } from '@/lib/supabase'

jest.mock('expo-web-browser', () => ({ openAuthSessionAsync: jest.fn() }))
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithOAuth: jest.fn(),
      exchangeCodeForSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
}))

type Listener = (event: AuthChangeEvent, session: Session | null) => void

const AUTHORIZE_URL = 'http://127.0.0.1:54321/auth/v1/authorize?provider=google'
const session = { access_token: 'token', user: { id: 'google-user' } } as Session

const signInWithOAuth = jest.mocked(supabase.auth.signInWithOAuth)
const exchangeCodeForSession = jest.mocked(supabase.auth.exchangeCodeForSession)
const openAuthSession = jest.mocked(openAuthSessionAsync)
let emit: Listener

// The mock replaces the module, so its enum is not available: the native result types as plain strings.
const closed = (type: 'cancel' | 'dismiss') => ({ type }) as WebBrowserAuthSessionResult

beforeEach(() => {
  jest.clearAllMocks()
  useAuthStore.setState({ session: null, isRestoring: true })
  // Simulates supabase-js: the store learns about the session through onAuthStateChange.
  jest.mocked(supabase.auth.onAuthStateChange).mockImplementation((listener) => {
    emit = listener as Listener
    return { data: { subscription: { id: '1', callback: listener, unsubscribe: jest.fn() } } }
  })
  useAuthStore.getState().init()
  signInWithOAuth.mockResolvedValue({ data: { provider: 'google', url: AUTHORIZE_URL }, error: null })
  exchangeCodeForSession.mockImplementation(async () => {
    emit('SIGNED_IN', session)
    return { data: { session, user: session.user }, error: null } as never
  })
})

afterEach(() => {
  jest.restoreAllMocks()
})

async function pressGoogle() {
  const { result } = await renderHook(() => useGoogleSignIn())
  await act(() => result.current.submit())
  return result
}

describe('useGoogleSignIn', () => {
  it('pulsar_pide_url_con_redirect', async () => {
    openAuthSession.mockResolvedValue(closed('cancel'))

    await pressGoogle()

    expect(GOOGLE_REDIRECT_URL).toBe('feelo://auth/callback')
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'feelo://auth/callback', skipBrowserRedirect: true },
    })
    expect(openAuthSession).toHaveBeenCalledWith(AUTHORIZE_URL, 'feelo://auth/callback')
  })

  it('retorno_con_codigo_crea_sesion', async () => {
    openAuthSession.mockResolvedValue({ type: 'success', url: 'feelo://auth/callback?code=abc123' })

    const result = await pressGoogle()

    expect(exchangeCodeForSession).toHaveBeenCalledWith('abc123')
    expect(useAuthStore.getState().session).toBe(session)
    expect(result.current).toMatchObject({ isSubmitting: false, error: null })
  })

  it.each(['cancel', 'dismiss'] as const)('cancelar_navegador_no_muestra_error (%s)', async (type) => {
    openAuthSession.mockResolvedValue(closed(type))

    const result = await pressGoogle()

    expect(result.current.error).toBeNull()
    expect(exchangeCodeForSession).not.toHaveBeenCalled()
    expect(useAuthStore.getState().session).toBeNull()
  })

  it('proveedor_deshabilitado_muestra_mensaje', async () => {
    signInWithOAuth.mockResolvedValue({
      data: { provider: 'google', url: null },
      error: new AuthApiError('Unsupported provider: provider is not enabled', 400, 'provider_disabled'),
    })

    const result = await pressGoogle()

    expect(result.current.error).toBe('Este método de acceso no está disponible. Prueba con email y contraseña.')
    expect(openAuthSession).not.toHaveBeenCalled()
  })

  it('retorno_sin_codigo_no_crea_sesion', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    openAuthSession.mockResolvedValue({ type: 'success', url: 'feelo://auth/callback' })

    const result = await pressGoogle()

    expect(exchangeCodeForSession).not.toHaveBeenCalled()
    expect(useAuthStore.getState().session).toBeNull()
    expect(result.current.error).toBe('Algo ha fallado. Inténtalo de nuevo.')
    expect(consoleError).toHaveBeenCalled()
  })

  it('maps an error that comes back in the callback URL', async () => {
    openAuthSession.mockResolvedValue({
      type: 'success',
      url: 'feelo://auth/callback?error=invalid_request&error_code=provider_disabled&error_description=disabled',
    })

    const result = await pressGoogle()

    expect(exchangeCodeForSession).not.toHaveBeenCalled()
    expect(result.current.error).toBe('Este método de acceso no está disponible. Prueba con email y contraseña.')
  })

  it('maps a failed code exchange', async () => {
    openAuthSession.mockResolvedValue({ type: 'success', url: 'feelo://auth/callback?code=expired' })
    exchangeCodeForSession.mockResolvedValue({
      data: { session: null, user: null },
      error: new AuthApiError('Too many requests', 429, 'over_request_rate_limit'),
    } as never)

    const result = await pressGoogle()

    expect(useAuthStore.getState().session).toBeNull()
    expect(result.current.error).toBe('Demasiados intentos. Espera unos minutos y vuelve a intentarlo.')
  })
})
