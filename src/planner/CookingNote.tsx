import type { Batch } from '../domain/batches'
import { useI18n } from '../i18n/I18nContext'

interface CookingNoteProps {
  batch: Batch
  /** The cooking day has passed and is not confirmed yet. */
  awaiting: boolean
  onOpen: () => void
}

/** "Koken: Hachee ×6" in red marker, with a circled warning when it still needs confirming. */
export function CookingNote({ batch, awaiting, onOpen }: CookingNoteProps) {
  const { t } = useI18n()
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t.planner.cookingLabel(batch.recipeName, batch.servings, awaiting)}
      className="block min-h-8 text-left lg:min-h-7 font-marker text-[1.3rem] leading-tight text-alert decoration-2 underline-offset-4 hover:underline"
    >
      {t.planner.cooking(batch.recipeName, batch.servings)}
      {awaiting && (
        <span className="relative ml-5 inline-block px-1.5 whitespace-nowrap">
          {t.planner.notConfirmedMark}
          {/* A hand-drawn circle around the warning. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 160 30"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -inset-x-2.5 -inset-y-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+1.25rem)]"
          >
            <path
              d="M8 16 C10 3 140 1 154 12 C162 22 120 29 70 28 C25 27 4 24 12 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </span>
      )}
    </button>
  )
}
