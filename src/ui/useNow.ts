import { useEffect, useState } from 'react'

/**
 * The current time, updated every minute. Rendering stays pure (the same
 * state gives the same output) and the planner still moves on by itself,
 * for example when a meal slot time passes.
 */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    // Cleanup: stop the timer when the component unmounts.
    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
