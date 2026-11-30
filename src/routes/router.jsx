import { createBrowserRouter } from "react-router";
import PlayerPage from "../features/player/PlayerPage";
import LoginPage from "../features/auth/LoginPage";
import AdminPage from "../features/admin/AdminPage";
import UsersPage from "../features/users/UsersPage";
import PrivateRoute from "../app/PrivateRoute";
import RoleRoute from "../app/RoleRoute";
import AdminLayout from "../app/AdminLayout";

const router = createBrowserRouter([
  {
    path: "/admin",
    element: <PrivateRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminPage /> },
          {
            element: <RoleRoute permission="users:manage" />,
            children: [{ path: "users", element: <UsersPage /> }],
          },
        ],
      },
    ],
  },
  { path: "/slides", element: <PlayerPage /> },
  { path: "/", element: <LoginPage /> },
]);

export default router;
