import { createContext, useContext } from 'react'
import type { Accent } from './accent'
import type { ThemePreference } from './theme'

export interface ThemeState {
  /** The choice in the settings. */
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
  /** The colour of everything you can press. */
  accent: Accent
  setAccent: (accent: Accent) => void
}

export const ThemeContext = createContext<ThemeState>({
  preference: 'system',
  setPreference: () => {},
  accent: 'blue',
  setAccent: () => {},
})

/** The theme preference and accent colour, and a way to change them, e.g. for the settings page. */
export function useTheme(): ThemeState {
  return useContext(ThemeContext)
}
