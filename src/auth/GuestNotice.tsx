import { useContext, useState } from 'react'
import { useMatch } from 'react-router'
import { Icon } from '../components/Icon'
import { useI18n } from '../i18n/I18nContext'
import { readPreference, writePreference } from '../ui/preferenceStorage'
import { CreateAccountDialog } from './CreateAccountDialog'
import { SessionContext, useIsGuest } from './SessionContext'

/**
 * The key in localStorage: the id of the guest user who closed the notice.
 * Kept per user, so a new guest account on this device sees the notice again.
 */
export const GUEST_NOTICE_DISMISSED_KEY = 'prep-planner:guest-notice-dismissed'

/**
 * A notice above every page for a guest account: its data only lives on this
 * device. Not shown in Settings, where the account section says the same.
 * The guest can close it; that is remembered on this device.
 */
export function GuestNotice() {
  const { t } = useI18n()
  const isGuest = useIsGuest()
  const userId = useContext(SessionContext)?.user.id ?? null
  const onSettings = useMatch('/settings') !== null
  const [creating, setCreating] = useState(false)
  const [dismissedBy, setDismissedBy] = useState(() => readPreference(GUEST_NOTICE_DISMISSED_KEY))

  if (!isGuest || onSettings || (userId !== null && dismissedBy === userId)) return null

  function dismiss() {
    if (userId === null) return
    writePreference(GUEST_NOTICE_DISMISSED_KEY, userId)
    setDismissedBy(userId)
  }

  return (
    <section
      aria-label={t.account.guestNoticeLabel}
      className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-dashed border-rule pb-3"
    >
      <p className="flex-1 basis-64 text-sm font-medium text-print">{t.account.guestNotice}</p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setCreating(true)} className="btn min-h-9">
          {t.account.create}
        </button>
        <button
          type="button"
          aria-label={t.account.dismissGuestNotice}
          title={t.account.dismissGuestNotice}
          onClick={dismiss}
          className="btn btn-icon shrink-0 border-transparent bg-transparent text-print"
        >
          <Icon name="close" size={20} />
        </button>
      </div>
      {creating && <CreateAccountDialog onClose={() => setCreating(false)} />}
    </section>
  )
}
