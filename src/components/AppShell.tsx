import { NavLink, Outlet } from "react-router-dom";
import { UserButton } from "@clerk/clerk-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const nav = [
  { to: "/app", label: "Dashboard", end: true },
  { to: "/app/classes", label: "Classes" },
  { to: "/app/calendar", label: "Calendar" },
  { to: "/app/orgs", label: "Teams" },
  { to: "/app/reminders", label: "Reminders" },
];

export function AppShell() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Logo />
          <nav className="order-last flex w-full gap-1 overflow-x-auto pt-2 md:order-none md:w-auto md:pt-0">
            {nav.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `btn btn-sm whitespace-nowrap ${
                    isActive ? "btn-primary" : "btn-ghost"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
