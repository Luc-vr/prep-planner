import type { IngredientUnit } from './ingredients'

/** One row in the database: a manual item or one ingredient of a batch. */
export interface ShoppingItem {
  id: string
  /** Set for an ingredient, with its name and unit; null for free text. */
  ingredient: { id: string; name: string; unit: IngredientUnit } | null
  /** Free text, when there is no ingredient. */
  name: string | null
  amount: number | null
  checkedAt: string | null
}

/** One line on the list: all items for the same ingredient or text, added up. */
export interface ShoppingLine {
  key: string
  label: string
  unit: IngredientUnit | null
  /** The sum of the known amounts, or null when no item has an amount. */
  amount: number | null
  checked: boolean
  itemIds: string[]
}

/**
 * Adds up the items for the same ingredient (or the same free text, ignoring
 * case). Checked and unchecked items stay on separate lines. Unchecked lines
 * come first; within each part the lines are sorted by name.
 */
export function groupShoppingItems(items: readonly ShoppingItem[]): ShoppingLine[] {
  const lines = new Map<string, ShoppingLine>()
  for (const item of items) {
    const checked = item.checkedAt !== null
    const label = item.ingredient?.name ?? item.name?.trim() ?? ''
    const identity = item.ingredient ? `ingredient:${item.ingredient.id}` : `text:${label.toLowerCase()}`
    const key = `${identity}:${checked ? 'checked' : 'open'}`

    let line = lines.get(key)
    if (!line) {
      line = { key, label, unit: item.ingredient?.unit ?? null, amount: null, checked, itemIds: [] }
      lines.set(key, line)
    }
    if (item.amount !== null) line.amount = (line.amount ?? 0) + item.amount
    line.itemIds.push(item.id)
  }
  return [...lines.values()].sort(
    (a, b) => Number(a.checked) - Number(b.checked) || a.label.localeCompare(b.label),
  )
}

/**
 * The unchecked lines as plain text, one "- 500 g Rice" per line, to share or
 * copy. Formatting the amount is passed in, because it depends on the language.
 */
export function shoppingListText(
  lines: readonly ShoppingLine[],
  quantity: (amount: number, unit: IngredientUnit) => string,
): string {
  return lines
    .filter((line) => !line.checked)
    .map((line) =>
      line.amount !== null && line.unit ? `- ${quantity(line.amount, line.unit)} ${line.label}` : `- ${line.label}`,
    )
    .join('\n')
}

const dayInMs = 24 * 60 * 60 * 1000

/** Items checked off before this moment are removed from the list. */
export function checkedOffCutoff(now: Date): Date {
  return new Date(now.getTime() - dayInMs)
}
