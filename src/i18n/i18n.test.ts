import { describe, expect, it } from 'vitest'
import { en } from './en'
import { createFormat } from './format'
import { parseLanguage } from './language'
import { nl } from './nl'

describe('parseLanguage', () => {
  it('accepts the supported languages', () => {
    expect(parseLanguage('nl')).toBe('nl')
    expect(parseLanguage('en')).toBe('en')
  })

  it('falls back to Dutch for anything else', () => {
    expect(parseLanguage(null)).toBe('nl')
    expect(parseLanguage('de')).toBe('nl')
  })
})

describe('format.quantity', () => {
  const dutch = createFormat('nl', nl)
  const english = createFormat('en', en)

  it('adds the unit for grams and millilitres', () => {
    expect(dutch.quantity(75, 'g')).toBe('75 g')
    expect(dutch.quantity(2.5, 'ml')).toBe('2,5 ml')
    expect(english.quantity(2.5, 'ml')).toBe('2.5 ml')
  })

  it('adds the label for tablespoons and teaspoons in the chosen language', () => {
    expect(dutch.quantity(1.5, 'tbsp')).toBe('1½ el')
    expect(dutch.quantity(0.25, 'tsp')).toBe('¼ tl')
    expect(english.quantity(1.5, 'tbsp')).toBe('1½ tbsp')
  })

  it('shows pieces without a unit', () => {
    expect(dutch.quantity(0.25, 'piece')).toBe('¼')
    expect(english.quantity(0.25, 'piece')).toBe('¼')
  })
})

describe('format dates', () => {
  const dutch = createFormat('nl', nl)
  const english = createFormat('en', en)

  it('writes a week range in one month, or across two', () => {
    expect(dutch.weekRange('2026-12-14', '2026-12-20')).toBe('14–20 dec')
    expect(english.weekRange('2026-12-28', '2027-01-03')).toBe('28 Dec – 3 Jan')
  })

  it('capitalizes the month names', () => {
    expect(dutch.months('2026-12-14', '2027-01-03')).toBe('December – januari')
    expect(english.months('2026-12-14', '2026-12-20')).toBe('December')
  })

  it('shows a free container or its day and meal slot', () => {
    expect(dutch.place(null, null)).toBe('Vrij')
    expect(english.place(null, null)).toBe('Free')
    expect(english.place('2026-12-14', 'lunch')).toBe('Mon 14 Dec · Lunch')
  })
})

describe('plural texts', () => {
  it('uses singular and plural in both languages', () => {
    expect(nl.common.servingCount(1)).toBe('1 portie')
    expect(nl.common.servingCount(4)).toBe('4 porties')
    expect(en.common.servingCount(1)).toBe('1 serving')
    expect(en.confirmBatch.fewer(2)).toBe('2 containers are dropped. The rest goes into your prep stock.')
  })
})
