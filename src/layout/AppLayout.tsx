import { Link, NavLink, Outlet } from 'react-router'
import { GuestNotice } from '../auth/GuestNotice'
import { TapeLogo } from '../brand/TapeLogo'
import { Icon } from '../components/Icon'
import { useI18n } from '../i18n/I18nContext'
import { MainNav } from './MainNav'

/**
 * Shell around every page: the whiteboard, edge to edge, with a printed
 * header strip and a line of tape. On a phone the main navigation sits
 * at the bottom, within reach of your thumb.
 */
export function AppLayout() {
  const { t } = useI18n()
  return (
    <div className="board-surface min-h-dvh pb-24 md:pb-10">
      <header className="flex h-14 items-center gap-8 px-4 md:px-7">
        {/* The tape logo stands in for "Prep"; the label keeps the full name for screen readers. */}
        <Link
          to="/"
          aria-label="Prep Planner"
          className="flex items-center gap-1 text-xl font-extrabold tracking-[0.08em] whitespace-nowrap uppercase"
        >
          <TapeLogo className="h-9 w-auto" />
          Planner
        </Link>
        <MainNav />
        <NavLink
          to="/settings"
          aria-label={t.nav.settings}
          title={t.nav.settings}
          className={({ isActive }) =>
            `ml-auto grid size-10 place-items-center rounded-[2px] border-2 ${isActive ? 'border-ink text-ink' : 'border-transparent text-print hover:text-ink'}`
          }
        >
          <Icon name="settings" size={22} strokeWidth={2} />
        </NavLink>
      </header>
      <div className="tape h-3" />
      <main className="mx-auto max-w-[1400px] px-4 py-5 md:px-7">
        <GuestNotice />
        {/* The matching child route renders here. */}
        <Outlet />
      </main>
    </div>
  )
}
