import { useState } from 'react'
import { CreateAccountDialog } from '../auth/CreateAccountDialog'
import { useIsGuest } from '../auth/SessionContext'
import { useI18n } from '../i18n/I18nContext'

/** The account: for a guest account, a button to turn it into a normal account. */
export function AccountSection() {
  const { t } = useI18n()
  const isGuest = useIsGuest()
  // The dialog is shown by rendering it, so whether it is open is plain state here.
  const [creating, setCreating] = useState(false)

  if (!isGuest) return null

  return (
    <section className="w-full max-w-md space-y-3">
      <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">{t.account.title}</h2>
      <p className="font-medium text-print">{t.account.guest}</p>
      <button type="button" onClick={() => setCreating(true)} className="btn btn-primary">
        {t.account.create}
      </button>
      {creating && <CreateAccountDialog onClose={() => setCreating(false)} />}
    </section>
  )
}
