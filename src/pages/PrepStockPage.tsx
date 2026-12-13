import { useState } from 'react'
import { summarizePrepStock, type Container, type PrepStockGroup } from '../domain/containers'
import { toISODate } from '../domain/dates'
import { slotTimesOf } from '../domain/mealSlots'
import { useMealSlotSettings } from '../lib/mealSlots'
import { useAddStockContainer, useChangeContainer, useOpenContainers } from '../lib/planning'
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

  if (settings.isPending || containers.isPending) return <p>Laden…</p>
  if (settings.isError || containers.isError) {
    return (
      <p role="alert" className="text-red-600">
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
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Prepvoorraad</h1>

      {groups.length === 0 ? (
        <p>Je prepvoorraad is leeg. Bakjes komen erin als je een kookdag bevestigt.</p>
      ) : (
        <ul className="space-y-2">
          {groups.map((group) => (
            <li key={group.recipeId} className="rounded border p-2">
              {/* <details> is expandable without any state in React. */}
              <details>
                <summary className="cursor-pointer">
                  <span className="font-semibold">{group.recipeName}</span> · {group.total} totaal ·{' '}
                  {group.scheduled} ingepland · {group.free} vrij
                </summary>
                <ul className="mt-2 space-y-1">
                  {group.containers.map((container) => (
                    <li key={container.id}>
                      <button
                        type="button"
                        onClick={() => setOpenContainer(container)}
                        className="text-left underline"
                      >
                        Gekookt {formatDay(container.cookDate)} ·{' '}
                        {formatPlace(container.scheduledDate, container.mealSlot)}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex flex-wrap gap-4">
                  <button
                    type="button"
                    disabled={addOne.isPending}
                    // Add to the batch of the most recently cooked container.
                    onClick={() => addOne.mutate(group.containers[group.containers.length - 1].batchId)}
                    className="underline"
                  >
                    + 1 bakje
                  </button>
                  <button
                    type="button"
                    disabled={change.isPending || group.free === 0}
                    onClick={() => removeOne(group)}
                    className="underline disabled:opacity-50"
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
        <p role="alert" className="text-red-600">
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
