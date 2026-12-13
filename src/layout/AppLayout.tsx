import { Outlet } from 'react-router'

/** Shell around every page. The main navigation is added here in the next step. */
export function AppLayout() {
  return (
    <main className="mx-auto max-w-5xl p-4">
      {/* The matching child route renders here. */}
      <Outlet />
    </main>
  )
}
