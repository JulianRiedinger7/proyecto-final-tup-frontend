import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "@/features/AuthContext";
import { getRedirectPath } from "@/features/auth/authRedirect";

export function PublicOnlyRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (user) {
    return <Navigate to={getRedirectPath(location.state)} replace />;
  }

  return <Outlet />;
}
