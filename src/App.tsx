import { AuthGate } from './auth/AuthGate'
import { supabase } from './lib/supabase'

function App() {
  return (
    <AuthGate>
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold">Prep Planner</h1>
        {/* Temporary: moves to the settings page in step 2. */}
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="text-sm text-gray-600 underline"
        >
          Uitloggen
        </button>
      </main>
    </AuthGate>
  )
}

export default App
