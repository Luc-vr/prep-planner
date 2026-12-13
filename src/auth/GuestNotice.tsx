import { useState } from 'react'
import { useMatch } from 'react-router'
import { useI18n } from '../i18n/I18nContext'
import { CreateAccountDialog } from './CreateAccountDialog'
import { useIsGuest } from './SessionContext'

/**
 * A notice above every page for a guest account: its data only lives on this
 * device. Not shown in Settings, where the account section says the same.
 */
export function GuestNotice() {
  const { t } = useI18n()
  const isGuest = useIsGuest()
  const onSettings = useMatch('/settings') !== null
  const [creating, setCreating] = useState(false)

  if (!isGuest || onSettings) return null

  return (
    <section
      aria-label={t.account.guestNoticeLabel}
      className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-dashed border-rule pb-3"
    >
      <p className="flex-1 basis-64 text-sm font-medium text-print">{t.account.guestNotice}</p>
      <button type="button" onClick={() => setCreating(true)} className="btn min-h-9">
        {t.account.create}
      </button>
      {creating && <CreateAccountDialog onClose={() => setCreating(false)} />}
    </section>
  )
}
