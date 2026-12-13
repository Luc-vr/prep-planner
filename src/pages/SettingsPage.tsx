import { useI18n } from '../i18n/I18nContext'
import { AccountSection } from '../settings/AccountSection'
import { DisplaySection } from '../settings/DisplaySection'
import { MealSlotsSection } from '../settings/MealSlotsSection'

export function SettingsPage() {
  const { t } = useI18n()

  return (
    <div className="flex max-w-xl flex-col items-start gap-6">
      <h1 className="page-title">{t.settings.title}</h1>
      <AccountSection />
      <MealSlotsSection />
      <DisplaySection />
    </div>
  )
}
