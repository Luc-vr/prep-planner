// Dutch texts for the UI. The code itself uses the English domain terms.
import type { ContainerStatus } from '../domain/containers'
import { parseISODate } from '../domain/dates'
import type { IngredientUnit } from '../domain/ingredients'
import type { MealSlot } from '../domain/mealSlots'

export const mealSlotLabels: Record<MealSlot, string> = {
  breakfast: 'Ontbijt',
  lunch: 'Lunch',
  dinner: 'Diner',
}

export const unitLabels: Record<IngredientUnit, string> = { g: 'g', ml: 'ml', piece: 'stuks' }

export const containerStatusLabels: Record<ContainerStatus, string> = {
  planned: 'Gepland',
  in_stock: 'Op voorraad',
  eaten: 'Opgegeten',
  discarded: 'Weggegooid',
}

const dayFormat = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })
const longDayFormat = new Intl.DateTimeFormat('nl-NL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/** "ma 14 dec" */
export function formatDay(iso: string): string {
  return dayFormat.format(parseISODate(iso))
}

/** "maandag 14 december" */
export function formatLongDay(iso: string): string {
  return longDayFormat.format(parseISODate(iso))
}

/** "ma 14 dec · Lunch", or "Vrij" for a free container. */
export function formatPlace(date: string | null, mealSlot: MealSlot | null): string {
  return date && mealSlot ? `${formatDay(date)} · ${mealSlotLabels[mealSlot]}` : 'Vrij'
}
