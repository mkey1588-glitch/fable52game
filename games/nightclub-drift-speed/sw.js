// The web game's service worker: what makes it installable as an app (Add to Home Screen) and quick to
// start again. It keeps only the hashed build files of /_app/ (immutable: a new build has new names) in
// a cache of its own, trimmed to the newest 80; every page, map, car, sound and API call goes to the
// network as before, so a deploy is seen at once and records are never served stale.
const CACHE = 'nightclub-app-v1';
const KEEP = 80;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('nightclub-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/_app/')) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') {
        await cache.put(req, res.clone());
        const keys = await cache.keys();
        for (const old of keys.slice(0, Math.max(0, keys.length - KEEP))) await cache.delete(old);
      }
      return res;
    }),
  );
});
