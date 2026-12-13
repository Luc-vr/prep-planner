import { Modal } from '../components/Modal'
import { useI18n } from '../i18n/I18nContext'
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

  return (
    <Modal title={t.auth.signIn} onClose={onClose}>
      <SignInForm />
    </Modal>
  )
}
