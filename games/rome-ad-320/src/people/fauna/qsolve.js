// Pose solver for quadrupeds: writes the 28 bone matrices of an animal into a row of the figure system
// (three rows of four per bone, as solveHuman does). Analytic, nothing allocated per call.
// Pose p (world, metres, radians):
//   x, y, z      the pelvis joint (sacrum);  yaw (0 faces +z), pitch (+ = forehand lower), roll;  s body scale
//   bend         the spine curved sideways (+ = forehand to the left);  arch: the back rounded, quarters tucked under
//   rollF        extra roll of the forehand;  neck: [lowered, yaw, roll];  head: [pitch, yaw, roll] on the neck
//   jaw 0..1;    earL, earR: [turned outwards, laid back];  tail: [lift, swing1, swing2, swing3]
//   feet[4]      { x, y, z, pitch (+ = heel up, toe down), yaw, flex (fore: knee folded, radians) }   order LF RF LH RH
import { m3, euler, basis } from '../rig.js';
import { Q, LEG } from './qskel.js';
const STR = 12;
let REST = null;
function put(out, off, b, jx, jy, jz, s) {
  const r = REST[b], o = off + b * STR, a0 = m3[0] * s, a1 = m3[1] * s, a2 = m3[2] * s, a3 = m3[3] * s, a4 = m3[4] * s, a5 = m3[5] * s, a6 = m3[6] * s, a7 = m3[7] * s, a8 = m3[8] * s;
  out[o] = a0; out[o + 1] = a3; out[o + 2] = a6; out[o + 3] = jx - (a0 * r[0] + a3 * r[1] + a6 * r[2]);
  out[o + 4] = a1; out[o + 5] = a4; out[o + 6] = a7; out[o + 7] = jy - (a1 * r[0] + a4 * r[1] + a7 * r[2]);
  out[o + 8] = a2; out[o + 9] = a5; out[o + 10] = a8; out[o + 11] = jz - (a2 * r[0] + a5 * r[1] + a8 * r[2]);
}
const rotX = (c, s) => { const y0 = m3[3], y1 = m3[4], y2 = m3[5], z0 = m3[6], z1 = m3[7], z2 = m3[8]; m3[3] = y0 * c + z0 * s; m3[4] = y1 * c + z1 * s; m3[5] = y2 * c + z2 * s; m3[6] = z0 * c - y0 * s; m3[7] = z1 * c - y1 * s; m3[8] = z2 * c - y2 * s; };
const rotZ = (t) => { const c = Math.cos(t), s = Math.sin(t), x0 = m3[0], x1 = m3[1], x2 = m3[2], y0 = m3[3], y1 = m3[4], y2 = m3[5]; m3[0] = x0 * c + y0 * s; m3[1] = x1 * c + y1 * s; m3[2] = x2 * c + y2 * s; m3[3] = y0 * c - x0 * s; m3[4] = y1 * c - x1 * s; m3[5] = y2 * c - x2 * s; };
const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t), x0 = m3[0], x1 = m3[1], x2 = m3[2], z0 = m3[6], z1 = m3[7], z2 = m3[8]; m3[0] = x0 * c - z0 * s; m3[1] = x1 * c - z1 * s; m3[2] = x2 * c - z2 * s; m3[6] = x0 * s + z0 * c; m3[7] = x1 * s + z1 * c; m3[8] = x2 * s + z2 * c; };
const J = new Float64Array(3), PV = new Float64Array(12), CH = new Float64Array(12), ZERO = [0, 0, 0, 0];
let SC = 1;
// joint of bone b from its parent's joint (px, py, pz) and the parent's rotation in m3
const child = (O, b, px, py, pz) => { const o = O[b], x = o[0] * SC, y = o[1] * SC, z = o[2] * SC; J[0] = px + m3[0] * x + m3[3] * y + m3[6] * z; J[1] = py + m3[1] * x + m3[4] * y + m3[7] * z; J[2] = pz + m3[2] * x + m3[5] * y + m3[8] * z; };
const keep = (M, x, y, z) => { for (let i = 0; i < 9; i++) M[i] = m3[i]; M[9] = x; M[10] = y; M[11] = z; };

export function solveQuad(out, off, p, spec) {
  const s = p.s || 1, O = spec.off, yaw = p.yaw, pit = p.pitch || 0, roll = p.roll || 0, bend = p.bend || 0, arch = p.arch || 0; REST = spec.rest; SC = s;
  euler(yaw - bend * 0.5, pit - arch * 0.6, roll); put(out, off, Q.PELVIS, p.x, p.y, p.z, s); keep(PV, p.x, p.y, p.z);
  const tl = p.tail || ZERO; let tx, ty, tz;                         // tail: three bones hanging from the dock
  child(O, Q.TAIL1, p.x, p.y, p.z); tx = J[0]; ty = J[1]; tz = J[2];
  for (let k = 0; k < 3; k++) { if (k) { child(O, Q.TAIL1 + k, tx, ty, tz); tx = J[0]; ty = J[1]; tz = J[2]; } for (let i = 0; i < 9; i++) m3[i] = PV[i]; const li = tl[0] * (k === 0 ? 1 : k === 1 ? 0.75 : 0.5); rotX(Math.cos(li), -Math.sin(li)); rotZ(tl[1 + k]); put(out, off, Q.TAIL1 + k, tx, ty, tz, s); }
  for (let i = 0; i < 9; i++) m3[i] = PV[i];
  child(O, Q.LOIN, p.x, p.y, p.z); const lx = J[0], ly = J[1], lz = J[2];
  euler(yaw, pit - arch * 0.15, roll + (p.rollF || 0) * 0.5); put(out, off, Q.LOIN, lx, ly, lz, s);
  child(O, Q.CHEST, lx, ly, lz); const cx = J[0], cy = J[1], cz = J[2], cyaw = yaw + bend * 0.5, cpit = pit + arch * 0.3, crol = roll + (p.rollF || 0);
  euler(cyaw, cpit, crol); put(out, off, Q.CHEST, cx, cy, cz, s); keep(CH, cx, cy, cz);
  // neck in two pieces, head, jaw, ears
  const nk = p.neck || ZERO, hd = p.head || ZERO;
  child(O, Q.NECK1, cx, cy, cz); let nx = J[0], ny = J[1], nz = J[2];
  euler(cyaw + nk[1] * 0.5, cpit + nk[0] * 0.55, crol + (nk[2] || 0) * 0.5); put(out, off, Q.NECK1, nx, ny, nz, s);
  child(O, Q.NECK2, nx, ny, nz); nx = J[0]; ny = J[1]; nz = J[2];
  euler(cyaw + nk[1], cpit + nk[0], crol + (nk[2] || 0)); put(out, off, Q.NECK2, nx, ny, nz, s);
  child(O, Q.HEAD, nx, ny, nz); const hx = J[0], hy = J[1], hz = J[2];
  euler(cyaw + nk[1] + hd[1], cpit + nk[0] + hd[0], crol + (nk[2] || 0) + (hd[2] || 0)); put(out, off, Q.HEAD, hx, hy, hz, s);
  const H = p.headM || (p.headM = new Float64Array(12)); keep(H, hx, hy, hz);
  child(O, Q.JAW, hx, hy, hz); const jw = (p.jaw || 0) * 0.42; rotX(Math.cos(jw), Math.sin(jw)); put(out, off, Q.JAW, J[0], J[1], J[2], s);
  for (let e = 0; e < 2; e++) { const a = (e ? p.earR : p.earL) || ZERO; for (let i = 0; i < 9; i++) m3[i] = H[i]; child(O, Q.EARL + e, hx, hy, hz); rotX(Math.cos(a[1]), -Math.sin(a[1])); rotY(e ? -a[0] : a[0]); put(out, off, Q.EARL + e, J[0], J[1], J[2], s); }
  // legs
  const fwx = Math.sin(yaw), fwz = Math.cos(yaw);
  for (let i = 0; i < 4; i++) {
    const L = spec.legs[i], F = p.feet[i], B = LEG[i], P = L.hind ? PV : CH, ro = O[B], rx0 = ro[0] * s, ry0 = ro[1] * s, rz0 = ro[2] * s;
    const rx0w = P[9] + P[0] * rx0 + P[3] * ry0 + P[6] * rz0, ry = P[10] + P[1] * rx0 + P[4] * ry0 + P[7] * rz0, rz0w = P[11] + P[2] * rx0 + P[5] * ry0 + P[8] * rz0;
    const fyaw = F.yaw === undefined ? yaw : F.yaw, ffx = Math.sin(fyaw), ffz = Math.cos(fyaw);
    euler(fyaw, F.pitch || 0, 0);                                    // the hoof turns about its ground point; the fetlock rides above it
    let ex = F.x + (m3[3] * L.dy + m3[6] * L.dz) * s, ey = F.y + (m3[4] * L.dy + m3[7] * L.dz) * s, ez = F.z + (m3[5] * L.dy + m3[8] * L.dz) * s;
    let rx = rx0w, rz = rz0w;
    if (!L.hind) { const lim = 0.075 * spec.h * s; let sh = ((ex - rx) * fwx + (ez - rz) * fwz - L.df0 * s) * 0.28; sh = sh > lim ? lim : sh < -lim ? -lim : sh; rx += fwx * sh; rz += fwz * sh; }   // the shoulder blade swings with the leg: the joint rides forward and back on the ribs
    let dx = ex - rx, dy = ey - ry, dz = ez - rz, D = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5;
    const a = L.a * s, b = L.b * s, c = L.c * s; let L2, cK = 1, sK = 0;
    if (L.hind) L2 = b; else { const th = Math.max(0, (F.flex || 0) + L.k0); cK = Math.cos(th); sK = Math.sin(th); L2 = Math.sqrt(b * b + c * c + 2 * b * c * cK); }
    const L1 = L.hind ? L.L1 * s : a, max = (L1 + L2) * 0.9995, min = Math.abs(L1 - L2) + 0.004;
    if (D > max) { const k = max / D; dx *= k; dy *= k; dz *= k; ex = rx + dx; ey = ry + dy; ez = rz + dz; D = max; } else if (D < min) D = min;
    put(out, off, B + 3, ex, ey, ez, s);
    const tX = dx / D, tY = dy / D, tZ = dz / D, hk = fwx * tX + fwz * tZ; let nX = fwx - tX * hk, nY = -tY * hk, nZ = fwz - tZ * hk; const nl = Math.sqrt(nX * nX + nY * nY + nZ * nZ) || 1; nX /= nl; nY /= nl; nZ /= nl;
    let cp = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D); cp = cp > 1 ? 1 : cp < -1 ? -1 : cp; const sp = Math.sqrt(1 - cp * cp);
    let k1x, k1y, k1z, k2x, k2y, k2z;
    if (L.hind) {                                                    // stifle forward, hock back; femur and cannon turn together
      const c1 = cp * L.ce + sp * L.se, s1 = sp * L.ce - cp * L.se, c3 = c1 * L.cd - s1 * L.sd, s3 = s1 * L.cd + c1 * L.sd;
      k1x = rx + (tX * c1 + nX * s1) * a; k1y = ry + (tY * c1 + nY * s1) * a; k1z = rz + (tZ * c1 + nZ * s1) * a;
      k2x = ex - (tX * c3 + nX * s3) * c; k2y = ey - (tY * c3 + nY * s3) * c; k2z = ez - (tZ * c3 + nZ * s3) * c;
    } else {                                                         // elbow back; the knee folds the cannon behind the forearm
      k1x = rx + (tX * cp - nX * sp) * a; k1y = ry + (tY * cp - nY * sp) * a; k1z = rz + (tZ * cp - nZ * sp) * a;
      const wt = (D - a * cp) / L2, wn = a * sp / L2, ce = (b + c * cK) / L2, se = c * sK / L2, c2 = wt * ce - wn * se, s2 = wn * ce + wt * se;
      k2x = k1x + (tX * c2 + nX * s2) * b; k2y = k1y + (tY * c2 + nY * s2) * b; k2z = k1z + (tZ * c2 + nZ * s2) * b;
    }
    basis(k1x - rx, k1y - ry, k1z - rz, fwx, 0, fwz); rotX(L.ca[0], L.sa[0]); put(out, off, B, rx, ry, rz, s);
    basis(k2x - k1x, k2y - k1y, k2z - k1z, fwx, 0, fwz); rotX(L.ca[1], L.sa[1]); put(out, off, B + 1, k1x, k1y, k1z, s);
    basis(ex - k2x, ey - k2y, ez - k2z, ffx, 0, ffz); rotX(L.ca[2], L.sa[2]); put(out, off, B + 2, k2x, k2y, k2z, s);
  }
}
// World position of a rest-pose point carried by bone b of a solved row.
export function boneP(bones, off, b, x, y, z, o) {
  const q = off + b * STR; o[0] = bones[q] * x + bones[q + 1] * y + bones[q + 2] * z + bones[q + 3]; o[1] = bones[q + 4] * x + bones[q + 5] * y + bones[q + 6] * z + bones[q + 7]; o[2] = bones[q + 8] * x + bones[q + 9] * y + bones[q + 10] * z + bones[q + 11]; return o;
}
