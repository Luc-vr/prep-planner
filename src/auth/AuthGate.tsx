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
  return <SessionContext value={session}>{children}</SessionContext>
}
