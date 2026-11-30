import { useReducer, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { setAuthInterceptor } from "../../../shared/apiClient";

import authReducer from "./authReducer";
import { AuthContext, initialAuthState } from "./authContextInstance";

export default function AuthContextProvider({ children }) {
  const [authState, authDispatch] = useReducer(authReducer, initialAuthState);
  const queryClient = useQueryClient();
  const previousToken = useRef(authState.token);

  useEffect(() => {
    const removeInterceptor = setAuthInterceptor(authDispatch);

    return removeInterceptor;
  }, []);

  // Quando a sessão termina (tinha token e deixou de ter), descarta o cache do React Query
  // para não manter slides/usuários do admin em memória depois do logout.
  useEffect(() => {
    if (previousToken.current && !authState.token) {
      queryClient.removeQueries();
    }
    previousToken.current = authState.token;
  }, [authState.token, queryClient]);

  const ctxValue = {
    state: authState,
    dispatch: authDispatch,
  };
  return <AuthContext.Provider value={ctxValue}>{children}</AuthContext.Provider>;
}
