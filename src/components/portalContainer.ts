import { createContext } from 'react'

/**
 * Where popovers (a calendar, a list of options) are placed in the DOM. A
 * modal <dialog> makes everything outside it unreachable, so Modal provides
 * its own element here and popovers inside it open inside the dialog.
 * Undefined means the default: the end of <body>.
 */
export const PortalContainerContext = createContext<Element | undefined>(undefined)
