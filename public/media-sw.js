// Service worker que guarda em disco as mídias dos slides (imagens e vídeos).
// O player repete os mesmos arquivos o dia todo; sem isso cada volta baixaria tudo de novo.
// Vídeos chegam com cabeçalho Range: o arquivo é baixado inteiro uma vez e os pedaços
// pedidos são servidos do cache como 206.

const CACHE_NAME = "oftv-media-v1";
const MAX_ENTRIES = 40;
const MEDIA_EXTENSION = /\.(png|jpe?g|mp4)$/i;

// Origens que não liberam CORS: não adianta tentar guardar, e cada tentativa baixaria o
// arquivo à toa. Vale enquanto o service worker estiver vivo.
const originsWithoutCors = new Set();

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((name) => name.startsWith("oftv-media-") && name !== CACHE_NAME).map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

function isMediaRequest(request) {
  if (request.method !== "GET") {
    return false;
  }
  if (request.destination === "image" || request.destination === "video") {
    return true;
  }
  return MEDIA_EXTENSION.test(new URL(request.url).pathname);
}

// Chave sem Range/credenciais: o mesmo arquivo fica uma vez só no cache.
function cacheKey(url) {
  return new Request(url, { method: "GET" });
}

// Baixa o arquivo inteiro e guarda. Só guarda respostas legíveis (mesma origem ou CORS):
// uma resposta opaca não pode ser fatiada para os pedidos de Range do vídeo.
async function fetchAndStore(url) {
  const origin = new URL(url).origin;
  if (originsWithoutCors.has(origin)) {
    return null;
  }
  const cache = await caches.open(CACHE_NAME);
  let response;
  try {
    response = await fetch(url, { mode: "cors", credentials: "omit" });
  } catch (error) {
    if (origin !== self.location.origin) {
      originsWithoutCors.add(origin);
    }
    throw error;
  }
  if (!response.ok || response.status !== 200 || response.type === "opaque") {
    return null;
  }
  await cache.put(cacheKey(url), response.clone());
  await trimCache(cache);
  return response;
}

async function trimCache(cache) {
  const keys = await cache.keys();
  const excess = keys.length - MAX_ENTRIES;
  for (let i = 0; i < excess; i += 1) {
    await cache.delete(keys[i]);
  }
}

// Monta a resposta 206 a partir do arquivo completo em cache.
async function rangeResponse(fullResponse, rangeHeader) {
  const blob = await fullResponse.blob();
  const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
  if (!match) {
    return new Response(blob, { status: 200, headers: fullResponse.headers });
  }

  let start;
  let end;
  if (match[1] === "") {
    // "bytes=-N": os últimos N bytes.
    start = Math.max(blob.size - Number(match[2]), 0);
    end = blob.size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === "" ? blob.size - 1 : Math.min(Number(match[2]), blob.size - 1);
  }

  if (start >= blob.size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${blob.size}` } });
  }

  const slice = blob.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": fullResponse.headers.get("Content-Type") || blob.type,
      "Content-Length": String(slice.size),
      "Content-Range": `bytes ${start}-${end}/${blob.size}`,
      "Accept-Ranges": "bytes",
    },
  });
}

async function handleMedia(request) {
  const url = request.url;
  const range = request.headers.get("Range");

  try {
    const cache = await caches.open(CACHE_NAME);
    let cached = await cache.match(cacheKey(url));
    if (!cached) {
      cached = await fetchAndStore(url);
    }
    if (cached) {
      return range ? rangeResponse(cached, range) : cached;
    }
  } catch {
    // Sem CORS, offline ou erro de cache: cai para a rede normal abaixo.
  }

  return fetch(request);
}

self.addEventListener("fetch", (event) => {
  if (isMediaRequest(event.request)) {
    event.respondWith(handleMedia(event.request));
  }
});

// O player manda a lista de mídias ativas: apaga do cache o que saiu e baixa antes o que entrou,
// para o slide já abrir sem esperar a rede.
self.addEventListener("message", (event) => {
  const { type, urls } = event.data || {};
  if (type !== "sync-media" || !Array.isArray(urls)) {
    return;
  }

  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const wanted = new Set(urls);
      const keys = await cache.keys();
      await Promise.all(keys.filter((key) => !wanted.has(key.url)).map((key) => cache.delete(key)));

      const cachedUrls = new Set((await cache.keys()).map((key) => key.url));
      for (const url of urls) {
        if (!cachedUrls.has(url)) {
          try {
            await fetchAndStore(url);
          } catch {
            // Fica para quando o slide for exibido.
          }
        }
      }
    })(),
  );
});
