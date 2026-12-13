import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Recipe, RecipeInput, RecipeSummary } from '../domain/recipes'
import { ingredientsKey } from './ingredients'
import { removeRecipePhoto, uploadRecipePhoto } from './recipePhotos'
import { supabase } from './supabase'

export const recipesKey = ['recipes']

async function fetchRecipes(): Promise<RecipeSummary[]> {
  const { data, error } = await supabase
    .from('recipes')
    .select('id, name, photo_path, archived_at')
    .order('name')
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    photoPath: row.photo_path,
    archivedAt: row.archived_at,
  }))
}

/** All recipes, active and archived, sorted by name. */
export function useRecipes() {
  return useQuery({ queryKey: recipesKey, queryFn: fetchRecipes })
}

/** One recipe with its ingredients and steps, or null when it does not exist. */
async function fetchRecipe(id: string): Promise<Recipe | null> {
  // Embedded selects follow the foreign keys, so this is a single request.
  const { data, error } = await supabase
    .from('recipes')
    .select(
      `id, name, servings, photo_path, archived_at,
       recipe_ingredients (amount_per_serving, position, ingredients (id, name, unit)),
       recipe_steps (position, text)`,
    )
    .eq('id', id)
    .order('position', { referencedTable: 'recipe_ingredients' })
    .order('position', { referencedTable: 'recipe_steps' })
    .maybeSingle()

  // 22P02: the id in the URL is not a valid uuid, so no recipe can match.
  if (error?.code === '22P02') return null
  if (error) throw error
  if (!data) return null

  return {
    id: data.id,
    name: data.name,
    servings: data.servings,
    photoPath: data.photo_path,
    archivedAt: data.archived_at,
    ingredients: data.recipe_ingredients.map((row) => ({
      ingredient: row.ingredients,
      amountPerServing: row.amount_per_serving,
    })),
    steps: data.recipe_steps.map((row) => row.text),
  }
}

export function useRecipe(id: string) {
  // ['recipes', id] starts with recipesKey, so invalidating recipesKey
  // after a save also refreshes every open recipe.
  return useQuery({ queryKey: [...recipesKey, id], queryFn: () => fetchRecipe(id) })
}

export interface SaveRecipeVariables extends RecipeInput {
  /** Leave out for a new recipe. */
  id?: string
  /** A new photo to upload, replacing the current one. */
  photo?: File | null
  /** Remove the current photo without a new one. */
  removePhoto?: boolean
  currentPhotoPath?: string | null
}

/**
 * Saves a recipe via the save_recipe database function, then uploads or
 * removes its photo. Returns the recipe id.
 */
async function saveRecipe(input: SaveRecipeVariables): Promise<string> {
  const { data, error } = await supabase.rpc('save_recipe', {
    p_recipe_id: input.id,
    p_name: input.name,
    p_servings: input.servings,
    p_ingredients: input.ingredients.map((item) => ({
      name: item.name,
      unit: item.unit,
      amount_per_serving: item.amountPerServing,
    })),
    p_steps: input.steps,
  })
  if (error) throw error
  const id = data

  if (input.photo || input.removePhoto) {
    const newPath = input.photo ? await uploadRecipePhoto(id, input.photo) : null
    const { error: updateError } = await supabase
      .from('recipes')
      .update({ photo_path: newPath })
      .eq('id', id)
    if (updateError) throw updateError
    // The old file is no longer used. If removing it fails, the recipe is
    // still correct; only an unused file stays behind.
    if (input.currentPhotoPath) await removeRecipePhoto(input.currentPhotoPath).catch(() => {})
  }
  return id
}

export function useSaveRecipe() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveRecipe,
    onSuccess: () => {
      // Saving can also create new ingredients, so both lists are stale.
      void queryClient.invalidateQueries({ queryKey: recipesKey })
      void queryClient.invalidateQueries({ queryKey: ingredientsKey })
    },
  })
}
