import { createContext } from "react";

// Fica separado do AuthContext.jsx porque o Fast Refresh exige que arquivos .jsx exportem só componentes.
export const initialAuthState = {
  user: null,
  token: null,
  sessionExpired: false,
};

export const AuthContext = createContext(initialAuthState);
