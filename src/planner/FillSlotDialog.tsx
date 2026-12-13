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
        <p>Laden…</p>
      ) : free.length === 0 ? (
        <p>Er zijn geen vrije bakjes. Plan een bereiding om bakjes te maken.</p>
      ) : (
        <ul className="space-y-1">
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
                className="text-left underline"
              >
                {container.recipeName} · gekookt {formatDay(container.cookDate)}
                {!container.batchConfirmed && ' (nog niet bevestigd)'}
              </button>
            </li>
          ))}
        </ul>
      )}
      {change.isError && (
        <p role="alert" className="text-red-600">
          Inplannen is niet gelukt.
        </p>
      )}
    </Modal>
  )
}
