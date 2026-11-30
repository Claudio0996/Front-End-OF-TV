import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import AuthContextProvider from "./features/auth/context/AuthContext.jsx";
import router from "./routes/router.jsx";
import { registerMediaCache } from "./shared/mediaCache.js";

// Dados ficam "frescos" por 30s: navegar entre telas reaproveita o cache em vez de refazer a
// requisição. As mutations já invalidam as queries que alteram, então a tela atualiza na hora.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
});

registerMediaCache();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthContextProvider>
        <RouterProvider router={router} />
      </AuthContextProvider>
    </QueryClientProvider>
  </StrictMode>,
);
