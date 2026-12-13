import { createContext, useContext } from 'react'
import { en } from './en'
import { createFormat, type Format } from './format'
import type { Language } from './language'
import { nl, type Messages } from './nl'

/** The texts and formatting per language, built once when the app loads. */
export const translations: Record<Language, { t: Messages; format: Format }> = {
  nl: { t: nl, format: createFormat('nl', nl) },
  en: { t: en, format: createFormat('en', en) },
}

export interface I18n {
  language: Language
  setLanguage: (language: Language) => void
  /** The UI texts in the chosen language, e.g. t.recipes.title. */
  t: Messages
  /** Dates and amounts in the chosen language, e.g. format.day('2026-12-14'). */
  format: Format
}

/**
 * Context passes a value to every component below the provider, without
 * handing it down as a prop through each level. The default value is only
 * used without a provider, for example in a test.
 */
export const I18nContext = createContext<I18n>({
  language: 'nl',
  setLanguage: () => {},
  ...translations.nl,
})

/** The texts, formatting and language choice. Rerenders the component when the language changes. */
export function useI18n(): I18n {
  return useContext(I18nContext)
}
