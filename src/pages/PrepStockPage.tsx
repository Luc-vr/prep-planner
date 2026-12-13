import { useState } from 'react'
import { summarizePrepStock, type Container, type PrepStockGroup } from '../domain/containers'
import { toISODate } from '../domain/dates'
import { slotTimesOf } from '../domain/mealSlots'
import { useMealSlotSettings } from '../lib/mealSlots'
import { useAddStockContainer, useChangeContainer, useOpenContainers } from '../lib/planning'
import { Icon } from '../components/Icon'
import { ContainerDialog } from '../planner/ContainerDialog'
import { formatDay, formatPlace } from '../ui/labels'
import { useNow } from '../ui/useNow'

export function PrepStockPage() {
  const now = useNow()
  const settings = useMealSlotSettings()
  const containers = useOpenContainers(toISODate(now))
  const addOne = useAddStockContainer()
  const change = useChangeContainer()
  const [openContainer, setOpenContainer] = useState<Container | null>(null)

  if (settings.isPending || containers.isPending) return <p className="text-print">Laden…</p>
  if (settings.isError || containers.isError) {
    return (
      <p role="alert" className="error-text">
        De prepvoorraad kon niet worden geladen.
      </p>
    )
  }

  const slotTimes = slotTimesOf(settings.data)
  const slotNames = settings.data.filter((setting) => setting.enabled).map((setting) => setting.slot)
  const groups = summarizePrepStock(containers.data, slotTimes, now)

  /** Manual correction: one container fewer, e.g. an extra one was eaten. */
  function removeOne(group: PrepStockGroup) {
    const free = group.containers.find((container) => container.scheduledDate === null)
    if (free) change.mutate({ kind: 'eaten', id: free.id })
  }

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="page-title">Prepvoorraad</h1>

      {groups.length === 0 ? (
        <p className="text-print">Je prepvoorraad is leeg. Bakjes komen erin als je een kookdag bevestigt.</p>
      ) : (
        <ul className="border-t-[2.5px] border-ink">
          {groups.map((group) => (
            <li key={group.recipeId} className="border-b-2 border-rule">
              {/* <details> is expandable without any state in React. */}
              <details className="group/stock">
                <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-baseline gap-x-4 gap-y-1 py-2 [&::-webkit-details-marker]:hidden">
                  <Icon
                    name="chevron-right"
                    size={16}
                    strokeWidth={3}
                    className="self-center text-tape transition-transform group-open/stock:rotate-90"
                  />
                  <span className="font-marker text-[1.5rem] leading-tight">{group.recipeName}</span>
                  <span className="label-print ml-auto flex gap-3">
                    <span>
                      <b className="text-base text-ink">{group.total}</b> totaal
                    </span>
                    <span>
                      <b className="text-base text-ink">{group.scheduled}</b> ingepland
                    </span>
                    <span>
                      <b className="text-base text-ink">{group.free}</b> vrij
                    </span>
                  </span>
                </summary>
                <ul className="mb-2 ml-7">
                  {group.containers.map((container) => (
                    <li key={container.id}>
                      <button
                        type="button"
                        onClick={() => setOpenContainer(container)}
                        className="flex min-h-10 items-center gap-3 text-left font-medium decoration-tape decoration-2 underline-offset-4 hover:underline"
                      >
                        <span className="label-print w-28">Gekookt {formatDay(container.cookDate)}</span>
                        {formatPlace(container.scheduledDate, container.mealSlot)}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mb-3 ml-7 flex flex-wrap gap-x-5">
                  <button
                    type="button"
                    disabled={addOne.isPending}
                    // Add to the batch of the most recently cooked container.
                    onClick={() => addOne.mutate(group.containers[group.containers.length - 1].batchId)}
                    className="link-action"
                  >
                    + 1 bakje
                  </button>
                  <button
                    type="button"
                    disabled={change.isPending || group.free === 0}
                    onClick={() => removeOne(group)}
                    className="link-action"
                  >
                    − 1 vrij bakje (opgegeten)
                  </button>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      {(addOne.isError || change.isError) && (
        <p role="alert" className="error-text">
          Dat is niet gelukt.
        </p>
      )}

      {openContainer && (
        <ContainerDialog
          container={openContainer}
          slots={slotNames}
          slotTimes={slotTimes}
          now={now}
          onClose={() => setOpenContainer(null)}
        />
      )}
    </div>
  )
}
