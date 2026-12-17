import { AuthError } from '@supabase/supabase-js'
import { openAuthSessionAsync } from 'expo-web-browser'
import { z } from 'zod'

import { mapAuthError } from '@/features/auth/mapAuthError'
import { useAuthSubmit } from '@/features/auth/useAuthSubmit'
import { supabase } from '@/lib/supabase'

// Deep link Supabase Auth sends the browser back to; app/auth/callback.tsx is its route.
export const GOOGLE_REDIRECT_URL = 'feelo://auth/callback'

// The callback URL is input from outside the app: only these query params are read.
const callbackSchema = z.object({
  code: z.string().min(1).optional(),
  error_code: z.string().optional(),
  error_description: z.string().optional(),
})

// Hand-rolled on purpose: React Native's URL can't read query params and expo-linking's parse needs
// the Expo manifest. A malformed param (bad % escape) counts as absent.
function readCallback(url: string) {
  const query = url.split('#')[0].split('?')[1] ?? ''
  const params: Record<string, string> = {}
  for (const pair of query.split('&')) {
    const [key, value = ''] = pair.split('=')
    try {
      if (key) params[decodeURIComponent(key)] = decodeURIComponent(value.replace(/\+/g, ' '))
    } catch (error) {
      if (!(error instanceof URIError)) throw error
    }
  }
  const parsed = callbackSchema.safeParse(params)
  return parsed.success ? parsed.data : {}
}

// On success the session changes and the route guard leaves the auth stack: no manual navigation.
export function useGoogleSignIn() {
  return useAuthSubmit(async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: GOOGLE_REDIRECT_URL, skipBrowserRedirect: true },
    })
    if (error) return mapAuthError(error)

    const result = await openAuthSessionAsync(data.url, GOOGLE_REDIRECT_URL)
    // Closing the browser is the user's choice, not an error: the screen stays as it was.
    if (result.type !== 'success') return null

    const { code, error_code: errorCode, error_description: errorDescription } = readCallback(result.url)
    if (!code) {
      return mapAuthError(new AuthError(errorDescription ?? 'OAuth callback without code', undefined, errorCode))
    }

    const exchange = await supabase.auth.exchangeCodeForSession(code)
    return exchange.error ? mapAuthError(exchange.error) : null
  })
}
