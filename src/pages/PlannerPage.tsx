import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { batchesAwaitingConfirmation, type Batch } from '../domain/batches'
import type { Container } from '../domain/containers'
import { addDays, isISODate, startOfWeek, toISODate } from '../domain/dates'
import { slotTimesOf, type MealSlot } from '../domain/mealSlots'
import { useMealSlotSettings } from '../lib/mealSlots'
import { useBatchesInRange, useScheduledContainers, useUnconfirmedBatches } from '../lib/planning'
import { BatchDialog } from '../planner/BatchDialog'
import { ContainerDialog } from '../planner/ContainerDialog'
import { FillSlotDialog } from '../planner/FillSlotDialog'
import { PlanBatchDialog } from '../planner/PlanBatchDialog'
import { WeekView } from '../planner/WeekView'
import { formatDay } from '../ui/labels'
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
    return <p>Laden…</p>
  }
  if (settings.isError || containers.isError || batches.isError || unconfirmed.isError) {
    return (
      <p role="alert" className="text-red-600">
        De planning kon niet worden geladen.
      </p>
    )
  }

  const enabledSlots = settings.data.filter((setting) => setting.enabled)
  const slotNames = enabledSlots.map((setting) => setting.slot)
  const slotTimes = slotTimesOf(settings.data)
  const awaiting = batchesAwaitingConfirmation(unconfirmed.data, today)

  return (
    <div className="space-y-4">
      {awaiting.length > 0 && (
        <section role="status" className="space-y-1 rounded border-2 border-black p-2">
          <p className="font-semibold">Bevestig je kookdag</p>
          {awaiting.map((batch) => (
            <button
              key={batch.id}
              type="button"
              onClick={() => setDialog({ kind: 'batch', batch, startConfirming: true })}
              className="block underline"
            >
              {batch.recipeName} op {formatDay(batch.cookDate)}
            </button>
          ))}
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Planner</h1>
        <button type="button" onClick={() => setDialog({ kind: 'plan' })} className="rounded border px-3 py-1">
          Bereiding plannen
        </button>
      </div>

      <nav aria-label="Weken" className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => goToWeek(addDays(monday, -7))} className="underline">
          ← Vorige week
        </button>
        <button type="button" onClick={() => goToWeek(startOfWeek(today))} className="underline">
          Deze week
        </button>
        <button type="button" onClick={() => goToWeek(addDays(monday, 7))} className="underline">
          Volgende week →
        </button>
      </nav>

      {/* One week on mobile, three side by side on desktop. */}
      <div className="grid gap-4 lg:grid-cols-3">
        {mondays.map((weekMonday, index) => (
          <section key={weekMonday} className={index === 0 ? '' : 'hidden lg:block'}>
            <h2 className="mb-2 font-semibold">Week van {formatDay(weekMonday)}</h2>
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
