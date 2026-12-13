import { useContext, type ReactNode } from 'react'
import { Popover } from 'react-aria-components'
import { PortalContainerContext } from './portalContainer'

interface PopoverSheetProps {
  children: ReactNode
  className?: string
}

/**
 * A small sheet of whiteboard with a strip of tape on top, that opens next to
 * the field it belongs to (a date field's calendar, a select's options).
 * React Aria positions it and closes it on Escape or a click outside.
 */
export function PopoverSheet({ children, className = '' }: PopoverSheetProps) {
  const portalContainer = useContext(PortalContainerContext)
  return (
    <Popover
      UNSTABLE_portalContainer={portalContainer}
      offset={6}
      className={`board flex flex-col rounded-[3px] shadow-[0_16px_32px_-12px_rgb(0_0_0/0.45)] ${className}`}
    >
      <div className="tape h-2 shrink-0 rounded-t-[3px]" />
      {children}
    </Popover>
  )
}
