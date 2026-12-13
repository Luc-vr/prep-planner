import { supabase } from '../lib/supabase'

export function SettingsPage() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-bold">Instellingen</h1>
      <button
        type="button"
        onClick={() => supabase.auth.signOut()}
        className="text-sm text-gray-600 underline"
      >
        Uitloggen
      </button>
    </div>
  )
}
