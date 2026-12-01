// Layout of the suburbs, second part: what does not stand in the rows of tombs - inns and shrines on the roads,
// villas and farms among the fields, kilns in the Tiber valley, trees. Pure (see suburb_plan.js).
import { RIVER } from './data.js';
import { terrainHeight, riverSD, HALF } from './terrain.js';
import { geoAt } from './suburb_geo.js';
import { RNG, hash2i, hashStr } from '../core/util.js';

// Brick and tile works: clay of the Vatican and of the river flats, fuel and carriage by the Tiber.
const KILNS = [[-880, -2640, 0.2], [-905, -3010, 1.4], [-1800, -1500, 0.6], [-2150, -2100, 2.0], [-640, 2520, 0.9], [-1330, 2460, 2.6]];
const slope = (x, z) => Math.hypot(terrainHeight(x + 15, z) - terrainHeight(x - 15, z), terrainHeight(x, z + 15) - terrainHeight(x, z - 15)) / 30;

// Inns by the gates and wayside shrines: placed before the tombs, which then leave them room.
// Returns items; each has rect (world polygon) for the caller to keep clear.
export function roadside(roads, blocked) {
  const out = [];
  const at = (road, dist, side, w, d, extra) => {
    let run = 0;
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i], b = road.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (dist <= run + len) {
        const ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, nx = -uz * side, nz = ux * side, s = dist - run, back = road.hw + 1.2 + d / 2;
        const x = a[0] + ux * s + nx * back, z = a[1] + uz * s + nz * back; if (blocked(x, z) || blocked(x + nx * d / 2, z + nz * d / 2)) return;
        const c = (p, q) => [x + ux * p + nx * q, z + uz * p + nz * q];
        out.push({ x, z, fx: -nx, fz: -nz, w, d, r: dist, rect: [c(-w / 2 - 1, -d / 2 - 1), c(w / 2 + 1, -d / 2 - 1), c(w / 2 + 1, d / 2 + 1), c(-w / 2 - 1, d / 2 + 1)], ...extra });
        return;
      }
      run += len;
    }
  };
  for (const road of roads) {
    if (road.kind === 2) continue;
    const rng = new RNG(hashStr(road.name) ^ 0x51ab);
    if (road.kind === 0 || rng.chance(0.5)) at(road, 95 + rng.range(0, 70), rng.sign(), rng.range(19, 26), rng.range(15, 20), { k: 'inn', s: rng.int(1, 1e9) });
    for (const dist of [380 + rng.range(0, 120), 900 + rng.range(0, 200)]) at(road, dist, rng.sign(), 3.2, 3.2, { k: 'shrine', s: rng.int(1, 1e9) });
  }
  return out;
}

export function scatter(items, { blocked, roadDist, roads }) {
  const tree = (t, x, z, h, s) => { if (!blocked(x, z) && roadDist(x, z, null) > 2.5) items.push({ k: 'tree', t, x, z, h, s }); };
  // villas and farms: one candidate per 330 m square
  const G = 330, n = Math.floor((HALF - 80) / G);
  for (let j = -n; j < n; j++) for (let i = -n; i < n; i++) {
    const rng = new RNG(hash2i(i, j, 911)), x = (i + 0.15 + 0.7 * rng.f()) * G, z = (j + 0.15 + 0.7 * rng.f()) * G;
    if (rng.f() < 0.3 || blocked(x, z) || riverSD(x, z) < 80 || roadDist(x, z, null) < 26 || slope(x, z) > 0.1) continue;
    const g = geoAt(x, z) || { cs: 1, sn: 0, near: 0, wet: 0 }; if (g.wet > 0.6 && rng.f() < 0.7) continue;
    const villa = rng.f() < 0.14 + 0.3 * g.near, sd = rng.f() < 0.5 ? 1 : -1, nl = Math.hypot(g.cs, g.sn) || 1, fx = -g.sn / nl * sd, fz = g.cs / nl * sd, s = rng.int(1, 1e9);   // facing across the lie of the land
    const w = villa ? rng.range(34, 58) : rng.range(15, 25), d = villa ? rng.range(26, 42) : rng.range(11, 18);
    if (blocked(x + fx * d, z + fz * d) || blocked(x - fx * d, z - fz * d)) continue;
    items.push({ k: villa ? 'villa' : 'farm', x, z, fx, fz, w, d, s });
    if (villa) {                                                     // an avenue of cypresses to the door, pines behind
      for (let q = 0; q < 3; q++) for (const sd of [-1, 1]) tree(0, x + fx * (d / 2 + 6 + q * 6.5) - fz * sd * 4, z + fz * (d / 2 + 6 + q * 6.5) + fx * sd * 4, rng.range(10, 14), s + q * 2 + sd);
      for (let q = 0; q < 2; q++) tree(1, x - fx * (d / 2 + 7 + rng.f() * 8) - fz * (rng.f() - 0.5) * w, z - fz * (d / 2 + 7 + rng.f() * 8) + fx * (rng.f() - 0.5) * w, rng.range(13, 19), s + 40 + q);
    } else for (let q = 0; q < 2; q++) tree(2, x - fz * (w / 2 + 4 + rng.f() * 5) + fx * (rng.f() - 0.5) * d, z + fx * (w / 2 + 4 + rng.f() * 5) + fz * (rng.f() - 0.5) * d, rng.range(7, 12), s + 60 + q);
  }
  KILNS.forEach(([x, z, a], i) => { if (!blocked(x, z)) items.push({ k: 'kiln', x, z, fx: Math.cos(a), fz: Math.sin(a), w: 34, d: 26, s: 7000 + i }); });
  // clumps: one candidate per 280 m square
  for (let j = -11; j < 11; j++) for (let i = -11; i < 11; i++) {
    const rng = new RNG(hash2i(i, j, 4177)); if (rng.f() < 0.84) continue;
    const x = (i + rng.f()) * 280, z = (j + rng.f()) * 280, kind = rng.f() < 0.35 ? 1 : 2, m = rng.int(3, 5);
    for (let q = 0; q < m; q++) { const a = rng.f() * 6.283, r = Math.sqrt(rng.f()) * 13; tree(kind, x + Math.cos(a) * r, z + Math.sin(a) * r, kind === 1 ? rng.range(12, 18) : rng.range(8, 14), rng.int(1, 1e9)); }
  }
  // poplars and willows on the banks of the Tiber
  const rb = new RNG(77);
  for (let i = 0; i < RIVER.length - 1; i++) {
    const a = RIVER[i], b = RIVER[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
    for (let s = 0; s < len; s += 30) for (const sd of [-1, 1]) {
      if (rb.f() < 0.7) continue; const o = a[2] + (b[2] - a[2]) * s / len + 42 + rb.f() * 14;
      tree(3, a[0] + ux * s - uz * sd * o, a[1] + uz * s + ux * sd * o, rb.range(12, 20), rb.int(1, 1e9));
    }
  }
  // trees along the roads beyond the rows of tombs
  for (const road of roads) {
    if (road.kind === 2) continue; const rng = new RNG(hashStr(road.name) ^ 0x7e11); let run = 0;
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i], b = road.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
      for (let s = 0; s < len; s += 24) { const r = run + s, sd = rng.sign(), o = road.hw + 3 + rng.f() * 3; if (r > (road.kind === 0 ? 1300 : 650) && rng.f() < 0.15) tree(rng.f() < 0.5 ? 1 : rng.f() < 0.5 ? 0 : 2, a[0] + ux * s - uz * sd * o, a[1] + uz * s + ux * sd * o, rng.range(9, 16), rng.int(1, 1e9)); }
      run += len;
    }
  }
}
