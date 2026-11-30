import { Navigate, Outlet } from "react-router";
import useAuth from "../features/auth/hooks/useAuth";

// Protege rotas por permissão (usar dentro de PrivateRoute, que já garante o login).
export default function RoleRoute({ permission, redirectTo = "/admin" }) {
  const { can } = useAuth();

  if (!can(permission)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
