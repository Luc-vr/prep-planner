import { useState, type SubmitEvent } from 'react'
import { TapeLogo } from '../brand/TapeLogo'
import { useI18n } from '../i18n/I18nContext'
import { supabase } from '../lib/supabase'

export function LoginScreen() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    // On success there is nothing to do here: useSession receives the new
    // session and AuthGate replaces this screen with the app.
    if (error) {
      setError(
        error.code === 'invalid_credentials'
          ? t.auth.invalidCredentials
          : t.auth.signInFailed,
      )
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form onSubmit={handleSubmit} className="board w-full max-w-sm rounded-[3px]">
        <div className="tape h-3 rounded-t-[3px]" />
        <div className="space-y-5 px-6 pt-5 pb-6">
          {/* As in the header: the tape logo stands in for "Prep", the hidden text keeps the full name. */}
          <h1 className="page-title flex items-center gap-1.5">
            <TapeLogo className="h-13 w-auto" />
            <span className="sr-only">Prep </span>
            Planner
          </h1>

          <label className="label-print flex flex-col gap-1">
            {t.auth.email}
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </label>

          <label className="label-print flex flex-col gap-1">
            {t.auth.password}
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </label>

          {error && (
            <p role="alert" className="error-text text-sm">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary w-full">
            {submitting ? t.auth.signingIn : t.auth.signIn}
          </button>
        </div>
      </form>
    </main>
  )
}
