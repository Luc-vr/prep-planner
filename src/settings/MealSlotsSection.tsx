import { useMealSlotSettings } from '../lib/mealSlots'
import { MealSlotsForm } from './MealSlotsForm'

/** Loads the meal slot settings and shows the form once they are there. */
export function MealSlotsSection() {
  const { data, isPending, isError } = useMealSlotSettings()

  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">Maaltijdmomenten</h2>
      {isPending ? (
        <p>Laden…</p>
      ) : isError ? (
        <p role="alert" className="text-red-600">
          De maaltijdmomenten konden niet worden geladen.
        </p>
      ) : (
        // The form only mounts with loaded data, so it can use it as its initial state.
        <MealSlotsForm initialSettings={data} />
      )}
    </section>
  )
}
