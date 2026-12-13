/** The colour of the tape: everything you can press. Blue is the default. */
export type Accent = 'blue' | 'teal' | 'purple' | 'orange'

export const ACCENTS: readonly Accent[] = ['blue', 'teal', 'purple', 'orange']

/** The key in localStorage. index.html reads it too, to avoid a flash of the wrong colour. */
export const ACCENT_STORAGE_KEY = 'prep-planner:accent'

/** A stored value as an accent; anything unknown (or nothing) is blue. */
export function parseAccent(value: string | null): Accent {
  return ACCENTS.find((accent) => accent === value) ?? 'blue'
}
