// Where a visitor's eye cannot be: inside the built mass of a house. Main thread; the plan's lots are the truth.
// Free space inside a lot polygon: the open court of a courtyard house or warehouse, and the walk under an
// arcaded street front. Monuments are not handled here (their interiors are places to visit).
import { courtInner } from '../fabric/far.js';
import { frontage } from '../fabric/common.js';

function inPoly(x, z, p) {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], zi = p[i][1], xj = p[j][0], zj = p[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
function segDist(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((x - a[0]) * dx + (z - a[1]) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
function edgeDist(x, z, p) { let d = Infinity; for (let i = 0; i < p.length; i++) d = Math.min(d, segDist(x, z, p[i], p[(i + 1) % p.length])); return d; }

const BUILT = { insula: 1, domus: 1, horreum: 1 };
const ROOF = 2.4;                                    // roofs rise about this far above the eaves

export class Solid {
  constructor(plan) { this.plan = plan; this.info = new Map(); }
  _info(lot) {
    let r = this.info.get(lot.id); if (r) return r;
    const n = lot.poly.length; let rad = 0; for (const p of lot.poly) rad = Math.max(rad, Math.hypot(p[0] - lot.cx, p[1] - lot.cz));
    r = { rad, inner: null, arc: null };
    if (lot.kind !== 'insula') { try { r.inner = courtInner(lot).inner; } catch (e) { r.inner = null; } }
    else for (let k = 0; k < n; k++) {
      const a = lot.poly[k], b = lot.poly[(k + 1) % n], f = lot.edge[k] >= 0 ? frontage(lot, k, Math.hypot(b[0] - a[0], b[1] - a[1])) : null;
      if (f && f.arcade > 0) (r.arc || (r.arc = [])).push([a, b, f.arcade]);
    }
    this.info.set(lot.id, r); return r;
  }
  // The lot whose built mass contains the point (x, y, z), keeping `pad` metres away from its walls; null if free.
  at(x, y, z, pad = 0.25) {
    let hit = null;
    this.plan.lotsNear(x, z, 45, (l) => {
      if (hit || !BUILT[l.kind] || y > l.top + ROOF + pad) return;
      const dx = x - l.cx, dz = z - l.cz, I = this._info(l); if (dx * dx + dz * dz > (I.rad + pad) * (I.rad + pad)) return;
      const inside = inPoly(x, z, l.poly); if (!inside && edgeDist(x, z, l.poly) > pad) return;
      if (y > l.top + pad && inside && edgeDist(x, z, l.poly) < (y - l.top) * 1.6) return;       // over the eaves, beside the rising roof
      if (I.inner && inPoly(x, z, I.inner) && edgeDist(x, z, I.inner) > pad) return;              // in the open court
      if (I.arc && inside && y < l.base + l.groundH - 0.35) for (const [a, b, depth] of I.arc) if (segDist(x, z, a, b) < depth - pad) return;      // under the arcade
      hit = l;
    });
    return hit;
  }
}
