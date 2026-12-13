import { useState, type SubmitEvent } from 'react'
import { TimeField } from '../components/TimeField'
import type { MealSlot, MealSlotSetting } from '../domain/mealSlots'
import { useI18n } from '../i18n/I18nContext'
import { useSaveMealSlotSettings } from '../lib/mealSlots'

interface MealSlotsFormProps {
  initialSettings: MealSlotSetting[]
}

/** Edit which meal slots are used and at what time. Saves all slots at once. */
export function MealSlotsForm({ initialSettings }: MealSlotsFormProps) {
  // A local copy to edit; it is only sent to the database on submit.
  const { t } = useI18n()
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
          <label className="flex min-h-10 w-32 items-center gap-2 text-lg font-semibold">
            <input
              type="checkbox"
              checked={setting.enabled}
              onChange={(e) => update(setting.slot, { enabled: e.target.checked })}
            />
            {t.mealSlots[setting.slot]}
          </label>
          <TimeField
            label={t.settings.timeOf(t.mealSlots[setting.slot])}
            hideLabel
            isRequired
            value={setting.timeOfDay}
            isDisabled={!setting.enabled}
            onChange={(timeOfDay) => update(setting.slot, { timeOfDay })}
          />
        </div>
      ))}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={save.isPending}
          className="btn btn-primary"
        >
          {save.isPending ? t.common.saving : t.common.save}
        </button>
        {save.isSuccess && <p className="font-semibold text-tick">{t.common.saved}</p>}
        {save.isError && (
          <p role="alert" className="error-text">
            {t.common.saveFailed}
          </p>
        )}
      </div>
    </form>
  )
}
