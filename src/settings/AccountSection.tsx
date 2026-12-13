import { useContext, useState } from 'react'
import { CreateAccountDialog } from '../auth/CreateAccountDialog'
import { SessionContext, useIsGuest } from '../auth/SessionContext'
import { SignInDialog } from '../auth/SignInDialog'
import { useI18n } from '../i18n/I18nContext'
import { supabase } from '../lib/supabase'

/**
 * The account. A guest account can become a normal account or sign in to an
 * existing one; it cannot sign out, because its data would be lost. A normal
 * account shows its email address and can sign out.
 */
export function AccountSection() {
  const { t } = useI18n()
  const session = useContext(SessionContext)
  const isGuest = useIsGuest()
  // Which dialog is open. One state value instead of two booleans, so two
  // dialogs can never be open at the same time.
  const [dialog, setDialog] = useState<'create' | 'signIn' | null>(null)

  return (
    <section className="w-full max-w-md space-y-3">
      <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">{t.account.title}</h2>
      {isGuest ? (
        <>
          <p className="font-medium text-print">{t.account.guest}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setDialog('create')} className="btn btn-primary">
              {t.account.create}
            </button>
            <button type="button" onClick={() => setDialog('signIn')} className="btn">
              {t.auth.signIn}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="font-medium text-print">{t.account.signedInAs(session?.user.email ?? '')}</p>
          {/* useSession sees the user change and empties the cache. */}
          <button type="button" onClick={() => supabase.auth.signOut()} className="link-action">
            {t.account.signOut}
          </button>
        </>
      )}
      {dialog === 'create' && <CreateAccountDialog onClose={() => setDialog(null)} />}
      {dialog === 'signIn' && <SignInDialog onClose={() => setDialog(null)} />}
    </section>
  )
}
