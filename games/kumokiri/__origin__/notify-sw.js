// Crayon notifications (phase 0, 2026-11-03): shows the pings our server sends when a build or change finishes, and
// opens the game when one is clicked. It does nothing else: no fetch handler, no cache, and its scope (/notify-sw/)
// controls no page of the app, so it can never serve a stale Crayon.
const CAPTURE_URL = 'https://us.i.posthog.com/i/v0/e/';

function capture(ph, event, extra) {
  if (!ph || !ph.token || !ph.distinctId) return Promise.resolve();
  return fetch(CAPTURE_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      api_key: ph.token, event, distinct_id: ph.distinctId,
      properties: Object.assign({}, ph.props || {}, extra || {}, { $lib: 'crayon-notify-sw' }),
      timestamp: new Date().toISOString(),
    }),
    keepalive: true,
  }).catch(() => undefined);
}

self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (_) { d = {}; }
  const data = { url: d.url || '/', id: d.id || null, ph: d.ph || null, shownAt: Date.now() };
  event.waitUntil(
    self.registration.showNotification(d.title || 'Crayon', {
      body: d.body || '',
      icon: d.icon || undefined,
      tag: d.tag || undefined,
      renotify: !!d.tag,
      data,
    }).then(() => capture(data.ph, 'notif_ping_shown', {})),
  );
});

self.addEventListener('notificationclick', (event) => {
  const n = event.notification;
  const data = n.data || {};
  n.close();
  const url = new URL(data.url || '/', self.location.origin);
  url.searchParams.set('from', 'ping');
  event.waitUntil((async () => {
    await capture(data.ph, 'notif_ping_clicked', { seconds_to_click: Math.round((Date.now() - (data.shownAt || Date.now())) / 1000) });
    // An open Crayon tab takes the game (the app opens it the way the projects list does); otherwise a new tab.
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const tab = tabs.find((t) => { try { return new URL(t.url).origin === url.origin; } catch (_) { return false; } });
    if (tab) {
      try { await tab.focus(); } catch (_) { /* focus can be refused; the message still lands */ }
      tab.postMessage({ type: 'crayon-open', url: url.pathname + url.search });
      return;
    }
    await self.clients.openWindow(url.href);
  })());
});

self.addEventListener('notificationclose', (event) => {
  const data = event.notification.data || {};
  event.waitUntil(capture(data.ph, 'notif_ping_closed', { seconds_open: Math.round((Date.now() - (data.shownAt || Date.now())) / 1000) }));
});
