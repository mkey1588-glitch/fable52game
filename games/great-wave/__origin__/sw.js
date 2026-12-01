/* AIGameShare service worker — app shell only.
   Pages always come from the network; when there is no network, a navigation gets
   the cached offline page instead of the browser's error screen. Nothing else is
   intercepted, so APIs, auth and game play behave exactly as without a worker.
   Game downloads for offline play live on the play host, not here. */
const SHELL_CACHE = "ags-shell-v2";
const OFFLINE_URL = "/offline.html";
const SHELL_FILES = [OFFLINE_URL, "/pwa/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      // Cloudflare redirects /offline.html to /offline. A redirected response cannot answer a
      // navigation, so store a fresh copy of the final body under the stable key.
      await Promise.all(
        SHELL_FILES.map(async (path) => {
          const response = await fetch(path, { cache: "no-cache" });
          if (!response.ok) throw new Error(`shell file ${path}: ${response.status}`);
          await cache.put(path, new Response(await response.blob(), { headers: response.headers }));
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith("ags-shell-") && key !== SHELL_CACHE).map((key) => caches.delete(key)),
      );
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  // The offline page's own files come from the cache, so it renders with no network.
  const url = new URL(request.url);
  if (url.origin === self.location.origin && SHELL_FILES.includes(url.pathname) && request.mode !== "navigate") {
    event.respondWith(caches.match(url.pathname).then((cached) => cached || fetch(request)));
    return;
  }

  if (request.mode !== "navigate") return;

  event.respondWith(
    (async () => {
      try {
        const preloaded = await event.preloadResponse;
        if (preloaded) return preloaded;
        return await fetch(request);
      } catch {
        return (await caches.match(OFFLINE_URL)) || Response.error();
      }
    })(),
  );
});
