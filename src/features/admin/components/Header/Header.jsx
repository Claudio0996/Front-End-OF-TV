import { Link } from "react-router";
import style from "./Header.module.css";

export default function Header({ totalSlides, onOpenModal, canCreate = false, canManageUsers = false }) {
  return (
    <header className={style.header}>
      <div className={style.header_container}>
        <h1 className={style.header_title}>Gerenciar Slides</h1>
        <p>{totalSlides ? totalSlides : 0} Slides cadastrados</p>
      </div>

      <div className={style.header_actions}>
        {canManageUsers && (
          <Link to="/admin/users" className={style.header_link}>
            Usuários
          </Link>
        )}
        {canCreate && (
          <button
            className={style.header_button}
            onClick={() => {
              onOpenModal("create");
            }}
          >
            + Novo Slide
          </button>
        )}
      </div>
    </header>
  );
}
