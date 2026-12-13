import type { ReactNode } from 'react'

interface StickyNoteProps {
  /** Names the note for screen readers. */
  label: string
  /** "status" when the note appears because something needs attention. */
  role?: 'status'
  children: ReactNode
}

/**
 * A sticky note taped to the board. What is on it comes in as children, so
 * every note shares the look but writes its own content (composition).
 */
export function StickyNote({ label, role, children }: StickyNoteProps) {
  return (
    <section
      role={role}
      aria-label={label}
      className="relative w-full bg-note px-4 text-note-ink pt-3 pb-2.5 shadow-[0_8px_14px_-6px_rgb(0_0_0/0.3)] lg:ml-auto lg:w-auto lg:max-w-xl lg:rotate-[1.2deg]"
    >
      {/* A strip of tape holding the note. */}
      <span
        aria-hidden="true"
        className="absolute -top-2 left-[42%] h-5 w-16 -rotate-3 bg-white/70 shadow-[0_1px_1px_rgb(0_0_0/0.08)]"
      />
      {children}
    </section>
  )
}
