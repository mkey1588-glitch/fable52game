// Sleeves: built on the left arm and mirrored. The top hides inside the cloth that falls over the shoulder.
//   short  wide, to above the elbow, open (the arm is seen inside)
//   long   tight to the wrist, creased at the elbow, with a cuff (zone CUFF)
//   wide   the broad sleeve of the dalmatic, to the middle of the forearm, hanging open
import { CLS, autoSkin, Z, TAU, sm, lerp, foldAt, FOLD_MEAN, rowsN, wrap, mark, line, hemMark } from './kit.js';
import { arm } from '../shape.js';

export function sleeves(g, lod, o, slot) {
  const from = g.nv, kind = o.sleeve, cx = 0.175, n = [14, 7, 4][lod], tight = kind === 'long', wide = kind === 'wide', ph = o.ph || 0;
  const end = o.send ?? (tight ? 0.862 : wide ? 1.0 : 1.17), yT = 1.418, len = yT - end;
  const e = (y) => (tight ? 0.0115 + 0.004 * sm(1.28, 1.4, y) : wide ? lerp(0.052, 0.024, sm(end, 1.34, y)) : lerp(0.04, 0.03, sm(end, 1.36, y)));
  const wr = (y, a) => (tight && lod === 0 ? 0.0035 * Math.sin(y * 72 + 1.5 * Math.sin(a + 1)) * sm(0.9, 1.0, y) * sm(1.34, 1.22, y) : 0);   // creases of a tight sleeve
  const fl = (a, y) => (tight ? 0 : (wide ? 0.012 : 0.007) * (foldAt(lod, a, ph + 1.7) - FOLD_MEAN) * sm(1.38, 1.2, y));
  const R = (a, y) => { const A = arm(Math.max(y, 0.85)), k = e(y), dz = wide ? 1.4 : tight ? 1 : 1.2, s = Math.sin(a), c = Math.cos(a);
    return (1 / Math.hypot(c / (A.rz + k * dz), s / (A.rx + k))) * sm(yT + 0.004, yT - 0.075, y) + wr(y, a) + fl(a, y); };
  const endA = (a) => end + (tight ? 0 : (wide ? 0.035 : 0.02) * Math.sin(a) - 0.01 * Math.cos(2 * a));      // an open sleeve hangs lower on the body side
  const skin = (a, x, y, z) => autoSkin('armL', x, Math.max(y, 0.874), z), u = (a) => a / TAU;
  const cuffH = tight && lod < 2 ? 0.05 : 0, sw = tight ? 0 : wide ? 0.6 : 0.3, nr = Math.max(2, Math.round(len * (tight ? 26 : 20) * [1, 0.45, 0.2][lod]));
  g.mat(CLS.CLOTH, slot, Z.SLEEVE);
  const m = mark(g); wrap(g, { n, cx, rows: rowsN(nr, 1), top: () => yT, bot: (a) => endA(a) + cuffH, r: R, sk: skin, u, sway: (t) => sw * t * t, edge: (y, yb, t, a) => (y - endA(a)) * 250 });
  if (tight && lod < 2) { g.mat(CLS.CLOTH, slot, Z.CUFF);
    wrap(g, { n, cx, rows: lod ? [0, 1] : [0, 0.5, 1, 1.0001], top: () => end + cuffH, bot: () => end, r: (a, y, t) => R(a, y) + (t > 1 ? -0.006 : 0.0015 * t), sk: skin, u, edge: (y) => (y - end) * 250 }); }
  for (let i = from; i < g.nv; i++) g.pos[i * 3 + 2] += arm(Math.max(g.pos[i * 3 + 1], 0.85)).cz;       // the arm is not quite on the axis
  const lm = !tight && lod < 2 ? hemMark(g, m, n, lod ? 1 : 3) : null, nb = g.nv, ib = g.idx.length;      // the inside of an open sleeve
  if (lm) line(g, lm, 0.004);
  g.mirror(from);
  if (lm) line(g, [lm[0] + nb - from, ib], 0.004);
}
