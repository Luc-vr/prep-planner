import { TapeLogo } from '../brand/TapeLogo'
import { useI18n } from '../i18n/I18nContext'
import { SignInForm } from './SignInForm'

interface LoginScreenProps {
  /** Try again to start without an account, after that failed. */
  onRetryGuest: () => void
}

/**
 * The sign-in form on a full screen. Only shown when starting a guest account
 * failed, so you can still sign in to an existing account or try again.
 */
export function LoginScreen({ onRetryGuest }: LoginScreenProps) {
  const { t } = useI18n()
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="board w-full max-w-sm rounded-[3px]">
        <div className="tape h-3 rounded-t-[3px]" />
        <div className="space-y-5 px-6 pt-5 pb-6">
          {/* As in the header: the tape logo stands in for "Prep", the hidden text keeps the full name. */}
          <h1 className="page-title flex items-center gap-1.5">
            <TapeLogo className="h-13 w-auto" />
            <span className="sr-only">Prep </span>
            Planner
          </h1>
          <p role="alert" className="error-text text-sm">
            {t.auth.guestFailed}
          </p>
          <SignInForm />
          <button type="button" onClick={onRetryGuest} className="link-action">
            {t.auth.retryGuest}
          </button>
        </div>
      </div>
    </main>
  )
}
