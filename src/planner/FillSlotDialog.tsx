import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { SegmentedControl } from '../components/SegmentedControl'
import { effectiveStatus } from '../domain/containers'
import { defaultMealSlot, type MealSlot } from '../domain/mealSlots'
import { toISODate } from '../domain/dates'
import { useI18n } from '../i18n/I18nContext'
import { useChangeContainer, useOpenContainers } from '../lib/planning'

interface FillSlotDialogProps {
  date: string
  /** The meal slots that are turned on, to choose from. */
  slots: MealSlot[]
  slotTimes: Record<MealSlot, string>
  now: Date
  /** Plan a new batch when there is nothing free, with its first serving on this day and meal slot. */
  onPlanBatch: (mealSlot: MealSlot) => void
  onClose: () => void
}

/** Schedule a free container on a day: first choose the meal slot, then the container. */
export function FillSlotDialog({ date, slots, slotTimes, now, onPlanBatch, onClose }: FillSlotDialogProps) {
  const { t, format } = useI18n()
  // The prop only sets the starting value; after that the choice is this dialog's own state.
  const [mealSlot, setMealSlot] = useState<MealSlot>(() => defaultMealSlot(slots))
  const { data: containers, isPending } = useOpenContainers(toISODate(now))
  const change = useChangeContainer()
  const free = (containers ?? [])
    .filter((container) => container.scheduledDate === null)
    .filter((container) => effectiveStatus(container, slotTimes, now) !== 'eaten')
    .sort((a, b) => a.recipeName.localeCompare(b.recipeName) || a.cookDate.localeCompare(b.cookDate))

  return (
    <Modal title={t.fillSlot.title(format.day(date))} onClose={onClose}>
      <SegmentedControl
        legend={t.place.mealSlot}
        options={slots.map((slot) => ({ value: slot, label: t.mealSlots[slot] }))}
        value={mealSlot}
        onChange={setMealSlot}
        className="mb-4"
      />

      {isPending ? (
        <p className="text-print">{t.common.loading}</p>
      ) : free.length === 0 ? (
        <div className="space-y-4">
          <p className="text-print">{t.fillSlot.noFree}</p>
          <button type="button" onClick={() => onPlanBatch(mealSlot)} className="btn btn-primary">
            <Icon name="plus" size={16} strokeWidth={3} />
            {t.planner.planBatch}
          </button>
        </div>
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
                  {t.fillSlot.cooked(format.day(container.cookDate))}
                  {!container.batchConfirmed && t.fillSlot.notConfirmed}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {change.isError && (
        <p role="alert" className="error-text">
          {t.fillSlot.scheduleFailed}
        </p>
      )}
    </Modal>
  )
}
