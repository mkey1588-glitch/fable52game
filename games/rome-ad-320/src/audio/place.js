// Where the listener stands. A few rays, spread over many frames, feel for the walls and what is overhead; from
// them come the reverberation of the place (open street, lane, vault or portico, room, great hall, arena bowl) and
// `indoor`. The same ray budget answers whether a wall stands between a source and the ear. Rays near monuments
// cost about half a millisecond each, so they are rationed: a quarter of a millisecond a frame on average.
import * as THREE from 'three';
import { SITE } from '../world/data.js';
import { courtInner, villaFoot } from '../fabric/far.js';
import { pointInPoly } from '../core/util.js';

const DIRS = [[0, 1, 0]]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; DIRS.push([Math.cos(a) * 0.64, 0.77, Math.sin(a) * 0.64]); }
for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.2; DIRS.push([Math.cos(a), 0.03, Math.sin(a)]); }
const RANGE = [90, 60, 60, 60, 60, 50, 50, 50, 50, 50, 50];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const BOWLS = ['colosseum', 'circus', 'stadium'].map((id) => SITE[id]).filter(Boolean);
// Under the roof of the building on this lot? Courtyard houses and warehouses are open in the middle, and a villa
// is a pavilion in its garden; the plan's ray casts treat every such lot as a solid block, so here the footprints
// are asked directly. Returns 1 roofed, 0 in the open part of a built lot, -1 not in a building at all.
const courts = new WeakMap();
export function roofed(lot, x, y, z) {
  if (!lot || lot.kind === 'garden' || lot.kind === 'court' || y > lot.top || y < lot.base - 1) return -1;
  if (lot.kind !== 'villa' && lot.roof !== 'court') return 1;
  let c = courts.get(lot); if (c === undefined) { c = lot.kind === 'villa' ? villaFoot(lot) : courtInner(lot).inner; courts.set(lot, c); }
  const inside = !!c && pointInPoly(x, z, c); return (lot.kind === 'villa' ? inside : !inside) ? 1 : 0;
}
const WET = { room: 0.5, lane: 0.4, vault: 0.8, hall: 1, arena: 0.4 };

export class Place {
  constructor() {
    this.d = RANGE.slice(); this.i = 0; this.budget = 0; this.cost = 0.3; this.o = new THREE.Vector3(); this.v = new THREE.Vector3(); this.last = new THREE.Vector3(1e9, 0, 0);
    this.w = { room: 0, lane: 0, vault: 0, hall: 0, arena: 0 }; this.kind = 'open'; this.cover = 0; this.cache = new Map(); this.jobs = []; this.t = 0; this.rays = 0; this.fresh = 0; this.again = 0;
  }
  // 0..1: how much a wall stands between the source at p (d metres away) and the listener; answers from memory
  // and orders a ray when the memory is stale. Used by the engine for every sound it starts.
  occ(p, d) {
    if (!this.world || d < 3) return 0;
    const k = (Math.round(p[0] / 3) * 73856093) ^ (Math.round(p[2] / 3) * 19349663) ^ (Math.round(p[1] / 3) * 83492791), e = this.cache.get(k), L = this.o;
    if (e && this.t - e.t < 4 && Math.abs(L.x - e.x) + Math.abs(L.y - e.y) + Math.abs(L.z - e.z) < 2.5) return e.v;
    const c = e || { v: this.cover > 0.7 && d > 12 ? 0.6 : 0, t: -9, x: 0, y: 0, z: 0, asked: false }; if (!e) this.cache.set(k, c);          // unknown yet: a guess, and a ray when there is room
    if (!c.asked && this.jobs.length < 16) { this.jobs.push([k, p[0], p[1], p[2]]); c.asked = true; }
    return c.v;
  }
  ray(o, dx, dy, dz, max) { this.v.set(dx, dy, dz); const t0 = performance.now(), h = this.world.raycast(o, this.v, max), ms = performance.now() - t0; this.cost += (Math.max(0.02, ms) - this.cost) * 0.2; this.budget -= ms; this.rays++; return h; }
  update(dt, app, audio) {
    const p = app.camera.position, W = app.world; this.t += dt; this.o.copy(p); this.world = W && W.raycast ? W : null;
    if (this.cache.size > 400) this.cache.clear();
    if (this.world) {
      if (p.distanceToSquared(this.last) > 4) { this.last.copy(p); this.fresh = DIRS.length; }           // moved: sweep again without delay
      if ((this.again -= dt) < 0) { this.again = 2.5; this.fresh = Math.max(this.fresh, 2); }             // standing still: two rays every few seconds keep the picture current
      this.budget = Math.min(1.5, this.budget + Math.min(dt, 0.05) * 1000 * (this.fresh > 0 ? 0.02 : 0.005));
      for (let n = 0; n < (this.cost < 0.25 ? 2 : 1) && this.budget > Math.min(this.cost, 1.4); n++) {      // a dear ray is cast when the purse is full, and paid off after
        if (this.jobs.length && (n === 1 || this.fresh <= 0 || (this.rays & 1))) {                        // a wall between a source and the ear?
          const [k, x, y, z] = this.jobs.shift(), dx = x - p.x, dy = y - p.y, dz = z - p.z, d = Math.hypot(dx, dy, dz), e = this.cache.get(k);
          const hit = d > 1.5 ? this.ray(p, dx / d, dy / d, dz / d, d) < d - 0.8 : false;
          if (e) { e.v = e.t < 0 ? (hit ? 1 : 0) : e.v + ((hit ? 1 : 0) - e.v) * 0.6; e.t = this.t; e.x = p.x; e.y = p.y; e.z = p.z; e.asked = false; }
        } else if (this.fresh > 0) { const i = this.i, D = DIRS[i]; this.d[i] = Math.min(RANGE[i], this.ray(p, D[0], D[1], D[2], RANGE[i])); this.i = (i + 1) % DIRS.length; this.fresh--; } else break;
      }
    }
    // what the rays say
    // overhead: the ray straight up decides; the four steep ones tell a roof from a balcony, and a street canyon
    // (they strike the house fronts close by) from a dome with an open eye (they strike far off)
    const d = this.d; let shut = 0, far = 0; for (let i = 1; i < 5; i++) if (d[i] < RANGE[i] - 0.01) { shut++; far += d[i] / 4; }
    let cover = d[0] < RANGE[0] - 0.01 ? 0.5 + 0.125 * shut : shut === 4 && far > 12 ? 0.9 : 0.09 * shut, mean = 0, wmin = 1e9, near = 0; for (let i = 5; i < 11; i++) { mean += d[i] / 6; if (d[i] < 8) near++; } for (let i = 5; i < 8; i++) wmin = Math.min(wmin, d[i] + d[i + 3]);
    const above = W && W.groundY ? W.groundY(p.x, p.z) > p.y + 1.2 : false, lot = app.plan && app.plan.lotAt ? app.plan.lotAt(p.x, p.z) : null;
    const roof = roofed(lot, p.x, p.y, p.z), inHouse = roof === 1;
    if (!this.world) cover = above ? 0.8 : 0; else if (above) cover = Math.max(cover, 0.75);
    const ceil = d[0], T = { room: 0, lane: 0, vault: 0, hall: 0, arena: 0 }; let kind = 'open', bowl = false;
    for (const s of BOWLS) { const dx = p.x - s.x, dz = p.z - s.z, c = Math.cos(s.a), sn = Math.sin(s.a), lx = dx * c + dz * sn, lz = -dx * sn + dz * c; if (lx > s.rect[0] && lx < s.rect[2] && lz > s.rect[1] && lz < s.rect[3] && p.y < s.y + 55) bowl = true; }
    if (inHouse) { T.room = 1; cover = 1; kind = 'room'; }
    else if (roof === 0) { cover = 0; T.lane = lot.kind === 'villa' ? 0.1 : 0.55; kind = 'court'; }                    // a walled court, or a garden round its house
    else if (bowl) { cover = above ? 0.9 : 0; T.vault = cover; T.arena = 1 - cover; kind = above ? 'vault' : 'arena'; }      // the awnings over the seats are cloth: only a deck overhead counts
    else if (cover >= 0.8) { T.hall = sstep(14, 26, ceil) * sstep(9, 17, mean); T.vault = (1 - T.hall) * sstep(3.4, 6, Math.max(Math.min(ceil, 30), mean)); T.room = Math.max(0, 1 - T.hall - T.vault); kind = T.hall > 0.5 ? 'hall' : T.vault > 0.5 ? 'vault' : 'room'; }
    else {
      T.vault = d[0] < RANGE[0] - 0.01 || above ? cover * 0.9 : 0;
      if (this.world) { T.lane = (1 - cover) * Math.min(1, Math.max(0, 1.25 - wmin / 16)) * (near >= 2 ? 1 : 0.5); kind = T.vault > 0.4 ? 'portico' : T.lane >= 0.5 ? 'lane' : T.lane > 0.15 ? 'street' : 'open'; }
    }
    const k = Math.min(1, dt * 2.5), w = this.w; for (const n in T) w[n] += (T[n] * WET[n] - w[n]) * k;
    this.cover += (cover - this.cover) * k; this.kind = kind; audio.indoor += ((inHouse ? 1 : sstep(0.35, 0.85, cover)) - audio.indoor) * Math.min(1, dt * 3);
    audio.eng.space(w);
  }
  probe() { return { place: this.kind, cover: +this.cover.toFixed(2), rays: this.rays, rayCost: +this.cost.toFixed(3), probe: this.d.map((v) => Math.round(v)) }; }
}
