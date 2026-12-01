// Pose solver: turns a compact description of a pose into the matrices of the 28 bones (see skeleton.js).
// Analytic: two-bone IK for legs and arms, feet that roll over heel and toe, collar bones that follow the arm,
// hands with a finger curl, a jaw. Nothing is allocated per call. Pure (runs in workers for statues).
import { B, NB, REST, LEN } from './skeleton.js';
export { B, NB, REST, LEN };
export const SLOTS = 32, STRIDE = 12, ROW = SLOTS * STRIDE;    // one figure = 32 slots of 3 x 4 floats (28 bones + 4 spare for per-frame data)
// Per-frame data of a figure lives in the four spare slots of its row; float offsets from the row start:
export const DYN = NB * STRIDE;      // [blink, gazeX, gazeY, jaw,  velX, velZ, stride phase, speed,  fade, breath, emote, seed]

// ---- small 3x3 helpers on the shared scratch matrix m3 (column-major) ----------------------------------
export const m3 = new Float64Array(9);
export function basis(dx, dy, dz, fx, fy, fz) {             // limb pointing along d (rest: -y), forward hint f
  const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; const yx = -dx / l, yy = -dy / l, yz = -dz / l;
  let k = fx * yx + fy * yy + fz * yz; let zx = fx - yx * k, zy = fy - yy * k, zz = fz - yz * k; let zl = Math.sqrt(zx * zx + zy * zy + zz * zz);
  if (zl < 1e-4) { zx = 0; zy = 0; zz = 1; k = zz * yz; zx -= yx * k; zy -= yy * k; zz -= yz * k; zl = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1; }
  zx /= zl; zy /= zl; zz /= zl;
  m3[0] = yy * zz - yz * zy; m3[1] = yz * zx - yx * zz; m3[2] = yx * zy - yy * zx; m3[3] = yx; m3[4] = yy; m3[5] = yz; m3[6] = zx; m3[7] = zy; m3[8] = zz;
}
export function euler(yaw, pitch, roll) {                   // R = Ry(yaw) Rx(pitch) Rz(roll): yaw about y, pitch forward (+ = nose down), roll about z
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  m3[0] = cy * cr + sy * sp * sr; m3[1] = cp * sr; m3[2] = -sy * cr + cy * sp * sr;
  m3[3] = -cy * sr + sy * sp * cr; m3[4] = cp * cr; m3[5] = sy * sr + cy * sp * cr;
  m3[6] = sy * cp; m3[7] = -sp; m3[8] = cy * cp;
}
function rotZ(t) { const c = Math.cos(t), s = Math.sin(t), x0 = m3[0], x1 = m3[1], x2 = m3[2], y0 = m3[3], y1 = m3[4], y2 = m3[5]; m3[0] = x0 * c + y0 * s; m3[1] = x1 * c + y1 * s; m3[2] = x2 * c + y2 * s; m3[3] = y0 * c - x0 * s; m3[4] = y1 * c - x1 * s; m3[5] = y2 * c - x2 * s; }
function rotY(t) { const c = Math.cos(t), s = Math.sin(t), x0 = m3[0], x1 = m3[1], x2 = m3[2], z0 = m3[6], z1 = m3[7], z2 = m3[8]; m3[0] = x0 * c - z0 * s; m3[1] = x1 * c - z1 * s; m3[2] = x2 * c - z2 * s; m3[6] = x0 * s + z0 * c; m3[7] = x1 * s + z1 * c; m3[8] = x2 * s + z2 * c; }
function rotX(t) { const c = Math.cos(t), s = Math.sin(t), y0 = m3[3], y1 = m3[4], y2 = m3[5], z0 = m3[6], z1 = m3[7], z2 = m3[8]; m3[3] = y0 * c + z0 * s; m3[4] = y1 * c + z1 * s; m3[5] = y2 * c + z2 * s; m3[6] = z0 * c - y0 * s; m3[7] = z1 * c - y1 * s; m3[8] = z2 * c - y2 * s; }
// frame from an x axis (collar bone pointing out along x * sg) and an up hint
function basisX(dx, dy, dz, sg, ux, uy, uz) {
  const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; const xx = dx / l * sg, xy = dy / l * sg, xz = dz / l * sg;
  const k = ux * xx + uy * xy + uz * xz; let yx = ux - xx * k, yy = uy - xy * k, yz = uz - xz * k; const yl = Math.sqrt(yx * yx + yy * yy + yz * yz) || 1; yx /= yl; yy /= yl; yz /= yl;
  m3[0] = xx; m3[1] = xy; m3[2] = xz; m3[3] = yx; m3[4] = yy; m3[5] = yz; m3[6] = xy * yz - xz * yy; m3[7] = xz * yx - xx * yz; m3[8] = xx * yy - xy * yx;
}
// M = T(joint) R S T(-rest), stored as three rows of four
function put(out, off, b, jx, jy, jz, sx, sy, sz) {
  const r = REST[b], o = off + b * STRIDE, a0 = m3[0] * sx, a1 = m3[1] * sx, a2 = m3[2] * sx, a3 = m3[3] * sy, a4 = m3[4] * sy, a5 = m3[5] * sy, a6 = m3[6] * sz, a7 = m3[7] * sz, a8 = m3[8] * sz;
  out[o] = a0; out[o + 1] = a3; out[o + 2] = a6; out[o + 3] = jx - (a0 * r[0] + a3 * r[1] + a6 * r[2]);
  out[o + 4] = a1; out[o + 5] = a4; out[o + 6] = a7; out[o + 7] = jy - (a1 * r[0] + a4 * r[1] + a7 * r[2]);
  out[o + 8] = a2; out[o + 9] = a5; out[o + 10] = a8; out[o + 11] = jz - (a2 * r[0] + a5 * r[1] + a8 * r[2]);
}
const tv = (x, y, z, o) => { o[0] = m3[0] * x + m3[3] * y + m3[6] * z; o[1] = m3[1] * x + m3[4] * y + m3[7] * z; o[2] = m3[2] * x + m3[5] * y + m3[8] * z; return o; };
// two-bone IK: root R, target T (clamped to reach, updated in place), lengths a, b, bend hint h; result in out
function ikTo(out, rx, ry, rz, T, a, b, hx, hy, hz) {
  let dx = T[0] - rx, dy = T[1] - ry, dz = T[2] - rz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5; const max = (a + b) * 0.999;
  if (d > max) { const k = max / d; dx *= k; dy *= k; dz *= k; T[0] = rx + dx; T[1] = ry + dy; T[2] = rz + dz; d = max; }
  const min = Math.abs(a - b) + 0.01; if (d < min) d = min;
  const ca = (a * a + d * d - b * b) / (2 * a * d), along = a * ca, perp = a * Math.sqrt(Math.max(0, 1 - ca * ca));
  const dd = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5, ux = dx / dd, uy = dy / dd, uz = dz / dd; const k = hx * ux + hy * uy + hz * uz; const px = hx - ux * k, py = hy - uy * k, pz = hz - uz * k, pl = Math.sqrt(px * px + py * py + pz * pz) || 1;
  out[0] = rx + ux * along + px / pl * perp; out[1] = ry + uy * along + py / pl * perp; out[2] = rz + uz * along + pz / pl * perp; return out;
}
export function ik(rx, ry, rz, T, a, b, hx, hy, hz) { return ikTo([0, 0, 0], rx, ry, rz, T, a, b, hx, hy, hz); }

const v0 = new Float64Array(3), v1 = new Float64Array(3), v2 = new Float64Array(3), cf = new Float64Array(3), cu = new Float64Array(3), cl = new Float64Array(3);
const E = new Float64Array(3), Wt = new Float64Array(3), K = new Float64Array(3), ANK = new Float64Array(3), HM = new Float64Array(9);
const mixAng = (a, b, k) => { let d = b - a; d -= Math.round(d / 6.283185307179586) * 6.283185307179586; return a + d * k; };

// Pose p (world space, metres, radians):
//   x, y, z   pelvis (sacrum) position; yaw (0 faces +z); s: body scale (1 = 1.72 m)
//   lean, roll, twist                pelvis pitch forward, roll, extra yaw
//   chest: [pitch, yaw, roll]        thorax relative to the heading (pitch is added to 0.6 x lean)
//   head: [pitch, yaw], headRoll     head relative to the heading; the neck takes half
//   footL, footR: [x, y, z, pitch, yaw, air]   sole point under the ankle, foot pitch (+ = heel up), heading, 1 if off the ground
//   armL, armR: [x, y, z] | null     wrist target; or
//   handL, handR: { p: [x,y,z] palm-centre target, dir: fingers direction, n: direction the palm faces } (any of them)
//   swingL, swingR: [pitch, bend, out]   used when no target: upper arm swung forward by pitch, elbow bent, lifted outwards
//   gripL, gripR: 0 open .. 1 fist; jaw: 0 shut .. 1 open; sit: knees forward; girth: thickness (1); headK: head size (1)
// Results written back into p: wL, wR (wrists), pL, pR (palm centres), hmL, hmR (hand 3x3, column-major), headPos (between the eyes),
// headM (head 3x3). level: 0 = everything, 1 = no fingers, toes or jaw (for figures further away).
export function solveHuman(out, off, p, level = 0) {
  const s = p.s || 1, yaw = p.yaw, lean = p.lean || 0, g = p.girth || 1, sg_ = s * g, wide = 1 + (g - 1) * 0.6;
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  euler(yaw + (p.twist || 0), lean, p.roll || 0); put(out, off, B.PELVIS, p.x, p.y, p.z, sg_, s, sg_);
  tv(0.095 * s * wide, -0.03 * s, 0, v0); const hLx = p.x + v0[0], hLy = p.y + v0[1], hLz = p.z + v0[2];
  tv(-0.095 * s * wide, -0.03 * s, 0, v0); const hRx = p.x + v0[0], hRy = p.y + v0[1], hRz = p.z + v0[2];
  tv(0, 0.08 * s, 0, v0); const sx = p.x + v0[0], sy = p.y + v0[1], sz = p.z + v0[2];
  const ch = p.chest || ZERO3, cyaw = yaw + ch[1], cpit = lean * 0.6 + ch[0], crol = ch[2];
  euler(mixAng(yaw + (p.twist || 0), cyaw, 0.5), (lean + cpit) * 0.5, ((p.roll || 0) + crol) * 0.5); put(out, off, B.SPINE, sx, sy, sz, sg_, s, sg_);
  tv(0, 0.17 * s, 0, v0); const cx = sx + v0[0], cy = sy + v0[1], cz = sz + v0[2];
  euler(cyaw, cpit, crol); put(out, off, B.CHEST, cx, cy, cz, sg_, s, sg_);
  cl[0] = m3[0]; cl[1] = m3[1]; cl[2] = m3[2]; cu[0] = m3[3]; cu[1] = m3[4]; cu[2] = m3[5]; cf[0] = m3[6]; cf[1] = m3[7]; cf[2] = m3[8];
  // neck, head, jaw
  const hd = p.head || ZERO3, hyaw = yaw + ch[1] * 0.4 + hd[1], hpit = hd[0], hrol = p.headRoll || 0, hk = s * (p.headK || 1);
  const nx = cx + cu[0] * 0.255 * s, ny = cy + cu[1] * 0.255 * s, nz = cz + cu[2] * 0.255 * s;
  euler(mixAng(cyaw, hyaw, 0.5), (cpit + hpit) * 0.5, (crol + hrol) * 0.5); put(out, off, B.NECK, nx, ny, nz, s, s, s);
  tv(0, 0.105 * s, 0.012 * s, v0); const hx = nx + v0[0], hy = ny + v0[1], hz = nz + v0[2];
  euler(hyaw, hpit, hrol); put(out, off, B.HEAD, hx, hy, hz, hk, hk, hk);
  const hp = p.headPos || (p.headPos = [0, 0, 0]); tv(0, 0.06 * hk, 0.01 * hk, v0); hp[0] = hx + v0[0]; hp[1] = hy + v0[1]; hp[2] = hz + v0[2];
  const hM = p.headM || (p.headM = new Float64Array(9)); for (let i = 0; i < 9; i++) hM[i] = m3[i];
  if (level === 0) { tv(0, 0.005 * hk, 0.02 * hk, v0); const jx = hx + v0[0], jy = hy + v0[1], jz = hz + v0[2]; rotX((p.jaw || 0) * 0.3); put(out, off, B.JAW, jx, jy, jz, hk, hk, hk); }
  for (let side = 0; side < 2; side++) {
    const sgn = side ? -1 : 1, UA = side ? B.RUA : B.LUA, FA = side ? B.RFA : B.LFA, HD = side ? B.RHAND : B.LHAND, CL = side ? B.RCLAV : B.LCLAV;
    // ---- arm ----
    let shx = cx + (cl[0] * 0.175 * sgn * wide + cu[0] * 0.2) * s, shy = cy + (cl[1] * 0.175 * sgn * wide + cu[1] * 0.2) * s, shz = cz + (cl[2] * 0.175 * sgn * wide + cu[2] * 0.2) * s;
    const clx = cx + (cl[0] * 0.03 * sgn + cu[0] * 0.2) * s, cly = cy + (cl[1] * 0.03 * sgn + cu[1] * 0.2) * s, clz = cz + (cl[2] * 0.03 * sgn + cu[2] * 0.2) * s;
    const hand = side ? p.handR : p.handL, arm = side ? p.armR : p.armL, L1 = LEN.uarm * s, L2 = LEN.farm * s;
    let hasT = false, hdx = 0, hdy = 0, hdz = 0, hasDir = false;
    if (hand && hand.dir) { const d = hand.dir, l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 1; hdx = d[0] / l; hdy = d[1] / l; hdz = d[2] / l; hasDir = true; }
    if (hand && hand.p) { Wt[0] = hand.p[0]; Wt[1] = hand.p[1]; Wt[2] = hand.p[2]; hasT = true; }
    else if (arm) { Wt[0] = arm[0]; Wt[1] = arm[1]; Wt[2] = arm[2]; hasT = true; }
    let lift = 0, reach = 0;
    if (hasT) {
      if (hand && hand.p) {                                             // the target is the palm: the wrist sits back along the fingers
        if (!hasDir) { const dx = Wt[0] - shx, dy = Wt[1] - shy, dz = Wt[2] - shz, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; hdx = dx / l; hdy = dy / l; hdz = dz / l; }
        Wt[0] -= hdx * LEN.palm * s; Wt[1] -= hdy * LEN.palm * s; Wt[2] -= hdz * LEN.palm * s;
      }
      const up = (Wt[0] - shx) * cu[0] + (Wt[1] - shy) * cu[1] + (Wt[2] - shz) * cu[2], fw = (Wt[0] - shx) * cf[0] + (Wt[1] - shy) * cf[1] + (Wt[2] - shz) * cf[2];
      lift = Math.max(0, Math.min(1, (up + 0.12 * s) / (0.45 * s))); reach = Math.max(0, Math.min(1, (fw - 0.25 * s) / (0.35 * s)));
    } else { const sw = (side ? p.swingR : p.swingL) || SWING0; lift = Math.max(0, Math.min(1, (sw[0] - 1.2) / 1.2 + Math.max(0, sw[2] - 0.5))); }
    if (lift > 0 || reach > 0) { const u = 0.05 * s * lift, f = 0.035 * s * reach, i = -0.02 * s * lift * sgn; shx += cu[0] * u + cf[0] * f + cl[0] * i; shy += cu[1] * u + cf[1] * f + cl[1] * i; shz += cu[2] * u + cf[2] * f + cl[2] * i; }
    basisX(shx - clx, shy - cly, shz - clz, sgn, cu[0], cu[1], cu[2]); put(out, off, CL, clx, cly, clz, s, sg_, sg_);
    if (hasT) ikTo(E, shx, shy, shz, Wt, L1, L2, -cf[0] + cl[0] * sgn * 0.6, -0.8, -cf[2] + cl[2] * sgn * 0.6);
    else {
      const sw = (side ? p.swingR : p.swingL) || SWING0, a = sw[0], bend = sw[1], o = sw[2] * sgn, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(a + bend), sb = Math.sin(a + bend);
      const n1 = 1 / Math.sqrt(1 + o * o * 0.81), n2 = 1 / Math.sqrt(1 + o * o * 0.25), d1x = o * 0.9 * n1, d1y = -ca * n1, d1z = sa * n1, d2x = o * 0.5 * n2, d2y = -cb * n2, d2z = sb * n2;
      E[0] = shx + (cl[0] * d1x + cu[0] * d1y + cf[0] * d1z) * L1; E[1] = shy + (cl[1] * d1x + cu[1] * d1y + cf[1] * d1z) * L1; E[2] = shz + (cl[2] * d1x + cu[2] * d1y + cf[2] * d1z) * L1;
      Wt[0] = E[0] + (cl[0] * d2x + cu[0] * d2y + cf[0] * d2z) * L2; Wt[1] = E[1] + (cl[1] * d2x + cu[1] * d2y + cf[1] * d2z) * L2; Wt[2] = E[2] + (cl[2] * d2x + cu[2] * d2y + cf[2] * d2z) * L2;
    }
    basis(E[0] - shx, E[1] - shy, E[2] - shz, cf[0], cf[1], cf[2]); put(out, off, UA, shx, shy, shz, sg_, s, sg_);
    // hand frame: fingers along dir (default: the forearm), palm facing n (default: towards the body's mid-line)
    const fdx = Wt[0] - E[0], fdy = Wt[1] - E[1], fdz = Wt[2] - E[2];
    if (!hasDir) { const l = Math.sqrt(fdx * fdx + fdy * fdy + fdz * fdz) || 1; hdx = fdx / l; hdy = fdy / l; hdz = fdz / l; }
    let pnx, pny, pnz; const hn = hand && hand.n;
    if (hn) { pnx = hn[0]; pny = hn[1]; pnz = hn[2]; } else { const tw = hasT || (side ? p.swingR : p.swingL) ? 0.22 : 0; pnx = -cl[0] * sgn - cf[0] * tw; pny = -cl[1] * sgn - cf[1] * tw; pnz = -cl[2] * sgn - cf[2] * tw; }   // relaxed: palms to the thighs, turned a little back
    // x axis of the hand = -n for the left hand, +n for the right; z = x cross y
    { const yx = -hdx, yy = -hdy, yz = -hdz; let xx = -pnx * sgn, xy = -pny * sgn, xz = -pnz * sgn; const k = xx * yx + xy * yy + xz * yz; xx -= yx * k; xy -= yy * k; xz -= yz * k; const l = Math.sqrt(xx * xx + xy * xy + xz * xz) || 1; xx /= l; xy /= l; xz /= l;
      HM[0] = xx; HM[1] = xy; HM[2] = xz; HM[3] = yx; HM[4] = yy; HM[5] = yz; HM[6] = xy * yz - xz * yy; HM[7] = xz * yx - xx * yz; HM[8] = xx * yy - xy * yx; }
    // the forearm turns half-way towards the hand
    basis(fdx, fdy, fdz, cf[0] * 0.5 + HM[6] * 0.5, cf[1] * 0.5 + HM[7] * 0.5, cf[2] * 0.5 + HM[8] * 0.5); put(out, off, FA, E[0], E[1], E[2], sg_, s, sg_);
    for (let i = 0; i < 9; i++) m3[i] = HM[i]; put(out, off, HD, Wt[0], Wt[1], Wt[2], s, s, s);
    const wo = side ? (p.wR || (p.wR = [0, 0, 0])) : (p.wL || (p.wL = [0, 0, 0])); wo[0] = Wt[0]; wo[1] = Wt[1]; wo[2] = Wt[2];
    const po = side ? (p.pR || (p.pR = [0, 0, 0])) : (p.pL || (p.pL = [0, 0, 0])), pk = LEN.palm * s, pin = -0.018 * s * sgn;
    po[0] = Wt[0] - HM[3] * pk + HM[0] * pin; po[1] = Wt[1] - HM[4] * pk + HM[1] * pin; po[2] = Wt[2] - HM[5] * pk + HM[2] * pin;
    const hm = side ? (p.hmR || (p.hmR = new Float64Array(9))) : (p.hmL || (p.hmL = new Float64Array(9))); for (let i = 0; i < 9; i++) hm[i] = HM[i];
    if (level === 0) {
      const grip = (side ? p.gripR : p.gripL) ?? 0.18, FG = side ? B.RFING : B.LFING, F2 = side ? B.RFING2 : B.LFING2, TH = side ? B.RTHUMB : B.LTHUMB;
      const kx = Wt[0] - HM[3] * 0.098 * s, ky = Wt[1] - HM[4] * 0.098 * s, kz = Wt[2] - HM[5] * 0.098 * s;
      rotZ(-sgn * grip * 1.35); put(out, off, FG, kx, ky, kz, s, s, s);                       // fingers close towards the palm
      const mx = kx - m3[3] * 0.042 * s, my = ky - m3[4] * 0.042 * s, mz = kz - m3[5] * 0.042 * s;
      rotZ(-sgn * grip * 1.6); put(out, off, F2, mx, my, mz, s, s, s);
      for (let i = 0; i < 9; i++) m3[i] = HM[i]; const tx = Wt[0] - HM[3] * 0.03 * s + HM[6] * 0.028 * s, ty = Wt[1] - HM[4] * 0.03 * s + HM[7] * 0.028 * s, tz = Wt[2] - HM[5] * 0.03 * s + HM[8] * 0.028 * s;
      rotY(-sgn * grip * 0.8); rotZ(-sgn * grip * 0.5); put(out, off, TH, tx, ty, tz, s, s, s);  // the thumb comes across
    }
    // ---- leg ----
    const F = side ? p.footR : p.footL, hipx = side ? hRx : hLx, hipy = side ? hRy : hLy, hipz = side ? hRz : hLz;
    const fyaw = F[4] !== undefined ? F[4] : yaw, fpit = F[3] || 0, air = F[5] || 0, ffx = Math.sin(fyaw), ffz = Math.cos(fyaw);
    euler(fyaw, fpit, 0);
    if (fpit > 0) { const bx = F[0] + ffx * LEN.ball * s, bz = F[2] + ffz * LEN.ball * s; tv(0, LEN.ankle * s, -LEN.ball * s, v0); ANK[0] = bx + v0[0]; ANK[1] = F[1] + v0[1]; ANK[2] = bz + v0[2]; }   // heel up: turn about the ball of the foot
    else { const bx = F[0] - ffx * LEN.heel * s, bz = F[2] - ffz * LEN.heel * s; tv(0, LEN.ankle * s, LEN.heel * s, v0); ANK[0] = bx + v0[0]; ANK[1] = F[1] + v0[1]; ANK[2] = bz + v0[2]; }                 // toes up: turn about the heel
    ikTo(K, hipx, hipy, hipz, ANK, LEN.thigh * s, LEN.shin * s, fx + cl[0] * sgn * 0.12, p.sit ? 0.6 : 0.05, fz + cl[2] * sgn * 0.12);
    basis(K[0] - hipx, K[1] - hipy, K[2] - hipz, fx, 0, fz); put(out, off, side ? B.RTH : B.LTH, hipx, hipy, hipz, sg_, s, sg_);
    basis(ANK[0] - K[0], ANK[1] - K[1], ANK[2] - K[2], ffx * 0.5 + fx * 0.5, 0, ffz * 0.5 + fz * 0.5); put(out, off, side ? B.RSH : B.LSH, K[0], K[1], K[2], sg_, s, sg_);
    euler(fyaw, fpit, 0); put(out, off, side ? B.RFT : B.LFT, ANK[0], ANK[1], ANK[2], s, s, s);
    if (level === 0) { tv(0, -0.055 * s, LEN.ball * s, v0); const tx = ANK[0] + v0[0], ty = ANK[1] + v0[1], tz = ANK[2] + v0[2]; euler(fyaw, fpit > 0 ? fpit * air : fpit, 0); put(out, off, side ? B.RTOE : B.LTOE, tx, ty, tz, s, s, s); }
  }
}
const ZERO3 = [0, 0, 0], SWING0 = [0, 0.2, 0.06];

// Rest pose for a figure standing at (x, y, z) facing yaw: handy for tests, statues and as a starting point.
export function restPose(x = 0, y = 0, z = 0, yaw = 0, s = 1) {
  const c = Math.cos(yaw), sn = Math.sin(yaw), f = (sg) => [x + c * 0.095 * s * sg, y, z - sn * 0.095 * s * sg, 0, yaw, 0];
  return { x, y: y + 0.95 * s, z, yaw, s, lean: 0, roll: 0, twist: 0, chest: [0, 0, 0], head: [0, 0], footL: f(1), footR: f(-1), armL: null, armR: null, swingL: [0, 0, 0], swingR: [0, 0, 0], gripL: 0, gripR: 0, jaw: 0 };
}
