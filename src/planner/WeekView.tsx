import { Icon } from '../components/Icon'
import type { Batch } from '../domain/batches'
import { effectiveStatus, type Container } from '../domain/containers'
import { parseISODate, weekDays } from '../domain/dates'
import type { MealSlot, MealSlotSetting } from '../domain/mealSlots'
import { formatDay, formatWeekday, mealSlotLabels } from '../ui/labels'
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
  onFillSlot: (date: string, mealSlot: MealSlot) => void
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
  onFillSlot,
}: WeekViewProps) {
  return (
    <ol>
      {weekDays(monday).map((date) => {
        const cooking = batches.filter((batch) => batch.cookDate === date)
        const isToday = date === today
        return (
          <li
            key={date}
            // Today is marked with a highlighter.
            className={`grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-2 border-b-2 border-rule py-2.5 lg:py-1.5 ${isToday ? '-mx-2 bg-highlight px-2' : ''}`}
          >
            <h3 className="pt-1 leading-none">
              <span className="label-print block">{formatWeekday(date)}</span>
              <span className="text-2xl font-extrabold">{parseISODate(date).getDate()}</span>
              <span className="sr-only"> {formatDay(date)}</span>
              {isToday && (
                <span className="mt-1 block text-[0.7rem] font-bold tracking-[0.08em] text-ink uppercase">
                  vandaag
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

              <ul>
                {slots.map(({ slot }) => {
                  const here = containers.filter(
                    (container) => container.scheduledDate === date && container.mealSlot === slot,
                  )
                  return (
                    <li
                      key={slot}
                      // group/slot: the add button below reacts to hovering this whole line.
                      className="group/slot grid min-h-10 grid-cols-[3.75rem_minmax(0,1fr)] items-center lg:min-h-8"
                    >
                      <span className="label-print">{mealSlotLabels[slot]}</span>
                      <div className="flex flex-wrap items-center gap-x-3">
                        {here.map((container) => (
                          <ContainerMark
                            key={container.id}
                            recipeName={container.recipeName}
                            status={effectiveStatus(container, slotTimes, now)}
                            onOpen={() => onOpenContainer(container)}
                          />
                        ))}
                        <button
                          type="button"
                          aria-label={`Bakje inplannen op ${formatDay(date)}, ${mealSlotLabels[slot]}`}
                          onClick={() => onFillSlot(date, slot)}
                          // Always visible on touch screens; with a mouse it appears on hover or focus.
                          className="grid size-8 place-items-center lg:size-7 rounded-[2px] border-2 border-dashed border-tape/60 text-tape group-hover/slot:opacity-100 hover:border-tape hover:bg-tape/10 focus-visible:opacity-100 [@media(hover:hover)]:opacity-0"
                        >
                          <Icon name="plus" size={16} strokeWidth={2.8} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
