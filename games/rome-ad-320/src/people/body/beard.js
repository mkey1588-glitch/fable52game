// Beards: the close-clipped beard of the soldier emperors (beard_short) and the full beard of the philosopher and
// the old-fashioned (beard_full), each with a moustache. They lie on the broadest of the men's faces, so that they
// fit every head, and follow the jaw (weights as the face under them).
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { B } from '../skeleton.js';
import { definePart } from '../parts.js';
import { sheet, table, sm, coarse } from './util.js';
import { REF, FACE0, rowsFor, base, features } from './head_shape.js';
import { jawW } from './head_mesh.js';
import { courses } from './hairkit.js';

const PB = { ...FACE0, jawW: 1.08, chinZ: 0.002, chinY: 0.004, jawM: 0.003 }, RB = rowsFor(PB), r = [0, 0, 0], p = [0, 0, 0], d = [0, 0, 0];
const UP = [[0, 3.7], [0.22, 3.7], [0.33, 4.2], [0.45, 4.95], [0.8, 5.2], [1.1, 6.2], [1.28, 7.0], [1.42, 7.0]], LOW = [[0, 1.25], [0.8, 1.5], [1.42, 2.1]], AMAX = 1.42;
const up = (a) => table(UP, Math.abs(a), 1), low = (a) => table(LOW, Math.abs(a), 1);
// a point of the face lifted outwards; below t = 2 a full beard hangs down instead of following the throat (hang > 0)
function face(t, a, lift, hang = 0) {
  const th = hang ? Math.max(t, 2) : t; base(REF, th, a, r); base(RB, th, a, p); features(PB, r[0], r[1], a, d);
  let x = p[0] + d[0], y = p[1], z = p[2] + d[2], nx = x, ny = (y - 1.585) * (t < 2 ? 2.5 : 1), nz = z - 0.02; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
  if (hang && t < 2) { const k = (2 - t) * Math.max(0, 1 - (a / 1.05) ** 2); y -= hang * k; z -= hang * 0.25 * k; }
  return [x + nx * lift, y + ny * lift, z + nz * lift, nx, ny, nz];
}
function skin(t, a) { base(REF, Math.max(t, 1), a, r); const w = jawW(r[0], r[1], a, Math.max(t, 2), r[1] < 1.535 || t < 4); return w > 0.004 ? [B.HEAD, 1 - w, B.JAW, w] : [B.HEAD, 1]; }
// S: { lift, chin: extra lift on the chin, hang: how far it hangs below the jaw (m), locks: courses }
function beard(S, lod) {
  const g = new SkinGeo(); g.mat(CLS.HAIR, SLOT.HAIR);
  const cols = [24, 10, 5][lod], rows = [6, 4, 3][lod], extra = S.hang && lod < 2 ? 2 : 0, lf = S.lift * (lod ? 1.3 : 1);
  const thick = (t, a) => lf + S.chin * sm(0.7, 0.1, Math.abs(a)) * sm(4.2, 2.6, t);
  sheet(g, rows + extra, cols + 1, (i, j) => {
    const a = -AMAX + 2 * AMAX * j / cols, s = (i - extra) / (rows - 1), lo = low(a), t = s < 0 ? lo + s * 0.9 : lo + (up(a) - lo) * s;
    const edge = j === 0 || j === cols || i === rows + extra - 1 || (i === 0 && !S.hang);
    if (S.hang) g.sway(s < 0 ? 0.3 * -s : 0);
    const q = face(t, a, edge && lod < 2 ? -0.0004 : thick(t, a) * (i === 0 ? 0.4 : 1), S.hang); return [q[0], q[1], q[2], j / cols * 2, s * 0.3, skin(t, a)];
  }, { out: [0, 1.6, 0.0] }); g.sway(0);
  // moustache
  const mc = [8, 4, 2][lod];
  if (lod < 2) sheet(g, 3, mc + 1, (i, j) => { const a = -0.37 + 0.74 * j / mc, t = 4.38 + 0.27 * i - 1.6 * Math.max(0, Math.abs(a) - 0.24), edge = i !== 1 || j === 0 || j === mc; const q = face(t, a, edge ? -0.0003 : (lf * 0.5 + 0.0012) * (0.6 + 1.6 * Math.abs(a))); return [q[0], q[1], q[2], j / mc, i * 0.1, skin(t, a)]; }, { out: [0, 1.6, 0] });
  if (lod === 0) courses(g, { ...S.locks, surf: (t, a, lift) => face(t, a, lift + thick(t, a) * 0.6, S.hang), sk: skin, line: (a) => low(a) - (S.hang ? 0.9 : 0), top: 6.9, bottom: 1.3,
    skip: (t, a) => t > up(a) + 0.1 || Math.abs(a) > AMAX - 0.05, seed: 41 });
  return coarse(g, lod).normals().finish();
}
definePart('beard_short', { slot: 'hair', region: 'beard', build: (lod) => beard({ lift: 0.0032, chin: 0.001, hang: 0, locks: { step: 0.62, len: 0.9, w: 0.017, h: 0.0016, lift: 0.0018, over: 0.05, pts: 3 } }, lod) });
definePart('beard_full', { slot: 'hair', region: 'beard', build: (lod) => beard({ lift: 0.007, chin: 0.008, hang: 0.032, locks: { step: 0.7, len: 1.5, w: 0.021, h: 0.0034, lift: 0.004, over: 0.6, pts: 4 } }, lod) });
