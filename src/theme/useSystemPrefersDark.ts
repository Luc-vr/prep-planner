import { useSyncExternalStore } from 'react'

const query = '(prefers-color-scheme: dark)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getSnapshot() {
  return window.matchMedia(query).matches
}

/**
 * Whether the device is set to dark mode, kept up to date when it changes
 * (e.g. automatically in the evening). useSyncExternalStore is React's hook
 * for reading a value that lives outside React, such as a browser setting:
 * React subscribes, and rerenders when the snapshot changes.
 */
export function useSystemPrefersDark(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot)
}
