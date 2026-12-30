import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { UserButton } from '@clerk/react'
import { cn } from '@/lib/utils'
import { CommandPalette } from '@/features/extras'

const nav = [
  ['/app', 'Dashboard'],
  ['/app/classes', 'Classes'],
  ['/app/calendar', 'Calendar'],
  ['/app/orgs', 'Teams'],
  ['/app/reminders', 'Reminders'],
]

export function AppShell() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('tf-theme', next ? 'dark' : 'light')
    } catch {
      /* the choice just won't be remembered */
    }
  }

  return (
    <div className="min-h-dvh">
      <CommandPalette />
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 py-2">
          <span className="text-lg font-bold text-brand-700 dark:text-brand-300">TutorForge</span>
          <div className="ml-auto flex items-center gap-2">
            <button className="btn btn-sm btn-secondary" onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}>Search</button>
            <button className="btn btn-sm btn-ghost" onClick={toggleTheme}>{dark ? 'Light' : 'Dark'}</button>
            <UserButton />
          </div>
          <nav className="order-last flex w-full gap-1 overflow-x-auto pt-2 md:order-none md:w-auto md:pt-0">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/app'}
                className={({ isActive }) => cn('btn btn-sm whitespace-nowrap', isActive ? 'btn-primary' : 'btn-ghost')}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
