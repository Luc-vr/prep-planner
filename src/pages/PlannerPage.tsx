import { Fragment, useState } from 'react'
import { useSearchParams } from 'react-router'
import { batchesAwaitingConfirmation, type Batch } from '../domain/batches'
import type { Container } from '../domain/containers'
import { addDays, isISODate, isoWeek, startOfWeek, toISODate } from '../domain/dates'
import { slotTimesOf, type MealSlot } from '../domain/mealSlots'
import { useMealSlotSettings } from '../lib/mealSlots'
import { useBatchesInRange, useScheduledContainers, useUnconfirmedBatches } from '../lib/planning'
import { Icon } from '../components/Icon'
import { BatchDialog } from '../planner/BatchDialog'
import { ConfirmNote } from '../planner/ConfirmNote'
import { ContainerDialog } from '../planner/ContainerDialog'
import { FillSlotDialog } from '../planner/FillSlotDialog'
import { PlanBatchDialog } from '../planner/PlanBatchDialog'
import { WeekView } from '../planner/WeekView'
import { formatMonths, formatWeekRange } from '../ui/labels'
import { useNow } from '../ui/useNow'

/**
 * Which dialog is open. A union type with a `kind` per dialog makes it
 * impossible to have two open at once, or a dialog without its data.
 */
type OpenDialog =
  | { kind: 'plan'; recipeId?: string }
  | { kind: 'batch'; batch: Batch; startConfirming?: boolean }
  | { kind: 'container'; container: Container }
  | { kind: 'fill'; date: string; mealSlot: MealSlot }
  | null

export function PlannerPage() {
  // The week lives in the URL (?week=2026-12-14), so back/forward and
  // reloading keep it. ?plan=<recipe id> opens the plan dialog for a recipe.
  const [searchParams, setSearchParams] = useSearchParams()
  const now = useNow()
  const today = toISODate(now)
  const weekParam = searchParams.get('week')
  const monday = startOfWeek(weekParam && isISODate(weekParam) ? weekParam : today)
  const mondays = [monday, addDays(monday, 7), addDays(monday, 14)]
  const lastDay = addDays(monday, 20)

  const planRecipeId = searchParams.get('plan')
  const [dialog, setDialog] = useState<OpenDialog>(planRecipeId ? { kind: 'plan', recipeId: planRecipeId } : null)

  const settings = useMealSlotSettings()
  const containers = useScheduledContainers(monday, lastDay)
  const batches = useBatchesInRange(monday, lastDay)
  const unconfirmed = useUnconfirmedBatches()

  function goToWeek(newMonday: string) {
    setSearchParams(newMonday === startOfWeek(today) ? {} : { week: newMonday })
  }

  function closeDialog() {
    setDialog(null)
    // Drop ?plan= so closing does not reopen it on reload.
    if (planRecipeId) {
      setSearchParams((params) => {
        // A new object instead of changing the current one, just like state.
        const next = new URLSearchParams(params)
        next.delete('plan')
        return next
      })
    }
  }

  if (settings.isPending || containers.isPending || batches.isPending || unconfirmed.isPending) {
    return <p className="text-print">Laden…</p>
  }
  if (settings.isError || containers.isError || batches.isError || unconfirmed.isError) {
    return (
      <p role="alert" className="error-text">
        De planning kon niet worden geladen.
      </p>
    )
  }

  const enabledSlots = settings.data.filter((setting) => setting.enabled)
  const slotNames = enabledSlots.map((setting) => setting.slot)
  const slotTimes = slotTimesOf(settings.data)
  const awaiting = batchesAwaitingConfirmation(unconfirmed.data, today)

  return (
    <div className="space-y-5 lg:space-y-3">
      <h1 className="sr-only">Planner</h1>
      <div className="flex flex-wrap items-center gap-3">
        {/* The month in marker, as written at the top of the board. One week on mobile, three on desktop. */}
        <p className="mr-3 font-marker text-[2.6rem] leading-none md:text-5xl">
          <span className="lg:hidden">{formatMonths(monday, addDays(monday, 6))}</span>
          <span className="hidden lg:inline">{formatMonths(monday, lastDay)}</span>
        </p>
        <nav aria-label="Weken" className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Vorige week"
            onClick={() => goToWeek(addDays(monday, -7))}
            className="btn btn-icon"
          >
            <Icon name="chevron-left" />
          </button>
          <button type="button" onClick={() => goToWeek(startOfWeek(today))} className="btn">
            Deze week
          </button>
          <button
            type="button"
            aria-label="Volgende week"
            onClick={() => goToWeek(addDays(monday, 7))}
            className="btn btn-icon"
          >
            <Icon name="chevron-right" />
          </button>
        </nav>
        <button type="button" onClick={() => setDialog({ kind: 'plan' })} className="btn btn-primary">
          <Icon name="plus" size={16} strokeWidth={3} />
          Bereiding plannen
        </button>
        {awaiting.length > 0 && (
          <ConfirmNote
            batches={awaiting}
            onConfirm={(batch) => setDialog({ kind: 'batch', batch, startConfirming: true })}
          />
        )}
      </div>

      {/* One week on mobile, three side by side on desktop, separated by strips of tape. */}
      <div className="grid gap-x-5 lg:grid-cols-[minmax(0,1fr)_0.75rem_minmax(0,1fr)_0.75rem_minmax(0,1fr)]">
        {mondays.map((weekMonday, index) => (
          // A Fragment groups the tape and the week without adding an element to the grid.
          <Fragment key={weekMonday}>
            {index > 0 && <div aria-hidden="true" className="tape hidden lg:block" />}
            <section className={index === 0 ? '' : 'hidden lg:block'}>
              <h2 className="flex items-baseline gap-2.5 border-b-[2.5px] border-ink pb-1 font-marker text-3xl leading-none">
                Week {isoWeek(weekMonday)}
                <span className="font-sans text-sm font-bold tracking-[0.06em] text-print uppercase">{formatWeekRange(weekMonday, addDays(weekMonday, 6))}</span>
              </h2>
              <WeekView
                monday={weekMonday}
                today={today}
                now={now}
                slots={enabledSlots}
                slotTimes={slotTimes}
                containers={containers.data}
                batches={batches.data}
                onOpenContainer={(container) => setDialog({ kind: 'container', container })}
                onOpenBatch={(batch) => setDialog({ kind: 'batch', batch })}
                onFillSlot={(date, mealSlot) => setDialog({ kind: 'fill', date, mealSlot })}
              />
            </section>
          </Fragment>
        ))}
      </div>

      {dialog?.kind === 'plan' && (
        <PlanBatchDialog today={today} slots={slotNames} initialRecipeId={dialog.recipeId} onClose={closeDialog} />
      )}
      {dialog?.kind === 'batch' && (
        <BatchDialog batch={dialog.batch} startConfirming={dialog.startConfirming} onClose={closeDialog} />
      )}
      {dialog?.kind === 'container' && (
        <ContainerDialog
          container={dialog.container}
          slots={slotNames}
          slotTimes={slotTimes}
          now={now}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === 'fill' && (
        <FillSlotDialog
          date={dialog.date}
          mealSlot={dialog.mealSlot}
          slotTimes={slotTimes}
          now={now}
          onClose={closeDialog}
        />
      )}
    </div>
  )
}
