// Arms at pose level: where the chest and shoulders of a pose are, where a freely swinging arm puts its hand,
// and the blend between what the gait gives an arm and what the acts want of it. Mirrors the solver in rig.js.
import { euler, m3, LEN } from '../rig.js';
import { TAU } from './core.js';

const Z3 = [0, 0, 0];
const mixAng = (a, b, k) => { let d = b - a; d -= Math.round(d / TAU) * TAU; return a + d * k; };
// Chest joint and axes (left, up, forward) of a pose, as the solver will place them.
export const CH = { c: [0, 0, 0], l: [0, 0, 0], u: [0, 0, 0], f: [0, 0, 0], wide: 1, s: 1 };
export function chestFrame(p, C = CH) {
  const s = p.s || 1, yaw = p.yaw, lean = p.lean || 0, tw = p.twist || 0, roll = p.roll || 0, ch = p.chest || Z3, g = p.girth || 1;
  euler(yaw + tw, lean, roll); let x = p.x + m3[3] * 0.08 * s, y = p.y + m3[4] * 0.08 * s, z = p.z + m3[5] * 0.08 * s;
  const cyaw = yaw + ch[1], cpit = lean * 0.6 + ch[0], crol = ch[2];
  euler(mixAng(yaw + tw, cyaw, 0.5), (lean + cpit) * 0.5, (roll + crol) * 0.5); x += m3[3] * 0.17 * s; y += m3[4] * 0.17 * s; z += m3[5] * 0.17 * s;
  euler(cyaw, cpit, crol);
  C.c[0] = x; C.c[1] = y; C.c[2] = z; C.l[0] = m3[0]; C.l[1] = m3[1]; C.l[2] = m3[2]; C.u[0] = m3[3]; C.u[1] = m3[4]; C.u[2] = m3[5]; C.f[0] = m3[6]; C.f[1] = m3[7]; C.f[2] = m3[8];
  C.wide = 1 + (g - 1) * 0.6; C.s = s; return C;
}
// A point of the chest frame: l to the figure's left, u up the spine from the chest joint, f forward (metres at s = 1).
export function chestPoint(C, l, u, f, o) { const s = C.s; o[0] = C.c[0] + (C.l[0] * l + C.u[0] * u + C.f[0] * f) * s; o[1] = C.c[1] + (C.l[1] * l + C.u[1] * u + C.f[1] * f) * s; o[2] = C.c[2] + (C.l[2] * l + C.u[2] * u + C.f[2] * f) * s; return o; }
export const shoulder = (C, side, o) => chestPoint(C, (side ? -0.175 : 0.175) * C.wide, 0.2, 0, o);

// Palm form of an arm: palm-centre target p, fingers direction d, palm normal n.
const mk = () => ({ p: [0, 0, 0], d: [0, 0, 1], n: [0, 1, 0], rv: [0, 0, 0] });
const SH = [0, 0, 0];
// Where swing angles [pitch, bend, out] put the hand (chest frame C must be current).
export function swingPalm(C, side, sw, o) {
  const sg = side ? -1 : 1, s = C.s, a = sw[0], q = sw[2] * sg, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(a + sw[1]), sb = Math.sin(a + sw[1]);
  const n1 = 1 / Math.sqrt(1 + q * q * 0.81), n2 = 1 / Math.sqrt(1 + q * q * 0.25), L1 = LEN.uarm * s, L2 = LEN.farm * s + LEN.palm * s;
  const ax = q * 0.9 * n1, ay = -ca * n1, az = sa * n1, bx = q * 0.5 * n2, by = -cb * n2, bz = sb * n2;
  shoulder(C, side, SH);
  for (let i = 0; i < 3; i++) { o.d[i] = C.l[i] * bx + C.u[i] * by + C.f[i] * bz; o.p[i] = SH[i] + (C.l[i] * ax + C.u[i] * ay + C.f[i] * az) * L1 + o.d[i] * L2; o.n[i] = -C.l[i] * sg - C.f[i] * 0.22; }
  return o;
}
// Palm form of what an act wants (a: an arm of the want-record), filling in what it left to the solver.
function wantPalm(C, side, a, o) {
  if (a.on === 1) return swingPalm(C, side, a.a, o);
  const sg = side ? -1 : 1, s = C.s; shoulder(C, side, SH);
  let dx = a.p[0] - SH[0], dy = a.p[1] - SH[1], dz = a.p[2] - SH[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
  if (a.on === 2) { o.p[0] = a.p[0] + dx * LEN.palm * s; o.p[1] = a.p[1] + dy * LEN.palm * s; o.p[2] = a.p[2] + dz * LEN.palm * s; }
  else { o.p[0] = a.p[0]; o.p[1] = a.p[1]; o.p[2] = a.p[2]; }
  if (a.on === 3 && a.hd) { o.d[0] = a.d[0]; o.d[1] = a.d[1]; o.d[2] = a.d[2]; } else { o.d[0] = dx; o.d[1] = dy; o.d[2] = dz; }
  if (a.on === 3 && a.hn) { o.n[0] = a.n[0]; o.n[1] = a.n[1]; o.n[2] = a.n[2]; } else for (let i = 0; i < 3; i++) o.n[i] = -C.l[i] * sg - C.f[i] * 0.22;
  return o;
}
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; };
// Orientation of a hand as a quaternion: Y = fingers d, X = palm normal n made square to it, Z = X x Y.
function quat(d, n, q) {
  const dl = Math.hypot(d[0], d[1], d[2]) || 1, yx = d[0] / dl, yy = d[1] / dl, yz = d[2] / dl, k = n[0] * yx + n[1] * yy + n[2] * yz;
  let xx = n[0] - yx * k, xy = n[1] - yy * k, xz = n[2] - yz * k, xl = Math.hypot(xx, xy, xz);
  if (xl < 1e-4) { xx = yy; xy = -yx; xz = 0; xl = Math.hypot(xx, xy) || 1; if (xl < 1e-4) { xx = 1; xl = 1; } } xx /= xl; xy /= xl; xz /= xl;
  const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx, tr = xx + yy + zz;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q[3] = s / 4; q[0] = (yz - zy) / s; q[1] = (zx - xz) / s; q[2] = (xy - yx) / s; }
  else if (xx > yy && xx > zz) { const s = Math.sqrt(1 + xx - yy - zz) * 2; q[3] = (yz - zy) / s; q[0] = s / 4; q[1] = (yx + xy) / s; q[2] = (zx + xz) / s; }
  else if (yy > zz) { const s = Math.sqrt(1 + yy - xx - zz) * 2; q[3] = (zx - xz) / s; q[0] = (yx + xy) / s; q[1] = s / 4; q[2] = (zy + yz) / s; }
  else { const s = Math.sqrt(1 + zz - xx - yy) * 2; q[3] = (xy - yx) / s; q[0] = (zx + xz) / s; q[1] = (zy + yz) / s; q[2] = s / 4; }
  return q;
}
const QA = [0, 0, 0, 1], QB = [0, 0, 0, 1], QD = [0, 0, 0, 1], RV = [0, 0, 0];
// rotation vector (axis x angle, the angle at most half a turn) of a unit quaternion, and back
function qlog(q, v) { let x = q[0], y = q[1], z = q[2], w = q[3]; if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const l = Math.hypot(x, y, z); if (l < 1e-6) { v[0] = v[1] = v[2] = 0; return v; } const k = 2 * Math.atan2(l, w) / l; v[0] = x * k; v[1] = y * k; v[2] = z * k; return v; }
function qexp(v, q) { const th = Math.hypot(v[0], v[1], v[2]); if (th < 1e-6) { q[0] = q[1] = q[2] = 0; q[3] = 1; return q; } const k = Math.sin(th / 2) / th; q[0] = v[0] * k; q[1] = v[1] * k; q[2] = v[2] * k; q[3] = Math.cos(th / 2); return q; }
const qmul = (a, b, q) => { const x = a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], y = a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], z = a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], w = a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]; q[0] = x; q[1] = y; q[2] = z; q[3] = w; return q; };
const unquat = (q, d, n) => { const x = q[0], y = q[1], z = q[2], w = q[3]; n[0] = 1 - 2 * (y * y + z * z); n[1] = 2 * (x * y + z * w); n[2] = 2 * (x * z - y * w); d[0] = 2 * (x * y - z * w); d[1] = 1 - 2 * (x * x + z * z); d[2] = 2 * (y * z + x * w); };
// The hand in line with the forearm (as a hanging hand is) when its palm is at p.
const RD = [0, 0, 1], RN = [1, 0, 0];
function inLine(side, p, q) {
  const sg = side ? -1 : 1, F = CH.f, L = CH.l, U = CH.u, s = CH.s; shoulder(CH, side, SH);
  // roughly along the forearm: from the shoulder when the arm is out straight, from where a bent elbow hangs (below, outside and
  // a little behind the shoulder) as the hand comes in close. Rough on purpose: it has no place where it swings round suddenly.
  const dx = p[0] - SH[0], dy = p[1] - SH[1], dz = p[2] - SH[2], fold = Math.max(0, Math.min(1, (0.56 * s - Math.hypot(dx, dy, dz)) / (0.3 * s))), k = fold * fold * (3 - 2 * fold) * LEN.uarm * s;
  RD[0] = dx - (-U[0] * 0.8 + L[0] * sg * 0.5 - F[0] * 0.33) * k; RD[1] = dy - (-U[1] * 0.8 + L[1] * sg * 0.5 - F[1] * 0.33) * k; RD[2] = dz - (-U[2] * 0.8 + L[2] * sg * 0.5 - F[2] * 0.33) * k; norm(RD);
  // the palm: as it faces with the forearm held forward and down (to the mid-line), carried round by the shortest turn from there
  // to where the forearm points - smooth everywhere but up and back over the shoulder, where a hand is not while it blends
  const bx = (F[0] - U[0]) * 0.7071, by = (F[1] - U[1]) * 0.7071, bz = (F[2] - U[2]) * 0.7071;
  const c = Math.max(-0.97, bx * RD[0] + by * RD[1] + bz * RD[2]), kx = by * RD[2] - bz * RD[1], ky = bz * RD[0] - bx * RD[2], kz = bx * RD[1] - by * RD[0];
  const vx = -CH.l[0] * sg, vy = -CH.l[1] * sg, vz = -CH.l[2] * sg, ax = ky * vz - kz * vy, ay = kz * vx - kx * vz, az = kx * vy - ky * vx, m = 1 / (1 + c);
  RN[0] = vx + ax + (ky * az - kz * ay) * m; RN[1] = vy + ay + (kz * ax - kx * az) * m; RN[2] = vz + az + (kx * ay - ky * ax) * m; return quat(RD, RN, q);
}
// Move the palm p towards b by e as an arm does: round the shoulder (direction and reach blended apart), not straight
// through the body; a long way round goes by the outside and the front (which also keeps clear of the direction in which
// the solver's elbow is undecided: up, forward and inward of the shoulder).
function swingTo(side, p, b, e) {
  shoulder(CH, side, SH); const sg = side ? -1 : 1, F = [CH.f[0] * 0.6 + CH.l[0] * sg * 0.8, CH.f[1] * 0.6 + CH.l[1] * sg * 0.8, CH.f[2] * 0.6 + CH.l[2] * sg * 0.8];   // out and forward: the way a hand goes up
  let ax = p[0] - SH[0], ay = p[1] - SH[1], az = p[2] - SH[2], bx = b[0] - SH[0], by = b[1] - SH[1], bz = b[2] - SH[2]; const ra = Math.hypot(ax, ay, az) || 1e-4, rb = Math.hypot(bx, by, bz) || 1e-4;
  ax /= ra; ay /= ra; az /= ra; bx /= rb; by /= rb; bz /= rb; const c = ax * bx + ay * by + az * bz, bow = Math.min(1, Math.max(0, 0.5 - c) / 1.5) * 3.6 * e * (1 - e);
  let x = ax + (bx - ax) * e + F[0] * bow, y = ay + (by - ay) * e + F[1] * bow, z = az + (bz - az) * e + F[2] * bow; const l = Math.hypot(x, y, z) || 1, r = ra + (rb - ra) * e;
  p[0] = SH[0] + x / l * r; p[1] = SH[1] + y / l * r; p[2] = SH[2] + z / l * r;
}
// The turn of the wrist of a hand P { p, d, n }: its orientation relative to a hand lying in line with the forearm at the same
// place, as a rotation vector. Blending hands means blending these (and moving the palm round the shoulder): the hand keeps its
// place on the forearm all the way, a hanging hand and a raised one never fight, and the mix of several acts does not depend
// on any way round between them.
function wristOf(side, P, v) { const inv = inLine(side, P.p, QD); inv[0] = -inv[0]; inv[1] = -inv[1]; inv[2] = -inv[2]; return qlog(qmul(inv, quat(P.d, P.n, QA), QB), v); }
function reach(side, cur, T, e) { wristOf(side, T, RV); swingTo(side, cur.p, T.p, e); cur.rv[0] += (RV[0] - cur.rv[0]) * e; cur.rv[1] += (RV[1] - cur.rv[1]) * e; cur.rv[2] += (RV[2] - cur.rv[2]) * e; }
const T1 = mk(), ANG = [0, 0, 0], LEG = { on: 3, p: null, d: null, n: null, hd: false, hn: false };

// Compose one arm. `list`: controllers in order (each with .e weight 0..1 and .want); `out`: a persistent
// { p, dir, n, P, D, N } owned by the driver. Writes swing / arm / hand of pose p for that side.
export function composeArm(p, side, list, out, g, stale) {
  const sw = side ? p.swingR : p.swingL, hand0 = side ? p.handR : p.handL, arm0 = side ? p.armR : p.armL;
  let kind = 0, cur = out.cur, framed = false, full = null, ikw = 0;
  ANG[0] = sw[0]; ANG[1] = sw[1]; ANG[2] = sw[2];
  const frame = () => { if (!framed) { chestFrame(p); framed = true; } };
  const toPalm = () => {                                          // bring the running state into palm form
    if (kind === 3) return; frame();
    if (kind === 0) swingPalm(CH, side, ANG, cur);
    else if (kind === 1) { LEG.on = hand0 && hand0.p ? 3 : 2; LEG.p = hand0 && hand0.p ? hand0.p : arm0; LEG.hd = !!(hand0 && hand0.dir); LEG.hn = !!(hand0 && hand0.n); LEG.d = hand0 && hand0.dir; LEG.n = hand0 && hand0.n; wantPalm(CH, side, LEG, cur); }
    else wantPalm(CH, side, full, cur);
    kind = 3; full = null; wristOf(side, cur, cur.rv);
  };
  if ((hand0 && hand0.p) || arm0) { kind = 1; ikw = 1; }          // a target set directly on the gait by older code
  for (let i = 0; i < list.length; i++) {
    const c = list[i], a = c.want.arms[side], e = c.e * a.k; if (!a.on || e <= 0) continue;
    if (a.on === 1) { ANG[0] += (a.a[0] - ANG[0]) * e; ANG[1] += (a.a[1] - ANG[1]) * e; ANG[2] += (a.a[2] - ANG[2]) * e; if (kind === 0) continue; }
    else { if (e >= 0.999) { kind = 2; full = a; ikw = 1; continue; } ikw = 1 - (1 - ikw) * (1 - e); }   // wholly this act's target: hand it to the solver as it is
    toPalm(); wantPalm(CH, side, a, T1);
    reach(side, cur, T1, e);
    if (a.on === 1 && ikw < 1) {                                    // swing angles laid over a target that is itself fading: as it goes, come back to the plain swing
      swingPalm(CH, side, ANG, T1); reach(side, cur, T1, 1 - ikw);
    }
  }
  const H = out.h, gx = g.x - out.gx, gz = g.z - out.gz; out.gx = g.x; out.gz = g.z;
  if (kind === 0) { sw[0] = ANG[0]; sw[1] = ANG[1]; sw[2] = ANG[2]; return; }
  if (kind === 1) return;
  if (kind === 3) unquat(qmul(inLine(side, cur.p, QD), qexp(cur.rv, QA), QB), cur.d, cur.n);
  const wristT = kind === 2 && full.on === 2, T = kind === 2 ? full.p : cur.p, ref = wristT ? (side ? p.wR : p.wL) : (side ? p.pR : p.pL);
  let P = T;
  if (ref && !stale) {                                              // no hand moves faster than a hand can: a jump in a target becomes a quick move
    const dx = T[0] - ref[0] - gx, dy = T[1] - ref[1], dz = T[2] - ref[2] - gz, l = Math.hypot(dx, dy, dz), max = VMAX * (g.dt || 0.0167) * (p.s || 1) + 0.02;
    if (l > max) { const k = max / l; P = out.cp; P[0] = ref[0] + gx + dx * k; P[1] = ref[1] + dy * k; P[2] = ref[2] + gz + dz * k; out.capped++; }
  }
  if (wristT) { if (side) { p.armR = P; p.handR = null; } else { p.armL = P; p.handL = null; } return; }
  if (kind === 2) { H.dir = full.hd ? full.d : null; H.n = full.hn ? full.n : null; } else { H.dir = cur.d; H.n = cur.n; }
  H.p = P; if (side) p.handR = H; else p.handL = H;
}
const VMAX = 11;
export const armOut = () => ({ cur: mk(), h: { p: null, dir: null, n: null }, cp: [0, 0, 0], gx: 0, gz: 0, capped: 0 });
// How far the wrist of a solved pose is turned from a hand lying in line with the forearm (radians): beyond about 2.4 the
// act asks for a hand no wrist gives, and such a hand also blends badly.
const WP = mk();
export function wristTurn(p, side) {
  const c = side ? p.pR : p.pL, m = side ? p.hmR : p.hmL; if (!c || !m) return 0; chestFrame(p);
  for (let i = 0; i < 3; i++) { WP.p[i] = c[i]; WP.d[i] = -m[3 + i]; WP.n[i] = side ? m[i] : -m[i]; } wristOf(side, WP, RV); return Math.hypot(RV[0], RV[1], RV[2]);
}
