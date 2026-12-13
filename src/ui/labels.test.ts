import { describe, expect, it } from 'vitest'
import { formatQuantity } from './labels'

describe('formatQuantity', () => {
  it('adds the unit for grams and millilitres', () => {
    expect(formatQuantity(75, 'g')).toBe('75 g')
    expect(formatQuantity(2.5, 'ml')).toBe('2,5 ml')
  })

  it('adds the Dutch label for tablespoons and teaspoons', () => {
    expect(formatQuantity(1.5, 'tbsp')).toBe('1½ el')
    expect(formatQuantity(0.25, 'tsp')).toBe('¼ tl')
  })

  it('shows pieces without a unit', () => {
    expect(formatQuantity(0.25, 'piece')).toBe('¼')
  })
})
