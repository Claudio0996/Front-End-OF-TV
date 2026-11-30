import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getUsers, updateUserRole, getApiErrorMessage } from "../../shared/apiClient";
import { ROLES, ROLE_LABELS } from "../../shared/permissions";
import useAuth from "../auth/hooks/useAuth";

import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";

import ui from "../../shared/styles/ui.module.css";
import styles from "./UsersPage.module.css";

const USERS_KEY = ["users"];

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export default function UsersPage() {
  const { state, userId } = useAuth();
  const queryClient = useQueryClient();

  const { data: users = [], isPending, isError, error } = useQuery({
    queryKey: USERS_KEY,
    queryFn: async () => {
      const response = await getUsers(state.token);
      return response.data ?? [];
    },
  });

  const roleMutation = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_KEY });
    },
  });

  let body;
  if (isPending) {
    body = <p className={ui.empty}>Carregando usuários...</p>;
  } else if (isError) {
    body = (
      <div className={ui.empty}>
        <ErrorOutlineIcon />
        <p className={ui.empty_title}>Não foi possível carregar os usuários</p>
        <p>{getApiErrorMessage(error)}</p>
      </div>
    );
  } else if (users.length === 0) {
    body = (
      <div className={ui.empty}>
        <PeopleAltOutlinedIcon />
        <p className={ui.empty_title}>Nenhum usuário encontrado</p>
      </div>
    );
  } else {
    body = (
      <>
        <div className={styles.head} aria-hidden="true">
          <span>Usuário</span>
          <span>Papel</span>
        </div>
        <ul className={styles.list}>
          {users.map((user) => {
            const isSelf = user._id === userId;

            return (
              <li key={user._id} className={styles.row}>
                <div className={styles.user}>
                  <span className={styles.avatar} aria-hidden="true">
                    {getInitials(user.userName)}
                  </span>
                  <div className={styles.user_info}>
                    <p className={styles.user_name}>
                      {user.userName}
                      {isSelf && <span className={styles.self_tag}>Você</span>}
                    </p>
                    <p className={styles.user_email}>{user.email}</p>
                  </div>
                </div>
                <select
                  className={styles.select}
                  aria-label={`Papel de ${user.userName}`}
                  value={user.role}
                  // Evita que o admin tire o próprio acesso por engano.
                  disabled={isSelf || roleMutation.isPending}
                  title={isSelf ? "Você não pode alterar o seu próprio papel" : undefined}
                  onChange={(e) => {
                    roleMutation.mutate({ token: state.token, id: user._id, role: e.target.value });
                  }}
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  return (
    <div className={styles.page}>
      <header className={ui.page_header}>
        <div>
          <h1 className={ui.page_title}>Usuários</h1>
          <p className={ui.page_subtitle}>Defina o que cada pessoa pode fazer no painel.</p>
        </div>
      </header>

      {roleMutation.isError && (
        <p className={`${ui.notice} ${ui.notice_error}`}>
          <ErrorOutlineIcon />
          Erro ao alterar papel: {getApiErrorMessage(roleMutation.error)}
        </p>
      )}

      <section className={ui.card}>{body}</section>
    </div>
  );
}
