import { Link, NavLink, Outlet } from 'react-router'
import { Icon } from '../components/Icon'
import { MainNav } from './MainNav'

/**
 * Shell around every page: the whiteboard inside its frame, with a printed
 * header strip and a line of blue tape. On a phone the main navigation sits
 * at the bottom, within reach of your thumb.
 */
export function AppLayout() {
  return (
    <div className="min-h-dvh p-1.5 md:p-2.5">
      <div className="board min-h-[calc(100dvh-0.75rem)] rounded-[3px] pb-24 md:min-h-[calc(100dvh-1.25rem)] md:pb-10">
        <header className="flex h-14 items-center gap-8 px-4 md:px-7">
          <Link to="/" className="text-xl font-extrabold tracking-[0.08em] whitespace-nowrap uppercase">
            Prep Planner
          </Link>
          <MainNav />
          <NavLink
            to="/settings"
            aria-label="Instellingen"
            title="Instellingen"
            className={({ isActive }) =>
              `ml-auto grid size-10 place-items-center rounded-[2px] border-2 ${isActive ? 'border-ink text-ink' : 'border-transparent text-print hover:text-ink'}`
            }
          >
            <Icon name="settings" size={22} strokeWidth={2} />
          </NavLink>
        </header>
        <div className="tape h-3" />
        <main className="mx-auto max-w-[1400px] px-4 py-5 md:px-7">
          {/* The matching child route renders here. */}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
