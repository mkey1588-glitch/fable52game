// Worker entries for the suburbs (generic 'call' job of fabric/worker.js). Pure.
//   build({ plan, heightAt }) -> { pack, ranges: [{ cell, start, count }], fx: [{ k, x, y, z, s }], plots, info }
//       the far level of everything outside the walls in one Geo, its indices grouped by cell (200 m) so that
//       cells shown at the near level can be left out. plots: the ground of yards, gardens and precincts for
//       groundcover.paintPlots (fields stop at their edge).
//   buildCell({ plan, heightAt }, { cell }) -> { pack, info }
//       the same items of one cell at walking distance: tombs with their mouldings, doors and epitaphs, trees by
//       the vegetation builders; what has no nearer form yet is repeated as it is far off, so nothing disappears.
import { Geo } from '../core/geo.js';
import { suburbPlan, suburbGuards, cellOf, SUB_CELL } from './suburb_plan.js';
import { furnish } from './suburb_furniture.js';
import { tileKey } from './plan.js';
import { distToSeg } from '../core/util.js';
import { tombFar } from './suburb_tombs.js';
import { ruralFar, ruralNear } from './suburb_rural.js';
import { fixedFar } from './suburb_fixed.js';
import { circusFar, necropolisFar, necropolisNear } from './suburb_vatican.js';
import { worksFar } from './suburb_works.js';
import { plantTree } from './suburb_trees.js';
import { tombNear } from './suburb_tombs_near3.js';
import { setTreeDetail } from '../flora/trees.js';
import { FIXED } from './suburb_data.js';

// Emit one item of the layout, at its far level or (near) as seen from the road. Trees take the level of detail
// the caller has set (setTreeDetail).
export function emit(g, it, heightAt, fx, near) {
  if (it.k === 'tree') { plantTree(g, it.t, it.x, heightAt(it.x, it.z) - 0.15, it.z, it.h, it.s); return; }
  const y0 = heightAt(it.x, it.z);
  if (it.k === 'fixed') {
    const c = it.fx, s = it.fz, gy = (lx, lz) => heightAt(it.x + c * lx - s * lz, it.z + s * lx + c * lz) - y0;
    g.push().frame(it.x, y0, it.z, c, s);
    if (it.kind === 'circusNero') circusFar(g, it, gy);
    else if (it.kind === 'necropolis') { const w = FIXED.find((f) => f.kind === 'basilicaWorks'); (near ? necropolisNear : necropolisFar)(g, it, gy, (lx) => { const d = it.x + lx - w.x; return d > w.rect[0] - 3 && d < 50; }); }
    else if (it.kind === 'basilicaWorks') worksFar(g, it, gy);
    else fixedFar(g, it, gy);
    g.pop(); return;
  }
  // local +z = the way the building faces (it.fx, it.fz); local +x along its front
  const c = it.fz, s = -it.fx, W = (lx, lz) => [it.x + c * lx - s * lz, it.z + s * lx + c * lz], gy = (lx, lz) => { const p = W(lx, lz); return heightAt(p[0], p[1]) - y0; };
  g.push().frame(it.x, y0, it.z, c, s);
  if (it.k === 'tomb') { if (near) tombNear(g, it); else tombFar(g, it); } else if (near) ruralNear(g, it, gy); else ruralFar(g, it, gy);
  g.pop();
  if (fx && it.k === 'kiln') for (const kx of [-it.w / 2 + 5, -it.w / 2 + 13]) { const p = W(kx, -it.d / 2 + 5); fx.push({ k: 'smoke', x: p[0], y: y0 + 4.9, z: p[1], s: 1.6 }); }
  if (fx && it.k === 'inn') { const p = W(it.w / 2 - 3, -it.d / 2 + 2); fx.push({ k: 'smoke', x: p[0], y: y0 + 4.4, z: p[1], s: 0.6 }); }
}

// The piece of ground an item stands on, or null if it keeps the field's.
export function plotOf(it) {
  const P = (w, d, cover, sh = 0) => ({ x: it.x + it.fx * sh, z: it.z + it.fz * sh, fx: it.fx, fz: it.fz, w, d, cover });
  if (it.k === 'villa') return P(it.w + 14, it.d + 18, 'grass', 2);
  if (it.k === 'farm') return P(it.w + 10, it.d + 14, 'earth', 2);
  if (it.k === 'inn' || it.k === 'kiln') return P(it.w + 3, it.d + 4, 'earth');
  if (it.k !== 'fixed') return null;
  if (it.kind === 'circusNero') return P(88, 530, 'grass', 5);
  if (it.kind === 'basilicaWorks') return P(112, 172, 'earth', 3);
  if (it.kind === 'temple') return P(it.opts.w + 8, it.opts.l + 10, 'flag');
  if (it.kind === 'necropolis') return null;
  return P(it.rect[3] - it.rect[1] + 4, it.rect[2] - it.rect[0] + 4, 'earth');
}

export function build({ heightAt }) {
  const t0 = Date.now(), items = suburbPlan(), cells = new Map(), fx = [], count = {}, was = setTreeDetail(0);
  for (const it of items) { const c = cellOf(it.x, it.z); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(it); count[it.k] = (count[it.k] || 0) + 1; }
  const g = new Geo(1 << 17), ranges = [];
  for (const [cell, list] of cells) {
    const start = g.ni; for (const it of list) emit(g, it, heightAt, fx, false);
    if (g.ni > start) ranges.push({ cell, start, count: g.ni - start });
  }
  setTreeDetail(was);
  const plots = items.map(plotOf).filter(Boolean);
  return { pack: g.pack(), ranges, fx, plots, info: { ms: Date.now() - t0, vertices: g.nv, triangles: g.ni / 3, count } };
}

export function buildCell({ plan, heightAt }, { cell }) {
  const t0 = Date.now(), g = new Geo(1 << 14), was = setTreeDetail(1), items = suburbPlan(), { blocked, roadDist } = suburbGuards();
  for (const it of items) if (cellOf(it.x, it.z) === cell) emit(g, it, heightAt, null, true);
  // field furniture keeps off roads and tracks, yards and tombs
  const cx = ((cell >> 7) - 64 + 0.5) * SUB_CELL, cz = ((cell & 127) - 64 + 0.5) * SUB_CELL, obst = [];
  for (const it of items) { if (it.k === 'tree' || Math.abs(it.x - cx) > 150 || Math.abs(it.z - cz) > 150) continue;
    const P = plotOf(it) || (it.k === 'tomb' || it.k === 'shrine' ? { x: it.x, z: it.z, fx: it.fx, fz: it.fz, w: it.w + 1.6, d: it.d + 1.6 } : null); if (P) obst.push(P); }
  const free = (x, z) => {
    if (blocked(x, z) || roadDist(x, z, null) < 1.2) return false;
    for (const P of obst) { const dx = x - P.x, dz = z - P.z; if (Math.abs(dx * P.fz - dz * P.fx) < P.w / 2 && Math.abs(dx * P.fx + dz * P.fz) < P.d / 2) return false; }
    const t = plan && plan.tiles.get(tileKey(x, z)); if (t) for (const id of t.streets) { const st = plan.streets[id]; if (st.cls <= 3 && distToSeg(x, z, st.a[0], st.a[1], st.b[0], st.b[1]) < st.w + 1.5) return false; }
    return true;
  };
  const planted = furnish(g, cell, heightAt, free);
  setTreeDetail(was);
  return { pack: g.pack(), info: { ms: Date.now() - t0, vertices: g.nv, planted } };
}
