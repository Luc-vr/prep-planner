import { useState, type SubmitEvent } from 'react'
import type { Batch } from '../domain/batches'
import { preselectDropped } from '../domain/containers'
import { useBatchContainers, useConfirmBatch } from '../lib/planning'
import { formatPlace } from '../ui/labels'

interface ConfirmBatchFormProps {
  batch: Batch
  onDone: () => void
}

/**
 * Confirm a cooking day with the actual number of servings. With fewer
 * servings you choose which containers are dropped.
 */
export function ConfirmBatchForm({ batch, onDone }: ConfirmBatchFormProps) {
  const { data: containers, isPending } = useBatchContainers(batch.id)
  const confirm = useConfirmBatch()
  const [servings, setServings] = useState(String(batch.servings))
  const [droppedIds, setDroppedIds] = useState<string[]>([])

  if (isPending || !containers) return <p className="text-print">Laden…</p>

  const actual = Number(servings)
  const dropCount = Math.max(0, containers.length - actual)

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
      <label className="label-print flex w-40 flex-col gap-1">
        Gemaakte porties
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

      {dropCount > 0 && (
        <fieldset className="space-y-1">
          <legend className="mb-1 text-[0.8rem] font-bold tracking-[0.08em] uppercase">
            Kies {dropCount} {dropCount === 1 ? 'bakje' : 'bakjes'} die vervallen
          </legend>
          {containers.map((container) => (
            <label key={container.id} className="flex min-h-9 items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={droppedIds.includes(container.id)}
                onChange={(e) => toggle(container.id, e.target.checked)}
              />
              {formatPlace(container.scheduledDate, container.mealSlot)}
            </label>
          ))}
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={confirm.isPending || wrongCount}
          className="btn btn-primary"
        >
          Kookdag bevestigen
        </button>
        {wrongCount && <p className="text-print">Je hebt {droppedIds.length} van de {dropCount} bakjes gekozen.</p>}
        {confirm.isError && (
          <p role="alert" className="error-text">
            Bevestigen is niet gelukt.
          </p>
        )}
      </div>
    </form>
  )
}
