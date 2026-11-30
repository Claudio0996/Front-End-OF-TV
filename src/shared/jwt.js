// Lê o payload de um JWT sem validar a assinatura (a validação é do backend).
// Serve só para a interface saber dados como `role` e `id` do usuário logado.
export function decodeJwtPayload(token) {
  if (!token) {
    return null;
  }

  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));

    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
