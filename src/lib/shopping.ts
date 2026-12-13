import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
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

/**
 * Changes the cached list right away, before the server answers, so a tap in
 * the shop shows at once even on a slow connection (an "optimistic update").
 * Returns the old list, so onError can put it back if the server says no.
 */
async function changeCachedItems(
  queryClient: QueryClient,
  change: (items: ShoppingItem[]) => ShoppingItem[],
): Promise<{ previous: ShoppingItem[] | undefined }> {
  // Stop a refetch that is underway, or it would overwrite our change with old data.
  await queryClient.cancelQueries({ queryKey: shoppingItemsKey })
  const previous = queryClient.getQueryData<ShoppingItem[]>(shoppingItemsKey)
  if (previous) queryClient.setQueryData(shoppingItemsKey, change(previous))
  return { previous }
}

/** The shared options of the optimistic mutations below. */
function optimisticCallbacks(queryClient: QueryClient) {
  return {
    onError: (_error: Error, _variables: unknown, context: { previous: ShoppingItem[] | undefined } | undefined) => {
      if (context?.previous) queryClient.setQueryData(shoppingItemsKey, context.previous)
    },
    // Success or not, fetch the real list afterwards.
    onSettled: () => queryClient.invalidateQueries({ queryKey: shoppingItemsKey }),
  }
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
    onMutate: ({ ids, checked }) => {
      const checkedAt = checked ? new Date().toISOString() : null
      return changeCachedItems(queryClient, (items) =>
        items.map((item) => (ids.includes(item.id) ? { ...item, checkedAt } : item)),
      )
    },
    ...optimisticCallbacks(queryClient),
  })
}

export function useDeleteShoppingItems() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.from('shopping_items').delete().in('id', ids)
      if (error) throw error
    },
    onMutate: (ids) => changeCachedItems(queryClient, (items) => items.filter((item) => !ids.includes(item.id))),
    ...optimisticCallbacks(queryClient),
  })
}
