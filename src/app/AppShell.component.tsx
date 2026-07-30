import { Outlet } from '@tanstack/react-router'

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <a href="/" className="topbar__brand">
          Smart Logistics
        </a>
        <nav className="topbar__nav">
          <a href="/">Аукционы</a>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
