import { parseDate, type CalendarDate } from '@internationalized/date'
import {
  DatePicker as AriaDatePicker,
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DateSegment,
  Dialog,
  Group,
  Heading,
  Label,
} from 'react-aria-components'
import { useI18n } from '../i18n/I18nContext'
import { Icon } from './Icon'
import { PopoverSheet } from './PopoverSheet'

interface DateFieldProps {
  label: string
  /** Keep the label for screen readers only, e.g. when the surrounding row already says what it is. */
  hideLabel?: boolean
  /** An ISO date (2026-12-14), or '' for no date. */
  value: string
  onChange: (value: string) => void
  isRequired?: boolean
  /** Show a button that empties the field (only when it is not required). */
  clearable?: boolean
}

/**
 * A date field in the whiteboard style: type the date, or pick it from a
 * calendar. Built from React Aria's unstyled parts, which handle the keyboard,
 * screen readers and the day and month names in the chosen language.
 */
export function DateField({ label, hideLabel = false, value, onChange, isRequired = false, clearable = false }: DateFieldProps) {
  const { t } = useI18n()
  // The app keeps dates as ISO strings; React Aria wants a CalendarDate object.
  const date: CalendarDate | null = value === '' ? null : parseDate(value)

  return (
    <AriaDatePicker
      value={date}
      onChange={(next) => onChange(next ? next.toString() : '')}
      isRequired={isRequired}
      className="flex flex-col gap-1"
    >
      <Label className={hideLabel ? 'sr-only' : 'label-print'}>{label}</Label>
      <Group className="field flex items-center gap-1 py-0 pr-0 data-focus-within:border-tape data-invalid:border-alert">
        <DateInput className="flex flex-1 items-center py-1.5">
          {(segment) => (
            <DateSegment
              segment={segment}
              className="rounded-[2px] px-px outline-none data-focused:bg-tape data-focused:text-on-tape data-placeholder:text-wiped data-[type=literal]:text-print"
            />
          )}
        </DateInput>
        {clearable && date && (
          <button
            type="button"
            aria-label={t.common.clearDate}
            onClick={() => onChange('')}
            className="flex size-9 items-center justify-center text-print hover:text-ink"
          >
            <Icon name="close" size={16} />
          </button>
        )}
        <Button className="flex size-9 cursor-pointer items-center justify-center text-tape outline-none data-focus-visible:outline-3 data-focus-visible:outline-tape data-hovered:text-tape-dark">
          <Icon name="calendar" />
        </Button>
      </Group>

      <PopoverSheet>
        <Dialog className="p-3 outline-none">
          <Calendar>
            <header className="mb-2 flex items-center gap-2">
              <Button slot="previous" className="btn btn-icon">
                <Icon name="chevron-left" />
              </Button>
              <Heading className="flex-1 text-center text-base font-extrabold tracking-[0.05em] uppercase" />
              <Button slot="next" className="btn btn-icon">
                <Icon name="chevron-right" />
              </Button>
            </header>
            <CalendarGrid className="border-separate border-spacing-0.5">
              <CalendarGridHeader>
                {(day) => <CalendarHeaderCell className="label-print pb-1">{day}</CalendarHeaderCell>}
              </CalendarGridHeader>
              <CalendarGridBody>
                {(day) => (
                  <CalendarCell
                    date={day}
                    // Today gets the same highlighter as in the week view; the chosen day is a strip of tape.
                    className="flex size-10 cursor-pointer items-center justify-center rounded-[2px] font-semibold outline-none data-today:bg-highlight data-hovered:bg-tape/10 data-selected:bg-tape data-selected:text-on-tape data-outside-month:text-wiped/60 data-focus-visible:outline-3 data-focus-visible:outline-offset-1 data-focus-visible:outline-tape"
                  />
                )}
              </CalendarGridBody>
            </CalendarGrid>
          </Calendar>
        </Dialog>
      </PopoverSheet>
    </AriaDatePicker>
  )
}
