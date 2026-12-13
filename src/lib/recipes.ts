import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { RecipeInput, RecipeSummary } from '../domain/recipes'
import { ingredientsKey } from './ingredients'
import { supabase } from './supabase'

export const recipesKey = ['recipes']

async function fetchRecipes(): Promise<RecipeSummary[]> {
  const { data, error } = await supabase.from('recipes').select('id, name, archived_at').order('name')
  if (error) throw error
  return data.map((row) => ({ id: row.id, name: row.name, archivedAt: row.archived_at }))
}

/** All recipes, active and archived, sorted by name. */
export function useRecipes() {
  return useQuery({ queryKey: recipesKey, queryFn: fetchRecipes })
}

/** Saves a recipe via the save_recipe database function. Returns its id. */
async function saveRecipe(input: RecipeInput & { id?: string }): Promise<string> {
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
  return data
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
