/** The languages of the UI. The code itself is always in English. */
export const LANGUAGES = ['nl', 'en'] as const

export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'nl'

/** The key in localStorage. index.html reads it too, to set <html lang> before the first paint. */
export const LANGUAGE_STORAGE_KEY = 'prep-planner:language'

/** The Intl locale per language. en-GB writes "Mon 14 Dec", with the day before the month. */
export const LOCALES: Record<Language, string> = {
  nl: 'nl-NL',
  en: 'en-GB',
}

/** Each language by its own name, so you can always find yours whatever language is on. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  nl: 'Nederlands',
  en: 'English',
}

/** A stored value as a language; anything unknown (or nothing) gives the default. */
export function parseLanguage(value: string | null): Language {
  return LANGUAGES.find((language) => language === value) ?? DEFAULT_LANGUAGE
}
