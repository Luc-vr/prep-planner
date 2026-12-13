import { describe, expect, it } from 'vitest'
import { findIngredientByName, type Ingredient } from './ingredients'

const ingredients: Ingredient[] = [
  { id: '1', name: 'Ui', unit: 'piece' },
  { id: '2', name: 'Rijst', unit: 'g' },
]

describe('findIngredientByName', () => {
  it('finds an ingredient by its exact name', () => {
    expect(findIngredientByName(ingredients, 'Rijst')?.id).toBe('2')
  })

  it('ignores case and surrounding spaces', () => {
    expect(findIngredientByName(ingredients, '  ui ')?.id).toBe('1')
  })

  it('returns undefined for an unknown or empty name', () => {
    expect(findIngredientByName(ingredients, 'Kip')).toBeUndefined()
    expect(findIngredientByName(ingredients, '   ')).toBeUndefined()
  })
})
