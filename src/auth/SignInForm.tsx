import { useState, type SubmitEvent } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { supabase } from '../lib/supabase'

/** Email and password, used both on the login screen and in the sign-in dialog. */
export function SignInForm() {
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
    // session and AuthGate shows the app for that user.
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
    <form onSubmit={handleSubmit} className="space-y-5">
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
    </form>
  )
}
