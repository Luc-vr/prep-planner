import { useEffect, useState, type ReactNode } from 'react'
import { I18nProvider as AriaI18nProvider } from 'react-aria-components'
import { readPreference, writePreference } from '../ui/preferenceStorage'
import { I18nContext, translations } from './I18nContext'
import { LANGUAGE_STORAGE_KEY, LOCALES, parseLanguage, type Language } from './language'

/**
 * Holds the chosen language in state and passes the matching texts down via
 * context. The choice is saved per device in localStorage.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  // A function as initial value: localStorage is only read on the first render.
  const [language, setLanguageState] = useState<Language>(() =>
    parseLanguage(readPreference(LANGUAGE_STORAGE_KEY)),
  )

  // Keep <html lang> in step, so screen readers pronounce the texts correctly.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  function setLanguage(next: Language) {
    setLanguageState(next)
    writePreference(LANGUAGE_STORAGE_KEY, next)
  }

  // React 19: a context object can be rendered directly as its provider.
  // React Aria's own provider gives its components (the date field) the same
  // language: month and day names, and the order of day, month and year.
  return (
    <I18nContext value={{ language, setLanguage, ...translations[language] }}>
      <AriaI18nProvider locale={LOCALES[language]}>{children}</AriaI18nProvider>
    </I18nContext>
  )
}
