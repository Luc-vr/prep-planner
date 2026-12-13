import type { AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

// The sign-in in progress, shared by every caller until it settles.
let pending: Promise<AuthError | null> | null = null

/**
 * Signs in with a new guest account (an anonymous Supabase user) and resolves
 * with the error, or null on success. Calls made while one is in progress get
 * that same one. In development React's StrictMode runs effects twice, and
 * without this the app would create two guest accounts on the first visit.
 */
export function startGuestSession(): Promise<AuthError | null> {
  pending ??= supabase.auth
    .signInAnonymously()
    .then(({ error }) => error)
    .finally(() => {
      pending = null
    })
  return pending
}
