// Containers 4: bundles and soft goods (firewood, bale, bolt of cloth, folded cloth, fleece, net bag).
import { M } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { category } from './reg.js';
import { pk, shade, aim, TAU } from './lib.js';
import { turn } from './turn.js';
import { pipe, ball, torus } from './solid.js';
import { ngon, ribbon } from './flat.js';
import { fillOf } from './fill.js';

const def = category('containers');
// a rope round a rounded box section (half sizes a x b) in the plane x = x0
const girth = (g, x0, y0, a, b, L, r = 0.008) => { const n = pk(L, 4, 8, 16), p = []; for (let i = 0; i <= n; i++) { const t = i / n * TAU, c = Math.cos(t), s = Math.sin(t), k = 1 / Math.pow(c ** 4 + s ** 4, 0.25); p.push([x0, y0 + s * k * b, c * k * a]); } pipe(g, p, r, { segs: pk(L, 3, 4, 5), cap: 0 }); };
// superellipsoid warp: a ball becomes a pillow
export const pillow = (e) => (p) => { const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), e); return [f(p[0]), f(p[1]), f(p[2])]; };

// Faggot of firewood bound with two cords, as sold at the door and carried on the back. variant: 'small'
def('firewood', { grip: [[-0.2, 0.26, 0, 0, 0, 1], [0.2, 0.26, 0, 0, 0, 1]], carry: 'back', mass: 16 }, (g, o, L) => {
  const rnd = new RNG(31 + (o.seed | 0)), k = o.variant === 'small' ? 0.6 : 1, n = pk(L, 1, 6, 11), R = 0.13 * k;
  if (L === 0) { g.set(M.BARK, 0x6b5744).ao(1); aim(g, [-0.42 * k, R, 0], [1, 0, 0]); turn(g, [[0, 0], [R, 0, 1], [R, 0.84 * k, 1], [0, 0.84 * k]], { segs: 6 }); g.pop(); return; }
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = i === 0 ? 0 : R * (0.45 + 0.4 * ((i * 7) % 5) / 5), r = R * (0.36 - 0.012 * i) * (0.85 + rnd.f() * 0.3), y = R + Math.sin(a) * d * 0.9, z = Math.cos(a) * d, x0 = -0.4 * k - rnd.f() * 0.06, x1 = 0.4 * k + rnd.f() * 0.06;
    g.set(M.BARK, shade(0x6b5744, 0.8 + rnd.f() * 0.4)).ao(0.9); pipe(g, [[x0, Math.max(r, y), z], [0, Math.max(r, y + (rnd.f() - 0.5) * 0.02), z], [x1, Math.max(r, y), z]], r, { segs: pk(L, 4, 5, 7), cap: 0 });
    g.set(M.WOOD, 0xc9a878).ao(1); for (const [x, dx] of [[x0, -1], [x1, 1]]) { aim(g, [x, Math.max(r, y), z], [dx, 0, 0]); ngon(g, r, pk(L, 4, 5, 7)); g.pop(); }
  }
  g.set(M.ROPE, 0x9a8460); for (const x of [-0.22 * k, 0.22 * k]) girth(g, x, R, R * 1.04, R - 0.006, L, 0.006);
});

// Bale: cloth or wool sewn into coarse wrapping and roped for the road.
def('bale', { grip: [[0.3, 0.3, 0.2, 0, 0, 1], [-0.3, 0.3, 0.2, 0, 0, 1]], carry: 'shoulder', mass: 45, at: { top: 0.44 } }, (g, o, L) => {
  const hex = o.tint ?? 0xb09a74; g.set(M.CLOTH, hex).ao(1);
  ball(g, [0, 0.22, 0], 0.38, 0.22, 0.24, { segs: pk(L, 6, 10, 18), rings: pk(L, 3, 6, 10), warp: pillow(0.5) });
  if (L > 0) { g.set(M.ROPE, 0x8a7450); for (const x of [-0.17, 0.17]) girth(g, x, 0.22, 0.238, 0.212, L); const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * TAU, c = Math.cos(t), s = Math.sin(t), q = 1 / Math.pow(c ** 4 + s ** 4, 0.25); p.push([c * q * 0.378, 0.22 + s * q * 0.212, 0]); } pipe(g, p, 0.008, { segs: pk(L, 3, 4, 5), cap: 0 }); }
});

// Bolt of woollen cloth, rolled. tint: the dye; variant: 'striped'
def('cloth_bolt', { grip: [[-0.25, 0.07, 0, 0, 0, 1], [0.25, 0.07, 0, 0, 0, 1]], carry: 'shoulder', mass: 9 }, (g, o, L) => {
  const hex = o.tint ?? 0x8a3b2c, r = 0.07; g.set(o.variant === 'striped' ? M.STRIPED : M.CLOTH, hex).ao(1);
  aim(g, [-0.42, r, 0], [1, 0, 0]);
  turn(g, [[0, 0.004], [r * 0.25, 0, 1], [r, 0.004, 1], [r, 0.836, 1], [r * 0.25, 0.84, 1], [0, 0.836]], { segs: pk(L, 6, 10, 18), col: (y, rr) => (rr < r * 0.9 ? shade(hex, 0.7) : hex), us: 1, vs: 1 });
  g.pop();
  if (L > 0) ribbon(g, [[0, r * 2, 0], [0, r * 1.7, r * 0.75], [0, r * 0.7, r * 1.15], [0, 0.002, r * 1.6], [0, 0.002, r * 2.6]], 0.836, { side: [1, 0, 0], sub: pk(L, 1, 1, 3) });
});

// Folded cloths piled up: a fuller's finished work, a cloth seller's stock, blankets on a shelf.
def('cloth_folded', { grip: [[0.2, 0.08, 0, 0, 0, 1], [-0.2, 0.08, 0, 0, 0, 1]], carry: 'two', mass: 6, at: { top: 0.2 } }, (g, o, L) => {
  const cols = [0xd8ccb2, 0x8a3b2c, 0x45607a, o.tint ?? 0xb98a3a], n = pk(L, 1, 3, 4);
  for (let i = 0; i < n; i++) {
    const h = L === 0 ? 0.2 : 0.2 / n, y = i * h; g.set(i === 2 ? M.STRIPED : M.CLOTH, cols[L === 0 ? 3 : (i + 4 - n) % 4]).ao(1);
    g.push().translate((i % 2) * 0.012, y, 0).rotY((i - 1) * 0.05);
    ball(g, [0, h / 2, 0], 0.2, h / 2, 0.15, { segs: pk(L, 6, 8, 14), rings: pk(L, 3, 4, 6), warp: pillow(0.35) });
    g.pop();
  }
});

// Raw fleece, rolled as it came off the sheep. tint: the colour of the wool
def('fleece', { grip: [[0.2, 0.15, 0, 0, 0, 1], [-0.2, 0.15, 0, 0, 0, 1]], carry: 'two', mass: 3 }, (g, o, L) => {
  const hex = o.tint ?? 0xe2d9c4, s = (o.seed | 0) + 1; g.set(M.FLEECE, hex).ao(1);
  ball(g, [0, 0.15, 0], 0.27, 0.15, 0.22, { segs: pk(L, 6, 12, 20), rings: pk(L, 3, 7, 12), warp: (p) => { const k = 1 + 0.09 * Math.sin(p[0] * 9 + s) * Math.sin(p[2] * 8 + s * 2) + 0.06 * Math.sin(p[1] * 11 + p[0] * 5); return [p[0] * k, p[1] < 0 ? Math.max(-1, p[1] * 1.3) : p[1] * k, p[2] * k]; }, col: (u, v) => shade(hex, 0.82 + 0.18 * v) });
});

// String net bag of onions (or other produce) hung from a nail. fill: onions, garlic, gourds, nuts ...
def('net_bag', { grip: [[0, 0.42, 0, 1, 0, 0]], mass: 4, at: { hang: [0, 0.44, 0] } }, (g, o, L) => {
  const f = fillOf(o.fill && o.fill !== true ? o.fill : 'onions'), s = (o.seed | 0) + 2; g.set(f[0], f[1]).ao(0.95);
  ball(g, [0, 0.15, 0], 0.13, 0.15, 0.13, { segs: pk(L, 6, 10, 16), rings: pk(L, 3, 6, 10), warp: (p) => { const k = 1 + (L ? 0.1 : 0) * Math.sin(p[0] * 7 + s) * Math.sin(p[2] * 7 + s) * Math.sin(p[1] * 6); return [p[0] * k * (1 - 0.25 * Math.max(0, p[1])), p[1], p[2] * k * (1 - 0.25 * Math.max(0, p[1]))]; } });
  g.set(M.ROPE, 0x9a8460); pipe(g, [[0, 0.29, 0], [0, 0.44, 0]], 0.006, { segs: pk(L, 3, 3, 5), cap: 0 });
  if (L === 2) { for (const y of [0.07, 0.15, 0.23]) { g.push().translate(0, y, 0); torus(g, 0.134 * Math.sqrt(1 - ((y - 0.15) / 0.15) ** 2) * (y > 0.15 ? 0.88 : 1), 0.0025, { segs: 14, tsegs: 3 }); g.pop(); } }
});
