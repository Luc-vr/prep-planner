import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { MealSlotsSection } from '../settings/MealSlotsSection'

export function SettingsPage() {
  const queryClient = useQueryClient()

  async function signOut() {
    await supabase.auth.signOut()
    // Drop all cached data so nothing of this account stays in memory.
    queryClient.clear()
  }

  return (
    <div className="flex max-w-xl flex-col items-start gap-6">
      <h1 className="page-title">Instellingen</h1>
      <MealSlotsSection />
      <button type="button" onClick={signOut} className="link-action">
        Uitloggen
      </button>
    </div>
  )
}
