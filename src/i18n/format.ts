import { parseISODate } from '../domain/dates'
import type { IngredientUnit } from '../domain/ingredients'
import type { MealSlot } from '../domain/mealSlots'
import { formatAmount } from '../domain/portions'
import { LOCALES, type Language } from './language'
import type { Messages } from './nl'

/** Date and amount formatting for one language. Get it from useI18n() as `format`. */
export type Format = ReturnType<typeof createFormat>

/**
 * Builds the formatting functions for a language. The Intl formatters are
 * created once here instead of on every call. The examples are Dutch; English
 * gives "Mon 14 Dec", "Monday 14 December" and "14–20 Dec".
 */
export function createFormat(language: Language, messages: Messages) {
  const locale = LOCALES[language]
  const dayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' })
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const shortMonthFormat = new Intl.DateTimeFormat(locale, { month: 'short' })
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long' })
  const longDayFormat = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' })

  /** "ma 14 dec" */
  function day(iso: string): string {
    return dayFormat.format(parseISODate(iso))
  }

  return {
    day,

    /** "maandag 14 december" */
    longDay(iso: string): string {
      return longDayFormat.format(parseISODate(iso))
    },

    /** "ma" */
    weekday(iso: string): string {
      return weekdayFormat.format(parseISODate(iso))
    },

    /** "14–20 dec", or "28 dec – 3 jan" when the week spans two months. */
    weekRange(monday: string, sunday: string): string {
      const start = parseISODate(monday)
      const end = parseISODate(sunday)
      if (start.getMonth() === end.getMonth()) {
        return `${start.getDate()}–${end.getDate()} ${shortMonthFormat.format(end)}`
      }
      return `${start.getDate()} ${shortMonthFormat.format(start)} – ${end.getDate()} ${shortMonthFormat.format(end)}`
    },

    /** "December", or "December – januari" when the dates span more than one month. */
    months(first: string, last: string): string {
      const from = monthFormat.format(parseISODate(first))
      const to = monthFormat.format(parseISODate(last))
      const text = from === to ? from : `${from} – ${to}`
      return text.charAt(0).toUpperCase() + text.slice(1)
    },

    /** "75 g", "1½ el", or just "¼" for pieces. */
    quantity(amount: number, unit: IngredientUnit): string {
      const formatted = formatAmount(amount, unit, locale)
      return unit === 'piece' ? formatted : `${formatted} ${messages.units[unit]}`
    },

    /** "ma 14 dec · Lunch", or "Vrij" for a free container. */
    place(date: string | null, mealSlot: MealSlot | null): string {
      return date && mealSlot ? `${day(date)} · ${messages.mealSlots[mealSlot]}` : messages.free
    },
  }
}
