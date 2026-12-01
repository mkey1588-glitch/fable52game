// Food 2: meat, fish and fowl (sausages, ham, joint, fish whole and strung, a hanging bird).
import { M } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, mixHex } from './lib.js';
import { pipe, ball } from './solid.js';
import { ribbon } from './flat.js';

const def = category('food');
const cord = (g, a, b, L) => { g.set(M.ROPE, 0x8a7450).ao(1); pipe(g, [a, b], 0.004, { segs: pk(L, 3, 3, 5), cap: 0 }); };

// String of smoked sausages (Lucanian), hanging in a loop from a hook.
def('sausages', { grip: [[0, 0.43, 0, 1, 0, 0]], mass: 1.4, at: { hang: [0, 0.44, 0] } }, (g, o, L) => {
  const hex = o.tint ?? 0x6a3226, n = 9, p = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, a = (t - 0.5) * 2; p.push([a * 0.13 * (1 + 0.3 * (1 - a * a)), 0.4 - (1 - a * a * a * a) * 0.378, 0.02 * Math.sin(t * 9)]); }
  g.set(M.MEAT, hex).ao(1);
  pipe(g, L ? p : p.filter((q, i) => i % 4 === 0), 0.022, { segs: pk(L, 3, 5, 8), sub: pk(L, 1, 2, 4), cap: 0, rf: (t) => (L === 0 ? 0.8 : 0.25 + 0.75 * Math.pow(Math.abs(Math.sin(Math.PI * n * t)), 0.35)), col: (t) => shade(hex, 0.8 + 0.35 * Math.abs(Math.sin(Math.PI * n * t))) });
  cord(g, [-0.13, 0.4, 0], [0, 0.44, 0], L); cord(g, [0.13, 0.4, 0], [0, 0.44, 0], L);
});

// Ham on the bone, salted and smoked. variant: 'hung'
def('ham', { grip: [[0, 0.07, -0.2, 1, 0, 0]], carry: 'hand', mass: 6, at: { hang: [0, 0.6, 0] } }, (g, o, L) => {
  const hex = o.tint ?? 0x8a4a30, hung = o.variant === 'hung';
  g.push(); if (hung) g.translate(0, 0.52, 0.0).rotX(Math.PI / 2).translate(0, -0.085, -0.02);
  g.set(M.MEAT, hex).ao(1);
  ball(g, [0, 0.085, 0.04], 0.12, 0.085, 0.2, { segs: pk(L, 6, 10, 18), rings: pk(L, 4, 6, 10), warp: (p) => { const f = 1 - 0.42 * Math.max(0, -p[2]) - 0.1 * p[2] * p[2]; return [p[0] * f, p[1] * f + (f - 1), p[2] < 0 ? p[2] * 1.25 : p[2]]; }, col: (u, v) => mixHex(hex, 0xc9a070, Math.max(0, Math.sin(u * 6.283) * 0.5 - 0.1)) });
  if (L > 0) { g.set(M.FOOD, 0xe2d6bc); pipe(g, [[0, 0.05, -0.2], [0, 0.045, -0.3]], [0.016, 0.022], { segs: pk(L, 4, 5, 8), cap: 2 }); g.set(M.MEAT, 0xb86a5a); g.push().translate(0, 0.085, 0.236); ball(g, [0, 0, 0], 0.07, 0.05, 0.012, { segs: pk(L, 4, 8, 12), rings: pk(L, 2, 3, 4) }); g.pop(); }
  g.pop();
  if (hung) cord(g, [0, 0.52, 0], [0, 0.6, 0], L);
});

// Joint of meat on the block: a shoulder with its fat and the sawn bone.
def('joint', { grip: [[0.12, 0.06, 0, 0, 0, 1]], mass: 3.5 }, (g, o, L) => {
  const hex = o.tint ?? 0x9a3c34, s = (o.seed | 0) + 1; g.set(M.MEAT, hex).ao(1);
  ball(g, [0, 0.06, 0], 0.15, 0.06, 0.1, { segs: pk(L, 6, 10, 18), rings: pk(L, 3, 5, 9), warp: (p) => { const k = 1 + 0.08 * Math.sin(p[0] * 5 + s) * Math.sin(p[2] * 6); return [p[0] * k, p[1] < 0 ? Math.max(-1, p[1] * 1.4) : p[1] * k, p[2] * k]; }, col: (u, v) => (v > 0.55 && Math.sin(u * 6.283 + s) > 0.1 ? 0xe2cdb0 : hex) });
  if (L > 0) { g.set(M.FOOD, 0xe6dcc6); pipe(g, [[0.1, 0.05, 0], [0.19, 0.045, 0.01]], 0.016, { segs: pk(L, 4, 5, 8), cap: 2 }); }
});

// one fish lying on its side with its head towards +x; len = length
function fishBody(g, L, len, hex, belly) {
  const h = len * 0.14;
  g.set(M.MEAT, hex).ao(1);
  ball(g, [0, h * 0.42, 0], len * 0.42, h * 0.42, h, { segs: pk(L, 6, 8, 14), rings: pk(L, 4, 6, 10), warp: (p) => { const x = p[0], f = x > 0 ? 1 - 0.35 * x * x : 1 - 0.75 * x * x; return [x, p[1] * f * (0.7 + 0.3 * f), p[2] * f]; }, col: (u, v) => mixHex(hex, belly, Math.max(0, Math.sin(u * 6.283))) });
  g.hex(shade(hex, 0.75));
  g.tri3([-len * 0.4, h * 0.4, 0], [-len * 0.53, h * 0.4, -h * 0.75], [-len * 0.53, h * 0.4, h * 0.75]);
  if (L > 0) { g.tri3([len * 0.1, h * 0.42, -h * 0.9], [-len * 0.18, h * 0.42, -h * 0.75], [-len * 0.05, h * 0.42, -h * 1.3]); g.set(M.ASH, 0x141414); g.push().translate(len * 0.33, h * 0.8, -h * 0.25); ball(g, [0, 0, 0], h * 0.09, h * 0.05, h * 0.09, { segs: 5, rings: 2 }); g.pop(); }
}
// Whole fish. variant: 'mullet' (red mullet), 'big' (a tunny for the block)
def('fish', { grip: [[-0.13, 0.02, 0, 0, 0, 1]], mass: 0.7 }, (g, o, L) => {
  const big = o.variant === 'big', red = o.variant === 'mullet';
  fishBody(g, L, big ? 0.85 : red ? 0.22 : 0.32, o.tint ?? (red ? 0xb85a48 : big ? 0x5a6a78 : 0x7f8f98), red ? 0xe2c0b0 : 0xd9d9d2);
});

// Four fish strung through the gills on a cord, carried home from the fish market.
def('fish_string', { grip: [[0, 0.42, 0, 1, 0, 0]], mass: 2.4, at: { hang: [0, 0.43, 0] } }, (g, o, L) => {
  if (L === 0) { g.set(M.MEAT, 0x7f8f98).ao(1); ball(g, [0, 0.16, 0], 0.09, 0.16, 0.03, { segs: 6, rings: 4 }); cord(g, [0, 0.3, 0], [0, 0.43, 0], 0); return; }
  for (let i = 0; i < pk(L, 2, 3, 4); i++) {
    const a = (i - 1.5) * 0.28; g.push().translate(a * 0.16, 0.28, (i % 2) * 0.03 - 0.015).rotZ(Math.PI / 2 + a * 0.5).rotX(Math.PI / 2 * (i % 2 ? 1 : -1)).translate(-0.12, -0.02, 0);
    fishBody(g, L, 0.3 - i * 0.012, [0x7f8f98, 0x8a8a80, 0x6f8690, 0x8f9aa0][i], 0xd9d9d2); g.pop();
  }
  cord(g, [0, 0.3, 0], [0, 0.43, 0], L);
});

// A fowl hanging by its feet: a duck or a hen for the pot, feathers still on.
def('fowl', { grip: [[0, 0.5, 0, 1, 0, 0]], mass: 1.8, at: { hang: [0, 0.52, 0] } }, (g, o, L) => {
  const hex = o.tint ?? 0x6a5846; g.set(M.PLUMAGE, hex).ao(1);
  ball(g, [0, 0.27, 0], 0.075, 0.12, 0.085, { segs: pk(L, 6, 8, 14), rings: pk(L, 3, 5, 8), warp: (p) => [p[0] * (1 + 0.25 * p[1]), p[1], p[2] * (1 + 0.25 * p[1])], col: (u, v) => shade(hex, 0.8 + 0.3 * Math.abs(Math.sin(u * 6.283))) });
  pipe(g, [[0, 0.17, 0.01], [0.005, 0.09, 0.03], [0.015, 0.03, 0.035]], [0.03, 0.018, 0.02], { segs: pk(L, 3, 5, 8), cap: L ? 0 : 2 });
  if (L > 0) { g.hex(shade(hex, 0.6)); ball(g, [0.018, 0.022, 0.036], 0.02, 0.024, 0.026, { segs: pk(L, 4, 5, 8), rings: pk(L, 2, 3, 5) }); }
  if (L > 0) { for (const s of [-1, 1]) ribbon(g, [[s * 0.07, 0.33, 0], [s * 0.1, 0.25, 0.01], [s * 0.085, 0.15, 0.02]], 0.09, { side: [0, 0.3, 1], wf: (t) => 1 - 0.7 * t, col: (t) => shade(hex, 0.7 + 0.3 * t) }); g.set(M.FOOD, 0xc9a040); g.tri3([0.018, 0, 0.03], [0.03, 0.012, 0.05], [0.006, 0.012, 0.05]); }
  g.set(M.FOOD, 0xb9903a); if (L > 0) for (const s of [-1, 1]) pipe(g, [[s * 0.03, 0.38, 0], [s * 0.012, 0.5, 0]], 0.006, { segs: pk(L, 3, 3, 5), cap: 0 });
  cord(g, [0, L ? 0.49 : 0.38, 0], [0, 0.52, 0], L);
});
