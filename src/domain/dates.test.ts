import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, isISODate, isoWeek, parseISODate, startOfWeek, toISODate, weekDays } from './dates'

describe('dates', () => {
  it('converts between Date and ISO date strings in local time', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(parseISODate('2026-01-05')).toEqual(new Date(2026, 0, 5))
  })

  it('adds days across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('adds days across a daylight saving time change', () => {
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
  })

  it('finds the Monday of a week', () => {
    expect(startOfWeek('2026-12-13')).toBe('2026-12-07') // Sunday
    expect(startOfWeek('2026-12-14')).toBe('2026-12-14') // Monday
  })

  it('lists Monday through Sunday', () => {
    expect(weekDays('2026-12-28')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
  })

  it('validates ISO dates', () => {
    expect(isISODate('2026-02-28')).toBe(true)
    expect(isISODate('2026-02-30')).toBe(false)
    expect(isISODate('morgen')).toBe(false)
  })

  it('gives the ISO week number', () => {
    expect(isoWeek('2026-12-14')).toBe(51)
    expect(isoWeek('2026-12-20')).toBe(51)
    expect(isoWeek('2026-03-30')).toBe(14)
  })

  it('puts weeks around New Year in the year of their Thursday', () => {
    expect(isoWeek('2025-12-29')).toBe(1)
    expect(isoWeek('2026-01-01')).toBe(1)
    expect(isoWeek('2026-12-28')).toBe(53)
    expect(isoWeek('2027-01-03')).toBe(53)
    expect(isoWeek('2027-01-04')).toBe(1)
  })
})

describe('daysBetween', () => {
  it('counts whole days, also across a daylight saving change', () => {
    expect(daysBetween('2026-12-13', '2026-12-13')).toBe(0)
    expect(daysBetween('2026-12-10', '2026-12-13')).toBe(3)
    expect(daysBetween('2026-03-27', '2026-03-30')).toBe(3)
  })
})
