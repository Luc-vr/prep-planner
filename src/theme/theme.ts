/** What the user chose in the settings. 'system' follows the device. */
export type ThemePreference = 'light' | 'dark' | 'system'

/** What the app actually shows. */
export type Theme = 'light' | 'dark'

export const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system']

/** The key in localStorage. index.html reads it too, to avoid a flash of the wrong theme. */
export const THEME_STORAGE_KEY = 'prep-planner:theme'

/** A stored value as a preference; anything unknown (or nothing) follows the device. */
export function parseThemePreference(value: string | null): ThemePreference {
  return THEME_PREFERENCES.find((preference) => preference === value) ?? 'system'
}

/** The theme to show for a preference, given whether the device is set to dark. */
export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): Theme {
  if (preference === 'system') return systemPrefersDark ? 'dark' : 'light'
  return preference
}
