import { Fragment, useState } from 'react'
import { useSearchParams } from 'react-router'
import { batchesAwaitingConfirmation, planAgainDate, type Batch } from '../domain/batches'
import type { Container } from '../domain/containers'
import { addDays, isISODate, isoWeek, startOfWeek, toISODate } from '../domain/dates'
import { slotTimesOf, type MealSlot } from '../domain/mealSlots'
import { useI18n } from '../i18n/I18nContext'
import { useMealSlotSettings } from '../lib/mealSlots'
import { useBatchesInRange, useScheduledContainers, useUnconfirmedBatches } from '../lib/planning'
import { useRecipes } from '../lib/recipes'
import { Icon } from '../components/Icon'
import { MarkerLine } from '../components/MarkerLine'
import { BatchDialog } from '../planner/BatchDialog'
import { ConfirmNote } from '../planner/ConfirmNote'
import { ContainerDialog } from '../planner/ContainerDialog'
import { FillSlotDialog } from '../planner/FillSlotDialog'
import { PlanBatchDialog } from '../planner/PlanBatchDialog'
import { StartNote } from '../planner/StartNote'
import { WeekView } from '../planner/WeekView'
import { useNow } from '../ui/useNow'

/**
 * Which dialog is open. A union type with a `kind` per dialog makes it
 * impossible to have two open at once, or a dialog without its data.
 */
type OpenDialog =
  | {
      kind: 'plan'
      recipeId?: string
      cookDate?: string
      servings?: number
      firstServing?: { date: string; mealSlot: MealSlot }
    }
  | { kind: 'batch'; batch: Batch; startConfirming?: boolean }
  | { kind: 'container'; container: Container }
  | { kind: 'fill'; date: string }
  | null

export function PlannerPage() {
  // The week lives in the URL (?week=2026-12-14), so back/forward and
  // reloading keep it. ?plan=<recipe id> opens the plan dialog for a recipe.
  const [searchParams, setSearchParams] = useSearchParams()
  const { t, format } = useI18n()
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
  // Only for the start note; the planner does not wait for it.
  const recipes = useRecipes()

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
    return <p className="text-print">{t.common.loading}</p>
  }
  if (settings.isError || containers.isError || batches.isError || unconfirmed.isError) {
    return (
      <p role="alert" className="error-text">
        {t.planner.loadFailed}
      </p>
    )
  }

  const enabledSlots = settings.data.filter((setting) => setting.enabled)
  const slotNames = enabledSlots.map((setting) => setting.slot)
  const slotTimes = slotTimesOf(settings.data)
  const awaiting = batchesAwaitingConfirmation(unconfirmed.data, today)
  const noRecipes = recipes.isSuccess && recipes.data.every((recipe) => recipe.archivedAt !== null)

  return (
    <div className="space-y-5 lg:space-y-3">
      <h1 className="sr-only">{t.nav.planner}</h1>
      {/*
        The month takes the leftover space and is cut off rather than pushing
        anything, so the week buttons stay put whatever month is shown. On a
        phone the month gets its own line.
      */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 lg:flex-nowrap lg:gap-x-5">
        {/* The month in marker, as written at the top of the board. One week on mobile, three on desktop. */}
        <p className="w-full min-w-0 truncate pb-1 font-marker text-[2.6rem] leading-none md:text-5xl lg:w-auto lg:flex-1">
          <span className="lg:hidden">{format.months(monday, addDays(monday, 6))}</span>
          <span className="hidden lg:inline">{format.months(monday, lastDay)}</span>
        </p>
        <nav aria-label={t.planner.weeks} className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t.planner.previousWeek}
            onClick={() => goToWeek(addDays(monday, -7))}
            className="btn btn-icon"
          >
            <Icon name="chevron-left" />
          </button>
          <button type="button" onClick={() => goToWeek(startOfWeek(today))} className="btn">
            {t.planner.thisWeek}
          </button>
          <button
            type="button"
            aria-label={t.planner.nextWeek}
            onClick={() => goToWeek(addDays(monday, 7))}
            className="btn btn-icon"
          >
            <Icon name="chevron-right" />
          </button>
        </nav>
        <button type="button" onClick={() => setDialog({ kind: 'plan' })} className="btn btn-primary ml-auto lg:ml-0">
          <Icon name="plus" size={16} strokeWidth={3} />
          {/* Shorter on a phone, so it fits on one line with the week buttons. */}
          <span className="sm:hidden">{t.planner.planShort}</span>
          <span className="hidden sm:inline">{t.planner.planBatch}</span>
        </button>
      </div>
      {noRecipes && <StartNote />}
      {awaiting.length > 0 && (
        <ConfirmNote
          batches={awaiting}
          onConfirm={(batch) => setDialog({ kind: 'batch', batch, startConfirming: true })}
        />
      )}

      {/* One week on mobile, three side by side on desktop, separated by strips of tape. */}
      <div className="grid gap-x-5 lg:grid-cols-[minmax(0,1fr)_0.75rem_minmax(0,1fr)_0.75rem_minmax(0,1fr)]">
        {mondays.map((weekMonday, index) => (
          // A Fragment groups the tape and the week without adding an element to the grid.
          <Fragment key={weekMonday}>
            {index > 0 && <div aria-hidden="true" className="tape hidden lg:block" />}
            <section className={index === 0 ? '' : 'hidden lg:block'}>
              <h2 className="relative flex items-baseline gap-2.5 pb-2 font-marker text-3xl leading-none">
                {t.planner.week(isoWeek(weekMonday))}
                <span className="font-sans text-sm font-bold tracking-[0.06em] text-print uppercase">{format.weekRange(weekMonday, addDays(weekMonday, 6))}</span>
                {/* Underlined by hand in marker; each week a slightly different stroke. */}
                <MarkerLine seed={index + 1} width={3} className="absolute inset-x-0 -bottom-1 h-2.5 w-full text-ink" />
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
                onAddMeal={(date) => setDialog({ kind: 'fill', date })}
              />
            </section>
          </Fragment>
        ))}
      </div>

      {dialog?.kind === 'plan' && (
        <PlanBatchDialog
          today={today}
          slots={slotNames}
          initialRecipeId={dialog.recipeId}
          initialCookDate={dialog.cookDate}
          initialServings={dialog.servings}
          initialAssignment={dialog.firstServing}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === 'batch' && (
        <BatchDialog
          batch={dialog.batch}
          startConfirming={dialog.startConfirming}
          // Swapping the dialog state closes this dialog and opens the plan dialog.
          onPlanAgain={() =>
            setDialog({
              kind: 'plan',
              recipeId: dialog.batch.recipeId,
              cookDate: planAgainDate(dialog.batch, today),
              servings: dialog.batch.servings,
            })
          }
          onClose={closeDialog}
        />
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
          slots={slotNames}
          slotTimes={slotTimes}
          now={now}
          // Nothing free to schedule: plan a batch instead, cooked by that day at the latest.
          onPlanBatch={(mealSlot) =>
            setDialog({
              kind: 'plan',
              cookDate: dialog.date < today ? dialog.date : today,
              firstServing: { date: dialog.date, mealSlot },
            })
          }
          onClose={closeDialog}
        />
      )}
    </div>
  )
}
