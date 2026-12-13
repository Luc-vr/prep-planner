import { describe, expect, it } from 'vitest'
import { batchesAwaitingConfirmation, confirmationChange, planAgainDate, type Batch } from './batches'

function batch(id: string, cookDate: string, confirmedAt: string | null = null): Batch {
  return { id, recipeId: 'r', recipeName: 'Curry', cookDate, servings: 4, confirmedAt, addedToShoppingList: false }
}

describe('batchesAwaitingConfirmation', () => {
  it('returns unconfirmed batches before today, oldest first', () => {
    const batches = [
      batch('today', '2026-12-13'),
      batch('late', '2026-12-12'),
      batch('done', '2026-12-10', '2026-12-10T18:00:00Z'),
      batch('early', '2026-12-08'),
    ]
    expect(batchesAwaitingConfirmation(batches, '2026-12-13').map((b) => b.id)).toEqual([
      'early',
      'late',
    ])
  })
})

describe('confirmationChange', () => {
  it('keeps every container when the servings match', () => {
    expect(confirmationChange(6, 6)).toEqual({ kind: 'same', count: 6 })
  })

  it('drops containers when fewer servings were made', () => {
    expect(confirmationChange(6, 4)).toEqual({ kind: 'fewer', dropped: 2 })
  })

  it('adds containers when more servings were made', () => {
    expect(confirmationChange(4, 7)).toEqual({ kind: 'more', added: 3 })
  })

  it('rejects servings below 1 or with decimals', () => {
    expect(() => confirmationChange(4, 0)).toThrow(RangeError)
    expect(() => confirmationChange(4, 2.5)).toThrow(RangeError)
    expect(() => confirmationChange(4, Number.NaN)).toThrow(RangeError)
  })
})

describe('planAgainDate', () => {
  it('suggests a week after the last cooking date', () => {
    expect(planAgainDate({ cookDate: '2026-12-10' }, '2026-12-13')).toBe('2026-12-17')
  })

  it('suggests today when a week later has already passed', () => {
    expect(planAgainDate({ cookDate: '2026-11-01' }, '2026-12-13')).toBe('2026-12-13')
  })
})
