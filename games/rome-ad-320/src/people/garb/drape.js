// The rectangular cloak pinned on the right shoulder with a crossbow brooch: the soldier's sagum (to the knee) and
// the long chlamys of officials, with its tablion (the coloured panel sewn to each front edge). The cloth covers
// the left arm and the back and leaves the sword arm free; its two lower corners hang lowest, on the open side.
import { SkinGeo, CLS, SLOT, autoSkin, Z, TAU, PI, sm, lerp, foldAt, FOLD_MEAN, rowsN, wrap, mark, line, lump } from './kit.js';
import { cloakR, cloakSkin } from './cape.js';

// o: { hem (height of the corners), lift (how much higher the hem is over the left arm), tablion, ph }
export function pinned(lod, o) {
  const g = new SkinGeo(), n = [44, 16, 8][lod], ph = o.ph || 0, D = [1, 0.45, 0.2][lod], A0 = -PI / 2, AF = -0.42, AB = PI * 1.2;
  const F = (a) => foldAt(lod, a, ph), S = (a) => (a - A0) / TAU;                               // s = 0 front edge .. 1 back edge
  const right = (a) => (0.5 - 0.5 * Math.sin(a)) ** 2;                                          // 1 at the brooch
  const top = (a) => 1.47 - 0.018 * right(a) - 0.012 * (0.5 + 0.5 * Math.cos(a)) ** 2;
  const bot = (a) => o.hem + o.lift * Math.sin(PI * S(a)) ** 1.3 + 0.012 * Math.sin(7 * a + ph);
  const ang = (a, t, y) => { const s = S(a), op = sm(0, 0.17, (top(a) - y) / (top(a) - bot(a))); return lerp(lerp(A0, AF, op), lerp(A0 + TAU, AB, op), s); };
  const edgeK = (a) => 1 - Math.sin(PI * S(a)) ** 0.5;
  const R = (aa, y, t, a) => cloakR(aa, y) + 0.004 - 0.022 * Math.sin(aa) ** 2 * sm(1.4, 1.3, y) + (0.01 + 0.045 * sm(1.4, 0.8, y)) * (F(aa) - FOLD_MEAN * 0.6) * sm(1.46, 1.36, y)
    + 0.04 * Math.max(0, 1.1 - y) - 0.03 * sm(0.1, 0, Math.min(S(a), 1 - S(a))) * sm(1.4, 1.2, y) + 0.012 * Math.sin(S(a) * 60) * sm(0.16, 0.02, Math.min(S(a), 1 - S(a))) * sm(1.42, 1.25, y);
  const skin = (a, x, y, z) => cloakSkin(a, x, y, z, x > 0 ? 0.5 : 0);                           // only the left arm is under the cloak
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.CLOAK);
  const m = mark(g), nr = Math.max(3, Math.round((1.45 - o.hem) * 17 * D) + (lod === 0 ? 3 : 1));
  wrap(g, { n, a0: A0, a1: A0 + TAU, rows: rowsN(nr, 1.45), top, bot, ang, r: R, sk: skin, u: (a) => S(a), sway: (t, a) => Math.pow(t, 1.4) * (0.45 + 0.5 * edgeK(a)) });
  line(g, m, 0.004, Z.LINING);
  if (o.tablion && lod < 2) for (const [s0, s1] of [[0.008, 0.2], [0.8, 0.992]]) {            // the tablion on each front edge
    g.mat(CLS.CLOTH, SLOT.TRIM, Z.TABLION); const y1 = 1.18, y0 = 0.92, sm_ = (s0 + s1) / 2;
    wrap(g, { n: lod ? 2 : 6, a0: A0 + s0 * TAU, a1: A0 + s1 * TAU, rows: lod ? [0, 1] : rowsN(4), top: () => y1, bot: () => y0, ang, r: (aa, y, t, a) => R(aa, y, t, a) + 0.004, sk: skin,
      u: (a) => (S(a) - sm_) * 1.0, v: (y) => y - (y0 + y1) / 2, sway: (t, a, y) => Math.pow((top(a) - y) / (top(a) - bot(a)), 1.4) * (0.45 + 0.5 * edgeK(a)) });
  }
  if (lod < 2) brooch(g, lod);
  return g;
}
// The crossbow brooch: an arched bow from the cross-bar with its three knobs, the foot pointing up towards the neck.
function brooch(g, lod) {
  const y = 1.45, x = -(cloakR(-PI / 2, 1.452) + 0.002), z = 0.01, sk = autoSkin('torso', x, y, z), ax = [0.88, 0.2, 0.42], l = Math.hypot(...ax), A = ax.map((v) => v / l);
  g.mat(CLS.METAL, SLOT.METAL);
  lump(g, [x + A[0] * 0.02, y + A[1] * 0.02 + 0.004, z + A[2] * 0.02], A, 0.058, 0.0055, 0.008, sk, lod ? 4 : 6, [[-0.5, 0.6], [-0.36, 1.25], [-0.1, 1.0], [0.2, 0.75], [0.5, 0.45]]);
  if (lod) return;
  const cx = x - A[0] * 0.012, cy = y - A[1] * 0.012 + 0.004, cz = z - A[2] * 0.012, T = [-A[2], 0, A[0]], tl = Math.hypot(...T), C = T.map((v) => v / tl);   // the cross-bar
  lump(g, [cx, cy, cz], C, 0.046, 0.0045, 0.0045, sk, 5);
  for (const k of [-1, 1]) lump(g, [cx + C[0] * 0.027 * k, cy, cz + C[2] * 0.027 * k], C, 0.012, 0.007, 0.007, sk, 5);
  lump(g, [cx - A[0] * 0.012, cy - A[1] * 0.012, cz - A[2] * 0.012], A, 0.012, 0.007, 0.007, sk, 5);
}
