// Device preferences (language, theme) in localStorage. Reading and writing
// can throw, e.g. in a private window with storage blocked; then the app
// simply uses the default and forgets the choice on reload.

export function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writePreference(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Not saved; the choice still applies until the page is reloaded.
  }
}
