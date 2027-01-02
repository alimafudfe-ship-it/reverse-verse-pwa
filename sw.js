const STATIC_CACHE = "rv-static-20270102-084227";
const AUDIO_CACHE = "rv-audio-v3";
const MAX_AUDIO_ITEMS = 25;
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./src/app.js",
  "./src/matcher.js",
  "./data/index-situasi.json",
  "./data/surah-meta.json",
  "./data/alias_index.json"
];

function offlineResponse(body = "", status = 503, contentType = "text/plain; charset=utf-8") {
  return new Response(body, {
    status,
    headers: { "Content-Type": contentType }
  });
}

async function trimAudioCache() {
  const cache = await caches.open(AUDIO_CACHE);
  const keys = await cache.keys();
  if (keys.length <= MAX_AUDIO_ITEMS) return;
  const removeCount = keys.length - MAX_AUDIO_ITEMS;
  for (let i = 0; i < removeCount; i++) {
    await cache.delete(keys[i]);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      for (const asset of CORE_ASSETS) {
        try {
          const res = await fetch(asset, { cache: "no-store" });
          if (res.ok) await cache.put(asset, res);
        } catch {
          // lewati aset yang gagal agar cache inti tetap jalan
        }
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((n) => n !== STATIC_CACHE && n !== AUDIO_CACHE)
          .map((n) => caches.delete(n))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Audio: cache-first + fallback aman saat offline/gagal
  if (url.pathname.endsWith(".mp3")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(AUDIO_CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;

        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            await cache.put(req, fresh.clone());
            await trimAudioCache();
          }
          return fresh || offlineResponse("Audio tidak tersedia", 504);
        } catch {
          return offlineResponse("Audio offline", 503);
        }
      })()
    );
    return;
  }

  // JSON: network-first + fallback ke cache (STATIC_CACHE atau match global) + Response JSON aman
  if (url.pathname.endsWith(".json")) {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            const cache = await caches.open(STATIC_CACHE);
            await cache.put(req, fresh.clone());
          }
          return fresh;
        } catch {
          const staticCache = await caches.open(STATIC_CACHE);
          const cached = (await staticCache.match(req)) || (await caches.match(req));
          if (cached) return cached;
          return offlineResponse(JSON.stringify({ error: "offline" }), 503, "application/json");
        }
      })()
    );
    return;
  }

  // Aset lain: cache-first + fallback navigasi ke index.html jika offline
event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      if (cached) return cached;

      try {
        return await fetch(req);
      } catch {
        if (req.mode === "navigate") {
          const cachedPage =
            (await caches.match(req, { ignoreSearch: true })) ||
            (await caches.match("./index.html", { ignoreSearch: true })) ||
            (await caches.match("./", { ignoreSearch: true }));
          if (cachedPage) return cachedPage;
        }
        if (url.pathname.endsWith("/favicon.ico")) {
          return new Response("", { status: 204 });
        }
        return offlineResponse("Offline", 503);
      }
    })()
  );
});


























