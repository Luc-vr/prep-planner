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
/**
 * A number of servings from text, such as a URL parameter: a whole number of
 * at least 1, or null when the text is not one.
 */
export function parseServings(text: string | null): number | null {
  if (text === null || !/^\d+$/.test(text)) return null
  const servings = Number(text)
  return servings >= 1 ? servings : null
}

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

/** Units you count rather than weigh: shown in quarters, like ¼ onion or ½ tsp. */
const countedUnits: ReadonlySet<IngredientUnit> = new Set(['piece', 'tbsp', 'tsp'])

// Creating an Intl.NumberFormat is relatively slow, so keep one per locale and precision.
const numberFormats = new Map<string, Intl.NumberFormat>()

function numberFormat(locale: string, fractionDigits: number): Intl.NumberFormat {
  const key = `${locale}/${fractionDigits}`
  let format = numberFormats.get(key)
  if (!format) {
    format = new Intl.NumberFormat(locale, { maximumFractionDigits: fractionDigits })
    numberFormats.set(key, format)
  }
  return format
}

/**
 * Formats an amount for display, without the unit. Only display is rounded;
 * stored amounts stay exact.
 * - Pieces, tablespoons and teaspoons are rounded to the nearest quarter
 *   ("¼", "1½"), with ¼ as the minimum.
 * - Grams and millilitres are whole numbers, with one decimal below 10
 *   ("2,5" in Dutch, "2.5" in English).
 */
export function formatAmount(amount: number, unit: IngredientUnit, locale = 'nl-NL'): string {
  if (countedUnits.has(unit)) {
    const quarters = Math.max(1, Math.round(amount * 4))
    const whole = Math.floor(quarters / 4)
    return `${whole > 0 ? whole : ''}${quarterGlyphs[quarters % 4]}`
  }
  return numberFormat(locale, amount < 10 ? 1 : 0).format(amount)
}
