import axios from "axios";

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// Rotas de auth nunca disparam refresh: um 401 nelas é resposta final
// (senha errada / refresh revogado), e tentar refresh aqui geraria loop.
const isAuthRoute = (url = "") => url.includes("auth/refresh") || url.includes("auth/login");

// Refresh em andamento, compartilhado entre requisições que recebem 401 ao mesmo tempo.
// O backend rotaciona o refresh token a cada uso; dois refreshes paralelos com o mesmo
// cookie fariam o segundo reapresentar um token já substituído.
let refreshPromise = null;

// O dedupe acima vale só dentro de uma aba. O cookie de refresh é compartilhado entre abas,
// então duas abas renovando ao mesmo tempo mandariam o mesmo token e o backend (reuse detection)
// revogaria a sessão inteira. A Web Locks API serializa o refresh entre abas: a segunda espera
// a primeira terminar e já sai com o cookie novo. Sem suporte (ou fora de contexto seguro), roda direto.
const runRefreshExclusive = (fn) => {
  if (typeof navigator !== "undefined" && navigator.locks?.request) {
    return navigator.locks.request("of-tv-auth-refresh", fn);
  }

  return fn();
};

// Resolve com { user, token } da resposta de /auth/refresh.
const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = runRefreshExclusive(() => instance.post("auth/refresh"))
      .then((response) => response.data.data)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// Usado ao abrir uma rota privada: o access token só vive em memória, então um F5 recupera a
// sessão pelo cookie de refresh. Passa pelo mesmo dedupe (e pelo Web Lock, onde existir) do interceptor.
export const restoreSession = () => refreshSession();

// Retorna uma função de cleanup que remove o interceptor (evita registro duplicado no StrictMode).
export const setAuthInterceptor = (dispatch) => {
  const interceptorId = instance.interceptors.response.use(
    function onSuccess(response) {
      return response;
    },
    async function onInvalidToken(error) {
      const originalRequest = error.config;

      if (
        error.response?.status !== 401 ||
        !originalRequest ||
        originalRequest._retry ||
        isAuthRoute(originalRequest.url)
      ) {
        throw error;
      }

      originalRequest._retry = true;

      let newToken;
      try {
        ({ token: newToken } = await refreshSession());
      } catch {
        // 401 no refresh: token expirado, revogado ou reuso detectado (o backend não diferencia).
        dispatch({ type: "REVOKE_DATA", payload: { reason: "expired" } });
        throw error;
      }

      dispatch({ type: "ALTER_TOKEN", payload: { newToken } });
      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return instance(originalRequest);
    },
  );

  return () => instance.interceptors.response.eject(interceptorId);
};

export const getSlides = async (token) => {
  const response = await instance.get("slides", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getActiveSlides = async () => {
  const response = await instance.get("active-slides");

  return response.data;
};

export const deleteSlide = async ({ token, id }) => {
  const response = await instance.delete(`slide/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const createSlide = async ({ token, formData }) => {
  const response = await instance.post("slide", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// PUT /slide/:id aceita multipart (mesmo formato do POST). Só os campos enviados mudam;
// sem arquivo no campo "image", a mídia atual é mantida.
export const updateSlide = async ({ token, id, formData }) => {
  const response = await instance.put(`slide/${id}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// PATCH /slides/reorder — `order` precisa conter TODOS os IDs de slide, na nova ordem.
// Responde com a lista completa já reordenada (mesmo formato de GET /slides).
export const reorderSlides = async ({ token, order }) => {
  const response = await instance.patch(
    "slides/reorder",
    { order },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

// GET /users (admin) → { data: [{ _id, userName, email, role }] }
export const getUsers = async (token) => {
  const response = await instance.get("users", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// PATCH /users/:id/role (admin), body { role: "viewer" | "editor" | "admin" }
export const updateUserRole = async ({ token, id, role }) => {
  const response = await instance.patch(
    `users/${id}/role`,
    { role },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

// Mensagem de erro da API ({ message: string | string[] }) com fallback para a do axios.
export const getApiErrorMessage = (error) => {
  const message = error?.response?.data?.message;

  if (Array.isArray(message)) {
    return message.join(" ");
  }

  return message || error?.message || "Erro inesperado";
};

export const loginUser = async (userData) => {
  const response = await instance.post("auth/login", userData);

  return response.data;
};
