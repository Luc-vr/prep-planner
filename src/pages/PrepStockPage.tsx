import { useState } from 'react'
import { Link } from 'react-router'
import { containerAge, groupByCookDate, summarizePrepStock, type Container, type PrepStockGroup } from '../domain/containers'
import { toISODate } from '../domain/dates'
import { slotTimesOf } from '../domain/mealSlots'
import { useI18n } from '../i18n/I18nContext'
import { useMealSlotSettings } from '../lib/mealSlots'
import { useAddStockContainer, useChangeContainer, useOpenContainers } from '../lib/planning'
import { Icon } from '../components/Icon'
import { ContainerDialog } from '../planner/ContainerDialog'
import { ContainerRow } from '../prepStock/ContainerRow'
import { useNow } from '../ui/useNow'

export function PrepStockPage() {
  const { t, format } = useI18n()
  const now = useNow()
  const settings = useMealSlotSettings()
  const today = toISODate(now)
  const containers = useOpenContainers(today)
  const addOne = useAddStockContainer()
  const change = useChangeContainer()
  const [openContainer, setOpenContainer] = useState<Container | null>(null)

  if (settings.isPending || containers.isPending) return <p className="text-print">{t.common.loading}</p>
  if (settings.isError || containers.isError) {
    return (
      <p role="alert" className="error-text">
        {t.stock.loadFailed}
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
      <h1 className="page-title">{t.stock.title}</h1>

      {groups.length === 0 ? (
        <div className="space-y-2">
          <p className="text-print">{t.stock.empty}</p>
          <Link to="/" className="link-action">
            {t.notFound.toPlanner}
          </Link>
        </div>
      ) : (
        <ul className="border-t-[2.5px] border-ink">
          {groups.map((group) => {
            // The containers are sorted oldest first, so the first one says whether any is old.
            const oldest = containerAge(group.containers[0].cookDate, today)
            return (
              <li key={group.recipeId} className="border-b-2 border-rule">
                {/* <details> is expandable without any state in React. */}
                <details className="group/stock">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
                    <Icon
                      name="chevron-right"
                      size={16}
                      strokeWidth={3}
                      className="shrink-0 text-tape transition-transform group-open/stock:rotate-90"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-marker text-[1.5rem] leading-tight">{group.recipeName}</span>
                      <span className="label-print">{t.stock.summary(group.scheduled, group.free)}</span>
                      {oldest.old && <span className="label-print block text-alert">{t.stock.age(oldest.days)}</span>}
                    </span>
                    <span className="shrink-0 text-right leading-none">
                      <span className="block text-3xl font-extrabold">{group.total}</span>
                      <span className="label-print">{t.stock.containers(group.total)}</span>
                    </span>
                  </summary>

                  <div className="max-w-lg space-y-4 pb-4 pl-7">
                    {groupByCookDate(group.containers).map(({ cookDate, containers }) => {
                      const age = containerAge(cookDate, today)
                      return (
                        <section key={cookDate}>
                          <h3 className="label-print border-b-2 border-rule pb-1">
                            {t.stock.cooked(format.day(cookDate))} ·{' '}
                            <span className={age.old ? 'text-alert' : ''}>{t.stock.age(age.days)}</span>
                          </h3>
                          <ul>
                            {containers.map((container) => (
                              <li key={container.id}>
                                <ContainerRow container={container} onOpen={() => setOpenContainer(container)} />
                              </li>
                            ))}
                          </ul>
                        </section>
                      )
                    })}

                    {/* Manual correction of the free containers, as a stepper. */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="label-print">{t.stock.freeContainers}</span>
                      <span className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={t.stock.removeFree}
                          title={t.stock.removeFree}
                          disabled={change.isPending || group.free === 0}
                          onClick={() => removeOne(group)}
                          className="btn btn-icon"
                        >
                          <Icon name="minus" />
                        </button>
                        <span className="w-6 text-center text-lg font-bold">{group.free}</span>
                        <button
                          type="button"
                          aria-label={t.stock.addFree}
                          title={t.stock.addFree}
                          disabled={addOne.isPending}
                          // Add to the batch of the most recently cooked container.
                          onClick={() => addOne.mutate(group.containers[group.containers.length - 1].batchId)}
                          className="btn btn-icon"
                        >
                          <Icon name="plus" />
                        </button>
                      </span>
                      <span className="text-sm text-print">{t.stock.minusMeansEaten}</span>
                    </div>
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      )}

      {(addOne.isError || change.isError) && (
        <p role="alert" className="error-text">
          {t.common.failed}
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
