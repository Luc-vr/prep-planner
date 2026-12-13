import { MARK_VIEW_BOX, PREP_PATH, TAPE_PATH } from './logo'

/**
 * The logo mark on its own: the strip of tape with PREP on it. The colours
 * are the tape tokens, so it follows the theme and the accent colour.
 * Decorative: the link around it carries the name.
 */
export function TapeLogo({ className }: { className?: string }) {
  return (
    <svg viewBox={MARK_VIEW_BOX} aria-hidden="true" className={className}>
      <path d={TAPE_PATH} className="fill-tape" />
      <path d={PREP_PATH} className="fill-on-tape" />
    </svg>
  )
}
