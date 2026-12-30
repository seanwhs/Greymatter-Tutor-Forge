import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SignedIn, SignedOut, useAuth } from "@clerk/clerk-react";
import { Landing } from "./pages/Landing";
import { AppShell } from "./components/AppShell";
import { ParentPortalPage } from "./pages/ParentPortal";

const Dashboard = lazy(() =>
  import("./pages/Dashboard").then((m) => ({ default: m.Dashboard }))
);
const ClassesPage = lazy(() =>
  import("./pages/ClassesPage").then((m) => ({ default: m.ClassesPage }))
);
const ClassDetail = lazy(() =>
  import("./pages/ClassDetail").then((m) => ({ default: m.ClassDetail }))
);
const OrgsPage = lazy(() =>
  import("./pages/OrgsPage").then((m) => ({ default: m.OrgsPage }))
);
const CalendarPage = lazy(() =>
  import("./pages/CalendarPage").then((m) => ({ default: m.CalendarPage }))
);
const RemindersPage = lazy(() =>
  import("./pages/RemindersPage").then((m) => ({ default: m.RemindersPage }))
);

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }
  if (!isSignedIn) return <Navigate to="/" replace />;
  return <>{children}</>;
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
              <SignedOut>
                <Landing />
              </SignedOut>
              <SignedIn>
                <Navigate to="/app" replace />
              </SignedIn>
            </>
          }
        />
        <Route path="/p/:token" element={<ParentPortalPage />} />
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
