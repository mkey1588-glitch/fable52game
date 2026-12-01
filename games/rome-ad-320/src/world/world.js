// Main-thread world queries: ground height (terrain + built platforms), ray casts, roof heights.
import { buildLattice, makeSampler, HALF } from './terrain.js';

export class World {
  constructor() {
    this.H = buildLattice();
    this.terrainY = makeSampler(this.H);
    this.decks = [];            // walkable built surfaces: { x0, z0, x1, z1 (world AABB), test(x, z) -> y | null }
    this.deckGrid = new Map();
    this.plan = null;           // set once the city plan exists (lots for roofs and ray casts)
    this.solids = [];           // coarse monument volumes for ray casts: { x, z, r, y0, y1, test(o, d, max) }
  }
  // Register a walkable surface. shape: { poly: [[x,z],...] (world), y: number | (x,z)=>y, pri }
  addDeck(d) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const p of d.poly) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
    d.x0 = x0; d.z0 = z0; d.x1 = x1; d.z1 = z1; this.decks.push(d);
    for (let gx = Math.floor(x0 / 64); gx <= Math.floor(x1 / 64); gx++) for (let gz = Math.floor(z0 / 64); gz <= Math.floor(z1 / 64); gz++) {
      const k = gx * 4096 + gz; let a = this.deckGrid.get(k); if (!a) this.deckGrid.set(k, a = []); a.push(d);
    }
  }
  // Highest walkable surface at (x, z) that is not above yMax (default: any).
  groundY(x, z, yMax = Infinity) {
    let y = this.terrainY(x, z);
    const cell = this.deckGrid.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64));
    if (cell) for (const d of cell) {
      if (x < d.x0 || x > d.x1 || z < d.z0 || z > d.z1) continue;
      if (!inPoly(x, z, d.poly)) continue;
      const dy = typeof d.y === 'function' ? d.y(x, z) : d.y;
      if (dy !== null && dy <= yMax && (dy > y || d.replace)) y = dy;
    }
    return y;
  }
  // Height of the ground or of the tallest roof within radius r (used to route flights).
  roofY(x, z, r = 0) {
    let y = this.groundY(x, z);
    if (this.plan) y = Math.max(y, this.plan.roofHeight(x, z, r));
    for (const s of this.solids) { if (Math.hypot(x - s.x, z - s.z) < s.r + r) y = Math.max(y, s.y1); }
    return y;
  }
  // Distance along the ray to the first hit with the ground or a building volume.
  raycast(o, d, max = 6000) {
    let best = Infinity;
    // terrain / decks: adaptive march, then bisection
    let t = 0, prev = 0;
    for (let i = 0; i < 400 && t < max; i++) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (Math.abs(x) > HALF * 1.5 || Math.abs(z) > HALF * 1.5) break;
      const g = this.groundY(x, z, y + 2.5), gap = y - g;
      if (gap <= 0) {
        let a = prev, b = t;
        for (let k = 0; k < 18; k++) { const m = (a + b) / 2, yy = o.y + d.y * m; if (yy - this.groundY(o.x + d.x * m, o.z + d.z * m, yy + 2.5) > 0) a = m; else b = m; }
        best = b; break;
      }
      prev = t; t += Math.max(0.25, Math.min(gap * 0.6, 60));
      if (d.y >= 0 && y > 320) break;
    }
    if (this.plan) { const h = this.plan.raycast(o, d, Math.min(best, max)); if (h < best) best = h; }
    for (const s of this.solids) if (s.test) { const h = s.test(o, d, Math.min(best, max)); if (h < best) best = h; }
    return best;
  }
}
function inPoly(x, z, p) {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], zi = p[i][1], xj = p[j][0], zj = p[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
