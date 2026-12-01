// A head as a mesh: the grid over the form of head_shape.js (dense where the face needs it), the face uv fixed
// in docs/PEOPLE.md, the weights of the jaw, the parted lips with the dark of the mouth and the teeth behind them.
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { B } from '../skeleton.js';
import { sm, sheet, coarse } from './util.js';
import { REF, NK, FACE0, rowsFor, base, tOfY, features } from './head_shape.js';
import { ears } from './head_ear.js';

export const SKIN_FACE = 1, SKIN_TEETH = 6;                  // material parameter A of skin: the face (B = 1: a man's), teeth
const PI = Math.PI, DX = 0.0035, NC = 14, CORNER = 8;       // central columns every 3.5 mm; the corners of the mouth lie on column +-7
function columns(lod) {
  if (lod === 2) return [-PI, -2.1, -1.2, -0.5, 0, 0.5, 1.2, 2.1, PI];
  const half = [];
  if (lod === 1) half.push(...[0.012, 0.026, 0.04].map((x) => Math.asin(x / 0.094)), 0.75, 1.1, 1.5, 1.95, 2.45, PI);
  else { for (let i = 1; i <= NC; i++) half.push(Math.asin(i * DX / 0.094)); const a0 = half[NC - 1], G = 10.75; for (let i = 1; i <= 16; i++) half.push(a0 + (PI - a0) * (G ** (i / 16) - 1) / (G - 1)); }
  return [...half.slice().reverse().map((a) => -a), 0, ...half];
}
const YS = [
  [1.494, 1.498, 1.5025, 1.507, 1.512, 1.517, 1.522, 1.5265, 1.531, 1.535, 1.539, 1.5435, 1.548, 1.553, 1.558, 1.563, 1.568, 1.573, 1.578, 1.5835, 1.589, 1.595, 1.601, 1.606, 1.6095, 1.6125, 1.615, 1.6175, 1.6205, 1.624, 1.629, 1.634, 1.64, 1.647, 1.656, 1.667, 1.68, 1.693, 1.705, 1.714],
  [1.494, 1.508, 1.528, 1.535, 1.544, 1.563, 1.578, 1.595, 1.611, 1.619, 1.636, 1.655, 1.68, 1.705],
  [1.5, 1.54, 1.578, 1.625, 1.68, 1.708]];
const UNDER = [[0, 0.5, 1, 1.5], [0, 1], [0.3]];
const vOf = (y) => (y < 1.535 ? (y - 1.495) * 6 : y < 1.615 ? 0.24 + (y - 1.535) * 4 : 0.56 + (y - 1.615) * 4.632);
// face uv of a place on the reference head: in front u = 0.5 + x / 0.2; behind the ears it runs on so that nothing is painted twice
function uvOf(xr, yr, a) { const w = 0.385, u = Math.cos(a) >= 0 ? xr / 0.2 : Math.sign(a) * (w + (Math.abs(a) - PI / 2) * 0.35) * Math.min(1, 0.6 + Math.abs(xr) / 0.19); return [0.5 + u, vOf(yr)]; }
// how far a place follows the jaw: below (true) or above the parting of the lips
export function jawW(xr, yr, a, t, below) {
  const front = sm(1.9, 0.9, Math.abs(a)), side = sm(0.016, 0.0245, Math.abs(xr));
  if (t < 2) return front * [0, 0.4, 0.75, 1][Math.min(3, Math.round(t * 2))];
  return front * (below ? 1 - 0.5 * sm(1.522, 1.535, yr) * side : 0.5 * sm(1.575, 1.535, yr) * side);
}
export function buildHead(F, lod) {
  const P = { ...FACE0, ...F }, R = rowsFor(P), g = new SkinGeo(), cols = columns(lod), ts = UNDER[lod].concat(YS[lod].map((y) => tOfY(REF, y)), [NK - 1]);
  const slit = lod === 0 ? UNDER[0].length + YS[0].indexOf(1.535) : -1, mid = (cols.length - 1) / 2;
  g.mat(CLS.SKIN, SLOT.SKIN, SKIN_FACE, P.male ? 1 : 0);
  const r = [0, 0, 0], p = [0, 0, 0], d = [0, 0, 0], lip = [];
  const vert = (i, j, below) => {
    const t = ts[i], a = cols[j]; base(REF, t, a, r); base(R, t, a, p); if (lod < 2 || Math.abs(a) < 0.1) features(P, r[0], r[1], a, d); else d[0] = d[1] = d[2] = 0;
    const wj = jawW(r[0], r[1], a, t, below), uv = uvOf(r[0], r[1], a), x = Math.abs(a) > 3.14 ? 0 : p[0] + d[0]; if (t < 2) uv[1] -= (2 - t) * 0.12;   // under the jaw the chart runs on downwards
    if (i === slit && !below && Math.abs(j - mid) < CORNER) lip.push([x, p[1], p[2] + d[2]]);
    return [x, p[1] + d[1], p[2] + d[2], uv[0], uv[1], wj > 0.004 ? [B.HEAD, 1 - wj, B.JAW, wj] : [B.HEAD, 1]];
  };
  const out = [0, 1.62, 0.01];
  if (slit < 0) sheet(g, ts.length, cols.length, (i, j) => vert(i, j, true), { cap1: [0, 1.7225, 0.012], out });
  else { sheet(g, slit + 1, cols.length, (i, j) => vert(i, j, true), { out }); sheet(g, ts.length - slit, cols.length, (i, j) => vert(i + slit, j, false), { cap1: [0, 1.7225, 0.012], out }); }
  if (lod === 0) mouth(g, lip);
  ears(g, P, lod);
  return coarse(g, lod).normals().finish();
}
// behind the lips: the dark pocket of the mouth (upper half on the head, lower half on the jaw) and two rows of teeth
function mouth(g, lip) {
  const L = lip.filter((_, i) => i % 2 === 0), n = L.length, H = [B.HEAD, 1], J = [B.JAW, 1];
  const rows = [[0.0005, -0.0025, 1, H], [0.008, -0.012, 1, H], [0.011, -0.03, 0.8, H], [-0.015, -0.03, 0.8, J], [-0.009, -0.012, 1, J], [-0.0005, -0.0025, 1, J]];
  g.mat(CLS.MOUTH, SLOT.LIPS);
  sheet(g, rows.length, n, (i, j) => { const [dy, dz, kx, sk] = rows[i], q = L[j]; return [q[0] * kx, q[1] + dy, q[2] + dz, j / (n - 1), i / 5, sk]; }, { out: [0, 1.535, -0.3] });
  g.mat(CLS.SKIN, SLOT.SKIN, SKIN_TEETH, 0);
  for (const [y0, y1, sk] of [[0.0075, -0.0008, H], [-0.0002, -0.008, J]])
    sheet(g, 2, n, (i, j) => { const q = L[j], e = Math.abs(j - (n - 1) / 2) / ((n - 1) / 2); return [q[0] * 0.92, q[1] + (i ? y1 : y0), q[2] - 0.0055 - 0.004 * e * e, j / (n - 1), i, sk]; }, { out: [0, 1.535, -0.3] });
}
