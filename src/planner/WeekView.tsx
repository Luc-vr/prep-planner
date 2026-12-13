import { Icon } from '../components/Icon'
import type { Batch } from '../domain/batches'
import { effectiveStatus, type Container } from '../domain/containers'
import { parseISODate, weekDays } from '../domain/dates'
import type { MealSlot, MealSlotSetting } from '../domain/mealSlots'
import { useI18n } from '../i18n/I18nContext'
import { ContainerMark } from './ContainerMark'
import { CookingNote } from './CookingNote'

interface WeekViewProps {
  monday: string
  today: string
  now: Date
  /** Only the meal slots that are turned on. */
  slots: MealSlotSetting[]
  slotTimes: Record<MealSlot, string>
  containers: Container[]
  batches: Batch[]
  onOpenContainer: (container: Container) => void
  onOpenBatch: (batch: Batch) => void
  /** Add a meal to a day; the meal slot is chosen in the dialog. */
  onAddMeal: (date: string) => void
}

/** One week, Monday through Sunday, stacked vertically as rows on the board. */
export function WeekView({
  monday,
  today,
  now,
  slots,
  slotTimes,
  containers,
  batches,
  onOpenContainer,
  onOpenBatch,
  onAddMeal,
}: WeekViewProps) {
  const { t, format } = useI18n()
  return (
    <ol>
      {weekDays(monday).map((date) => {
        const cooking = batches.filter((batch) => batch.cookDate === date)
        const isToday = date === today
        const meals = slots
          .map(({ slot }) => ({
            slot,
            here: containers.filter((container) => container.scheduledDate === date && container.mealSlot === slot),
          }))
          .filter(({ here }) => here.length > 0)
        return (
          <li
            key={date}
            // Today is marked with a highlighter. group/day: the add button reacts to hovering the whole day.
            className={`group/day grid grid-cols-[3.5rem_minmax(0,1fr)_auto] gap-x-2 border-b-2 border-rule py-2.5 lg:py-1.5 ${isToday ? '-mx-2 bg-highlight px-2' : ''}`}
          >
            <h3 className="pt-1 leading-none">
              <span className="label-print block">{format.weekday(date)}</span>
              <span className="text-2xl font-extrabold">{parseISODate(date).getDate()}</span>
              <span className="sr-only"> {format.day(date)}</span>
              {isToday && (
                <span className="mt-1 block text-[0.7rem] font-bold tracking-[0.08em] text-ink uppercase">
                  {t.planner.today}
                </span>
              )}
            </h3>

            <div className="min-w-0">
              {cooking.map((batch) => (
                <CookingNote
                  key={batch.id}
                  batch={batch}
                  awaiting={batch.confirmedAt === null && batch.cookDate < today}
                  onOpen={() => onOpenBatch(batch)}
                />
              ))}

              {/* Only the meal slots that have something on them; an empty day stays one short line. */}
              {meals.length > 0 && (
                <ul>
                  {meals.map(({ slot, here }) => (
                    <li key={slot} className="grid min-h-10 grid-cols-[3.75rem_minmax(0,1fr)] items-center lg:min-h-8">
                      <span className="label-print">{t.mealSlots[slot]}</span>
                      <div className="flex flex-wrap items-center gap-x-3">
                        {here.map((container) => (
                          <ContainerMark
                            key={container.id}
                            recipeName={container.recipeName}
                            status={effectiveStatus(container, slotTimes, now)}
                            onOpen={() => onOpenContainer(container)}
                          />
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {slots.length > 0 && (
              <button
                type="button"
                aria-label={t.planner.addMeal(format.day(date))}
                onClick={() => onAddMeal(date)}
                // Always visible on touch screens and on empty days; with a mouse, a day
                // that already has meals shows it on hover or focus.
                className={`mt-0.5 grid size-8 place-items-center self-start rounded-[2px] border-2 border-dashed border-tape/60 text-tape group-hover/day:opacity-100 hover:border-tape hover:bg-tape/10 focus-visible:opacity-100 lg:size-7 ${meals.length > 0 ? '[@media(hover:hover)]:opacity-0' : ''}`}
              >
                <Icon name="plus" size={16} strokeWidth={2.8} />
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
