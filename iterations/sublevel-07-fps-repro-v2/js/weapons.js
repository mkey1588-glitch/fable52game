import { PI, TAU, clamp, lerp } from './config.js';
import {
  THREE, V3, RoundedBoxGeometry, R, rr,
  camera, M, emis, mkCanvas, texFrom, Kit, addNoAO,
} from './engine.js';
import { play } from './audio.js';
import { rayBoxes, inHole, flash, pressTanks } from './world.js';
import {
  flareTex, holeTex, sparks, puff, decal, nextShell, tracer,
  drones, breachers, bosses, explodeDrone, explodeBreacher, explodeBoss, rupturePressTank,
} from './entities.js';

const _up = new V3(0, 1, 0), _zAxis = new V3(0, 0, 1);
function segm(kit, a, b, r0, r1, mat, seg = 14) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1);
  kit.put(g, mat, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(_up, d.normalize()), new V3(1, 1, 1)), 'keep');
}

export const wpRoot = new THREE.Group(); wpRoot.scale.setScalar(0.35); camera.add(wpRoot);
export const gun = new THREE.Group(); wpRoot.add(gun);
export const vk9Grp = new THREE.Group(), sg12Grp = new THREE.Group(), sgPumpGrp = new THREE.Group();
export const magGrp = new THREE.Group(), leftHandGrp = new THREE.Group();
gun.add(vk9Grp, sg12Grp, leftHandGrp);
sg12Grp.visible = false;

export const SIGHT_Y = 0.1175;
export const MUZ_VK9 = new V3(0, 0.04, -0.66);
export const MUZ_SG12 = new V3(0, 0.046, -0.62);

const ammoC = mkCanvas(128, 56), ammoX = ammoC.getContext('2d'), ammoTex = texFrom(ammoC, true, false);
export let muzzleFlash, lensMat, retVK, retSG;
export const flashMats = [];

{
  const G = new Kit(), H = PI / 2;
  // 1) VK-9 CARBINE
  G.box(0.036, 0.052, 0.2, 0, 0, 0, M.gun, { r: 0.006 }); G.box(0.04, 0.046, 0.25, 0, 0.046, -0.02, M.gun, { r: 0.008 });
  G.box(0.022, 0.01, 0.44, 0, 0.073, -0.15, M.gun, { r: 0.002 });
  for (let i = 0; i < 28; i++) G.box(0.0245, 0.006, 0.0085, 0, 0.081, 0.06 - i * 0.0157, M.gun, { r: 0 });
  G.cyl(0.031, 0.031, 0.28, 0, 0.04, -0.285, M.gun, { rx: H, seg: 8 });
  G.cyl(0.033, 0.033, 0.012, 0, 0.04, -0.15, M.steelDark, { rx: H, seg: 8 });
  G.cyl(0.033, 0.033, 0.012, 0, 0.04, -0.42, M.steelDark, { rx: H, seg: 8 });
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    G.box(0.004, 0.011, 0.038, s * 0.0292, 0.04, -0.185 - k * 0.058, M.black, { r: 0 });
    G.box(0.011, 0.004, 0.038, s * 0.0207, 0.0193, -0.185 - k * 0.058, M.black, { r: 0, rz: s * 0.785 });
  }
  G.cyl(0.0098, 0.0098, 0.22, 0, 0.04, -0.5, M.steelDark, { rx: H, seg: 14 });
  G.box(0.03, 0.034, 0.03, 0, 0.044, -0.445, M.gun, { r: 0.005 });
  G.cyl(0.0155, 0.0155, 0.075, 0, 0.04, -0.62, M.gun, { rx: H, seg: 14 });
  for (let k = 0; k < 3; k++) G.cyl(0.0162, 0.0162, 0.007, 0, 0.04, -0.6 - k * 0.018, M.black, { rx: H, seg: 14 });
  G.box(0.04, 0.05, 0.072, 0, -0.045, -0.05, M.gun, { r: 0.006 });
  G.box(0.012, 0.005, 0.075, 0, -0.06, 0.03, M.gun, { r: 0.002 });
  G.box(0.034, 0.105, 0.046, 0, -0.075, 0.082, M.poly, { rx: 0.3, r: 0.012 });
  G.cyl(0.0155, 0.0155, 0.17, 0, 0.034, 0.18, M.gun, { rx: H, seg: 14 });
  G.box(0.04, 0.09, 0.12, 0, 0.012, 0.27, M.poly, { r: 0.012 });
  G.box(0.042, 0.12, 0.02, 0, 0.002, 0.335, M.rubber, { r: 0.006 });
  G.box(0.052, 0.012, 0.022, 0, 0.064, 0.105, M.gun, { r: 0.003 });
  G.box(0.004, 0.022, 0.052, 0.0205, 0.05, -0.02, M.black, { r: 0 });
  G.box(0.003, 0.014, 0.034, 0.021, 0.05, -0.026, M.brass, { r: 0 });
  G.box(0.03, 0.014, 0.066, 0, 0.089, 0, M.gun, { r: 0.003 });
  for (const s of [-1, 1]) G.box(0.004, 0.044, 0.05, s * 0.021, 0.118, -0.002, M.gun, { r: 0.0015 });
  G.box(0.046, 0.004, 0.05, 0, 0.141, -0.002, M.gun, { r: 0.0015 });
  G.box(0.046, 0.008, 0.012, 0, 0.098, -0.024, M.gun, { r: 0.002 });
  G.box(0.02, 0.012, 0.03, 0, 0.09, -0.385, M.gun, { r: 0.003 });
  G.box(0.004, 0.016, 0.006, 0, 0.1, -0.385, M.gun, { r: 0.001 });
  G.box(0.024, 0.028, 0.075, 0.044, 0.046, -0.3, M.poly, { r: 0.005 });
  G.box(0.004, 0.004, 0.004, 0.044, 0.062, -0.27, M.ledG, { r: 0 });
  vk9Grp.add(G.build({ cast: false, layer: 1 }));

  const Mg = new Kit();
  Mg.box(0.027, 0.15, 0.054, 0, -0.125, -0.05, M.gun, { rx: 0.1, r: 0.005 });
  Mg.box(0.031, 0.012, 0.06, 0, -0.2, -0.058, M.poly, { rx: 0.1, r: 0.004 });
  for (let k = 0; k < 4; k++) Mg.box(0.0285, 0.004, 0.03, 0, -0.1 - k * 0.022, -0.047 - k * 0.002, M.steelDark, { rx: 0.1, r: 0 });
  magGrp.add(Mg.build({ cast: false, layer: 1 }));
  vk9Grp.add(magGrp);

  // 2) SG-12 ARC-SHOTGUN
  const SG = new Kit();
  SG.box(0.046, 0.068, 0.28, 0, 0.032, -0.01, M.gun, { r: 0.008 });
  SG.box(0.048, 0.022, 0.09, 0, 0.058, -0.06, M.pOrange, { r: 0.004 });
  SG.box(0.004, 0.024, 0.065, 0.0235, 0.044, -0.03, M.black, { r: 0 });
  SG.box(0.003, 0.018, 0.052, 0.024, 0.044, -0.03, M.steel, { r: 0 });
  SG.cyl(0.0155, 0.0155, 0.48, 0, 0.052, -0.37, M.steelDark, { rx: H, seg: 16 });
  SG.cyl(0.0135, 0.0135, 0.44, 0, 0.018, -0.35, M.gun, { rx: H, seg: 14 });
  SG.box(0.038, 0.026, 0.38, 0, 0.066, -0.33, M.pDark, { r: 0.004 });
  for (let k = 0; k < 9; k++) SG.box(0.04, 0.006, 0.02, 0, 0.072, -0.16 - k * 0.038, M.black, { r: 0 });
  for (const s of [-1, 1]) SG.box(0.005, 0.007, 0.34, s * 0.021, 0.048, -0.36, M.cyanStrip, { r: 0 });
  SG.box(0.044, 0.058, 0.055, 0, 0.038, -0.59, M.steelDark, { r: 0.006 });
  SG.cyl(0.017, 0.017, 0.02, 0, 0.052, -0.615, M.black, { rx: H, seg: 14 });
  SG.box(0.036, 0.105, 0.048, 0, -0.072, 0.085, M.poly, { rx: 0.32, r: 0.012 });
  SG.box(0.042, 0.085, 0.21, 0, 0.015, 0.22, M.poly, { r: 0.012 });
  SG.box(0.044, 0.115, 0.022, 0, 0.004, 0.33, M.rubber, { r: 0.006 });
  SG.box(0.032, 0.014, 0.07, 0, 0.089, 0, M.gun, { r: 0.003 });
  for (const s of [-1, 1]) SG.box(0.004, 0.044, 0.05, s * 0.021, 0.118, -0.002, M.gun, { r: 0.0015 });
  SG.box(0.046, 0.004, 0.05, 0, 0.141, -0.002, M.gun, { r: 0.0015 });
  sg12Grp.add(SG.build({ cast: false, layer: 1 }));

  const SP = new Kit();
  SP.box(0.054, 0.044, 0.17, 0, 0.008, -0.28, M.poly, { r: 0.01 });
  SP.box(0.056, 0.012, 0.15, 0, 0.02, -0.28, M.pOrange, { r: 0.003 });
  for (let k = 0; k < 7; k++) SP.box(0.057, 0.036, 0.008, 0, 0.006, -0.215 - k * 0.021, M.rubber, { r: 0.002 });
  sgPumpGrp.add(SP.build({ cast: false, layer: 1 }));
  sg12Grp.add(sgPumpGrp);

  const ring = (kit, a, b, t, r, tube, mat) => {
    const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A).normalize();
    kit.put(new THREE.TorusGeometry(r, tube, 6, 20), mat, new THREE.Matrix4().compose(A.lerp(B, t), new THREE.Quaternion().setFromUnitVectors(_zAxis, d), new V3(1, 1, 1)), 'keep');
  };

  // Right trigger hand (static on grip)
  const RHd = new Kit();
  RHd.box(0.05, 0.09, 0.052, 0.001, -0.078, 0.09, M.glove, { rx: 0.3, r: 0.018 });
  for (let k = 0; k < 3; k++) RHd.geo(new THREE.CapsuleGeometry(0.0105, 0.034, 4, 10), -0.004, -0.062 - k * 0.021, 0.058 + k * 0.007, M.glove, { rz: H });
  RHd.geo(new THREE.CapsuleGeometry(0.0105, 0.05, 4, 10), -0.024, -0.03, 0.06, M.glove, { rx: H + 0.25 });
  RHd.geo(new THREE.CapsuleGeometry(0.0095, 0.04, 4, 10), 0.023, -0.03, 0.04, M.glove, { rx: H });
  RHd.box(0.052, 0.03, 0.05, 0.002, -0.03, 0.105, M.glove, { rx: 0.2, r: 0.012 });
  RHd.box(0.04, 0.012, 0.036, -0.006, -0.018, 0.1, M.poly, { rx: 0.2, rz: 0.2, r: 0.004 });
  segm(RHd, [0.004, -0.11, 0.115], [0.03, -0.17, 0.21], 0.034, 0.03, M.glove);
  segm(RHd, [0.022, -0.155, 0.185], [0.11, -0.33, 0.52], 0.052, 0.042, M.sleeve);
  RHd.geo(new THREE.TorusGeometry(0.041, 0.007, 6, 18), 0.024, -0.158, 0.19, M.poly, { rx: 0.55, rz: -0.2 });
  const RA = [0.022, -0.155, 0.185], RB = [0.11, -0.33, 0.52];
  for (const [t, r] of [[0.12, 0.0515], [0.3, 0.05], [0.5, 0.048]]) ring(RHd, RA, RB, t, r, 0.0045, M.sleeve);
  ring(RHd, RA, RB, 0.02, 0.051, 0.008, M.poly);
  gun.add(RHd.build({ cast: false, layer: 1 }));

  // Left support hand + wrist ECG (grouped in leftHandGrp so it racks smoothly with SG-12 pump!)
  const LHd = new Kit();
  LHd.box(0.07, 0.034, 0.1, -0.004, -0.004, -0.275, M.glove, { r: 0.014 });
  LHd.geo(new THREE.CapsuleGeometry(0.0105, 0.055, 4, 10), -0.036, 0.034, -0.285, M.glove, { rx: H - 0.15 });
  LHd.box(0.02, 0.05, 0.03, -0.036, 0.012, -0.255, M.glove, { r: 0.009 });
  for (let k = 0; k < 4; k++) LHd.geo(new THREE.CapsuleGeometry(0.0098, 0.03, 4, 10), 0.034, 0.028 + (k % 2) * 0.003, -0.31 + k * 0.022, M.glove, { rz: 0.15 });
  LHd.box(0.045, 0.012, 0.07, -0.004, -0.024, -0.27, M.poly, { r: 0.004 });
  segm(LHd, [-0.012, -0.015, -0.235], [-0.06, -0.07, -0.15], 0.034, 0.031, M.glove);
  segm(LHd, [-0.05, -0.06, -0.165], [-0.4, -0.36, 0.22], 0.05, 0.041, M.sleeve);
  LHd.geo(new THREE.TorusGeometry(0.042, 0.007, 6, 18), -0.055, -0.064, -0.158, M.poly, { rx: 1.0, rz: 0.5 });
  const LA = [-0.05, -0.06, -0.165], LB = [-0.4, -0.36, 0.22];
  for (const [t, r] of [[0.1, 0.05], [0.2, 0.0495], [0.34, 0.0485], [0.5, 0.047]]) ring(LHd, LA, LB, t, r, 0.0045, M.sleeve);
  ring(LHd, LA, LB, 0.02, 0.05, 0.008, M.poly);
  let wristAt;
  {
    const A = new V3(...LA), B = new V3(...LB), d = B.clone().sub(A).normalize(), q = new THREE.Quaternion().setFromUnitVectors(_up, d), c = A.clone().lerp(B, 0.15), up = new V3(0.35, 0.9, 0.25).projectOnPlane(d).normalize();
    const mk = (g, m, off) => LHd.put(g, m, new THREE.Matrix4().compose(c.clone().addScaledVector(up, off), q, new V3(1, 1, 1)), 'keep');
    mk(new RoundedBoxGeometry(0.05, 0.075, 0.016, 2, 0.005), M.poly, 0.05);
    mk(new RoundedBoxGeometry(0.062, 0.02, 0.104, 1, 0.004), M.rubber, 0);
    wristAt = { c: c.clone().addScaledVector(up, 0.0585), q, up };
  }
  leftHandGrp.add(LHd.build({ cast: false, layer: 1 }));
  {
    const wc = mkCanvas(96, 128), wx = wc.getContext('2d');
    wx.fillStyle = '#02090b'; wx.fillRect(0, 0, 96, 128); wx.fillStyle = '#39e6d0'; wx.font = '700 15px Menlo,monospace';
    wx.fillText('VITALS', 8, 20); wx.fillText('OK', 8, 40); wx.strokeStyle = '#39e6d0'; wx.lineWidth = 2; wx.beginPath();
    for (let k = 0; k < 20; k++) { const y = 80 + (k % 5 === 2 ? -22 : k % 5 === 3 ? 14 : 0); k ? wx.lineTo(6 + k * 4.4, y) : wx.moveTo(6, y); }
    wx.stroke(); wx.fillStyle = '#ff7a30'; wx.fillRect(8, 104, 60, 8);
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.062), new THREE.MeshBasicMaterial({ map: texFrom(wc, true, false), color: new THREE.Color(1.3, 1.3, 1.3), fog: false }));
    wm.position.copy(wristAt.c);
    wm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(new V3(0, 1, 0).applyQuaternion(wristAt.q), wristAt.up).normalize(), new V3(0, 1, 0).applyQuaternion(wristAt.q), wristAt.up));
    wm.layers.set(1); leftHandGrp.add(wm);
  }

  // Optic glass + dual reticles + OLED ammo screen + muzzle flash
  lensMat = new THREE.MeshBasicMaterial({ color: 0x2c5560, transparent: true, opacity: 0.16, depthWrite: false, fog: false });
  const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.038, 0.04), lensMat); lens.position.set(0, 0.118, -0.018); lens.layers.set(1); gun.add(lens);

  const rc = mkCanvas(64, 64), rx = rc.getContext('2d');
  rx.strokeStyle = '#ff3020'; rx.lineWidth = 2.5; rx.beginPath(); rx.arc(32, 32, 17, 0, TAU); rx.stroke();
  rx.fillStyle = '#ff3020'; rx.beginPath(); rx.arc(32, 32, 3, 0, TAU); rx.fill();
  for (let k = 0; k < 4; k++) { rx.save(); rx.translate(32, 32); rx.rotate(k * H); rx.fillRect(-1.2, 17, 2.4, 8); rx.restore(); }
  retVK = new THREE.Mesh(new THREE.PlaneGeometry(0.0085, 0.0085), new THREE.MeshBasicMaterial({ map: texFrom(rc, true, false), color: new THREE.Color(3, 1.2, 1), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  retVK.position.set(0, SIGHT_Y, -0.017); retVK.layers.set(1); vk9Grp.add(retVK);

  const rc2 = mkCanvas(64, 64), rx2 = rc2.getContext('2d');
  rx2.strokeStyle = '#3ce8ff'; rx2.lineWidth = 3; rx2.beginPath(); rx2.arc(32, 32, 22, 0, TAU); rx2.stroke();
  rx2.fillStyle = '#ffb840'; rx2.beginPath(); rx2.arc(32, 32, 2.5, 0, TAU); rx2.fill();
  retSG = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.014), new THREE.MeshBasicMaterial({ map: texFrom(rc2, true, false), color: new THREE.Color(1.2, 2.8, 3.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  retSG.position.set(0, SIGHT_Y, -0.017); retSG.layers.set(1); sg12Grp.add(retSG);

  const ad = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.013), new THREE.MeshBasicMaterial({ map: ammoTex, color: new THREE.Color(1.6, 1.6, 1.6), fog: false }));
  ad.position.set(-0.0242, 0.05, 0.035); ad.rotation.y = -PI / 2; ad.layers.set(1); gun.add(ad);

  muzzleFlash = new THREE.Group(); muzzleFlash.position.copy(MUZ_VK9); muzzleFlash.visible = false; gun.add(muzzleFlash);
  for (let k = 0; k < 3; k++) {
    const m = new THREE.MeshBasicMaterial({ map: flareTex, color: new THREE.Color(7, 4.2, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    flashMats.push(m);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(k < 2 ? 0.34 : 0.2, k < 2 ? 0.13 : 0.2), m);
    if (k < 2) { p.rotation.order = 'ZYX'; p.rotation.set(0, H, k * H); p.position.z = -0.12; } else p.position.z = -0.03;
    p.layers.set(1); muzzleFlash.add(p);
  }
  addNoAO(muzzleFlash, lens, retVK, retSG);
}

export function drawAmmoScreen(n, maxN = 30, isSG = false) {
  ammoX.fillStyle = '#010506'; ammoX.fillRect(0, 0, 128, 56);
  const low = isSG ? n <= 2 : n <= 6;
  ammoX.fillStyle = low ? '#ff4a30' : isSG ? '#4ae8ff' : '#39e6d0';
  ammoX.font = '700 46px Menlo,Consolas,monospace'; ammoX.textAlign = 'right'; ammoX.textBaseline = 'middle';
  ammoX.fillText(String(n).padStart(2, '0'), 82, 30);
  const step = Math.max(1, maxN / 6);
  for (let k = 0; k < 6; k++) { ammoX.globalAlpha = n > k * step ? 1 : 0.2; ammoX.fillRect(92 + (k % 2) * 16, 8 + ((k / 2) | 0) * 14, 12, 10); }
  ammoX.globalAlpha = 1; ammoTex.needsUpdate = true;
}

/* ───────────────────────── Weapon State & Firing / Shell-by-Shell Reload ───────────────────────── */
export const WEAPONS = [
  { id: 'vk9', nameKey: 'wep_vk9', baseMag: 30, magMax: 30, ammo: 30, res: 180, resMax: 300, baseRof: 11.5, rof: 11.5, reloadDur: 1.9 },
  { id: 'sg12', nameKey: 'wep_sg12', baseMag: 8, magMax: 8, ammo: 8, res: 40, resMax: 64, baseRof: 1.55, rof: 1.55, reloadDur: 0.40 },
];

export const WP = {
  slot: 0, cool: 0, bloom: 0, ads: 0, kz: 0, kr: 0, swx: 0, swy: 0,
  reload: 0, shellReloading: false, shellTimer: 0, pumpSfxT: 0,
  sprint: 0, flashT: 0, swapT: 0, pumpT: 0, shieldHintT: 0,
};

export const curWep = () => WEAPONS[WP.slot];

export function applyWeaponMods(mods) {
  const capMul = mods.overCap > 0 ? 1 + 0.25 * mods.overCap : 1;
  const rofMul = mods.overCap > 0 ? 1 + 0.14 * mods.overCap : 1;
  WEAPONS[0].magMax = Math.round(WEAPONS[0].baseMag * capMul);
  WEAPONS[1].magMax = Math.round(WEAPONS[1].baseMag * capMul);
  WEAPONS[0].rof = +(WEAPONS[0].baseRof * rofMul).toFixed(2);
  WEAPONS[1].rof = +(WEAPONS[1].baseRof * rofMul).toFixed(2);
}

export function resetWeapons() {
  WEAPONS[0].magMax = WEAPONS[0].baseMag; WEAPONS[0].rof = WEAPONS[0].baseRof; WEAPONS[0].ammo = 30; WEAPONS[0].res = 180;
  WEAPONS[1].magMax = WEAPONS[1].baseMag; WEAPONS[1].rof = WEAPONS[1].baseRof; WEAPONS[1].ammo = 8; WEAPONS[1].res = 40;
  Object.assign(WP, {
    slot: 0, cool: 0, bloom: 0, ads: 0, kz: 0, kr: 0, swx: 0, swy: 0,
    reload: 0, shellReloading: false, shellTimer: 0, pumpSfxT: 0,
    sprint: 0, flashT: 0, swapT: 0, pumpT: 0, shieldHintT: 0,
  });
  vk9Grp.visible = true; sg12Grp.visible = false; leftHandGrp.position.z = 0; sgPumpGrp.position.z = 0;
  muzzleFlash.position.copy(MUZ_VK9); muzzleFlash.visible = false;
}

export function switchWeapon(slot, isPlaying, onHudAmmo) {
  slot = clamp(slot | 0, 0, 1);
  if (slot === WP.slot || !isPlaying) return;
  WP.slot = slot;
  WP.reload = 0; WP.shellReloading = false; WP.shellTimer = 0; WP.pumpSfxT = 0;
  WP.cool = 0.20; WP.ads = 0; WP.swapT = 0.24; WP.pumpT = 0;
  vk9Grp.visible = slot === 0; sg12Grp.visible = slot === 1;
  leftHandGrp.position.z = 0; sgPumpGrp.position.z = 0;
  muzzleFlash.position.copy(slot === 0 ? MUZ_VK9 : MUZ_SG12);
  play('swap');
  if (onHudAmmo) onHudAmmo();
}

export function startReload(isPlaying, mods) {
  const w = curWep();
  if (!isPlaying || WP.reload > 0 || WP.shellReloading || WP.swapT > 0 || w.ammo >= w.magMax || w.res <= 0) return;
  const speedMul = mods.fastPump > 0 ? 1 + 0.40 * mods.fastPump : 1;
  if (WP.slot === 1) {
    // Phase 1.4 Fix: True shell-by-shell pump reload (can be interrupted at any time by firing!)
    WP.shellReloading = true;
    WP.shellTimer = w.reloadDur / speedMul;
    WP.pumpSfxT = 0;
  } else {
    WP.reload = w.reloadDur / speedMul;
  }
}

const _f = new V3(), _o = new V3(), _hp = new V3(), _dir = new V3(), _cw = new V3(), _v = new V3(), _v2 = new V3();

function muzzleWorld(out) {
  return camera.localToWorld(out.copy(WP.slot === 0 ? MUZ_VK9 : MUZ_SG12).applyMatrix4(gun.matrix));
}

function traceRay(ox, oy, oz, dx, dy, dz, maxD) {
  let best = maxD, hitType = null, hitObj = null;
  const wh = rayBoxes(ox, oy, oz, dx, dy, dz, maxD);
  if (wh) { best = wh.t; hitType = 'wall'; }
  _dir.set(dx, dy, dz);

  for (const d of drones) {
    _v.set(d.pos.x - ox, d.pos.y - oy, d.pos.z - oz); const tc = _v.dot(_dir); if (tc < 0) continue;
    const d2 = _v.lengthSq() - tc * tc, r2 = 0.52 * 0.52; if (d2 > r2) continue;
    const t = tc - Math.sqrt(r2 - d2); if (t > 0 && t < best) { best = t; hitType = 'drone'; hitObj = d; }
  }
  for (const b of breachers) {
    _v.set(b.pos.x - ox, b.pos.y + 0.34 - oy, b.pos.z - oz); const tc = _v.dot(_dir); if (tc < 0) continue;
    const d2 = _v.lengthSq() - tc * tc, r2 = 0.47 * 0.47; if (d2 > r2) continue;
    const t = tc - Math.sqrt(r2 - d2); if (t > 0 && t < best) { best = t; hitType = 'breacher'; hitObj = b; }
  }
  for (const bs of bosses) {
    // Test vertical torso capsule approximated by 2 spheres (lower 0.7m, upper 1.45m)
    for (const cyOff of [0.75, 1.48]) {
      _v.set(bs.pos.x - ox, bs.pos.y + cyOff - oy, bs.pos.z - oz); const tc = _v.dot(_dir); if (tc < 0) continue;
      const rad = bs.shieldHp > 0 ? 1.02 : 0.74;
      const d2 = _v.lengthSq() - tc * tc, r2 = rad * rad; if (d2 > r2) continue;
      const t = tc - Math.sqrt(r2 - d2); if (t > 0 && t < best) { best = t; hitType = 'boss'; hitObj = bs; }
    }
  }
  for (const tk of pressTanks) if (tk.alive) {
    const rx = ox - tk.x, rz = oz - tk.z, a = dx * dx + dz * dz;
    if (a > 1e-8) {
      const b = rx * dx + rz * dz, c = rx * rx + rz * rz - 0.36 * 0.36, disc = b * b - a * c;
      if (disc >= 0) {
        const t = (-b - Math.sqrt(disc)) / a, hy = oy + dy * t;
        if (t > 0 && t < best && hy >= 0 && hy <= 1.44) { best = t; hitType = 'tank'; hitObj = tk; }
      }
    }
  }
  return { best, hitType, hitObj, wh };
}

export function fireWeapon(ctx) {
  const { P, G, mods, onHudAmmo, onAwardKill, onFeed, onHitMarker, addShake } = ctx;
  const w = curWep(), isSG = WP.slot === 1;
  if (WP.cool > 0 || WP.swapT > 0) return false;

  // Phase 1.4 Fix: Instant fire-interrupt during SG-12 shell-by-shell reload!
  if (isSG && (WP.shellReloading || WP.reload > 0)) {
    if (w.ammo > 0) {
      WP.shellReloading = false; WP.shellTimer = 0; WP.reload = 0;
    } else return false;
  } else if (WP.reload > 0) {
    return false;
  }

  if (w.ammo <= 0) {
    play('dry'); WP.cool = 0.28; startReload(true, mods);
    return false;
  }

  w.ammo--; WP.cool = 1 / w.rof; G.shots++; G.wShots++;
  const moving = Math.hypot(P.vel.x, P.vel.z) > 1.5;
  camera.updateMatrixWorld();
  const baseF = new V3(0, 0, -1).transformDirection(camera.matrixWorld);
  const baseR = new V3(1, 0, 0).transformDirection(camera.matrixWorld);
  const baseU = new V3(0, 1, 0).transformDirection(camera.matrixWorld);
  _o.setFromMatrixPosition(camera.matrixWorld);
  const mz = muzzleWorld(new V3());

  const pellets = isSG ? 8 : 1;
  const spread = isSG
    ? lerp(0.066, 0.035, WP.ads) + (moving ? 0.012 : 0)
    : lerp(0.011, 0.0015, WP.ads) + WP.bloom * lerp(0.03, 0.01, WP.ads) + (moving ? 0.006 : 0) + (P.ground ? 0 : 0.03);
  WP.bloom = Math.min(1, WP.bloom + (isSG ? 0.35 : 0.13));

  const vkDmgMul = mods.apCore > 0 ? 1 + 0.25 * mods.apCore : 1;
  const critMul = mods.apCore > 0 ? 1 + 0.25 * mods.apCore : 1;
  const empBonus = mods.empChain > 0 ? 0.5 * mods.empChain : 0;

  let anyHit = false, anyCrit = false, anyKill = false;
  // Phase 1.4 Fix: Independent per-shot flags instead of `if (p === 0)`!
  let playedHitSfx = false, playedWallSfx = false, chainedThisShot = false;

  for (let p = 0; p < pellets; p++) {
    const a = rr(0, TAU), rd = Math.sqrt(R()) * spread;
    _f.copy(baseF).addScaledVector(baseR, Math.cos(a) * rd).addScaledVector(baseU, Math.sin(a) * rd).normalize();
    const maxR = isSG ? 32 : 88;
    const { best, hitType, hitObj, wh } = traceRay(_o.x, _o.y, _o.z, _f.x, _f.y, _f.z, maxR);
    _hp.copy(_o).addScaledVector(_f, best);
    tracer(mz, _hp, isSG ? [1.6, 4.6, 6.8] : [5, 3.2, 1.4]);

    if (hitType === 'drone') {
      anyHit = true; const d = hitObj; if (d.hp <= 0) continue;
      _v.copy(_hp).sub(d.pos).normalize(); const fw = _v2.set(0, 0, 1).applyQuaternion(d.g.quaternion);
      const crit = _v.dot(fw) > 0.70; if (crit) anyCrit = true;
      const distAtt = isSG ? lerp(1, 0.45, clamp((best - 7) / 18, 0, 1)) : 1;
      const baseD = isSG ? (crit ? 26 * critMul : 16) : (crit ? 50 * critMul : 26) * vkDmgMul;
      d.hp -= baseD * distAtt; d.hitF = 1; d.vel.addScaledVector(_f, isSG ? 1.1 : 1.6);
      if (isSG) d.empT = Math.max(d.empT, 0.50 + empBonus);
      sparks(_hp, crit ? 14 : 8, 6, _v, 0.8, isSG ? [1.8, 5.5, 7.5] : crit ? [7, 2, 1] : [5, 3, 1], 0.42);
      if (!playedHitSfx) { playedHitSfx = true; flash(_hp, isSG ? 0x4ae8ff : 0xffc070, 28, 0.1, 6); play(isSG ? 'emp' : 'clang', _hp, 0.9); }
      if (isSG && mods.empChain > 0 && !chainedThisShot) {
        chainedThisShot = true;
        for (const o of [...drones]) if (o !== d && o.pos.distanceTo(d.pos) < 4.2) {
          o.hp -= 24 * mods.empChain; o.empT = Math.max(o.empT, 0.7); tracer(d.pos, o.pos, [1.5, 5.5, 8]);
          if (o.hp <= 0) { anyKill = true; onAwardKill('feed_chain', true); explodeDrone(o, P.pos, addShake); }
        }
      }
      if (d.hp <= 0) { anyKill = true; onAwardKill(crit ? 'feed_sentry_crit' : 'feed_sentry', crit); explodeDrone(d, P.pos, addShake); }
    } else if (hitType === 'breacher') {
      anyHit = true; const b = hitObj; if (b.hp <= 0) continue;
      b.core.getWorldPosition(_cw);
      // Phase 1.5 Fix: Strict dorsal Arc-Core sphere proximity check!
      const crit = _hp.distanceTo(_cw) < 0.205 && (_hp.y - b.pos.y >= 0.37);
      if (crit) anyCrit = true;
      const distAtt = isSG ? lerp(1, 0.45, clamp((best - 7) / 18, 0, 1)) : 1;
      const baseD = isSG ? (crit ? 28 * critMul : 17) : (crit ? 52 * critMul : 25) * vkDmgMul;
      b.hp -= baseD * distAtt; b.hitF = 1; b.vel.x += _f.x * (isSG ? 1.8 : 1.0); b.vel.z += _f.z * (isSG ? 1.8 : 1.0);
      if (isSG) b.empT = Math.max(b.empT, 0.48 + empBonus);
      sparks(_hp, crit ? 16 : 8, 6, new V3(0, 1, 0), 0.9, crit ? [2, 6.5, 8] : [5, 3, 1], 0.42);
      if (!playedHitSfx) { playedHitSfx = true; flash(_hp, crit ? 0x40f0ff : 0xffb860, 28, 0.1, 6); play(crit || isSG ? 'emp' : 'clang', _hp, 0.9); }
      if (isSG && mods.empChain > 0 && !chainedThisShot) {
        chainedThisShot = true;
        for (const o of [...breachers]) if (o !== b && o.pos.distanceTo(b.pos) < 4.2) {
          o.hp -= 24 * mods.empChain; o.empT = Math.max(o.empT, 0.7); tracer(b.pos.clone().add(new V3(0, 0.4, 0)), o.pos.clone().add(new V3(0, 0.4, 0)), [1.5, 5.5, 8]);
          if (o.hp <= 0) { anyKill = true; onAwardKill('feed_chain', true); explodeBreacher(o, { playerPos: P.pos, addShake }); }
        }
      }
      if (b.hp <= 0) { anyKill = true; onAwardKill(crit ? 'feed_breacher_crit' : 'feed_breacher', crit); explodeBreacher(b, { chainCrit: crit, playerPos: P.pos, onAwardKill, addShake }); }
    } else if (hitType === 'boss') {
      anyHit = true; const bs = hitObj; if (bs.hp <= 0) continue;
      const fwdX = Math.sin(bs.yaw), fwdZ = Math.cos(bs.yaw);
      const toHitX = _hp.x - bs.pos.x, toHitZ = _hp.z - bs.pos.z, hl = Math.hypot(toHitX, toHitZ) || 1;
      const frontDot = (toHitX / hl) * fwdX + (toHitZ / hl) * fwdZ;
      if (bs.shieldHp > 0 && frontDot > 0.22) {
        if (isSG) {
          bs.shieldHp -= 34;
          sparks(_hp, 12, 6, new V3(fwdX, 0.2, fwdZ), 1, [1.8, 6, 8.5], 0.4);
          if (!playedHitSfx) { playedHitSfx = true; flash(_hp, 0x3ce8ff, 38, 0.1, 8); play('emp', _hp, 1.0); }
          if (bs.shieldHp <= 0) {
            bs.shieldHp = 0; bs.empT = 2.6 + empBonus; bs.shieldRegenT = 8.5;
            play('shieldBreak', bs.pos, 1.3); flash(bs.pos, 0x48f0ff, 140, 0.4, 16);
            if (onFeed) onFeed('feed_shield_break');
          }
        } else {
          const pierce = mods.apCore > 0 ? 0.65 : 0.20;
          bs.shieldHp = Math.max(0, bs.shieldHp - 6);
          bs.hp -= 24 * vkDmgMul * pierce;
          WP.shieldHintT = 2.0;
          sparks(_hp, 8, 5, new V3(fwdX, 0.2, fwdZ), 0.9, [1.5, 4.5, 7], 0.3);
          if (!playedHitSfx) { playedHitSfx = true; play('shieldHit', _hp, 0.9); }
        }
      } else {
        bs.rearCore.getWorldPosition(_cw);
        const crit = _hp.distanceTo(_cw) < 0.38 || frontDot < -0.45;
        if (crit) anyCrit = true;
        const distAtt = isSG ? lerp(1, 0.45, clamp((best - 7) / 18, 0, 1)) : 1;
        const dmg = (isSG ? (crit ? 26 * critMul : 16) : (crit ? 56 * critMul : 26) * vkDmgMul) * distAtt;
        bs.hp -= dmg; bs.hitF = 1;
        sparks(_hp, crit ? 16 : 9, 6, new V3(0, 1, 0), 0.9, crit ? [8, 3, 1] : [5, 3, 1], 0.42);
        if (!playedHitSfx) { playedHitSfx = true; flash(_hp, crit ? 0xff6a20 : 0xffc070, 32, 0.1, 7); play('clang', _hp, 0.95); }
      }
      if (bs.hp <= 0) {
        anyKill = true; onAwardKill('feed_boss_kill', true, 600); explodeBoss(bs, P.pos, addShake);
      }
    } else if (hitType === 'tank') {
      anyHit = true; const tk = hitObj;
      tk.hp -= isSG ? 16 : 26 * vkDmgMul; tk.hitF = 1;
      sparks(_hp, 10, 5, new V3(0, 1, 0), 0.9, [2, 6, 8], 0.35);
      if (!playedHitSfx) { playedHitSfx = true; play('clang', _hp, 0.85); }
      if (tk.hp <= 0) { anyCrit = true; rupturePressTank(tk, { playerPos: P.pos, onAwardKill, onFeed, addShake }); }
    } else if (wh && !(wh.ny < 0 && inHole(_hp.x, _hp.z))) {
      _v.set(wh.nx, wh.ny, wh.nz);
      decal(_hp, wh.nx, wh.ny, wh.nz, isSG ? rr(0.08, 0.12) : rr(0.11, 0.16), holeTex);
      sparks(_hp, isSG ? 5 : 9, 5, _v, 0.8, isSG ? [2, 4.8, 6.5] : [5, 2.8, 0.9], 0.32);
      if (!playedWallSfx) {
        playedWallSfx = true;
        puff(_hp, _v2.copy(_v).multiplyScalar(0.8).add(new V3(0, 0.25, 0)), 0.07, rr(0.4, 0.65), 0.75, 0.28, [0.42, 0.4, 0.38]);
        flash(_hp, isSG ? 0x60d8ff : 0xffb060, 9, 0.07, 4);
        play('impact', _hp, 0.55);
      }
    }
  }

  if (anyHit) {
    G.hits++; G.wHits++; if (anyCrit) { G.crits++; G.wCrits++; }
    onHitMarker(anyKill, anyCrit);
    play(anyKill ? 'kill' : 'hit');
  }

  // Recoil, muzzle flash & casing ejection
  const k = 1 - WP.ads * 0.42;
  if (isSG) {
    P.recP += 0.042 * k; P.pitch += 0.011 * k; P.recY += rr(-0.014, 0.014) * k;
    WP.kz += 0.11; WP.kr += 0.18 * k; addShake(0.24);
    WP.pumpT = 0.42; WP.pumpSfxT = 0.14; // Deterministic in-step pump rack timer (zero setTimeout race!)
    for (const m of flashMats) { m.color.setRGB(2.4, 5.8, 8.5); m.opacity = 1; }
    flash(_v.copy(mz).addScaledVector(baseF, 0.7).addScaledVector(baseU, 0.2), 0x58dcff, lerp(28, 14, WP.ads), 0.08, 13);
    play('shotSG');
  } else {
    P.recP += 0.0135 * k; P.pitch += 0.0035 * k; P.recY += rr(-0.006, 0.006) * k;
    WP.kz += 0.05; WP.kr += 0.075 * k; addShake(0.09);
    for (const m of flashMats) { m.color.setRGB(7, 4.2, 1.6); m.opacity = 1; }
    flash(_v.copy(mz).addScaledVector(baseF, 0.7).addScaledVector(baseU, 0.22).addScaledVector(baseR, 0.12), 0xffb468, lerp(20, 8, WP.ads), 0.06, 11);
    play('shot');
  }
  muzzleFlash.visible = true; WP.flashT = isSG ? 0.065 : 0.05; muzzleFlash.rotation.z = rr(0, TAU);
  muzzleFlash.scale.setScalar((isSG ? 1.35 : 1) * rr(0.75, 1.2) * lerp(1, 0.4, WP.ads));
  puff(mz.clone().addScaledVector(baseF, 0.12), new V3(baseF.x * 0.9, 0.35, baseF.z * 0.9), 0.07, isSG ? 0.75 : 0.5, 0.75, isSG ? 0.2 : 0.13, [0.6, 0.65, 0.7]);

  const sh = nextShell(isSG);
  camera.localToWorld(sh.position.set(0.024, 0.05, -0.025).applyMatrix4(gun.matrix));
  sh.userData.v.copy(baseR).multiplyScalar(rr(1.8, 2.6)).addScaledVector(baseU, rr(1.6, 2.4)).addScaledVector(baseF, rr(-0.5, 0.3)).add(P.vel);
  sh.userData.w.set(rr(-25, 25), 0, rr(-25, 25)); sh.userData.life = 5; sh.userData.rest = false; sh.rotation.set(rr(0, 3), 0, rr(0, 3)); sh.visible = true;
  onHudAmmo();
  return true;
}

export function updateWeapons(dt, mouseR, mods, onHudAmmo) {
  const w = curWep();
  WP.cool -= dt;
  WP.swapT = Math.max(0, WP.swapT - dt);
  WP.pumpT = Math.max(0, WP.pumpT - dt);
  WP.shieldHintT = Math.max(0, WP.shieldHintT - dt);
  WP.bloom = Math.max(0, WP.bloom - dt * 1.9);

  if (WP.pumpSfxT > 0) {
    WP.pumpSfxT -= dt;
    if (WP.pumpSfxT <= 0 && WP.slot === 1) play('pump');
  }

  const reloadingAny = WP.reload > 0 || WP.shellReloading;
  WP.ads = lerp(WP.ads, (mouseR && !reloadingAny && WP.swapT <= 0 && WP.sprint < 0.5) ? 1 : 0, 1 - Math.exp(-16 * dt));

  const speedMul = mods.fastPump > 0 ? 1 + 0.40 * mods.fastPump : 1;
  if (WP.shellReloading && WP.slot === 1) {
    WP.shellTimer -= dt;
    if (WP.shellTimer <= 0) {
      const shellsPerCycle = mods.fastPump > 0 ? 2 : 1;
      const n = Math.min(shellsPerCycle, w.magMax - w.ammo, w.res);
      if (n > 0) {
        w.ammo += n; w.res -= n;
        play('shellLoad');
        onHudAmmo();
      }
      if (w.ammo >= w.magMax || w.res <= 0) {
        WP.shellReloading = false;
        WP.reload = 0.22;
        WP.pumpT = 0.32;
        play('pump');
      } else {
        WP.shellTimer = w.reloadDur / speedMul;
      }
    }
  } else if (WP.reload > 0) {
    if (WP.slot === 0) {
      const dur = w.reloadDur / speedMul;
      const t0 = dur - WP.reload; WP.reload -= dt; const t = dur - WP.reload;
      if (t0 < 0.22 / speedMul && t >= 0.22 / speedMul) play('magout');
      if (t0 < 1.12 / speedMul && t >= 1.12 / speedMul) play('magin');
      if (t0 < 1.50 / speedMul && t >= 1.50 / speedMul) play('bolt');
      if (WP.reload <= 0) {
        const n = Math.min(w.magMax - w.ammo, w.res);
        w.ammo += n; w.res -= n; onHudAmmo();
      }
    } else {
      WP.reload -= dt;
    }
  }
}
