import { useI18n } from '../i18n/I18nContext'
import { useMealSlotSettings } from '../lib/mealSlots'
import { MealSlotsForm } from './MealSlotsForm'

/** Loads the meal slot settings and shows the form once they are there. */
export function MealSlotsSection() {
  const { t } = useI18n()
  const { data, isPending, isError } = useMealSlotSettings()

  return (
    <section className="space-y-2">
      <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">{t.settings.mealSlots}</h2>
      {isPending ? (
        <p className="text-print">{t.common.loading}</p>
      ) : isError ? (
        <p role="alert" className="error-text">
          {t.settings.mealSlotsLoadFailed}
        </p>
      ) : (
        // The form only mounts with loaded data, so it can use it as its initial state.
        <MealSlotsForm initialSettings={data} />
      )}
    </section>
  )
}
