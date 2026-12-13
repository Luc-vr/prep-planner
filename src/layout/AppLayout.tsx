import { Outlet } from 'react-router'
import { MainNav } from './MainNav'

/** Shell around every page: main navigation on top, the current page below. */
export function AppLayout() {
  return (
    <div className="mx-auto max-w-5xl">
      <MainNav />
      <main className="p-4">
        {/* The matching child route renders here. */}
        <Outlet />
      </main>
    </div>
  )
}
