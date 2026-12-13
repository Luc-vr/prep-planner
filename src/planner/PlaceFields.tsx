import type { MealSlot } from '../domain/mealSlots'
import { mealSlotLabels } from '../ui/labels'

interface PlaceFieldsProps {
  date: string
  mealSlot: MealSlot
  slots: MealSlot[]
  onChange: (date: string, mealSlot: MealSlot) => void
  /** Allow an empty date, meaning "free". */
  optional?: boolean
}

/** A date and a meal slot: where a container is scheduled. */
export function PlaceFields({ date, mealSlot, slots, onChange, optional = false }: PlaceFieldsProps) {
  return (
    <span className="flex flex-wrap gap-2">
      <input
        type="date"
        required={!optional}
        aria-label="Datum"
        value={date}
        onChange={(e) => onChange(e.target.value, mealSlot)}
        className="rounded border px-2 py-1"
      />
      <select
        aria-label="Maaltijdmoment"
        value={mealSlot}
        onChange={(e) => onChange(date, e.target.value as MealSlot)}
        className="rounded border px-2 py-1"
      >
        {slots.map((slot) => (
          <option key={slot} value={slot}>
            {mealSlotLabels[slot]}
          </option>
        ))}
      </select>
    </span>
  )
}
