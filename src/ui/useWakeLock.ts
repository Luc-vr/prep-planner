import { useEffect } from 'react'

/** Whether this browser can keep the screen on (Screen Wake Lock API). */
export const canKeepScreenOn = typeof navigator !== 'undefined' && 'wakeLock' in navigator

/**
 * Keeps the screen on while `active` is true and the component is mounted.
 * The browser drops the lock when you switch to another app or tab, so it is
 * requested again when the page becomes visible.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !canKeepScreenOn) return

    let lock: WakeLockSentinel | null = null
    // Set by the cleanup: a request that finishes after it must not keep the lock.
    let stopped = false

    async function request() {
      try {
        const newLock = await navigator.wakeLock.request('screen')
        if (stopped) void newLock.release()
        else lock = newLock
      } catch {
        // For example in battery saver mode: the screen then turns off as usual.
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') void request()
    }

    void request()
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Cleanup: runs when `active` turns false and when the component unmounts.
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      void lock?.release()
    }
  }, [active])
}
