import { useState, type SubmitEvent } from 'react'
import { confirmationChange, type Batch, type ConfirmationChange } from '../domain/batches'
import { preselectDropped } from '../domain/containers'
import { useI18n } from '../i18n/I18nContext'
import type { Messages } from '../i18n/nl'
import { useBatchContainers, useConfirmBatch } from '../lib/planning'

interface ConfirmBatchFormProps {
  batch: Batch
  onDone: () => void
}

/**
 * Confirm a cooking day with the actual number of servings. With fewer
 * servings you choose which containers are dropped.
 */
export function ConfirmBatchForm({ batch, onDone }: ConfirmBatchFormProps) {
  const { t, format } = useI18n()
  const { data: containers, isPending } = useBatchContainers(batch.id)
  const confirm = useConfirmBatch()
  const [servings, setServings] = useState(String(batch.servings))
  const [droppedIds, setDroppedIds] = useState<string[]>([])

  if (isPending || !containers) return <p className="text-print">{t.common.loading}</p>

  const actual = Number(servings)
  // While you type, the field can be empty or 0: then there is no change to show yet.
  const isValid = Number.isInteger(actual) && actual >= 1
  const change = isValid ? confirmationChange(containers.length, actual) : null
  const dropCount = change?.kind === 'fewer' ? change.dropped : 0

  function changeServings(value: string) {
    setServings(value)
    // Preselect again for the new number, in the handler instead of an effect.
    setDroppedIds(preselectDropped(containers ?? [], (containers?.length ?? 0) - Number(value)))
  }

  function toggle(id: string, dropped: boolean) {
    setDroppedIds((ids) => (dropped ? [...ids, id] : ids.filter((other) => other !== id)))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    confirm.mutate(
      { id: batch.id, servings: actual, droppedIds: dropCount > 0 ? droppedIds : [] },
      { onSuccess: onDone },
    )
  }

  const wrongCount = dropCount > 0 && droppedIds.length !== dropCount

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="max-w-[55ch] font-medium">{t.confirmBatch.intro}</p>
      <label className="label-print flex w-40 flex-col gap-1">
        {t.confirmBatch.actualServings}
        <input
          type="number"
          required
          min={1}
          step={1}
          value={servings}
          onChange={(e) => changeServings(e.target.value)}
          className="field"
        />
      </label>

      {/* aria-live: a screen reader reads the new outcome when you change the number. */}
      <p aria-live="polite" className="font-bold">
        {change && changeText(change, t)}
      </p>

      {dropCount > 0 && (
        <fieldset className="space-y-1">
          <legend className="mb-1 text-[0.8rem] font-bold tracking-[0.08em] uppercase">
            {t.confirmBatch.chooseDropped(dropCount)}
          </legend>
          {containers.map((container) => (
            <label key={container.id} className="flex min-h-9 items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={droppedIds.includes(container.id)}
                onChange={(e) => toggle(container.id, e.target.checked)}
              />
              {format.place(container.scheduledDate, container.mealSlot)}
            </label>
          ))}
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={confirm.isPending || !isValid || wrongCount}
          className="btn btn-primary"
        >
          {t.common.confirmCooked}
        </button>
        {wrongCount && <p className="text-print">{t.confirmBatch.chosenCount(droppedIds.length, dropCount)}</p>}
        {confirm.isError && (
          <p role="alert" className="error-text">
            {t.confirmBatch.confirmFailed}
          </p>
        )}
      </div>
    </form>
  )
}

/** "2 bakjes vervallen", in words the user reads before confirming. */
function changeText(change: ConfirmationChange, t: Messages): string {
  switch (change.kind) {
    case 'same':
      return t.confirmBatch.same(change.count)
    case 'fewer':
      return t.confirmBatch.fewer(change.dropped)
    case 'more':
      return t.confirmBatch.more(change.added)
  }
}
