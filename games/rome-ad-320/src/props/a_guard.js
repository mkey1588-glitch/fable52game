// Arms 2: guards and shields (arm guard, greave, large rectangular shield, small round shield, the soldier's oval shield).
// Shields stand on their lower edge, face towards +z; the grip is behind the boss.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, surf, aim, TAU } from './lib.js';
import { turn } from './turn.js';
import { pipe } from './solid.js';
import { ribbon } from './flat.js';

const def = category('arms');
// domed boss on the face of a shield at (y, z), radius r, on a plate
function boss(g, L, y, z, r, metal = M.IRON) {
  g.set(metal, metal === M.IRON ? C.iron : C.bronze).ao(0.75); aim(g, [0, y, z], [0, 0, 1]);
  turn(g, L ? [[r * 1.7, 0], [r * 1.05, 0.004], [r, 0.02], [r * 0.7, r * 0.6], [0, r * 0.82]] : [[r * 1.6, 0], [r, 0.02], [0, r * 0.8]], { segs: pk(L, 5, 10, 16), ao: (yy) => 0.55 + yy * 6 });
  g.pop();
}
// horizontal grip bar behind the boss
const gripBar = (g, L, y, z, w) => { if (L === 0) return; g.set(M.WOOD, 0x6f5536).ao(1); pipe(g, [[-w, y, z], [w, y, z]], 0.015, { segs: pk(L, 3, 4, 6), wood: true, cap: 0 }); };

// Arm guard (manica) of padded and quilted linen bound with leather thongs, as worn on the sword arm. variant: 'metal'
def('manica', { grip: [[0, 0.06, 0, 1, 0, 0]], carry: 'hand', mass: 1.6 }, (g, o, L) => {
  const metal = o.variant === 'metal', n = pk(L, 3, 8, 16), rows = metal ? 12 : 9;
  if (metal) g.set(M.BRONZE, C.bronze).ao(0.6); else g.set(M.CLOTH, o.tint ?? 0xd9cdb0).ao(1);
  surf(g, pk(L, 5, 8, 14), n * (L === 2 ? 2 : 1), (u, v) => {
    const a = -u * TAU, x = -0.3 + v * 0.6, r = 0.062 - v * 0.022 + (L ? 0.004 * Math.abs(Math.sin(v * rows * Math.PI)) : 0);
    return [x, 0.062 + Math.sin(a) * r - v * 0.016, Math.cos(a) * r * 0.9];
  }, { wrap: true, flip: true, col: metal ? undefined : (u, v) => shade(o.tint ?? 0xd9cdb0, 0.85 + 0.15 * Math.abs(Math.sin(v * rows * Math.PI))) });
  if (L > 0 && !metal) { g.set(M.HIDE, 0x5a3c28); for (const x of [-0.2, 0, 0.2]) { aim(g, [x, 0.062 - (x + 0.3) / 0.6 * 0.016, 0], [1, 0, 0]); turn(g, [[0.064 - (x + 0.3) / 0.6 * 0.022, -0.008], [0.064 - (x + 0.3) / 0.6 * 0.022, 0.008]], { segs: pk(L, 5, 8, 14), sz: 0.9 }); g.pop(); } }
});

// Greave (ocrea) of bronze, strapped behind the calf. variant: 'tall' (the Thracian's, up over the knee)
def('greave', { grip: [[0, 0.3, 0, 0, 1, 0]], carry: 'hand', mass: 1.1 }, (g, o, L) => {
  const h = o.variant === 'tall' ? 0.62 : 0.42;
  g.set(M.BRONZE, C.bronze).ao(0.7);
  for (const side of [0, 1]) surf(g, pk(L, 3, 6, 10), pk(L, 3, 6, 12), (u, v) => {
    const a = (u - 0.5) * 2.5, y = v * h, t = y / 0.42, r = (0.045 + 0.022 * Math.sin(Math.min(1, t) * Math.PI * 0.75) + (t > 1 ? 0.012 * Math.sin((t - 1) * 6.6) : 0)) - side * 0.003;
    return [Math.sin(a) * r, y, Math.cos(a) * r * 1.1 - r * 0.4];
  }, { flip: !!side, ao: side ? () => 0.4 : (u, v) => 0.6 + 0.35 * Math.sin(u * Math.PI) });
  if (L > 0) { g.set(M.HIDE, 0x5a3c28).ao(1); for (const y of [0.08, h * 0.5, h - 0.08]) ribbon(g, [[-0.05, y, -0.01], [0, y, -0.055], [0.05, y, -0.01]], 0.015, { side: [0, 1, 0], sub: pk(L, 1, 1, 3) }); }
});

// a curved board: width w, height h, bulging by `bow` towards +z; front painted, back bare wood
function board(g, L, w, h, bow, hex, oval) {
  const nu = pk(L, 2, 6, 10), nv = pk(L, 1, oval ? 6 : 3, oval ? 10 : 5);
  const P = (u, v, dz) => { let x = (u - 0.5) * w, y = v * h; if (oval) { const k = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)); x *= k; } return [x, y, bow * (1 - (2 * x / w) ** 2) * (oval ? 1 - 0.5 * (2 * v - 1) ** 2 : 1) + dz]; };
  g.set(M.PAINTWOOD, hex).ao(1); surf(g, nu, nv, (u, v) => P(u, v, 0), { uv: (u, v) => [v * h, u * w] });                // planks upright
  if (L > 0) { g.set(M.WOOD, 0x8a6a48).ao(0.8); surf(g, nu, nv, (u, v) => P(u, v, -0.012), { flip: true, swap: true }); }
  return P;
}

// Large rectangular shield of the heavy gladiators and (once) the legions: curved boards, bronze-bound, iron boss.
def('scutum', { grip: [[0, 0.5, -0.02, 1, 0, 0]], carry: 'hand', mass: 7.5 }, (g, o, L) => {
  g.push().translate(0, L ? 0.007 : 0, 0); const hex = o.tint ?? 0x8a2a22, P = board(g, L, 0.66, 1.0, 0.13, hex, false);
  if (L > 0) { g.set(M.BRONZE, C.bronze).ao(0.6); for (const v of [0, 1]) pipe(g, Array.from({ length: 7 }, (_, i) => P(i / 6, v, -0.006)), 0.008, { segs: pk(L, 3, 3, 5) }); for (const u of [0, 1]) pipe(g, [P(u, 0, -0.006), P(u, 1, -0.006)], 0.008, { segs: pk(L, 3, 3, 5), cap: 0 }); }
  if (L > 0) { g.set(M.PAINTWOOD, 0xd9b65a).ao(1); for (const y of [0.2, 0.8]) surf(g, pk(L, 2, 6, 10), 1, (u, v) => { const p = P(u, (y + (v - 0.5) * 0.04) / 1.0, 0.002); return p; }); }
  boss(g, L, 0.5, 0.128, 0.085); gripBar(g, L, 0.5, 0.06, 0.1); g.pop();
});

// Small round shield (parma) faced with bronze: the hoplomachus', the standard bearer's, the horseman's.
def('parma', { grip: [[0, 0.3, -0.01, 1, 0, 0]], carry: 'hand', mass: 3 }, (g, o, L) => {
  g.set(M.BRONZE, C.bronze).ao(0.65); aim(g, [0, 0.3, 0], [0, 0, 1]);
  turn(g, [[0.3, 0], [0.29, 0.012], [0.2, 0.05], [0.09, 0.075]], { segs: pk(L, 8, 14, 24), a0: Math.PI / 2, a1: Math.PI / 2 + TAU, ao: (y, r) => (r > 0.27 ? 0.9 : 0.55) });
  if (L > 0) { g.set(M.WOOD, 0x8a6a48).ao(0.8); turn(g, [[0.09, 0.066], [0.2, 0.041], [0.29, 0.004], [0.3, 0]], { segs: pk(L, 8, 14, 24), a0: Math.PI / 2, a1: Math.PI / 2 + TAU }); }
  g.pop(); boss(g, L, 0.3, 0.072, 0.06, M.BRONZE); gripBar(g, L, 0.3, 0.04, 0.09);
});

// The soldier's shield of the fourth century: a broad oval of planks, painted with his unit's device, rawhide-edged.
// tint: the ground colour; variant: 'round'
def('shield_oval', { grip: [[0, 0.53, -0.01, 1, 0, 0]], carry: 'hand', mass: 6 }, (g, o, L) => {
  const hex = o.tint ?? 0x9a2f26, h = o.variant === 'round' ? 0.9 : 1.06, P = board(g, L, 0.88, h, 0.07, hex, true);
  if (L > 0) {                                                               // painted device: a ring and rays
    const n = pk(L, 0, 12, 24), ring = (r0, r1, col) => { g.set(M.PAINTWOOD, col).ao(1); surf(g, n, 1, (u, v) => { const a = u * TAU, r = r0 + (r1 - r0) * v, x = Math.cos(a) * r, y = h / 2 + Math.sin(a) * r * h / 0.88; return [x, y, 0.07 * (1 - (2 * x / 0.88) ** 2) * (1 - 0.5 * (2 * y / h - 1) ** 2) + 0.002]; }, { flip: true }); };
    ring(0.2, 0.25, 0xd9b65a); ring(0.39, 0.425, 0x3a2a22);
  }
  boss(g, L, h / 2, 0.068, 0.085); gripBar(g, L, h / 2, 0.02, 0.1);
});
