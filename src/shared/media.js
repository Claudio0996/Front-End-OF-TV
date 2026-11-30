// Espelha o upload do backend (normalizeFileMiddleware): mimetypes aceitos e limite de tamanho.
// O backend confere o conteúdo real do arquivo (magic numbers) e rejeita com 400 se não bater;
// validar aqui só evita a viagem até o servidor para descobrir que vai falhar.
const MEDIA_TYPE_BY_MIME = {
  "image/jpeg": "image",
  "image/jpg": "image",
  "image/png": "image",
  "video/mp4": "video",
};

export const MAX_MEDIA_SIZE_BYTES = 40 * 1024 * 1024;

// Valor para o atributo `accept` do <input type="file">.
export const MEDIA_ACCEPT_ATTRIBUTE = Object.keys(MEDIA_TYPE_BY_MIME).join(",");

// `mediaType` enviado ao backend, derivado do tipo do arquivo escolhido.
export function getMediaType(file) {
  return MEDIA_TYPE_BY_MIME[file?.type] ?? null;
}

// Retorna a mensagem de erro, ou null se o arquivo for aceito.
export function validateMediaFile(file) {
  if (!file) {
    return "Selecione uma imagem ou vídeo";
  }

  if (!getMediaType(file)) {
    return "Formato não suportado. Envie uma imagem JPG ou PNG, ou um vídeo MP4.";
  }

  if (file.size > MAX_MEDIA_SIZE_BYTES) {
    return "Arquivo muito grande. O limite é 40 MB.";
  }

  return null;
}
