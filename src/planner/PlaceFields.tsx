import { DateField } from '../components/DateField'
import { Select } from '../components/Select'
import type { MealSlot } from '../domain/mealSlots'
import { useI18n } from '../i18n/I18nContext'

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
  const { t } = useI18n()
  return (
    <span className="flex flex-wrap gap-2">
      <DateField
        label={t.place.date}
        hideLabel
        isRequired={!optional}
        clearable={optional}
        value={date}
        onChange={(next) => onChange(next, mealSlot)}
      />
      <Select
        label={t.place.mealSlot}
        hideLabel
        value={mealSlot}
        onChange={(next) => onChange(date, next)}
        options={slots.map((slot) => ({ value: slot, label: t.mealSlots[slot] }))}
      />
    </span>
  )
}
