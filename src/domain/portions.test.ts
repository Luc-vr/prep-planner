import { describe, expect, it } from 'vitest'
import { toPerServing } from './portions'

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
