import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { completeMealSlotSettings, type MealSlotSetting } from '../domain/mealSlots'
import { supabase } from './supabase'

/** The cache key for the meal slot settings. */
const mealSlotsKey = ['mealSlots']

async function fetchMealSlotSettings(): Promise<MealSlotSetting[]> {
  const { data, error } = await supabase.from('meal_slots').select('slot, enabled, time_of_day')
  if (error) throw error

  const saved = data.map((row) => ({
    slot: row.slot,
    enabled: row.enabled,
    // Postgres returns "HH:MM:SS"; the app works with "HH:MM".
    timeOfDay: row.time_of_day.slice(0, 5),
  }))
  return completeMealSlotSettings(saved)
}

async function saveMealSlotSettings(settings: MealSlotSetting[]): Promise<void> {
  // Upsert: insert a row for slots that have none yet, update the others.
  // user_id is filled in by its default, auth.uid().
  const rows = settings.map((setting) => ({
    slot: setting.slot,
    enabled: setting.enabled,
    time_of_day: setting.timeOfDay,
  }))
  const { error } = await supabase.from('meal_slots').upsert(rows, { onConflict: 'user_id,slot' })
  if (error) throw error
}

/** All meal slots in day order, with defaults for slots never saved. */
export function useMealSlotSettings() {
  return useQuery({ queryKey: mealSlotsKey, queryFn: fetchMealSlotSettings })
}

export function useSaveMealSlotSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveMealSlotSettings,
    // Mark the cached settings as stale, so every component that shows them refetches.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mealSlotsKey }),
  })
}
