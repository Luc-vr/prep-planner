import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { useIsGuest } from '../auth/SessionContext'
import { findIngredientByName, type IngredientUnit } from '../domain/ingredients'
import { moveItem } from '../domain/moveItem'
import { toEditableAmount } from '../domain/portions'
import { findDuplicateIngredientName, toRecipeInput, type Recipe } from '../domain/recipes'
import { useI18n } from '../i18n/I18nContext'
import { useIngredients } from '../lib/ingredients'
import { MAX_PHOTO_BYTES } from '../lib/recipePhotos'
import { useSaveRecipe } from '../lib/recipes'
import { Icon } from '../components/Icon'
import { Select } from '../components/Select'
import { RecipePhoto } from './RecipePhoto'

// Form rows keep their input values as strings, exactly as typed. Each row
// has its own stable key, so React keeps the right inputs together when a
// row in the middle is removed.
interface IngredientRow {
  key: string
  name: string
  unit: IngredientUnit
  amount: string
}

interface StepRow {
  key: string
  text: string
}

function newIngredientRow(): IngredientRow {
  return { key: crypto.randomUUID(), name: '', unit: 'g', amount: '' }
}

function newStepRow(text = ''): StepRow {
  return { key: crypto.randomUUID(), text }
}

/** Form rows for an existing recipe, with the amounts for its entered servings. */
function ingredientRowsFor(recipe: Recipe): IngredientRow[] {
  return recipe.ingredients.map(({ ingredient, amountPerServing }) => ({
    key: crypto.randomUUID(),
    name: ingredient.name,
    unit: ingredient.unit,
    amount: String(toEditableAmount(amountPerServing, recipe.servings)),
  }))
}

interface RecipeFormProps {
  /** The recipe to edit. Leave out to create a new recipe. */
  recipe?: Recipe
}

/** Create or edit a recipe: name, servings, ingredients with amounts, and steps. */
export function RecipeForm({ recipe }: RecipeFormProps) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { data: knownIngredients = [] } = useIngredients()
  const save = useSaveRecipe()
  const isGuest = useIsGuest()

  // The props only set the initial state; the form is mounted once per recipe.
  const [name, setName] = useState(recipe?.name ?? '')
  const [servings, setServings] = useState(String(recipe?.servings ?? 4))
  // A function as initial value runs only on the first render.
  const [ingredients, setIngredients] = useState(() =>
    recipe ? ingredientRowsFor(recipe) : [newIngredientRow()],
  )
  const [steps, setSteps] = useState(() =>
    recipe && recipe.steps.length > 0 ? recipe.steps.map((text) => newStepRow(text)) : [newStepRow()],
  )
  // A file input cannot be controlled (its value is read-only), so the
  // chosen file is kept in state from its onChange.
  const [photo, setPhoto] = useState<File | null>(null)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  function updateIngredient(key: string, changes: Partial<IngredientRow>) {
    setIngredients((rows) => rows.map((row) => (row.key === key ? { ...row, ...changes } : row)))
  }

  function updateStep(key: string, text: string) {
    setSteps((rows) => rows.map((row) => (row.key === key ? { ...row, text } : row)))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const duplicate = findDuplicateIngredientName(ingredients)
    if (duplicate) {
      setFormError(t.recipeForm.duplicate(duplicate))
      return
    }
    if (photo && photo.size > MAX_PHOTO_BYTES) {
      setFormError(t.recipeForm.photoTooLarge)
      return
    }
    setFormError(null)

    const input = toRecipeInput(
      {
        name,
        servings: Number(servings),
        ingredients: ingredients.map((row) => ({
          name: row.name,
          unit: row.unit,
          amount: Number(row.amount),
        })),
        steps: steps.map((row) => row.text),
      },
      knownIngredients,
    )
    // This onSuccess runs only for this call, after the one in useSaveRecipe.
    save.mutate(
      {
        ...input,
        id: recipe?.id,
        photo,
        removePhoto,
        currentPhotoPath: recipe?.photoPath ?? null,
      },
      { onSuccess: (id) => navigate(`/recipes/${id}`) },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-7">
      <div className="flex flex-wrap gap-4">
        <label className="label-print flex flex-1 flex-col gap-1">
          {t.recipeForm.name}
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field"
          />
        </label>
        <label className="label-print flex w-28 flex-col gap-1">
          {t.common.servings}
          <input
            type="number"
            required
            min={1}
            step={1}
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            className="field"
          />
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-[0.8rem] font-bold tracking-[0.08em] uppercase">{t.recipeForm.photo}</legend>
        {/* Guests cannot upload photos (blocked in the storage policies too), so they get a hint instead. */}
        {isGuest ? (
          <p className="text-sm font-medium text-print">{t.recipeForm.photoNeedsAccount}</p>
        ) : (
          <>
            {recipe?.photoPath && !photo && !removePhoto && (
              <RecipePhoto path={recipe.photoPath} alt="" className="size-32 rounded-[2px] object-cover" />
            )}
            {/* The file input itself is hidden; its label is the button, so the text follows the chosen language. */}
            <div className="flex flex-wrap items-center gap-3">
              <label className="btn has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tape">
                {t.recipeForm.choosePhoto}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    setPhoto(e.target.files?.[0] ?? null)
                    setRemovePhoto(false)
                  }}
                />
              </label>
              <span className="text-sm font-medium text-print">{photo ? photo.name : recipe?.photoPath ? t.recipeForm.noNewPhoto : t.recipeForm.noPhoto}</span>
            </div>
            {recipe?.photoPath && !photo && (
              <label className="flex min-h-10 items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={removePhoto}
                  onChange={(e) => setRemovePhoto(e.target.checked)}
                />
                {t.recipeForm.removePhoto}
              </label>
            )}
          </>
        )}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-[0.8rem] font-bold tracking-[0.08em] uppercase">{t.recipeForm.ingredientsFor(servings)}</legend>
        {/* Suggestions for every ingredient input, via its list attribute. */}
        <datalist id="ingredient-suggestions">
          {knownIngredients.map((ingredient) => (
            <option key={ingredient.id} value={ingredient.name}>
              {t.units[ingredient.unit]}
            </option>
          ))}
        </datalist>
        {ingredients.map((row) => {
          // Derived, not stored: an existing ingredient has a fixed unit.
          const existing = findIngredientByName(knownIngredients, row.name)
          return (
            <div key={row.key} className="flex flex-wrap items-center gap-2">
              <input
                required
                list="ingredient-suggestions"
                autoComplete="off"
                aria-label={t.recipeForm.ingredient}
                placeholder={t.recipeForm.ingredient}
                value={row.name}
                onChange={(e) => updateIngredient(row.key, { name: e.target.value })}
                className="field min-w-0 flex-1 basis-full sm:basis-0"
              />
              <input
                type="number"
                required
                // The database requires an amount above 0.
                min={0.001}
                step="any"
                aria-label={t.common.amount}
                placeholder={t.common.amount}
                value={row.amount}
                onChange={(e) => updateIngredient(row.key, { amount: e.target.value })}
                className="field w-28 min-w-0 flex-1 sm:flex-none"
              />
              <Select
                label={t.recipeForm.unit}
                hideLabel
                value={existing ? existing.unit : row.unit}
                isDisabled={existing !== undefined}
                onChange={(unit) => updateIngredient(row.key, { unit })}
                // Object.keys only knows it returns strings; these are exactly the units.
                options={(Object.keys(t.units) as IngredientUnit[]).map((unit) => ({ value: unit, label: t.units[unit] }))}
              />
              <button
                type="button"
                onClick={() => setIngredients((rows) => rows.filter((r) => r.key !== row.key))}
                // A recipe needs at least one ingredient.
                disabled={ingredients.length === 1}
                className="link-action px-1 text-alert disabled:opacity-30"
              >
                {t.common.remove}
              </button>
            </div>
          )
        })}
        <button
          type="button"
          onClick={() => setIngredients((rows) => [...rows, newIngredientRow()])}
          className="link-action"
        >
          <Icon name="plus" size={16} strokeWidth={3} />
          {t.recipeForm.addIngredient}
        </button>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-[0.8rem] font-bold tracking-[0.08em] uppercase">{t.recipeForm.steps}</legend>
        {steps.map((row, index) => (
          <div key={row.key} className="flex items-start gap-2">
            <span className="w-6 pt-2 text-right font-extrabold text-print">{index + 1}.</span>
            <textarea
              aria-label={t.recipeForm.step(index + 1)}
              value={row.text}
              onChange={(e) => updateStep(row.key, e.target.value)}
              rows={2}
              className="field min-w-0 flex-1"
            />
            <div className="flex flex-col">
              <button
                type="button"
                aria-label={t.recipeForm.stepUp(index + 1)}
                onClick={() => setSteps((rows) => moveItem(rows, index, index - 1))}
                disabled={index === 0}
                className="btn btn-icon size-9 min-h-9 border-transparent bg-transparent disabled:opacity-30"
              >
                <Icon name="arrow-up" size={18} />
              </button>
              <button
                type="button"
                aria-label={t.recipeForm.stepDown(index + 1)}
                onClick={() => setSteps((rows) => moveItem(rows, index, index + 1))}
                disabled={index === steps.length - 1}
                className="btn btn-icon size-9 min-h-9 border-transparent bg-transparent disabled:opacity-30"
              >
                <Icon name="arrow-down" size={18} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSteps((rows) => rows.filter((r) => r.key !== row.key))}
              className="link-action px-1 text-alert"
            >
              {t.common.remove}
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setSteps((rows) => [...rows, newStepRow()])}
          className="link-action"
        >
          <Icon name="plus" size={16} strokeWidth={3} />
          {t.recipeForm.addStep}
        </button>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={save.isPending}
          className="btn btn-primary"
        >
          {save.isPending ? t.common.saving : t.common.save}
        </button>
        {formError && (
          <p role="alert" className="error-text">
            {formError}
          </p>
        )}
        {save.isError && (
          <p role="alert" className="error-text">
            {t.common.saveFailed}
          </p>
        )}
      </div>
    </form>
  )
}
