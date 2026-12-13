// Dutch texts for the UI. The code itself uses the English domain terms.
import type { ContainerStatus } from '../domain/containers'
import { parseISODate } from '../domain/dates'
import { formatAmount } from '../domain/portions'
import type { IngredientUnit } from '../domain/ingredients'
import type { MealSlot } from '../domain/mealSlots'

export const mealSlotLabels: Record<MealSlot, string> = {
  breakfast: 'Ontbijt',
  lunch: 'Lunch',
  dinner: 'Diner',
}

export const unitLabels: Record<IngredientUnit, string> = {
  g: 'g',
  ml: 'ml',
  piece: 'stuks',
  tbsp: 'el',
  tsp: 'tl',
}

/** "75 g", "1½ el", or just "¼" for pieces. */
export function formatQuantity(amount: number, unit: IngredientUnit): string {
  const formatted = formatAmount(amount, unit)
  return unit === 'piece' ? formatted : `${formatted} ${unitLabels[unit]}`
}

export const containerStatusLabels: Record<ContainerStatus, string> = {
  planned: 'Gepland',
  in_stock: 'Op voorraad',
  eaten: 'Opgegeten',
  discarded: 'Weggegooid',
}

const dayFormat = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })
const weekdayFormat = new Intl.DateTimeFormat('nl-NL', { weekday: 'short' })
const shortMonthFormat = new Intl.DateTimeFormat('nl-NL', { month: 'short' })
const monthFormat = new Intl.DateTimeFormat('nl-NL', { month: 'long' })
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

/** "ma" */
export function formatWeekday(iso: string): string {
  return weekdayFormat.format(parseISODate(iso))
}

/** "14–20 dec", or "28 dec – 3 jan" when the week spans two months. */
export function formatWeekRange(monday: string, sunday: string): string {
  const start = parseISODate(monday)
  const end = parseISODate(sunday)
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${shortMonthFormat.format(end)}`
  }
  return `${start.getDate()} ${shortMonthFormat.format(start)} – ${end.getDate()} ${shortMonthFormat.format(end)}`
}

/** "December", or "December – januari" when the dates span more than one month. */
export function formatMonths(first: string, last: string): string {
  const from = monthFormat.format(parseISODate(first))
  const to = monthFormat.format(parseISODate(last))
  const text = from === to ? from : `${from} – ${to}`
  return text.charAt(0).toUpperCase() + text.slice(1)
}
