import type { Batch } from '../domain/batches'
import { effectiveStatus, type Container } from '../domain/containers'
import { weekDays } from '../domain/dates'
import type { MealSlot, MealSlotSetting } from '../domain/mealSlots'
import { formatDay, mealSlotLabels } from '../ui/labels'

interface WeekViewProps {
  monday: string
  today: string
  now: Date
  /** Only the meal slots that are turned on. */
  slots: MealSlotSetting[]
  slotTimes: Record<MealSlot, string>
  containers: Container[]
  batches: Batch[]
  onOpenContainer: (container: Container) => void
  onOpenBatch: (batch: Batch) => void
  onFillSlot: (date: string, mealSlot: MealSlot) => void
}

/** One week, Monday through Sunday, stacked vertically. */
export function WeekView({
  monday,
  today,
  now,
  slots,
  slotTimes,
  containers,
  batches,
  onOpenContainer,
  onOpenBatch,
  onFillSlot,
}: WeekViewProps) {
  return (
    <ol className="space-y-3">
      {weekDays(monday).map((date) => {
        const cooking = batches.filter((batch) => batch.cookDate === date)
        return (
          <li
            key={date}
            // Cooking days stand out with a thicker border.
            className={`rounded border p-2 ${cooking.length > 0 ? 'border-2 border-black' : ''}`}
          >
            <h3 className={`font-semibold ${date === today ? 'underline' : ''}`}>{formatDay(date)}</h3>

            {cooking.map((batch) => (
              <button
                key={batch.id}
                type="button"
                onClick={() => onOpenBatch(batch)}
                className="block text-left underline"
              >
                Koken: {batch.recipeName} ({batch.servings})
                {batch.confirmedAt === null && ' · niet bevestigd'}
              </button>
            ))}

            <ul className="mt-1 space-y-1">
              {slots.map(({ slot }) => {
                const here = containers.filter(
                  (container) => container.scheduledDate === date && container.mealSlot === slot,
                )
                return (
                  <li key={slot} className="flex flex-wrap items-baseline gap-x-2">
                    <span className="w-16 text-sm text-gray-600">{mealSlotLabels[slot]}</span>
                    {here.map((container) => {
                      const status = effectiveStatus(container, slotTimes, now)
                      return (
                        <button
                          key={container.id}
                          type="button"
                          onClick={() => onOpenContainer(container)}
                          className={`text-left underline ${status === 'eaten' ? 'text-gray-400 line-through' : ''} ${status === 'planned' ? 'italic' : ''}`}
                        >
                          {container.recipeName}
                        </button>
                      )
                    })}
                    <button
                      type="button"
                      aria-label={`Bakje inplannen op ${formatDay(date)}, ${mealSlotLabels[slot]}`}
                      onClick={() => onFillSlot(date, slot)}
                      className="text-gray-500"
                    >
                      +
                    </button>
                  </li>
                )
              })}
            </ul>
          </li>
        )
      })}
    </ol>
  )
}
