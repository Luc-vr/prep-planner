import { describe, expect, it } from 'vitest'
import { parseAccent } from './accent'

describe('parseAccent', () => {
  it('accepts the stored choices', () => {
    expect(parseAccent('teal')).toBe('teal')
    expect(parseAccent('purple')).toBe('purple')
    expect(parseAccent('orange')).toBe('orange')
  })

  it('falls back to blue when nothing valid is stored', () => {
    expect(parseAccent(null)).toBe('blue')
    expect(parseAccent('red')).toBe('blue')
  })
})
