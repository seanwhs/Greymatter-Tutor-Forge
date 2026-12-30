import { ClerkProvider, Show, useAuth } from '@clerk/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode, Component, Suspense, lazy, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import { Toaster } from 'sonner'
import { AppShell } from './components/AppShell'
import { Landing } from './features/Landing'
import './styles/index.css'
const Dashboard = lazy(() => import('./features/dashboard/Dashboard').then((x) => ({ default: x.Dashboard })))
const ClassesPage = lazy(() => import('./features/classes/ClassesPage').then((x) => ({ default: x.ClassesPage })))
const ClassDetail = lazy(() => import('./features/classes/ClassDetail').then((x) => ({ default: x.ClassDetail })))
const OrgsPage = lazy(() => import('./features/orgs/OrgsPage').then((x) => ({ default: x.OrgsPage })))
const CalendarPage = lazy(() => import('./features/sessions/CalendarPage').then((x) => ({ default: x.CalendarPage })))
const RemindersPage = lazy(() => import('./features/reminders/RemindersPage').then((x) => ({ default: x.RemindersPage })))
const ParentPortalPage = lazy(() => import('./features/parent/ParentPortal').then((x) => ({ default: x.ParentPortalPage })))

// set the theme before first paint, on public pages too
let savedTheme: string | null = null
try {
  savedTheme = localStorage.getItem('tf-theme')
} catch {
  /* storage blocked: follow the system */
}
document.documentElement.classList.toggle('dark', savedTheme ? savedTheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <div className="text-center">
          <p className="mb-3 text-slate-600">Something went wrong.</p>
          <button
            className="btn btn-primary"
            onClick={() => location.reload()}
          >
            Reload
          </button>
        </div>
      </div>
    ) : (
      this.props.children
    )
  }
}

function AuthGate({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth()
  if (!isLoaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    )
  }
  if (!isSignedIn) return <Navigate to="/" replace />
  return <>{children}</>
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p className="p-6 text-sm">Loading…</p>}>
      <Routes>
        <Route path="/p/:token" element={<ParentPortalPage />} />
        <Route
          path="/"
          element={
            <>
              <Show when="signed-in">
                <Navigate to="/app" replace />
              </Show>
              <Show when="signed-out">
                <Landing />
              </Show>
            </>
          }
        />
        <Route
          path="/app"
          element={
            <AuthGate>
              <AppShell />
            </AuthGate>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="classes/:id" element={<ClassDetail />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="orgs" element={<OrgsPage />} />
          <Route path="reminders" element={<RemindersPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
    </BrowserRouter>
  )
}

const pk = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
if (!pk) {
  console.warn('Missing VITE_CLERK_PUBLISHABLE_KEY')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Boundary>
      <ClerkProvider afterSignOutUrl="/" publishableKey={pk || 'pk_test_placeholder'}>
        <QueryClientProvider client={queryClient}>
          <App />
          <Toaster richColors position="top-right" closeButton />
        </QueryClientProvider>
      </ClerkProvider>
    </Boundary>
  </StrictMode>,
)
