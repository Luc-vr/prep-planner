import { QueryClient } from '@tanstack/react-query'

/**
 * The single TanStack Query cache for the app. The defaults are fine for now:
 * data counts as stale right away and is refetched in the background when a
 * component mounts again or the window regains focus.
 */
export const queryClient = new QueryClient()
