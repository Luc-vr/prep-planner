import { beforeEach, describe, expect, it, vi } from 'vitest'
import { startGuestSession } from './guestSession'

// Replace the real client, so the test needs no env variables or network.
// vi.mock is moved to the top of the file, so its mock function must be too.
const { signInAnonymously } = vi.hoisted(() => ({ signInAnonymously: vi.fn() }))
vi.mock('../lib/supabase', () => ({ supabase: { auth: { signInAnonymously } } }))

describe('startGuestSession', () => {
  beforeEach(() => {
    signInAnonymously.mockReset()
  })

  it('signs in once when called again while in progress', async () => {
    signInAnonymously.mockResolvedValue({ error: null })

    const [first, second] = await Promise.all([startGuestSession(), startGuestSession()])

    expect(signInAnonymously).toHaveBeenCalledTimes(1)
    expect(first).toBeNull()
    expect(second).toBeNull()
  })

  it('signs in again once the previous call has settled', async () => {
    signInAnonymously.mockResolvedValue({ error: null })

    await startGuestSession()
    await startGuestSession()

    expect(signInAnonymously).toHaveBeenCalledTimes(2)
  })

  it('resolves with the error when signing in fails', async () => {
    const error = new Error('rate limited')
    signInAnonymously.mockResolvedValue({ error })

    await expect(startGuestSession()).resolves.toBe(error)
  })
})
