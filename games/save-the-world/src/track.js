// Small anonymous counters, so Mercy can see how many people come and how far they get.
// Nothing about the person is sent: no name, no cookie, only "one more" for a named counter.
// The numbers show at /stats.html. Counting is off everywhere except the live site, and off for test links.
const API = 'https://abacus.jasoncameron.dev', NS = 'save-the-world-fable-q7x2';
export const COUNTERS = [
  ['people', 'People', 'different browsers that reached the room'],
  ['open', 'Opened the link', 'counted before anything loads'],
  ['visit', 'Reached the room', 'the first screen finished loading'],
  ['phone', 'On a phone', 'visits from a touch screen'],
  ['start', 'Clicked to start', 'got past the loading screen'],
  ['yes', 'Said yes', 'ready for a mission'],
  ['name', 'Typed a name', ''],
  ['play', 'Missions started', 'pressed Enter and went in'],
  ['win', 'Missions completed', ''],
  ['lose', 'Missions failed', ''],
];
export const counterUrl = (kind, name) => `${API}/${kind}/${NS}/${name}`;
const q = new URLSearchParams(location.search);
const off = !location.hostname.endsWith('.vercel.app') || ['step', 'play', 'view', 'm', 'orbit'].some(k => q.has(k));
const once = new Set();
// again: count it every time it happens (a mission), not just the first time on this page
export function track(name, again = false) {
  if (off || (!again && once.has(name))) return;
  once.add(name);
  try { fetch(counterUrl('hit', name), { keepalive: true }).catch(() => {}); } catch { /* counting must never break the game */ }
}
// One visit, and one person the first time this browser comes.
export function trackVisit() {
  track('visit');
  if (matchMedia('(pointer: coarse)').matches) track('phone');
  try { if (!localStorage.getItem('stw-seen')) { localStorage.setItem('stw-seen', '1'); track('people'); } } catch { /* private window: counted as a visit only */ }
}
