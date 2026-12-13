import { Modal } from '../components/Modal'
import { useI18n } from '../i18n/I18nContext'
import { useIsGuest } from './SessionContext'
import { SignInForm } from './SignInForm'

interface SignInDialogProps {
  onClose: () => void
}

/**
 * Sign in to an existing account from Settings. On success the user changes,
 * AuthGate mounts the app again for that user, and this dialog is gone.
 */
export function SignInDialog({ onClose }: SignInDialogProps) {
  const { t } = useI18n()
  const isGuest = useIsGuest()

  return (
    <Modal title={t.auth.signIn} onClose={onClose}>
      <div className="space-y-5">
        {/* The guest data is not merged into the other account (see the spec), so warn first. */}
        {isGuest && (
          <p role="note" className="border-l-4 border-alert pl-3 font-medium">
            {t.account.signInLosesGuestData}
          </p>
        )}
        <SignInForm />
      </div>
    </Modal>
  )
}
