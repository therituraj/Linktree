import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadError } from "../components/ui";
import { useAuth } from "../context/auth";
import NotFound from "../pages/public/NotFound";

export function RequireAuth() {
  const { user, loading, error } = useAuth();
  const location = useLocation();

  if (loading) return <div className="min-h-dvh" role="status" aria-label="Loading" />;
  if (error && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <LoadError message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }
  if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** Hides the admin area. The API enforces the same rule on every request. */
export function RequireAdmin() {
  const { user } = useAuth();
  return user?.role === "admin" ? <Outlet /> : <NotFound />;
}
