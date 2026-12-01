/* eslint-disable no-restricted-globals */
// Basic Service Worker for Web Push notifications

// This worker has no fetch handler and serves no page, so a new copy takes over at once: an open
// browser runs it after its next update check, not only after every Spawn tab has closed.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('push', event => {
  try {
    const data = (() => {
      if (!event.data) return {};
      try {
        return event.data.json();
      } catch {
        return { body: event.data.text() };
      }
    })();

    const title = typeof data.title === 'string' && data.title ? data.title : 'Spawn';
    const body = typeof data.body === 'string' ? data.body : 'You have a new notification';
    const tag = typeof data.tag === 'string' ? data.tag : 'spawn-notify';
    const url = typeof data.url === 'string' ? data.url : undefined;
    // The picture a notification carries (a Savi loop's moment): shown where the platform draws one.
    const image = typeof data.image === 'string' && data.image ? data.image : undefined;

    // Debug log for incoming push
    try {
      // Note: body can be long; only log presence
      console.log('[push] received', {
        title,
        hasBody: !!body,
        tag,
        hasUrl: !!url,
        hasImage: !!image,
      });
    } catch {}

    // What stands beside its words: the game's box where the push is about a game, else Spawn's own mark.
    const icon = typeof data.icon === 'string' && data.icon ? data.icon : '/icon.png';

    const options = { body, tag, icon, data: { url } };
    if (image) {
      options.image = image;
    }
    // A notice that takes the place of one with the same tag (a game's lines share one) pops and
    // rings again only with renotify: Chromium on Windows otherwise puts it in the notification
    // list with no pop-up and no sound. renotify with an empty tag throws.
    if (data.renotify === true && tag) {
      options.renotify = true;
    }
    event.waitUntil(self.registration.showNotification(title, options));
  } catch (err) {
    // swallow
  }
});

self.addEventListener('notificationclick', event => {
  const rawUrl = event.notification?.data?.url;
  try {
    console.log('[push] click', { hasUrl: !!rawUrl, url: rawUrl });
  } catch {}
  event.notification.close();

  // A click always lands somewhere: the payload's deep link when present
  // (den pushes carry '/den?…'), the app root when not. Senders use relative
  // paths — resolve them against this origin so comparisons below are exact.
  const dest = (() => {
    try {
      return new URL(rawUrl || '/', self.location.origin).href;
    } catch {
      return new URL('/', self.location.origin).href;
    }
  })();

  event.waitUntil(
    (async () => {
      try {
        const windowClients = await clients.matchAll({ type: 'window', includeUncontrolled: true });

        // Already on the destination — focus is the whole job.
        const arrived = windowClients.find(c => c.url === dest && 'focus' in c);
        if (arrived) {
          await arrived.focus();
          return;
        }

        // Steer an existing tab where the platform allows. navigate() is
        // missing on WebKit and rejects on uncontrolled clients — either one
        // used to dead-end the click on "focus a random tab and stop" (the
        // den-push 'I clicked but nothing happened' report), so any failure
        // here falls through to openWindow, which always lands.
        const target = windowClients.find(c => 'focus' in c && typeof c.navigate === 'function');
        if (target) {
          try {
            await target.focus();
            await target.navigate(dest);
            return;
          } catch {
            // fall through — openWindow below still lands the click
          }
        }

        await clients.openWindow(dest);
      } catch {
        // never crash the SW on a click
      }
    })()
  );
});
