import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { LoadingState } from "@/components/ui/States";
import { useAuth } from "@/features/auth/AuthContext";
import { legacyPathFor } from "@/lib/routes";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { StandaloneHeader } from "@/components/StandaloneHeader";

const HomePage = lazy(() => import("@/pages/HomePage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const DirectoryPages = lazy(() => import("@/pages/DirectoryPages"));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage"));
const ReceiptPage = lazy(() => import("@/pages/ReceiptPage"));
const SchedulePages = lazy(() => import("@/pages/SchedulePages"));
const AccessDeniedPage = lazy(() => import("@/pages/AccessDeniedPage"));

function RequireAuth() {
  const { isAuthenticated, isReady } = useAuth();
  const location = useLocation();
  if (!isReady) return <p role="status" className="p-6">Checking your session…</p>;
  if (!isAuthenticated)
    return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

function RequireStaff() {
  const { isStaff } = useAuth();
  return isStaff ? <Outlet /> : <Navigate to="/access-denied" replace />;
}

function AuthOnly({ mode }: { mode: "login" | "signup" }) {
  const { isAuthenticated, isReady } = useAuth();
  const location = useLocation();
  if (!isReady) return <p role="status" className="p-6">Checking your session…</p>;
  if (isAuthenticated)
    return (
      <Navigate
        to={
          (location.state as { from?: { pathname?: string } } | null)?.from
            ?.pathname || "/dashboard"
        }
        replace
      />
    );
  return <AuthPage mode={mode} />;
}

function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <StandaloneHeader actions={<a className="standalone-action-link standalone-home-link" href="/">Home</a>} />
      <main className="auth-page">
        <section className="auth-main mx-auto my-auto w-full max-w-xl text-center">
          <p className="auth-sub">404 · NOT FOUND</p>
          <h1 className="auth-heading">That page is out of bounds.</h1>
          <p className="auth-sub">
            The address may be outdated or the page may have moved.
          </p>
          <a className="btn btn-accent mt-4 rounded-pill px-4" href="/">
            Back to club home
          </a>
        </section>
      </main>
    </div>
  );
}

function LegacyOrNotFound() {
  const location = useLocation();
  const destination = legacyPathFor(location.pathname);
  if (destination)
    return <Navigate to={`${destination}${location.search}`} replace />;
  return <NotFoundPage />;
}

function RouteScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const currentKey = useRef(location.key);

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const savePosition = () => {
      positions.current.set(currentKey.current, window.scrollY);
    };
    window.addEventListener("scroll", savePosition, { passive: true });
    return () => {
      window.removeEventListener("scroll", savePosition);
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    const previousKey = currentKey.current;
    if (previousKey !== location.key) {
      if (!positions.current.has(previousKey)) {
        positions.current.set(previousKey, window.scrollY);
      }
    }
    currentKey.current = location.key;
    const nextPosition =
      navigationType === "POP" ? positions.current.get(location.key) ?? 0 : 0;
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: nextPosition, behavior: "instant" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.key, navigationType]);

  return null;
}

export default function App() {
  return (
    <>
      <RouteScrollManager />
      <Suspense
        fallback={
          <div className="min-vh-100 d-flex align-items-center justify-content-center">
            <LoadingState label="Opening the clubhouse…" />
          </div>
        }
      >
        <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthOnly mode="login" />} />
        <Route path="/signup" element={<AuthOnly mode="signup" />} />

        <Route element={<RequireAuth />}>
          <Route path="/checkout/:planSlug" element={<CheckoutPage />} />
          <Route path="/receipt/:receiptNo" element={<ReceiptPage />} />
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/members"
              element={<DirectoryPages page="members" />}
            />
            <Route
              path="/coaches"
              element={<DirectoryPages page="coaches" />}
            />
            <Route path="/staff" element={<DirectoryPages page="staff" />} />
            <Route path="/sports" element={<DirectoryPages page="sports" />} />
            <Route
              path="/facilities"
              element={<DirectoryPages page="facilities" />}
            />
            <Route
              path="/tournaments"
              element={<DirectoryPages page="tournaments" />}
            />
            <Route
              path="/registrations"
              element={<DirectoryPages page="registrations" />}
            />
            <Route
              path="/sessions"
              element={<SchedulePages page="sessions" />}
            />
            <Route
              path="/attendance"
              element={<SchedulePages page="attendance" />}
            />
            <Route path="/access-denied" element={<AccessDeniedPage />} />
            <Route element={<RequireStaff />}>
              <Route
                path="/equipment"
                element={<DirectoryPages page="equipment" />}
              />
              <Route
                path="/memberships"
                element={<DirectoryPages page="memberships" />}
              />
              <Route
                path="/payments"
                element={<DirectoryPages page="payments" />}
              />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<LegacyOrNotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
