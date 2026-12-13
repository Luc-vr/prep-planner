import { parseTime } from '@internationalized/date'
import { DateInput, DateSegment, Label, TimeField as AriaTimeField } from 'react-aria-components'

interface TimeFieldProps {
  label: string
  /** Keep the label for screen readers only, e.g. when the surrounding row already says what it is. */
  hideLabel?: boolean
  /** A time as HH:MM (18:30). */
  value: string
  onChange: (value: string) => void
  isRequired?: boolean
  isDisabled?: boolean
}

/**
 * A time field in the whiteboard style: hours and minutes as two parts you
 * type in or change with the arrow keys. Always 24 hours, like a kitchen clock.
 */
export function TimeField({ label, hideLabel = false, value, onChange, isRequired = false, isDisabled = false }: TimeFieldProps) {
  return (
    <AriaTimeField
      // The app keeps times as "18:30"; React Aria wants a Time object and gives back "18:30:00".
      value={value === '' ? null : parseTime(value)}
      onChange={(next) => {
        if (next) onChange(next.toString().slice(0, 5))
      }}
      hourCycle={24}
      isRequired={isRequired}
      isDisabled={isDisabled}
      className="flex flex-col gap-1"
    >
      <Label className={hideLabel ? 'sr-only' : 'label-print'}>{label}</Label>
      <DateInput className="field flex w-24 items-center data-focus-within:border-tape data-disabled:opacity-55 data-invalid:border-alert">
        {(segment) => (
          <DateSegment
            segment={segment}
            className="rounded-[2px] px-px outline-none data-focused:bg-tape data-focused:text-on-tape data-placeholder:text-wiped data-[type=literal]:text-print"
          />
        )}
      </DateInput>
    </AriaTimeField>
  )
}
