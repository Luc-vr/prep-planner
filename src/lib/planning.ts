import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import type { Batch } from '../domain/batches'
import type { Container } from '../domain/containers'
import { addDays } from '../domain/dates'
import type { MealSlot } from '../domain/mealSlots'
import { supabase } from './supabase'

export const batchesKey = ['batches']
export const containersKey = ['containers']
/** Defined here too so planning changes can refresh the shopping list. */
export const shoppingItemsKey = ['shoppingItems']

/** Planning changes touch batches, containers and sometimes the shopping list. */
function invalidatePlanning(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: batchesKey })
  void queryClient.invalidateQueries({ queryKey: containersKey })
  void queryClient.invalidateQueries({ queryKey: shoppingItemsKey })
}

// ---------- Reading ----------

const containerColumns = `id, status, scheduled_date, meal_slot, scheduled_at, batch_id,
  batches (cook_date, confirmed_at, recipe_id, recipes (name))`

interface ContainerRow {
  id: string
  status: Container['status']
  scheduled_date: string | null
  meal_slot: MealSlot | null
  scheduled_at: string | null
  batch_id: string
  batches: { cook_date: string; confirmed_at: string | null; recipe_id: string; recipes: { name: string } }
}

function toContainer(row: ContainerRow): Container {
  return {
    id: row.id,
    batchId: row.batch_id,
    recipeId: row.batches.recipe_id,
    recipeName: row.batches.recipes.name,
    cookDate: row.batches.cook_date,
    batchConfirmed: row.batches.confirmed_at !== null,
    status: row.status,
    scheduledDate: row.scheduled_date,
    mealSlot: row.meal_slot,
    scheduledAt: row.scheduled_at,
  }
}

/** Containers scheduled between two dates (inclusive), except discarded ones. */
export function useScheduledContainers(from: string, to: string) {
  return useQuery({
    queryKey: [...containersKey, 'scheduled', from, to],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('containers')
        .select(containerColumns)
        .gte('scheduled_date', from)
        .lte('scheduled_date', to)
        .neq('status', 'discarded')
      if (error) throw error
      return data.map(toContainer)
    },
  })
}

/**
 * Containers that may still be eaten: planned or in stock, free or scheduled
 * from yesterday on. Older scheduled ones have been eaten by now.
 */
export function useOpenContainers(today: string) {
  const yesterday = addDays(today, -1)
  return useQuery({
    queryKey: [...containersKey, 'open', yesterday],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('containers')
        .select(containerColumns)
        .in('status', ['planned', 'in_stock'])
        .or(`scheduled_date.is.null,scheduled_date.gte.${yesterday}`)
      if (error) throw error
      return data.map(toContainer)
    },
  })
}

export function useBatchContainers(batchId: string) {
  return useQuery({
    queryKey: [...containersKey, 'batch', batchId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('containers')
        .select(containerColumns)
        .eq('batch_id', batchId)
      if (error) throw error
      return data.map(toContainer)
    },
  })
}

const batchColumns = 'id, recipe_id, cook_date, servings, confirmed_at, added_to_shopping_list_at, recipes (name)'

interface BatchRow {
  id: string
  recipe_id: string
  cook_date: string
  servings: number
  confirmed_at: string | null
  added_to_shopping_list_at: string | null
  recipes: { name: string }
}

function toBatch(row: BatchRow): Batch {
  return {
    id: row.id,
    recipeId: row.recipe_id,
    recipeName: row.recipes.name,
    cookDate: row.cook_date,
    servings: row.servings,
    confirmedAt: row.confirmed_at,
    addedToShoppingList: row.added_to_shopping_list_at !== null,
  }
}

/** Batches cooked between two dates (inclusive). */
export function useBatchesInRange(from: string, to: string) {
  return useQuery({
    queryKey: [...batchesKey, 'range', from, to],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('batches')
        .select(batchColumns)
        .gte('cook_date', from)
        .lte('cook_date', to)
      if (error) throw error
      return data.map(toBatch)
    },
  })
}

export function useUnconfirmedBatches() {
  return useQuery({
    queryKey: [...batchesKey, 'unconfirmed'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('batches')
        .select(batchColumns)
        .is('confirmed_at', null)
      if (error) throw error
      return data.map(toBatch)
    },
  })
}

// ---------- Batches ----------

export interface PlanBatchVariables {
  recipeId: string
  cookDate: string
  servings: number
  /** One entry per scheduled serving; the rest become free containers. */
  schedule: { date: string; mealSlot: MealSlot }[]
  addToShoppingList: boolean
}

export function usePlanBatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: PlanBatchVariables) => {
      const { data: batchId, error } = await supabase.rpc('plan_batch', {
        p_recipe_id: input.recipeId,
        p_cook_date: input.cookDate,
        p_servings: input.servings,
        p_schedule: input.schedule.map((item) => ({ date: item.date, meal_slot: item.mealSlot })),
      })
      if (error) throw error
      if (input.addToShoppingList) await addBatchToShoppingList(batchId)
      return batchId
    },
    onSuccess: () => invalidatePlanning(queryClient),
  })
}

/** Adds the ingredients of a batch (x servings) to the shopping list, once per batch. */
export async function addBatchToShoppingList(batchId: string): Promise<void> {
  const { error } = await supabase.rpc('add_batch_to_shopping_list', { p_batch_id: batchId })
  if (error) throw error
}

export function useAddBatchToShoppingList() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addBatchToShoppingList,
    onSuccess: () => invalidatePlanning(queryClient),
  })
}

export function useUpdateBatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { id: string; cookDate: string; servings: number }) => {
      const { error } = await supabase.rpc('update_batch', {
        p_batch_id: input.id,
        p_cook_date: input.cookDate,
        p_servings: input.servings,
      })
      if (error) throw error
    },
    onSuccess: () => invalidatePlanning(queryClient),
  })
}

export function useCancelBatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (batchId: string) => {
      const { error } = await supabase.rpc('cancel_batch', { p_batch_id: batchId })
      if (error) throw error
    },
    onSuccess: () => invalidatePlanning(queryClient),
  })
}

export function useConfirmBatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { id: string; servings: number; droppedIds: string[] }) => {
      const { error } = await supabase.rpc('confirm_batch', {
        p_batch_id: input.id,
        p_servings: input.servings,
        p_dropped: input.droppedIds,
      })
      if (error) throw error
    },
    onSuccess: () => invalidatePlanning(queryClient),
  })
}

// ---------- Containers ----------

type ContainerUpdate = {
  status?: Container['status']
  scheduled_date?: string | null
  meal_slot?: MealSlot | null
  scheduled_at?: string | null
}

async function updateContainer(id: string, changes: ContainerUpdate): Promise<void> {
  const { error } = await supabase.from('containers').update(changes).eq('id', id)
  if (error) throw error
}

/** One mutation for every change to a single container. */
export type ContainerChange =
  | { kind: 'schedule'; id: string; date: string; mealSlot: MealSlot }
  | { kind: 'unschedule'; id: string }
  | { kind: 'discard'; id: string }
  | { kind: 'eaten'; id: string }

export function useChangeContainer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (change: ContainerChange) => {
      switch (change.kind) {
        case 'schedule':
          return updateContainer(change.id, {
            scheduled_date: change.date,
            meal_slot: change.mealSlot,
            scheduled_at: new Date().toISOString(),
          })
        case 'unschedule':
          // Back in stock as a free container, also after it counted as eaten.
          return updateContainer(change.id, {
            scheduled_date: null,
            meal_slot: null,
            scheduled_at: null,
          })
        case 'discard':
          return updateContainer(change.id, { status: 'discarded' })
        case 'eaten':
          return updateContainer(change.id, { status: 'eaten' })
      }
    },
    onSuccess: () => invalidatePlanning(queryClient),
  })
}

/** Manual stock correction: one extra free container in an existing batch. */
export function useAddStockContainer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (batchId: string) => {
      const { error } = await supabase
        .from('containers')
        .insert({ batch_id: batchId, status: 'in_stock' })
      if (error) throw error
    },
    onSuccess: () => invalidatePlanning(queryClient),
  })
}
