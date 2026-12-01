// Places offered in the menu. Views resolve lazily so they can use anchors published by monuments.
import * as THREE from 'three';
import { SITE } from '../world/data.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Three-quarter aerial of a site from its rect.
export function siteAerial(app, id, k = 1, side = 1) {
  const s = SITE[id]; if (!s) return null;
  const r = s.rect, rad = Math.hypot(Math.max(-r[0], r[2]), Math.max(-r[1], r[3])), c = Math.cos(s.a), sn = Math.sin(s.a);
  const lx = -0.75 * rad * k, lz = 0.95 * rad * k * side, x = s.x + lx * c - lz * sn, z = s.z + lx * sn + lz * c;
  const top = app.monuments && app.monuments.sites.get(id) ? app.monuments.sites.get(id).top : s.y + 30;
  const y = Math.max(app.world.roofY(x, z, 20) + 12, top + rad * 0.35 * k);
  return { pos: V(x, y, z), target: V(s.x, s.y + Math.min(20, (top - s.y) * 0.4), s.z) };
}
// View from a published anchor, looking at another anchor or point.
export function anchorView(app, id, posName, look, opts = {}) {
  const A = app.monuments ? app.monuments.anchors[id] : null; if (!A || !A[posName]) return null;
  const p = (Array.isArray(A[posName]) ? A[posName][0] : A[posName]).clone();
  const floor = app.world.groundY(p.x, p.z, p.y + 2.5);
  if (opts.eye !== false && p.y < floor + 1.2) p.y = floor + 1.62;
  let t = null;
  if (typeof look === 'string') { const a = A[look]; if (a) t = (Array.isArray(a) ? a[0] : a).clone(); }
  else if (look) t = look.clone();
  if (!t) { const s = SITE[id]; t = V(s.x, s.y + 6, s.z); }
  if (opts.lift) t.y += opts.lift;
  const via = (opts.via || []).map((n) => A[n]).filter(Boolean).map((v) => v.clone().add(V(0, 1.6, 0)));
  return { pos: p, target: t, via };
}
// Eye-level view along the street nearest to (x, z).
export function streetView(app, x, z, h = 1.65, maxCls = 2) {
  let best = null, bd = Infinity;
  for (const st of app.plan.streets) {
    if (st.cls > maxCls) continue;
    const mx = (st.a[0] + st.b[0]) / 2, mz = (st.a[1] + st.b[1]) / 2, d = Math.hypot(mx - x, mz - z), l = Math.hypot(st.b[0] - st.a[0], st.b[1] - st.a[1]);
    if (l > 25 && d < bd) { bd = d; best = st; }
  }
  if (!best) return null;
  const px = best.a[0] + (best.b[0] - best.a[0]) * 0.2, pz = best.a[1] + (best.b[1] - best.a[1]) * 0.2;
  return { pos: V(px, app.world.terrainY(px, pz) + h, pz), target: V(best.b[0], app.world.terrainY(best.b[0], best.b[1]) + h * 0.9, best.b[1]) };
}
const first = (...fns) => () => { for (const f of fns) { const v = f(); if (v) return v; } return null; };

export function buildPlaces(app) {
  const P = [];
  const add = (p) => { p.views = p.views.map((v) => ({ name: v[0], get: v[1] })); P.push(p); return p; };
  add({ id: 'overview', title: 'Rome from above', sub: 'the whole city', views: [
    ['From the south', () => ({ pos: V(-420, 1150, 2350), target: V(-60, 0, 150) })],
    ['Over the Tiber bend', () => ({ pos: V(-2300, 700, -1500), target: V(-600, 0, -300) })],
    ['From the east', () => ({ pos: V(2600, 620, 300), target: V(300, 20, 200) })]] });
  add({ id: 'forum', site: 'forum', title: 'Forum Romanum', sub: 'the old square', views: [
    ['Over the square', first(() => anchorView(app, 'forum', 'viewOverview', 'rostra'), () => siteAerial(app, 'forum', 0.7))],
    ['From the Tabularium', first(() => anchorView(app, 'capitol', 'viewTerrace', V(20, 14, 10)), () => siteAerial(app, 'forum', 0.6, -1))]] });
  add({ id: 'colosseum', site: 'colosseum', title: 'Flavian Amphitheatre', sub: 'the arena', views: [
    ['Outside', first(() => anchorView(app, 'colosseum', 'viewOutside', V(572, 30, 255)), () => siteAerial(app, 'colosseum', 0.9))]] });
  add({ id: 'palatine', site: 'palatine', title: 'Palatium', sub: 'the palace above the Circus', views: [
    ['Above the Circus', () => ({ pos: V(-190, 135, 930), target: V(150, 44, 460) })],
    ['On the terrace', first(() => anchorView(app, 'palatine', 'viewTerrace', V(-40, 20, 720)), () => siteAerial(app, 'palatine', 0.5))]] });
  add({ id: 'circus', site: 'circus', title: 'Circus Maximus', sub: 'the races', views: [
    ['Along the track', first(() => anchorView(app, 'circus', 'viewOutside', V(-8, 14, 716)), () => siteAerial(app, 'circus', 0.55))]] });
  add({ id: 'pantheon', site: 'pantheon', title: 'Pantheon', sub: 'all the gods', views: [
    ['The forecourt', first(() => anchorView(app, 'pantheon', 'viewOutside', 'porch', { lift: 8 }), () => siteAerial(app, 'pantheon', 0.8))],
    ['Under the oculus', first(() => anchorView(app, 'pantheon', 'viewDome', 'oculus', { via: ['porch', 'door'] }), () => siteAerial(app, 'pantheon', 0.6))],
    ['Inside the door', first(() => anchorView(app, 'pantheon', 'viewInside', 'apse', { via: ['porch'], lift: 6 }), () => siteAerial(app, 'pantheon', 0.6))]] });
  add({ id: 'fora', site: 'fora', title: 'Imperial Fora', sub: "Trajan's Column", views: [
    ["Trajan's forum", first(() => anchorView(app, 'fora', 'viewTrajan', 'column', { lift: 18 }), () => siteAerial(app, 'fora', 0.5))],
    ['From above', first(() => anchorView(app, 'fora', 'viewOverview', 'equus'), () => siteAerial(app, 'fora', 0.7, -1))],
    ['The Markets', first(() => anchorView(app, 'markets', 'view', 'biberatica'), () => siteAerial(app, 'markets', 1))]] });
  add({ id: 'maxentius', site: 'maxentius', title: 'Basilica Nova', sub: 'finished eight years ago', views: [
    ['Outside', first(() => anchorView(app, 'maxentius', 'view', 'doorSouth', { lift: 10 }), () => siteAerial(app, 'maxentius', 1))],
    ['In the nave', first(() => anchorView(app, 'maxentius', 'viewInside', 'colossus', { via: ['doorSouth'], lift: 8 }), () => siteAerial(app, 'maxentius', 0.8))]] });
  add({ id: 'baths', site: 'diocletian', title: 'Baths of Diocletian', sub: 'opened fourteen years ago', views: [
    ['From the gardens', first(() => anchorView(app, 'diocletian', 'view', 'frigidarium', { lift: 14 }), () => siteAerial(app, 'diocletian', 0.6))],
    ['The cold hall', first(() => anchorView(app, 'diocletian', 'viewInside', 'frigidarium', { via: ['entrance'], lift: 12 }), () => siteAerial(app, 'diocletian', 0.5))]] });
  add({ id: 'island', site: 'island', title: 'Insula Tiberina', sub: 'the island and its bridges', views: [
    ['From upstream', first(() => anchorView(app, 'island', 'view', 'aesculapius'), () => ({ pos: V(-900, 60, 90), target: V(-630, 6, 225) }))]] });
  add({ id: 'lateran', site: 'lateran', title: 'Basilica Constantiniana', sub: 'nearly finished', views: [
    ['The building site', first(() => anchorView(app, 'lateran', 'view', 'door', { lift: 8 }), () => siteAerial(app, 'lateran', 1.1))]] });
  return P;
}
