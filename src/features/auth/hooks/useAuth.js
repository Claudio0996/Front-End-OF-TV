import { useContext } from "react";
import { AuthContext } from "../context/authContextInstance";
import { decodeJwtPayload } from "../../../shared/jwt";
import { hasPermission } from "../../../shared/permissions";

export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("Contexto não existe");
  }

  // O papel vem do JWT atual: o refresh relê o papel do banco, então uma troca de papel
  // aparece no próximo refresh sem novo login. Fallback: `user.role` da resposta do login.
  const tokenPayload = decodeJwtPayload(context.state.token);
  const role = tokenPayload?.role ?? context.state.user?.role ?? null;
  const userId = tokenPayload?.id ?? context.state.user?._id ?? null;

  return {
    ...context,
    role,
    userId,
    can: (action) => hasPermission(role, action),
  };
}
