import { useId } from 'react'
import type { Accent } from '../theme/accent'

interface SegmentedControlProps<T extends string> {
  legend: string
  /** With an accent, that option is shown in its own tape colour (for the colour picker). */
  options: readonly { value: T; label: string; accent?: Accent }[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/**
 * A row of buttons of which exactly one is chosen, e.g. a meal slot or the
 * theme. Under the hood it is a group of radio buttons, so keyboard and
 * screen readers work as usual. Generic over T, so `onChange` gets the exact
 * type of the values ('light' | 'dark' | ...) instead of any string.
 */
export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  // Radio buttons belong together through a shared name; useId keeps it unique.
  const name = useId()

  return (
    <fieldset className={className}>
      <legend className="label-print mb-1.5">{legend}</legend>
      <div className="flex gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            data-accent={option.accent}
            // has-checked: styles the label when the radio inside it is selected.
            className="flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-[2px] border-2 border-tape px-3 text-sm font-bold tracking-[0.05em] text-tape uppercase hover:bg-tape/8 has-checked:bg-tape has-checked:text-on-tape has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-tape"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
