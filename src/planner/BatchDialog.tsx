import { useState, type SubmitEvent } from 'react'
import { Modal } from '../components/Modal'
import type { Batch } from '../domain/batches'
import { useAddBatchToShoppingList, useCancelBatch, useUpdateBatch } from '../lib/planning'
import { formatLongDay } from '../ui/labels'
import { ConfirmBatchForm } from './ConfirmBatchForm'

interface BatchDialogProps {
  batch: Batch
  /** Open straight on the confirm form, e.g. from the reminder. */
  startConfirming?: boolean
  onClose: () => void
}

/** A cooking day: change, cancel or confirm a batch. */
export function BatchDialog({ batch, startConfirming = false, onClose }: BatchDialogProps) {
  const isConfirmed = batch.confirmedAt !== null
  const [confirming, setConfirming] = useState(startConfirming && !isConfirmed)
  const [cookDate, setCookDate] = useState(batch.cookDate)
  const [servings, setServings] = useState(String(batch.servings))
  const update = useUpdateBatch()
  const cancel = useCancelBatch()
  const addToShopping = useAddBatchToShoppingList()

  function handleUpdate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    update.mutate({ id: batch.id, cookDate, servings: Number(servings) }, { onSuccess: onClose })
  }

  function handleCancel() {
    if (!window.confirm(`Bereiding van ${batch.recipeName} annuleren? De ingeplande bakjes verdwijnen.`)) return
    cancel.mutate(batch.id, { onSuccess: onClose })
  }

  return (
    <Modal title={`Koken: ${batch.recipeName}`} onClose={onClose}>
      <div className="space-y-4">
        <p className="font-medium text-print">
          {formatLongDay(batch.cookDate)} · {batch.servings} porties ·{' '}
          {isConfirmed ? 'bevestigd' : 'nog niet bevestigd'}
        </p>

        {confirming ? (
          <ConfirmBatchForm batch={batch} onDone={onClose} />
        ) : isConfirmed ? null : (
          <>
            <form onSubmit={handleUpdate} className="flex flex-wrap items-end gap-2">
              <label className="label-print flex flex-col gap-1">
                Kookdag
                <input
                  type="date"
                  required
                  value={cookDate}
                  onChange={(e) => setCookDate(e.target.value)}
                  className="field"
                />
              </label>
              <label className="label-print flex w-24 flex-col gap-1">
                Porties
                <input
                  type="number"
                  required
                  min={1}
                  max={50}
                  step={1}
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  className="field"
                />
              </label>
              <button type="submit" disabled={update.isPending} className="btn">
                Wijzigen
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={() => setConfirming(true)} className="btn btn-primary">
                Kookdag bevestigen
              </button>
              <button
                type="button"
                onClick={() => addToShopping.mutate(batch.id)}
                disabled={addToShopping.isPending || addToShopping.isSuccess}
                className="link-action"
              >
                {addToShopping.isSuccess ? 'Op de boodschappenlijst gezet' : 'Op de boodschappenlijst'}
              </button>
              <button type="button" onClick={handleCancel} className="link-action text-alert">
                Annuleren
              </button>
            </div>
          </>
        )}

        {(update.isError || cancel.isError || addToShopping.isError) && (
          <p role="alert" className="error-text">
            Dat is niet gelukt.
          </p>
        )}
      </div>
    </Modal>
  )
}
