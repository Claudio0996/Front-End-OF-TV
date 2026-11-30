// Espelha as regras de rota do backend (requireRole). O backend continua sendo a autoridade:
// isto só decide o que mostrar na interface.
export const ROLES = ["viewer", "editor", "admin"];

export const ROLE_LABELS = {
  viewer: "Visualizador",
  editor: "Editor",
  admin: "Administrador",
};

const PERMISSIONS = {
  viewer: [],
  editor: ["slide:create", "slide:edit", "slide:reorder"],
  admin: ["slide:create", "slide:edit", "slide:reorder", "slide:delete", "users:manage"],
};

export function hasPermission(role, action) {
  return PERMISSIONS[role]?.includes(action) ?? false;
}
