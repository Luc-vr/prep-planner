import {
  Select as AriaSelect,
  Button,
  Label,
  ListBox,
  ListBoxItem,
  SelectValue,
} from 'react-aria-components'
import { Icon } from './Icon'
import { PopoverSheet } from './PopoverSheet'

export interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  label: string
  /** Keep the label for screen readers only, e.g. when the surrounding row already says what it is. */
  hideLabel?: boolean
  /** The chosen option, or '' for none yet (the placeholder shows). */
  value: T | ''
  onChange: (value: T) => void
  options: SelectOption<T>[]
  /** Shown while nothing is chosen. */
  placeholder?: string
  isRequired?: boolean
  isDisabled?: boolean
  className?: string
}

/**
 * A choice from a list, in the whiteboard style. React Aria handles the
 * keyboard (arrows, typing the first letters) and screen readers; inside a
 * <form> it still takes part in `required` validation, like a native select.
 */
export function Select<T extends string>({
  label,
  hideLabel = false,
  value,
  onChange,
  options,
  placeholder,
  isRequired = false,
  isDisabled = false,
  className = '',
}: SelectProps<T>) {
  return (
    <AriaSelect
      value={value === '' ? null : value}
      // React Aria hands back a generic Key; it is always one of the option values we passed in.
      onChange={(key) => {
        if (key !== null) onChange(key as T)
      }}
      placeholder={placeholder}
      isRequired={isRequired}
      isDisabled={isDisabled}
      className={`flex flex-col gap-1 ${className}`}
    >
      <Label className={hideLabel ? 'sr-only' : 'label-print'}>{label}</Label>
      <Button className="field flex cursor-pointer items-center justify-between gap-2 text-left outline-none data-disabled:cursor-default data-disabled:opacity-55 data-focus-visible:border-tape data-pressed:border-tape data-invalid:border-alert">
        <SelectValue className="truncate data-placeholder:text-wiped" />
        <Icon name="chevron-down" size={16} className="shrink-0 text-tape" />
      </Button>
      <PopoverSheet className="min-w-(--trigger-width)">
        <ListBox items={options.map((option) => ({ id: option.value, ...option }))} className="max-h-72 overflow-y-auto p-1 outline-none">
          {(option) => (
            <ListBoxItem
              id={option.value}
              textValue={option.label}
              // The chosen option gets a tick and the tape colour; the one under the keyboard or pointer a light wash of tape.
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-[2px] px-2 font-medium outline-none data-focused:bg-tape/10 data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-tape data-selected:text-tape"
            >
              {({ isSelected }) => (
                <>
                  <span className="w-4 shrink-0">{isSelected && <Icon name="tick" size={16} strokeWidth={2.8} />}</span>
                  {option.label}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </PopoverSheet>
    </AriaSelect>
  )
}
