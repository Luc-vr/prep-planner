import { useState, type SubmitEvent } from 'react'
import type { MealSlot, MealSlotSetting } from '../domain/mealSlots'
import { useSaveMealSlotSettings } from '../lib/mealSlots'

const labels: Record<MealSlot, string> = {
  breakfast: 'Ontbijt',
  lunch: 'Lunch',
  dinner: 'Diner',
}

interface MealSlotsFormProps {
  initialSettings: MealSlotSetting[]
}

/** Edit which meal slots are used and at what time. Saves all slots at once. */
export function MealSlotsForm({ initialSettings }: MealSlotsFormProps) {
  // A local copy to edit; it is only sent to the database on submit.
  const [settings, setSettings] = useState(initialSettings)
  const save = useSaveMealSlotSettings()

  /** Replaces one slot's setting with a changed copy (state is never mutated). */
  function update(slot: MealSlot, changes: Partial<MealSlotSetting>) {
    setSettings((current) =>
      current.map((setting) => (setting.slot === slot ? { ...setting, ...changes } : setting)),
    )
    // Hide the "saved" message as soon as something changes again.
    save.reset()
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    save.mutate(settings)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {settings.map((setting) => (
        <div key={setting.slot} className="flex items-center gap-4">
          <label className="flex w-28 items-center gap-2">
            <input
              type="checkbox"
              checked={setting.enabled}
              onChange={(e) => update(setting.slot, { enabled: e.target.checked })}
            />
            {labels[setting.slot]}
          </label>
          <input
            type="time"
            required
            aria-label={`Tijd ${labels[setting.slot].toLowerCase()}`}
            value={setting.timeOfDay}
            disabled={!setting.enabled}
            onChange={(e) => update(setting.slot, { timeOfDay: e.target.value })}
            className="rounded border px-2 py-1 disabled:opacity-50"
          />
        </div>
      ))}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          {save.isPending ? 'Opslaan…' : 'Opslaan'}
        </button>
        {save.isSuccess && <p>Opgeslagen</p>}
        {save.isError && (
          <p role="alert" className="text-red-600">
            Opslaan is niet gelukt.
          </p>
        )}
      </div>
    </form>
  )
}
