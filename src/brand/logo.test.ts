import { describe, expect, it } from 'vitest'
import { iconSvg, PREP_PATH, TAPE_PATH } from './logo'

describe('iconSvg', () => {
  const svg = iconSvg({ board: '#fbfbf9', edge: '#dcdddf', tape: '#2a64d4', onTape: '#ffffff' })

  it('is a standalone SVG document', () => {
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true)
    expect(svg.endsWith('</svg>')).toBe(true)
  })

  it('paints each part in the given colour', () => {
    expect(svg).toContain('<rect width="512" height="512" rx="112" fill="#fbfbf9"/>')
    expect(svg).toContain('stroke="#dcdddf"')
    expect(svg).toContain(`<path d="${TAPE_PATH}" fill="#2a64d4"/>`)
    expect(svg).toContain(`<path d="${PREP_PATH}" fill="#ffffff"/>`)
  })
})
