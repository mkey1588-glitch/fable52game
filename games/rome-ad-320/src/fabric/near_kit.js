// Street-level housing: low-level emitters shared by the near_* builders. Pure.
// Facade frame: x along the wall, y up (world height), +z out of the building.

// Street-canyon shading of the facade being drawn: the foot of a wall in a narrow street sees little sky.
let CANYON = null;                                       // { base, k, H } or null
export function setCanyon(c) { CANYON = c; }
export const canyonAO = (y) => (CANYON ? 1 - CANYON.k * Math.exp(-Math.max(0, y - CANYON.base) / CANYON.H) : 1);
// Ambient factor a (0..1) for something on the facade at height y. Exposed things keep at least `min`
// (the shader treats ao < 0.45 as sheltered from rain).
export function shade(g, a, y, min = 0) { g.aoV = Math.max(0, Math.min(127, Math.max(min, a * canyonAO(y)) * 127 | 0)); return g; }

// Rectangle in the wall plane z, facing +z. uv = (x + uo, y - vo).
export function rect(g, x0, y0, x1, y1, z, uo = 0, vo = 0) {
  if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3) return;
  const i = g.nv, ao = g.aoV;
  g.aoV = Math.round(ao * canyonAO(y0)); g.v(x0, y0, z, 0, 0, 1, x0 + uo, y0 - vo); g.v(x1, y0, z, 0, 0, 1, x1 + uo, y0 - vo);
  g.aoV = Math.round(ao * canyonAO(y1)); g.v(x1, y1, z, 0, 0, 1, x1 + uo, y1 - vo); g.v(x0, y1, z, 0, 0, 1, x0 + uo, y1 - vo); g.aoV = ao;
  g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3);
}
// Wall of one cell around vertically stacked rectangular holes [hx0, hy0, hx1, hy1].
export function cellWall(g, x0, y0, x1, y1, holes, uo, vo) {
  let y = y0;
  for (const h of holes) {
    rect(g, x0, y, x1, h[1], 0, uo, vo); rect(g, x0, h[1], h[0], h[3], 0, uo, vo); rect(g, h[2], h[1], x1, h[3], 0, uo, vo); y = h[3];
  }
  rect(g, x0, y, x1, y1, 0, uo, vo);
}
const P8 = (g, pts, z, uo, vo) => {                       // eight wall-plane vertices: outer 0..3, inner 4..7
  const i = g.nv, ao = g.aoV;
  for (let k = 0; k < 16; k += 2) { g.aoV = Math.round(ao * canyonAO(pts[k + 1])); g.v(pts[k], pts[k + 1], z, 0, 0, 1, pts[k] + uo, pts[k + 1] - vo); }
  g.aoV = ao; return i;
};
// Wall cell with one hole inside it (8 vertices, no T-junctions).
export function ring(g, x0, y0, x1, y1, hx0, hy0, hx1, hy1, z = 0, uo = 0, vo = 0) {
  const i = P8(g, [x0, y0, x1, y0, x1, y1, x0, y1, hx0, hy0, hx1, hy0, hx1, hy1, hx0, hy1], z, uo, vo);
  g.tri(i, i + 1, i + 5); g.tri(i, i + 5, i + 4); g.tri(i + 1, i + 2, i + 6); g.tri(i + 1, i + 6, i + 5);
  g.tri(i + 2, i + 3, i + 7); g.tri(i + 2, i + 7, i + 6); g.tri(i + 3, i, i + 4); g.tri(i + 3, i + 4, i + 7);
}
// Wall cell around an opening that starts at its foot (door, shop): two piers and the band above.
export function portal(g, x0, y0, x1, y1, hx0, hx1, hy1, z = 0, uo = 0, vo = 0) {
  const i = P8(g, [x0, y0, x1, y0, x1, y1, x0, y1, hx0, y0, hx1, y0, hx1, hy1, hx0, hy1], z, uo, vo);
  g.tri(i, i + 4, i + 7); g.tri(i, i + 7, i + 3); g.tri(i + 7, i + 6, i + 2); g.tri(i + 7, i + 2, i + 3); g.tri(i + 5, i + 1, i + 2); g.tri(i + 5, i + 2, i + 6);
}
// The reveal faces of an opening, going back d into the wall from the plane z0; darker towards the back.
export function reveal(g, x0, y0, x1, y1, d, sill = true, uo = 0, vo = y0, z0 = 0) {
  const ao = g.aoV, c = canyonAO((y0 + y1) / 2), f = Math.round(ao * 0.86 * c), b = Math.round(ao * 0.58 * c), z1 = z0 - d;
  const Q = (ax, ay, bx, by, nx, ny, horiz) => {          // a -> b along the opening edge at the front; the back edge follows
    const i = g.nv, ua = horiz ? ax + uo : uo, ub = horiz ? bx + uo : uo, va = ay - vo, vb = by - vo;
    g.aoV = f; g.v(ax, ay, z0, nx, ny, 0, ua, va); g.v(bx, by, z0, nx, ny, 0, ub, vb);
    g.aoV = b; g.v(bx, by, z1, nx, ny, 0, horiz ? ub : ub + d, horiz ? vb + d : vb); g.v(ax, ay, z1, nx, ny, 0, horiz ? ua : ua + d, horiz ? va + d : va);
    g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3);
  };
  Q(x0, y1, x0, y0, 1, 0, false); Q(x1, y0, x1, y1, -1, 0, false); Q(x1, y1, x0, y1, 0, -1, true);
  if (sill) Q(x0, y0, x1, y0, 0, 1, true);
  g.aoV = ao;
}
// Panel behind an opening (M.ROOM / M.LITWIN): uv 0..1 across and up the opening.
export function plug(g, x0, y0, x1, y1, z) {
  const i = g.nv; g.v(x0, y0, z, 0, 0, 1, 0, 0); g.v(x1, y0, z, 0, 0, 1, 1, 0); g.v(x1, y1, z, 0, 0, 1, 1, 1); g.v(x0, y1, z, 0, 0, 1, 0, 1);
  g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3);
}
// Small timber or stone member as a box of eight shared vertices (soft edges): joists, rafter ends, posts, bars.
// faces: bit 1 z+ | 2 z- | 4 x+ | 8 x- | 16 y+ | 32 y-. The grain (uv.x) runs along the longest side.
export function sbox(g, x0, y0, z0, x1, y1, z1, faces = 63) {
  const i = g.nv, dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, ax = dx >= dy && dx >= dz ? 0 : dy >= dz ? 1 : 2;
  for (let k = 0; k < 8; k++) {
    const sx = k & 1, sy = (k >> 1) & 1, sz = (k >> 2) & 1, x = sx ? x1 : x0, y = sy ? y1 : y0, z = sz ? z1 : z0;
    g.v(x, y, z, (sx * 2 - 1) * (ax === 0 ? 0.2 : 1), (sy * 2 - 1) * (ax === 1 ? 0.2 : 1), (sz * 2 - 1) * (ax === 2 ? 0.2 : 1), ax === 0 ? x : ax === 1 ? y : z, ax === 0 ? y + z : ax === 1 ? x + z : x + y);
  }
  const Q = (a, b, c, d) => { g.tri(i + a, i + b, i + c); g.tri(i + a, i + c, i + d); };
  if (faces & 1) Q(4, 5, 7, 6); if (faces & 2) Q(1, 0, 2, 3); if (faces & 4) Q(5, 1, 3, 7);
  if (faces & 8) Q(0, 4, 6, 2); if (faces & 16) Q(6, 7, 3, 2); if (faces & 32) Q(0, 1, 5, 4);
}
// Convex polygon in the wall plane z, facing +z: pts = [x, y, x, y, ...] counter-clockwise. uv = (x + uo, y - vo).
export function poly(g, pts, z, uo = 0, vo = 0) {
  const i = g.nv, ao = g.aoV, n = pts.length >> 1;
  for (let k = 0; k < n; k++) { g.aoV = Math.round(ao * canyonAO(pts[k * 2 + 1])); g.v(pts[k * 2], pts[k * 2 + 1], z, 0, 0, 1, pts[k * 2] + uo, pts[k * 2 + 1] - vo); }
  g.aoV = ao; for (let k = 1; k < n - 1; k++) g.tri(i, i + k, i + k + 1);
}
// Arch of bricks set on edge, drawn in the wall plane: a band of depth t whose inner curve (intrados) spans
// x0..x1 at the springing height y and rises by `rise` (0 = flat arch with splayed ends). uv: x along the
// radius, y along the curve, so the courses of the BRICK material fan out like voussoirs.
export function archBand(g, x0, x1, y, rise, t, z, segs = 5) {
  const i = g.nv, ao = g.aoV, s = (x1 - x0) / 2, cx = (x0 + x1) / 2;
  if (rise < 0.02) {
    const e = t * 0.22, V = (x, yy, u, v) => { g.aoV = Math.round(ao * canyonAO(yy)); g.v(x, yy, z, 0, 0, 1, u, v); };
    V(x0, y, 0, 0); V(x1, y, 0, x1 - x0); V(x1 + e, y + t, t, x1 - x0); V(x0 - e, y + t, t, 0); g.aoV = ao;
    g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3); return;
  }
  const R = (s * s + rise * rise) / (2 * rise), cy = y + rise - R, a = Math.asin(Math.min(1, s / R));
  for (let k = 0; k <= segs; k++) {
    const th = -a + 2 * a * k / segs, sn = Math.sin(th), cs = Math.cos(th), v = (th + a) * (R + t / 2);
    g.aoV = Math.round(ao * canyonAO(cy + cs * R));
    g.v(cx + sn * R, cy + cs * R, z, 0, 0, 1, 0, v); g.v(cx + sn * (R + t), cy + cs * (R + t), z, 0, 0, 1, t, v);
  }
  g.aoV = ao;
  for (let k = 0; k < segs; k++) { const p = i + k * 2; g.tri(p, p + 2, p + 3); g.tri(p, p + 3, p + 1); }
}
// Flat slab standing z proud of the wall plane: its face, and the returns asked for (bit 4 x+ | 8 x- | 16 top | 32 bottom).
export function slab(g, x0, y0, x1, y1, z, sides = 0, uo = 0, vo = 0) {
  rect(g, x0, y0, x1, y1, z, uo, vo);
  const ao = g.aoV, Q = (p0, p1, p2, p3, y) => { g.aoV = Math.round(ao * 0.85 * canyonAO(y)); g.quad(p0, p1, p2, p3, uo, p0[1] - vo); };
  if (sides & 4) Q([x1, y0, z], [x1, y0, 0], [x1, y1, 0], [x1, y1, z], (y0 + y1) / 2);
  if (sides & 8) Q([x0, y0, 0], [x0, y0, z], [x0, y1, z], [x0, y1, 0], (y0 + y1) / 2);
  if (sides & 16) Q([x0, y1, z], [x1, y1, z], [x1, y1, 0], [x0, y1, 0], y1);
  if (sides & 32) Q([x0, y0, 0], [x1, y0, 0], [x1, y0, z], [x0, y0, z], y0);
  g.aoV = ao;
}
// Square timber of side t between two points (struts, braces, stringers, poles): four soft-edged sides, no ends.
export function bar(g, ax, ay, az, bx, by, bz, t) {
  let dx = bx - ax, dy = by - ay, dz = bz - az; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
  let ux, uy, uz; if (Math.abs(dz) < 0.9) { ux = dy; uy = -dx; uz = 0; } else { ux = 0; uy = dz; uz = -dy; }
  const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
  const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux, h = t / 2, i = g.nv;
  for (let e = 0; e < 2; e++) for (let c = 0; c < 4; c++) {
    const su = c === 0 || c === 3 ? -1 : 1, sv = c < 2 ? -1 : 1, px = e ? bx : ax, py = e ? by : ay, pz = e ? bz : az;
    g.v(px + (ux * su + vx * sv) * h, py + (uy * su + vy * sv) * h, pz + (uz * su + vz * sv) * h, ux * su + vx * sv, uy * su + vy * sv, uz * su + vz * sv, e * l, c * t);
  }
  for (let c = 0; c < 4; c++) { const a = i + c, b = i + (c + 1) % 4; g.tri(a, b + 4, a + 4); g.tri(a, b, b + 4); }
}
