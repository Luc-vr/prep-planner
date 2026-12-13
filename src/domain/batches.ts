export interface Batch {
  id: string
  recipeId: string
  recipeName: string
  cookDate: string
  servings: number
  /** ISO timestamp, or null while the cooking day is not confirmed. */
  confirmedAt: string | null
  /** The ingredients are on the shopping list already; they can be added only once. */
  addedToShoppingList: boolean
}

/** Batches whose cooking day has passed without being confirmed, oldest first. */
export function batchesAwaitingConfirmation(batches: readonly Batch[], today: string): Batch[] {
  return batches
    .filter((batch) => batch.confirmedAt === null && batch.cookDate < today)
    .sort((a, b) => a.cookDate.localeCompare(b.cookDate))
}

/** What confirming a batch does to its containers. */
export type ConfirmationChange =
  | { kind: 'same'; count: number }
  | { kind: 'fewer'; dropped: number }
  | { kind: 'more'; added: number }

/**
 * Compares the containers a batch has with the servings you actually made.
 * Fewer servings drop containers; more servings add free containers.
 */
export function confirmationChange(containerCount: number, servings: number): ConfirmationChange {
  if (!Number.isInteger(servings) || servings < 1) {
    throw new RangeError(`Servings must be a whole number of at least 1, got ${servings}`)
  }
  if (servings < containerCount) return { kind: 'fewer', dropped: containerCount - servings }
  if (servings > containerCount) return { kind: 'more', added: servings - containerCount }
  return { kind: 'same', count: servings }
}
