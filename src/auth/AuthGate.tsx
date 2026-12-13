import type { ReactNode } from 'react'
import { LoginScreen } from './LoginScreen'
import { SessionContext } from './SessionContext'
import { useSession } from './useSession'

/** Renders its children only when signed in, otherwise the login screen. */
export function AuthGate({ children }: { children: ReactNode }) {
  const session = useSession()

  // The stored session loads almost instantly. Rendering nothing until then
  // avoids a flash of the login screen for someone who is already signed in.
  if (session === undefined) return null
  if (session === null) return <LoginScreen />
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
