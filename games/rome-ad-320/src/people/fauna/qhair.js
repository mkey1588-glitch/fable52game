// Hair: the mane (falling to one side, or short and upright), the forelock, tails of every kind, a goat's beard.
// Hair moves by "sway" (0 at the roots .. 1 at the free ends): the figure shader lets it trail and take the wind. Pure.
import { CLS, SLOT } from '../skin.js';
import { Q } from './qskel.js';
import { tube, bodyRing, ringPoint } from './qmesh.js';
import { coatCls } from './qbody.js';

const P = [0, 0, 0], hash = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
// A sheet of cols x rows vertices from fn(i, j) -> { p, sk, sway }, drawn on both faces.
function sheet(g, cols, rows, fn, uk = 1, vk = 1) {
  const Q0 = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) Q0.push(fn(i, j));
  const at = (i, j) => Q0[Math.max(0, Math.min(rows - 1, j)) * cols + Math.max(0, Math.min(cols - 1, i))].p;
  for (let side = 0; side < 2; side++) {
    const b = g.nv;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const q = Q0[j * cols + i], a = at(i - 1, j), c = at(i + 1, j), d = at(i, j - 1), e = at(i, j + 1), ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = e[0] - d[0], vy = e[1] - d[1], vz = e[2] - d[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = (Math.hypot(nx, ny, nz) || 1) / (side ? -0.0016 : 0.0001);      // the two faces lie a hair apart, so each keeps its own normals
      g.sway(q.sway || 0); g.v(q.p[0] + nx / l, q.p[1] + ny / l, q.p[2] + nz / l, 0, 0, 0, i / (cols - 1) * uk, j / (rows - 1) * vk, q.sk);
    }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = b + j * cols + i, c = a + cols; if (side) g.quad(a, c, c + 1, a + 1); else g.quad(a, a + 1, c + 1, c); }
  }
  g.sway(0);
}
// Walk down the side of a body ring from the back line: the point reached after the distance d (m), pushed out by e.
function down(r, d, sideSign, e, out) {
  let a = 0, len = 0; ringPoint(r, 0, P, e); let px = P[0], py = P[1], pz = P[2];
  while (len < d && a < 2.6) { a += 0.05; ringPoint(r, a * sideSign, P, e); len += Math.hypot(P[0] - px, P[1] - py, P[2] - pz); px = P[0]; py = P[1]; pz = P[2]; }
  out[0] = px; out[1] = py; out[2] = pz; return out;
}
export function hair(g, def, spec, lod) {
  const M = def.mane, k = spec.h / 1.4;
  g.mat(CLS.HAIR, SLOT.HAIR);
  if (M && M.len > 0) {
    const step = lod === 0 ? 0.34 : lod === 1 ? 1 : 2.5, cols = Math.max(2, Math.round((M.to - M.from) / step) + 1), tAt = (i) => M.from + (M.to - M.from) * i / (cols - 1);
    if (M.kind === 'fall') {                                      // long hair lying down the off side of the neck
      const rows = lod === 0 ? 6 : lod === 1 ? 4 : 3;
      sheet(g, cols, rows, (i, j) => { const r = bodyRing(def, tAt(i)), f = j / (rows - 1), L = M.len * (0.8 + 0.4 * hash(i)) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.12 + i / (cols - 1) * 0.95)));
        const o = [0, 0, 0]; if (j === 0) down(r, L * 0.3, 1, 0.012, o); else if (j === 1) ringPoint(r, 0.05, o, 0.014); else down(r, L * (j - 1) / (rows - 2), -1, 0.008 + 0.012 * f, o);   // parted on the crest: a short fall on the near side, the long one on the off side
        return { p: o, sk: r.sk, sway: j === 0 ? 0.12 : j === 1 ? 0 : Math.pow(f, 1.3) * 0.3 }; }, cols * 0.5, 0.3);
    } else {                                                      // hogged or naturally short: a stiff brush along the crest
      sheet(g, cols, 3, (i, j) => { const r = bodyRing(def, tAt(i)), o = [0, 0, 0], end = Math.sin(Math.PI * Math.min(1, 0.1 + i / (cols - 1) * 0.9));
        if (j === 1) ringPoint(r, 0, o, M.len * (0.5 + 0.5 * end) * (0.9 + 0.2 * hash(i))); else ringPoint(r, j ? -0.3 : 0.3, o, -0.002);
        return { p: o, sk: r.sk, sway: j === 1 ? 0.12 : 0 }; }, cols * 0.5, 0.2);
    }
    if (M.forelock > 0 && lod < 2) {                              // forelock: from the poll down between the eyes
      const t0 = def.headFrom - 0.4, dt = M.forelock / (0.09 * k), nc = lod === 0 ? 5 : 3, nr = lod === 0 ? 4 : 2;
      sheet(g, nc, nr, (i, j) => { const f = j / (nr - 1), u = i / (nc - 1) - 0.5, r = bodyRing(def, t0 + dt * f * (1 - 0.5 * Math.abs(u))), o = [0, 0, 0]; ringPoint(r, u * (0.7 - 0.3 * f), o, 0.004 + 0.008 * f);
        return { p: o, sk: [Q.HEAD, 1], sway: f * 0.25 }; }, 2.5, 0.3);
    }
  }
  tail(g, def, spec, lod);
  if (def.beard && lod < 2) {                                     // goat's beard under the chin
    const r = bodyRing(def, def.body.length - 3.2), c = ringPoint(r, Math.PI, [0, 0, 0], -0.004), L = def.beard, sk = [Q.JAW, 0.6, Q.HEAD, 0.4];
    g.mat(CLS.HAIR, SLOT.HAIR);
    const rings = [[0, 0.016], [0.3, 0.02], [0.7, 0.014], [1, 0.003]].map(([f, rr], i) => ({ c: [0, c[1] - L * f, c[2] - L * f * 0.25], sk, v: f, sw: f * 0.7, p: (a, o) => { o[0] = Math.sin(a) * rr * k * 0.7; o[1] = c[1] - L * f; o[2] = c[2] - L * f * 0.25 + Math.cos(a) * rr * k; return o; } }));
    swayTube(g, rings, lod === 0 ? 6 : 4);
  }
}
function swayTube(g, rings, segs, o = {}) {                       // a tube whose sway grows from ring to ring
  const b0 = g.nv; tube(g, rings, segs, { cap1: true, uk: 0.5, ...o });
  for (let i = 0; i < rings.length; i++) for (let s = 0; s <= segs; s++) g.sw[b0 + i * (segs + 1) + s] = rings[i].sw || 0;
  g.sw[g.nv - 1] = rings[rings.length - 1].sw || 0;
}
// Tail styles: radii at the three tail joints (covered with the coat), then the hair beyond: [fraction of len, radius, sway]
const TAILS = {
  full: { r: [0.05, 0.062, 0.068], hairAll: true, ext: [[0.3, 0.07, 0.45], [0.62, 0.06, 0.75], [0.88, 0.036, 0.95], [1, 0.008, 1]] },
  thin: { r: [0.034, 0.036, 0.044], hairAll: true, ext: [[0.3, 0.05, 0.45], [0.65, 0.045, 0.75], [0.9, 0.026, 0.95], [1, 0.006, 1]] },
  tuft: { r: [0.026, 0.019, 0.016], ext: [[0.0, 0.017, 0.2], [0.3, 0.04, 0.5], [0.7, 0.036, 0.8], [1, 0.006, 1]] },
  dog: { r: [0.03, 0.024, 0.017], coat: true, ext: [[0.5, 0.012, 0.15], [1, 0.004, 0.2]] },
  bushy: { r: [0.04, 0.045, 0.04], coat: true, ext: [[0.5, 0.03, 0.2], [1, 0.006, 0.3]] },
  dock: { r: [0.04, 0.036, 0.028], coat: true, ext: [[1, 0.01, 0.2]] },
  curl: { r: [0.014, 0.011, 0.009], coat: true, ext: [[1, 0.004, 0.2]] },
  scut: { r: [0.026, 0.024, 0.018], hairAll: true, ext: [[1, 0.006, 0.3]] },
};
function tail(g, def, spec, lod) {
  const T = def.tail; if (!T) return; const S = TAILS[T.kind], k = spec.h / 1.4, R = spec.rest, J = [R[Q.TAIL1], R[Q.TAIL2], R[Q.TAIL3]], segs = lod === 0 ? 9 : lod === 1 ? 5 : 3;
  const pts = [], add = (y, z, r, sk, sw) => pts.push({ y, z, r: r * k, sk, sw: sw * 0.28 });
  const P0 = R[Q.PELVIS]; add(J[0][1] + (P0[1] - J[0][1]) * 0.35 - 0.03 * k, J[0][2] + (P0[2] - J[0][2]) * 0.35, S.r[0] * 0.8, [Q.PELVIS, 0.7, Q.TAIL1, 0.3], 0);
  add(J[0][1], J[0][2], S.r[0], [Q.TAIL1, 0.8, Q.PELVIS, 0.2], 0); add((J[0][1] + J[1][1]) / 2, (J[0][2] + J[1][2]) / 2, (S.r[0] + S.r[1]) / 2, [Q.TAIL1, 1], 0.03);
  add(J[1][1], J[1][2], S.r[1], [Q.TAIL1, 0.5, Q.TAIL2, 0.5], 0.06); add((J[1][1] + J[2][1]) / 2, (J[1][2] + J[2][2]) / 2, (S.r[1] + S.r[2]) / 2, [Q.TAIL2, 1], 0.1);
  add(J[2][1], J[2][2], S.r[2], [Q.TAIL2, 0.5, Q.TAIL3, 0.5], 0.15);
  const nb = pts.length; let dy = J[2][1] - J[1][1], dz = J[2][2] - J[1][2]; const dl = Math.hypot(dy, dz) || 1; dy /= dl; dz /= dl;
  const hang = T.hang ?? (S.coat ? 0 : 0.75);                    // hair hangs plumb; a coated tail goes on as it began
  let py = J[2][1], pz = J[2][2], pf = 0;
  for (const [f, r, sw] of S.ext) { const st = (f - pf) * T.len, h = Math.min(1, hang * (0.5 + f)); let ey = dy * (1 - h) - h, ez = dz * (1 - h); const el = Math.hypot(ey, ez) || 1; if (f > pf) { py += ey / el * st; pz += ez / el * st; } pf = f; add(py, pz, r, [Q.TAIL3, 1], sw); }
  const use = lod === 2 ? pts.filter((_, i) => i === 1 || i === 3 || i === nb - 1 || i === pts.length - 2 || i === pts.length - 1) : lod === 1 ? pts.filter((_, i) => i % 2 === 1 || i === pts.length - 1) : pts;
  const ring = (q, i, arr) => { const a = arr[Math.max(0, i - 1)], b = arr[Math.min(arr.length - 1, i + 1)]; let ty = b.y - a.y, tz = b.z - a.z; const tl = Math.hypot(ty, tz) || 1; ty /= tl; tz /= tl;
    return { c: [0, q.y, q.z], sk: q.sk, sw: q.sw, v: i * 0.2, p: (an, o) => { const cs = Math.cos(an) * q.r, sn = Math.sin(an) * q.r * 0.9; o[0] = sn; o[1] = q.y + tz * cs; o[2] = q.z - ty * cs; return o; } }; };
  const cut = S.hairAll || S.coat ? 0 : use.findIndex((q) => q.sk[0] === Q.TAIL3 && q.sk[1] === 1);        // where the coated tail ends and the switch begins
  if (cut > 0) { g.mat(coatCls(def), SLOT.SKIN); swayTube(g, use.slice(0, cut + 1).map(ring), segs, { cap1: false }); g.mat(CLS.HAIR, SLOT.HAIR); swayTube(g, use.slice(cut).map(ring), segs); }
  else { if (S.coat) g.mat(coatCls(def), SLOT.SKIN); else g.mat(CLS.HAIR, SLOT.HAIR); swayTube(g, use.map(ring), segs); }
}
