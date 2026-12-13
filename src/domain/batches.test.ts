import { describe, expect, it } from 'vitest'
import { batchesAwaitingConfirmation, type Batch } from './batches'

function batch(id: string, cookDate: string, confirmedAt: string | null = null): Batch {
  return { id, recipeId: 'r', recipeName: 'Curry', cookDate, servings: 4, confirmedAt }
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
