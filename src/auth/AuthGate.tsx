import { useEffect, useState, type ReactNode } from 'react'
import { startGuestSession } from './guestSession'
import { LoginScreen } from './LoginScreen'
import { SessionContext } from './SessionContext'
import { useSession } from './useSession'

/**
 * Renders its children for the signed-in user. Without a session (the first
 * visit, or after signing out) it starts a new guest account. Only if that
 * fails does it show the login screen, so you can still sign in.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const session = useSession()
  const [guestFailed, setGuestFailed] = useState(false)

  // An effect, because starting a session is a side effect that follows from
  // what is rendered (no session), not from a click. guestFailed is in the
  // dependencies so that retrying (setting it back to false) runs it again.
  useEffect(() => {
    if (session !== null || guestFailed) return
    // Ignore the result once this effect is cleaned up, e.g. by StrictMode.
    // startGuestSession makes sure both runs share one sign-in.
    let ignore = false
    startGuestSession().then((error) => {
      if (error && !ignore) setGuestFailed(true)
    })
    return () => {
      ignore = true
    }
  }, [session, guestFailed])

  // Render nothing while the stored session loads or the guest account is
  // being created: both take a moment, and a login screen would only flash.
  if (session === undefined) return null
  if (session === null) {
    return guestFailed ? <LoginScreen onRetryGuest={() => setGuestFailed(false)} /> : null
  }
  return (
    // A different key makes React mount the app from scratch, so when another
    // user signs in no state of the previous one (open dialogs, form input)
    // stays behind. Adding an email address keeps the same id, so the app
    // stays as it is.
    <SessionContext key={session.user.id} value={session}>
      {children}
    </SessionContext>
  )
}
