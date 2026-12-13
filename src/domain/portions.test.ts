import { describe, expect, it } from 'vitest'
import { formatAmount, forServings, parseServings, toEditableAmount, toPerServing } from './portions'

describe('toPerServing', () => {
  it('divides the amount by the number of servings', () => {
    expect(toPerServing(500, 4)).toBe(125)
  })

  it('handles fractions, such as 1 onion for 4 servings', () => {
    expect(toPerServing(1, 4)).toBe(0.25)
  })

  it('rejects zero or negative servings', () => {
    expect(() => toPerServing(100, 0)).toThrow(RangeError)
    expect(() => toPerServing(100, -2)).toThrow(RangeError)
  })
})

describe('forServings', () => {
  it('multiplies the amount per serving by the number of servings', () => {
    expect(forServings(125, 4)).toBe(500)
    expect(forServings(0.25, 6)).toBe(1.5)
  })

  it('rejects zero or negative servings', () => {
    expect(() => forServings(100, 0)).toThrow(RangeError)
    expect(() => forServings(100, -1)).toThrow(RangeError)
  })
})

describe('formatAmount', () => {
  it('shows pieces in quarters', () => {
    expect(formatAmount(0.25, 'piece')).toBe('¼')
    expect(formatAmount(0.5, 'piece')).toBe('½')
    expect(formatAmount(1, 'piece')).toBe('1')
    expect(formatAmount(1.75, 'piece')).toBe('1¾')
  })

  it('rounds pieces to the nearest quarter', () => {
    expect(formatAmount(1 / 3, 'piece')).toBe('¼')
    expect(formatAmount(2.4, 'piece')).toBe('2½')
  })

  it('shows at least a quarter piece', () => {
    expect(formatAmount(0.05, 'piece')).toBe('¼')
  })

  it('shows tablespoons and teaspoons in quarters, like pieces', () => {
    expect(formatAmount(1.5, 'tbsp')).toBe('1½')
    expect(formatAmount(1 / 3, 'tsp')).toBe('¼')
  })

  it('rounds grams and millilitres to whole numbers', () => {
    expect(formatAmount(166.666, 'g')).toBe('167')
    expect(formatAmount(1250, 'ml')).toBe('1.250')
  })

  it('keeps one decimal below 10, with a Dutch decimal comma', () => {
    expect(formatAmount(2.5, 'g')).toBe('2,5')
    expect(formatAmount(7.04, 'ml')).toBe('7')
  })

  it('uses the separators of the given locale', () => {
    expect(formatAmount(2.5, 'g', 'en-GB')).toBe('2.5')
    expect(formatAmount(1250, 'ml', 'en-GB')).toBe('1,250')
  })

  it('hides float noise from converting back and forth', () => {
    expect(formatAmount(forServings(toPerServing(500, 3), 3), 'g')).toBe('500')
  })
})

describe('toEditableAmount', () => {
  it('scales back to the entered servings without float noise', () => {
    expect(toEditableAmount(toPerServing(500, 3), 3)).toBe(500)
    expect(toEditableAmount(toPerServing(1, 3), 3)).toBe(1)
  })

  it('keeps real decimals', () => {
    expect(toEditableAmount(0.125, 2)).toBe(0.25)
  })
})

describe('parseServings', () => {
  it('reads a whole number of at least 1', () => {
    expect(parseServings('6')).toBe(6)
  })

  it('returns null for anything else', () => {
    for (const text of [null, '', '0', '-2', '1.5', 'abc', '3x']) {
      expect(parseServings(text)).toBeNull()
    }
  })
})
