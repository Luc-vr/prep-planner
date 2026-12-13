import { SegmentedControl } from '../components/SegmentedControl'
import { useI18n } from '../i18n/I18nContext'
import { LANGUAGE_NAMES, LANGUAGES } from '../i18n/language'
import { ACCENTS } from '../theme/accent'
import { THEME_PREFERENCES } from '../theme/theme'
import { useTheme } from '../theme/ThemeContext'

/** Theme, accent colour and language. Both apply at once and are remembered on this device. */
export function DisplaySection() {
  const { t, language, setLanguage } = useI18n()
  const { preference, setPreference, accent, setAccent } = useTheme()

  return (
    <section className="w-full max-w-md space-y-4">
      <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">{t.settings.display}</h2>
      <SegmentedControl
        legend={t.settings.theme}
        options={THEME_PREFERENCES.map((value) => ({ value, label: t.settings.themes[value] }))}
        value={preference}
        onChange={setPreference}
      />
      <SegmentedControl
        legend={t.settings.accent}
        options={ACCENTS.map((value) => ({ value, label: t.settings.accents[value], accent: value }))}
        value={accent}
        onChange={setAccent}
      />
      <SegmentedControl
        legend={t.settings.language}
        options={LANGUAGES.map((value) => ({ value, label: LANGUAGE_NAMES[value] }))}
        value={language}
        onChange={setLanguage}
      />
    </section>
  )
}
