import { findIngredientByName, type Ingredient, type IngredientUnit } from './ingredients'
import { toPerServing } from './portions'

/** A recipe as shown in the recipe list. */
export interface RecipeSummary {
  id: string
  name: string
  /** The number of servings it was entered for; the default when planning. */
  servings: number
  /** Path in storage, or null without a photo. */
  photoPath: string | null
  /** ISO timestamp, or null for an active recipe. */
  archivedAt: string | null
}

/** A complete recipe, as shown on the recipe page. Amounts are per serving. */
export interface Recipe extends RecipeSummary {
  ingredients: { ingredient: Ingredient; amountPerServing: number }[]
  steps: string[]
}

/**
 * Keeps the recipes whose name contains the search text, ignoring case and
 * surrounding spaces. An empty search keeps everything.
 */
export function searchRecipes<T extends { name: string }>(recipes: readonly T[], search: string): T[] {
  const needle = search.trim().toLowerCase()
  return recipes.filter((recipe) => recipe.name.toLowerCase().includes(needle))
}

/** What the recipe form holds: amounts are for `servings` servings. */
export interface RecipeFormValues {
  name: string
  servings: number
  ingredients: { name: string; unit: IngredientUnit; amount: number }[]
  steps: string[]
}

/** A recipe ready to be saved: amounts are per serving. */
export interface RecipeInput {
  name: string
  /** The number of servings it was entered for. */
  servings: number
  ingredients: { name: string; unit: IngredientUnit; amountPerServing: number }[]
  steps: string[]
}

/**
 * Turns the form values into a recipe to save: trims names, drops empty
 * steps, converts amounts to one serving, and uses the fixed unit of an
 * ingredient that already exists.
 */
export function toRecipeInput(
  values: RecipeFormValues,
  knownIngredients: readonly { name: string; unit: IngredientUnit }[],
): RecipeInput {
  return {
    name: values.name.trim(),
    servings: values.servings,
    ingredients: values.ingredients.map((item) => ({
      name: item.name.trim(),
      unit: findIngredientByName(knownIngredients, item.name)?.unit ?? item.unit,
      amountPerServing: toPerServing(item.amount, values.servings),
    })),
    steps: values.steps.map((step) => step.trim()).filter((step) => step !== ''),
  }
}

/** Returns the first ingredient name that appears twice (ignoring case), or null. */
export function findDuplicateIngredientName(items: readonly { name: string }[]): string | null {
  const seen = new Set<string>()
  for (const item of items) {
    const key = item.name.trim().toLowerCase()
    if (seen.has(key)) return item.name.trim()
    seen.add(key)
  }
  return null
}
