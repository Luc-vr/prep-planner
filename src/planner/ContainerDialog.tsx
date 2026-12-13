import { useState, type SubmitEvent } from 'react'
import { Modal } from '../components/Modal'
import { effectiveStatus, type Container } from '../domain/containers'
import type { MealSlot } from '../domain/mealSlots'
import { useI18n } from '../i18n/I18nContext'
import { useChangeContainer } from '../lib/planning'
import { PlaceFields } from './PlaceFields'

interface ContainerDialogProps {
  container: Container
  slots: MealSlot[]
  slotTimes: Record<MealSlot, string>
  now: Date
  onClose: () => void
}

/** One container: move it, put it back in stock as free, or discard it. */
export function ContainerDialog({ container, slots, slotTimes, now, onClose }: ContainerDialogProps) {
  const { t, format } = useI18n()
  const change = useChangeContainer()
  const status = effectiveStatus(container, slotTimes, now)
  const [date, setDate] = useState(container.scheduledDate ?? '')
  const [mealSlot, setMealSlot] = useState<MealSlot>(container.mealSlot ?? slots.at(-1) ?? 'dinner')

  function handleSchedule(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    change.mutate({ kind: 'schedule', id: container.id, date, mealSlot }, { onSuccess: onClose })
  }

  return (
    <Modal title={container.recipeName} onClose={onClose}>
      <div className="space-y-4">
        <p className="font-medium text-print">
          {t.container.cookedOn(format.day(container.cookDate))} ·{' '}
          {format.place(container.scheduledDate, container.mealSlot)} · {t.containerStatus[status]}
        </p>

        {status !== 'discarded' && (
          <form onSubmit={handleSchedule} className="flex flex-wrap items-center gap-2">
            <PlaceFields
              date={date}
              mealSlot={mealSlot}
              slots={slots}
              onChange={(newDate, newSlot) => {
                setDate(newDate)
                setMealSlot(newSlot)
              }}
            />
            <button type="submit" disabled={change.isPending} className="btn btn-primary">
              {container.scheduledDate ? t.container.move : t.common.schedule}
            </button>
          </form>
        )}

        <div className="flex flex-wrap items-center gap-x-5">
          {container.scheduledDate && status !== 'discarded' && (
            <button
              type="button"
              onClick={() => change.mutate({ kind: 'unschedule', id: container.id }, { onSuccess: onClose })}
              className="link-action"
            >
              {t.container.unschedule}
            </button>
          )}
          {/* Containers of an unconfirmed batch change through the batch itself. */}
          {container.batchConfirmed && status !== 'discarded' && (
            <button
              type="button"
              onClick={() => change.mutate({ kind: 'discard', id: container.id }, { onSuccess: onClose })}
              className="link-action text-alert"
            >
              {t.container.discard}
            </button>
          )}
        </div>

        {change.isError && (
          <p role="alert" className="error-text">
            {t.common.failed}
          </p>
        )}
      </div>
    </Modal>
  )
}
