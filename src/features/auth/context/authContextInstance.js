import { createContext } from "react";

// Fica separado do AuthContext.jsx porque o Fast Refresh exige que arquivos .jsx exportem só componentes.
export const initialAuthState = {
  user: null,
  token: null,
  sessionExpired: false,
  // true até a tentativa de recuperar a sessão pelo cookie de refresh terminar (ver AuthContext).
  isRestoring: true,
};

export const AuthContext = createContext(initialAuthState);
