import { useQueryClient } from '@tanstack/react-query'
import { useI18n } from '../i18n/I18nContext'
import { supabase } from '../lib/supabase'
import { AccountSection } from '../settings/AccountSection'
import { DisplaySection } from '../settings/DisplaySection'
import { MealSlotsSection } from '../settings/MealSlotsSection'

export function SettingsPage() {
  const queryClient = useQueryClient()
  const { t } = useI18n()

  async function signOut() {
    await supabase.auth.signOut()
    // Drop all cached data so nothing of this account stays in memory.
    queryClient.clear()
  }

  return (
    <div className="flex max-w-xl flex-col items-start gap-6">
      <h1 className="page-title">{t.settings.title}</h1>
      <AccountSection />
      <MealSlotsSection />
      <DisplaySection />
      <button type="button" onClick={signOut} className="link-action">
        {t.settings.signOut}
      </button>
    </div>
  )
}
