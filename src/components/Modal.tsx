import { useEffect, useRef, type ReactNode } from 'react'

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
  // A ref gives access to the DOM element, which React itself does not open.
  const ref = useRef<HTMLDialogElement>(null)

  // An effect synchronizes React with a browser API: open as a modal once mounted.
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-full max-w-lg rounded p-4 backdrop:bg-black/40"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" aria-label="Sluiten" onClick={() => ref.current?.close()}>
          ✕
        </button>
      </div>
      {children}
    </dialog>
  )
}
