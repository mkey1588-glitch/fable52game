// Members of a monument that are redrawn in full detail near the visitor. kit.js records each column it draws
// (where, how big, which order and materials, and which triangles it produced); when the visitor comes close the
// manager hides those triangles and this module draws the same column from the ornament library (kit4) in their
// place. Monument modules need do nothing. Pure; runs in the workers.
import { column4 } from './kit4_column.js';

// members: [{ i, k, m (3x4 row-major local matrix), a: [x, y, z, H, D], o }] near the focus; focus = [x, y, z] local.
// Draws into g; returns the indices i of the members it replaced (their near triangles must be hidden).
export function upgradeMembers(g, members, focus) {
  const list = [];
  for (const mb of members) {
    if (mb.k !== 'col') continue; const m = mb.m, a = mb.a;
    const x = m[0] * a[0] + m[1] * a[1] + m[2] * a[2] + m[3], y = m[4] * a[0] + m[5] * a[1] + m[6] * a[2] + m[7], z = m[8] * a[0] + m[9] * a[1] + m[10] * a[2] + m[11];
    const sc = Math.hypot(m[0], m[4], m[8]) || 1, H = a[3] * sc, dy = Math.max(0, Math.max(y - focus[1], focus[1] - (y + H)));       // distance to the column as a vertical segment
    list.push({ mb, d: Math.hypot(x - focus[0], z - focus[2], dy), H, D: a[4] * sc });
  }
  list.sort((p, q) => p.d - q.d);
  const done = []; let fine = 0, mid = 0;
  for (const it of list) {
    // level by distance, scaled a little by size (a colossal column deserves its detail from further off)
    const k = Math.max(1, it.D / 1.0), lod = it.d < 9 * k && fine < 10 ? 2 : it.d < 30 * k && mid < 70 ? 1 : -1; if (lod < 0) continue;
    if (lod === 2) fine++; else mid++;
    const mb = it.mb, a = mb.a, o = mb.o || {};
    g.push(); g.M = mb.m.slice(); g.translate(a[0], a[1], a[2]);
    try { column4(g, a[3], a[4], { order: o.order || 'cor', lod, shaft: o.shaft, trim: o.trim, flutes: o.flutes ? 24 : 0, plinth: o.plinth !== false }); done.push(mb.i); }
    catch (err) { /* leave the near column in place */ }
    g.pop();
  }
  g.ao(1); return done;
}
