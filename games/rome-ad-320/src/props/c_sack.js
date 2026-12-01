// Containers 2: sacks, bags, purse and water skin.
import { M } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade } from './lib.js';
import { pipe, torus, ball } from './solid.js';
import { ribbon } from './flat.js';
import { softTurn, lumps } from './soft.js';
import { fillTop } from './fill.js';

const def = category('containers');
const HEMP = 0xb9a57c, LEATHER = 0x7a5236;
const tie = (g, r, y, L, hex = 0x8a7450) => { if (L === 0) return; g.set(M.ROPE, hex).push().translate(0, y, 0); torus(g, r, 0.006, { segs: pk(L, 6, 8, 14), tsegs: pk(L, 3, 3, 5) }); g.pop(); };

// Full sack tied at the neck: grain, flour, beans, charcoal. variant: 'lying'
def('sack', { grip: [[0, 0.66, 0, 1, 0, 0], [0, 0.1, 0.25, 1, 0, 0]], carry: 'shoulder', mass: 40 }, (g, o, L) => {
  const hex = o.tint ?? HEMP, lie = o.variant === 'lying';
  g.push(); if (lie) g.translate(0, 0.2, -0.3).rotX(Math.PI / 2 - 0.08);
  g.set(M.CLOTH, hex).ao(1);
  softTurn(g, [[0, lie ? 0.03 : 0], [0.2, lie ? 0.04 : 0], [0.27, 0.07], [0.3, 0.24], [0.27, 0.42], [0.17, 0.56], [0.07, 0.63], [0.06, 0.66], [0.1, 0.72], [0.085, 0.74], [0, 0.7]], L,
    { sz: lie ? 0.66 : 0.82, wob: lumps(3, (o.seed | 0) + 1, 0.05), lean: (t, y) => [0.02 * Math.sin(y * 5), y > 0.5 ? (y - 0.5) * 0.15 : 0], col: (t) => shade(hex, t < 0.12 ? 0.8 : 1) });
  g.push().translate(0.02 * Math.sin(3.25), 0, 0.02); tie(g, 0.062, 0.65, L); g.pop();
  g.pop();
});

// Sack standing open with its mouth rolled down, showing what it holds. fill: grain (default), flour, lentils, beans, nuts ...
def('sack_open', { grip: [[0.24, 0.42, 0, 0, 0, 1], [-0.24, 0.42, 0, 0, 0, 1]], carry: 'two', mass: 30, at: { top: 0.44 } }, (g, o, L) => {
  const hex = o.tint ?? HEMP; g.set(M.CLOTH, hex).ao(1);
  softTurn(g, [[0, 0], [0.2, 0], [0.26, 0.07], [0.28, 0.24], [0.25, 0.4], [0.262, 0.43], [0.24, 0.455], [0.215, 0.43]], L, { sz: 0.9, wob: lumps(3, (o.seed | 0) + 2, 0.04), col: (t) => shade(hex, t < 0.12 ? 0.8 : 1) });
  g.push().scale(1, 1, 0.9); fillTop(g, o.fill && o.fill !== true ? o.fill : 'grain', 0.218, 0.41, L, { heap: 0.22, seed: o.seed }); g.pop();
});

// Leather shoulder bag with a flap (the traveller's and the schoolboy's satchel).
def('satchel', { grip: [[0, 0.62, 0, 1, 0, 0]], carry: 'shoulder', mass: 2.5, at: { hang: [0, 0.62, 0] } }, (g, o, L) => {
  const hex = o.tint ?? LEATHER; g.set(M.HIDE, hex).ao(1);
  const sq = (p) => { const k = 1 / Math.max(0.55, Math.max(Math.abs(p[0]), Math.abs(p[2]) * 0.9) ** 0.5); return [p[0] * k * 0.8, p[1] > 0 ? Math.min(p[1] * 1.6, 0.92) : Math.max(p[1] * 1.6, -1), p[2] * k * 0.8]; };
  ball(g, [0, 0.12, 0], 0.155, 0.12, 0.05, { segs: pk(L, 6, 10, 16), rings: pk(L, 3, 5, 8), warp: sq });
  if (L > 0) { g.hex(shade(hex, 0.86)); ribbon(g, [[0, 0.235, -0.03], [0, 0.245, 0.02], [0, 0.2, 0.056], [0, 0.11, 0.058]], 0.29, { side: [1, 0, 0], sub: pk(L, 1, 2, 3) }); g.set(M.BRONZE, 0xb07a3a).ao(0.8).box(-0.012, 0.115, 0.057, 0.012, 0.14, 0.063); }
  g.set(M.HIDE, shade(hex, 0.8)).ao(1); ribbon(g, [[-0.15, 0.2, 0], [-0.13, 0.45, 0], [0, 0.62, 0], [0.13, 0.45, 0], [0.15, 0.2, 0]], 0.025, { side: [0, 0, 1], sub: pk(L, 1, 2, 4) });
});

// Drawstring purse of soft leather (marsupium), heavy with coin. variant: 'big' (a victor's or a banker's bag)
def('purse', { grip: [[0, 0.1, 0, 0, 1, 0]], mass: 0.6 }, (g, o, L) => {
  const k = o.variant === 'big' ? 2.2 : 1, hex = o.tint ?? 0x8a5a3a;
  g.push().scale(k); g.set(M.HIDE, hex).ao(1);
  softTurn(g, [[0, 0], [0.03, 0.002], [0.047, 0.022], [0.043, 0.055], [0.018, 0.082], [0.012, 0.09], [0.028, 0.108], [0.03, 0.116], [0, 0.1]], L, { segs: [5, 8, 14], wob: lumps(5, 2, 0.07), sz: 0.85, lean: (t, y) => [y > 0.08 ? (y - 0.08) * 0.3 : 0, 0] });
  tie(g, 0.014, 0.089, L, 0x4a3424);
  g.pop();
});

// Goatskin for water or wine (uter), its legs tied off, carried slung on the shoulder.
def('waterskin', { grip: [[0, 0.2, 0.3, 1, 0, 0], [0, 0.2, -0.2, 1, 0, 0]], carry: 'shoulder', mass: 22 }, (g, o, L) => {
  const hex = o.tint ?? 0x6a4a32; g.set(M.HIDE, hex).ao(1);
  ball(g, [0, 0.119, 0], 0.15, 0.145, 0.31, { segs: pk(L, 6, 10, 16), rings: pk(L, 4, 6, 10), warp: (p) => { const f = 1 - 0.28 * p[2] - 0.1 * p[2] * p[2]; return [p[0] * f, p[1] < 0 ? p[1] * (0.82 + 0.18 * Math.abs(p[2])) : p[1] * f, p[2]]; } });
  if (L > 0) {
    for (const [x, z] of [[0.09, -0.22], [-0.09, -0.22], [0.07, 0.17], [-0.07, 0.17]]) pipe(g, [[x * 0.8, 0.11, z], [x * 1.9, 0.09, z * 1.12], [x * 2.3, 0.05, z * 1.2]], [0.035, 0.022, 0.012], { segs: pk(L, 4, 5, 7), cap: 2 });
    pipe(g, [[0, 0.17, 0.27], [0, 0.2, 0.34], [0, 0.22, 0.39]], [0.045, 0.028, 0.03], { segs: pk(L, 4, 6, 9), cap: 2 });
    g.push().translate(0, 0.203, 0.345).rotX(1.2); tie(g, 0.029, 0, L, 0x3a2a1c); g.pop();
  }
});

// Large soft leather bag closed with a thong: tools, a workman's dinner, a traveller's things.
def('bag_leather', { grip: [[0, 0.44, 0, 1, 0, 0]], carry: 'hand', mass: 6 }, (g, o, L) => {
  const hex = o.tint ?? LEATHER; g.set(M.HIDE, hex).ao(1);
  softTurn(g, [[0, 0], [0.13, 0], [0.19, 0.05], [0.2, 0.17], [0.15, 0.3], [0.06, 0.37], [0.05, 0.39], [0.09, 0.44], [0.075, 0.455], [0, 0.42]], L, { sz: 0.7, wob: lumps(4, (o.seed | 0) + 3, 0.05), col: (t) => shade(hex, t < 0.1 ? 0.75 : t > 0.7 ? 0.9 : 1) });
  tie(g, 0.052, 0.385, L, 0x3a2a1c);
});
