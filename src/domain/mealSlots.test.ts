import { describe, expect, it } from 'vitest'
import { completeMealSlotSettings, DEFAULT_MEAL_SLOT_SETTINGS } from './mealSlots'

describe('completeMealSlotSettings', () => {
  it('returns the defaults when nothing is saved', () => {
    expect(completeMealSlotSettings([])).toEqual([
      DEFAULT_MEAL_SLOT_SETTINGS.breakfast,
      DEFAULT_MEAL_SLOT_SETTINGS.lunch,
      DEFAULT_MEAL_SLOT_SETTINGS.dinner,
    ])
  })

  it('uses saved settings and fills in the missing slots', () => {
    const dinner = { slot: 'dinner' as const, enabled: false, timeOfDay: '19:00' }

    expect(completeMealSlotSettings([dinner])).toEqual([
      DEFAULT_MEAL_SLOT_SETTINGS.breakfast,
      DEFAULT_MEAL_SLOT_SETTINGS.lunch,
      dinner,
    ])
  })

  it('always returns the slots in day order', () => {
    const saved = [
      { slot: 'dinner' as const, enabled: true, timeOfDay: '18:00' },
      { slot: 'breakfast' as const, enabled: true, timeOfDay: '07:00' },
    ]

    expect(completeMealSlotSettings(saved).map((setting) => setting.slot)).toEqual([
      'breakfast',
      'lunch',
      'dinner',
    ])
  })
})
