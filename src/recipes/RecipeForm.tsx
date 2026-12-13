import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { findIngredientByName, type IngredientUnit } from '../domain/ingredients'
import { moveItem } from '../domain/moveItem'
import { toEditableAmount } from '../domain/portions'
import { findDuplicateIngredientName, toRecipeInput, type Recipe } from '../domain/recipes'
import { useIngredients } from '../lib/ingredients'
import { MAX_PHOTO_BYTES } from '../lib/recipePhotos'
import { useSaveRecipe } from '../lib/recipes'
import { RecipePhoto } from './RecipePhoto'

const unitLabels: Record<IngredientUnit, string> = { g: 'g', ml: 'ml', piece: 'stuks' }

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
  const navigate = useNavigate()
  const { data: knownIngredients = [] } = useIngredients()
  const save = useSaveRecipe()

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
      setFormError(`${duplicate} staat twee keer in het recept.`)
      return
    }
    if (photo && photo.size > MAX_PHOTO_BYTES) {
      setFormError('De foto is groter dan 5 MB.')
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap gap-4">
        <label className="flex flex-1 flex-col">
          Naam
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded border px-2 py-1"
          />
        </label>
        <label className="flex w-28 flex-col">
          Porties
          <input
            type="number"
            required
            min={1}
            step={1}
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            className="rounded border px-2 py-1"
          />
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="font-semibold">Foto</legend>
        {recipe?.photoPath && !photo && !removePhoto && (
          <RecipePhoto path={recipe.photoPath} alt="" className="h-32 w-32 rounded object-cover" />
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Foto kiezen"
          onChange={(e) => {
            setPhoto(e.target.files?.[0] ?? null)
            setRemovePhoto(false)
          }}
        />
        {recipe?.photoPath && !photo && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={removePhoto}
              onChange={(e) => setRemovePhoto(e.target.checked)}
            />
            Foto verwijderen
          </label>
        )}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="font-semibold">Ingrediënten voor {servings || '…'} porties</legend>
        {/* Suggestions for every ingredient input, via its list attribute. */}
        <datalist id="ingredient-suggestions">
          {knownIngredients.map((ingredient) => (
            <option key={ingredient.id} value={ingredient.name}>
              {unitLabels[ingredient.unit]}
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
                aria-label="Ingrediënt"
                placeholder="Ingrediënt"
                value={row.name}
                onChange={(e) => updateIngredient(row.key, { name: e.target.value })}
                className="min-w-0 flex-1 rounded border px-2 py-1"
              />
              <input
                type="number"
                required
                // The database requires an amount above 0.
                min={0.001}
                step="any"
                aria-label="Hoeveelheid"
                placeholder="Hoeveelheid"
                value={row.amount}
                onChange={(e) => updateIngredient(row.key, { amount: e.target.value })}
                className="w-28 rounded border px-2 py-1"
              />
              <select
                aria-label="Eenheid"
                value={existing ? existing.unit : row.unit}
                disabled={existing !== undefined}
                onChange={(e) => updateIngredient(row.key, { unit: e.target.value as IngredientUnit })}
                className="rounded border px-2 py-1 disabled:opacity-50"
              >
                {Object.entries(unitLabels).map(([unit, label]) => (
                  <option key={unit} value={unit}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setIngredients((rows) => rows.filter((r) => r.key !== row.key))}
                // A recipe needs at least one ingredient.
                disabled={ingredients.length === 1}
                className="px-2 disabled:opacity-30"
              >
                Verwijder
              </button>
            </div>
          )
        })}
        <button
          type="button"
          onClick={() => setIngredients((rows) => [...rows, newIngredientRow()])}
          className="underline"
        >
          Ingrediënt toevoegen
        </button>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="font-semibold">Stappen</legend>
        {steps.map((row, index) => (
          <div key={row.key} className="flex items-start gap-2">
            <span className="w-6 pt-1 text-right">{index + 1}.</span>
            <textarea
              aria-label={`Stap ${index + 1}`}
              value={row.text}
              onChange={(e) => updateStep(row.key, e.target.value)}
              rows={2}
              className="min-w-0 flex-1 rounded border px-2 py-1"
            />
            <div className="flex flex-col">
              <button
                type="button"
                aria-label={`Stap ${index + 1} omhoog`}
                onClick={() => setSteps((rows) => moveItem(rows, index, index - 1))}
                disabled={index === 0}
                className="px-2 disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Stap ${index + 1} omlaag`}
                onClick={() => setSteps((rows) => moveItem(rows, index, index + 1))}
                disabled={index === steps.length - 1}
                className="px-2 disabled:opacity-30"
              >
                ↓
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSteps((rows) => rows.filter((r) => r.key !== row.key))}
              className="px-2"
            >
              Verwijder
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setSteps((rows) => [...rows, newStepRow()])}
          className="underline"
        >
          Stap toevoegen
        </button>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          {save.isPending ? 'Opslaan…' : 'Opslaan'}
        </button>
        {formError && (
          <p role="alert" className="text-red-600">
            {formError}
          </p>
        )}
        {save.isError && (
          <p role="alert" className="text-red-600">
            Opslaan is niet gelukt.
          </p>
        )}
      </div>
    </form>
  )
}
