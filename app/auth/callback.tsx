import { Redirect } from 'expo-router'

// feelo://auth/callback: useGoogleSignIn exchanges the code from the browser result. If the OS also
// opens this deep link, send it to "/" and let the session guard pick the private area or login.
export default function AuthCallbackRoute() {
  return <Redirect href="/" />
}
