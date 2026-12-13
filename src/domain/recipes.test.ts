import { describe, expect, it } from 'vitest'
import {
  findDuplicateIngredientName,
  searchRecipes,
  toRecipeInput,
  type RecipeFormValues,
} from './recipes'

const values: RecipeFormValues = {
  name: '  Curry ',
  servings: 4,
  ingredients: [
    { name: ' Rijst ', unit: 'g', amount: 300 },
    { name: 'ui', unit: 'g', amount: 1 },
  ],
  steps: [' Kook de rijst ', '', '   ', 'Snijd de ui'],
}

describe('toRecipeInput', () => {
  it('trims the name and keeps the number of servings', () => {
    const input = toRecipeInput(values, [])
    expect(input.name).toBe('Curry')
    expect(input.servings).toBe(4)
  })

  it('converts the amounts to one serving', () => {
    const input = toRecipeInput(values, [])
    expect(input.ingredients.map((item) => item.amountPerServing)).toEqual([75, 0.25])
  })

  it('uses the unit of an existing ingredient', () => {
    const input = toRecipeInput(values, [{ name: 'Ui', unit: 'piece' }])
    expect(input.ingredients[1]).toEqual({ name: 'ui', unit: 'piece', amountPerServing: 0.25 })
  })

  it('keeps the chosen unit for a new ingredient', () => {
    expect(toRecipeInput(values, []).ingredients[0].unit).toBe('g')
  })

  it('drops empty steps and trims the others', () => {
    expect(toRecipeInput(values, []).steps).toEqual(['Kook de rijst', 'Snijd de ui'])
  })
})

describe('searchRecipes', () => {
  const recipes = [{ name: 'Kip curry' }, { name: 'Chili con carne' }, { name: 'Overnight oats' }]

  it('keeps everything for an empty search', () => {
    expect(searchRecipes(recipes, '  ')).toEqual(recipes)
  })

  it('matches part of the name, ignoring case and spaces', () => {
    expect(searchRecipes(recipes, ' CUR ')).toEqual([{ name: 'Kip curry' }])
    expect(searchRecipes(recipes, 'c')).toHaveLength(2)
  })

  it('returns nothing when no name matches', () => {
    expect(searchRecipes(recipes, 'lasagne')).toEqual([])
  })
})

describe('findDuplicateIngredientName', () => {
  it('returns null when every name is different', () => {
    expect(findDuplicateIngredientName([{ name: 'Ui' }, { name: 'Rijst' }])).toBeNull()
  })

  it('finds a duplicate, ignoring case and spaces', () => {
    expect(findDuplicateIngredientName([{ name: 'Ui' }, { name: 'Rijst' }, { name: ' ui ' }])).toBe(
      'ui',
    )
  })
})
