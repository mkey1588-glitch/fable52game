// Statues: the figure model posed once and cast in marble, bronze or gilt bronze as ordinary geometry.
// Pure; runs in the geometry workers. Monuments record where their statues stand (kit3.statue) and the
// manager asks for them at the level of detail the visitor's distance deserves.
import { solveHuman, restPose, ROW, STRIDE } from './rig.js';
import { partMesh, resolveOutfit, hasPart } from './parts.js';
import { CLS, SLOT } from './skin.js';
import { M } from '../core/mats.js';
import './parts_basic.js';
import './body/index.js';
import './garb/index.js';

// ---- poses: functions of a rest pose p standing at the origin facing +z -------------------------------
// Weight on one leg, the other knee eased (contrapposto), then what the arms do.
function contra(p, side = 1) {                    // side 1: weight on the figure's left leg
  const s = p.s, free = side > 0 ? p.footR : p.footL;
  p.x += 0.028 * s * side; p.roll = -0.045 * side; p.chest[2] = 0.05 * side; p.chest[1] = -0.06 * side; p.twist = 0.05 * side;
  free[0] -= 0.035 * s * side; free[2] -= 0.13 * s; free[3] = 0.42; free[4] = -0.22 * side; p.y -= 0.012 * s;
  return p;
}
const lower = { gripL: 0.3, gripR: 0.3 };
export const STATUE_POSES = {
  // a citizen in his toga or cloak: left forearm forward under the folds, right hand lowered with a scroll
  toga: (p) => { contra(p, 1); p.swingL = [0.55, 1.15, 0.12]; p.swingR = [0.12, 0.35, 0.1]; p.head = [0.03, -0.18]; Object.assign(p, lower); p.gripR = 0.75; return p; },
  // heroic: the raised right hand grips a spear or sceptre, the left hangs with a fold of cloak
  hero: (p) => { contra(p, -1); p.swingR = [0.35, 1.75, 0.85]; p.swingL = [-0.1, 0.3, 0.1]; p.head = [-0.06, 0.25]; Object.assign(p, lower); p.gripR = 0.9; return p; },
  // the gesture of address: right arm raised forward
  orator: (p) => { contra(p, 1); p.swingR = [1.35, 0.5, 0.25]; p.swingL = [0.2, 0.9, 0.08]; p.head = [-0.08, -0.1]; p.chest[0] = -0.04; Object.assign(p, lower); p.gripR = 0.05; return p; },
  // a goddess or personification: a sceptre in the raised left, a dish held out in the right
  goddess: (p) => { contra(p, -1); p.swingL = [0.3, 1.6, 0.8]; p.swingR = [0.7, 0.9, 0.1]; p.head = [0.02, 0.12]; Object.assign(p, lower); p.gripL = 0.9; return p; },
  // an athlete or attendant at ease
  ease: (p) => { contra(p, 1); p.swingL = [0.05, 0.25, 0.08]; p.swingR = [-0.05, 0.2, 0.08]; p.head = [0.05, 0.3]; Object.assign(p, lower); return p; },
  // a victory or dancer stepping forward with a wreath held high
  victory: (p) => { const s = p.s; p.footR[2] -= 0.3 * s; p.footR[3] = 0.6; p.footL[2] += 0.12 * s; p.y -= 0.03 * s; p.lean = 0.12; p.swingR = [2.3, 0.4, 0.3]; p.swingL = [-0.5, 0.3, 0.3]; p.head = [-0.15, 0]; Object.assign(p, lower); p.gripR = 0.8; return p; },
};
// What a statue wears, by pose: the first outfit whose parts all exist is used (sculpted parts arrive later).
const OUTFITS = {
  toga: [['head_m2', 'hair_m_fringe', 'neck', 'farms', 'hands', 'shins', 'feet', 'toga'], ['b_head', 'b_hair', 'b_arms', 'b_legs', 'b_gown', 'b_mantle']],
  hero: [['head_m1', 'hair_m_curly', 'neck', 'torso_m', 'uarms', 'farms', 'hands', 'thighs_m', 'shins', 'feet', 'loincloth'], ['b_head', 'b_hair', 'b_arms', 'b_legs', 'b_tunic']],
  orator: [['head_m3', 'hair_m_crop', 'neck', 'farms', 'hands', 'shins', 'feet', 'tunic_knee', 'chlamys'], ['b_head', 'b_hair', 'b_arms', 'b_legs', 'b_tunic_long', 'b_cloak']],
  goddess: [['head_f1', 'hair_f_bun', 'neck', 'farms', 'hands', 'feet', 'tunic_f', 'palla'], ['b_head', 'b_hair', 'b_arms', 'b_legs', 'b_gown', 'b_mantle']],
  ease: [['head_m4', 'hair_m_crop', 'neck', 'torso_m', 'uarms', 'farms', 'hands', 'thighs_m', 'shins', 'feet', 'loincloth'], ['b_head', 'b_hair', 'b_arms', 'b_legs', 'b_tunic']],
  victory: [['head_f2', 'hair_f_bun', 'neck', 'farms', 'hands', 'feet', 'tunic_f'], ['b_head', 'b_hair', 'b_arms', 'b_legs', 'b_gown']],
};
export function statueOutfit(pose) { const opts = OUTFITS[pose] || OUTFITS.toga; for (const o of opts) if (o.every(hasPart)) return o; return opts[opts.length - 1]; }

const bones = new Float32Array(ROW);
// How paint and gilding sat on a statue: tint factors per colour slot, for marble (traces of colour) and metal (none).
const PAINT = { [SLOT.HAIR]: [0.80, 0.70, 0.58], [SLOT.GARMENT]: [0.97, 0.95, 0.92], [SLOT.SECOND]: [0.93, 0.86, 0.84], [SLOT.LEATHER]: [0.78, 0.70, 0.62], [SLOT.TRIM]: [0.80, 0.62, 0.60], [SLOT.LIPS]: [0.86, 0.66, 0.62] };

// Draw one statue into Geo g in its current frame: standing on y = 0 at the origin, facing +z.
// spec: { h: total height (m), pose: key of STATUE_POSES, mat: [material id, sRGB hex], parts: optional outfit, seed }
// level: 0 = arm's reach, 1 = within about 150 m, 2 = distant massing.
export function statueInto(g, spec, level = 1) {
  const s = (spec.h || 2) / 1.75, pose = STATUE_POSES[spec.pose] ? spec.pose : 'toga', p = STATUE_POSES[pose](restPose(0, 0, 0, 0, s));
  solveHuman(bones, 0, p, level === 0 ? 0 : 1);
  const mat = spec.mat || [M.MARBLE, 0xf0ece2], metal = mat[0] === M.BRONZE || mat[0] === M.GOLD, hex = mat[1], R = (hex >> 16) & 255, G = (hex >> 8) & 255, Bc = hex & 255;
  const names = resolveOutfit(spec.parts || statueOutfit(pose));
  g.mat(mat[0]);
  for (const name of names) {
    const m = partMesh(name, level), n = m.nv, base = g.nv, P = m.pos, N = m.nrm, I = m.skinI, W = m.skinW, MT = m.mat;
    for (let i = 0; i < n; i++) {
      let r0 = 0, r1 = 0, r2 = 0, r3 = 0, r4 = 0, r5 = 0, r6 = 0, r7 = 0, r8 = 0, r9 = 0, r10 = 0, r11 = 0;
      for (let k = 0; k < 4; k++) { const w = W[i * 4 + k] / 255; if (w === 0) continue; const o = I[i * 4 + k] * STRIDE;
        r0 += w * bones[o]; r1 += w * bones[o + 1]; r2 += w * bones[o + 2]; r3 += w * bones[o + 3]; r4 += w * bones[o + 4]; r5 += w * bones[o + 5]; r6 += w * bones[o + 6]; r7 += w * bones[o + 7]; r8 += w * bones[o + 8]; r9 += w * bones[o + 9]; r10 += w * bones[o + 10]; r11 += w * bones[o + 11]; }
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 4], ny = N[i * 4 + 1], nz = N[i * 4 + 2];
      const wx = r0 * x + r1 * y + r2 * z + r3, wy = r4 * x + r5 * y + r6 * z + r7, wz = r8 * x + r9 * y + r10 * z + r11;
      const slot = MT[i * 4 + 1], cls = MT[i * 4], f = metal ? null : PAINT[slot];
      if (f) g.tint(R / 255 * f[0], G / 255 * f[1], Bc / 255 * f[2]); else { g.r = R; g.g = G; g.b = Bc; }
      g.aoV = metal ? (cls === CLS.SKIN ? 96 : 70) : (ny < -60 ? 86 : 127);                    // metal: polish on the limbs; stone: undersides a little darker
      g.v(wx, wy, wz, r0 * nx + r1 * ny + r2 * nz, r4 * nx + r5 * ny + r6 * nz, r8 * nx + r9 * ny + r10 * nz, (wx + wz) * 1.3, wy * 1.3);
    }
    const X = m.idx; for (let t = 0; t < m.ni; t += 3) g.tri(base + X[t], base + X[t + 1], base + X[t + 2]);
  }
  // what the pose holds
  if (pose === 'hero' || pose === 'goddess') { const w = pose === 'hero' ? p.pR : p.pL; if (w) { g.aoV = 110; g.tube([[w[0], 0, w[2]], [w[0], w[1] + 0.55 * s, w[2]]], 0.014 * s, level === 0 ? 8 : 5); } }
  else if (pose === 'toga' && p.pR && level < 2) { const w = p.pR; g.aoV = 120; g.tube([[w[0], w[1] - 0.11 * s, w[2] + 0.02 * s], [w[0], w[1] + 0.12 * s, w[2] + 0.05 * s]], 0.022 * s, 6); }
  else if (pose === 'victory' && p.pR && level < 2) { const w = p.pR, k = level === 0 ? 14 : 8, pts = []; for (let i = 0; i <= k; i++) { const a = i / k * Math.PI * 2; pts.push([w[0] + Math.cos(a) * 0.14 * s, w[1] + 0.06 * s + Math.sin(a) * 0.14 * s, w[2]]); } g.tube(pts, 0.016 * s, 5); }
  g.aoV = 127; return g;
}
