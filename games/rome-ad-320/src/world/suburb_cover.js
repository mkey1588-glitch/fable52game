// Ground cover, the parts that need no canvas: the list of carriageways (city streets and country roads) with
// what they are made of, and their exact rasters - cross profile and sky visibility. Pure (workers and Node).
import { SITES } from './data.js';
import { VIAE, VIA_HW } from './suburb_data.js';
import { cityPolygons, districtAt, siteRect } from './plan.js';
import { HALF } from './terrain.js';
import { pointInPoly, hash2 } from '../core/util.js';

// kind: 1 paved city street with raised sidewalks, 0.66 paved from wall to wall (alleys, quays), 0.33 country road
// (paved carriageway between kerbs and gravel walks), 0 beaten earth.
export function coverSegments(plan) {
  const city = cityPolygons(), inCity = (x, z) => pointInPoly(x, z, city[0]) || pointInPoly(x, z, city[1]), out = [];
  const rects = SITES.map((t) => siteRect(t, 2));
  for (const s of plan.streets) {
    if (s.cls > 3) continue;
    const mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2, urban = inCity(mx, mz);
    if (rects.some((r) => pointInPoly(mx, mz, r))) continue;            // a precinct's own paving covers streets that cross it
    let kind = 1;
    if (s.name === 'ripa') kind = urban ? 0.66 : 0;
    else if (!urban) kind = 0.66;
    else if (s.cls === 3) { const d = districtAt(mx, mz), paved = d === 'campus' || d === 'domus' ? 0.85 : d === 'insula' ? 0.45 : 0.12; kind = hash2(Math.round(mx), Math.round(mz), 7) < paved ? 0.66 : 0; }
    else if (s.cls === 2 && districtAt(mx, mz) === 'horti') kind = 0.66;
    out.push({ ax: s.a[0], az: s.a[1], bx: s.b[0], bz: s.b[1], w: s.w, kind, cls: s.cls, city: urban });
  }
  for (const [, k, ...pts] of VIAE) for (let i = 0; i < pts.length - 1; i++)
    out.push({ ax: pts[i][0], az: pts[i][1], bx: pts[i + 1][0], bz: pts[i + 1][1], w: VIA_HW[k], kind: k === 2 ? 0 : 0.33, cls: k === 2 ? 3 : 1, city: false, via: true });
  return out;
}

// Rasters over the lattice square, n x n texels:
//   prof  1 on the centre line of a carriageway, 0.5 at its edge, 0 from twice the half-width outwards (max over streets)
//   sky   fraction of the sky seen from the ground of a street between its flanking buildings (0..1); elsewhere
//         it keeps what the caller put there (courts, gardens, open country = 1)
// heightAt(x, z): height in metres of what stands there (0 = open ground).
export function rasterStreets(segs, n, prof, sky, heightAt) {
  const s = n / (2 * HALF), inv = 1 / s, seen = new Uint8Array(n * n);
  for (const g of segs) {
    const dx = g.bx - g.ax, dz = g.bz - g.az, len = Math.hypot(dx, dz); if (len < 0.01) continue;
    const ux = dx / len, uz = dz / len, w = g.w, reach = 2 * w + inv;
    // heights of the two sides at stations along the street (left = -normal, right = +normal; normal = (-uz, ux))
    const ns = Math.max(1, Math.round(len / 6)), hl = new Float32Array(ns + 1), hr = new Float32Array(ns + 1);
    for (let k = 0; k <= ns; k++) {
      const px = g.ax + dx * k / ns, pz = g.az + dz * k / ns;
      for (const o of [w + 2, w + 5.5]) {
        hl[k] = Math.max(hl[k], heightAt(px + uz * o, pz - ux * o)); hr[k] = Math.max(hr[k], heightAt(px - uz * o, pz + ux * o));
      }
    }
    const i0 = Math.max(0, Math.floor((Math.min(g.ax, g.bx) - reach + HALF) * s)), i1 = Math.min(n - 1, Math.ceil((Math.max(g.ax, g.bx) + reach + HALF) * s));
    const j0 = Math.max(0, Math.floor((Math.min(g.az, g.bz) - reach + HALF) * s)), j1 = Math.min(n - 1, Math.ceil((Math.max(g.az, g.bz) + reach + HALF) * s));
    for (let j = j0; j <= j1; j++) {
      const z = (j + 0.5) * inv - HALF;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5) * inv - HALF, rx = x - g.ax, rz = z - g.az;
        let t = rx * ux + rz * uz; t = t < 0 ? 0 : t > len ? len : t;
        const ex = rx - ux * t, ez = rz - uz * t, d = Math.hypot(ex, ez); if (d > reach) continue;
        const k = j * n + i, p = 1 - d / (2 * w); if (p > prof[k]) prof[k] = p;
        if (d > w + inv * 0.75) continue;
        const side = (ex * -uz + ez * ux) >= 0 ? 1 : -1, off = side * Math.min(d, w - 0.05);      // + towards the right-hand side
        const f = t / len * ns, k0 = Math.min(ns - 1, Math.floor(f)), ft = f - k0;
        const hL = hl[k0] + (hl[k0 + 1] - hl[k0]) * ft, hR = hr[k0] + (hr[k0 + 1] - hr[k0]) * ft;
        const a = w + off, b = w - off, v = 0.5 * (a / Math.hypot(a, hL) + b / Math.hypot(b, hR));
        if (!seen[k]) { seen[k] = 1; sky[k] = v; } else if (v > sky[k]) sky[k] = v;
      }
    }
  }
  return seen;
}
