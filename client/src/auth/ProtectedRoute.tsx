import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import type { UserRole } from "../types/auth";
import { useAuth } from "./authContext";

import { getHomeRoute } from "./authRoutes";

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export default function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { user, status } = useAuth();

  if (status === "loading") {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div
          className="spinner-border text-primary"
          aria-label="Munkamenet ellenőrzés"
          role="status"
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeRoute(user.role)} replace />;
  }

  return children;
}
