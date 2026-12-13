import type { Batch } from '../domain/batches'
import { formatDay } from '../ui/labels'

interface ConfirmNoteProps {
  /** Batches whose cooking day has passed without being confirmed. */
  batches: Batch[]
  onConfirm: (batch: Batch) => void
}

/** A sticky note on the board: confirm the cooking days that have passed. */
export function ConfirmNote({ batches, onConfirm }: ConfirmNoteProps) {
  return (
    <section
      role="status"
      aria-label="Bevestig je kookdag"
      className="relative w-full bg-note px-4 pt-3 pb-2.5 shadow-[0_8px_14px_-6px_rgb(0_0_0/0.3)] lg:ml-auto lg:w-auto lg:max-w-xl lg:rotate-[1.2deg]"
    >
      {/* A strip of tape holding the note. */}
      <span
        aria-hidden="true"
        className="absolute -top-2 left-[42%] h-5 w-16 -rotate-3 bg-white/70 shadow-[0_1px_1px_rgb(0_0_0/0.08)]"
      />
      <ul className="space-y-2">
        {batches.map((batch) => (
          <li key={batch.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-marker text-[1.35rem] leading-tight">
              {formatDay(batch.cookDate)} gekookt: {batch.recipeName} ×{batch.servings}. Hoeveel bakjes werden het?
            </span>
            <button type="button" onClick={() => onConfirm(batch)} className="btn btn-primary ml-auto min-h-9">
              Kookdag bevestigen
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
