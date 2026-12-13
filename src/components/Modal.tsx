import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { Icon } from './Icon'
import { PortalContainerContext } from './portalContainer'

interface ModalProps {
  title: string
  /** Called when the dialog closes: the close button, Escape, or the parent. */
  onClose: () => void
  children: ReactNode
}

/**
 * A modal dialog on top of the page, using the native <dialog> element. The
 * parent shows it by rendering it and hides it by no longer rendering it.
 */
export function Modal({ title, onClose, children }: ModalProps) {
  const { t } = useI18n()
  // A ref gives access to the DOM element, which React itself does not open.
  const ref = useRef<HTMLDialogElement>(null)
  // useId gives a unique id to link the title to the dialog for screen readers.
  const titleId = useId()
  // The open dialog, passed down via context so popovers inside it open inside it.
  // State, not the ref: changing a ref does not rerender, so the context would not update.
  const [portalContainer, setPortalContainer] = useState<HTMLDialogElement>()

  // An effect synchronizes React with a browser API: open as a modal once mounted.
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      // showModal focuses the first button (close); focus the dialog itself instead.
      dialog.focus()
      setPortalContainer(dialog)
    }
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      tabIndex={-1}
      aria-labelledby={titleId}
      // A sheet of the whiteboard, held on by a strip of tape.
      className="board m-auto outline-none w-[calc(100%-1.5rem)] max-w-lg overflow-visible rounded-[3px] p-0 text-ink shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)] backdrop:bg-scrim/45"
    >
      <div className="tape h-3 rounded-t-[3px]" />
      <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto px-5 pt-4 pb-5">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="pt-1.5 text-xl leading-tight font-extrabold tracking-[0.04em] uppercase">{title}</h2>
          <button
            type="button"
            aria-label={t.common.close}
            onClick={() => ref.current?.close()}
            className="btn btn-icon -mr-1 shrink-0 border-transparent bg-transparent text-print"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <PortalContainerContext value={portalContainer}>{children}</PortalContainerContext>
      </div>
    </dialog>
  )
}
