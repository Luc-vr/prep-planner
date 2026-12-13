import { StickyNote } from '../components/StickyNote'
import type { Batch } from '../domain/batches'
import { useI18n } from '../i18n/I18nContext'

interface ConfirmNoteProps {
  /** Batches whose cooking day has passed without being confirmed. */
  batches: Batch[]
  onConfirm: (batch: Batch) => void
}

/** A sticky note on the board: confirm the cooking days that have passed. */
export function ConfirmNote({ batches, onConfirm }: ConfirmNoteProps) {
  const { t, format } = useI18n()
  return (
    <StickyNote role="status" label={t.confirmNote.label}>
      <ul className="space-y-2">
        {batches.map((batch) => (
          <li key={batch.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-marker text-[1.35rem] leading-tight">
              {t.confirmNote.text(format.day(batch.cookDate), batch.recipeName, batch.servings)}
            </span>
            <button type="button" onClick={() => onConfirm(batch)} className="btn btn-primary ml-auto min-h-9">
              {t.common.confirmCooked}
            </button>
          </li>
        ))}
      </ul>
    </StickyNote>
  )
}
