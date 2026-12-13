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

/** The time of day per meal slot, e.g. { breakfast: '08:00', ... }. */
export function slotTimesOf(settings: readonly MealSlotSetting[]): Record<MealSlot, string> {
  const complete = completeMealSlotSettings(settings)
  return {
    breakfast: complete[0].timeOfDay,
    lunch: complete[1].timeOfDay,
    dinner: complete[2].timeOfDay,
  }
}

/**
 * The meal slot to preselect when adding a meal: dinner, or the last enabled
 * slot of the day when dinner is turned off.
 */
export function defaultMealSlot(enabled: readonly MealSlot[]): MealSlot {
  if (enabled.includes('dinner')) return 'dinner'
  return enabled.at(-1) ?? 'dinner'
}
