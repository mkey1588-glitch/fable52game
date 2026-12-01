// How people move among each other: along their line, round whoever is in the way, slower behind the slow,
// aside for the oncoming, never through a body, a stall or a wall. Also the cheap motion of people nobody sees.
import { onEdge, edgeXZ } from './nav.js';

const CELL = 2.5, HN = 2048, key = (cx, cz) => ((cx * 73856093) ^ (cz * 19349663)) & (HN - 1);
// Everything that takes up room this frame: people, animals, furniture. A body is anything with g = { x, z, yaw, v } and rad.
export class Bodies {
  constructor() { this.head = new Int32Array(HN); this.next = new Int32Array(2048); this.list = []; this.n = 0; }
  clear() { this.head.fill(-1); this.n = 0; }
  add(b) {
    const i = this.n++; if (i >= this.next.length) { const nx = new Int32Array(this.next.length * 2); nx.set(this.next); this.next = nx; }
    this.list[i] = b; const k = key(Math.floor(b.g.x / CELL), Math.floor(b.g.z / CELL)); this.next[i] = this.head[k]; this.head[k] = i;
  }
}
const _p = [0, 0], _q = [0, 0];

// Begin walking a list of points [x, z, edge, ...] (the walker's own array).
export function setPath(st, w) { w.pk = 0; w.arrived = false; w.walking = w.path.length >= 3; if (w.walking) leg(st, w); else w.arrived = true; }
function leg(st, w) {
  const P = w.path, k = w.pk, g = w.g, dx = P[k] - g.x, dz = P[k + 1] - g.z, d = Math.sqrt(dx * dx + dz * dz) || 1; w.sx = dx / d; w.sz = dz / d;
  const ei = P[k + 2]; if (ei >= 0) { w.ei = ei; w.e = st.nav.edges[ei]; }
}
function next(st, w) { w.pk += 3; if (w.pk >= w.path.length) { w.walking = false; w.arrived = true; return false; } leg(st, w); return true; }

// One step of a walker in sight: steer along the path, mind the others, walk.
export function steer(st, w, dt) {
  const g = w.g, P = w.path; let k = w.pk, rem = (P[k] - g.x) * w.sx + (P[k + 1] - g.z) * w.sz;
  const last = k + 3 >= P.length;
  if (rem < (last ? 0.12 : 0.55) || (last && (P[k] - g.x) ** 2 + (P[k + 1] - g.z) ** 2 < 0.05)) { if (!next(st, w)) { g.step(dt, 0, w.face ?? g.yaw); return; } k = w.pk; rem = (P[k] - g.x) * w.sx + (P[k + 1] - g.z) * w.sz; }
  const fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), v0 = w.v0 * st.pace; let vmax = v0, passL = 0, passR = 0, easeL = 0, easeR = 0, wide = 0;
  // ---- the others. Whatever stands or comes in my way must be passed on one side: passL / passR = how far I would
  // have to move to the left / to the right to clear all of it (two who stand talking are passed as one).
  const H = st.bodies, cx = Math.floor(g.x / CELL), cz = Math.floor(g.z / CELL), list = H.list, nx = H.next, head = H.head, led = w.rig || w.beast;
  if (!led) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let i = head[key(cx + a, cz + b)]; i >= 0; i = nx[i]) {
    const o = list[i]; if (o === w || o.lead === w || o === w.lead) continue;
    const og = o.g, ox = og.x - g.x, oz = og.z - g.z, al = ox * fx + oz * fz; if (al < -0.45 || al > 3.3) continue;
    const la = ox * fz - oz * fx, R = w.rad + o.rad + 0.1, ala = la < 0 ? -la : la; if (ala > R + 0.55) continue;
    if (o.wide > 1) wide = 1;
    if (ala >= R) { if (al < 1.6 && !w.gl && o.who && st.rnd() < dt * 0.5) { st.glance(w, o, 0.6 + st.rnd()); if (!w.act && !w.th.length && st.rnd() < 0.12) { st.setAct(w, 'greet'); st.sound('greet', [g.x, g.y + 1.5, g.z]); } } continue; }      // a look at whoever passes, sometimes a greeting
    if (al < 0.1) {                                          // beside me: ease apart; if we are in each other's clothes, one of us hangs back
      const close = ala < R * 0.7, e = (R - ala + 0.04) * (close ? 1.3 : 0.6); if (la > 0) { if (e > easeR) easeR = e; } else if (e > easeL) easeL = e;
      if (close && w.id > (o.id || 0)) vmax = Math.min(vmax, 0.3 * v0); continue;
    }
    const ov = og.v * (Math.sin(og.yaw) * fx + Math.cos(og.yaw) * fz);                              // their speed along my way
    if (ov > 0.25) { if (ov > v0 - 0.08) continue; vmax = Math.min(vmax, ov + Math.max(0, al - R * 0.75) * 1.3); }           // slower, ahead: go round or fall in behind
    else if (al < R + 0.3) vmax = Math.min(vmax, ala < R * 0.6 ? 0.2 : 0.65);                                              // oncoming or standing, close
    const l = la + R + 0.04, r = R + 0.04 - la; if (l > passL) passL = l; if (r > passR) passR = r;
  }
  for (const o of st.bigs) {                                 // a mule train, a litter, a cart: flatten against the wall and let it by
    const og = o.g, ox = og.x - g.x, oz = og.z - g.z, d2 = ox * ox + oz * oz; if (d2 > 81 || o.lead === w || o === w.beast || o === w.rig) continue;
    const al = ox * fx + oz * fz, la = ox * fz - oz * fx, R = w.rad + o.rad + 0.55, ala = Math.abs(la); wide = 1;
    if (al > -1 && ala < R) { const l = la + R, r = R - la; if (l > passL) passL = l; if (r > passR) passR = r; if (o.prio && al < 5) vmax = Math.min(vmax, 0.45); if (!w.gl) st.glance(w, o, 1.2); }
  }
  // ---- which side? The nearer one, each to his right when it is a tie; but not into a wall.
  const off = (g.x - P[k]) * w.sz - (g.z - P[k + 1]) * w.sx, e = w.e; let want = easeL - easeR, side = 0;
  if (passL > 0 || passR > 0) {
    side = passL < passR - 0.06 ? 1 : -1; onEdge(st.nav, e, g.x, g.z, _p);
    if (_p[0] > 0 && _p[0] < e.len) {
      const m = e.w - (e.sw ? 0.85 : 0.3), d = fx * e.dx + fz * e.dz >= 0 ? 1 : -1, roomL = m - d * _p[1], roomR = m + d * _p[1];
      if (side > 0 && passL > roomL + 0.15 && passR < roomR + 0.15) side = -1; else if (side < 0 && passR > roomR + 0.15 && passL < roomL + 0.15) side = 1;
      else if ((side > 0 ? passL - roomL : passR - roomR) > 0.15) vmax = Math.min(vmax, 0.5);          // no room either side: wait for a gap
    }
    want = off + (side > 0 ? passL : -passR) + want;
  }
  w.av += (want - w.av) * Math.min(1, dt * (side ? 5 : 1.3)); if (w.av > 2.4) w.av = 2.4; else if (w.av < -2.4) w.av = -2.4;
  w.squeeze = wide || Math.abs(w.av) > 0.3 ? 1.2 : Math.max(0, w.squeeze - dt);
  // ---- where to step: a point a little ahead on the line, moved aside by the avoidance, kept inside the street ----
  const ahead = Math.min(rem, 2.2), lx = w.sz, lz = -w.sx; let tx = P[k] - w.sx * (rem - ahead) + lx * w.av, tz = P[k + 1] - w.sz * (rem - ahead) + lz * w.av;
  onEdge(st.nav, e, tx, tz, _p);
  // clear of the walls and of what stands along them (but the last steps may lead to a counter, a bench)
  if (!last && _p[0] > -0.5 && _p[0] < e.len + 0.5) { const m = e.w - (e.sw ? 0.85 : 0.3); if (_p[1] > m || _p[1] < -m) { edgeXZ(st.nav, e, _p[0], _p[1] > 0 ? m : -m, _q); tx = _q[0]; tz = _q[1]; } }
  const yaw = Math.atan2(tx - g.x, tz - g.z);
  if (vmax < 0.3 && side) g.step(dt, 0.42, yaw, yaw + side * 1.5708);                                  // blocked: a step sideways
  else g.step(dt, Math.min(vmax, last ? 0.3 + rem * 1.6 : v0), yaw);
}

// A companion keeps its place beside or behind its leader: abreast, or in file when there is no room.
export function follow(st, w, dt) {
  const L = w.lead, g = w.g, lg = L.g, file = !w.rigid && (L.squeeze > 0 || (L.e && L.e.w < 1.7) || w.file); w.fileK += ((file ? 1 : 0) - w.fileK) * Math.min(1, dt * 3);
  const fx = Math.sin(lg.yaw), fz = Math.cos(lg.yaw), k = w.fileK, side = w.side * (1 - k), back = w.back * (1 - k) + w.gap * k;
  const tx = lg.x + fz * side - fx * back, tz = lg.z - fx * side - fz * back, dx = tx - g.x, dz = tz - g.z, d = Math.sqrt(dx * dx + dz * dz);
  w.e = L.e; w.ei = L.ei;
  if (w.vis) g.step(dt, d > 0.12 ? Math.min(Math.max(0, lg.v + (d - 0.25) * 1.6), w.v0 * 1.7) : 0, d > 0.3 ? Math.atan2(dx, dz) : (w.face ?? lg.yaw));
  else { g.x = tx; g.z = tz; g.yaw = lg.yaw; g.v = lg.v; }
}

// A walker out of sight: slide along the path at walking pace; no feet, no neighbours.
export function coast(st, w, dt) {
  const g = w.g, P = w.path, k = w.pk, dx = P[k] - g.x, dz = P[k + 1] - g.z, d = Math.sqrt(dx * dx + dz * dz), s = w.v0 * st.pace * dt; g.v = w.v0 * st.pace;
  if (d <= s + 0.25) { g.x = P[k]; g.z = P[k + 1]; if (!next(st, w)) g.v = 0; } else { g.x += dx / d * s; g.z += dz / d * s; g.yaw = Math.atan2(dx, dz); }
}
