import { describe, expect, it } from 'vitest'
import {
  containerAge,
  effectiveStatus,
  groupByCookDate,
  preselectDropped,
  summarizePrepStock,
  type Container,
} from './containers'

const slotTimes = { breakfast: '08:00', lunch: '12:30', dinner: '18:30' }

function container(overrides: Partial<Container>): Container {
  return {
    id: 'c',
    batchId: 'b',
    recipeId: 'curry',
    recipeName: 'Curry',
    cookDate: '2026-12-10',
    batchConfirmed: true,
    status: 'in_stock',
    scheduledDate: null,
    mealSlot: null,
    scheduledAt: null,
    ...overrides,
  }
}

describe('effectiveStatus', () => {
  const lunchOn13th = { scheduledDate: '2026-12-13', mealSlot: 'lunch' as const, scheduledAt: 'x' }

  it('counts a scheduled container as eaten after its meal time', () => {
    const now = new Date(2026, 11, 13, 12, 30)
    expect(effectiveStatus(container(lunchOn13th), slotTimes, now)).toBe('eaten')
  })

  it('keeps it in stock before its meal time', () => {
    const now = new Date(2026, 11, 13, 12, 29)
    expect(effectiveStatus(container(lunchOn13th), slotTimes, now)).toBe('in_stock')
  })

  it('never marks free or unconfirmed containers as eaten', () => {
    const now = new Date(2027, 0, 1)
    expect(effectiveStatus(container({}), slotTimes, now)).toBe('in_stock')
    expect(effectiveStatus(container({ ...lunchOn13th, status: 'planned' }), slotTimes, now)).toBe(
      'planned',
    )
  })
})

describe('summarizePrepStock', () => {
  it('counts the containers in stock per recipe', () => {
    const now = new Date(2026, 11, 13, 9, 0)
    const containers = [
      container({ id: '1', cookDate: '2026-12-11' }),
      container({ id: '2', cookDate: '2026-12-09', scheduledDate: '2026-12-14', mealSlot: 'dinner', scheduledAt: 'x' }),
      // Eaten: lunch yesterday.
      container({ id: '3', scheduledDate: '2026-12-12', mealSlot: 'lunch', scheduledAt: 'x' }),
      container({ id: '4', status: 'discarded' }),
      container({ id: '5', status: 'planned' }),
      container({ id: '6', recipeId: 'chili', recipeName: 'Chili' }),
    ]

    const groups = summarizePrepStock(containers, slotTimes, now)

    expect(groups.map((g) => [g.recipeName, g.total, g.scheduled, g.free])).toEqual([
      ['Chili', 1, 0, 1],
      ['Curry', 2, 1, 1],
    ])
    expect(groups[1].containers.map((c) => c.id)).toEqual(['2', '1'])
  })
})

describe('preselectDropped', () => {
  it('prefers free containers, then the most recently scheduled', () => {
    const containers = [
      container({ id: 'old', scheduledDate: '2026-12-14', mealSlot: 'lunch', scheduledAt: '2026-12-01T10:00:00Z' }),
      container({ id: 'new', scheduledDate: '2026-12-15', mealSlot: 'lunch', scheduledAt: '2026-12-05T10:00:00Z' }),
      container({ id: 'free' }),
    ]
    expect(preselectDropped(containers, 2)).toEqual(['free', 'new'])
    expect(preselectDropped(containers, 0)).toEqual([])
  })
})

describe('groupByCookDate', () => {
  it('groups per cooking date, oldest first', () => {
    const groups = groupByCookDate([
      container({ id: 'new', cookDate: '2026-12-12' }),
      container({ id: 'old', cookDate: '2026-12-10' }),
      container({ id: 'new2', cookDate: '2026-12-12' }),
    ])
    expect(groups.map((group) => group.cookDate)).toEqual(['2026-12-10', '2026-12-12'])
    expect(groups[1].containers.map((c) => c.id)).toEqual(['new', 'new2'])
  })

  it('orders scheduled containers by date and meal slot, free ones last', () => {
    const groups = groupByCookDate([
      container({ id: 'free' }),
      container({ id: 'dinner14', scheduledDate: '2026-12-14', mealSlot: 'dinner' }),
      container({ id: 'lunch14', scheduledDate: '2026-12-14', mealSlot: 'lunch' }),
      container({ id: 'lunch13', scheduledDate: '2026-12-13', mealSlot: 'lunch' }),
    ])
    expect(groups[0].containers.map((c) => c.id)).toEqual(['lunch13', 'lunch14', 'dinner14', 'free'])
  })
})

describe('containerAge', () => {
  it('counts days since cooking and is old after the fridge days', () => {
    expect(containerAge('2026-12-13', '2026-12-13')).toEqual({ days: 0, old: false })
    expect(containerAge('2026-12-10', '2026-12-13')).toEqual({ days: 3, old: false })
    expect(containerAge('2026-12-09', '2026-12-13')).toEqual({ days: 4, old: true })
  })
})
