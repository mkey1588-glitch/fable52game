// Stand-ins for the body regions the placeholder set lacks (bare trunk, arms and legs in pieces, bare feet), drawn
// exactly on the envelope of shape.js. looks.js uses them only where the body builder's part of that region is not
// defined, so that a bare-chested labourer has a chest and a sandalled foot is a foot.
//   x_torso_m  x_torso_f  x_uarms  x_farms  x_hands  x_thighs_m  x_thighs_f  x_shins  x_feet
import { SkinGeo, CLS, SLOT, autoSkin, B, coarse, lerp } from './kit.js';
import { trunkRadius, arm, leg } from '../shape.js';
import { definePart } from '../parts.js';

const SEG = [16, 9, 6];
const done = (g, lod) => coarse(g, lod).normals().finish();
// The bare foot the footwear is fitted to (left foot, centre line x = 0.095): [z, half-width, height of the top]
const FOOT = [[-0.062, 0.02, 0.045], [-0.045, 0.031, 0.075], [-0.01, 0.036, 0.094], [0.035, 0.039, 0.082], [0.08, 0.045, 0.056], [0.12, 0.049, 0.04], [0.16, 0.046, 0.029], [0.185, 0.034, 0.02], [0.196, 0.016, 0.012]];
export const FOOT_X = 0.095;
export function footAt(z) {
  if (z <= FOOT[0][0]) return { w: FOOT[0][1], h: FOOT[0][2] }; const n = FOOT.length; if (z >= FOOT[n - 1][0]) return { w: FOOT[n - 1][1], h: FOOT[n - 1][2] };
  let i = 1; while (FOOT[i][0] < z) i++; const a = FOOT[i - 1], b = FOOT[i], t = (z - a[0]) / (b[0] - a[0]); return { w: lerp(a[1], b[1], t), h: lerp(a[2], b[2], t) };
}

for (const b of ['m', 'f']) definePart('x_torso_' + b, { region: 'torso', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN);
  const ys = lod === 2 ? [0.82, 0.92, 1.06, 1.26, 1.4, 1.47] : [0.82, 0.86, 0.92, 1.0, 1.06, 1.14, 1.24, 1.32, 1.38, 1.43, 1.47];
  g.loft(ys.map((y) => ({ c: [0, y, 0], rx: 1, rz: 1, f: (a) => trunkRadius(b, y, a), sk: (a, x, yy, z) => autoSkin('torso', x, yy, z), v: y })), SEG[lod] + 4, { cap0: true });
  return done(g, lod);
} });
function limb(g, ys, at, region, S, x, o, k = () => 1) {
  g.loft(ys.map((y) => { const e = at(y); return { c: [x, y, e.cz], rx: e.rx * k(y), rz: e.rz * k(y), sk: (a, px, py, pz) => autoSkin(region, px, py, pz), v: y }; }), S, o);
}
definePart('x_uarms', { region: 'uarms', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN);
  limb(g, lod === 2 ? [1.44, 1.26, 1.105] : [1.445, 1.43, 1.4, 1.34, 1.26, 1.18, 1.105], arm, 'armL', SEG[lod] - 4, 0.175, { cap0: true }, (y) => Math.sqrt(Math.max(0.05, 1 - Math.max(0, (y - 1.39) / 0.058) ** 2))); g.mirror(); return done(g, lod);
} });
definePart('x_farms', { region: 'farms', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN);
  limb(g, lod === 2 ? [1.105, 1.0, 0.85] : [1.105, 1.07, 1.03, 0.97, 0.92, 0.88, 0.85], arm, 'armL', SEG[lod] - 4, 0.175, {}); g.mirror(); return done(g, lod);
} });
definePart('x_hands', { region: 'hands', build(lod) {
  const g = new SkinGeo(), x = 0.175, sk = (a, px, py, pz) => autoSkin('armL', px, py, pz), R = (y, rx, rz) => ({ c: [x, y, 0.006], rx, rz, sk, v: y }); g.mat(CLS.SKIN, SLOT.SKIN);
  g.loft([R(0.85, 0.022, 0.029), R(0.835, 0.014, 0.04), R(0.752, 0.013, 0.04), R(0.71, 0.011, 0.036), R(0.668, 0.007, 0.026)], SEG[lod] - 4, { cap1: true });
  if (lod < 2) g.loft([{ c: [x, 0.825, 0.034], rx: 0.012, rz: 0.012, sk: [B.LTHUMB, 1], v: 0.82 }, { c: [x - 0.004, 0.775, 0.052], rx: 0.011, rz: 0.011, sk: [B.LTHUMB, 1], v: 0.78 }, { c: [x - 0.006, 0.738, 0.058], rx: 0.007, rz: 0.008, sk: [B.LTHUMB, 1], v: 0.74 }], 5, { cap1: true });
  g.mirror(); return done(g, lod);
} });
for (const b of ['m', 'f']) definePart('x_thighs_' + b, { region: 'thighs', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN);
  limb(g, lod === 2 ? [0.93, 0.7, 0.5] : [0.93, 0.9, 0.84, 0.78, 0.7, 0.62, 0.55, 0.5], (y) => leg(b, Math.min(y, 0.9)), 'legL', SEG[lod] - 2, 0.095, { cap1: true }); g.mirror(); return done(g, lod);
} });
definePart('x_shins', { region: 'shins', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN);
  limb(g, lod === 2 ? [0.5, 0.34, 0.09] : [0.5, 0.45, 0.4, 0.34, 0.27, 0.2, 0.14, 0.09], (y) => leg('m', y), 'legL', SEG[lod] - 4, 0.095, {}); g.mirror(); return done(g, lod);
} });
definePart('x_feet', { region: 'feet', build(lod) {
  const g = new SkinGeo(), x = FOOT_X, sk = (a, px, py, pz) => autoSkin('legL', px, py, pz); g.mat(CLS.SKIN, SLOT.SKIN);
  const zs = lod === 2 ? [-0.062, -0.01, 0.1, 0.196] : [-0.062, -0.045, -0.01, 0.035, 0.08, 0.12, 0.16, 0.185, 0.196];
  g.loft(zs.map((z) => { const f = footAt(z); return { c: [x, f.h / 2, z], rx: f.w, rz: f.h / 2, ax: [0, 0, 1], fwd: [0, 1, 0], sk, v: z }; }), SEG[lod] - 4, { cap0: true, cap1: true });
  limb(g, [0.11, 0.085, 0.06], (y) => leg('m', Math.max(y, 0.075)), 'legL', SEG[lod] - 4, x, {});                 // the ankle
  g.mirror(); return done(g, lod);
} });
