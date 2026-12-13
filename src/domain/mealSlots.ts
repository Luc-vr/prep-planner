export type MealSlot = 'breakfast' | 'lunch' | 'dinner'

/** All meal slots, in the order they happen during the day. */
export const MEAL_SLOTS: readonly MealSlot[] = ['breakfast', 'lunch', 'dinner']

export interface MealSlotSetting {
  slot: MealSlot
  enabled: boolean
  /** Time of day as "HH:MM", e.g. "18:30". */
  timeOfDay: string
}

/** Used for a slot the user has not saved settings for yet. */
export const DEFAULT_MEAL_SLOT_SETTINGS: Record<MealSlot, MealSlotSetting> = {
  breakfast: { slot: 'breakfast', enabled: true, timeOfDay: '08:00' },
  lunch: { slot: 'lunch', enabled: true, timeOfDay: '12:30' },
  dinner: { slot: 'dinner', enabled: true, timeOfDay: '18:30' },
}

/**
 * Returns a setting for every meal slot, in day order. Saved settings win;
 * missing slots get their default.
 */
export function completeMealSlotSettings(saved: readonly MealSlotSetting[]): MealSlotSetting[] {
  return MEAL_SLOTS.map(
    (slot) => saved.find((setting) => setting.slot === slot) ?? DEFAULT_MEAL_SLOT_SETTINGS[slot],
  )
}
