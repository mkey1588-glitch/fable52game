// From a QuadGait to a pose: the body carried over its feet (height, slope, rocking), the swing of the back,
// the nod of the head, tail and ears, feet that break over and fold, and what the animal is doing besides
// walking (g.act: grazing, looking, shaking, a cocked hind leg, sitting, lying, scratching ...).
import { solveQuad } from './qsolve.js';
import { Q } from './qskel.js';
import { m3, euler, DYN } from '../rig.js';
const TAU = Math.PI * 2, sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), sst = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function writeQuad(g, out, off, lod) {
  const sp = g.spec, s = g.s, p = g.pose, F = g.feet, A = g.act, W = g.W, hk = g.hk, ph = g.phase, va = g.va, dt = g.dt || 0.016, R = sp.rest, w = 1 - g.idle;
  const fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), fast = W[1] * 0.03 + W[2] * 0.045 + W[3] * 0.05, mv = sat(va / 0.8);
  // ---- height of shoulders and hips over their feet ----
  let gf = 0, gh = 0, bf = 0, bh = 0, rf = 0, rh = 0;
  for (let i = 0; i < 4; i++) { const f = F[i], y = f.air ? Math.min(f.fy, f.ty) : f.y, b = f.q >= 0 ? Math.sin(Math.PI * f.q) * 0.5 : 0, sg = i & 1 ? -1 : 1; if (i < 2) { gf += y * 0.5; bf += b; rf += y * sg; } else { gh += y * 0.5; bh += b; rh += y * sg; } }
  const half = va * g.duty / g.freq * 0.5 / s, LF = sp.legs[0], LH = sp.legs[2], low0 = Math.max(A.graze, A.drink * 0.6, A.sniff * 0.7);
  const hf = Math.max(half * 0.72, half - 0.075 * sp.h), dropF = Math.min(0.055 * sp.h, Math.max(0, LF.len - Math.sqrt(Math.max(0.04 * sp.h * sp.h, LF.reach * LF.reach * 0.96 - hf * hf)))) + A.lie * (sp.shY - sp.lieF) + low0 * Math.min(sp.grazeGap * 0.8, 0.2 * sp.h) + (A.graze * 0.03 + g.strain * 0.03 * W[0]) * sp.shY;
  const dropH = Math.min(0.055 * sp.h, Math.max(0, LH.len - Math.sqrt(Math.max(0.04 * sp.h * sp.h, LH.reach * LH.reach * 0.96 - half * half)))) + Math.max(A.sit, A.lie) * (sp.hipY - sp.lieH) + g.strain * 0.045 * W[0] * sp.hipY;
  const st = A.startle > 0 ? Math.sin(Math.PI * sat(A.startle)) * 0.07 * sp.h : 0;
  const tF = gf + (sp.shY - dropF - st + (fast * (0.5 - bf) + W[0] * 0.012 * (bf - 0.6) * mv) * sp.h * w) * s, tH = gh + (sp.hipY - dropH - st + (fast * (0.5 - bh) + W[0] * 0.012 * (bh - 0.6) * mv) * sp.h * w) * s;
  if (!(g.shY === g.shY)) { g.shY = tF; g.hipY = tH; }                               // first frame, or just put down somewhere
  const kb = Math.min(1, dt * 16); g.shY += (tF - g.shY) * kb; g.hipY += (tH - g.hipY) * kb;
  // ---- trunk: slope and rocking, the swing of the back, bending into a turn, the gallop's fold and stretch ----
  const zs = R[Q.LF][2], zh = R[Q.LH][2], ys = sp.shY, yh = sp.hipY, wb = (zs - zh) * s;
  const pitch = Math.atan2(ys - yh, zs - zh) - Math.atan2(g.shY - g.hipY, wb) + g.strain * 0.02, roll = Math.atan2(rh + rf, 4 * LH.x * s) * 0.5 - (A.cockK > 0 ? (A.cock & 1 ? -1 : 1) * 0.045 * A.cockK : 0);
  const sway = Math.sin(TAU * (ph - g.td[2]) + 1.1) * W[0] * mv;
  p.yaw = g.yaw; p.s = s; p.pitch = pitch; p.roll = roll + sway * 0.022; p.rollF = -sway * 0.03 + A.shake * Math.sin(g.t * 38) * 0.03;
  p.bend = sway * 0.05 + Math.max(-0.3, Math.min(0.3, g.yawRate * 0.22)) + A.scratch * 0.35 * (A.cock & 1 ? -1 : 1);
  p.arch = (W[3] * 0.17 + W[2] * 0.08) * Math.cos(TAU * (ph - 0.86)) * w + A.sit * 0.12 + A.scratch * 0.2;
  euler(g.yaw, pitch, p.roll);
  const my = (ys + yh) / 2, mz = (zs + zh) / 2, px = R[0][0], py = (R[0][1] - my) * s, pz = (R[0][2] - mz) * s, lead = (0.012 * va * w + mz) * s;
  const ox = g.x + fx * lead, oy = (g.shY + g.hipY) / 2, oz = g.z + fz * lead;
  p.x = ox + m3[3] * py + m3[6] * pz; p.y = oy + m3[4] * py + m3[7] * pz; p.z = oz + m3[5] * py + m3[8] * pz;
  const M = g.mat, by = (0.84 * sp.h - my) * s, bz = -mz * s; for (let i = 0; i < 9; i++) M[i] = m3[i]; M[9] = ox + m3[3] * by + m3[6] * bz; M[10] = oy + m3[4] * by + m3[7] * bz; M[11] = oz + m3[5] * by + m3[8] * bz;
  // ---- neck and head ----
  const lf = g.lead > 0 ? 1 : 0, nod = W[0] * 0.065 * mv * Math.cos(2 * TAU * (ph - g.td[0]) - 0.9) + W[1] * 0.015 * Math.cos(2 * TAU * ph) + (W[2] * 0.09 + W[3] * 0.11) * Math.sin(TAU * (ph - g.td[lf]) + 0.5);
  const low = Math.max(A.graze, A.drink * 0.8, A.sniff * 0.9), reach = sp.graze * low;
  const carry = (W[3] * 0.15 + W[2] * 0.08) * w + g.strain * (0.3 * (W[0] + W[1]) + 0.04 * (W[2] + W[3])) + g.headK - Math.min(0, pitch) * 0.55 * (A.sit + A.lie > 0.1 ? 1 : 0.25) + A.lie * 0.25 - sat(A.startle * 2) * 0.28 - A.lookP;
  const shake = A.shake * Math.sin(g.t * 26);
  p.neck[0] = (carry + nod * w) * (1 - low) + reach; p.neck[1] = A.look * 0.55 + A.scratch * 0.5 * (A.cock & 1 ? -1 : 1) + A.sniff * Math.sin(g.t * 1.7 + g.seed * 9) * 0.3; p.neck[2] = shake * 0.12;
  p.head[0] = -(carry * 0.75 + nod * 0.5 * w) * (1 - low) - reach * 0.3 + A.drink * 0.12 + A.scratch * 0.3; p.head[1] = A.look * 0.45 + shake * 0.22; p.head[2] = shake * 0.3 + A.scratch * 0.5 * (A.cock & 1 ? -1 : 1);
  p.jaw = A.chew > 0 ? A.chew * (0.3 + 0.3 * Math.sin(g.t * 7.5 + g.seed * 6)) : A.pant ? A.pant * (0.55 + 0.1 * Math.sin(g.t * 16)) : 0;
  const eb = W[3] * 0.55 * w + sat(A.startle) * -0.2 + A.shake * 0.5;
  p.earL[0] = A.earL[0]; p.earL[1] = A.earL[1] + eb; p.earR[0] = A.earR[0]; p.earR[1] = A.earR[1] + eb;
  // ---- tail: carried out at speed, swinging with the quarters, swishing at flies ----
  const sw = A.swish, T = p.tail, ts = g.t * 8.5 + g.seed * 20, wag = A.wag || 0;
  T[0] = 0.04 + (W[1] * 0.2 + (W[2] + W[3]) * 0.75) * w + A.tailUp + sat(A.startle * 2) * 0.5 + wag * 0.3;
  T[1] = sway * 0.04 + sw * 0.4 * Math.sin(ts) + wag * 0.5 * Math.sin(g.t * 22); T[2] = sway * 0.08 + sw * 0.7 * Math.sin(ts - 0.9) + wag * 0.8 * Math.sin(g.t * 22 - 0.7); T[3] = sway * 0.12 + sw * 0.95 * Math.sin(ts - 1.8) + wag * 1.0 * Math.sin(g.t * 22 - 1.4);
  // ---- feet: the heel rises as the hoof breaks over, the leg folds in the air, the toe comes down first on a slope ----
  for (let i = 0; i < 4; i++) {
    const f = F[i]; let pit = pitch * 0.9, flex = 0;
    if (f.air) { const u = f.u, k = Math.min(1, f.lift / (0.065 * hk * s)); pit += (0.55 * (1 - u) * (1 - u) * (1 - u) + 1.05 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (1 - u * 0.8) - 0.16 * sst(0.75, 1, u)) * Math.min(1.2, 0.5 + 0.5 * k); flex = g.flexK * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.9)), 1.2) * Math.min(1, k); }
    else if (f.q >= 0 && w > 0) pit += (f.q < 0.1 ? -0.14 * (1 - f.q / 0.1) : f.q > 0.76 ? 0.55 * ((f.q - 0.76) / 0.24) ** 2 : 0) * mv * w;
    if (A.cock === i) pit += 0.85 * A.cockK;
    f.pitch = pit; f.flex = flex;
  }
  if (A.scratch > 0.05 && A.cock > 1) scratchFoot(g, F[A.cock], out, off);
  solveQuad(out, off, p, sp);
  const o = off + DYN; out[o] = 0; out[o + 1] = 0; out[o + 2] = 0; out[o + 3] = p.jaw; out[o + 4] = g.vx; out[o + 5] = g.vz; out[o + 6] = ph; out[o + 7] = va * w; out[o + 8] = 1; out[o + 9] = 0; out[o + 10] = 0; out[o + 11] = g.seed;
}
// A dog scratching: the hind foot is brought up to the neck and worked fast (the planted position is kept for afterwards).
function scratchFoot(g, f, out, off) {
  const M = g.mat, sg = g.act.cock & 1 ? -1 : 1, k = g.act.scratch, hk = g.hk * g.s, osc = Math.sin(g.t * 34) * 0.035 * hk, l = sg * 0.2 * hk, u = (0.02 + osc * 0.5) * hk * 2, fw = 0.42 * g.spec.wheel * g.s + osc;
  if (f.sx === undefined || !f.sOn) { f.sx = f.x; f.sy = f.y; f.sz = f.z; f.sOn = true; }
  const tx = M[9] + M[0] * l + M[3] * u + M[6] * fw, ty = M[10] + M[1] * l + M[4] * u + M[7] * fw - 0.1 * hk, tz = M[11] + M[2] * l + M[5] * u + M[8] * fw;
  f.x = f.sx + (tx - f.sx) * k; f.y = f.sy + (ty - f.sy) * k; f.z = f.sz + (tz - f.sz) * k; f.pitch = 0.9 * k; if (k < 0.06) f.sOn = false;
}
