// River craft of the Tiber, AD 320: shared hull builders. Pure (Geo only), safe in workers.
//
// Every builder draws into the current local frame of a Geo:
//   origin at the waterline amidships, +x = bow, +y = up, +z = starboard, y = 0 = waterline, metres.
// Options (all optional): { cargo, tint, lod, ... }
//   cargo  barge: 'amphorae' | 'sacks' | 'marble' | 'none'      skiff/ferry: 'none' | 'baskets' | 'amphorae'
//   tint   sRGB hex of the hull planking above the pitch band
//   lod    0 | 'near' = full detail, 1 | 'far' = silhouette only (hull, deck, cabin, mast, cargo mass)
//   fill   barge: 0..1 part of the hold still loaded (default 1);  steer: +1 starboard (default) | -1 port quarter
//   trim   hex of the painted wale;  oars: skiff/ferry - draw the oars shipped inboard (default false)
// Builders: barge (navis caudicaria, 16.4 m), skiff (linter/scapha, 6 m, four oars), ferry (9.6 m, four sweeps),
// oar. Shared parts for other modules: timber, woodTube, ellipsoid, dressel20, quarryBlock, ropeCoil, ribbon.
// The inner bottoms (hold floor, bottom boards) lie above y = 0 so the river surface never shows inside a hull.
// HULL (below) gives the measurements an animation system needs: seats, oarlocks, mast head, helm.
//
// oar(g, len) convention: the oar lies along local x and PIVOTS AT ITS ORIGIN (the thole). The loom
// (handle) runs to x = -OAR_INBOARD*len, the blade tip is at x = +(1-OAR_INBOARD)*len. The blade is
// "square": it lies in the local XY plane (its faces look along +-z), so with +x pointing outboard a
// rotation about Y sweeps the stroke, a rotation about Z dips the blade, a rotation about X feathers it.
import { M, C } from '../core/mats.js';
import { Geo } from '../core/geo.js';

const PITCH = 0x2b2622;                       // pitched bottom and waterline band
export const OAR_INBOARD = 0.27;

// ---- small shared pieces (also used by the port) -------------------------------------------------
// Ellipsoid with correct normals. o: { rot (about Y), segs, rings, y0 (cut-off: lowest latitude -1..1) }
export function ellipsoid(g, cx, cy, cz, rx, ry, rz, o = {}) {
  const segs = o.segs || 6, rings = o.rings || 3, lo = o.y0 ?? -1, rot = o.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot);
  const base = g.nv, a0 = Math.asin(Math.max(-1, Math.min(1, lo)));
  for (let i = 0; i <= rings; i++) {
    const a = a0 + (Math.PI / 2 - a0) * i / rings, ca = Math.cos(a), sa = Math.sin(a);
    for (let s = 0; s <= segs; s++) {
      const b = s / segs * Math.PI * 2, lx = Math.cos(b) * ca, lz = Math.sin(b) * ca;
      const px = lx * rx, pz = lz * rz, nx = lx / rx, nz = lz / rz;
      g.v(cx + px * cr + pz * sr, cy + sa * ry, cz - px * sr + pz * cr, nx * cr + nz * sr, sa / ry, -nx * sr + nz * cr, b * Math.max(rx, rz), a * ry);
    }
  }
  const w = segs + 1;
  for (let i = 0; i < rings; i++) for (let s = 0; s < segs; s++) { const a = base + i * w + s, b = a + 1, c = a + w, d = c + 1; g.tri(a, c, b); g.tri(b, c, d); }
  return g;
}
// Low-polygon Dressel 20 (globular Baetican oil amphora, 0.8 m tall at s = 1). o: { top: draw only above
// the belly, hex, segs, handles (default true), rot, tilt (radians about z, lying on its side at PI/2) }
export function dressel20(g, x, y, z, s = 1, o = {}) {
  const lite = !!o.lite, segs = o.segs || (lite ? 5 : 6), hex = o.hex ?? 0xb98558;
  g.push().translate(x, y, z); if (o.tilt) g.rotZ(o.tilt); if (o.rot) g.rotY(o.rot); g.scale(s);
  g.set(M.TERRACOTTA, hex);
  const prof = o.top ? [[0.3, 0.36], [0.25, 0.56], [0.085, 0.68], [0.075, 0.78], [0.105, 0.8]]
    : lite ? [[0.04, 0], [0.27, 0.2], [0.29, 0.46], [0.09, 0.68], [0.1, 0.8]]
      : [[0.04, 0], [0.22, 0.12], [0.3, 0.36], [0.25, 0.56], [0.085, 0.68], [0.075, 0.78], [0.105, 0.8]];
  g.lathe(prof, { segs });
  if (!lite) { g.set(M.TERRACOTTA, 0x4a3324); g.disc(0, 0.795, 0, 0, 0.08, segs, true); g.set(M.TERRACOTTA, hex); }   // stoppered mouth
  if (o.handles !== false) {
    if (lite) for (const sx of [-1, 1]) g.quad([sx * 0.09, 0.62, -0.03], [sx * 0.09, 0.62, 0.03], [sx * 0.21, 0.77, 0.03], [sx * 0.21, 0.77, -0.03]).quad([sx * 0.21, 0.77, -0.03], [sx * 0.21, 0.77, 0.03], [sx * 0.25, 0.56, 0.03], [sx * 0.25, 0.56, -0.03]);
    else for (const sx of [-1, 1]) g.tube([[sx * 0.075, 0.76, 0], [sx * 0.2, 0.74, 0], [sx * 0.24, 0.58, 0]], 0.026, 3);
  }
  g.pop(); return g;
}
// Coil of rope lying flat: outer radius r, n turns high.
export function ropeCoil(g, x, y, z, r = 0.38, n = 3, hex = 0xa8905c) {
  const rr = 0.045;
  g.set(M.ROPE, hex);
  for (let i = 0; i < n; i++) {
    const ro = r - i * 0.02, y0 = y + i * rr * 1.7;
    g.lathe([[ro - 3 * rr, y0], [ro - 3 * rr, y0 + rr * 1.7], [ro, y0 + rr * 1.7], [ro, y0]].reverse(), { segs: 9, cx: x, cz: z });
  }
  return g;
}
// Ribbon between two polylines A and B (arrays of [x,y,z]); the front faces (B-A) x (along) reversed by flip.
// Smooth along its length. uv: u = distance along A, v = 0 at A .. width at B (plus v0).
export function ribbon(g, A, B, flip = false, v0 = 0, u0 = 0) {
  const n = A.length, base = g.nv; let u = u0;
  for (let i = 0; i < n; i++) {
    const a = A[i], b = B[i], p = A[Math.max(0, i - 1)], q = A[Math.min(n - 1, i + 1)], p2 = B[Math.max(0, i - 1)], q2 = B[Math.min(n - 1, i + 1)];
    const tx = q[0] - p[0] + q2[0] - p2[0], ty = q[1] - p[1] + q2[1] - p2[1], tz = q[2] - p[2] + q2[2] - p2[2];
    const wx = b[0] - a[0], wy = b[1] - a[1], wz = b[2] - a[2];
    let nx = ty * wz - tz * wy, ny = tz * wx - tx * wz, nz = tx * wy - ty * wx;
    if (flip) { nx = -nx; ny = -ny; nz = -nz; }
    if (nx * nx + ny * ny + nz * nz < 1e-14) ny = 1;
    if (i > 0) u += Math.hypot(a[0] - A[i - 1][0], a[1] - A[i - 1][1], a[2] - A[i - 1][2]);
    const w = Math.hypot(wx, wy, wz);
    g.v(a[0], a[1], a[2], nx, ny, nz, u, v0); g.v(b[0], b[1], b[2], nx, ny, nz, u, v0 + w);
  }
  for (let i = 0; i < n - 1; i++) { const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3; if (flip) { g.tri(a, b, c); g.tri(b, d, c); } else { g.tri(a, c, b); g.tri(b, c, d); } }
  return g;
}

// Squared timber: a box whose grain runs along 'axis' ('x' | 'y' | 'z') and which shows no board joints
// (g.box maps WOOD as horizontal planking, wrong for posts, sleepers and beams). skip as in g.box.
export function timber(g, x0, y0, z0, x1, y1, z1, axis = 'x', skip = '') {
  const ax = axis === 'x' ? [0, 1, 2] : axis === 'y' ? [1, 2, 0] : [2, 0, 1], lo = [x0, y0, z0], hi = [x1, y1, z1], nm = 'xyz';
  const P = (a, b, c) => { const o = [0, 0, 0]; o[ax[0]] = a ? hi[ax[0]] : lo[ax[0]]; o[ax[1]] = b ? hi[ax[1]] : lo[ax[1]]; o[ax[2]] = c ? hi[ax[2]] : lo[ax[2]]; return o; };
  const wb = Math.max(1e-3, hi[ax[1]] - lo[ax[1]]), wc = Math.max(1e-3, hi[ax[2]] - lo[ax[2]]), u0 = lo[ax[0]] + (x0 + z0) * 0.37, has = (k, sgn) => skip.includes(nm[ax[k]] + sgn);
  if (!has(2, '+')) g.quad(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1), u0, 0.02, 1, 0.15 / wb);
  if (!has(2, '-')) g.quad(P(0, 1, 0), P(1, 1, 0), P(1, 0, 0), P(0, 0, 0), u0 + 1.3, 0.02, 1, 0.15 / wb);
  if (!has(1, '+')) g.quad(P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0), u0 + 2.1, 0.02, 1, 0.15 / wc);
  if (!has(1, '-')) g.quad(P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1), u0 + 3.7, 0.02, 1, 0.15 / wc);
  if (!has(0, '+')) g.quad(P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1), 0.3, 0.02, 0.3, 0.15 / wc);
  if (!has(0, '-')) g.quad(P(0, 0, 1), P(0, 1, 1), P(0, 1, 0), P(0, 0, 0), 0.7, 0.02, 0.3, 0.15 / wc);
  return g;
}
// Round timber along a path (mast, spar, post): like Geo.tube but with the grain along the path and no joints.
export function woodTube(g, pts, r, segs = 6, r1 = r) {
  const n = pts.length, base = g.nv; let u = pts[0][0] * 0.61 + pts[0][2] * 0.37;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    let ux = 0, uy = 1, uz = 0; if (Math.abs(ty) > 0.95) { ux = 1; uy = 0; }
    let sx = uy * tz - uz * ty, sy = uz * tx - ux * tz, sz = ux * ty - uy * tx; const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
    ux = ty * sz - tz * sy; uy = tz * sx - tx * sz; uz = tx * sy - ty * sx;
    if (i > 0) u += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
    const rr = r + (r1 - r) * i / (n - 1);
    for (let k = 0; k <= segs; k++) {
      const ang = k / segs * Math.PI * 2, c = Math.cos(ang), sn = Math.sin(ang), nx = sx * c + ux * sn, ny = sy * c + uy * sn, nz = sz * c + uz * sn;
      g.v(p[0] + nx * rr, p[1] + ny * rr, p[2] + nz * rr, nx, ny, nz, u, 0.02 + 0.15 * Math.abs(1 - 2 * k / segs));
    }
  }
  const w = segs + 1;
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < segs; k++) { const a = base + i * w + k, b = a + 1, c = a + w, d = c + 1; g.tri(a, b, c); g.tri(b, d, c); }
  return g;
}

// ---- hull lofting ----------------------------------------------------------------------------------
// sp: { L, B (half beam), draft, sheer (freeboard amidships), bowRise, sternRise, endDepth (height of the
// stem line), pk (keel rocker exponent), pBow/pStern, qBow/qStern (plan fullness), nMid, nEnd (section) }
function hullShape(sp) {
  const half = sp.L / 2;
  const S = (t) => sp.sheer + (t > 0 ? sp.bowRise : sp.sternRise) * Math.pow(Math.abs(t), sp.ps || 2.4);
  const B = (t) => { const a = Math.min(1, Math.abs(t)); return sp.B * Math.pow(Math.max(0, 1 - Math.pow(a, t > 0 ? sp.pBow : sp.pStern)), 1 / (t > 0 ? sp.qBow : sp.qStern)); };
  const K = (t) => -sp.draft + (S(t) - sp.endDepth + sp.draft) * Math.pow(Math.min(1, Math.abs(t)), sp.pk);
  const N = (t) => sp.nMid + (sp.nEnd - sp.nMid) * t * t;
  // half-breadth of the outer planking at station t (-1 stern .. +1 bow) and height y
  const Z = (t, y) => {
    const s = S(t), k = K(t); if (y <= k) return 0; const b = B(t); if (y >= s) return b;
    const n = N(t); return b * Math.pow(Math.max(0, 1 - Math.pow((s - y) / (s - k), n)), 1 / n);
  };
  return { sp, half, S, B, K, N, Z };
}
// Station parameters clustered towards the ends, plus exact stations at the given x positions.
function stations(h, nt, xs = []) {
  const ts = [];
  for (let i = 0; i <= nt; i++) { const u = -1 + 2 * i / nt; ts.push(u * (1.5 - 0.5 * u * u)); }
  for (const x of xs) { const t = x / h.half; if (!ts.some((q) => Math.abs(q - t) < 0.012)) ts.push(t); else ts[ts.findIndex((q) => Math.abs(q - t) < 0.012)] = t; }
  ts.sort((a, b) => a - b); ts[0] = -1; ts[ts.length - 1] = 1;
  return ts;
}
// Starboard outer skin as a grid P[i][j] = [x, y, z, u, v]; rows 0..a lie below the band line yb, rows a..a+b above.
function skinRows(h, ts, a, b, yb) {
  const P = []; let u = 0, px = null;
  for (const t of ts) {
    const s = h.S(t), k = h.K(t), bb = h.B(t), n = h.N(t), x = t * h.half, D = Math.max(1e-4, s - k);
    if (px !== null) u += x - px; px = x;
    const pb = Math.acos(Math.pow(Math.min(1, Math.max(0, (s - yb) / D)), n / 2)), row = [];
    for (let j = 0; j <= a + b; j++) {
      const ph = j <= a ? pb * j / a : pb + (Math.PI / 2 - pb) * (j - a) / b;
      row.push([x, s - Math.pow(Math.max(0, Math.cos(ph)), 2 / n) * D, bb * Math.pow(Math.max(0, Math.sin(ph)), 2 / n), u, 0]);
    }
    let v = 0; for (let j = a + b - 1; j >= 0; j--) { v += Math.hypot(row[j][1] - row[j + 1][1], row[j][2] - row[j + 1][2]); row[j][4] = v; }
    P.push(row);
  }
  return P;
}
function gridNormals(P) {
  const ni = P.length, nj = P[0].length, N = [];
  for (let i = 0; i < ni; i++) {
    const row = [];
    for (let j = 0; j < nj; j++) {
      const a = P[Math.max(0, i - 1)][j], b = P[Math.min(ni - 1, i + 1)][j], c = P[i][Math.max(0, j - 1)], d = P[i][Math.min(nj - 1, j + 1)];
      const tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], sx = d[0] - c[0], sy = d[1] - c[1], sz = d[2] - c[2];
      let nx = ty * sz - tz * sy, ny = tz * sx - tx * sz, nz = tx * sy - ty * sx;
      if (nx * nx + ny * ny + nz * nz < 1e-14) { nx = 0; ny = -1; nz = 0.2; }
      row.push([nx, ny, nz]);
    }
    N.push(row);
  }
  return N;
}
// Emit rows j0..j1 of a grid; mirror = port side (z negated, facing reversed); inward flips the facing.
function emitGrid(g, P, N, j0, j1, mirror, inward = false) {
  const ni = P.length, nj = j1 - j0 + 1, base = g.nv, sz = mirror ? -1 : 1, sn = inward ? -1 : 1;
  for (let i = 0; i < ni; i++) for (let j = j0; j <= j1; j++) { const p = P[i][j], n = N[i][j]; g.v(p[0], p[1], p[2] * sz, n[0] * sn, n[1] * sn, n[2] * sz * sn, p[3], p[4]); }
  const rev = mirror !== inward;
  for (let i = 0; i < ni - 1; i++) for (let j = 0; j < nj - 1; j++) {
    const a = base + i * nj + j, b = a + nj, c = b + 1, d = a + 1;
    if (rev) { g.tri(a, c, b); g.tri(a, d, c); } else { g.tri(a, b, c); g.tri(a, c, d); }
  }
}
// Outer planking of both sides: pitch below the band line, tinted timber above.
function outerSkin(g, h, ts, a, b, yb, tint) {
  const P = skinRows(h, ts, a, b, yb), N = gridNormals(P);
  for (const mirror of [false, true]) {
    g.set(M.WOOD, PITCH); emitGrid(g, P, N, 0, a, mirror);
    g.set(M.WOOD, tint); emitGrid(g, P, N, a, a + b, mirror);
  }
  return P;
}
// A longitudinal timber of rectangular section following the hull at height yf(t): faces top, outer, bottom
// (and inner if inner = true). zf(t) = outer planking half-breadth there. proud = projection, hgt = depth.
function rail(g, h, ts, yf, zf, proud, hgt, inset = 0, inner = false) {
  for (const s of [1, -1]) {
    const TO = [], BO = [], TI = [], BI = [];
    for (const t of ts) {
      const x = t * h.half, y = yf(t), z = zf(t), zo = z > 1e-3 ? z + proud : 0, zi = Math.max(0, z - inset);
      TO.push([x, y + hgt, s * zo]); BO.push([x, y, s * zo]); TI.push([x, y + hgt, s * zi]); BI.push([x, y, s * zi]);
    }
    ribbon(g, BO, TO, s < 0); ribbon(g, TO, TI, s < 0); ribbon(g, BI, BO, s < 0);
    if (inner) ribbon(g, TI, BI, s < 0);
  }
}
const lodOf = (o) => (o && (o.lod === 1 || o.lod === 'far') ? 1 : 0);

// Flat board in the plane through O spanned by unit vectors d (along) and e (across).
// pts: half outline [[s, halfWidth], ...] along d; thick: full thickness.
function blade(g, O, d, e, pts, thick) {
  const n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]], t = thick / 2;
  const P = (s, w, k) => [O[0] + d[0] * s + e[0] * w + n[0] * k, O[1] + d[1] * s + e[1] * w + n[1] * k, O[2] + d[2] * s + e[2] * w + n[2] * k];
  for (let i = 0; i < pts.length - 1; i++) {
    const [s0, w0] = pts[i], [s1, w1] = pts[i + 1];
    g.quad(P(s0, -w0, t), P(s1, -w1, t), P(s1, w1, t), P(s0, w0, t), s0, 0);
    g.quad(P(s0, w0, -t), P(s1, w1, -t), P(s1, -w1, -t), P(s0, -w0, -t), s0, 0);
    g.quad(P(s0, w0, t), P(s1, w1, t), P(s1, w1, -t), P(s0, w0, -t), s0, 0);
    g.quad(P(s0, -w0, -t), P(s1, -w1, -t), P(s1, -w1, t), P(s0, -w0, t), s0, 0);
  }
  const [sN, wN] = pts[pts.length - 1], [sA, wA] = pts[0];
  g.quad(P(sN, -wN, t), P(sN, -wN, -t), P(sN, wN, -t), P(sN, wN, t));
  g.quad(P(sA, wA, t), P(sA, wA, -t), P(sA, -wA, -t), P(sA, -wA, t));
  return g;
}
// Deck ribbon facing up between half-breadths za(t) and zb(t) (za < zb, both for the starboard side) at yf(t).
function deckStrip(g, h, ts, za, zb, yf, side) {
  const A = [], B = [];
  for (const t of ts) { const x = t * h.half, y = yf(t); A.push([x, y, side * za(t)]); B.push([x, y, side * zb(t)]); }
  return ribbon(g, A, B, side > 0);
}

// ---- navis caudicaria: the towed Tiber barge ------------------------------------------------------------
const BARGE = { L: 16.4, B: 2.55, draft: 0.95, sheer: 1.15, bowRise: 0.7, sternRise: 1.0, endDepth: 0.55, pk: 5,
  pBow: 2.6, pStern: 2.3, qBow: 2, qStern: 2, nMid: 3.4, nEnd: 2.0 };
const BG = (() => {
  const h = hullShape(BARGE), bul = 0.24, th = 0.08, deckY = (t) => h.S(t) - bul;
  const hold = [-3.2, 4.4, 1.5], cabin = [-6.3, -4.0, 1.2], mastX = 5.0, rudX = -6.8;
  const r2 = (v) => Math.round(v * 100) / 100;
  return { h, bul, th, deckY, hold, cabin, mastX, rudX, floorY: 0.06, coamTop: r2(deckY(0) + 0.3), mastTop: r2(deckY(mastX / h.half) + 5.6),
    rudZ: r2(h.B(rudX / h.half) + 0.16), rudY: r2(h.S(rudX / h.half) + 0.02) };
})();

function bargeCargo(g, o, lod) {
  const [hx0, hx1, hw] = BG.hold, fy = BG.floorY, kind = o.cargo || 'amphorae', fill = Math.max(0, Math.min(1, o.fill ?? 1));
  if (kind === 'none' || fill <= 0) return;
  const len = (hx1 - hx0) * fill, xe = hx0 + len;
  if (lod) {
    const top = kind === 'marble' ? fy + 1.3 : BG.deckY(0) + 0.14, hex = kind === 'amphorae' ? 0xa87850 : kind === 'sacks' ? 0xb09a70 : 0xe4e0d6;
    g.set(kind === 'amphorae' ? M.TERRACOTTA : kind === 'sacks' ? M.CLOTH : M.MARBLE, hex).ao(1);
    if (kind === 'marble') g.box(-1.4, fy, -0.7, 1.4, top + 0.6, 0.7, 'y-'); else g.quad([hx0, top, hw], [xe, top, hw], [xe, top, -hw], [hx0, top, -hw]);
    return;
  }
  if (kind === 'amphorae') {
    const sp = 0.62, nx = Math.floor((len - 0.1) / sp), nz = Math.floor((2 * hw - 0.08) / sp), y = fy + 0.01;
    g.ao(0.8);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const off = (i % 2) * 0.5 * sp * 0.6, x = hx0 + 0.36 + i * sp, z = -hw + 0.36 + k * sp + off - 0.09;
      const hh = ((i * 7 + k * 13) % 5), hex = [0xb98558, 0xc08a5a, 0xa87850, 0xb47f52, 0xc5946a][hh];
      dressel20(g, x, y, z, 1, { lite: true, hex, rot: hh * 1.3 });
    }
    g.ao(1);
  } else if (kind === 'sacks') {
    const layers = Math.max(1, Math.round(fill * 3)), top = fy + 0.14 + (layers - 1) * 0.24;
        g.ao(0.9);
    const nx = Math.floor((hx1 - hx0) / 0.78), nz = Math.floor(2 * hw / 0.5);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const j = (i * 5 + k * 3) % 7, x = hx0 + 0.42 + i * 0.775 + (k % 2) * 0.12, z = -hw + 0.27 + k * 0.5;
      g.set(M.CLOTH, [0xb9a57c, 0xad9a72, 0xc2b08a, 0xa8946a][j % 4]);
      ellipsoid(g, x, top + (j % 3) * 0.015, z, 0.4, 0.15, 0.25, { rot: (j - 3) * 0.05 });
    }
    for (let i = 0; i < 9; i++) {                                   // a second, broken layer on top
      const x = hx0 + 1.0 + i * 0.78 + (i % 2) * 0.2, z = ((i * 37) % 5 - 2) * 0.48;
      g.set(M.CLOTH, i % 2 ? 0xb9a57c : 0xc2b08a); ellipsoid(g, x, top + 0.25, z, 0.4, 0.15, 0.25, { rot: 0.4 + i * 0.9 });
    }
    g.ao(1);
  } else if (kind === 'marble') {
    g.set(M.WOOD, 0x5a4630).ao(0.8);
    for (const x of [-1.0, 0, 1.0]) timber(g, x - 0.11, fy, -1.2, x + 0.11, fy + 0.2, 1.2, 'z', 'y-');
    quarryBlock(g, 0, fy + 0.2, 0, 2.9, 1.25, 1.5, { hex: 0xe6e2d8, seed: 3 });
    g.set(M.ROPE, 0x9c8656).ao(1);
    for (const x of [-0.9, 0.9]) g.tube([[x, fy + 0.2, -0.78], [x, fy + 1.47, -0.77], [x, fy + 1.47, 0.77], [x, fy + 0.2, 0.78]], 0.03, 4);
    g.set(M.WOOD, 0x5a4630); for (const s of [-1, 1]) g.box(-1.3, fy, s * 0.95 - 0.12, 1.3, fy + 0.3, s * 0.95 + 0.12, 'y-');   // chocks
  }
}
// Rough-quarried block standing on y: l x hgt x w, with a stepped (unfinished) upper edge and quarry marks.
// o: { hex, mat, seed, mark: painted quarry mark, seal: lead seal, rot }
export function quarryBlock(g, x, y, z, l, hgt, w, o = {}) {
  const mat = o.mat ?? M.MARBLE, hex = o.hex ?? 0xe6e2d8, sd = o.seed || 0, us = 0.42;
  g.push().translate(x, y, z); if (o.rot) g.rotY(o.rot);
  g.set(mat, hex);
  const step = 0.1 + (sd % 3) * 0.05, sx = l * (0.28 + (sd % 4) * 0.08);        // one corner left stepped by the quarrymen
  const x0 = -l / 2, x1 = l / 2, z0 = -w / 2, z1 = w / 2, u0 = 3 + sd * 1.7, v0 = 2.1 + sd * 0.9;
  const Q = (a, b, c, d) => g.quad(a, b, c, d, u0, v0, us, us);
  Q([x0, 0, z1], [x1, 0, z1], [x1, hgt - step, z1], [x0, hgt, z1]); Q([x1, 0, z0], [x0, 0, z0], [x0, hgt, z0], [x1, hgt - step, z0]);
  Q([x1, 0, z1], [x1, 0, z0], [x1, hgt - step, z0], [x1, hgt - step, z1]); Q([x0, 0, z0], [x0, 0, z1], [x0, hgt, z1], [x0, hgt, z0]);
  Q([x0, hgt, z1], [x0 + sx, hgt, z1], [x0 + sx, hgt, z0], [x0, hgt, z0]);
  Q([x0 + sx, hgt - step, z1], [x1, hgt - step, z1], [x1, hgt - step, z0], [x0 + sx, hgt - step, z0]);
  Q([x0 + sx, hgt - step, z1], [x0 + sx, hgt - step, z0], [x0 + sx, hgt, z0], [x0 + sx, hgt, z1]);
  g.tri3([x0, hgt, z1], [x0 + sx, hgt - step, z1], [x0 + sx, hgt, z1]); g.tri3([x0, hgt, z0], [x0 + sx, hgt, z0], [x0 + sx, hgt - step, z0]);
  if (o.mark) { g.set(M.STUCCO, 0x8a2a1c); g.quad([x0 + 0.25, hgt * 0.42, z1 + 0.004], [x0 + 0.25 + Math.min(0.9, l * 0.4), hgt * 0.42, z1 + 0.004], [x0 + 0.25 + Math.min(0.9, l * 0.4), hgt * 0.42 + 0.14, z1 + 0.004], [x0 + 0.25, hgt * 0.42 + 0.14, z1 + 0.004], 0, 3); }
  if (o.seal) { g.set(M.IRON, 0x8a8a86).ao(0.5); g.push().translate(x1 + 0.005, hgt * 0.55, 0).rotZ(-Math.PI / 2); g.cyl(0, 0, 0, 0.045, 0.012, 6, true); g.pop(); g.ao(1); }
  g.pop(); return g;
}

export function barge(g, o = {}) {
  const h = BG.h, lod = lodOf(o), th = BG.th, deckY = BG.deckY, tint = o.tint ?? 0x7a5c3c, trim = o.trim ?? 0x7d3626;
  const [hx0, hx1, hw] = BG.hold, [cx0, cx1, cw] = BG.cabin, sd = o.steer === -1 ? -1 : 1;
  const ts = stations(h, lod ? 8 : 22, lod ? [] : [hx0, hx1]);
  const zIn = (t) => Math.max(0, h.Z(t, deckY(t)) - th), zero = () => 0;
  g.ao(1);
  outerSkin(g, h, ts, lod ? 1 : 3, lod ? 1 : 3, 0.14, tint);
  const dk = 0x8a7250;                                                         // sun-greyed deck planks
  if (lod) {
    g.set(M.WOOD, dk); deckStrip(g, h, ts, (t) => -zIn(t), zIn, deckY, 1);
    g.set(M.WOOD, 0x6e563a); g.box(cx0, deckY(0) - 0.05, -cw, cx1, deckY(0) + 1.75, cw, 'y-');
    g.box(BG.mastX - 0.12, deckY(0), -0.12, BG.mastX + 0.12, BG.mastTop, 0.12, 'y-');
    bargeCargo(g, o, 1); return g;
  }
  const tA = ts.filter((t) => t <= hx0 / h.half + 1e-6), tF = ts.filter((t) => t >= hx1 / h.half - 1e-6), tM = ts.filter((t) => t >= hx0 / h.half - 1e-6 && t <= hx1 / h.half + 1e-6);
  g.set(M.WOOD, dk);
  deckStrip(g, h, tA, (t) => -zIn(t), zIn, deckY, 1); deckStrip(g, h, tF, (t) => -zIn(t), zIn, deckY, 1);
  for (const s of [1, -1]) deckStrip(g, h, tM, () => hw, (t) => Math.max(hw, zIn(t)), deckY, s);
  g.set(M.WOOD, tint).ao(0.8);                                                 // inside of the bulwarks
  for (const s of [1, -1]) {
    const A = [], B = [];
    for (const t of ts) { const x = t * h.half; A.push([x, deckY(t) - 0.02, s * zIn(t)]); B.push([x, h.S(t), s * Math.max(0, h.B(t) - th)]); }
    ribbon(g, A, B, s > 0);
  }
  g.ao(1).set(M.WOOD, 0x5e4630); rail(g, h, ts, (t) => h.S(t) - 0.04, h.B, 0.04, 0.1, th + 0.05, true);        // gunwale
  g.set(M.WOOD, trim); rail(g, h, ts, (t) => h.S(t) - 0.47, (t) => h.Z(t, h.S(t) - 0.4), 0.055, 0.14, 0.03);    // painted wale
  // stem and stern posts: the sternpost rises high and curls forward
  g.set(M.WOOD, 0x5e4630);
  const post = (dir, up, curl) => {
    const pts = [];
    for (const t of [0.9, 0.96, 0.995]) pts.push([dir * t * h.half, h.K(dir * t) - 0.03, 0]);
    const xe = dir * h.half, s1 = h.S(dir);
    pts.push([xe + dir * 0.03, s1 - 0.1, 0], [xe + dir * 0.05, s1 + up * 0.5, 0], [xe - dir * curl * 0.25, s1 + up * 0.85, 0], [xe - dir * curl, s1 + up, 0]);
    woodTube(g, pts, 0.11, 6, 0.075);
    const e = pts[pts.length - 1]; g.sphere(e[0], e[1], e[2], 0.12, 6, 4);
  };
  post(1, 0.55, 0.12); post(-1, 1.5, 0.7);
  // hold: a planked well with a coaming
  const fy = BG.floorY, ct = BG.coamTop, dlo = deckY(0) - 0.06, c = 0.09;
  g.set(M.WOOD, 0x66503a).ao(0.55);
  g.quad([hx0, fy, hw], [hx1, fy, hw], [hx1, fy, -hw], [hx0, fy, -hw]);
  g.quad([hx1, fy, hw], [hx0, fy, hw], [hx0, ct, hw], [hx1, ct, hw]); g.quad([hx0, fy, -hw], [hx1, fy, -hw], [hx1, ct, -hw], [hx0, ct, -hw]);
  g.quad([hx0, fy, hw], [hx0, fy, -hw], [hx0, ct, -hw], [hx0, ct, hw]); g.quad([hx1, fy, -hw], [hx1, fy, hw], [hx1, ct, hw], [hx1, ct, -hw]);
  g.ao(1).set(M.WOOD, 0x5e4630); g.box(hx0 - c, dlo, -hw - c, hx1 + c, ct, hw + c, 'y-y+');
  g.quad([hx0 - c, ct, hw + c], [hx1 + c, ct, hw + c], [hx1 + c, ct, hw], [hx0 - c, ct, hw]); g.quad([hx0 - c, ct, -hw], [hx1 + c, ct, -hw], [hx1 + c, ct, -hw - c], [hx0 - c, ct, -hw - c]);
  g.quad([hx0 - c, ct, hw], [hx0, ct, hw], [hx0, ct, -hw], [hx0 - c, ct, -hw]); g.quad([hx1, ct, hw], [hx1 + c, ct, hw], [hx1 + c, ct, -hw], [hx1, ct, -hw]);
  // cabin aft: plank walls, low arched roof, door facing the hold
  const cb = deckY(cx1 / h.half) - 0.06, cy = deckY(cx0 / h.half) + 1.5, ov = 0.14, rise = 0.32, R = cw + ov;
  g.set(M.WOOD, 0x77603f); g.box(cx0, cb, -cw, cx1, cy, cw, 'y-y+');
  for (let k = 0; k < 6; k++) {
    const za = -R + 2 * R * k / 6, zb = -R + 2 * R * (k + 1) / 6, ya = cy + rise * (1 - (za / R) ** 2), yb = cy + rise * (1 - (zb / R) ** 2);
    g.set(M.WOOD, 0x6a5540); g.quad([cx0 - ov, yb, zb], [cx1 + ov, yb, zb], [cx1 + ov, ya, za], [cx0 - ov, ya, za], 0, k * 0.4);
    g.quad([cx0 - ov, ya - 0.05, za], [cx1 + ov, ya - 0.05, za], [cx1 + ov, yb - 0.05, zb], [cx0 - ov, yb - 0.05, zb]);
    const zc = Math.max(-cw, Math.min(cw, za)), zd = Math.max(-cw, Math.min(cw, zb)), yc = cy + rise * (1 - (zc / R) ** 2) - 0.02, yd = cy + rise * (1 - (zd / R) ** 2) - 0.02;
    g.set(M.WOOD, 0x77603f);
    if (zd > zc) { g.quad([cx1, cy, zd], [cx1, cy, zc], [cx1, yc, zc], [cx1, yd, zd]); g.quad([cx0, cy, zc], [cx0, cy, zd], [cx0, yd, zd], [cx0, yc, zc]); }
  }
  g.set(M.WOOD, 0x4a3828).ao(0.8); g.box(cx1, cb + 0.1, -0.36, cx1 + 0.035, cb + 1.5, 0.36, 'x-');                 // door
  g.set(M.WOOD, 0x5e4630).ao(1); for (const s of [-1, 1]) g.box(cx1, cb + 0.06, s * 0.4 - 0.04, cx1 + 0.06, cb + 1.56, s * 0.4 + 0.04, 'x-');
  g.box(cx1, cb + 1.5, -0.44, cx1 + 0.06, cb + 1.58, 0.44, 'x-');
  g.set(M.IRON, C.iron).ao(0.7); g.sphere(cx1 + 0.05, cb + 0.8, 0.26, 0.025, 5, 3);
  g.set(M.DARK, 0).ao(1); for (const s of [-1, 1]) g.quad([cx0 + 0.9 + (s > 0 ? 0 : 0.5), cb + 0.95, s * (cw + 0.004)], [cx0 + 0.9 + (s > 0 ? 0.5 : 0), cb + 0.95, s * (cw + 0.004)], [cx0 + 0.9 + (s > 0 ? 0.5 : 0), cb + 1.3, s * (cw + 0.004)], [cx0 + 0.9 + (s > 0 ? 0 : 0.5), cb + 1.3, s * (cw + 0.004)]);
  // towing mast with climbing cleats, tabernacle, stays
  const mx = BG.mastX, my = deckY(mx / h.half), mt = BG.mastTop;
  g.set(M.WOOD, 0x6b5136).ao(1); woodTube(g, [[mx, my, 0], [mx, mt, 0]], 0.14, 8, 0.085); g.disc(mx, mt, 0, 0, 0.085, 8, true);
  for (const s of [-1, 1]) timber(g, mx - 0.12, my, s * 0.2 - 0.06, mx + 0.12, my + 0.75, s * 0.2 + 0.06, 'y', 'y-');
  for (let i = 0; i < 6; i++) g.box(mx - 0.05, my + 1.2 + i * 0.6, (i % 2 ? 1 : -1) * 0.13 - 0.09, mx + 0.05, my + 1.26 + i * 0.6, (i % 2 ? 1 : -1) * 0.13 + 0.09);
  g.set(M.IRON, C.iron).ao(0.5); g.cyl(mx, mt - 0.28, 0, 0.105, 0.08, 8, false);
  g.set(M.WOOD, 0x4a3828).ao(1); g.box(mx + 0.08, mt - 0.42, -0.05, mx + 0.24, mt - 0.2, 0.05);                      // tow block
  g.set(M.ROPE, 0x9c8656);
  g.tube([[mx, mt - 0.2, 0], [h.half - 0.05, h.S(1) + 0.18, 0]], 0.016, 3);
  for (const s of [-1, 1]) { const tx = (mx - 1.3) / h.half; g.tube([[mx, mt - 0.22, 0], [mx - 1.3, h.S(tx) + 0.06, s * (h.B(tx) - 0.04)]], 0.016, 3); }
  // bitts, coiled tow rope
  g.set(M.WOOD, 0x5e4630);
  const bx = 6.7, by = deckY(bx / h.half);
  for (const s of [-1, 1]) timber(g, bx - 0.07, by, s * 0.42 - 0.07, bx + 0.07, by + 0.55, s * 0.42 + 0.07, 'y', 'y-');
  timber(g, bx - 0.05, by + 0.36, -0.62, bx + 0.05, by + 0.46, 0.62, 'z');
  const ax = -7.35, ay = deckY(ax / h.half); for (const s of [-1, 1]) timber(g, ax - 0.06, ay, s * 0.5 - 0.06, ax + 0.06, ay + 0.5, s * 0.5 + 0.06, 'y', 'y-');
  ropeCoil(g, 5.9, deckY(5.9 / h.half) + 0.005, -0.75, 0.4, 3);
  // steering oar on the quarter: through-beam, raked shaft, broad blade, tiller
  const rx = BG.rudX, ry = BG.rudY, rz = sd * BG.rudZ;
  g.set(M.WOOD, 0x5e4630); g.box(rx - 0.09, ry - 0.12, Math.min(0, rz), rx + 0.09, ry + 0.04, Math.max(0, rz));
  const top = [rx + 0.42, ry + 1.25, rz], bot = [rx - 0.62, ry - 1.85, rz], dl = Math.hypot(1.04, 3.1), d = [1.04 / dl, 3.1 / dl, 0], e = [d[1], -d[0], 0];
  g.set(M.WOOD, 0x6b5136); woodTube(g, [bot, top], 0.055, 6);
  blade(g, bot, d, e, [[-0.05, 0.14], [0.25, 0.27], [1.15, 0.27], [1.5, 0.07]], 0.045);
  woodTube(g, [top, [top[0] - 0.12, top[1] - 0.04, rz - sd * 0.95]], 0.035, 5);
  g.set(M.ROPE, 0x9c8656); g.tube([[rx - 0.1, ry + 0.06, rz - sd * 0.1], [rx, ry + 0.12, rz + sd * 0.07], [rx + 0.12, ry + 0.06, rz - sd * 0.1]], 0.025, 4);
  bargeCargo(g, o, 0);
  g.ao(1); return g;
}

// ---- open rowing boats: skiff (linter / scapha) and river ferry -------------------------------------------
const SKIFF = { L: 6.0, B: 0.78, draft: 0.16, sheer: 0.46, bowRise: 0.26, sternRise: 0.16, endDepth: 0.3, pk: 3.4,
  pBow: 2.0, pStern: 2.2, qBow: 1.55, qStern: 1.8, nMid: 2.5, nEnd: 1.8 };
const FERRY = { L: 9.6, B: 1.55, draft: 0.24, sheer: 0.66, bowRise: 0.3, sternRise: 0.3, endDepth: 0.4, pk: 3.6,
  pBow: 2.3, pStern: 2.3, qBow: 1.9, qStern: 1.9, nMid: 3.2, nEnd: 2.0 };
function openSpec(sp, th, floorUp, seatDrop, rowX, sternX, bowX) {
  const h = hullShape(sp), r2 = (v) => Math.round(v * 100) / 100, floorY = -sp.draft + floorUp, seatY = sp.sheer - seatDrop;
  const locks = [], seats = [];
  for (const x of rowX) {
    seats.push([x, r2(seatY), 0]);
    const xt = x - 0.36, t = xt / h.half;
    for (const s of [1, -1]) locks.push([r2(xt), r2(h.S(t) + 0.13), r2(s * (h.B(t) - 0.02)), s]);
  }
  seats.push([sternX, r2(seatY), 0], [bowX, r2(seatY), 0]);
  return { h, th, floorY, seatY, rowX, sternX, bowX, locks, seats };
}
const SK = openSpec(SKIFF, 0.035, 0.2, 0.15, [0.75, -0.45], -2.2, 1.9);
const FE = openSpec(FERRY, 0.05, 0.28, 0.2, [1.6, 0.4], -3.7, 3.4);

function openBoat(g, K, o, kind) {
  const h = K.h, lod = lodOf(o), th = K.th, tint = o.tint ?? (kind === 'ferry' ? 0x735838 : 0x84633f), trim = o.trim ?? 0x2f4a5c;
  const ts = stations(h, lod ? 6 : 14, lod ? [] : K.rowX.concat([K.sternX + 0.3, K.bowX - 0.3]));
  g.ao(1);
  outerSkin(g, h, ts, lod ? 1 : 2, lod ? 1 : 3, 0.07, tint);
  if (lod) { g.set(M.WOOD, 0x4a3a2a); deckStrip(g, h, ts, (t) => -Math.max(0, h.B(t) - th), (t) => Math.max(0, h.B(t) - th), (t) => h.S(t) - 0.1, 1); return g; }
  // inner planking from the bottom boards to the sheer, bottom boards
  const y0 = (t) => Math.max(K.floorY, h.K(t) + th), rows = 3, P = [];
  let u = 0, px = null;
  for (const t of ts) {
    const x = t * h.half, ya = y0(t), s = h.S(t), row = []; if (px !== null) u += x - px; px = x;
    for (let j = 0; j <= rows; j++) { const y = ya + (s - ya) * j / rows; row.push([x, y, Math.max(0, h.Z(t, y) - th), u, y]); }
    P.push(row);
  }
  const N = gridNormals(P);
  g.set(M.WOOD, 0x8a6e4a).ao(0.75); emitGrid(g, P, N, 0, rows, false, true); emitGrid(g, P, N, 0, rows, true, true);
  g.set(M.WOOD, 0x7a6244).ao(0.7); deckStrip(g, h, ts, (t) => -Math.max(0, h.Z(t, y0(t)) - th), (t) => Math.max(0, h.Z(t, y0(t)) - th), y0, 1);
  g.ao(1).set(M.WOOD, 0x5e4630); rail(g, h, ts, (t) => h.S(t) - 0.03, h.B, 0.025, 0.07, th + 0.03, true);
  g.set(M.WOOD, trim); rail(g, h, ts, (t) => h.S(t) - 0.2, (t) => h.Z(t, h.S(t) - 0.16), 0.022, 0.07, 0.02);
  // stem and stern posts
  g.set(M.WOOD, 0x5e4630);
  for (const dir of [1, -1]) {
    const xe = dir * h.half, s1 = h.S(dir);
    woodTube(g, [[dir * 0.93 * h.half, h.K(dir * 0.93) - 0.015, 0], [dir * 0.985 * h.half, h.K(dir * 0.985) - 0.015, 0], [xe + dir * 0.02, s1 - 0.12, 0], [xe + dir * 0.03, s1 + (dir > 0 ? 0.22 : 0.12), 0]], 0.045, 5, 0.035);
  }
  // ribs
  const ribW = kind === 'ferry' ? 0.07 : 0.05, nr = kind === 'ferry' ? 11 : 8;
  g.set(M.WOOD, 0x5e4630).ao(0.8);
  for (let r = 0; r < nr; r++) {
    const x = (-0.8 + 1.6 * (r + 0.5) / nr) * h.half, t = x / h.half, ya = y0(t), s = h.S(t) - 0.03;
    for (const sg of [1, -1]) {
      const fa = [], ff = [], ba = [], bf = [];
      for (let j = 0; j <= 3; j++) {
        const y = ya + (s - ya) * j / 3, z = Math.max(0, h.Z(t, y) - th);
        fa.push([x - ribW / 2, y + (j === 0 ? 0.02 : 0), sg * Math.max(0, z - 0.035)]); ff.push([x + ribW / 2, y + (j === 0 ? 0.02 : 0), sg * Math.max(0, z - 0.035)]);
        ba.push([x - ribW / 2, y, sg * (z + 0.01)]); bf.push([x + ribW / 2, y, sg * (z + 0.01)]);
      }
      ribbon(g, fa, ff, sg < 0); ribbon(g, fa, ba, sg > 0); ribbon(g, ff, bf, sg < 0);
    }
  }
  // thwarts, stern sheets, bow platform
  g.set(M.WOOD, 0x8a6e4a).ao(1);
  const ys = K.seatY, zs = (x) => Math.max(0.05, h.Z(x / h.half, ys) - th + 0.012);
  const thw = kind === 'ferry' ? 0.3 : 0.24;
  for (const x of K.rowX.concat(kind === 'ferry' ? [K.sternX + 1.4, K.bowX - 1.0] : [])) timber(g, x - thw / 2, ys - 0.04, -zs(x), x + thw / 2, ys, zs(x), 'z');
  const sheet = (xa, xb) => {
    const A = [], B = [], n = 5;
    for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, z = Math.abs(x) >= h.half - 0.03 ? 0 : zs(x); A.push([x, ys, -z]); B.push([x, ys, z]); }
    ribbon(g, A, B, xb > xa);
    const xe = Math.abs(xa) < Math.abs(xb) ? xa : xb, ze = zs(xe), f = xe > 0 ? -1 : 1;
    if (f > 0) g.quad([xe, ys - 0.05, ze], [xe, ys - 0.05, -ze], [xe, ys, -ze], [xe, ys, ze]); else g.quad([xe, ys - 0.05, -ze], [xe, ys - 0.05, ze], [xe, ys, ze], [xe, ys, -ze]);
  };
  sheet(-h.half + 0.02, K.sternX + 0.3); sheet(K.bowX - 0.3, h.half - 0.02);
  if (kind === 'ferry') for (const s of [1, -1]) {                             // side benches for passengers
    const A = [], B = [];
    for (let i = 0; i <= 6; i++) { const x = -2.2 + 3.0 * i / 6 - 0.2, z = zs(x); A.push([x, ys, s * (z - 0.34)]); B.push([x, ys, s * z]); }
    ribbon(g, A, B, s > 0);
    const C2 = A.map((p) => [p[0], ys - 0.05, p[2]]); ribbon(g, C2, A, s > 0);
  }
  // thole pins on pads, with rope grommets
  for (const [x, y, z, s] of K.locks) {
    g.set(M.WOOD, 0x5e4630); g.box(x - 0.11, y - 0.09, z - 0.045, x + 0.11, y - 0.05, z + 0.045);
    g.cyl(x, y - 0.05, z, 0.017, 0.17, 5, true);
    g.set(M.ROPE, 0x9c8656); g.cyl(x + 0.03, y - 0.04, z, 0.035, 0.03, 5, false);
  }
  // mooring ring on the stem, painter coiled in the bow
  g.set(M.IRON, C.iron).ao(0.5); g.sphere(h.half - 0.12, h.S(0.96) + 0.0, 0, 0.03, 5, 3);
  ropeCoil(g, K.bowX + 0.25, ys + 0.005, 0, 0.2, 2); g.ao(1);
  if (o.oars) for (const s of [1, -1]) for (let k = 0; k < K.rowX.length; k++) {          // oars shipped along the thwarts
    g.push().translate(-0.3 + k * 0.25, ys + 0.03 + k * 0.05, s * (0.16 + k * 0.1)).rotZ(0.02); oar(g, kind === 'ferry' ? 4.2 : 3.1); g.pop();
  }
  if (o.cargo === 'baskets') { for (let i = 0; i < 4; i++) { const x = -1.35 + (i % 2) * 0.42, z = (i < 2 ? -1 : 1) * 0.2; g.set(M.ROPE, 0xa58a5a); g.lathe([[0.15, 0], [0.2, 0.24]], { segs: 7, cx: x, cz: z, cy: K.floorY }); g.set(M.FOOD, i % 2 ? 0x7c8a3a : 0xb04a30); ellipsoid(g, x, K.floorY + 0.2, z, 0.18, 0.08, 0.18, { y0: 0 }); } }
  if (o.cargo === 'amphorae') for (let i = 0; i < 4; i++) dressel20(g, -1.5 + (i % 2) * 0.6, K.floorY + 0.02, (i < 2 ? -1 : 1) * 0.22, 0.85, { rot: i });
  return g;
}
export function skiff(g, o = {}) { return openBoat(g, SK, o, 'skiff'); }
export function ferry(g, o = {}) { return openBoat(g, FE, o, 'ferry'); }

// Single oar pivoting at its origin (see the header for the convention).
export function oar(g, len = 3.1, o = {}) {
  const xi = -OAR_INBOARD * len, xb = (1 - OAR_INBOARD) * len, bl = Math.min(0.95, len * 0.28);
  g.set(M.WOOD, o.tint ?? 0x9a7b52).ao(1); woodTube(g, [[xi + 0.32, 0, 0], [xb - bl, 0, 0]], 0.024, 5, 0.021);
  g.set(M.WOOD, 0x6e5234).ao(0.6); woodTube(g, [[xi, 0, 0], [xi + 0.32, 0, 0]], 0.021, 5);                 // grip darkened by hands
  g.set(M.HIDE, 0x5a4030).ao(1); g.tube([[-0.09, 0, 0], [0.09, 0, 0]], 0.03, 5);                      // leather at the thole
  g.set(M.WOOD, o.tint ?? 0x9a7b52);
  blade(g, [xb - bl, 0, 0], [1, 0, 0], [0, 1, 0], [[0, 0.022], [bl * 0.3, 0.06], [bl * 0.8, 0.075], [bl, 0.04]], 0.018);
  return g;
}

const r2 = (v) => Math.round(v * 100) / 100;
// Measurements for animation systems (boat frame). oarlocks: [x, y, z, side] with side +1 = starboard (+z).
// skiff/ferry seats: the first HULL.x.rowers entries are rowing thwarts (rowers face the stern, -x; each pulls
// the pair of oars pivoted at the two oarlocks 0.36 m aft of the seat), then the stern sheets (helmsman or
// passenger, facing +x), then the bow seat. deckY: the level feet stand on.
export const HULL = {
  barge: { len: BARGE.L, beam: BARGE.B * 2, draft: BARGE.draft, freeboard: BARGE.sheer, deckY: r2(BG.deckY(0)),
    oarlocks: [[BG.rudX, BG.rudY, BG.rudZ, 1]],                        // pivot of the steering oar (mirror z for steer: -1)
    helm: [r2(BG.rudX + 0.3), r2(BG.deckY(BG.rudX / BG.h.half)), 0.35], mastTop: [BG.mastX, BG.mastTop, 0],
    bitts: [[6.7, r2(BG.deckY(6.7 / BG.h.half)), 0], [-7.35, r2(BG.deckY(-7.35 / BG.h.half)), 0]],
    hold: { x0: BG.hold[0], x1: BG.hold[1], halfWidth: BG.hold[2], floorY: BG.floorY, coamingY: BG.coamTop },
    cabin: { x0: BG.cabin[0], x1: BG.cabin[1], halfWidth: BG.cabin[2] },
    crew: [[6.0, r2(BG.deckY(6.0 / BG.h.half)), 0.5], [0.5, r2(BG.deckY(0)), 2.0], [0.5, r2(BG.deckY(0)), -2.0], [-7.0, r2(BG.deckY(-7 / BG.h.half)), -0.2]] },
  skiff: { len: SKIFF.L, beam: SKIFF.B * 2, draft: SKIFF.draft, freeboard: SKIFF.sheer, deckY: r2(SK.floorY), oarLen: 3.1, rowers: 2,
    oarlocks: SK.locks, seats: SK.seats },
  ferry: { len: FERRY.L, beam: FERRY.B * 2, draft: FERRY.draft, freeboard: FERRY.sheer, deckY: r2(FE.floorY), oarLen: 4.2, rowers: 2,
    oarlocks: FE.locks, seats: FE.seats },
};

// Viewer demo (viewer.html?m=boats): the fleet on stocks, 1.5 m above the ground so the bottoms can be inspected.
export function build(ctx) {
  const g = new Geo(), lod = ctx.lod === 'far' ? 1 : 0, y = 1.5;
  const put = (x, z, f) => {
    g.push().translate(x, y, z); f(); g.pop(); g.set(M.WOOD, C.woodDark).ao(1);
    for (const dx of [-2, 2]) g.box(x + dx - 0.1, 0, z - 0.6, x + dx + 0.1, y - 0.2, z + 0.6, 'y-');
  };
  put(0, 0, () => barge(g, { cargo: 'amphorae', lod }));
  put(0, 9, () => barge(g, { cargo: 'marble', lod, tint: 0x6e5a44, trim: 0x2f4a5c, steer: -1 }));
  put(0, -9, () => barge(g, { cargo: 'sacks', lod, tint: 0x84683f, trim: 0x8a6a2a }));
  put(20, 0, () => barge(g, { cargo: 'amphorae', fill: 0.5, lod }));
  put(-14, 4, () => skiff(g, { lod, oars: true }));
  put(-14, -2, () => skiff(g, { lod, cargo: 'baskets', tint: 0x6e5a44 }));
  put(-16, -9, () => ferry(g, { lod, oars: true }));
  if (!lod) { g.push().translate(-14, 1.0, 9); oar(g, 3.1); g.pop(); g.push().translate(-14, 1.0, 10).rotX(Math.PI / 2); oar(g, 4.2); g.pop(); }
  return { near: g, far: g };
}
