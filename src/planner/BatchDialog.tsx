import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { DateField } from '../components/DateField'
import { Modal } from '../components/Modal'
import type { Batch } from '../domain/batches'
import { useI18n } from '../i18n/I18nContext'
import { useAddBatchToShoppingList, useCancelBatch, useUpdateBatch } from '../lib/planning'
import { ConfirmBatchForm } from './ConfirmBatchForm'

interface BatchDialogProps {
  batch: Batch
  /** Open straight on the confirm form, e.g. from the reminder. */
  startConfirming?: boolean
  /** Opens the plan dialog for the same recipe and servings. */
  onPlanAgain: () => void
  onClose: () => void
}

/** A cooking day: change, cancel or confirm a batch. */
export function BatchDialog({ batch, startConfirming = false, onPlanAgain, onClose }: BatchDialogProps) {
  const { t, format } = useI18n()
  const isConfirmed = batch.confirmedAt !== null
  const [confirming, setConfirming] = useState(startConfirming && !isConfirmed)
  const [cookDate, setCookDate] = useState(batch.cookDate)
  const [servings, setServings] = useState(String(batch.servings))
  const update = useUpdateBatch()
  const cancel = useCancelBatch()
  const addToShopping = useAddBatchToShoppingList()
  // The batch prop is a snapshot from when the dialog opened, so a success
  // in this dialog counts too.
  const onShoppingList = batch.addedToShoppingList || addToShopping.isSuccess

  function handleUpdate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    update.mutate({ id: batch.id, cookDate, servings: Number(servings) }, { onSuccess: onClose })
  }

  function handleCancel() {
    if (!window.confirm(t.batch.confirmCancel(batch.recipeName))) return
    cancel.mutate(batch.id, { onSuccess: onClose })
  }

  return (
    <Modal title={t.batch.title(batch.recipeName)} onClose={onClose}>
      <div className="space-y-4">
        <p className="font-medium text-print">
          {format.longDay(batch.cookDate)} · {t.common.servingCount(batch.servings)} ·{' '}
          {isConfirmed ? t.batch.confirmed : t.batch.notConfirmed}
        </p>
        {/* The recipe with the amounts for this batch: what you need on the cooking day. */}
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to={`/recipes/${batch.recipeId}?servings=${batch.servings}`} className="link-action">
            {t.batch.viewRecipe(batch.servings)}
          </Link>
          <button type="button" onClick={onPlanAgain} className="link-action">
            {t.batch.planAgain}
          </button>
        </div>

        {confirming ? (
          <ConfirmBatchForm batch={batch} onDone={onClose} />
        ) : isConfirmed ? null : (
          <>
            <form onSubmit={handleUpdate} className="flex flex-wrap items-end gap-2">
              <DateField label={t.common.cookDate} isRequired value={cookDate} onChange={setCookDate} />
              <label className="label-print flex w-24 flex-col gap-1">
                {t.common.servings}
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
                {t.batch.change}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={() => setConfirming(true)} className="btn btn-primary">
                {t.common.confirmCooked}
              </button>
              <button
                type="button"
                onClick={() => addToShopping.mutate(batch.id)}
                disabled={addToShopping.isPending || onShoppingList}
                className="link-action"
              >
                {onShoppingList ? t.batch.addedToShoppingList : t.batch.addToShoppingList}
              </button>
              <button type="button" onClick={handleCancel} className="link-action text-alert">
                {t.batch.cancel}
              </button>
            </div>
          </>
        )}

        {(update.isError || cancel.isError || addToShopping.isError) && (
          <p role="alert" className="error-text">
            {t.common.failed}
          </p>
        )}
      </div>
    </Modal>
  )
}
