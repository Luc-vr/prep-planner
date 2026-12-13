import type { IngredientUnit } from './ingredients'

function assertValidServings(servings: number) {
  if (!Number.isFinite(servings) || servings <= 0) {
    throw new RangeError(`Servings must be greater than 0, got ${servings}`)
  }
}

/**
 * Converts an amount from a recipe for `servings` servings to a single serving.
 * Recipes are stored per serving (see docs/spec.md: "Entering recipes").
 */
export function toPerServing(amount: number, servings: number): number {
  assertValidServings(servings)
  return amount / servings
}

/** Converts an amount for a single serving to an amount for `servings` servings. */
export function forServings(amountPerServing: number, servings: number): number {
  assertValidServings(servings)
  return amountPerServing * servings
}

/**
 * The amount to show in an input when editing a recipe: scaled back to the
 * entered servings and rounded to 3 decimals, which hides float noise such as
 * 499.99999999999994 without losing real precision.
 */
export function toEditableAmount(amountPerServing: number, servings: number): number {
  return Math.round(forServings(amountPerServing, servings) * 1000) / 1000
}

const quarterGlyphs = ['', '¼', '½', '¾']

const decimalFormat = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 })
const wholeFormat = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 0 })

/**
 * Formats an amount for display, without the unit. Only display is rounded;
 * stored amounts stay exact.
 * - Pieces are rounded to the nearest quarter ("¼", "1½"), with ¼ as the minimum.
 * - Grams and millilitres are whole numbers, with one decimal below 10 ("2,5").
 */
export function formatAmount(amount: number, unit: IngredientUnit): string {
  if (unit === 'piece') {
    const quarters = Math.max(1, Math.round(amount * 4))
    const whole = Math.floor(quarters / 4)
    return `${whole > 0 ? whole : ''}${quarterGlyphs[quarters % 4]}`
  }
  return amount < 10 ? decimalFormat.format(amount) : wholeFormat.format(amount)
}

/** Formats an amount with its unit: "75 g", "250 ml", or just "¼" for pieces. */
export function formatQuantity(amount: number, unit: IngredientUnit): string {
  const formatted = formatAmount(amount, unit)
  return unit === 'piece' ? formatted : `${formatted} ${unit}`
}
