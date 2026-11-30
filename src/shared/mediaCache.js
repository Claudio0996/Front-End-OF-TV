// Registro do service worker de cache de mídia (public/media-sw.js).
// Só em produção: no dev o cache esconderia mudanças. Exige contexto seguro (https ou localhost);
// fora dele o navegador não registra e tudo segue pela rede normalmente.
const SW_URL = "/media-sw.js";

export function registerMediaCache() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register(SW_URL).catch(() => {
      // Sem service worker o app funciona igual, só sem o cache de mídia.
    });
  });
}

// Avisa o service worker quais mídias estão ativas: ele apaga as antigas e pré-baixa as novas.
export function syncMediaCache(urls) {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
    return;
  }
  // O cache guarda URLs absolutas; normaliza para a comparação no service worker bater.
  const absoluteUrls = urls.map((url) => new URL(url, window.location.href).href);

  navigator.serviceWorker.ready
    .then((registration) => {
      registration.active?.postMessage({ type: "sync-media", urls: absoluteUrls });
    })
    .catch(() => {});
}
