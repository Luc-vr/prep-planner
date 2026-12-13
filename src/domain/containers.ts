import { daysBetween, parseISODate } from './dates'
import { MEAL_SLOTS, type MealSlot } from './mealSlots'

export type ContainerStatus = 'planned' | 'in_stock' | 'eaten' | 'discarded'

export interface Container {
  id: string
  batchId: string
  recipeId: string
  recipeName: string
  cookDate: string
  batchConfirmed: boolean
  status: ContainerStatus
  /** Both null for a free container. */
  scheduledDate: string | null
  mealSlot: MealSlot | null
  /** When it was last scheduled (ISO timestamp), or null when free. */
  scheduledAt: string | null
}

/** The moment of a meal: the date at the slot's time of day ("HH:MM"). */
export function mealTime(date: string, timeOfDay: string): Date {
  const [hours, minutes] = timeOfDay.split(':').map(Number)
  const moment = parseISODate(date)
  moment.setHours(hours, minutes)
  return moment
}

/**
 * The status to show. A scheduled container in stock counts as eaten once
 * the time of its meal slot has passed; this is derived, not stored.
 */
export function effectiveStatus(
  container: Container,
  slotTimes: Record<MealSlot, string>,
  now: Date,
): ContainerStatus {
  if (
    container.status === 'in_stock' &&
    container.scheduledDate !== null &&
    container.mealSlot !== null &&
    mealTime(container.scheduledDate, slotTimes[container.mealSlot]) <= now
  ) {
    return 'eaten'
  }
  return container.status
}

/**
 * How many days a cooked meal keeps in the fridge. One number for every
 * recipe until recipes get their own shelf life (V2); frozen containers keep
 * much longer, but the app does not know yet which ones are frozen.
 */
export const FRIDGE_DAYS = 3

/** The age of food cooked on `cookDate`: whole days, and whether it is past FRIDGE_DAYS. */
export function containerAge(cookDate: string, today: string): { days: number; old: boolean } {
  const days = daysBetween(cookDate, today)
  return { days, old: days > FRIDGE_DAYS }
}

export interface PrepStockGroup {
  recipeId: string
  recipeName: string
  total: number
  scheduled: number
  free: number
  /** Oldest cooking date first. */
  containers: Container[]
}

/** The prep stock per recipe: only containers that are in stock right now. */
export function summarizePrepStock(
  containers: readonly Container[],
  slotTimes: Record<MealSlot, string>,
  now: Date,
): PrepStockGroup[] {
  const groups = new Map<string, PrepStockGroup>()
  for (const container of containers) {
    if (effectiveStatus(container, slotTimes, now) !== 'in_stock') continue
    let group = groups.get(container.recipeId)
    if (!group) {
      group = {
        recipeId: container.recipeId,
        recipeName: container.recipeName,
        total: 0,
        scheduled: 0,
        free: 0,
        containers: [],
      }
      groups.set(container.recipeId, group)
    }
    group.total += 1
    if (container.scheduledDate === null) group.free += 1
    else group.scheduled += 1
    group.containers.push(container)
  }
  for (const group of groups.values()) {
    group.containers.sort((a, b) => a.cookDate.localeCompare(b.cookDate))
  }
  return [...groups.values()].sort((a, b) => a.recipeName.localeCompare(b.recipeName))
}

export interface CookDateGroup {
  cookDate: string
  /** Scheduled containers in the order they will be eaten, then the free ones. */
  containers: Container[]
}

/** Containers per cooking date, oldest cooking date first. */
export function groupByCookDate(containers: readonly Container[]): CookDateGroup[] {
  const groups = new Map<string, Container[]>()
  for (const container of containers) {
    const group = groups.get(container.cookDate) ?? []
    group.push(container)
    groups.set(container.cookDate, group)
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([cookDate, group]) => ({ cookDate, containers: group.sort(byMoment) }))
}

/** Earliest scheduled moment first; free containers last. */
function byMoment(a: Container, b: Container): number {
  if (a.scheduledDate === null) return b.scheduledDate === null ? 0 : 1
  if (b.scheduledDate === null) return -1
  return (
    a.scheduledDate.localeCompare(b.scheduledDate) ||
    slotIndex(a.mealSlot) - slotIndex(b.mealSlot)
  )
}

function slotIndex(slot: MealSlot | null): number {
  return slot === null ? MEAL_SLOTS.length : MEAL_SLOTS.indexOf(slot)
}

/**
 * Which containers to preselect when a batch yields `dropCount` fewer
 * servings: free containers first (dropping those changes no plan), then the
 * most recently scheduled ones.
 */
export function preselectDropped(containers: readonly Container[], dropCount: number): string[] {
  const order = [...containers].sort((a, b) => {
    if (a.scheduledAt === null) return b.scheduledAt === null ? 0 : -1
    if (b.scheduledAt === null) return 1
    return b.scheduledAt.localeCompare(a.scheduledAt)
  })
  return order.slice(0, Math.max(0, dropCount)).map((container) => container.id)
}
