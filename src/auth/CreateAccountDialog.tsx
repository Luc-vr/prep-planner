import { useState, type SubmitEvent } from 'react'
import { Modal } from '../components/Modal'
import { useI18n } from '../i18n/I18nContext'
import { supabase } from '../lib/supabase'

/** Supabase's default minimum password length. */
const MIN_PASSWORD_LENGTH = 6

interface CreateAccountDialogProps {
  onClose: () => void
}

/**
 * Turns the guest account into a normal account by adding an email address
 * and password. It stays the same user, so all data stays as it is.
 */
export function CreateAccountDialog({ onClose }: CreateAccountDialogProps) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password !== repeatPassword) {
      setError(t.account.passwordsDiffer)
      return
    }
    setSubmitting(true)
    setError(null)

    // Confirm email is off in Supabase, so the email address applies at once.
    const { error } = await supabase.auth.updateUser({ email, password })
    if (error) {
      setError(
        error.code === 'email_exists'
          ? t.account.emailTaken
          : error.code === 'weak_password'
            ? t.account.weakPassword(MIN_PASSWORD_LENGTH)
            : t.account.createFailed,
      )
      setSubmitting(false)
      return
    }

    // The access token still says is_anonymous until it is refreshed, and the
    // photo storage policy reads it from there. If this refresh fails, the
    // regular one within the hour fixes it, so its error is not shown.
    await supabase.auth.refreshSession()
    onClose()
  }

  return (
    <Modal title={t.account.createTitle} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="font-medium text-print">{t.account.createIntro}</p>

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
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
          />
        </label>

        <label className="label-print flex flex-col gap-1">
          {t.account.repeatPassword}
          <input
            type="password"
            autoComplete="new-password"
            required
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            className="field"
          />
        </label>

        <p className="text-sm font-medium text-print">{t.account.noReset}</p>

        {error && (
          <p role="alert" className="error-text text-sm">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="btn btn-primary w-full">
          {submitting ? t.account.creating : t.account.create}
        </button>
      </form>
    </Modal>
  )
}
