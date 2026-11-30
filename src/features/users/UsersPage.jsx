import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getUsers, updateUserRole, getApiErrorMessage } from "../../shared/apiClient";
import { ROLES, ROLE_LABELS } from "../../shared/permissions";
import useAuth from "../auth/hooks/useAuth";

import styles from "./UsersPage.module.css";

const USERS_KEY = ["users"];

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

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.header_title}>Usuários</h1>
        <Link to="/admin" className={styles.header_link}>
          ← Voltar para slides
        </Link>
      </header>

      {isPending && <p>Buscando usuários...</p>}
      {isError && <p>Erro: {getApiErrorMessage(error)}</p>}
      {roleMutation.isError && <p>Erro ao alterar papel: {getApiErrorMessage(roleMutation.error)}</p>}

      <ul className={styles.list_container}>
        {users.map((user) => {
          const isSelf = user._id === userId;

          return (
            <li key={user._id} className={styles.user_item}>
              <div className={styles.user_info}>
                <p className={styles.user_name}>
                  {user.userName}
                  {isSelf && " (você)"}
                </p>
                <p className={styles.user_email}>{user.email}</p>
              </div>
              <select
                className={styles.user_select}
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
    </section>
  );
}
