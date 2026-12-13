import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkedOffCutoff, type ShoppingItem } from '../domain/shopping'
import { shoppingItemsKey } from './planning'
import { supabase } from './supabase'

async function fetchShoppingItems(): Promise<ShoppingItem[]> {
  // Checked-off items disappear one day after being checked off. Removing
  // them while loading the list needs no scheduled job.
  const { error: cleanupError } = await supabase
    .from('shopping_items')
    .delete()
    .lt('checked_at', checkedOffCutoff(new Date()).toISOString())
  if (cleanupError) throw cleanupError

  const { data, error } = await supabase
    .from('shopping_items')
    .select('id, name, amount, checked_at, ingredients (id, name, unit)')
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    ingredient: row.ingredients,
    name: row.name,
    amount: row.amount,
    checkedAt: row.checked_at,
  }))
}

export function useShoppingItems() {
  return useQuery({ queryKey: shoppingItemsKey, queryFn: fetchShoppingItems })
}

export function useAddShoppingItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { ingredientId: string | null; name: string; amount: number | null }) => {
      const { error } = await supabase
        .from('shopping_items')
        .insert(
          input.ingredientId
            ? { ingredient_id: input.ingredientId, amount: input.amount }
            : { name: input.name, amount: input.amount },
        )
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shoppingItemsKey }),
  })
}

/** Check or uncheck all items of a line at once. */
export function useSetChecked() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ ids, checked }: { ids: string[]; checked: boolean }) => {
      const { error } = await supabase
        .from('shopping_items')
        .update({ checked_at: checked ? new Date().toISOString() : null })
        .in('id', ids)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shoppingItemsKey }),
  })
}

export function useDeleteShoppingItems() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.from('shopping_items').delete().in('id', ids)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shoppingItemsKey }),
  })
}
