// Props library, helpers part 2: turned work (pots, bowls, legs, knobs) and vessels with an inside.
import { TAU, pk, refine, thin, shade, curHex } from './lib.js';

// WOOD draws planks 0.19 m wide across uv.y. woodV(w) gives a v origin that keeps a member of cross width w inside
// one plank (no joint lines on thin members) and gives each piece its own plank, so neighbours differ in tone.
let grainN = 0;
export const resetGrain = (seed = 0) => { grainN = seed % 97; };
export const nextBoard = () => { grainN = (grainN + 7) % 97; return grainN * 0.19; };          // a fresh plank for the next piece
export const boardV = (cell, w) => cell + (w < 0.17 ? (0.19 - w) / 2 : 0.004);
export const woodV = (w) => boardV(nextBoard(), w);
export const woodU = () => (grainN * 0.37) % 3;

// Surface of revolution about the y axis, smooth along the profile, hard where the profile turns sharply or a
// point is marked [r, y, 1]. Outside profiles run bottom to top; continue over the rim and down for the inside.
// A point on the axis closes the surface with a single vertex.
// o: { segs, a0, a1, sx, sz (elliptical), crease (cosine below which a corner is hard, 0.6), wood (grain along the
//      axis; staves: n makes it n staves round), us, vs, v0, col: (y, r, t) => hex, ao: (y, r, t) => 0..1 }   t = 0..1 along the profile
export function turn(g, prof, o = {}) {
  const segs = o.segs || 12, a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1, n = prof.length, sx = o.sx || 1, sz = o.sz || 1;
  if (n < 2) return g;
  const sn = []; let total = 0, rmax = 0.005;
  for (let k = 0; k < n - 1; k++) { const dr = prof[k + 1][0] - prof[k][0], dy = prof[k + 1][1] - prof[k][1], l = Math.hypot(dr, dy) || 1e-9; sn.push([dy / l, -dr / l, l]); total += l; }
  for (const p of prof) if (p[0] > rmax) rmax = p[0];
  const rings = [], cr = o.crease ?? 0.6; let acc = 0;
  const ring = (p, nr, ny, brk) => {
    const axis = p[0] < 1e-6; if (axis) { nr = 0; ny = ny >= 0 ? 1 : -1; }
    rings.push({ r: p[0], y: p[1], nr, ny, v: acc, brk, cnt: axis ? 1 : segs + 1 });
  };
  for (let k = 0; k < n; k++) {
    const p = prof[k], A = sn[k - 1], B = sn[k]; if (A) acc += A[2];
    if (!A || !B) { const s = A || B; ring(p, s[0], s[1], false); continue; }
    if (p[2] || A[0] * B[0] + A[1] * B[1] < cr) { ring(p, A[0], A[1], false); ring(p, B[0], B[1], true); }
    else { const x = A[0] + B[0], y = A[1] + B[1], l = Math.hypot(x, y) || 1; ring(p, x / l, y / l, false); }
  }
  const span = Math.min(0.15, TAU * rmax), wv = o.wood ? woodV(span) : 0, v0 = o.v0 || 0, us = o.us ?? 1, vs = o.vs ?? 1;
  for (const R of rings) {
    R.base = g.nv; const t = total > 0 ? R.v / total : 0;
    if (o.col) g.hex(o.col(R.y, R.r, t)); if (o.ao) g.ao(o.ao(R.y, R.r, t));
    for (let s = 0; s < R.cnt; s++) {
      const f = R.cnt === 1 ? 0.5 : s / segs, a = a0 + (a1 - a0) * f, c = Math.cos(a), si = Math.sin(a);
      g.v(c * R.r * sx, R.y, si * R.r * sz, c * R.nr / sx, R.ny, si * R.nr / sz, o.wood ? v0 + R.v : a * rmax * us, o.wood ? (o.staves ? f * o.staves * 0.19 : wv + f * span) : v0 + R.v * vs);
    }
  }
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k], B = rings[k + 1]; if (B.brk) continue;
    for (let s = 0; s < segs; s++) {
      const a = A.base + (A.cnt === 1 ? 0 : s), b = B.base + (B.cnt === 1 ? 0 : s), c = A.base + (A.cnt === 1 ? 0 : s + 1), d = B.base + (B.cnt === 1 ? 0 : s + 1);
      if (A.cnt > 1) g.tri(a, b, c); if (B.cnt > 1) g.tri(b, d, c);
    }
  }
  return g;
}

// A turned shape at level of detail L: the profile is smoothed at 2 and thinned at 0.
// o as turn, plus: segs: [s0, s1, s2] (6, 10, 20), keep: points kept at 0 (5), sub: smoothing at 2 (2)
export function pot(g, prof, L, o = {}) {
  const p = L >= 2 ? refine(prof, o.sub ?? 2) : L === 1 ? prof : thin(prof, o.keep ?? 5);
  return turn(g, p, { ...o, segs: Array.isArray(o.segs) ? o.segs[L] : pk(L, 6, 10, 20) });
}

// Inner radius of a vessel wall at height y, from its outer profile (bottom to rim).
export function innerR(outer, wall, y) {
  for (let k = outer.length - 1; k > 0; k--) {
    const a = outer[k - 1], b = outer[k];
    if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) return Math.max(0.002, a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) - wall);
  }
  return Math.max(0.002, outer[outer.length - 1][0] - wall);
}

// A vessel with a wall: `outer` is the outside profile from the bottom to the rim. At L >= 1 the inside is drawn
// too (darker, sheltered), down to the floor or - for narrow necks - `depth` below the rim where it ends in shadow.
// o as pot, plus: wall (0.006), depth, i0 (first profile point that has an inside, default 1), inAo (0.5), inTint
// Returns { rim: [r, y], floor: y } for whoever fills it.
export function vessel(g, outer, L, o = {}) {
  const n = outer.length, top = outer[n - 1], wall = o.wall ?? 0.006, hex = curHex(g), ri = Math.max(0.002, top[0] - wall);
  if (L === 0) { pot(g, outer.concat([[ri, top[1], 1], [0, top[1] - Math.min(0.02, ri)]]), 0, { ...o, keep: o.keep ?? 6 }); return { rim: [ri, top[1]], floor: top[1] }; }
  pot(g, outer.concat([[ri, top[1]]]), L, o);
  const ins = [[ri, top[1]]], i0 = Math.min(o.i0 ?? 1, n - 2), stop = o.depth !== undefined ? top[1] - o.depth : -1e9; let floor = null;
  for (let k = n - 2; k >= i0 && floor === null; k--) {
    const a = outer[k - 1] || outer[k], b = outer[k + 1], p = outer[k], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1;
    const q = [Math.max(0.002, p[0] - wall * dy / l), Math.min(top[1], p[1] + wall * Math.max(0, dr) / l + (k === i0 ? wall * 0.5 : 0))];
    if (q[1] < stop) { const z = ins[ins.length - 1], f = (z[1] - stop) / Math.max(1e-6, z[1] - q[1]); floor = stop; ins.push([z[0] + (q[0] - z[0]) * f, stop, 1]); } else ins.push(q);
  }
  if (floor === null) floor = ins[ins.length - 1][1];
  ins.push([0, floor]);
  const keepAo = g.aoV / 127; g.hex(o.inTint ?? shade(hex, 0.8)).ao(o.inAo ?? 0.5);
  pot(g, ins, L, { ...o, col: undefined, ao: undefined, v0: 0.3 });
  g.hex(hex).ao(keepAo);
  return { rim: [ri, top[1]], floor };
}
