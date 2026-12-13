interface MarkerLineProps {
  /** Picks one of a few wobbles, so lines next to each other are not identical. */
  seed?: number
  /** Stroke width in pixels. */
  width?: number
  /** Size, position and colour (the line uses currentColor), e.g. "h-2.5 w-full text-ink". */
  className?: string
}

// Paths in a 1000 × 10 box, a little uneven like a line drawn by hand.
const WOBBLES = [
  'M3 6 C 160 4, 330 7.5, 500 5.5 S 830 4, 997 6.5',
  'M2 5 C 210 7, 390 3.5, 560 5 S 860 7, 998 4.5',
  'M4 6.5 C 120 5, 300 4, 470 6 S 780 7.5, 996 5',
  'M2 4.5 C 260 6.5, 420 6, 610 4.5 S 900 5, 998 6',
]

/** A horizontal line drawn with a whiteboard marker, stretched to fill its box. */
export function MarkerLine({ seed = 0, width = 2.5, className }: MarkerLineProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 10"
      preserveAspectRatio="none"
      className={`pointer-events-none block ${className ?? ''}`}
    >
      <path
        d={WOBBLES[seed % WOBBLES.length]}
        fill="none"
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        // Keeps the stroke the same width however far the box stretches it.
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
