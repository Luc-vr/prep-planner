import { useQuery } from '@tanstack/react-query'
import type { Ingredient } from '../domain/ingredients'
import { supabase } from './supabase'

export const ingredientsKey = ['ingredients']

async function fetchIngredients(): Promise<Ingredient[]> {
  const { data, error } = await supabase.from('ingredients').select('id, name, unit').order('name')
  if (error) throw error
  return data
}

/** The fixed ingredient list, sorted by name. */
export function useIngredients() {
  return useQuery({ queryKey: ingredientsKey, queryFn: fetchIngredients })
}
