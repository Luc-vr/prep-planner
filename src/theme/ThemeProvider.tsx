import { useEffect, useState, type ReactNode } from 'react'
import { useThemedFavicon } from '../brand/useThemedFavicon'
import { readPreference, writePreference } from '../ui/preferenceStorage'
import { ACCENT_STORAGE_KEY, parseAccent, type Accent } from './accent'
import { parseThemePreference, resolveTheme, THEME_STORAGE_KEY, type ThemePreference } from './theme'
import { ThemeContext } from './ThemeContext'
import { useSystemPrefersDark } from './useSystemPrefersDark'

/**
 * Holds the theme preference and puts the resulting theme on <html> as
 * data-theme="light" or "dark", and the accent colour as data-accent. index.css
 * switches the colour tokens on those attributes, so components need no dark:
 * classes or colour props of their own.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    parseThemePreference(readPreference(THEME_STORAGE_KEY)),
  )
  const [accent, setAccentState] = useState<Accent>(() => parseAccent(readPreference(ACCENT_STORAGE_KEY)))
  const systemPrefersDark = useSystemPrefersDark()
  // Derived during render, not stored: it follows from the two values above.
  const theme = resolveTheme(preference, systemPrefersDark)

  // An effect, because the <html> element is outside what React renders.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
  }, [accent])

  // After the two effects above, so it reads the colours they switched to.
  useThemedFavicon(theme, accent)

  function setPreference(next: ThemePreference) {
    setPreferenceState(next)
    writePreference(THEME_STORAGE_KEY, next)
  }

  function setAccent(next: Accent) {
    setAccentState(next)
    writePreference(ACCENT_STORAGE_KEY, next)
  }

  return <ThemeContext value={{ preference, setPreference, accent, setAccent }}>{children}</ThemeContext>
}
