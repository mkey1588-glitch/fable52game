// What stands where, for the height tiles (fx/heights.js): the housing lots of the plan with their roofs, and
// the monuments, rasterised from their distant meshes (true silhouette and roofs; columns and thin things are
// not all caught).
import { pointInPoly } from '../core/util.js';
import { courtInner, villaFoot } from '../fabric/far.js';

// Height the roof of a lot adds above its wall top (as built by fabric/common.js roof()).
export function roofRise(lot, poly = lot.poly) {
  if (lot.roof === 'flat') return 0.85;
  if (poly.length !== 4) return 3.2;
  const L = (i) => Math.hypot(poly[(i + 1) % 4][0] - poly[i][0], poly[(i + 1) % 4][1] - poly[i][1]);
  const short = L(0) + L(2) >= L(1) + L(3) ? (L(1) + L(3)) / 2 : (L(0) + L(2)) / 2, pitch = 0.30 + ((lot.seed >>> 11) % 100) / 100 * 0.14;
  return lot.roof === 'shed' ? short * pitch * 0.55 : short * 0.5 * pitch;
}
// Write height y into the cells of raster t (origin x0, z0, n x n cells of size c) whose centres lie inside poly:
// raises cells, or with `lower` sets them. Scan lines, so the cost follows the outline, not the area.
const xs = new Float64Array(16);
export function fill(t, x0, z0, n, c, poly, y, lower) {
  let az = Infinity, bz = -Infinity; const m = poly.length;
  for (let i = 0; i < m; i++) { const z = poly[i][1]; if (z < az) az = z; if (z > bz) bz = z; }
  const j0 = Math.max(0, Math.ceil((az - z0) / c - 0.5)), j1 = Math.min(n - 1, Math.floor((bz - z0) / c - 0.5));
  for (let j = j0; j <= j1; j++) {
    const z = z0 + (j + 0.5) * c; let k = 0;
    for (let i = 0, q = m - 1; i < m; q = i++) {
      const zi = poly[i][1], zq = poly[q][1];
      if ((zi > z) !== (zq > z) && k < 16) xs[k++] = poly[i][0] + (z - zi) / (zq - zi) * (poly[q][0] - poly[i][0]);
    }
    for (let a = 1; a < k; a++) { const v = xs[a]; let b = a - 1; while (b >= 0 && xs[b] > v) { xs[b + 1] = xs[b]; b--; } xs[b + 1] = v; }
    for (let a = 0; a + 1 < k; a += 2) {
      const i0 = Math.max(0, Math.ceil((xs[a] - x0) / c - 0.5)), i1 = Math.min(n - 1, Math.floor((xs[a + 1] - x0) / c - 0.5));
      for (let i = i0, o = j * n + i0; i <= i1; i++, o++) if (lower || y > t[o]) t[o] = y;
    }
  }
}
export function fillLots(plan, t, x0, z0, n, c) {
  const half = n * c / 2;
  plan.lotsNear(x0 + half, z0 + half, half + 60, (lot) => {
    const k = lot.kind;
    if (k === 'insula' || k === 'workshop') fill(t, x0, z0, n, c, lot.poly, lot.top + roofRise(lot), false);
    else if (k === 'domus' || k === 'horreum') {
      const ci = courtInner(lot);
      if (!ci.inner) fill(t, x0, z0, n, c, lot.poly, lot.top + roofRise({ ...lot, roof: 'gable' }), false);
      else { fill(t, x0, z0, n, c, lot.poly, lot.top, false); fill(t, x0, z0, n, c, ci.inner, lot.base, true); }    // the court is open
    } else if (k === 'villa') { const f = villaFoot(lot); fill(t, x0, z0, n, c, f, lot.base + lot.h * 0.9 + roofRise({ ...lot, roof: 'hip' }, f), false); }
  });
}

// Is the point under the roof of a house? (Courts of courtyard houses are open.)
export function underRoof(plan, x, y, z) {
  const l = plan.lotAt(x, z); if (!l || l.kind === 'garden' || l.kind === 'court' || l.kind === 'villa' || y > l.top - 0.3) return false;
  if (l.kind === 'domus' || l.kind === 'horreum') { const ci = courtInner(l); if (ci.inner && pointInPoly(x, z, ci.inner)) return false; }
  return true;
}

// Top-down raster of a monument's far mesh in its local frame. Built a few thousand triangles at a time:
// call step() until it returns true. at(lx, lz) -> height above the site datum, or -Infinity outside.
export class Raster {
  constructor(mesh, c = 2) {
    const g = mesh.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox; this.c = c; this.x0 = b.min.x - c; this.z0 = b.min.z - c;
    this.nx = Math.ceil((b.max.x - b.min.x) / c) + 2; this.nz = Math.ceil((b.max.z - b.min.z) / c) + 2;
    this.d = new Float32Array(this.nx * this.nz).fill(-Infinity);
    this.pos = g.attributes.position.array; this.idx = g.index.array; this.i = 0; this.done = false;
  }
  put(x, y, z) { const i = Math.floor((x - this.x0) / this.c), j = Math.floor((z - this.z0) / this.c); if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return; const k = j * this.nx + i; if (y > this.d[k]) this.d[k] = y; }
  edge(x0, y0, z0, x1, y1, z1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (this.c * 0.5)));
    for (let s = 0; s <= n; s++) { const u = s / n; this.put(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u); }
  }
  step(budget = 1500) {
    const P = this.pos, I = this.idx, c = this.c, end = Math.min(I.length, this.i + budget * 3);
    for (let t = this.i; t < end; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3;
      const ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b], by = P[b + 1], bz = P[b + 2], dx = P[d], dy = P[d + 1], dz = P[d + 2];
      this.edge(ax, ay, az, bx, by, bz); this.edge(bx, by, bz, dx, dy, dz); this.edge(dx, dy, dz, ax, ay, az);          // edges: walls and eaves
      const det = (bx - ax) * (dz - az) - (dx - ax) * (bz - az); if (Math.abs(det) < c * c) continue;                             // inside: roofs and floors
      const i0 = Math.floor((Math.min(ax, bx, dx) - this.x0) / c), i1 = Math.floor((Math.max(ax, bx, dx) - this.x0) / c), j0 = Math.floor((Math.min(az, bz, dz) - this.z0) / c), j1 = Math.floor((Math.max(az, bz, dz) - this.z0) / c);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const px = this.x0 + (i + 0.5) * c - ax, pz = this.z0 + (j + 0.5) * c - az;
        const u = (px * (dz - az) - (dx - ax) * pz) / det, v = ((bx - ax) * pz - px * (bz - az)) / det;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const y = ay + (by - ay) * u + (dy - ay) * v, k = j * this.nx + i; if (y > this.d[k]) this.d[k] = y;
      }
    }
    this.i = end; this.done = end >= I.length; if (this.done) { this.pos = this.idx = null; }
    return this.done;
  }
  at(lx, lz) { const i = Math.floor((lx - this.x0) / this.c), j = Math.floor((lz - this.z0) / this.c); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -Infinity : this.d[j * this.nx + i]; }
}

// Where birds can sit on the roof of a lot: [x0, z0, x1, z1, y] along the ridge (gable, hip), the high edge
// (shed) or the street parapet (flat terrace) - as built by fabric/common.js roof(). null for other roofs.
export function ridgeOf(lot) {
  const p = lot.poly; if (p.length !== 4 || (lot.kind !== 'insula' && lot.kind !== 'workshop')) return null;
  const L = (i) => Math.hypot(p[(i + 1) % 4][0] - p[i][0], p[(i + 1) % 4][1] - p[i][1]);
  const s = L(0) + L(2) >= L(1) + L(3) ? 0 : 1, a = s, b = (s + 1) % 4, c = (s + 2) % 4, d = (s + 3) % 4;
  const short = (L(b) + L(d)) / 2, long = (L(a) + L(c)) / 2, pitch = 0.30 + ((lot.seed >>> 11) % 100) / 100 * 0.14, y = lot.top;
  const mid = (i, j) => [(p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2];
  if (lot.roof === 'flat') { let k = a; for (let i = 0; i < 4; i++) if (lot.edge[i] >= 0 && L(i) > 3) { k = i; break; } const q = p[(k + 1) % 4]; return [p[k][0], p[k][1], q[0], q[1], y + 0.85]; }
  if (lot.roof === 'shed') { const hi = (lot.edge[a] >= 0 || !(lot.edge[c] >= 0)) ? [c, d] : [a, b]; return [p[hi[0]][0], p[hi[0]][1], p[hi[1]][0], p[hi[1]][1], y + short * pitch * 0.55]; }
  if (lot.roof !== 'gable' && lot.roof !== 'hip') return null;
  let m1 = mid(b, c), m3 = mid(d, a);
  if (lot.roof === 'hip') { const k = Math.min(0.5, (short * 0.5) / Math.max(long, 1e-3)); const q1 = [m1[0] + (m3[0] - m1[0]) * k, m1[1] + (m3[1] - m1[1]) * k]; m3 = [m3[0] + (m1[0] - m3[0]) * k, m3[1] + (m1[1] - m3[1]) * k]; m1 = q1; }
  return [m1[0], m1[1], m3[0], m3[1], y + short * 0.5 * pitch];
}
