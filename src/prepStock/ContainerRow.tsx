import type { Container } from '../domain/containers'
import { Icon } from '../components/Icon'
import { useI18n } from '../i18n/I18nContext'

interface ContainerRowProps {
  container: Container
  onOpen: () => void
}

/** One container in the prep stock: where it is scheduled, or that it is still free. */
export function ContainerRow({ container, onOpen }: ContainerRowProps) {
  const { t, format } = useI18n()
  const { scheduledDate, mealSlot } = container
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group/row flex min-h-11 w-full items-center gap-3 border-b border-dashed border-rule text-left"
    >
      {scheduledDate && mealSlot ? (
        <>
          <span className="w-24 font-semibold">{format.day(scheduledDate)}</span>
          <span className="label-print flex-1">{t.mealSlots[mealSlot]}</span>
        </>
      ) : (
        <>
          <span className="w-24 font-semibold text-print">{t.free}</span>
          <span className="flex-1 text-sm text-print">{t.stock.notScheduled}</span>
        </>
      )}
      <Icon
        name="chevron-right"
        size={16}
        strokeWidth={3}
        className="text-tape opacity-50 transition-opacity group-hover/row:opacity-100"
      />
    </button>
  )
}
