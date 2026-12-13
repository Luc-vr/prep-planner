/**
 * Converts an amount from a recipe for `servings` servings to a single serving.
 * Recipes are stored per serving (see spec: "Recepten invoeren").
 */
export function toPerServing(amount: number, servings: number): number {
  if (!Number.isFinite(servings) || servings <= 0) {
    throw new RangeError(`Servings must be greater than 0, got ${servings}`)
  }
  return amount / servings
}
