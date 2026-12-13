import { Link } from 'react-router'
import { StickyNote } from '../components/StickyNote'
import { useI18n } from '../i18n/I18nContext'

/** A sticky note on an empty board: everything starts with a recipe. */
export function StartNote() {
  const { t } = useI18n()
  return (
    <StickyNote label={t.startNote.label}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="font-marker text-[1.35rem] leading-tight">{t.startNote.text}</p>
        <Link to="/recipes/new" className="btn btn-primary ml-auto min-h-9">
          {t.startNote.action}
        </Link>
      </div>
    </StickyNote>
  )
}
