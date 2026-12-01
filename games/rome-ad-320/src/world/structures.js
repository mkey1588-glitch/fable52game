// Linear structures cut into site-sized pieces so they stream like any other monument:
// the Aurelian Wall with its gates, and the aqueduct arcades.
import { WALLS, AQUEDUCTS } from './data.js';

function chunk(pts, maxLen) {            // consecutive pieces sharing their end points
  const out = []; let s = 0;
  while (s < pts.length - 1) {
    let e = s + 1, acc = Math.hypot(pts[e][0] - pts[s][0], pts[e][1] - pts[s][1]);
    while (e < pts.length - 1 && acc < maxLen) { acc += Math.hypot(pts[e + 1][0] - pts[e][0], pts[e + 1][1] - pts[e][1]); e++; }
    out.push(pts.slice(s, e + 1)); s = e;
  }
  return out;
}
function siteFor(id, name, kind, pts, opts, cat) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return { id, name, x: cx, z: cz, a: 0, y: 0, pad: 0, kind, cat, minor: true, rect: [x0 - cx - 12, z0 - cz - 12, x1 - cx + 12, z1 - cz + 12],
    opts: { ...opts, pts: pts.map((p) => [p[0] - cx, p[1] - cz, p[2]]) }, label: [0, 0] };
}
export function structureSites() {
  const sites = [];
  WALLS.forEach((w, wi) => {
    // outward side: the east circuit runs with the city on its left, so outward is to the right (+1 in the builder's frame)
    const out = wi === 0 ? 1 : -1;
    // chunks overlap by one segment so every gate vertex has both neighbours in one chunk
    const pts = w.pts; let start = 0;
    while (start < pts.length - 1) {
      let end = start + 1, acc = 0;
      while (end < pts.length - 1 && acc < 1300) { acc += Math.hypot(pts[end + 1][0] - pts[end][0], pts[end + 1][1] - pts[end][1]); end++; }
      const piece = pts.slice(Math.max(0, start), Math.min(pts.length, end + 2));     // one extra point for the gate at `end`
      sites.push(siteFor(`wall${wi}_${start}`, 'Murus Aureliani', 'walls', piece, { out, lastIsLookahead: end + 1 < pts.length }, 'wall'));
      start = end;
    }
  });
  AQUEDUCTS.forEach(([name, level, ...pts], i) => {
    for (const [k, piece] of chunk(pts, 900).entries()) sites.push(siteFor(`aq${i}_${k}`, name, 'aqueduct', piece, { level, stone: /Marcia|Virgo/.test(name) ? 'tufa' : 'brick' }, 'aqueduct'));
  });
  return sites;
}
