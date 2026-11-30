import { useEffect } from "react";
import { Navigate, Outlet } from "react-router";

import useAuth from "../features/auth/hooks/useAuth";
import { restoreSession } from "../shared/apiClient";

export default function PrivateRoute() {
  const { state, dispatch } = useAuth();
  const { isRestoring } = state;

  // O access token só vive em memória: ao abrir/recarregar uma rota privada, recupera a sessão
  // pelo cookie de refresh. Fica aqui (e não no AuthContext) para que o player público e a tela
  // de login não rotacionem o refresh token a cada carregamento.
  // No StrictMode o efeito roda duas vezes, mas as duas chamadas compartilham o mesmo refresh.
  useEffect(() => {
    if (!isRestoring) return;

    restoreSession()
      .then(({ user, token }) => dispatch({ type: "RESTORE_SESSION", payload: { user, token } }))
      .catch(() => dispatch({ type: "RESTORE_FAILED" }));
  }, [isRestoring, dispatch]);

  // Ainda tentando recuperar a sessão: não redireciona antes da hora.
  if (isRestoring) {
    return null;
  }

  if (!state.user || !state.token) {
    return <Navigate to="/" />;
  }

  return <Outlet />;
}
