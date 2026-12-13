import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'

/**
 * The signed-in session, provided by AuthGate. Components below it read it
 * through context instead of each subscribing to Supabase themselves.
 * The default (null) is only used without AuthGate, for example in a test.
 */
export const SessionContext = createContext<Session | null>(null)

/**
 * Whether the signed-in user has a guest account: an anonymous Supabase user
 * without an email address and password.
 */
export function useIsGuest(): boolean {
  const session = useContext(SessionContext)
  return session?.user.is_anonymous ?? false
}
