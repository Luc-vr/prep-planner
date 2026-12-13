export interface Batch {
  id: string
  recipeId: string
  recipeName: string
  cookDate: string
  servings: number
  /** ISO timestamp, or null while the cooking day is not confirmed. */
  confirmedAt: string | null
}

/** Batches whose cooking day has passed without being confirmed, oldest first. */
export function batchesAwaitingConfirmation(batches: readonly Batch[], today: string): Batch[] {
  return batches
    .filter((batch) => batch.confirmedAt === null && batch.cookDate < today)
    .sort((a, b) => a.cookDate.localeCompare(b.cookDate))
}
