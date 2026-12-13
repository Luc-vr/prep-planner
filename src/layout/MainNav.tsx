import { NavLink } from 'react-router'
import { useI18n } from '../i18n/I18nContext'
import type { Messages } from '../i18n/nl'

// The label is a key into t.nav, so the text follows the chosen language.
const sections: { to: string; label: keyof Messages['nav'] }[] = [
  { to: '/', label: 'planner' },
  { to: '/recipes', label: 'recipes' },
  { to: '/stock', label: 'stock' },
  { to: '/shopping', label: 'shopping' },
]

/** NavLink calls this with isActive, based on the current URL. The active section is boxed in marker. */
function linkClass({ isActive }: { isActive: boolean }) {
  const base =
    'flex min-h-11 items-center justify-center rounded-[2px] border-2 px-1 text-[0.75rem] font-bold tracking-normal uppercase min-[400px]:text-[0.8rem] md:min-h-10 md:px-3 md:text-[0.95rem] md:tracking-[0.05em]'
  return `${base} ${isActive ? 'border-ink text-ink' : 'border-transparent text-print hover:text-ink'}`
}

/**
 * Main navigation: the four sections. On a phone it is a bar fixed to the
 * bottom of the screen, on wider screens it sits in the header.
 */
export function MainNav() {
  const { t } = useI18n()
  return (
    <nav
      aria-label={t.nav.mainMenu}
      className="board-surface fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 gap-1 border-t-[6px] border-tape px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:static md:z-auto md:flex md:gap-1.5 md:border-0 md:bg-none md:p-0"
    >
      {sections.map((section) => (
        <NavLink
          key={section.to}
          to={section.to}
          // Without `end`, "/" would count as active on every page.
          // Other links stay active on sub-pages, e.g. /recipes/123.
          end={section.to === '/'}
          className={linkClass}
        >
          {t.nav[section.label]}
        </NavLink>
      ))}
    </nav>
  )
}
