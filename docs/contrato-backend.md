# Mudanças planejadas no backend (OF TV) — o que afeta o front

**Origem:** PRD do backend (`backend-of-tv/docs/planning/prd.md`), seções 3 e 6. Este arquivo é um resumo focado só no que muda a API e no que precisa mudar aqui no front — para o detalhe completo de negócio/segurança, ver o PRD original no repo do backend.

**Status geral:** as seções 1 a 5 **já estão implementadas no código do backend**.

> **Verificado em 2026-11-30** lendo o código do backend: as mudanças das seções 1–5 estão no working tree, **ainda não commitadas** (último commit lá é `44dba7d`). Antes do deploy, o backend precisa rodar `scripts/migrate-assign-slide-order.js` (slides antigos não têm `order`) e `scripts/migrate-existing-users-to-admin.js` (usuários antigos sem `role` viram `admin`).

| Item | Backend | Front |
|---|---|---|
| 1. Ordenação | ✅ | ✅ feito (Fase 2) |
| 2. Edição | ✅ | ✅ feito (Fase 1) |
| 3. RBAC + gestão de usuários | ✅ | ✅ feito (Fase 3) |
| 4. Reuso de refresh token | ✅ | ✅ feito (Fases 0 e 4) |
| 5. Arquivo vs. `mediaType` | ✅ | ✅ feito (Fase 5) |

## 1. Ordenação de slides — ✅ já implementado no backend

**Regra confirmada:** a ordem é decidida no admin e vale igual para a listagem do admin e para a rotação na tela pública — é a mesma fonte de dado nos dois casos. A ordenação é global (sem agrupamento).

**O que já está no ar:**
- Todo slide tem um campo `order` (inteiro). `GET /slides` e `GET /active-slides` já voltam ordenados por `order` ascendente — nenhuma ordenação adicional é necessária no front, só respeitar o array na ordem que chega.
- Slide novo (`POST /slide`) sempre entra no final da lista automaticamente.
- Nova rota **`PATCH /slides/reorder`** (precisa de papel `editor` ou `admin`), corpo:
  ```json
  { "order": ["id_do_slide_1", "id_do_slide_2", "id_do_slide_3"] }
  ```
  Tem que mandar a lista completa de IDs, na ordem desejada — o backend rejeita (400) se faltar ou sobrar algum ID em relação ao que existe no banco. Retorna a lista de slides já reordenada, no mesmo formato de `GET /slides`.

**✅ Feito no front (Fase 2):**
- `src/shared/apiClient.js`: `reorderSlides({ token, order })` → `PATCH /slides/reorder`.
- `src/features/admin/hooks/useReorderSlides.js`: mutation com update otimista — `cancelQueries(["slides"])`, aplica a nova ordem no cache na hora, reverte se a API falhar, grava a lista devolvida pela API no sucesso e invalida `["slides"]` (inclui `["slides", "active"]`).
- `src/features/admin/hooks/useSlides.js`: o polling de 5s pausa enquanto há reordenação em andamento (`useIsMutating`), para não trazer a ordem antiga de volta.
- `SlideItem.jsx`: botões ↑/↓ (desabilitados no primeiro/último e durante a requisição). `AdminPage.jsx` monta a lista completa de IDs com a troca e mostra o erro da API se falhar.
- Com filtro ativo os botões somem e aparece "Remova o filtro para reordenar os slides." (a rota exige todos os IDs).
- `src/features/slider/Slider.jsx` (tela pública): sem mudança — já percorre o array na ordem da API.
- Possível evolução: drag-and-drop (ex.: `@dnd-kit`) reaproveitando o mesmo `useReorderSlides`.

## 2. Edição de slides — ✅ já implementado no backend

**O que já está no ar:**
- `PUT /slide/:id` agora valida o payload igual à criação (incluindo `startAt < endAt`), e aceita **`multipart/form-data`** igual ao `POST /slide` — ou seja, o front deve mandar `FormData`, não JSON, mesmo quando não troca o arquivo.
- Campos aceitos no corpo (todos opcionais — manda só o que mudou): `title`, `mediaType`, `isEnabled` (`"true"`/`"false"` como string, por ser form-data), `startAt`, `endAt`.
- Para trocar a mídia: inclui o arquivo no campo `image` (mesmo campo usado no `POST /slide`), igual ao upload de criação. Se não mandar arquivo, a mídia atual é mantida — **não dá pra mandar `mediaUrl` direto no corpo**, o backend ignora, só aceita mídia nova via upload de arquivo.
- Requer papel `editor` ou `admin` (mesma regra do `POST /slide`).
- Retorna o slide já atualizado (`status 200`), no mesmo formato de `GET /slides`.

**✅ Feito no front (Fase 1):**
- `src/shared/apiClient.js`: `updateSlide({ token, id, formData })` → `PUT /slide/:id` com `FormData`; `getApiErrorMessage(error)` para exibir a mensagem da API (`message` string ou array).
- `SlideItem.jsx`: botão editar. `AdminPage.jsx`: modal em modo `create` ou `edit` (com o slide).
- `SlideModal.jsx` / `SlideForm.jsx`: título "Editar Slide", formulário pré-preenchido (título, datas, preview da mídia atual); arquivo opcional — sem arquivo novo, o campo `image` vazio é removido do `FormData` (senão o multer rejeitaria) e `mediaType` não é enviado.
- Datas do slide são lidas pela parte `YYYY-MM-DD` da string ISO (evita mostrar um dia antes em UTC-3).
- Validação local `startAt <= endAt` antes de enviar.
- Ainda não exposto no form: `isEnabled` (o backend aceita).

## 3. Papéis de usuário (RBAC) — ✅ já implementado no backend

Pode integrar agora. Resumo do que já está no ar:

**Papéis e permissões por rota:**

| Rota | viewer | editor | admin |
|---|---|---|---|
| `GET /slides` | ✅ | ✅ | ✅ |
| `GET /active-slides` (pública) | — | — | — |
| `POST /slide`, `PUT /slide/:id` | ❌ (403) | ✅ | ✅ |
| `DELETE /slide/:id` | ❌ (403) | ❌ (403) | ✅ |
| `GET /users` (nova) | ❌ (403) | ❌ (403) | ✅ |
| `PATCH /users/:id/role` (nova) | ❌ (403) | ❌ (403) | ✅ |

Rota sem permissão responde `403` com o corpo padrão de erro (`{ success: false, message: [...], data: {} }`).

**Onde o papel aparece:**
- O JWT do access token (o que vem em `data.token` no login/registro/refresh) traz `role` embutido, junto com `id`/`name`. `useAuth` deve decodificar o JWT (ou ler o campo quando a resposta já trouxer decodificado) e guardar `role` no estado de auth.
- No login/registro, `data.user.role` também vem preenchido. O refresh relê o papel do banco, mas só devolve `{ token }` — para refletir troca de papel sem novo login, ler `role` do JWT a cada `ALTER_TOKEN`.
- `403` não passa pelo interceptor (ele só trata `401`): mostrar mensagem amigável no componente.
- Novo cadastro (`POST /auth/register`) nasce sempre como `viewer` — mandar `role` no corpo do registro não tem efeito, o backend ignora e fixa.

**Novas rotas de gestão de usuário (admin-only):**
- `GET /users` → `{ success, message, data: [{ _id, userName, email, role }, ...] }` (sem `passwordHash`).
- `PATCH /users/:id/role` com corpo `{ "role": "viewer" | "editor" | "admin" }` → retorna o usuário atualizado no mesmo formato. Precisa de uma tela/ação de admin pra listar usuários e trocar o papel — hoje não existe nenhuma UI pra isso no front, é tudo novo.

**✅ Feito no front (Fase 3):**
- `src/shared/permissions.js`: mapa papel → permissões (`slide:create`, `slide:edit`, `slide:reorder`, `slide:delete`, `users:manage`) espelhando o `requireRole` do backend, mais rótulos dos papéis.
- `src/shared/jwt.js`: `decodeJwtPayload(token)` (só leitura, sem validar assinatura).
- `useAuth()` agora expõe `role`, `userId` e `can(action)`. O papel vem do JWT atual (fallback: `user.role` do login), então uma troca de papel aparece no próximo refresh, sem novo login.
- Admin de slides: "+ Novo Slide" só com `slide:create`; editar só com `slide:edit`; ↑/↓ só com `slide:reorder`; excluir só com `slide:delete`. `viewer` vê a lista com o aviso "Você tem acesso somente de visualização."
- `Header` passou a receber `totalSlides` (antes mostrava sempre 0) e mostra o link "Usuários" para admin.
- Tela nova `/admin/users` (`src/features/users/UsersPage.jsx`), protegida por `src/app/RoleRoute.jsx` (`users:manage`; sem permissão → redireciona para `/admin`). Lista usuários e troca o papel por `<select>`; o próprio admin não pode alterar o próprio papel pela tela.
- Erros `403`/`400` aparecem com a mensagem da API (`getApiErrorMessage`).
- A interface só esconde ações; quem garante a permissão é o backend.

## 4. Reuso de refresh token revogado (segurança de sessão) — ✅ implementado no backend

**O que já está no ar:**
- Se um refresh token já **rotacionado** (substituído por um mais novo, `replacedBy` preenchido) for reapresentado, o backend revoga **todos** os refresh tokens do usuário (`revokeAllByUser`) — sinal de replay/token roubado.
- **Corrigido o ponto que vocês levantaram:** só conta como reuso quando o token tem `replacedBy` preenchido. Um token revogado por login em outro dispositivo ou logout manual (`replacedBy` continua `null`) não dispara a revogação em massa — login no dispositivo B não derruba mais a sessão de B quando o dispositivo A tentar renovar o cookie antigo.
- A resposta pro front continua a mesma: `401` (`invalidToken`), sem campo novo distinguindo os casos — de propósito, pra não dar pista a quem tentar explorar isso. O tratamento no front não muda: `401` no refresh → `REVOKE_DATA` → login.
- Reuso de um token genuinamente já rotacionado ainda derruba a sessão toda — então o dedupe de vocês (Fase 0) e o lock entre abas (Fase 4) continuam necessários, não é só otimização.

**Contrato atual do refresh:** `POST /auth/refresh` (cookie HttpOnly `refreshToken`) → `{ success, message, data: { token } }`. O refresh token é rotacionado a cada uso.

**Já feito no front (Fase 0, `src/shared/apiClient.js` + `authReducer`):**
- O interceptor chamava `GET auth/refresh` e lia `response.data.token` — o refresh nunca funcionava. Agora usa `POST` e lê `response.data.data.token`.
- O reducer `ALTER_TOKEN` esperava `payload.newToken` mas recebia uma string (token virava `undefined`). Agora o interceptor envia `{ newToken }`.
- Um único refresh em andamento por vez: requisições que recebem `401` em paralelo aguardam o mesmo refresh. Sem isso, com reuse detection ligado, dois refreshes simultâneos derrubariam a sessão inteira.
- `auth/login` e `auth/refresh` não disparam refresh (evita loop e evita logout por senha errada).
- O interceptor é removido no cleanup do `useEffect` (não registra em dobro no StrictMode).

**✅ Feito no front (Fase 4):**
- **Refresh serializado entre abas** (`apiClient.js`, `runRefreshExclusive`): o dedupe da Fase 0 vale só por aba, mas o cookie é compartilhado. Com a Web Locks API (`navigator.locks`, lock `of-tv-auth-refresh`), uma aba espera a outra terminar o refresh e já sai com o cookie novo — sem isso, duas abas do admin renovando juntas disparariam o reuse detection. Sem suporte à API (ou fora de HTTPS/localhost), cai no comportamento anterior.
- **Sessão expirada avisada no login:** `REVOKE_DATA` agora recebe `{ reason: "expired" }` quando o refresh falha; o estado ganha `sessionExpired` e a `LoginPage` mostra "Sua sessão expirou. Faça login novamente." (some no próximo login).
- **Cache limpo ao perder a sessão:** `AuthContext.jsx` chama `queryClient.removeQueries()` quando o token passa de preenchido para `null` (slides e usuários do admin não ficam em memória).
- `LoginPage` mostra a mensagem de erro da API (`getApiErrorMessage`) em vez do texto genérico do axios.

**Para testar:** apagar/invalidar o cookie `refreshToken` com o admin aberto e esperar o token expirar (ou forçar um `401`) → deve ir para o login com o aviso de sessão expirada, sem loop de requisições.

## 5. Checagem de arquivo vs. tipo declarado — ✅ implementado no backend

**O que já está no ar:**
- O backend agora lê os primeiros bytes do arquivo (magic numbers) pra descobrir o tipo real, independente do `Content-Type` que o navegador mandou. Se o conteúdo real não bater com o `Content-Type` declarado, ou não bater com o `mediaType` do corpo, a resposta é `400` (vale para `POST /slide` e `PUT /slide/:id`).
- A lista de tipos aceitos não mudou: `image/jpeg`, `image/jpg`, `image/png`, `video/mp4`. **`image/gif` continua não sendo aceito** (bug pré-existente do backend, fora do escopo desta rodada) — então o valor `"gif"` do enum `mediaType` não tem como ser usado via upload hoje. (Correção: o `SlideForm.jsx` **não** oferece opção de GIF — o `mediaType` nunca é escolhido pelo usuário, é derivado do arquivo.)

**✅ Feito no front (Fase 5):**
- `src/shared/media.js`: espelha o upload do backend — mapa mimetype → `mediaType` (`image/jpeg`, `image/jpg`, `image/png` → `"image"`; `video/mp4` → `"video"`), limite de 40 MB, `validateMediaFile(file)` e `getMediaType(file)`.
- `ImageUploader.jsx`: `accept` restrito à lista acima (antes era `image/*,video/*`, que deixava escolher GIF/WebP/MOV etc.); se o arquivo for recusado, o input é limpo.
- `SlideForm.jsx`: valida o arquivo **na escolha** e de novo no envio (formato e tamanho), com mensagem no form. `mediaType` enviado vem de `getMediaType` (mesmo mapeamento do backend), não mais de `file.type.split("/")[0]`. Na edição sem arquivo novo, nem `image` nem `mediaType` são enviados.
- Se o navegador declarar um tipo que não bate com o conteúdo real (ex.: arquivo renomeado), só o backend detecta — o `400` aparece no form via `getApiErrorMessage`.

## Divergências / bugs do backend — status

- ✅ **Corrigido:** `DELETE /slide/:id` de slide inexistente agora responde `404` (era `401`) — não deveria mais disparar refresh desnecessário.
- ✅ **Corrigido:** corrida na criação concorrente de slides — `order` agora vem de um contador atômico dedicado, nunca mais repete valor. (Precisa rodar de novo o `scripts/migrate-assign-slide-order.js` em produção, a versão nova também inicializa esse contador.)
- ✅ **Corrigido:** reuse detection × login em outro dispositivo — exatamente como vocês sugeriram, só conta como reuso quando `replacedBy` está preenchido. Ótimo achado, obrigado.
- **Ainda aberto, não é bug:** `POST /auth/register` continua público (qualquer um cria conta, mas entra como `viewer`) — decisão de produto pendente (convite/aprovação), não uma correção técnica.

---
*Gerado a partir da análise do backend em `backend-of-tv/docs/planning/prd.md` e conferido contra o código do backend em 2026-11-30. Atualizar este arquivo sempre que o backend mudar o contrato.*
