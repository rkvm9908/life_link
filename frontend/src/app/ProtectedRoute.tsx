
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../features/auth/hooks/useAuth";
import type { UserRole } from "../features/auth/types/auth";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const {
    isAuthenticated,
    isInitializing,
    user,
  } = useAuth();

  const location = useLocation();

  // Wait until the saved session has been checked.
  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4">
        <div className="text-center">
          <div className="mx-auto size-9 animate-spin rounded-full border-4 border-outline border-t-brand" />
          <p className="mt-4 text-sm font-medium text-content-secondary">
            Restoring your session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (
    allowedRoles &&
    (!user || !allowedRoles.includes(user.role))
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
