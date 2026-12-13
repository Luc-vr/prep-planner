import { useEffect } from 'react'
import { iconSvg } from './logo'

/** Fallbacks (the light theme, blue tape) in case a token cannot be read. */
const DEFAULT_COLORS = { board: '#fbfbf9', edge: '#dcdddf', tape: '#2a64d4', onTape: '#ffffff' }

/**
 * Keeps the favicon in the browser tab in the colours of the board: it is
 * redrawn whenever the theme or the accent colour changes. The colours are
 * read from the CSS tokens on <html>, so index.css stays their only source.
 *
 * Call it after the effects that set data-theme and data-accent: effects run
 * in the order they are declared, so the tokens are up to date by then.
 */
export function useThemedFavicon(theme: string, accent: string) {
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) return
    const style = getComputedStyle(document.documentElement)
    const token = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
    const svg = iconSvg({
      board: token('--color-board', DEFAULT_COLORS.board),
      edge: token('--color-rule', DEFAULT_COLORS.edge),
      tape: token('--color-tape', DEFAULT_COLORS.tape),
      onTape: token('--color-on-tape', DEFAULT_COLORS.onTape),
    })
    link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`
  }, [theme, accent])
}
