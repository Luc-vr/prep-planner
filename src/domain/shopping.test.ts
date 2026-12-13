import { describe, expect, it } from 'vitest'
import { checkedOffCutoff, groupShoppingItems, shoppingListText, type ShoppingItem } from './shopping'

const rice = { id: 'rice', name: 'Rijst', unit: 'g' as const }

function item(overrides: Partial<ShoppingItem>): ShoppingItem {
  return { id: 'x', ingredient: null, name: null, amount: null, checkedAt: null, ...overrides }
}

describe('groupShoppingItems', () => {
  it('adds up the same ingredient', () => {
    const lines = groupShoppingItems([
      item({ id: '1', ingredient: rice, amount: 200 }),
      item({ id: '2', ingredient: rice, amount: 150 }),
    ])
    expect(lines).toEqual([
      { key: 'ingredient:rice:open', label: 'Rijst', unit: 'g', amount: 350, checked: false, itemIds: ['1', '2'] },
    ])
  })

  it('keeps checked and unchecked items apart, unchecked first', () => {
    const lines = groupShoppingItems([
      item({ id: '1', ingredient: rice, amount: 200, checkedAt: '2026-12-13T10:00:00Z' }),
      item({ id: '2', ingredient: rice, amount: 100 }),
    ])
    expect(lines.map((line) => [line.checked, line.amount])).toEqual([
      [false, 100],
      [true, 200],
    ])
  })

  it('groups free text ignoring case and has no amount without one', () => {
    const lines = groupShoppingItems([
      item({ id: '1', name: 'WC-papier' }),
      item({ id: '2', name: 'wc-papier ' }),
    ])
    expect(lines).toHaveLength(1)
    expect(lines[0].amount).toBeNull()
    expect(lines[0].itemIds).toEqual(['1', '2'])
  })

  it('sorts by name', () => {
    const lines = groupShoppingItems([item({ id: '1', name: 'Zout' }), item({ id: '2', ingredient: rice })])
    expect(lines.map((line) => line.label)).toEqual(['Rijst', 'Zout'])
  })
})

describe('checkedOffCutoff', () => {
  it('is one day before now', () => {
    expect(checkedOffCutoff(new Date('2026-12-13T12:00:00Z')).toISOString()).toBe('2026-12-12T12:00:00.000Z')
  })
})

describe('shoppingListText', () => {
  it('lists the unchecked lines with their amounts, one per line', () => {
    const lines = groupShoppingItems([
      item({ id: '1', ingredient: rice, amount: 350 }),
      item({ id: '2', name: 'Toiletpapier' }),
      item({ id: '3', name: 'Melk', checkedAt: '2026-12-13T10:00:00Z' }),
    ])
    const text = shoppingListText(lines, (amount, unit) => `${amount} ${unit}`)
    expect(text).toBe('- 350 g Rijst\n- Toiletpapier')
  })

  it('is empty when everything is checked off', () => {
    const lines = groupShoppingItems([item({ id: '1', name: 'Melk', checkedAt: '2026-12-13T10:00:00Z' })])
    expect(shoppingListText(lines, () => '')).toBe('')
  })
})
