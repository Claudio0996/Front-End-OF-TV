import { NavLink, Outlet } from "react-router";
import SlideshowOutlinedIcon from "@mui/icons-material/SlideshowOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";

import useAuth from "../features/auth/hooks/useAuth";
import { ROLE_LABELS } from "../shared/permissions";
import styles from "./AdminLayout.module.css";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

const navClass = ({ isActive }) => `${styles.nav_link} ${isActive ? styles.nav_link_active : ""}`;

// Moldura das páginas do painel: barra lateral fixa + área de conteúdo.
export default function AdminLayout() {
  const { state, role, can } = useAuth();
  const userName = state.user?.userName ?? "Usuário";

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <img src="/logo.png" alt="OF TV" className={styles.brand_logo} />
        </div>

        <nav className={styles.nav} aria-label="Navegação principal">
          <span className={styles.nav_label}>Conteúdo</span>
          <NavLink to="/admin" end className={navClass}>
            <SlideshowOutlinedIcon />
            Slides
          </NavLink>
          {can("users:manage") && (
            <NavLink to="/admin/users" className={navClass}>
              <PeopleAltOutlinedIcon />
              Usuários
            </NavLink>
          )}

          <span className={styles.nav_label}>Exibição</span>
          <a href="/slides" target="_blank" rel="noreferrer" className={styles.nav_link}>
            <OpenInNewOutlinedIcon />
            Abrir player
          </a>
        </nav>

        <div className={styles.user}>
          <span className={styles.user_avatar} aria-hidden="true">
            {getInitials(userName)}
          </span>
          <div className={styles.user_info}>
            <span className={styles.user_name}>{userName}</span>
            <span className={styles.user_role}>{ROLE_LABELS[role] ?? "Sem papel"}</span>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
