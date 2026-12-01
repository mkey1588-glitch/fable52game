// A plain first set of figure parts on the new skeleton: enough to drive and test the figure system, and the
// fallback when a look names nothing better. Body and garment builders replace these with sculpted parts.
import { SkinGeo, CLS, SLOT, autoSkin } from './skin.js';
import { B } from './skeleton.js';
import { definePart } from './parts.js';

const SEG = [14, 9, 6];
const sk = (region) => (a, x, y, z) => autoSkin(region, x, y, z);
const ring = (y, rx, rz, region, z = 0, x = 0) => ({ c: [x, y, z], rx, rz, sk: sk(region), v: y });
const coarse = (g, lod) => { if (lod > 0) for (let i = 0; i < g.sk.length; i += 2) { const b = g.sk[i]; if (b === B.LFING || b === B.LFING2 || b === B.LTHUMB) g.sk[i] = B.LHAND; else if (b === B.RFING || b === B.RFING2 || b === B.RTHUMB) g.sk[i] = B.RHAND; else if (b === B.LTOE) g.sk[i] = B.LFT; else if (b === B.RTOE) g.sk[i] = B.RFT; else if (b === B.JAW) g.sk[i] = B.HEAD; } return g; };

definePart('b_head', { region: 'head', build(lod) {
  const g = new SkinGeo(), S = SEG[lod]; g.mat(CLS.SKIN, SLOT.SKIN, 1);
  g.loft([ring(1.44, 0.058, 0.06, 'head'), ring(1.5, 0.05, 0.054, 'head', 0.004), ring(1.535, 0.058, 0.07, 'head', 0.014), ring(1.57, 0.072, 0.09, 'head', 0.018), ring(1.62, 0.078, 0.097, 'head', 0.016),
    ring(1.67, 0.072, 0.09, 'head', 0.012), ring(1.705, 0.05, 0.062, 'head', 0.01), ring(1.72, 0.012, 0.016, 'head', 0.01)], S, { cap1: true });
  if (lod < 2) { g.loft([{ c: [0, 1.6, 0.1], rx: 0.013, rz: 0.012, ax: [0, 0, 1], fwd: [0, 1, 0], sk: [B.HEAD, 1] }, { c: [0, 1.578, 0.128], rx: 0.011, rz: 0.008, ax: [0, 0, 1], fwd: [0, 1, 0], sk: [B.HEAD, 1] }], 5, { cap1: true }); }   // nose
  for (let i = 0; i < g.nv; i++) { g.uv[i * 2] = 0.5 + g.pos[i * 3] / 0.156; g.uv[i * 2 + 1] = (g.pos[i * 3 + 1] - 1.495) / 0.195; if (g.pos[i * 3 + 2] < 0.02) g.mt[i * 4 + 2] = 0; }
  if (lod === 0) for (let i = 0; i < g.nv; i++) { const y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2]; if (y < 1.545 && y > 1.49 && z > 0.03) { g.sk[i * 8] = B.HEAD; g.sk[i * 8 + 1] = 0.4; g.sk[i * 8 + 2] = B.JAW; g.sk[i * 8 + 3] = 0.6; g.sk[i * 8 + 5] = 0; g.sk[i * 8 + 7] = 0; } }
  return g.normals().finish();
} });
definePart('b_hair', { slot: 'hair', region: 'hair', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.HAIR, SLOT.HAIR);
  g.loft([ring(1.565, 0.08, 0.1, 'head', 0.004), ring(1.63, 0.084, 0.103, 'head', 0.012), ring(1.685, 0.076, 0.095, 'head', 0.01), ring(1.718, 0.052, 0.066, 'head', 0.008), ring(1.732, 0.01, 0.014, 'head', 0.008)], SEG[lod], { a0: Math.PI * 0.42, a1: Math.PI * 1.58 });
  g.loft([ring(1.655, 0.08, 0.1, 'head', 0.012), ring(1.69, 0.076, 0.095, 'head', 0.01), ring(1.718, 0.052, 0.066, 'head', 0.008), ring(1.732, 0.01, 0.014, 'head', 0.008)], Math.max(4, SEG[lod] >> 1), { a0: -Math.PI * 0.42, a1: Math.PI * 0.42 });
  return g.normals().finish();
} });
definePart('b_arms', { region: 'farms', build(lod) {
  const g = new SkinGeo(), S = Math.max(5, SEG[lod] - 4), x = 0.175; g.mat(CLS.SKIN, SLOT.SKIN);
  g.loft([ring(1.43, 0.05, 0.054, 'armL', 0, x), ring(1.3, 0.047, 0.05, 'armL', 0, x), ring(1.12, 0.038, 0.041, 'armL', 0, x), ring(1.03, 0.04, 0.042, 'armL', 0.003, x), ring(0.87, 0.024, 0.03, 'armL', 0.004, x),
    ring(0.84, 0.014, 0.04, 'armL', 0.006, x), ring(0.752, 0.013, 0.04, 'armL', 0.006, x), ring(0.71, 0.011, 0.036, 'armL', 0.006, x), ring(0.668, 0.007, 0.026, 'armL', 0.006, x)], S, { cap1: true });
  if (lod < 2) g.loft([{ c: [x, 0.825, 0.034], rx: 0.012, rz: 0.012, sk: [B.LTHUMB, 1], v: 0.82 }, { c: [x - 0.004, 0.775, 0.052], rx: 0.011, rz: 0.011, sk: [B.LTHUMB, 1], v: 0.78 }, { c: [x - 0.006, 0.738, 0.058], rx: 0.007, rz: 0.008, sk: [B.LTHUMB, 1], v: 0.74 }], 5, { cap1: true });
  g.mirror(); return coarse(g, lod).normals().finish();
} });
definePart('b_legs', { region: 'shins', build(lod) {
  const g = new SkinGeo(), S = Math.max(5, SEG[lod] - 4), x = 0.095; g.mat(CLS.SKIN, SLOT.SKIN);
  g.loft([ring(0.92, 0.08, 0.086, 'legL', 0, x), ring(0.72, 0.071, 0.075, 'legL', 0, x), ring(0.53, 0.054, 0.057, 'legL', 0, x), ring(0.44, 0.051, 0.058, 'legL', -0.008, x), ring(0.35, 0.05, 0.057, 'legL', -0.012, x),
    ring(0.13, 0.035, 0.04, 'legL', -0.004, x), ring(0.06, 0.034, 0.04, 'legL', 0, x)], S);
  g.mat(CLS.LEATHER, SLOT.LEATHER);
  const fr = (z, w, h) => ({ c: [x, h, z], rx: w, rz: h, ax: [0, 0, 1], fwd: [0, 1, 0], sk: (a, px, py, pz) => autoSkin('legL', px, py, pz), v: z });
  g.loft([fr(-0.066, 0.03, 0.032), fr(-0.03, 0.04, 0.044), fr(0.05, 0.046, 0.04), fr(0.115, 0.048, 0.027), fr(0.165, 0.044, 0.02), fr(0.19, 0.03, 0.014)], S, { cap0: true, cap1: true });
  g.mirror(); return coarse(g, lod).normals().finish();
} });
// tunic: body to the hem, optional sleeves to the elbow or the wrist; the hem swings
function tunic(lod, hem, sleeve, flare = 0) {
  const g = new SkinGeo(), S = SEG[lod] + 2; g.mat(CLS.CLOTH, SLOT.GARMENT, 0);
  const R = [ring(1.475, 0.072, 0.068, 'torso', 0.004), ring(1.44, 0.15, 0.092, 'torso'), ring(1.38, 0.2, 0.118, 'torso'), ring(1.26, 0.186, 0.132, 'torso', 0.006), ring(1.12, 0.166, 0.122, 'torso', 0.006),
    ring(1.04, 0.163, 0.12, 'torso', 0.004), ring(0.94, 0.186, 0.138, 'skirt', 0.002), ring(0.78, 0.198 + flare, 0.152 + flare, 'skirt', 0.004)], sw = [0, 0, 0, 0, 0, 0, 0.08, 0.3];
  for (let y = 0.6; y > hem + 0.02; y -= 0.17) { R.push(ring(y, 0.204 + flare * 1.4, 0.16 + flare * 1.4, 'skirt', 0.006)); sw.push(Math.min(0.8, 0.3 + (0.78 - y) * 0.9)); }
  R.push(ring(hem, 0.21 + flare * 1.8, 0.166 + flare * 1.8, 'skirt', 0.008)); sw.push(Math.min(1, 0.45 + (0.78 - hem) * 0.9));
  g.loft(R, S, { sway: sw }); g.sway(0);
  if (sleeve) { const x = 0.186, end = sleeve === 'long' ? 0.9 : 1.2, from = g.nv;
    const rr = [ring(1.44, 0.064, 0.07, 'armL', 0, x - 0.012), ring(1.34, 0.062, 0.066, 'armL', 0, x - 0.006)]; const s2 = [0, 0.05];
    for (let y = 1.2; y > end - 0.01; y -= 0.15) { rr.push(ring(y, 0.05 + (y - 0.9) * 0.03, 0.054 + (y - 0.9) * 0.03, 'armL', 0, x - 0.004)); s2.push(0.25); }
    g.loft(rr, Math.max(5, S - 6), { sway: s2 }); g.sway(0); g.mirror(from); }
  g.mat(CLS.LEATHER, SLOT.LEATHER); g.loft([ring(1.062, 0.167, 0.124, 'torso', 0.004), ring(1.025, 0.167, 0.124, 'torso', 0.004)], S);          // belt
  return g.normals().finish();
}
definePart('b_tunic', { slot: 'garment', covers: ['torso', 'uarms', 'thighs'], build: (lod) => tunic(lod, 0.52, 'short', 0.004) });
definePart('b_tunic_long', { slot: 'garment', covers: ['torso', 'uarms', 'thighs'], build: (lod) => tunic(lod, 0.46, 'long', 0.004) });
definePart('b_gown', { slot: 'garment', covers: ['torso', 'uarms', 'thighs'], build: (lod) => tunic(lod, 0.13, 'long', 0.012) });
definePart('b_mantle', { slot: 'over', covers: ['hair'], build(lod) {
  const g = new SkinGeo(); g.mat(CLS.CLOTH, SLOT.SECOND, 1);
  g.loft([ring(1.3, 0.225, 0.15, 'torso', -0.012), ring(1.43, 0.2, 0.13, 'torso', -0.016), ring(1.53, 0.118, 0.112, 'head', -0.012), ring(1.63, 0.098, 0.114, 'head', -0.002), ring(1.715, 0.062, 0.078, 'head', -0.004), ring(1.738, 0.01, 0.014, 'head', -0.004)],
    SEG[lod], { a0: Math.PI * 0.4, a1: Math.PI * 1.6, sway: [0.35, 0.1, 0, 0, 0, 0] });
  return g.normals().finish();
} });
definePart('b_cloak', { slot: 'over', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.CLOTH, SLOT.SECOND, 1);
  g.loft([ring(1.47, 0.13, 0.09, 'torso'), ring(1.39, 0.238, 0.142, 'torso', -0.004), ring(1.16, 0.228, 0.152, 'torso', -0.01), ring(0.95, 0.218, 0.168, 'skirt', -0.014), ring(0.6, 0.224, 0.19, 'skirt', -0.02)],
    SEG[lod] + 2, { a0: Math.PI * 0.3, a1: Math.PI * 1.7, sway: [0, 0, 0.2, 0.5, 0.9] });
  return g.normals().finish();
} });
