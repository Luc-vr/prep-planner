import { Icon } from '../components/Icon'
import type { ContainerStatus } from '../domain/containers'
import { useI18n } from '../i18n/I18nContext'

interface ContainerMarkProps {
  recipeName: string
  status: ContainerStatus
  onOpen: () => void
}

// One look per status, like marks on a whiteboard: written when planned,
// boxed when it is in stock, ticked and half-wiped once eaten.
const statusClasses: Record<ContainerStatus, string> = {
  planned: 'text-ink',
  in_stock: 'border-[2.5px] border-ink px-1.5 text-ink rounded-[4px_9px_5px_8px/8px_4px_9px_5px]',
  eaten: 'text-wiped',
  discarded: 'text-wiped line-through',
}

/** A container in the week view, written in marker. */
export function ContainerMark({ recipeName, status, onOpen }: ContainerMarkProps) {
  const { t } = useI18n()
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`-ml-1 inline-flex min-h-9 max-w-full lg:min-h-7 items-center gap-1 px-1 text-left font-marker text-[1.3rem] leading-none decoration-tape decoration-2 underline-offset-4 hover:underline ${statusClasses[status]}`}
    >
      {status === 'eaten' && <Icon name="tick" size={18} strokeWidth={2.8} className="shrink-0 text-tick" />}
      <span className="min-w-0">{recipeName}</span>
      {/* The status is visible as a mark; screen readers get it as text. */}
      <span className="sr-only">, {t.containerStatus[status].toLowerCase()}</span>
    </button>
  )
}
