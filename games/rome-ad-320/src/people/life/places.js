// The places of the street: every spot of app.local (src/world/local.js) wrapped as a place that can be held by
// one person at a time, with a line of people waiting for it. Rebuilt when the spots around the visitor change;
// a place keeps its holder as long as its spot stays loaded.
import { hash2i } from '../../core/util.js';
import { setPath } from './move.js';

export const TYPES = ['vendor', 'counter', 'work', 'door', 'bench', 'sit', 'lean', 'fountain', 'shrine', 'stall', 'table', 'shelter', 'window', 'balcony', 'queue', 'play', 'beg'];
// furniture that stands where a spot is: [how far in front of the feet, radius] — walkers go round it
const SOLID = { fountain: [0.75, 0.8], stall: [0.7, 0.75], table: [0.6, 0.55], shrine: [0.55, 0.35], bench: [0, 0.5] };

export class Places {
  constructor(st) { this.st = st; this.map = new Map(); this.by = {}; for (const t of TYPES) this.by[t] = []; this.all = []; this.solid = []; this.version = -1; this.wait0 = 0; this.onDrop = null; }
  // Follow app.local: called every frame, does the work when the spots have changed (not more than twice a second).
  sync(dt) {
    const L = this.st.app.local; this.wait0 -= dt; if (!L || L.version === this.version || this.wait0 > 0) return false; this.version = L.version; this.wait0 = 0.4;
    const old = this.map, map = new Map(), by = this.by, vend = new Map(); for (const t of TYPES) by[t].length = 0; this.all.length = 0; this.solid.length = 0;
    for (const s of L.spots) {
      const ti = TYPES.indexOf(s.t); if (ti < 0) continue; const key = hash2i(Math.round(s.x * 4), Math.round(s.z * 4), ti * 131 + Math.round(s.y * 2));
      if (map.has(key)) continue;
      let p = old.get(key); if (p) { p.s = s; old.delete(key); } else p = { s, key, t: s.t, x: s.x, y: s.y, z: s.z, yaw: s.yaw || 0, who: null, line: [], side: 1, post: null, pair: null, born: this.st.time, h: (hash2i(key, 7, 1) & 1023) / 1024 };
      map.set(key, p); by[s.t].push(p); this.all.push(p);
      if (s.t === 'vendor') { const k = Math.floor(s.x / 3) * 8192 + Math.floor(s.z / 3); let a = vend.get(k); if (!a) vend.set(k, a = []); a.push(p); }
      const S = SOLID[s.t]; if (S) { const hx = s.hand ? s.hand[0] : s.x + Math.sin(p.yaw) * S[0], hz = s.hand ? s.hand[2] : s.z + Math.cos(p.yaw) * S[0]; this.solid.push({ g: { x: hx, z: hz, yaw: 0, v: 0 }, rad: S[1], wide: 0.5, place: p }); }
    }
    for (const p of by.stall) {                           // a stall is its seller's place: customers stand across it, as at a counter
      const key = hash2i(p.key, 99, 3), x = p.x + Math.sin(p.yaw) * 1.25, z = p.z + Math.cos(p.yaw) * 1.25; let c = old.get(key);
      if (c) old.delete(key); else c = { key, t: 'counter', x, y: p.y, z, yaw: p.yaw + Math.PI, who: null, line: [], side: 1, post: null, pair: p, born: this.st.time, h: p.h };
      c.s = { t: 'counter', trade: p.s.trade || 'greens', hand: p.s.hand || [p.x + Math.sin(p.yaw) * 0.6, p.y + 0.85, p.z + Math.cos(p.yaw) * 0.6] }; c.stall = p; map.set(key, c); by.counter.push(c);
    }
    for (const p of this.all) p.q = null;                 // places to wait at ('queue' spots) belong to the nearest place people wait for
    for (const q of by.queue) { let host = null, bd = 16; for (const t of ['fountain', 'counter', 'shrine']) for (const p of by[t]) { const d = (p.x - q.x) ** 2 + (p.z - q.z) ** 2; if (d < bd) { bd = d; host = p; } } if (host) { q.d = bd; (host.q || (host.q = [])).push(q); host.q.sort((a, b) => a.d - b.d); } }
    for (const p of old.values()) { p.gone = true; if (this.onDrop) this.onDrop(p); }
    for (const c of by.counter) {                         // each counter has its keeper on the other side
      if (c.stall) { c.pair = c.stall; continue; } c.pair = null; let bd = 2.6; const gx = Math.floor(c.x / 3), gz = Math.floor(c.z / 3);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = vend.get((gx + i) * 8192 + gz + j); if (a) for (const v of a) { const d = Math.hypot(v.x - c.x, v.z - c.z); if (d < bd && v.s.trade === c.s.trade) { bd = d; c.pair = v; } } }
      if (c.pair) c.pair.pair = c;
    }
    this.map = map; return true;
  }
  alive(p) { return !p.gone; }
  // A free place of a type near the visitor for someone to go to: the best of a few taken at random.
  // o: { r (55), ok(p) -> bool, from: [x, z] (rather than the visitor) }
  find(type, o = {}) {
    const a = this.by[type], n = a.length; if (!n) return null; const st = this.st, c = o.from || st.eye, r = o.r || 55; let best = null, bs = 0;
    for (let i = 0; i < 14; i++) {
      const p = a[Math.floor(st.rnd() * n)]; if (p.who || p.post || p.line.length || p.gone || (o.ok && !o.ok(p))) continue;
      const d = Math.hypot(p.x - c[0], p.z - c[1]); if (d > r) continue;
      const s = (0.3 + st.rnd()) / (1 + d / 18) * (st.sight.clear(p.x, p.y + 1.2, p.z, 1.2) ? 2.5 : 1); if (s > bs) { bs = s; best = p; }
    }
    return best;
  }
  // ---- holding a place and waiting for one ----
  join(w, p) { w.place = p; w.slot = -1; if (!p.who) p.who = w; else if (p.who !== w && !p.line.includes(w)) { if (!p.line.length) p.side = (w.g.x - p.x) * Math.cos(p.yaw) - (w.g.z - p.z) * Math.sin(p.yaw) >= 0 ? 1 : -1; p.line.push(w); } }
  // keep one's place in the line: along the wall, beside the one being served
  wait(w, p) {
    const i = p.line.indexOf(w); if (i < 0) { this.join(w, p); return; } if (i === w.slot) return; w.slot = i;
    const k = p.side * 0.8 * (i + 1), P = w.path, Q = p.q && p.q[i]; P.length = 0;
    if (Q) P.push(Q.x, Q.z, -1); else P.push(p.x + Math.cos(p.yaw) * k - Math.sin(p.yaw) * 0.2, p.z - Math.sin(p.yaw) * k - Math.cos(p.yaw) * 0.2, -1);
    setPath(this.st, w); w.face = Q ? Q.yaw : p.yaw + p.side * -0.9;
  }
  leave(w) {
    const p = w.place; if (!p) return; w.place = null; w.slot = -1;
    if (p.who === w) p.who = p.line.length ? p.line.shift() : null; else { const i = p.line.indexOf(w); if (i >= 0) p.line.splice(i, 1); }
  }
}
