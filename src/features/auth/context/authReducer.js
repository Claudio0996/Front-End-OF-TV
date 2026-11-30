const authReducer = (state, action) => {
  switch (action.type) {
    case "SET_USER": {
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        sessionExpired: false,
      };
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
      };
    }

    default: {
      return state;
    }
  }
};

export default authReducer;
