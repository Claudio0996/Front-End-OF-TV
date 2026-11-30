import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import useAuth from "./hooks/useAuth";
import { loginUser, getApiErrorMessage } from "../../shared/apiClient";

import ui from "../../shared/styles/ui.module.css";
import styles from "./LoginPage.module.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useAuth();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: loginUser,
    onSuccess: (responseData) => {
      dispatch({ type: "SET_USER", payload: { user: responseData.data.user, token: responseData.data.token } });
      navigate("/admin");
    },
  });

  const [emailField, setEmailField] = useState({ value: "", error: "" });
  const [passwordField, setPasswordField] = useState({ value: "", error: "" });

  function handleEmailChange(value) {
    setEmailField({ error: "", value });
  }

  function handlePasswordChange(value) {
    setPasswordField({ error: "", value });
  }

  function handleEmailValidation(value) {
    if (!value) {
      setEmailField((prev) => ({ ...prev, error: "Email não pode estar em branco" }));
    }
  }

  function handlePasswordValidation(value) {
    if (!value) {
      setPasswordField((prev) => ({ ...prev, error: "Senha não pode estar em branco" }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const objectData = {
      email: emailField.value,
      password: passwordField.value,
    };

    mutate(objectData);
  }

  if (isError) {
    console.log(error);
  }

  return (
    <main className={styles.page}>
      <div className={styles.wrapper}>
        <img src="/logo.png" alt="OF TV" className={styles.logo} />

        <section className={styles.card}>
          <header className={styles.header}>
            <h1 className={styles.title}>Entrar no painel</h1>
            <p className={styles.subtitle}>Use seu e-mail e senha para gerenciar os slides.</p>
          </header>

          {state.sessionExpired && !isError && (
            <p className={ui.notice}>Sua sessão expirou. Faça login novamente.</p>
          )}
          {isError && <p className={`${ui.notice} ${ui.notice_error}`}>{getApiErrorMessage(error)}</p>}

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label className={ui.field} htmlFor="email">
              E-mail
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                className={ui.input}
                placeholder="voce@empresa.com"
                value={emailField.value}
                onChange={(e) => handleEmailChange(e.target.value)}
                onBlur={(e) => handleEmailValidation(e.target.value)}
              />
              {emailField.error && <span className={ui.field_error}>{emailField.error}</span>}
            </label>

            <label className={ui.field} htmlFor="password">
              Senha
              <input
                type="password"
                id="password"
                name="password"
                autoComplete="current-password"
                className={ui.input}
                placeholder="••••••••"
                value={passwordField.value}
                onChange={(e) => handlePasswordChange(e.target.value)}
                onBlur={(e) => handlePasswordValidation(e.target.value)}
              />
              {passwordField.error && <span className={ui.field_error}>{passwordField.error}</span>}
            </label>

            <button
              type="submit"
              className={`${ui.btn} ${ui.btn_primary} ${ui.btn_block} ${styles.submit}`}
              disabled={!!emailField.error || !!passwordField.error || isPending}
            >
              {isPending ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </section>

        <p className={styles.footer}>OF TV · Painel de conteúdo</p>
      </div>
    </main>
  );
}
