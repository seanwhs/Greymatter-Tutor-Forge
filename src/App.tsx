import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ClerkLoaded, ClerkLoading, useAuth } from "@clerk/react";
import { Landing } from "./features/Landing";
import { AppShell } from "./components/AppShell";

const Dashboard = lazy(() =>
  import("./features/dashboard/Dashboard").then((m) => ({ default: m.Dashboard }))
);
const ClassesPage = lazy(() =>
  import("./features/classes/ClassesPage").then((m) => ({ default: m.ClassesPage }))
);
const ClassDetail = lazy(() =>
  import("./features/classes/ClassDetail").then((m) => ({ default: m.ClassDetail }))
);
const OrgsPage = lazy(() =>
  import("./features/orgs/OrgsPage").then((m) => ({ default: m.OrgsPage }))
);
const CalendarPage = lazy(() =>
  import("./features/sessions/CalendarPage").then((m) => ({ default: m.CalendarPage }))
);
const RemindersPage = lazy(() =>
  import("./features/reminders/RemindersPage").then((m) => ({ default: m.RemindersPage }))
);
const ParentPortalPage = lazy(() =>
  import("./features/parent/ParentPortal").then((m) => ({ default: m.ParentPortalPage }))
);

function Splash() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <Splash />;
  if (!isSignedIn) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function HomeGate() {
  const { isSignedIn } = useAuth();
  if (isSignedIn) return <Navigate to="/app" replace />;
  return <Landing />;
}

function Fallback() {
  return <p className="p-6 text-sm text-slate-500">Loading…</p>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <ClerkLoading>
                <Splash />
              </ClerkLoading>
              <ClerkLoaded>
                <HomeGate />
              </ClerkLoaded>
            </>
          }
        />
        <Route
          path="/p/:token"
          element={
            <Suspense fallback={<Fallback />}>
              <ParentPortalPage />
            </Suspense>
          }
        />
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route
            index
            element={
              <Suspense fallback={<Fallback />}>
                <Dashboard />
              </Suspense>
            }
          />
          <Route
            path="classes"
            element={
              <Suspense fallback={<Fallback />}>
                <ClassesPage />
              </Suspense>
            }
          />
          <Route
            path="classes/:id"
            element={
              <Suspense fallback={<Fallback />}>
                <ClassDetail />
              </Suspense>
            }
          />
          <Route
            path="orgs"
            element={
              <Suspense fallback={<Fallback />}>
                <OrgsPage />
              </Suspense>
            }
          />
          <Route
            path="calendar"
            element={
              <Suspense fallback={<Fallback />}>
                <CalendarPage />
              </Suspense>
            }
          />
          <Route
            path="reminders"
            element={
              <Suspense fallback={<Fallback />}>
                <RemindersPage />
              </Suspense>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
