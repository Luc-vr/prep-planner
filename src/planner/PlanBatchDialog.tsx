import { useState, type SubmitEvent } from 'react'
import { Modal } from '../components/Modal'
import type { MealSlot } from '../domain/mealSlots'
import { usePlanBatch } from '../lib/planning'
import { useRecipes } from '../lib/recipes'
import { PlaceFields } from './PlaceFields'

interface PlanBatchDialogProps {
  today: string
  /** The meal slots that are turned on. */
  slots: MealSlot[]
  initialRecipeId?: string
  onClose: () => void
}

/** Where one serving goes. An empty date means a free container. */
interface Assignment {
  date: string
  mealSlot: MealSlot
}

/** Returns `assignments` with exactly `length` entries. */
function resize(assignments: Assignment[], length: number, mealSlot: MealSlot): Assignment[] {
  const result = assignments.slice(0, length)
  while (result.length < length) result.push({ date: '', mealSlot })
  return result
}

/** Plan a batch: recipe, cooking date, servings, and where each serving goes. */
export function PlanBatchDialog({ today, slots, initialRecipeId, onClose }: PlanBatchDialogProps) {
  const { data: recipes = [] } = useRecipes()
  const active = recipes.filter((recipe) => recipe.archivedAt === null)
  const plan = usePlanBatch()
  const defaultSlot = slots.at(-1) ?? 'dinner'

  const [recipeId, setRecipeId] = useState(initialRecipeId ?? '')
  const [cookDate, setCookDate] = useState(today)
  const [servings, setServings] = useState('4')
  const [assignments, setAssignments] = useState(() => resize([], 4, defaultSlot))
  const [addToShoppingList, setAddToShoppingList] = useState(true)

  // Keeping assignments in step with servings happens in the event handler
  // that changes servings, not in an effect: no extra render, no stale state.
  function changeServings(value: string) {
    setServings(value)
    const count = Number(value)
    if (Number.isInteger(count) && count > 0 && count <= 50) {
      setAssignments((current) => resize(current, count, defaultSlot))
    }
  }

  function changeRecipe(id: string) {
    setRecipeId(id)
    const recipe = recipes.find((r) => r.id === id)
    if (recipe) changeServings(String(recipe.servings))
  }

  function updateAssignment(index: number, date: string, mealSlot: MealSlot) {
    setAssignments((current) =>
      current.map((item, i) => (i === index ? { date, mealSlot } : item)),
    )
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    plan.mutate(
      {
        recipeId,
        cookDate,
        servings: Number(servings),
        schedule: assignments.filter((item) => item.date !== ''),
        addToShoppingList,
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Modal title="Bereiding plannen" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="label-print flex flex-col gap-1">
          Recept
          <select
            required
            value={recipeId}
            onChange={(e) => changeRecipe(e.target.value)}
            className="field"
          >
            <option value="">Kies een recept</option>
            {active.map((recipe) => (
              <option key={recipe.id} value={recipe.id}>
                {recipe.name}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap gap-4">
          <label className="label-print flex flex-col gap-1">
            Kookdag
            <input
              type="date"
              required
              value={cookDate}
              onChange={(e) => setCookDate(e.target.value)}
              className="field"
            />
          </label>
          <label className="label-print flex w-24 flex-col gap-1">
            Porties
            <input
              type="number"
              required
              min={1}
              max={50}
              step={1}
              value={servings}
              onChange={(e) => changeServings(e.target.value)}
              className="field"
            />
          </label>
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-1 text-[0.8rem] font-bold tracking-[0.08em] uppercase">Porties inplannen</legend>
          <p className="text-sm text-print">Laat de datum leeg voor een vrij bakje in de voorraad.</p>
          {assignments.map((item, index) => (
            // The rows only change at the end, so the index is a stable key here.
            <div key={index} className="flex flex-wrap items-center gap-2">
              <span className="label-print w-16">Portie {index + 1}</span>
              <PlaceFields
                optional
                date={item.date}
                mealSlot={item.mealSlot}
                slots={slots}
                onChange={(date, mealSlot) => updateAssignment(index, date, mealSlot)}
              />
            </div>
          ))}
        </fieldset>

        <label className="flex min-h-10 items-center gap-2 font-medium">
          <input
            type="checkbox"
            checked={addToShoppingList}
            onChange={(e) => setAddToShoppingList(e.target.checked)}
          />
          Ingrediënten op de boodschappenlijst zetten
        </label>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={plan.isPending} className="btn btn-primary">
            {plan.isPending ? 'Plannen…' : 'Plannen'}
          </button>
          {plan.isError && (
            <p role="alert" className="error-text">
              Plannen is niet gelukt.
            </p>
          )}
        </div>
      </form>
    </Modal>
  )
}
