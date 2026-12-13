import { NavLink } from 'react-router'

const sections = [
  { to: '/', label: 'Planner' },
  { to: '/recipes', label: 'Recepten' },
  { to: '/stock', label: 'Prepvoorraad' },
  { to: '/shopping', label: 'Boodschappen' },
]

/** NavLink calls this with isActive, based on the current URL. */
function linkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'font-bold underline' : 'hover:underline'
}

/** Main navigation: the four sections plus a settings icon. */
export function MainNav() {
  return (
    <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b p-4">
      {sections.map((section) => (
        <NavLink
          key={section.to}
          to={section.to}
          // Without `end`, "/" would count as active on every page.
          // Other links stay active on sub-pages, e.g. /recipes/123.
          end={section.to === '/'}
          className={linkClass}
        >
          {section.label}
        </NavLink>
      ))}
      <NavLink
        to="/settings"
        aria-label="Instellingen"
        title="Instellingen"
        className={(state) => `ml-auto ${linkClass(state)}`}
      >
        <span aria-hidden="true">⚙</span>
      </NavLink>
    </nav>
  )
}
