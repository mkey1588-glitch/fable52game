// What stands where outside the walls: a deterministic layout shared by the ground-cover painter (main thread)
// and the geometry builders (workers). Pure. Items are plain objects:
//   { k: 'tomb', t: type 0..9, x, z, fx, fz (unit vector from the plot towards the road it faces), w (frontage),
//     d (depth), s (seed), r (metres from the gate along the road) }
//   { k: 'tree', t: 0 cypress | 1 pine | 2 broadleaf | 3 poplar | 4 olive, x, z, h, s }
//   { k: 'villa' | 'farm' | 'inn' | 'shrine' | 'kiln', x, z, fx, fz, w, d, s }      (suburb_plan2.js)
//   { k: 'fixed', ... } the entries of FIXED in suburb_data.js
// Tomb types: 0 house tomb, 1 tumulus, 2 tower, 3 altar, 4 temple tomb, 5 columbarium, 6 exedra, 7 rotunda,
//             8 group of cippi and low chest tombs, 9 walled tomb garden.
import { SITES } from './data.js';
import { VIAE, VIA_HW, FIXED } from './suburb_data.js';
import { terrainHeight, riverSD, HALF } from './terrain.js';
import { cityPolygons, siteRect } from './plan.js';
import { RNG, pointInPoly, distToSeg, hashStr } from '../core/util.js';
import { scatter, roadside } from './suburb_plan2.js';

export const SUB_CELL = 200;                                    // metres: items are grouped by cell for levels of detail
export const cellOf = (x, z) => (Math.floor(x / SUB_CELL) + 64) * 128 + Math.floor(z / SUB_CELL) + 64;
const TOMB_W = [0.40, 0.07, 0.08, 0.10, 0.07, 0.09, 0.04, 0.02, 0.08, 0.05];
const TOMB_SIZE = [[3.2, 5.5, 3.6, 6], [9, 22, 9, 22], [3.4, 5.2, 3.4, 5.2], [3, 5, 3, 4.4], [5, 7.5, 7, 11], [7, 13, 6, 10], [5, 8, 3.5, 5], [9, 13, 10, 14], [4, 9, 3, 5], [9, 16, 9, 14]];   // w0, w1, d0, d1

let cache = null, guards = null;
// What the layout keeps clear of: blocked(x, z) - beyond the lattice, inside the walls, the river, precincts and
// fixed monuments; roadDist(x, z, skip) - metres to the edge of the nearest road beyond the gates.
export function suburbGuards() {
  if (guards) return guards;
  const city = cityPolygons(), inCity = (x, z) => pointInPoly(x, z, city[0]) || pointInPoly(x, z, city[1]);
  const rects = SITES.map((s) => siteRect(s, 14)).concat(FIXED.map((f) => siteRect({ ...f, a: f.a || 0 }, 10)));
  const blocked = (x, z) => Math.abs(x) > HALF - 60 || Math.abs(z) > HALF - 60 || inCity(x, z) || riverSD(x, z) < 34 || rects.some((r) => pointInPoly(x, z, r));
  const roads = VIAE.map(([name, kind, ...pts]) => ({ name, kind, pts, hw: VIA_HW[kind] }));
  const roadDist = (x, z, skip) => { let d = 1e9; for (const r of roads) { if (r === skip) continue; for (let i = 0; i < r.pts.length - 1; i++) d = Math.min(d, distToSeg(x, z, r.pts[i][0], r.pts[i][1], r.pts[i + 1][0], r.pts[i + 1][1]) - r.hw); } return d; };
  return (guards = { blocked, roadDist, roads, rects });
}
export function suburbPlan() {
  if (cache) return cache;
  const { blocked, roadDist, roads, rects } = suburbGuards();
  const items = [];
  for (const it of roadside(roads, blocked)) { rects.push(it.rect); delete it.rect; items.push(it); }
  for (const road of roads) {
    if (road.kind === 2) continue;
    const rng = new RNG(hashStr(road.name)), reach = road.kind === 0 ? 1300 : 650;
    for (const side of [1, -1]) {
      let run = 0, s = 26 + rng.range(0, 8), lane = 150 + rng.range(0, 80);
      for (let i = 0; i < road.pts.length - 1 && run < reach; i++) {
        const a = road.pts[i], b = road.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
        const nx = -uz * side, nz = ux * side;                       // towards this side of the road
        while (s < len && run + s < reach) {
          const r = run + s, t = rng.weighted([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], TOMB_W), S = TOMB_SIZE[t], big = rng.f();
          const w = S[0] + (S[1] - S[0]) * big * big, d = t === 1 || t === 7 ? w : S[2] + (S[3] - S[2]) * rng.f();
          const back = road.hw + 0.8 + rng.range(0, 2.2), cx = a[0] + ux * (s + w / 2) + nx * (back + d / 2), cz = a[1] + uz * (s + w / 2) + nz * (back + d / 2);
          const seed = rng.int(1, 1e9), gap = rng.f() < 0.55 * Math.exp(-r / 500) ? rng.range(0.3, 1.2) : rng.range(2, 9) * (1 + r / 150);
          const far = [cx + nx * d / 2, cz + nz * d / 2];
          const ok = !blocked(cx, cz) && !blocked(far[0], far[1]) && roadDist(far[0], far[1], road) > 3 && roadDist(cx, cz, road) > w / 2 + 2
            && Math.abs(terrainHeight(far[0], far[1]) - terrainHeight(cx - nx * d / 2, cz - nz * d / 2)) < 2.2 + d * 0.12;
          if (ok) {
            items.push({ k: 'tomb', t, x: cx, z: cz, fx: -nx, fz: -nz, w, d, s: seed, r });
            if (t !== 9 && rng.f() < 0.13) {                           // cypresses or a pine behind the monument
              const kind = rng.f() < 0.6 ? 0 : 1, n = kind === 0 ? rng.int(1, 2) : 1;
              for (let q = 0; q < n; q++) items.push({ k: 'tree', t: kind, x: cx + nx * (d / 2 + 2.5 + rng.f() * 2) + ux * (q - (n - 1) / 2) * 3.2, z: cz + nz * (d / 2 + 2.5 + rng.f() * 2) + uz * (q - (n - 1) / 2) * 3.2, h: kind === 0 ? rng.range(9, 15) : rng.range(11, 17), s: seed + q });
            }
          } else if (rng.f() < 0.19 && !blocked(cx, cz)) items.push({ k: 'tree', t: rng.f() < 0.5 ? 1 : 2, x: cx, z: cz, h: rng.range(8, 15), s: seed });
          s += w + gap;
          if (s > lane) { s += 5; lane = s + 130 + rng.range(0, 120); }     // a lane to the fields behind
        }
        s -= len; lane -= len; run += len;
      }
    }
  }
  for (const f of FIXED) items.push({ k: 'fixed', ...f, fx: Math.cos(f.a || 0), fz: Math.sin(f.a || 0), s: hashStr(f.id) });
  scatter(items, { blocked, roadDist, roads });
  return (cache = items);
}
