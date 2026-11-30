const authReducer = (state, action) => {
  switch (action.type) {
    case "SET_USER": {
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        sessionExpired: false,
        isRestoring: false,
      };
    }
    case "RESTORE_SESSION": {
      // Um login feito enquanto a restauração estava em andamento prevalece.
      if (state.token) {
        return { ...state, isRestoring: false };
      }

      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isRestoring: false,
      };
    }
    case "RESTORE_FAILED": {
      // Sem cookie válido ao abrir a app: só segue deslogado, sem aviso de sessão expirada.
      return { ...state, isRestoring: false };
    }
    case "ALTER_TOKEN": {
      return {
        ...state,
        token: action.payload.newToken,
      };
    }
    case "REVOKE_DATA": {
      return {
        user: null,
        token: null,
        // true quando a sessão caiu sozinha (refresh falhou), para a tela de login avisar.
        sessionExpired: action.payload?.reason === "expired",
        isRestoring: false,
      };
    }

    default: {
      return state;
    }
  }
};

export default authReducer;
