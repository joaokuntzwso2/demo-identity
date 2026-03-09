import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { adminRoles } from "../config";
import { useAuth } from "./useAuth";
import { Loading } from "../components/Loading";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loading label="Checking session…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

export function RequireRole({ children }: { children: React.ReactNode }) {
  const { isLoading, getRoles } = useAuth();
  const [allowed, setAllowed] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const roles = await getRoles();
        const required = adminRoles();
        const ok = roles.some(r => required.includes(r.toLowerCase()));
        if (mounted) setAllowed(ok);
      } catch {
        if (mounted) setAllowed(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [getRoles]);

  if (isLoading || allowed === null) return <Loading label="Validating access…" />;
  if (!allowed) return <Navigate to="/forbidden" replace />;

  return <>{children}</>;
}
