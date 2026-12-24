import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import PageLoader from "../ui/PageLoader";
import { hasPermission } from "../../middleware/authMiddleware";
import type { Role } from "../../types/authentication";

/**
 * Wraps routes that need a signed-in user, optionally with certain roles.
 * The real protection is on the server; this only keeps people away from pages they can't use.
 */
export default function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !hasPermission(user.role, roles)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
