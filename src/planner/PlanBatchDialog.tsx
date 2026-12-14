import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { DateField } from '../components/DateField'
import { Modal } from '../components/Modal'
import { Select } from '../components/Select'
import type { MealSlot } from '../domain/mealSlots'
import { useI18n } from '../i18n/I18nContext'
import { usePlanBatch } from '../lib/planning'
import { useRecipes } from '../lib/recipes'
import { PlaceFields } from './PlaceFields'

interface PlanBatchDialogProps {
  today: string
  /** The meal slots that are turned on. */
  slots: MealSlot[]
  initialRecipeId?: string
  /** Starting values, e.g. when planning an earlier batch again. */
  initialCookDate?: string
  initialServings?: number
  /** Where the first serving goes, e.g. when planning from an empty meal slot. */
  initialAssignment?: Assignment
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
export function PlanBatchDialog({
  today,
  slots,
  initialRecipeId,
  initialCookDate,
  initialServings = 4,
  initialAssignment,
  onClose,
}: PlanBatchDialogProps) {
  const { t } = useI18n()
  const { data: recipes = [], isSuccess: recipesLoaded } = useRecipes()
  const active = recipes.filter((recipe) => recipe.archivedAt === null)
  const plan = usePlanBatch()
  const defaultSlot = slots.at(-1) ?? 'dinner'

  const [recipeId, setRecipeId] = useState(initialRecipeId ?? '')
  const [cookDate, setCookDate] = useState(initialCookDate ?? today)
  const [servings, setServings] = useState(String(initialServings))
  const [assignments, setAssignments] = useState(() =>
    resize(initialAssignment ? [initialAssignment] : [], initialServings, defaultSlot),
  )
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

  // Without recipes there is nothing to plan: point to the first step instead.
  if (recipesLoaded && active.length === 0) {
    return (
      <Modal title={t.planner.planBatch} onClose={onClose}>
        <div className="space-y-4">
          <p className="font-medium">{t.planBatch.noRecipes}</p>
          <Link to="/recipes/new" className="btn btn-primary">
            {t.startNote.action}
          </Link>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title={t.planner.planBatch} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label={t.planBatch.recipe}
          placeholder={t.planBatch.chooseRecipe}
          isRequired
          value={recipeId}
          onChange={changeRecipe}
          options={active.map((recipe) => ({ value: recipe.id, label: recipe.name }))}
        />

        <div className="flex flex-wrap gap-4">
          <DateField label={t.common.cookDate} isRequired value={cookDate} onChange={setCookDate} />
          <label className="label-print flex w-24 flex-col gap-1">
            {t.common.servings}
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
          <legend className="mb-1 text-[0.8rem] font-bold tracking-[0.08em] uppercase">{t.planBatch.scheduleServings}</legend>
          <p className="text-sm text-print">{t.planBatch.leaveEmpty}</p>
          {assignments.map((item, index) => (
            // The rows only change at the end, so the index is a stable key here.
            <div key={index} className="flex flex-wrap items-center gap-2">
              <span className="label-print w-20">{t.planBatch.serving(index + 1)}</span>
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
          {t.planBatch.addToShoppingList}
        </label>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={plan.isPending} className="btn btn-primary">
            {plan.isPending ? t.planBatch.planning : t.planBatch.plan}
          </button>
          {plan.isError && (
            <p role="alert" className="error-text">
              {t.planBatch.planFailed}
            </p>
          )}
        </div>
      </form>
    </Modal>
  )
}
