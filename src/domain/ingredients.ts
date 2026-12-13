/** Matches the ingredient_unit enum in the database. */
export type IngredientUnit = 'g' | 'ml' | 'piece' | 'tbsp' | 'tsp'

export interface Ingredient {
  id: string
  name: string
  unit: IngredientUnit
}

/**
 * Finds an ingredient by name, ignoring case and surrounding spaces, the same
 * way the database treats ingredient names as unique.
 */
export function findIngredientByName<T extends { name: string }>(
  ingredients: readonly T[],
  name: string,
): T | undefined {
  const key = name.trim().toLowerCase()
  if (key === '') return undefined
  return ingredients.find((ingredient) => ingredient.name.toLowerCase() === key)
}
