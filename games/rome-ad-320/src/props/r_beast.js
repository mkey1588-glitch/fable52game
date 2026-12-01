// Transport 4: gear for animals (pack saddle with panniers, ox yoke, bridle, saddle cloth - no stirrups).
import { M, C } from '../core/mats.js';
import { category, PROPS } from './reg.js';
import { pk, surf, TAU } from './lib.js';
import { turn } from './turn.js';
import { pipe } from './solid.js';
import { ribbon } from './flat.js';

const def = category('transport');
const strap = (g, pts, w, L, side = [0, 0, 1], hex = 0x5a3c28) => { g.set(M.HIDE, hex).ao(1); ribbon(g, pts, w, { side, sub: pk(L, 1, 2, 3) }); };
// arch over an animal's back: half width a at the bottom, rising h, at z; returns points from -x to +x
const arch = (a, y0, h, z, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI; return [-Math.cos(t) * a, y0 + Math.sin(t) * h, z]; });

// Pack saddle (clitellae): a padded wooden frame with a pannier hung either side. at.back is the point that sits
// on the animal's spine. fill: what the panniers hold
def('packsaddle', { grip: [[0, 0.93, 0.3, 1, 0, 0], [0, 0.93, -0.3, 1, 0, 0]], carry: 'two', mass: 60, at: { back: [0, 0.78, 0] } }, (g, o, L) => {
  for (const s of [-1, 1]) {
    g.push().translate(s * 0.5, 0, 0).rotY(Math.PI / 2);
    if (L === 0) { g.set(M.WICKER, 0x8a6a40).ao(1); turn(g, [[0.2, 0], [0.26, 0.56]], { segs: 6, sx: 1, sz: 0.68 }); } else PROPS.pannier(g, { ...o, lod: L, lite: L === 1 });
    g.pop();
  }
  g.set(M.CLOTH, 0x8a7a62).ao(1);
  surf(g, pk(L, 2, 6, 10), pk(L, 1, 2, 4), (u, v) => { const t = u * Math.PI; return [-Math.cos(t) * 0.3, 0.6 + Math.sin(t) * 0.2, -0.42 + v * 0.84]; });   // pad
  g.set(M.WOOD, 0x6b5238);
  for (const z of [-0.3, 0.3]) { const p = arch(0.27, 0.66, 0.26, z, pk(L, 2, 4, 8)); if (L < 2) ribbon(g, p, 0.05, { side: [0, 0, 1] }); else pipe(g, p, 0.022, { segs: 6, wood: true }); }
  if (L === 2) { for (const s of [-1, 1]) pipe(g, [[s * 0.2, 0.84, -0.36], [s * 0.2, 0.84, 0.36]], 0.018, { segs: pk(L, 3, 4, 6), wood: true }); g.set(M.ROPE, 0x9a8460); for (const s of [-1, 1]) for (const z of [-0.19, 0.19]) pipe(g, [[s * 0.2, 0.85, z], [s * 0.34, 0.74, z], [s * 0.42, 0.57, z]], 0.008, { segs: 3, cap: 0 }); }
});

// Yoke for a pair of oxen: a beam hollowed for the two necks, with a bow under each and a ring for the cart pole.
def('ox_yoke', { grip: [[-0.72, 0.5, 0, 0, 0, 1], [0.72, 0.5, 0, 0, 0, 1]], carry: 'two', mass: 16, at: { pole: [0, 0.4, 0], necks: [[-0.42, 0.3, 0], [0.42, 0.3, 0]] } }, (g, o, L) => {
  g.set(M.WOOD, 0x7a5c3c).ao(1);
  const p = [[-0.8, 0.44, 0], [-0.62, 0.47, 0], [-0.42, 0.54, 0], [-0.2, 0.47, 0], [0, 0.46, 0], [0.2, 0.47, 0], [0.42, 0.54, 0], [0.62, 0.47, 0], [0.8, 0.44, 0]];
  if (L === 0) ribbon(g, [p[0], p[2], p[4], p[6], p[8]], 0.1, { side: [0, 0, 1] }); else pipe(g, p, [0.035, 0.045, 0.05, 0.05, 0.055, 0.05, 0.05, 0.045, 0.035], { segs: pk(L, 4, 5, 8), sub: pk(L, 1, 1, 3), wood: true, ell: [1, 0.8] });
  for (const s of [-1, 1]) { const b = Array.from({ length: pk(L, 2, 4, 8) + 1 }, (_, i, a) => { const t = i / pk(L, 2, 4, 8) * Math.PI; return [s * 0.42 - Math.cos(t) * 0.15, 0.5 - Math.sin(t) * 0.484, 0]; }); if (L === 0) ribbon(g, b, 0.04, { side: [0, 0, 1] }); else pipe(g, b, 0.016, { segs: pk(L, 3, 4, 6), wood: true }); }
  if (L > 0) { g.set(M.IRON, C.iron).ao(0.6); const r = Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * TAU) * 0.05, 0.38 + Math.sin(i / 8 * TAU) * 0.05, 0]); pipe(g, r, 0.009, { segs: pk(L, 3, 3, 5), cap: 0 }); }
});

// Bridle hanging from its peg: headstall, noseband, a jointed bronze bit, reins.
def('bridle', { grip: [[0, 0.95, 0, 1, 0, 0]], mass: 1.1, at: { hang: [0, 0.97, 0] } }, (g, o, L) => {
  const n = pk(L, 4, 8, 14), loop = (cy, a, b, z) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * TAU; return [Math.sin(t) * a, cy + Math.cos(t) * b, z + 0.02 * Math.sin(t * 2)]; });
  strap(g, loop(0.75, 0.1, 0.22, 0), 0.02, L); if (L > 0) { strap(g, loop(0.6, 0.085, 0.07, 0.01), 0.018, L, [0, 1, 0]); strap(g, [[-0.095, 0.82, 0], [0, 0.84, 0.03], [0.095, 0.82, 0]], 0.018, L, [0, 1, 0]); }
  strap(g, [[-0.1, 0.56, 0], [-0.12, 0.3, 0.02], [-0.05, 0.02, 0.03], [0.05, 0.02, 0.03], [0.12, 0.3, 0.02], [0.1, 0.56, 0]], 0.014, L, [0, 0, 1], 0x4a3020);
  g.set(M.BRONZE, C.bronze).ao(0.8);
  if (L > 0) { pipe(g, [[-0.1, 0.56, 0], [0, 0.55, 0.012], [0.1, 0.56, 0]], 0.006, { segs: pk(L, 3, 4, 6) }); for (const s of [-1, 1]) { const r = Array.from({ length: 9 }, (_, i) => [s * 0.11, 0.56 + Math.cos(i / 8 * TAU) * 0.03, Math.sin(i / 8 * TAU) * 0.03]); pipe(g, r, 0.004, { segs: 3, cap: 0 }); } }
});

// Saddle cloth with girth and breast strap, shaped as it lies on a horse's back (at.back sits on the spine).
// variant: 'horned' adds the four-horned leather saddle; tint: the cloth. There are no stirrups.
def('saddle_cloth', { grip: [[0, 0.33, 0.3, 1, 0, 0]], carry: 'two', mass: 6, at: { back: [0, 0.3, 0], seat: [0, 0.36, 0] } }, (g, o, L) => {
  const hex = o.tint ?? 0x8a2f2a, Y = (x) => 0.31 * (1 - (x / 0.4) ** 2 * 0.95), nu = pk(L, 2, 6, 12);
  g.set(M.STRIPED, hex).ao(1); surf(g, nu, pk(L, 1, 2, 4), (u, v) => { const x = -0.38 + u * 0.76; return [x, Y(x) + 0.004, -0.36 + v * 0.72]; });
  if (L > 0) { g.set(M.CLOTH, 0xc9a040); for (const s of [-1, 1]) ribbon(g, [[s * 0.385, 0.019, -0.36], [s * 0.385, 0.019, 0.36]], 0.04, { side: [s * 0.3, 1, 0] }); }
  strap(g, Array.from({ length: nu + 1 }, (_, i) => { const x = -0.4 + i / nu * 0.8; return [x, Y(x) + 0.008, 0.1]; }), 0.05, L, [0, 0, 1]);
  if (o.variant === 'horned' && L > 0) {
    g.set(M.HIDE, 0x6a452c).ao(1); surf(g, pk(L, 2, 5, 9), pk(L, 1, 3, 6), (u, v) => { const x = -0.22 + u * 0.44, z = -0.22 + v * 0.44; return [x, Y(x) + 0.02 + 0.03 * (2 * v - 1) ** 2, z]; });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) pipe(g, [[sx * 0.15, Y(0.15) + 0.03, sz * 0.2], [sx * 0.17, Y(0.15) + 0.12, sz * 0.24], [sx * 0.15, Y(0.15) + 0.17, sz * (sz > 0 ? 0.25 : 0.22)]], [0.03, 0.024, 0.018], { segs: pk(L, 4, 5, 8), sub: pk(L, 1, 1, 3), cap: 2 });
  }
});
