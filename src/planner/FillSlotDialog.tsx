import { Modal } from '../components/Modal'
import { effectiveStatus } from '../domain/containers'
import type { MealSlot } from '../domain/mealSlots'
import { toISODate } from '../domain/dates'
import { useChangeContainer, useOpenContainers } from '../lib/planning'
import { formatDay, mealSlotLabels } from '../ui/labels'

interface FillSlotDialogProps {
  date: string
  mealSlot: MealSlot
  slotTimes: Record<MealSlot, string>
  now: Date
  onClose: () => void
}

/** Schedule a free container on a meal slot. */
export function FillSlotDialog({ date, mealSlot, slotTimes, now, onClose }: FillSlotDialogProps) {
  const { data: containers, isPending } = useOpenContainers(toISODate(now))
  const change = useChangeContainer()
  const free = (containers ?? [])
    .filter((container) => container.scheduledDate === null)
    .filter((container) => effectiveStatus(container, slotTimes, now) !== 'eaten')
    .sort((a, b) => a.recipeName.localeCompare(b.recipeName) || a.cookDate.localeCompare(b.cookDate))

  return (
    <Modal title={`${formatDay(date)} · ${mealSlotLabels[mealSlot]}`} onClose={onClose}>
      {isPending ? (
        <p className="text-print">Laden…</p>
      ) : free.length === 0 ? (
        <p className="text-print">Er zijn geen vrije bakjes. Plan een bereiding om bakjes te maken.</p>
      ) : (
        <ul className="divide-y-2 divide-rule">
          {free.map((container) => (
            <li key={container.id}>
              <button
                type="button"
                disabled={change.isPending}
                onClick={() =>
                  change.mutate(
                    { kind: 'schedule', id: container.id, date, mealSlot },
                    { onSuccess: onClose },
                  )
                }
                className="flex min-h-11 w-full items-baseline gap-3 py-1 text-left decoration-tape decoration-2 underline-offset-4 hover:underline disabled:opacity-50"
              >
                <span className="font-marker text-[1.35rem] leading-tight">{container.recipeName}</span>
                <span className="label-print">
                  gekookt {formatDay(container.cookDate)}
                  {!container.batchConfirmed && ' · nog niet bevestigd'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {change.isError && (
        <p role="alert" className="error-text">
          Inplannen is niet gelukt.
        </p>
      )}
    </Modal>
  )
}
