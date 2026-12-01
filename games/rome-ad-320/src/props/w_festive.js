// Worship 2: ceremony (garland, wreath, military standard, fasces, curule chair).
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { category } from './reg.js';
import { pk, shade, surf, TAU } from './lib.js';
import { pot } from './turn.js';
import { pipe, ball } from './solid.js';
import { blade, ribbon } from './flat.js';
import { haft, ASH_WOOD } from './t_smith.js';

const def = category('worship');
// one leaf as a card of the LEAF material: stem at a, tip at b, width w, facing n (roughly)
export function leaf(g, a, b, w, n) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; let s = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]]; const l = Math.hypot(s[0], s[1], s[2]) || 1; s = s.map((v) => v / l * w / 2);
  const N = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], i = g.nv;
  g.v(a[0] - s[0], a[1] - s[1], a[2] - s[2], N[0], N[1], N[2], 0, 0); g.v(a[0] + s[0], a[1] + s[1], a[2] + s[2], N[0], N[1], N[2], 1, 0);
  g.v(b[0] + s[0], b[1] + s[1], b[2] + s[2], N[0], N[1], N[2], 1, 1); g.v(b[0] - s[0], b[1] - s[1], b[2] - s[2], N[0], N[1], N[2], 0, 1);
  g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3);
}
// leaves set round a path: n leaves, each len long, sprouting forwards and outwards
function foliage(g, path, n, len, w, hex, rnd, upOnly) {
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n * (path.length - 1), k = Math.min(path.length - 2, Math.floor(t)), f = t - k, a = path[k], b = path[k + 1], p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dl = Math.hypot(d[0], d[1], d[2]) || 1, ang = i * 2.4, up = [0, 1, 0], sd = [d[2] / dl, 0, -d[0] / dl];
    const o = [sd[0] * Math.cos(ang), upOnly ? Math.abs(Math.sin(ang)) * 0.6 : Math.sin(ang), sd[2] * Math.cos(ang)], tip = [p[0] + (d[0] / dl * 0.7 + o[0] * 0.75) * len, p[1] + (d[1] / dl * 0.7 + o[1] * 0.75) * len, p[2] + (d[2] / dl * 0.7 + o[2] * 0.75) * len];
    g.set(M.LEAF, shade(hex, 0.8 + rnd.f() * 0.4)); leaf(g, p, tip, w, [o[1] * d[2] / dl - o[2] * d[1] / dl + 0.01, o[2] * d[0] / dl - o[0] * d[2] / dl, o[0] * d[1] / dl - o[1] * d[0] / dl]);
  }
}

// Garland of leaves and flowers hung in a swag between two points 1.6 m apart (at.hang), ribbons at the ends.
def('garland', { grip: [[-0.8, 0.45, 0, 1, 0, 0], [0.8, 0.45, 0, 1, 0, 0]], carry: 'two', mass: 1.5, at: { hang: [[-0.8, 0.455, 0], [0.8, 0.455, 0]] } }, (g, o, L) => {
  const hex = o.tint ?? 0x3f5a2c, rnd = new RNG(7 + (o.seed | 0)), n = pk(L, 4, 8, 16), path = Array.from({ length: n + 1 }, (_, i) => { const x = -0.8 + i * 1.6 / n; return [x, 0.085 + 0.35 * (x / 0.8) ** 2, 0]; });
  g.set(M.FOLIAGE, hex).ao(0.9).flex(0.15); pipe(g, path, 0.05, { segs: pk(L, 4, 5, 8), cap: 3, rf: (t) => 0.55 + 0.75 * Math.sin(t * Math.PI) });
  if (L > 0) { foliage(g, path, pk(L, 0, 14, 60), 0.12, 0.06, 0x5f8038, rnd); g.set(M.PRODUCE, 0xd9a03a); for (let i = 1; i < pk(L, 0, 4, 9); i++) { const p = path[Math.round(i * n / pk(L, 0, 4, 9))]; ball(g, [p[0], p[1], 0.055], 0.022, 0.022, 0.022, { segs: 5, rings: 3 }); } }
  g.set(M.CLOTH, 0x8a2a30).flex(0.5); for (const s of [-1, 1]) ribbon(g, [[s * 0.8, 0.455, 0], [s * 0.82, 0.28, 0.01], [s * 0.78, 0.12, 0]], 0.03, { side: [0, 0, 1], sub: pk(L, 1, 1, 3) });
  g.flex(0);
});

// Wreath for the head. variant: 'laurel' (default), 'oak', 'gold', 'flowers'
def('wreath', { grip: [[0.1, 0.02, 0, 0, 0, 1]], carry: 'head', mass: 0.15, at: { head: [0, 0.02, 0] } }, (g, o, L) => {
  const gold = o.variant === 'gold', hex = o.tint ?? (gold ? C.gold : o.variant === 'oak' ? 0x5a7038 : 0x52703a), rnd = new RNG(3 + (o.seed | 0)), R = 0.098;
  const n = pk(L, 6, 10, 20), path = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI / 2 + 0.25 + i / n * (TAU - 0.5); return [Math.cos(a) * R, 0.015, -Math.sin(a) * R * 1.12]; });
  if (gold) g.set(M.GOLD, C.gold).ao(0.85); else g.set(M.BARK, 0x5a4a30).ao(1);
  pipe(g, path, L ? 0.005 : 0.016, { segs: pk(L, 3, 3, 5), cap: 0 });
  if (L > 0) { if (gold) { for (let i = 0; i < pk(L, 0, 12, 28); i++) { const k = Math.floor(i / pk(L, 0, 12, 28) * n), a = path[k], b = path[k + 1]; g.push().translate(a[0], a[1], a[2]).rotY(Math.atan2(-(b[2] - a[2]), b[0] - a[0]) + (i % 2 ? 0.5 : -0.5)).rotZ(0.35); blade(g, [[0, 0, 0.002], [0, 0.025, 0.012], [0, 0.06, 0.001]], 0, 'flat'); g.pop(); } }
    else { foliage(g, path, pk(L, 0, 14, 36), 0.06, 0.028, hex, rnd, true); if (o.variant === 'flowers') { g.set(M.PRODUCE, 0xc94a5a); for (let i = 0; i < n; i += 2) ball(g, [path[i][0], 0.03, path[i][2]], 0.014, 0.012, 0.014, { segs: 5, rings: 3 }); } } }
  g.set(M.CLOTH, 0xd8ccb2); for (const s of [-1, 1]) ribbon(g, [[s * 0.012, 0.018, -R * 1.12], [s * 0.03, 0.012, -R * 1.5], [s * 0.05, 0.004, -R * 1.9]], 0.014, { side: [1, 0, 0] });
});

// Military standard. variant: 'vexillum' (default: a square flag on a cross-bar), 'signum' (discs and a hand), 'draco'
def('standard', { grip: [[0, 0.9, 0, 0, 1, 0], [0, 1.3, 0, 0, 1, 0]], carry: 'hand', mass: 4 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [0, 0, 0], [0, 2.3, 0], 0.017, L, 0.35, 0.6, { side: [1, 0, 0] });
  const v = o.variant || 'vexillum';
  if (v === 'signum') { g.set(M.SILVER, C.silver).ao(0.8); for (let i = 0; i < 4; i++) { g.push().translate(0, 1.45 + i * 0.2, 0).rotX(Math.PI / 2); pot(g, [[0, -0.008], [0.07, -0.008, 1], [0.075, 0], [0.07, 0.008, 1], [0.03, 0.014], [0, 0.016]], L, { segs: [6, 10, 16], keep: 4 }); g.pop(); } g.set(M.BRONZE, C.bronze).ao(0.8); g.box(-0.035, 2.3, -0.008, 0.035, 2.42, 0.008, 'y-'); return; }
  if (v === 'draco') { g.set(M.BRONZE, C.bronze).ao(0.8); pipe(g, [[0, 2.3, 0.06], [0, 2.32, -0.02], [0, 2.3, -0.12]], [0.03, 0.06, 0.05], { segs: pk(L, 4, 6, 10) }); g.set(M.CLOTH, o.tint ?? 0x8a2a30); surf(g, pk(L, 4, 6, 10), pk(L, 2, 5, 10), (u, w) => { const a = -u * TAU, r = 0.05 * (1 - w * 0.5); return [Math.cos(a) * r, 2.3 + Math.sin(a) * r - w * w * 0.35, -0.12 - w * 1.1]; }, { wrap: true, flip: true, flex: (u, w) => Math.min(1, w * 1.2) }); return; }
  g.set(M.WOOD, ASH_WOOD); pipe(g, [[-0.28, 2.05, 0], [0.28, 2.05, 0]], 0.012, { segs: pk(L, 3, 4, 6), wood: true });
  g.set(M.CLOTH, o.tint ?? 0x9a2a26).ao(1); surf(g, pk(L, 1, 4, 8), pk(L, 1, 4, 8), (u, w) => [-0.26 + u * 0.52, 2.04 - w * 0.5, 0.012 + 0.02 * Math.sin(u * 7) * w], { col: (u, w) => (w > 0.9 ? 0xc9a040 : o.tint ?? 0x9a2a26), uv: (u, w) => [u * 0.52, w * 0.5], flex: (u, w) => w * 0.6 });
  g.set(M.IRON, C.iron).ao(0.8).push().translate(0, 2.3, 0); blade(g, [[0, 0, 0.012], [0, 0.05, 0.03], [0, 0.2, 0.001]], 0.008, L ? 'diamond' : 'flat'); g.pop();
});
