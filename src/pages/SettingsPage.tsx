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
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-bold">Instellingen</h1>
      <MealSlotsSection />
      <button type="button" onClick={signOut} className="text-sm text-gray-600 underline">
        Uitloggen
      </button>
    </div>
  )
}
