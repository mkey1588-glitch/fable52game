import {
  PI, TAU, clamp, lerp, sstep, damp,
  RX, RX2, RZ, RH, WORLD_W,
  HOLES, HOLES_Z2, ALL_HOLES, COLUMNS, PRESS_TANK_SPOTS,
  CRATE_DEFS, BARRIER_DEFS, BARREL_DEFS, PUMP_DEFS, validateSpawnClearance,
} from './config.js';
import {
  THREE, V3, R, rr, vn, fbm,
  scene, camera, M, emis, mkCanvas, texFrom, Kit, FU, dotTex, addNoAO, registerShadowLights,
} from './engine.js';
import { play } from './audio.js';

export const colliders = [];
export const solid = (x0, y0, z0, x1, y1, z1) => {
  const box = [x0, y0, z0, x1, y1, z1];
  colliders.push(box);
  return box;
};

/* ───────────────────────── Raycast & Hole Checks ───────────────────────── */
export function rayBoxes(ox, oy, oz, dx, dy, dz, maxT) {
  let best = maxT, bn = 0, bs = 0;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (c[0] >= c[3]) continue; // disabled dynamic collider
    let t0 = 0, t1 = best, ax = -1, sg = 0, ok = true;
    for (let a = 0; a < 3; a++) {
      const o = a === 0 ? ox : a === 1 ? oy : oz, d = a === 0 ? dx : a === 1 ? dy : dz, mn = c[a], mx = c[a + 3];
      if (Math.abs(d) < 1e-9) { if (o < mn || o > mx) { ok = false; break; } continue; }
      let ta = (mn - o) / d, tb = (mx - o) / d, s = -1;
      if (ta > tb) { const q = ta; ta = tb; tb = q; s = 1; }
      if (ta > t0) { t0 = ta; ax = a; sg = s; }
      if (tb < t1) t1 = tb;
      if (t0 > t1) { ok = false; break; }
    }
    if (ok && ax >= 0 && t0 < best) { best = t0; bn = ax; bs = sg; }
  }
  if (best >= maxT) return null;
  return { t: best, nx: bn === 0 ? bs : 0, ny: bn === 1 ? bs : 0, nz: bn === 2 ? bs : 0 };
}

export const inHole = (x, z) =>
  Math.hypot(x, z) < 1.6 ||
  Math.hypot(x - 27.2, z) < 1.6 ||
  ALL_HOLES.some(h => Math.abs(x - h[0]) < h[2] && Math.abs(z - h[1]) < h[2]);

/* ───────────────────────── World Architecture (Zone 1 + Airlock + Zone 2 + Sector 08 Bay) ───────────────────────── */
const W = new Kit();
const RX_BOSS = RX2 + 3.6; // Sector 08 reactor lift alcove behind east door (x: 39..42.6)

// Outer facility boundary colliders
W.box(54, 7, 1, 13, 3, -RZ - 0.5, M.wall, { r: 0 });
W.box(54, 7, 1, 13, 3, RZ + 0.5, M.wall, { r: 0 });
W.box(1, 7, 20, -RX - 0.5, 3, 0, M.wall, { r: 0 });
// East wall split around Sector 08 Boss Lift alcove (z: -2.35..+2.35)
W.box(1, 7, 7.65, RX2 + 0.5, 3, -6.175, M.wall, { r: 0 });
W.box(1, 7, 7.65, RX2 + 0.5, 3, 6.175, M.wall, { r: 0 });
W.box(1, 2.5, 4.7, RX2 + 0.5, 5.75, 0, M.wall, { r: 0 });
// Sector 08 Lift Alcove interior (x: 39..42.6, z: -2.4..2.4, y: 0..4.5)
W.box(3.8, 0.1, 5.2, RX2 + 1.9, -0.04, 0, M.tread, { r: 0 });
W.box(3.8, 4.8, 0.4, RX2 + 1.9, 2.4, -2.55, M.pDark, { r: 0.02 });
W.box(3.8, 4.8, 0.4, RX2 + 1.9, 2.4, 2.55, M.pDark, { r: 0.02 });
W.box(0.5, 5.0, 5.4, RX_BOSS + 0.25, 2.5, 0, M.pDoor, { r: 0.02 });
W.box(3.8, 0.4, 5.4, RX2 + 1.9, 4.65, 0, M.pDark, { r: 0.02 });

solid(-15, -1, -11, RX_BOSS + 2, 8, -RZ);
solid(-15, -1, RZ, RX_BOSS + 2, 8, 11);
solid(-15, -1, -11, -RX, 8, 11);
solid(RX2, -1, -11, RX_BOSS + 2, 8, -2.35);
solid(RX2, -1, 2.35, RX_BOSS + 2, 8, 11);
solid(RX2, 4.5, -2.35, RX_BOSS + 2, 8, 2.35);
solid(RX_BOSS, -1, -2.5, RX_BOSS + 2, 8, 2.5);
solid(-15, -2, -11, RX_BOSS + 2, 0, 11);
solid(-15, RH, -11, RX_BOSS + 2, RH + 2, 11);
const SHELL_COLLIDER_COUNT = colliders.length;

// Bulkhead partition between Zone 1 (x<=13) and Zone 2 (x>=15.6)
W.box(2.6, 7, 6.32, 14.3, 3, -5.84, M.wall, { r: 0 });
W.box(2.6, 7, 6.32, 14.3, 3, 5.84, M.wall, { r: 0 });
W.box(2.6, 2.62, 5.36, 14.3, 5.69, 0, M.wall, { r: 0 });
solid(12.65, -1, -11, 15.65, 8, -2.68);
solid(12.65, -1, 2.68, 15.65, 8, 11);
solid(12.65, 4.38, -2.68, 15.65, 8, 2.68);

// Zone 1 ceiling
{
  const sh = new THREE.Shape(); sh.moveTo(-RX, -RZ); sh.lineTo(RX, -RZ); sh.lineTo(RX, RZ); sh.lineTo(-RX, RZ); sh.closePath();
  const c = new THREE.Path(); c.absarc(0, 0, 1.6, 0, TAU, true); sh.holes.push(c);
  for (const [hx, hz, hs] of HOLES) {
    const p = new THREE.Path(); p.moveTo(hx - hs, hz - hs); p.lineTo(hx - hs, hz + hs); p.lineTo(hx + hs, hz + hs); p.lineTo(hx + hs, hz - hs); p.closePath(); sh.holes.push(p);
  }
  const g = new THREE.ShapeGeometry(sh, 48); g.rotateX(PI / 2); W.geo(g, 0, RH, 0, M.wall, { uv: 'box' });
}
// Zone 2 ceiling (x: 15.55..39) with clear midline spawn shafts HOLES_Z2 & turbine shaft at (27.2, 0)
{
  const sh = new THREE.Shape(); sh.moveTo(15.55, -RZ); sh.lineTo(RX2, -RZ); sh.lineTo(RX2, RZ); sh.lineTo(15.55, RZ); sh.closePath();
  const c = new THREE.Path(); c.absarc(27.2, 0, 1.6, 0, TAU, true); sh.holes.push(c);
  for (const [hx, hz, hs] of HOLES_Z2) {
    const p = new THREE.Path(); p.moveTo(hx - hs, hz - hs); p.lineTo(hx - hs, hz + hs); p.lineTo(hx + hs, hz + hs); p.lineTo(hx + hs, hz - hs); p.closePath(); sh.holes.push(p);
  }
  const g = new THREE.ShapeGeometry(sh, 48); g.rotateX(PI / 2); W.geo(g, 0, RH, 0, M.wall, { uv: 'box' });
}

for (const x of [-10.5, -4.5, 4.5, 10.5, 17.2, 23.2, 31.2, 37.2]) W.box(0.5, 0.55, 18, x, RH - 0.275, 0, M.wall, { r: 0.03 });
for (const s of [-1, 1]) {
  for (const x of [-6.5, 0, 6.5, 21.0, 27.2, 33.5]) {
    W.box(0.7, 6, 0.35, x, 3, s * (RZ - 0.175), M.wall, { r: 0.025 });
    solid(x - 0.35, 0, s > 0 ? RZ - 0.35 : -RZ, x + 0.35, 6, s > 0 ? RZ : -RZ + 0.35);
  }
  W.box(52, 0.24, 0.16, 13, 0.12, s * (RZ - 0.08), M.wall, { r: 0.03 });
}
W.box(0.16, 0.24, 18, -RX + 0.08, 0.12, 0, M.wall, { r: 0.03 });

// Columns (Zone 1 + Zone 2)
for (const [x, z] of COLUMNS) {
  W.box(0.9, 6, 0.9, x, 3, z, M.wall, { r: 0.05 }); W.box(1.25, 0.3, 1.25, x, 5.85, z, M.wall, { r: 0.04 });
  W.box(0.93, 0.55, 0.93, x, 0.5, z, M.hazard, { r: 0.02 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) W.box(0.09, 1.5, 0.09, x + a * 0.44, 0.76, z + b * 0.44, M.steel, { r: 0.012 });
  W.box(1.0, 0.06, 1.0, x, 0.03, z, M.steel, { r: 0.01 });
  solid(x - 0.48, 0, z - 0.48, x + 0.48, 6, z + 0.48);
}

/* ───────────────────────── Animated Blast Door & Sector 08 Lift Door ───────────────────────── */
export const doorLeafL = new THREE.Group(), doorLeafR = new THREE.Group(), liftDoor = new THREE.Group();
scene.add(doorLeafL, doorLeafR, liftDoor);
const doorColL = solid(RX - 0.42, 0, -2.68, RX + 0.12, 4.4, 0);
const doorColR = solid(RX - 0.42, 0, 0, RX + 0.12, 4.4, 2.68);
const liftCol = solid(RX2 - 0.45, 0, -2.4, RX2 + 0.15, 4.5, 2.4);
export const doorState = { open: 0, target: 0, liftOpen: 0, liftTarget: 0 };

{
  const x = RX;
  // Phase 1.1 Fix: Recessed wall pocket slot — front jambs at x-0.56 (12.44), rear jambs at x+0.24 (13.24)
  // Door leaves at x-0.16 (12.84) slide cleanly into the pocket channel between jambs with zero intersection!
  for (const s of [-1, 1]) {
    W.box(0.26, 4.9, 0.55, x - 0.56, 2.45, s * 2.95, M.pDark, { r: 0.025 });
    W.box(0.26, 4.9, 0.55, x + 0.24, 2.45, s * 2.95, M.pDark, { r: 0.025 });
    W.box(0.55, 4.9, 0.55, x + 2.65, 2.45, s * 2.95, M.pDark, { r: 0.03 });
    W.box(2.3, 4.4, 0.22, 14.35, 2.2, s * 2.66, M.pDoor, { r: 0.02 });
    W.box(2.2, 0.42, 0.26, 14.35, 0.35, s * 2.64, M.hazard, { r: 0.006 });
    for (const rx of [13.6, 14.35, 15.1]) W.box(0.14, 4.35, 0.3, rx, 2.18, s * 2.62, M.steelDark, { r: 0.015 });
  }
  W.box(1.08, 0.7, 6.45, x - 0.16, 4.75, 0, M.pDark, { r: 0.03 });
  W.box(0.55, 0.7, 6.45, x + 2.65, 4.75, 0, M.pDark, { r: 0.03 });
  W.box(2.5, 0.24, 5.4, 14.2, 4.36, 0, M.pDark, { r: 0.02 });
  W.box(8.2, 0.03, 6.2, 13.4, 0.015, 0, M.tread, { r: 0.006 });
  W.box(0.06, 0.05, 6.2, 9.28, 0.02, 0, M.steel, { r: 0.01 });
  W.box(0.06, 0.05, 6.2, 17.52, 0.02, 0, M.steel, { r: 0.01 });
  W.cyl(0.13, 0.15, 0.08, x - 0.7, 5.14, 0, M.steelDark, { seg: 16 }); W.box(0.5, 0.08, 0.3, x - 0.5, 5.12, 0, M.steelDark);
  W.box(0.12, 0.12, 0.9, x - 0.3, 5.35, -7.3, M.steelDark); W.box(0.34, 0.3, 0.42, x - 0.78, 5.3, -7.45, M.pDark, { ry: -0.6, rz: -0.45, r: 0.03 });

  for (const [s, grp] of [[-1, doorLeafL], [1, doorLeafR]]) {
    const DK = new Kit();
    DK.box(0.24, 4.32, 2.64, x - 0.16, 2.16, s * 1.33, M.pDoor, { r: 0.02 });
    for (const y of [1.0, 1.9, 2.8, 3.7]) {
      DK.box(0.05, 0.14, 2.5, x - 0.30, y, s * 1.33, M.pDoor, { r: 0.02 });
      DK.box(0.05, 0.14, 2.5, x - 0.02, y, s * 1.33, M.pDoor, { r: 0.02 });
    }
    DK.box(0.025, 0.5, 2.56, x - 0.29, 0.36, s * 1.33, M.hazard, { r: 0.004 });
    DK.box(0.025, 0.5, 2.56, x - 0.03, 0.36, s * 1.33, M.hazard, { r: 0.004 });
    for (const y of [0.8, 2.2, 3.6]) {
      DK.cyl(0.065, 0.065, 0.08, x - 0.31, y, s * 0.22, M.steel, { rz: PI / 2, seg: 12 });
      DK.cyl(0.032, 0.032, 0.12, x - 0.33, y, s * 0.22, M.steelDark, { rz: PI / 2, seg: 6 });
    }
    DK.box(0.08, 0.5, 0.16, x - 0.33, 1.35, s * 0.5, M.steel, { r: 0.02 });
    if (s < 0) DK.box(0.08, 4.3, 0.09, x - 0.32, 2.15, -0.04, M.steel, { r: 0.015 });
    grp.add(DK.build());
  }

  // Sector 08 East Lift Door (slides vertically when Boss AEGIS-09 enters)
  W.box(0.58, 0.55, 5.2, RX2 - 0.25, 4.65, 0, M.pDark, { r: 0.03 });
  for (const s of [-1, 1]) W.box(0.52, 4.6, 0.42, RX2 - 0.22, 2.3, s * 2.48, M.pDark, { r: 0.025 });
  const LK = new Kit();
  LK.box(0.32, 4.42, 4.55, RX2 - 0.18, 2.21, 0, M.pDoor, { r: 0.025 });
  LK.box(0.04, 0.48, 4.4, RX2 - 0.36, 0.35, 0, M.hazard, { r: 0.005 });
  for (const y of [1.2, 2.4, 3.6]) LK.box(0.06, 0.14, 4.3, RX2 - 0.36, y, 0, M.steelDark, { r: 0.01 });
  liftDoor.add(LK.build());
}

// Electrical cabinets & console (-x)
for (let i = 0; i < 6; i++) {
  const z = -6.6 + i * 0.9, x = -RX;
  W.box(0.7, 2.15, 0.86, x + 0.36, 1.075, z, M.pCab, { r: 0.015 }); W.box(0.03, 1.9, 0.76, x + 0.72, 1.12, z, M.pCab, { r: 0.01 });
  W.box(0.035, 0.3, 0.035, x + 0.75, 1.1, z + 0.3, M.steel, { r: 0.008 }); W.box(0.74, 0.1, 0.9, x + 0.36, 0.05, z, M.pDark, { r: 0.01 });
  for (let k = 0; k < 6; k++) W.box(0.02, 0.025, 0.5, x + 0.735, 1.72 + k * 0.05, z - 0.05, M.black, { r: 0, rz: 0.5 });
  W.cyl(0.045, 0.045, RH - 2.15, x + 0.3, (RH + 2.15) / 2, z, M.steel, { seg: 10 }); W.cyl(0.06, 0.06, 0.05, x + 0.3, 2.18, z, M.steelDark, { seg: 10 });
}
solid(-RX, 0, -7.06, -RX + 0.76, 2.15, -1.67);
{
  const x = -RX;
  W.box(0.9, 0.88, 2.6, x + 0.5, 0.44, 4.3, M.pCab, { r: 0.02 }); W.box(0.96, 0.05, 2.66, x + 0.5, 0.9, 4.3, M.pDark, { r: 0.015 });
  for (const z of [3.65, 4.95]) { W.box(0.07, 0.56, 0.92, x + 0.36, 1.42, z, M.poly, { r: 0.015 }); W.box(0.1, 0.26, 0.12, x + 0.34, 1.04, z, M.poly, { r: 0.01 }); W.box(0.26, 0.02, 0.3, x + 0.36, 0.935, z, M.poly, { r: 0.005 }); }
  W.box(0.2, 0.025, 0.52, x + 0.72, 0.937, 4.3, M.poly, { r: 0.006 }); W.cyl(0.042, 0.036, 0.095, x + 0.74, 0.972, 5.25, M.ceramic, { seg: 16 });
  W.box(0.3, 0.34, 0.42, x + 0.5, 1.09, 2.95, M.pOrange, { r: 0.02 });
  solid(x, 0, 2.95, x + 0.98, 1.0, 5.65);
}

// Zone 1 pipes, cable tray & duct
{
  const z = -RZ + 0.56;
  for (const [y, r, m] of [[4.45, 0.11, M.pPipe], [4.82, 0.075, M.steel], [5.22, 0.14, M.pBlue]]) {
    W.cyl(r, r, 26, 0, y, z, m, { rz: PI / 2, seg: 18 });
    for (const x of [-9.75, -3.25, 3.25, 9.75]) {
      W.cyl(r + 0.045, r + 0.045, 0.09, x, y, z, M.steel, { rz: PI / 2, seg: 18 });
      for (let k = 0; k < 6; k++) W.cyl(0.013, 0.013, 0.13, x, y + Math.cos((k * PI) / 3) * (r + 0.025), z + Math.sin((k * PI) / 3) * (r + 0.025), M.steelDark, { rz: PI / 2, seg: 6 });
    }
  }
  for (const x of [-6.5, 0, 6.5]) { W.box(0.5, 0.06, 0.36, x, 4.28, z - 0.05, M.steel, { r: 0.01 }); W.box(0.06, 1.15, 0.06, x - 0.2, 4.85, z - 0.2, M.steel, { r: 0.01 }); W.box(0.06, 1.15, 0.06, x + 0.2, 4.85, z - 0.2, M.steel, { r: 0.01 }); }
  W.cyl(0.075, 0.075, 4.75, -9.75, 2.42, z, M.steel, { seg: 16 }); W.geo(new THREE.SphereGeometry(0.1, 16, 12), -9.75, 4.82, z, M.steel);
  W.cyl(0.11, 0.11, 0.05, -9.75, 0.025, z, M.steel, { seg: 16 }); W.box(0.2, 0.05, 0.14, -9.75, 2.2, z - 0.1, M.steel);
  W.geo(new THREE.TorusGeometry(0.17, 0.018, 8, 28), 3.6, 4.45, z + 0.3, M.red, { uv: 'keep' }); W.cyl(0.02, 0.02, 0.3, 3.6, 4.45, z + 0.16, M.steel, { rx: PI / 2, seg: 8 });
}
{
  const z = RZ - 0.56;
  W.box(26, 0.03, 0.4, 0, 4.6, z, M.steel, { r: 0.005 }); W.box(26, 0.09, 0.02, 0, 4.64, z - 0.2, M.steel, { r: 0.004 }); W.box(26, 0.09, 0.02, 0, 4.64, z + 0.2, M.steel, { r: 0.004 });
  for (const x of [-6.5, 0, 6.5]) W.box(0.06, 0.06, 0.5, x, 4.55, z + 0.05, M.steel, { r: 0.01 });
  for (let k = 0; k < 5; k++) {
    const pts = [], zz = z - 0.14 + k * 0.07, rad = rr(0.016, 0.03);
    for (let x = -13; x <= 13.01; x += 1.3) pts.push(new V3(x, 4.63 + rad + rr(0, 0.015), zz + rr(-0.02, 0.02)));
    W.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, rad, 6), 0, 0, 0, k === 2 ? M.pOrange : M.rubber);
  }
}
for (const [x0, x1, zc, sag] of [[-4.5, 4.5, -3.4, 0.55], [-4.5, 4.5, 2.9, 0.4], [4.5, 10.5, -1.6, 0.35], [-10.5, -4.5, 6.6, 0.3], [17.2, 23.2, -3.8, 0.42], [31.2, 37.2, 3.6, 0.38]]) {
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new V3(lerp(x0, x1, t), 5.44 - sag * 4 * t * (1 - t), zc + Math.sin(t * 9) * 0.04)); }
  W.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 6), 0, 0, 0, M.rubber);
  W.box(0.08, 0.06, 0.08, x0, 5.43, zc, M.steel); W.box(0.08, 0.06, 0.08, x1, 5.43, zc, M.steel);
}
{
  const z = 5.9, y = 5.12; W.box(17.4, 0.5, 0.7, -4.3, y, z, M.steel, { r: 0.02 });
  for (let x = -12.5; x < 4.5; x += 1.9) { W.box(0.05, 0.56, 0.76, x, y, z, M.steel, { r: 0.008 }); }
  W.box(0.04, 0.4, 0.6, 4.42, y, z, M.black, { r: 0 });
}

// Wall tube lights (Zone 1 + Zone 2)
for (const s of [-1, 1]) for (const x of [-9.75, -3.25, 3.25, 9.75, 18.2, 24.2, 30.2, 36.2]) {
  const z = s * (RZ - 0.06), flick = (s > 0 && x === -3.25);
  W.box(1.5, 0.13, 0.1, x, 3.3, z, M.pDark, { r: 0.015 }); W.box(1.36, 0.02, 0.09, x, 3.3, z - s * 0.045, M.white, { r: 0.004 });
  W.cyl(0.024, 0.024, 1.3, x, 3.3, z - s * 0.085, flick ? M.tubeF : M.tube, { rz: PI / 2, seg: 10 });
  for (const e of [-1, 1]) W.box(0.05, 0.09, 0.1, x + e * 0.68, 3.3, z - s * 0.07, M.pDark, { r: 0.008 });
  W.cyl(0.012, 0.012, 1.25, x + 0.6, 3.95, z - s * 0.01, M.steel, { seg: 6 });
}

// Overhead turbine fan shafts & floor drains (Zone 1 at x=0, Zone 2 at x=27.2)
for (const fx of [0, 27.2]) {
  W.cyl(1.6, 1.6, 7, fx, RH + 3.5, 0, M.wallDS, { open: true, seg: 48 });
  W.geo(new THREE.TorusGeometry(1.63, 0.05, 10, 64), fx, RH - 0.01, 0, M.steel, { rx: PI / 2 });
  for (const r of [0.55, 1.08]) W.geo(new THREE.TorusGeometry(r, 0.016, 6, 48), fx, RH + 0.04, 0, M.steelDark, { rx: PI / 2 });
  for (let k = 0; k < 6; k++) W.box(3.2, 0.03, 0.03, fx, RH + 0.04, 0, M.steelDark, { ry: (k * PI) / 6, r: 0 });
  W.box(3.25, 0.14, 0.14, fx, RH + 1.05, 0, M.steel, { ry: PI / 4 }); W.box(3.25, 0.14, 0.14, fx, RH + 1.05, 0, M.steel, { ry: -PI / 4 });
  W.cyl(0.3, 0.3, 0.5, fx, RH + 0.85, 0, M.pDark, { seg: 20 });
  W.cyl(0.72, 0.72, 0.012, fx, 0.006, 0, M.black, { seg: 40 }); W.geo(new THREE.TorusGeometry(0.72, 0.03, 8, 48), fx, 0.012, 0, M.steel, { rx: PI / 2 });
  for (let k = -5; k <= 5; k++) { const zz = k * 0.125, l = 2 * Math.sqrt(0.72 * 0.72 - zz * zz) - 0.03; W.box(l, 0.022, 0.045, fx, 0.016, zz, M.steelDark, { r: 0.005 }); }
}

// Spawn shafts (Zone 1 + Zone 2)
for (const [hx, hz, hs] of ALL_HOLES) {
  const t = 0.2, h = 4;
  W.box(2 * hs + 2 * t, h, t, hx, RH + h / 2, hz - hs - t / 2, M.wall, { r: 0 }); W.box(2 * hs + 2 * t, h, t, hx, RH + h / 2, hz + hs + t / 2, M.wall, { r: 0 });
  W.box(t, h, 2 * hs, hx - hs - t / 2, RH + h / 2, hz, M.wall, { r: 0 }); W.box(t, h, 2 * hs, hx + hs + t / 2, RH + h / 2, hz, M.wall, { r: 0 });
  W.box(2 * hs + 0.4, 0.2, 2 * hs + 0.4, hx, RH + h + 0.1, hz, M.black, { r: 0 });
  for (const s of [-1, 1]) {
    W.box(2 * hs + 0.36, 0.1, 0.18, hx, RH - 0.04, hz + s * (hs + 0.09), M.hazard, { r: 0.01 });
    W.box(0.18, 0.1, 2 * hs, hx + s * (hs + 0.09), RH - 0.04, hz, M.hazard, { r: 0.01 });
    W.box(0.05, 1.6, 0.05, hx + s * (hs - 0.03), RH + 1.6, hz - hs + 0.03, M.redStrip, { r: 0 });
    W.box(0.05, 1.6, 0.05, hx + s * (hs - 0.03), RH + 1.6, hz + hs - 0.03, M.redStrip, { r: 0 });
  }
}

// Zone 2 Coolant Manifolds & Twin Heavy Cryo-Coolant Pumps (Phase 1.1 Fix: continuous connected risers + elbows!)
const pumpRotors = [];
{
  for (const s of [-1, 1]) {
    const z = s * (RZ - 0.58);
    W.cyl(0.15, 0.15, 23.2, 27.3, 4.9, z, M.pBlue, { rz: PI / 2, seg: 18 });
    W.cyl(0.10, 0.10, 23.2, 27.3, 4.35, z, M.pPipe, { rz: PI / 2, seg: 16 });
    for (const px of [18.5, 24.5, 30.0, 36.0]) {
      W.cyl(0.20, 0.20, 0.1, px, 4.9, z, M.steel, { rz: PI / 2, seg: 18 });
      W.cyl(0.14, 0.14, 0.1, px, 4.35, z, M.steel, { rz: PI / 2, seg: 16 });
      W.box(0.46, 0.06, 0.38, px, 4.15, z - s * 0.06, M.steel, { r: 0.01 });
    }
  }
  for (const [px, pz, s] of PUMP_DEFS) {
    const wallZ = s * (RZ - 0.58); // -8.42 for Pump A (s=-1), +8.42 for Pump B (s=+1)
    W.box(3.8, 0.34, 2.0, px, 0.17, pz, M.wall, { r: 0.03 });
    W.box(3.86, 0.16, 2.06, px, 0.25, pz, M.hazard, { r: 0.015 });
    W.cyl(0.68, 0.68, 2.3, px - 0.35, 1.12, pz, M.pBlue, { rz: PI / 2, seg: 28 });
    for (const dx of [-1.45, -0.35, 0.75]) W.cyl(0.74, 0.74, 0.11, px + dx, 1.12, pz, M.steel, { rz: PI / 2, seg: 28 });
    W.box(0.95, 1.15, 1.25, px + 1.25, 0.92, pz, M.pDark, { r: 0.04 });
    // Connected Blue Intake Riser: pump vessel top (y=1.55) -> y=4.90 + horizontal bridge into wallZ manifold!
    W.cyl(0.18, 0.18, 3.35, px - 0.8, 3.225, pz, M.pBlue, { seg: 18 });
    W.cyl(0.23, 0.23, 0.10, px - 0.8, 1.78, pz, M.steel, { seg: 18 });
    W.geo(new THREE.SphereGeometry(0.20, 16, 12), px - 0.8, 4.90, pz, M.steel);
    const blueSpan = Math.abs(wallZ - pz);
    W.cyl(0.15, 0.15, blueSpan, px - 0.8, 4.90, (pz + wallZ) * 0.5, M.pBlue, { rx: PI / 2, seg: 16 });
    // Connected Red Discharge Riser: motor manifold block (y=0.95) -> y=4.35 + horizontal bridge into wallZ manifold!
    const rzPos = pz + s * 0.88;
    W.box(0.36, 0.36, 0.45, px + 0.35, 0.95, rzPos, M.steelDark, { r: 0.02 });
    W.cyl(0.12, 0.12, 3.40, px + 0.35, 2.65, rzPos, M.pPipe, { seg: 16 });
    W.cyl(0.16, 0.16, 0.09, px + 0.35, 1.18, rzPos, M.steel, { seg: 16 });
    W.geo(new THREE.SphereGeometry(0.14, 14, 10), px + 0.35, 4.35, rzPos, M.steel);
    const redSpan = Math.abs(wallZ - rzPos);
    W.cyl(0.10, 0.10, redSpan, px + 0.35, 4.35, (rzPos + wallZ) * 0.5, M.pPipe, { rx: PI / 2, seg: 14 });
    W.geo(new THREE.TorusGeometry(0.20, 0.022, 8, 24), px - 0.35, 1.12, pz - s * 0.76, M.red, { uv: 'keep' });
    solid(px - 1.92, 0, pz - 1.04, px + 1.92, 1.85, pz + 1.04);

    const pr = new THREE.Group(); pr.position.set(px + 0.82, 1.12, pz);
    const PK = new Kit(); PK.cyl(0.32, 0.32, 0.16, 0, 0, 0, M.steel, { rz: PI / 2, seg: 18 });
    for (let k = 0; k < 4; k++) PK.box(0.08, 0.68, 0.08, 0, 0, 0, M.pOrange, { rx: (k * PI) / 4 });
    pr.add(PK.build()); scene.add(pr); pumpRotors.push(pr);
  }

  // Zone 2 Telemetry Console
  W.box(0.88, 0.88, 2.1, RX2 - 0.48, 0.44, -5.2, M.pCab, { r: 0.02 });
  W.box(0.94, 0.05, 2.16, RX2 - 0.48, 0.9, -5.2, M.pDark, { r: 0.015 });
  W.box(0.07, 0.56, 0.92, RX2 - 0.38, 1.42, -5.2, M.poly, { r: 0.015 });
  solid(RX2 - 0.96, 0, -6.28, RX2, 1.0, -4.12);

  // Ground Breacher Maintenance Hatch Bays
  for (const [hx, hz, dir] of [[-RX + 0.18, -0.35, 1], [RX2 - 0.18, 5.2, -1]]) {
    W.box(0.32, 1.35, 1.65, hx, 0.675, hz, M.pDark, { r: 0.02 });
    W.box(0.36, 0.16, 1.72, hx, 1.38, hz, M.hazard, { r: 0.01 });
    W.box(0.26, 1.15, 1.36, hx + dir * 0.04, 0.6, hz, M.black, { r: 0 });
    for (let k = 0; k < 5; k++) W.box(0.04, 0.04, 1.32, hx + dir * 0.16, 0.22 + k * 0.2, hz, M.steelDark, { r: 0.005 });
  }
}

// Props driven from single-source-of-truth config tables
function addCrate(x, y, z, w, h, d, matKey, ry = 0) {
  const mat = M[matKey];
  W.at(x, y, z, ry);
  W.box(w, h, d, 0, h / 2, 0, mat, { r: 0.03 });
  const e = 0.06;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    W.box(e, h + 0.01, e, a * (w / 2 - e / 2 + 0.008), h / 2, b * (d / 2 - e / 2 + 0.008), M.pDark, { r: 0.012 });
    W.box(w + 0.012, e, e, 0, a > 0 ? h - e / 2 + 0.006 : e / 2, b * (d / 2 - e / 2 + 0.008), M.pDark, { r: 0.012 });
    W.box(e, e, d + 0.012, b * (w / 2 - e / 2 + 0.008), a > 0 ? h - e / 2 + 0.006 : e / 2, 0, M.pDark, { r: 0.012 });
  }
  const nx = Math.max(1, Math.round(w / 0.4)), nz = Math.max(1, Math.round(d / 0.4));
  for (let i = 1; i < nx + 1; i++) for (const b of [-1, 1]) W.box(0.05, h - 0.16, 0.02, -w / 2 + (i * w) / (nx + 1), h / 2, b * (d / 2 + 0.004), mat, { r: 0.008 });
  for (let i = 1; i < nz + 1; i++) for (const b of [-1, 1]) W.box(0.02, h - 0.16, 0.05, b * (w / 2 + 0.004), h / 2, -d / 2 + (i * d) / (nz + 1), mat, { r: 0.008 });
  for (const a of [-1, 1]) { W.box(0.07, 0.12, 0.03, a * w * 0.28, h - 0.13, d / 2 + 0.02, M.steel, { r: 0.008 }); W.box(0.2, 0.03, 0.05, a * w * 0.2, h + 0.012, 0, M.steel, { r: 0.01 }); }
  W.base = null;
  const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), ex = (w * c + d * s) / 2, ez = (w * s + d * c) / 2;
  solid(x - ex, y, z - ez, x + ex, y + h, z + ez);
}
function addBarrel(x, z, matKey, y = 0) {
  const mat = M[matKey];
  const pr = [[0, 0], [0.27, 0], [0.285, 0.015], [0.285, 0.28], [0.298, 0.295], [0.285, 0.31], [0.285, 0.58], [0.298, 0.595], [0.285, 0.61], [0.285, 0.875], [0.27, 0.89], [0.25, 0.89], [0.25, 0.865], [0, 0.865]].map(p => new THREE.Vector2(p[0], p[1]));
  const g = new THREE.LatheGeometry(pr, 28); const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 1.2);
  W.geo(g, x, y, z, mat, { ry: R() * 6 }); W.cyl(0.03, 0.03, 0.02, x + 0.14, y + 0.875, z + 0.05, M.steel, { seg: 8 });
  solid(x - 0.27, y, z - 0.27, x + 0.27, y + 0.89, z + 0.27);
}
function addBarrier(x, z, len, ry) {
  const s = new THREE.Shape(); [[-0.3, 0], [0.3, 0], [0.3, 0.09], [0.13, 0.33], [0.09, 0.86], [-0.09, 0.86], [-0.13, 0.33], [-0.3, 0.09]].forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: len - 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 1 }); g.translate(0, 0, -len / 2 + 0.02);
  W.at(x, 0, z, ry); W.geo(g, 0, 0, 0, M.wall, { uv: 'box' });
  W.box(0.2, 0.02, len * 0.5, 0, 0.868, 0, M.hazard, { r: 0.004 }); W.base = null;
  const c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry)), ex = (0.5 * c + len * sn) / 2, ez = (0.5 * sn + len * c) / 2;
  solid(x - ex, 0, z - ez, x + ex, 0.86, z + ez);
}
function tcone(x, z) {
  const pr = [[0.17, 0], [0.17, 0.025], [0.1, 0.03], [0.03, 0.5], [0, 0.5]].map(p => new THREE.Vector2(p[0], p[1]));
  W.geo(new THREE.LatheGeometry(pr, 16), x, 0, z, M.cone); W.cyl(0.066, 0.083, 0.1, x, 0.25, z, M.white, { seg: 16, open: true });
}

for (const args of CRATE_DEFS) addCrate(...args);
for (const args of BARRIER_DEFS) addBarrier(...args);
for (const args of BARREL_DEFS) addBarrel(...args);
for (const [tx, tz] of [[2.1, 1.6], [-1.4, -2.3], [2.6, -1.1], [9.0, 6.0], [17.6, 2.6], [27.2, 3.0], [35.8, -2.6]]) tcone(tx, tz);

W.cyl(0.065, 0.065, 0.42, 6.5, 1.25, RZ - 0.43, M.red, { seg: 16 });
W.geo(new THREE.SphereGeometry(0.065, 16, 8, 0, TAU, 0, PI / 2), 6.5, 1.46, RZ - 0.43, M.red);
W.box(0.16, 0.5, 0.02, 6.5, 1.3, RZ - 0.36, M.steel, { r: 0.004 });
for (const [x, s] of [[-9.75, -1], [3.25, 1], [9.75, 1], [-3.25, -1], [21.0, -1], [33.5, 1]]) {
  W.box(0.3, 0.4, 0.12, x - 0.9, 1.5, s * (RZ - 0.06), M.pCab, { r: 0.012 });
  W.cyl(0.014, 0.014, 3.2, x - 0.9, 3.2, s * (RZ - 0.03), M.steel, { seg: 6 });
}
scene.add(W.build());

/* ───────────────────────── Phase 2.2: Explodable Red Cryo-Coolant Pressure Tanks ───────────────────────── */
export const pressTanks = [];
{
  const TK = new Kit(0.6);
  TK.cyl(0.30, 0.30, 0.92, 0, 0.56, 0, M.pCrimson, { seg: 24 });
  TK.geo(new THREE.SphereGeometry(0.30, 24, 12, 0, TAU, 0, PI / 2), 0, 1.02, 0, M.pCrimson);
  TK.cyl(0.32, 0.33, 0.10, 0, 0.05, 0, M.hazard, { seg: 24 });
  TK.cyl(0.31, 0.31, 0.06, 0, 0.62, 0, M.steel, { seg: 24 });
  TK.cyl(0.05, 0.05, 0.14, 0, 1.34, 0, M.steel, { seg: 12 });
  TK.box(0.24, 0.04, 0.04, 0, 1.41, 0, M.pYellow, { r: 0.008 });
  const tankProto = TK.build();
  const ringG = new THREE.CylinderGeometry(0.308, 0.308, 0.055, 24, 1, true);

  for (const [tx, tz] of PRESS_TANK_SPOTS) {
    const grp = new THREE.Group();
    for (const ch of tankProto.children) {
      const m = new THREE.Mesh(ch.geometry, ch.material);
      m.castShadow = true; m.receiveShadow = true; grp.add(m);
    }
    const bandMat = emis([1.0, 0.32, 0.06], 5.5);
    const band = new THREE.Mesh(ringG, bandMat); band.position.y = 0.82; grp.add(band);
    grp.position.set(tx, 0, tz);
    scene.add(grp);
    const col = solid(tx - 0.24, 0, tz - 0.24, tx + 0.24, 1.32, tz + 0.24);
    pressTanks.push({ grp, bandMat, pos: new V3(tx, 0.65, tz), x: tx, z: tz, hp: 45, alive: true, hitF: 0, col });
  }
}

export function resetPressTanks() {
  for (const t of pressTanks) {
    t.alive = true; t.hp = 45; t.hitF = 0; t.grp.visible = true;
    t.col[0] = t.x - 0.24; t.col[3] = t.x + 0.24;
  }
}

// Startup sanity check: ensure zero spawn-vs-collider overlaps
{
  const interiorCols = colliders.slice(SHELL_COLLIDER_COUNT).filter(c => c !== doorColL && c !== doorColR && c !== liftCol);
  const check = validateSpawnClearance(interiorCols, 1.6);
  if (!check.ok) console.error('Spawn clearance violation:', check.violations);
}

/* ───────────────────────── Emissives, Rotors, Wet Floor Textures & Signage ───────────────────────── */
{
  const K = new Kit();
  K.geo(new THREE.CircleGeometry(1.6, 48), 0, RH + 7, 0, M.sky, { rx: PI / 2 });
  K.geo(new THREE.CircleGeometry(1.6, 48), 27.2, RH + 7, 0, M.sky, { rx: PI / 2 });
  K.box(0.04, 0.2, 0.3, RX - 0.93, 5.25, -7.56, M.warm, { ry: -0.6, rz: -0.45, r: 0 });
  K.box(2.2, 0.03, 0.14, 14.35, 4.22, 0, M.amber, { r: 0 });
  K.box(2.6, 0.05, 0.18, RX2 + 1.8, 4.38, 0, M.redStrip, { r: 0 });
  K.box(0.04, 0.08, 1.4, -RX + 0.34, 1.24, -0.35, M.redStrip, { r: 0 });
  K.box(0.04, 0.08, 1.4, RX2 - 0.34, 1.24, 5.2, M.redStrip, { r: 0 });
  for (let i = 0; i < 6; i++) {
    const z = -6.6 + i * 0.9;
    for (let k = 0; k < 4; k++) K.box(0.012, 0.018, 0.018, -RX + 0.74, 1.55, z - 0.24 + k * 0.05, [M.ledG, M.ledG, M.ledA, M.ledR][(i + k * 3) % 4], { r: 0 });
  }
  K.box(0.012, 0.02, 0.02, -RX + 0.66, 1.2, 2.84, M.ledG, { r: 0 });
  scene.add(K.build({ cast: false, receive: false }));
}

const blinkers = [];
for (let i = 0; i < 6; i++) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.018), emis(i % 2 ? [1, 0.5, 0.05] : [0.1, 1, 0.3], 6));
  m.position.set(-RX + 0.74, 1.61, -6.6 + i * 0.9 - 0.24 + (i % 3) * 0.05);
  scene.add(m); blinkers.push([m, rr(0.2, 1.4), R() * 5]);
}
const beaconMat = emis([1, 0.42, 0.03], 12);
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.16, 16), beaconMat);
beacon.position.set(RX - 0.7, 5.26, 0); scene.add(beacon);

function mkFanRotor(fx) {
  const f = new THREE.Group(); f.position.set(fx, RH + 0.45, 0);
  const K = new Kit(); K.cyl(0.3, 0.3, 0.22, 0, 0, 0, M.pDark, { seg: 24 }); K.cyl(0.12, 0.2, 0.12, 0, -0.16, 0, M.steel, { seg: 16 });
  for (let k = 0; k < 5; k++) { K.at(0, 0, 0, (k * TAU) / 5); K.box(1.2, 0.028, 0.44, 0.88, 0, 0, M.pDark, { rx: 0.42, r: 0.012 }); K.box(0.3, 0.05, 0.16, 0.38, 0, 0, M.steel, { rx: 0.42 }); }
  f.add(K.build()); scene.add(f); return f;
}
export const fan = mkFanRotor(0), fan2 = mkFanRotor(27.2);

// Floor paint & puddle masks
const PXM = 3072 / WORLD_W;
const paintC = mkCanvas(3072, Math.round(PXM * 18));
{
  const x = paintC.getContext('2d'), P = m => m * PXM, X = wx => (wx + RX) * PXM, Z = wz => (wz + RZ) * PXM;
  const Y = '#d8a514';
  x.strokeStyle = 'rgba(8,8,8,.5)'; x.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    x.lineWidth = P(rr(0.12, 0.2)); x.globalAlpha = rr(0.15, 0.45); x.beginPath();
    const sx = rr(-11, 35), sz = rr(-7, 7);
    x.moveTo(X(sx), Z(sz)); x.quadraticCurveTo(X(sx + rr(1, 4)), Z(sz + rr(-2.5, 2.5)), X(sx + rr(3, 7)), Z(sz + rr(-3, 3))); x.stroke();
  }
  x.globalAlpha = 1; x.strokeStyle = Y; x.fillStyle = Y; x.lineWidth = P(0.12); x.lineCap = 'butt';
  for (const z of [-2.3, 2.3]) { x.beginPath(); x.moveTo(X(-11.8), Z(z)); x.lineTo(X(-3.6), Z(z)); x.moveTo(X(3.6), Z(z)); x.lineTo(X(23.6), Z(z)); x.moveTo(X(30.8), Z(z)); x.lineTo(X(37.2), Z(z)); x.stroke(); }
  for (const fx of [0, 27.2]) {
    x.lineWidth = P(0.3); x.setLineDash([P(0.42), P(0.42)]); x.beginPath(); x.arc(X(fx), Z(0), P(2.95), 0, TAU); x.stroke(); x.setLineDash([]);
    x.lineWidth = P(0.05); x.beginPath(); x.arc(X(fx), Z(0), P(3.2), 0, TAU); x.stroke(); x.beginPath(); x.arc(X(fx), Z(0), P(2.7), 0, TAU); x.stroke();
  }
  for (const hx of [8.75, 17.65]) {
    x.save(); x.beginPath(); x.rect(X(hx), Z(-3.3), P(0.42), P(6.6)); x.clip(); x.fillRect(X(hx), Z(-3.3), P(0.42), P(6.6)); x.fillStyle = '#0c0c0c';
    for (let k = -2; k < 34; k++) { x.beginPath(); const z0 = -3.3 + k * 0.42; x.moveTo(X(hx), Z(z0)); x.lineTo(X(hx + 0.42), Z(z0 + 0.42)); x.lineTo(X(hx + 0.42), Z(z0 + 0.63)); x.lineTo(X(hx), Z(z0 + 0.21)); x.fill(); }
    x.restore(); x.fillStyle = Y;
  }
  x.font = `700 ${P(1.5)}px "DIN Condensed","Arial Narrow",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.save(); x.translate(X(6.6), Z(0)); x.rotate(PI / 2); x.fillText('07', 0, 0); x.restore();
  x.save(); x.translate(X(21.2), Z(0)); x.rotate(PI / 2); x.fillText('07B', 0, 0); x.restore();
  x.font = `700 ${P(0.42)}px "DIN Condensed","Arial Narrow",sans-serif`; x.fillStyle = '#c9c9c0';
  x.save(); x.translate(X(-8.6), Z(-3.1)); x.fillText('COOLANT BAY  B2', 0, 0); x.restore();
  x.save(); x.translate(X(27.2), Z(-4.1)); x.fillText('PUMP CORRIDOR  LOOP-B', 0, 0); x.restore();
  x.save(); x.translate(X(7.9), Z(0)); x.rotate(PI / 2); x.fillText('KEEP CLEAR', 0, 0); x.restore();
  x.fillStyle = Y;
  for (const ax of [-9.5, -6.2, 11.2, 18.8]) { x.beginPath(); x.moveTo(X(ax + 0.7), Z(0)); x.lineTo(X(ax), Z(-0.35)); x.lineTo(X(ax), Z(-0.12)); x.lineTo(X(ax - 0.8), Z(-0.12)); x.lineTo(X(ax - 0.8), Z(0.12)); x.lineTo(X(ax), Z(0.12)); x.lineTo(X(ax), Z(0.35)); x.fill(); }
  x.strokeStyle = Y; x.lineWidth = P(0.07);
  for (const [cx, cz] of COLUMNS) x.strokeRect(X(cx - 0.85), Z(cz - 0.85), P(1.7), P(1.7));
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 14000; i++) { x.globalAlpha = rr(0.15, 0.8); const s = rr(1, 7); x.beginPath(); x.ellipse(rr(0, paintC.width), rr(0, paintC.height), s, s * rr(0.3, 1), rr(0, 3), 0, TAU); x.fill(); }
  for (let i = 0; i < 380; i++) { x.globalAlpha = rr(0.2, 0.7); x.lineWidth = rr(1, 5); x.beginPath(); const a = rr(0, paintC.width), b = rr(0, paintC.height), an = rr(0, TAU), l = rr(20, 160); x.moveTo(a, b); x.lineTo(a + Math.cos(an) * l, b + Math.sin(an) * l); x.stroke(); }
}
const paintTex = texFrom(paintC, true, false); paintTex.flipY = false;

const puddleC = mkCanvas(768, 266);
{
  const x = puddleC.getContext('2d'), im = x.createImageData(768, 266);
  for (let j = 0, i = 0; j < 266; j++) for (let k = 0; k < 768; k++, i++) {
    const u = k / 768, v = j / 266, wx = u * WORLD_W - RX, wz = v * 18 - RZ, u1 = (((wx + 13) / 26) % 1 + 1) % 1;
    let m = fbm(u1, v, 5, 6, 4, 91) * 0.8 + fbm(u1, v, 3, 24, 16, 92) * 0.2;
    m += 0.1 * Math.exp(-((wx - 3) ** 2 + (wz + 1) ** 2) / 14) + 0.07 * Math.exp(-((wx + 5) ** 2 + (wz - 2) ** 2) / 10);
    m += 0.12 * Math.exp(-((wx - 24.5) ** 2 + (wz + 3.2) ** 2) / 16) + 0.11 * Math.exp(-((wx - 29.8) ** 2 + (wz - 3.2) ** 2) / 16) + 0.09 * Math.exp(-((wx - 27.2) ** 2 + wz ** 2) / 18);
    m -= 0.22 * (sstep(9.3, 9.9, wx) * (1 - sstep(17.2, 17.8, wx)) * (1 - sstep(3.0, 3.4, Math.abs(wz))));
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = clamp(m, 0, 1) * 255; im.data[i * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
}
const puddleTex = texFrom(puddleC, false, false); puddleTex.flipY = false;
FU.uPaint.value = paintTex;
FU.uPuddle.value = puddleTex;

// Signage & Live Telemetry Screens
function sign(w, h, pxw, pxh, draw, x, y, z, ry, o = {}) {
  const c = mkCanvas(pxw, pxh), ctx = c.getContext('2d'); draw(ctx, pxw, pxh);
  if (o.wear) {
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < o.wear; i++) { ctx.globalAlpha = rr(0.2, 0.9); const s = rr(0.5, 4); ctx.beginPath(); ctx.ellipse(rr(0, pxw), rr(0, pxh), s, s * rr(0.3, 1), rr(0, 3), 0, TAU); ctx.fill(); }
  }
  const t = texFrom(c, true, false);
  const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: o.rough ?? 0.75, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  if (o.emissive) { m.emissiveMap = t; m.emissive.set(0xffffff); m.emissiveIntensity = o.emissive; }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.position.set(x, y, z); mesh.rotation.y = ry; if (o.rx) mesh.rotation.x = o.rx; mesh.receiveShadow = true;
  (o.parent || scene).add(mesh); addNoAO(mesh); return { mesh, c, ctx, t };
}
const FONT = '"DIN Condensed","Arial Narrow","Helvetica Neue",sans-serif';
sign(6.2, 1.25, 1024, 206, (x, w, h) => {
  x.fillStyle = 'rgba(214,214,205,.9)'; x.font = `700 170px ${FONT}`; x.textBaseline = 'middle'; x.fillText('B2', 10, h / 2 + 8); x.fillRect(190, 30, 8, h - 60);
  x.font = `700 84px ${FONT}`; x.fillText('SUBSTATION 07', 222, 76); x.font = `400 50px ${FONT}`; x.fillStyle = 'rgba(214,214,205,.75)'; x.fillText('PRIMARY COOLANT LOOP  ·  LEVEL −2', 224, 152);
}, -3.25, 2.05, -RZ + 0.004, 0, { wear: 2600 });
sign(6.6, 1.25, 1080, 206, (x, w, h) => {
  x.fillStyle = 'rgba(214,214,205,.9)'; x.font = `700 170px ${FONT}`; x.textBaseline = 'middle'; x.fillText('07B', 8, h / 2 + 8); x.fillRect(250, 30, 8, h - 60);
  x.font = `700 80px ${FONT}`; x.fillText('COOLANT PUMP CORRIDOR', 280, 76); x.font = `400 48px ${FONT}`; x.fillStyle = 'rgba(214,214,205,.75)'; x.fillText('HIGH-PRESSURE TURBINE LOOP  ·  SECTOR B', 282, 152);
}, 27.2, 2.05, -RZ + 0.004, 0, { wear: 2200 });
sign(1.5, 0.5, 512, 170, (x, w, h) => {
  x.fillStyle = '#d6a610'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.fillRect(8, 8, w - 16, h - 16); x.fillStyle = '#d6a610';
  x.font = `700 74px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⚡ DANGER 11 kV', w / 2, 60); x.font = `400 40px ${FONT}`; x.fillText('AUTHORISED PERSONNEL ONLY', w / 2, 126);
}, -RX + 0.004, 3.0, -4.3, PI / 2, { wear: 500, rough: 0.5 });
sign(2.6, 0.62, 640, 152, (x, w, h) => { x.fillStyle = 'rgba(214,214,205,.85)'; x.font = `700 120px ${FONT}`; x.textBaseline = 'middle'; x.fillText('PUMP BAY  →', 16, h / 2 + 8); }, 3.25, 2.0, RZ - 0.004, PI, { wear: 1400 });
const liftSign = sign(3.0, 0.5, 768, 128, () => {}, RX2 - 0.55, 4.65, 0, -PI / 2, { emissive: 2.0, rough: 0.3 });
function updateLiftSign(open) {
  const x = liftSign.ctx, w = 768, h = 128; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  x.fillStyle = open ? '#1c0402' : '#1a1204'; x.fillRect(0, 0, w, h);
  x.fillStyle = open ? '#ff4228' : '#ffb420'; x.font = `700 68px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(open ? 'WARNING  ·  AEGIS-09 DEPLOYED' : 'SECTOR 08  ·  AUXILIARY LIFT', w / 2, h / 2 + 6);
  liftSign.t.needsUpdate = true;
}
updateLiftSign(false);

COLUMNS.forEach(([x, z, lbl]) => {
  for (const [dx, ry] of [[-0.455, -PI / 2], [0.455, PI / 2]]) {
    sign(0.6, 0.4, 192, 128, (c, w, h) => { c.fillStyle = 'rgba(214,214,205,.85)'; c.font = `700 120px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lbl, w / 2, h / 2 + 8); }, x + dx, 2.3, z, ry, { wear: 300 });
  }
});
const doorSign = sign(3.4, 0.42, 1024, 128, () => {}, RX - 0.72, 4.75, 0, -PI / 2, { emissive: 2.6, rough: 0.3 });
function updateDoorSign(open) {
  const x = doorSign.ctx, w = 1024, h = 128; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  x.fillStyle = open ? '#021612' : '#120000'; x.fillRect(0, 0, w, h);
  x.fillStyle = open ? '#35ffc0' : '#ff2a12'; x.font = `700 86px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(open ? 'BREACH OPEN  ·  PUMP CORRIDOR →' : 'LOCKDOWN  ·  SECTOR SEALED', w / 2, h / 2 + 8);
  doorSign.t.needsUpdate = true;
}
updateDoorSign(false);

sign(1.9, 1.3, 512, 350, (x, w, h) => { x.fillStyle = 'rgba(214,214,205,.8)'; x.font = `700 330px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('07', w / 2, h / 2 + 22); }, RX - 0.31, 2.6, -1.33, -PI / 2, { wear: 1500, parent: doorLeafL });

const screens = [
  ...[3.65, 4.95].map(z => sign(0.84, 0.48, 420, 240, () => {}, -RX + 0.398, 1.42, z, PI / 2, { emissive: 1.6, rough: 0.15 })),
  sign(0.84, 0.48, 420, 240, () => {}, RX2 - 0.418, 1.42, -5.2, -PI / 2, { emissive: 1.6, rough: 0.15 }),
];
export function drawScreens(simTime) {
  screens.forEach((s, i) => {
    const x = s.ctx, w = 420, h = 240; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#020b0f'; x.fillRect(0, 0, w, h);
    x.font = '700 17px Menlo,Consolas,monospace'; x.fillStyle = '#35e0c8';
    x.fillText(i === 0 ? 'SUBSTATION 07 // STATUS' : i === 1 ? 'LOOP-B  THERMAL' : 'PUMP CORRIDOR 07-B // TELEMETRY', 12, 22);
    x.fillStyle = '#12403c'; x.fillRect(12, 30, w - 24, 1);
    x.font = '13px Menlo,Consolas,monospace';
    if (i === 0 || i === 2) {
      const open = doorState.target > 0.5;
      const rows = [
        ['CONTAINMENT', 'BREACH', '#ff4a30'],
        ['BLAST DOOR', open ? 'UNSEALED' : 'SEALED', open ? '#35ffc0' : '#ffb030'],
        ['PUMP A / B', 'OVERDRIVE', '#35e0c8'],
        ['HOSTILES', String(window.__hostiles ?? 0).padStart(2, '0') + ' ACTIVE', '#ff4a30'],
        ['COOLANT', (71 + Math.sin(simTime * 0.3) * 3).toFixed(1) + ' %', '#35e0c8'],
        ['GRID LOAD', (11.2 + Math.sin(simTime * 0.7) * 0.4).toFixed(2) + ' kV', '#35e0c8'],
      ];
      rows.forEach((r, k) => { x.fillStyle = '#6fa8a0'; x.fillText(r[0], 14, 56 + k * 24); x.fillStyle = r[2]; x.fillText(r[1], 190, 56 + k * 24); });
      if (((simTime * 2) | 0) % 2) { x.fillStyle = '#ff4a30'; x.fillRect(12, 204, w - 24, 24); x.fillStyle = '#020b0f'; x.font = '700 15px Menlo,monospace'; x.fillText('!! SENTRY & BREACHER UNITS ACTIVE !!', 36, 221); }
    } else {
      x.strokeStyle = '#35e0c8'; x.lineWidth = 1.5; x.beginPath();
      for (let k = 0; k < 100; k++) { const y = 120 + Math.sin(k * 0.22 + simTime * 2) * 26 * Math.sin(k * 0.05 + simTime * 0.4) + Math.sin(k * 0.9 + simTime * 5) * 5; k ? x.lineTo(12 + k * 4, y) : x.moveTo(12, y); }
      x.stroke();
    }
    s.t.needsUpdate = true;
  });
}

/* ───────────────────────── Lights (including Phase 2.2 Zone 2 Shadow SpotLight) ───────────────────────── */
export const fanSpot = new THREE.SpotLight(0xc4dcff, 8.5, 0, 0.172, 0.22, 0);
fanSpot.position.set(0, 16, 0); fanSpot.target.position.set(0, 0, 0);
fanSpot.castShadow = true; fanSpot.shadow.mapSize.set(2048, 2048); fanSpot.shadow.camera.near = 8; fanSpot.shadow.camera.far = 17; fanSpot.shadow.bias = -0.0004; fanSpot.shadow.normalBias = 0.02; fanSpot.shadow.radius = 2;
scene.add(fanSpot, fanSpot.target);

export const flood = new THREE.SpotLight(0xffa860, 1000, 40, 0.8, 0.7, 2);
flood.position.set(RX - 0.95, 5.22, -7.55); flood.target.position.set(-2.5, 0, 2.2);
flood.castShadow = true; flood.shadow.mapSize.set(2048, 2048); flood.shadow.camera.near = 0.6; flood.shadow.camera.far = 34; flood.shadow.bias = -0.0006; flood.shadow.normalBias = 0.03; flood.shadow.radius = 2.5; flood.shadow.autoUpdate = false; flood.shadow.needsUpdate = true;
scene.add(flood, flood.target);

// Phase 2.2 Upgrade: Real-time shadow-casting turbine SpotLight in Zone 2!
export const fanSpot2 = new THREE.SpotLight(0xb8e0ff, 9.2, 0, 0.178, 0.24, 0);
fanSpot2.position.set(27.2, 16, 0); fanSpot2.target.position.set(27.2, 0, 0);
fanSpot2.castShadow = true; fanSpot2.shadow.mapSize.set(2048, 2048); fanSpot2.shadow.camera.near = 8; fanSpot2.shadow.camera.far = 17; fanSpot2.shadow.bias = -0.0004; fanSpot2.shadow.normalBias = 0.02; fanSpot2.shadow.radius = 2;
scene.add(fanSpot2, fanSpot2.target);

registerShadowLights(fanSpot, flood, fanSpot2);

export const tubeLights = [[-3.25, 3.1, -RZ + 1.5], [3.25, 3.1, -RZ + 1.5], [-3.25, 3.1, RZ - 1.5], [3.25, 3.1, RZ - 1.5]].map(p => {
  const l = new THREE.PointLight(0xb4e2ff, 24, 16, 2); l.position.set(...p); scene.add(l); return l;
});
export const z2Lights = [
  [20.2, 3.6, -RZ + 2.0, 0x9cd8ff, 34, 20],
  [34.2, 3.6, RZ - 2.0, 0x9cd8ff, 34, 20],
  [24.5, 3.2, 3.5, 0xffaa60, 22, 16],
  [38.8, 3.0, 0, 0xff5a30, 26, 16],
].map(([x, y, z, col, int, dist]) => { const l = new THREE.PointLight(col, int, dist, 2); l.position.set(x, y, z); scene.add(l); return l; });

const beaconL = new THREE.PointLight(0xff7a10, 0, 11, 2); beaconL.position.set(RX - 1.0, 5.1, 0); scene.add(beaconL);
const doorL = new THREE.PointLight(0xff3018, 9, 11, 2); doorL.position.set(RX + 0.6, 4.1, 0); scene.add(doorL);
const consoleL = new THREE.PointLight(0x40ffe0, 2.2, 5, 2); consoleL.position.set(-RX + 1.0, 1.4, 4.3); scene.add(consoleL);
const vmFill = new THREE.PointLight(0xbcd2ff, 0.24, 1.6, 2); vmFill.position.set(-0.28, 0.26, 0.5); camera.add(vmFill);
export const dynLights = [];
for (let i = 0; i < 5; i++) { const l = new THREE.PointLight(0xffffff, 0, 14, 2); l.userData.ttl = 0; scene.add(l); dynLights.push(l); }

export function flash(pos, color, peak, dur, dist = 14) {
  let b = dynLights[0];
  for (const l of dynLights) if (!l.userData.held && l.userData.ttl < b.userData.ttl) b = l;
  if (b.userData.held) return;
  b.position.copy(pos); b.color.set(color); b.distance = dist;
  b.userData.peak = peak; b.userData.dur = dur; b.userData.ttl = dur; b.intensity = peak;
}

/* ───────────────────────── Volumetric Shafts & Dust ───────────────────────── */
const coneMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  uniforms: { uT: { value: 0 }, uRot: { value: 0 }, uK: { value: 1 } },
  vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: `uniform float uT, uRot, uK; varying vec3 vP; varying vec3 vN; varying vec3 vV;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ float a = atan(vP.z, vP.x); float y = (vP.y + 3.0) / 6.0;
      float edge = pow(abs(dot(normalize(vN), vV)), 1.6);
      float blades = 0.5 + 0.5 * smoothstep(-0.25, 0.55, sin(5.0 * (a + uRot)));
      float streak = 0.65 + 0.35 * n(vec2(a * 9.0, 1.0));
      float haze = 0.7 + 0.3 * n(vec2(a * 3.0 + uT * 0.05, y * 3.0 - uT * 0.12));
      float v = mix(0.25, 1.0, y) * smoothstep(0.0, 0.08, y) * (1.0 - 0.75 * smoothstep(0.82, 1.0, y));
      gl_FragColor = vec4(vec3(0.62, 0.78, 1.0) * edge * blades * streak * haze * v * 0.5 * uK, 1.0); }`,
});
const coneMat2 = coneMat.clone();
export const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 2.52, 6, 64, 1, true), coneMat);
cone.position.set(0, 3, 0); cone.renderOrder = 5; scene.add(cone); addNoAO(cone);
export const cone2 = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 2.52, 6, 64, 1, true), coneMat2);
cone2.position.set(27.2, 3, 0); cone2.renderOrder = 5; scene.add(cone2); addNoAO(cone2);

const DUSTN = 560, dustP = new Float32Array(DUSTN * 3), dustS = [];
for (let i = 0; i < DUSTN; i++) {
  const cx = i < 340 ? 0 : 27.2, y = rr(0.1, 5.9), a = rr(0, TAU), r = Math.sqrt(R()) * lerp(2.5, 1.55, y / 6);
  dustP.set([cx + Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  dustS.push([rr(-0.05, 0.05), rr(-0.06, 0.02), rr(-0.05, 0.05), rr(0, 9), cx]);
}
const dustG = new THREE.BufferGeometry(); dustG.setAttribute('position', new THREE.BufferAttribute(dustP, 3));
export const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ map: dotTex, size: 0.014, transparent: true, opacity: 0.6, color: new THREE.Color(1.6, 1.9, 2.4), blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
dust.frustumCulled = false; scene.add(dust);

export function setBlastDoor(open, instant = false, onSteamPuff = null) {
  const prev = doorState.target;
  doorState.target = open ? 1 : 0;
  if (instant) {
    doorState.open = doorState.target;
    const off = doorState.open * 2.52;
    doorLeafL.position.z = -off; doorLeafR.position.z = off;
    doorColL[2] = -2.68 - off; doorColL[5] = -off;
    doorColR[2] = off; doorColR[5] = 2.68 + off;
  }
  if (prev !== doorState.target) {
    updateDoorSign(open);
    doorL.color.setHex(open ? 0x30ffc0 : 0xff3018);
    doorL.intensity = open ? 14 : 9;
    if (!instant && open) {
      play('door', new V3(RX, 2.2, 0), 1.2);
      if (onSteamPuff) onSteamPuff();
    }
  }
}

export function setLiftDoor(open, instant = false) {
  const prev = doorState.liftTarget;
  doorState.liftTarget = open ? 1 : 0;
  if (instant) {
    doorState.liftOpen = doorState.liftTarget;
    liftDoor.position.y = doorState.liftOpen * 4.25;
    liftCol[1] = doorState.liftOpen * 4.25;
  }
  if (prev !== doorState.liftTarget) {
    updateLiftSign(open);
    if (!instant && open) play('door', new V3(RX2, 2.2, 0), 1.3);
  }
}

let fanRot = 0, scrT = 0;
drawScreens(0);

export function updateWorld(dt, simTime) {
  fanRot += dt * 1.5; fan.rotation.y = fanRot; fan2.rotation.y = -fanRot * 1.15;
  coneMat.uniforms.uRot.value = fanRot; coneMat.uniforms.uT.value = simTime; coneMat.uniforms.uK.value = lerp(0.32, 1, sstep(2.2, 9, Math.hypot(camera.position.x, camera.position.z)));
  coneMat2.uniforms.uRot.value = -fanRot * 1.15; coneMat2.uniforms.uT.value = simTime; coneMat2.uniforms.uK.value = lerp(0.32, 1, sstep(2.2, 9, Math.hypot(camera.position.x - 27.2, camera.position.z)));
  for (const pr of pumpRotors) pr.rotation.x += dt * 9.5;
  for (const tk of pressTanks) if (tk.alive) {
    tk.hitF = Math.max(0, tk.hitF - dt * 5);
    tk.bandMat.emissiveIntensity = 4.5 + Math.sin(simTime * 5) * 1.5 + tk.hitF * 25;
  }

  if (Math.abs(doorState.open - doorState.target) > 1e-4) doorState.open = damp(doorState.open, doorState.target, 2.2, dt);
  else doorState.open = doorState.target;
  const off = doorState.open * 2.52;
  doorLeafL.position.z = -off; doorLeafR.position.z = off;
  doorColL[2] = -2.68 - off; doorColL[5] = -off;
  doorColR[2] = off; doorColR[5] = 2.68 + off;

  if (Math.abs(doorState.liftOpen - doorState.liftTarget) > 1e-4) doorState.liftOpen = damp(doorState.liftOpen, doorState.liftTarget, 2.0, dt);
  else doorState.liftOpen = doorState.liftTarget;
  liftDoor.position.y = doorState.liftOpen * 4.25;
  liftCol[1] = doorState.liftOpen * 4.25;

  const bp = Math.pow(Math.max(0, Math.sin(simTime * 3.2)), 3);
  beaconL.intensity = bp * 70; beaconMat.emissiveIntensity = 1.5 + bp * 30;
  const fl = (Math.sin(simTime * 31) > 0.2 || vn(simTime * 6, 0, 256, 256, 3) > 0.35) ? 1 : 0.08;
  M.tubeF.emissiveIntensity = 7 * fl; tubeLights[2].intensity = 24 * (0.55 + 0.45 * fl);
  for (const b of blinkers) b[0].visible = ((simTime + b[2]) % b[1]) < b[1] * 0.5;

  for (let i = 0; i < DUSTN; i++) {
    const s = dustS[i], cx = s[4], j = i * 3;
    dustP[j] += (s[0] + Math.sin(simTime * 0.4 + s[3]) * 0.03) * dt;
    dustP[j + 1] += s[1] * dt;
    dustP[j + 2] += (s[2] + Math.cos(simTime * 0.33 + s[3]) * 0.03) * dt;
    const rm = lerp(2.5, 1.55, dustP[j + 1] / 6);
    if (dustP[j + 1] < 0.05 || Math.hypot(dustP[j] - cx, dustP[j + 2]) > rm) {
      const a = rr(0, TAU), r = Math.sqrt(R()) * 1.5;
      dustP[j] = cx + Math.cos(a) * r; dustP[j + 1] = rr(4.5, 5.9); dustP[j + 2] = Math.sin(a) * r;
    }
  }
  dustG.attributes.position.needsUpdate = true;

  for (const l of dynLights) {
    if (l.userData.ttl > 0) {
      l.userData.ttl -= dt;
      l.intensity = l.userData.peak * Math.max(0, l.userData.ttl / l.userData.dur) ** 2;
    } else if (!l.userData.held) l.intensity = 0;
  }
  scrT += dt;
  if (scrT > 0.25) { scrT = 0; drawScreens(simTime); }
}
