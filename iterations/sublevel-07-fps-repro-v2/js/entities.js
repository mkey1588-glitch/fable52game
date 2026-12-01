import { PI, TAU, clamp, lerp, damp, RX, RX2, RZ, RH } from './config.js';
import {
  THREE, V3, RoundedBoxGeometry, R, rr,
  scene, M, emis, mkCanvas, texFrom, Kit, dotTex, addNoAO, removeNoAO,
} from './engine.js';
import { play, createDroneHum, createGroundHum, killHum } from './audio.js';
import { colliders, rayBoxes, inHole, doorState, dynLights, flash, pressTanks } from './world.js';

/* ───────────────────────── Pooled Particle, Decal, Shell & Debris FX ───────────────────────── */
export const puffTex = (() => {
  const c = mkCanvas(128, 128), x = c.getContext('2d');
  for (let i = 0; i < 30; i++) {
    const px = 64 + rr(-24, 24), py = 64 + rr(-24, 24), r = rr(14, 34), g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(255,255,255,.15)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  }
  return texFrom(c, true, false);
})();

export const flareTex = (() => {
  const c = mkCanvas(128, 128), x = c.getContext('2d'); x.translate(64, 64); x.globalCompositeOperation = 'lighter';
  let g = x.createRadialGradient(0, 0, 0, 0, 0, 60);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,220,150,.75)'); g.addColorStop(0.5, 'rgba(255,140,40,.2)'); g.addColorStop(1, 'rgba(255,90,0,0)');
  x.fillStyle = g; x.fillRect(-64, -64, 128, 128);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + rr(-0.2, 0.2), l = rr(34, 62), w = rr(5, 11);
    x.save(); x.rotate(a); g = x.createLinearGradient(0, 0, l, 0);
    g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(1, 'rgba(255,130,30,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, -w); x.lineTo(l, 0); x.lineTo(0, w); x.fill(); x.restore();
  }
  return texFrom(c, true, false);
})();

function holeTexMk(scorch) {
  const c = mkCanvas(64, 64), x = c.getContext('2d'); x.translate(32, 32);
  const g = x.createRadialGradient(0, 0, 2, 0, 0, 31);
  g.addColorStop(0, `rgba(0,0,0,${scorch ? 0.85 : 0.55})`); g.addColorStop(scorch ? 0.6 : 0.45, `rgba(0,0,0,${scorch ? 0.45 : 0.2})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(-32, -32, 64, 64);
  const blob = (r0, r1, n, col) => {
    x.fillStyle = col; x.beginPath();
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = rr(r0, r1); i ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.fill();
  };
  if (!scorch) { blob(9, 17, 13, 'rgba(176,170,160,.6)'); blob(5, 10, 11, 'rgba(60,58,55,.9)'); blob(3, 6, 9, 'rgba(6,6,6,1)'); }
  else blob(4, 9, 9, 'rgba(255,120,30,.25)');
  return texFrom(c, true, false);
}
export const holeTex = holeTexMk(false), scorchTex = holeTexMk(true);

const SPN = 600, spP = new Float32Array(SPN * 3).fill(-999), spC = new Float32Array(SPN * 3), spV = new Float32Array(SPN * 3), spL = new Float32Array(SPN), spM = new Float32Array(SPN), spB = new Float32Array(SPN * 3);
let spI = 0;
const spG = new THREE.BufferGeometry();
spG.setAttribute('position', new THREE.BufferAttribute(spP, 3));
spG.setAttribute('color', new THREE.BufferAttribute(spC, 3));
export const spMesh = new THREE.Points(spG, new THREE.PointsMaterial({ map: dotTex, size: 0.055, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
spMesh.frustumCulled = false; scene.add(spMesh);

export function sparks(pos, n, speed, dir, spread = 1, col = [5, 2.6, 0.8], life = 0.55) {
  for (let k = 0; k < n; k++) {
    const i = spI; spI = (spI + 1) % SPN; const j = i * 3;
    let vx = rr(-1, 1), vy = rr(-1, 1), vz = rr(-1, 1);
    const l = Math.hypot(vx, vy, vz) || 1, s = speed * rr(0.25, 1);
    vx = (vx / l) * spread; vy = (vy / l) * spread; vz = (vz / l) * spread;
    if (dir) { vx += dir.x; vy += dir.y; vz += dir.z; }
    spP[j] = pos.x; spP[j + 1] = pos.y; spP[j + 2] = pos.z;
    spV[j] = vx * s; spV[j + 1] = vy * s; spV[j + 2] = vz * s;
    spL[i] = spM[i] = life * rr(0.4, 1);
    spB[j] = col[0]; spB[j + 1] = col[1]; spB[j + 2] = col[2];
  }
}

export const puffs = [];
for (let i = 0; i < 64; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }));
  s.visible = false; s.userData = { life: 0 }; scene.add(s); puffs.push(s);
}
let puffI = 0;
export function puff(pos, vel, s0, s1, life, op, col = [0.5, 0.5, 0.52]) {
  const s = puffs[puffI]; puffI = (puffI + 1) % puffs.length;
  s.position.copy(pos); s.visible = true; s.material.color.setRGB(col[0], col[1], col[2]); s.material.rotation = rr(0, TAU);
  Object.assign(s.userData, { life, max: life, s0, s1, op, vx: vel.x, vy: vel.y, vz: vel.z });
  s.scale.setScalar(s0); s.material.opacity = 0;
}

export const decals = [];
for (let i = 0; i < 80; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: holeTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, roughness: 0.95 }));
  m.visible = false; scene.add(m); decals.push(m); addNoAO(m);
}
let decI = 0; const _zAxis = new V3(0, 0, 1), _n = new V3();
export function decal(p, nx, ny, nz_, size, tex) {
  const m = decals[decI]; decI = (decI + 1) % decals.length;
  _n.set(nx, ny, nz_); m.quaternion.setFromUnitVectors(_zAxis, _n); m.rotateZ(rr(0, TAU));
  m.position.set(p.x + nx * 0.004, p.y + ny * 0.004, p.z + nz_ * 0.004); m.scale.setScalar(size); m.material.map = tex; m.visible = true;
}

const shellGeo = new THREE.CylinderGeometry(0.0048, 0.0052, 0.024, 8);
export const shells = [];
for (let i = 0; i < 24; i++) {
  const m = new THREE.Mesh(shellGeo, M.brass);
  m.visible = false; m.userData = { v: new V3(), w: new V3(), life: 0, rest: false }; scene.add(m); shells.push(m);
}
let shI = 0;
export function nextShell(isSG) {
  const sh = shells[shI]; shI = (shI + 1) % shells.length;
  sh.material = isSG ? M.shellHull : M.brass;
  sh.scale.setScalar(isSG ? 1.45 : 1);
  return sh;
}

export const debris = [];
{
  const dg = [new RoundedBoxGeometry(0.16, 0.05, 0.2, 1, 0.012), new RoundedBoxGeometry(0.1, 0.1, 0.12, 1, 0.015), new THREE.TorusGeometry(0.14, 0.03, 6, 14), new RoundedBoxGeometry(0.25, 0.03, 0.07, 1, 0.01)];
  for (let i = 0; i < 36; i++) {
    const m = new THREE.Mesh(dg[i % 4], i % 3 ? M.steelDark : M.pWhite);
    m.visible = false; m.castShadow = true; m.userData = { v: new V3(), w: new V3(), life: 0 }; scene.add(m); debris.push(m);
  }
}
let dbI = 0;

export const tracers = [];
{
  const tg = new THREE.BoxGeometry(0.012, 0.012, 1); tg.translate(0, 0, 0.5);
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.2, 1.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.visible = false; m.userData.life = 0; scene.add(m); tracers.push(m); addNoAO(m);
  }
}
let trI = 0;
export function tracer(a, b, col = [5, 3.2, 1.4]) {
  const m = tracers[trI]; trI = (trI + 1) % tracers.length;
  const d = a.distanceTo(b); if (d < 1.0) return;
  m.position.copy(a); m.lookAt(b); m.scale.set(1, 1, d); m.material.color.setRGB(col[0], col[1], col[2]);
  m.visible = true; m.userData.life = 0.06; m.material.opacity = 0.85;
}

// Phase 1.3 Fix: Complete FX & dynamic light reset between runs
export function resetFxPools() {
  spL.fill(0); spP.fill(-999);
  spG.attributes.position.needsUpdate = true;
  for (const s of puffs) { s.visible = false; s.userData.life = 0; }
  for (const m of decals) m.visible = false;
  for (const m of shells) { m.visible = false; m.userData.life = 0; }
  for (const m of debris) { m.visible = false; m.userData.life = 0; }
  for (const m of tracers) { m.visible = false; m.userData.life = 0; }
  for (const l of dynLights) { l.userData.ttl = 0; l.userData.held = false; l.intensity = 0; }
}

const steamPos = new V3(3.25, 4.4, -RZ + 0.62), steamPos2 = new V3(24.5, 3.1, -RZ + 1.0);
let steamT = 0;
export function updateFxPools(dt) {
  for (let i = 0; i < SPN; i++) {
    if (spL[i] <= 0) continue;
    const j = i * 3; spL[i] -= dt;
    if (spL[i] <= 0) { spP[j + 1] = -999; continue; }
    spV[j + 1] -= 11 * dt; spP[j] += spV[j] * dt; spP[j + 1] += spV[j + 1] * dt; spP[j + 2] += spV[j + 2] * dt;
    if (spP[j + 1] < 0.015) { spP[j + 1] = 0.015; spV[j + 1] *= -0.35; spV[j] *= 0.6; spV[j + 2] *= 0.6; }
    const k = Math.pow(spL[i] / spM[i], 1.4);
    spC[j] = spB[j] * k; spC[j + 1] = spB[j + 1] * k * k; spC[j + 2] = spB[j + 2] * k * k * k;
  }
  spG.attributes.position.needsUpdate = true; spG.attributes.color.needsUpdate = true;

  for (const s of puffs) {
    const u = s.userData; if (u.life <= 0) continue;
    u.life -= dt; if (u.life <= 0) { s.visible = false; continue; }
    const t = 1 - u.life / u.max;
    s.position.x += u.vx * dt; s.position.y += u.vy * dt; s.position.z += u.vz * dt;
    u.vx *= 1 - 1.5 * dt; u.vz *= 1 - 1.5 * dt; u.vy *= 1 - 0.8 * dt;
    s.scale.setScalar(lerp(u.s0, u.s1, 1 - (1 - t) * (1 - t)));
    s.material.opacity = u.op * Math.min(1, t * 8) * (1 - t) * (1 - t);
  }
  for (const m of shells) {
    const u = m.userData; if (u.life <= 0) continue;
    u.life -= dt; if (u.life <= 0) { m.visible = false; continue; }
    if (!u.rest) {
      u.v.y -= 12 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += u.w.x * dt; m.rotation.z += u.w.z * dt;
      if (m.position.y < 0.006) {
        m.position.y = 0.006; if (Math.abs(u.v.y) > 1.2) play('shell', m.position, 0.9);
        u.v.y *= -0.38; u.v.x *= 0.55; u.v.z *= 0.55; u.w.multiplyScalar(0.5);
        if (Math.abs(u.v.y) < 0.5) { u.rest = true; m.rotation.set(PI / 2, 0, rr(0, TAU)); }
      }
    }
  }
  for (const m of debris) {
    const u = m.userData; if (u.life <= 0) continue;
    u.life -= dt; if (u.life <= 0) { m.visible = false; continue; }
    u.v.y -= 12 * dt; m.position.addScaledVector(u.v, dt); m.rotation.x += u.w.x * dt; m.rotation.y += u.w.y * dt; m.rotation.z += u.w.z * dt;
    if (m.position.y < 0.06) { m.position.y = 0.06; if (u.v.y < -2) sparks(m.position, 3, 2, null, 1, [4, 2, 0.6], 0.3); u.v.y *= -0.3; u.v.x *= 0.6; u.v.z *= 0.6; u.w.multiplyScalar(0.5); }
    if (m.position.x < -RX + 0.2) { m.position.x = -RX + 0.2; u.v.x *= -0.4; }
    else if (m.position.x > RX2 + 3.2) { m.position.x = RX2 + 3.2; u.v.x *= -0.4; }
    if (Math.abs(m.position.z) > RZ - 0.2) { m.position.z = Math.sign(m.position.z) * (RZ - 0.2); u.v.z *= -0.4; }
    if (u.life < 0.5) m.scale.setScalar(u.life * 2);
  }
  for (const m of tracers) if (m.visible) { m.userData.life -= dt; m.material.opacity = Math.max(0, m.userData.life / 0.06) * 0.85; if (m.userData.life <= 0) m.visible = false; }
  steamT -= dt;
  if (steamT <= 0) {
    steamT = 0.11;
    puff(steamPos, new V3(rr(-0.15, 0.15), rr(-0.9, -0.5), rr(0.5, 0.9)), 0.12, rr(0.9, 1.5), rr(1.6, 2.4), 0.11, [0.55, 0.62, 0.68]);
    puff(steamPos2, new V3(rr(-0.2, 0.2), rr(0.3, 0.7), rr(0.4, 0.8)), 0.14, rr(1.0, 1.6), rr(1.5, 2.2), 0.1, [0.52, 0.64, 0.72]);
  }
}

/* ───────────────────────── Enemy Prefabs (Kit) ───────────────────────── */
const droneParts = (() => {
  const D = new Kit(0.6), H = PI / 2;
  D.geo(new THREE.SphereGeometry(0.26, 32, 22), 0, 0, 0, M.steelDark, { sx: 1, sy: 0.84, sz: 1.2 });
  D.box(0.44, 0.07, 0.52, 0, 0.2, -0.03, M.pWhite, { r: 0.025 }); D.box(0.452, 0.074, 0.07, 0, 0.2, 0.1, M.pOrange, { r: 0.02 }); D.box(0.2, 0.03, 0.2, 0, 0.245, -0.1, M.steelDark, { r: 0.01 });
  for (const s of [-1, 1]) {
    D.box(0.06, 0.24, 0.44, s * 0.275, 0.02, -0.02, M.pWhite, { rz: -s * 0.16, r: 0.02 }); D.box(0.02, 0.08, 0.2, s * 0.31, -0.03, 0.02, M.steelDark, { rz: -s * 0.16, r: 0.006 });
    D.box(0.34, 0.05, 0.09, s * 0.45, 0.07, 0, M.steelDark, { r: 0.015 }); D.cyl(0.03, 0.03, 0.1, s * 0.3, 0.07, 0, M.steel, { rz: H, seg: 12 });
    D.geo(new THREE.TorusGeometry(0.215, 0.034, 12, 40), s * 0.72, 0.07, 0, M.pWhite, { rx: H }); D.cyl(0.19, 0.19, 0.1, s * 0.72, 0.07, 0, M.steelDark, { open: true, seg: 32 });
    D.box(0.4, 0.014, 0.022, s * 0.72, 0.045, 0, M.steelDark, { r: 0 }); D.box(0.022, 0.014, 0.4, s * 0.72, 0.045, 0, M.steelDark, { r: 0 }); D.cyl(0.045, 0.04, 0.08, s * 0.72, 0.06, 0, M.steel, { seg: 14 });
    D.box(0.022, 0.15, 0.2, s * 0.15, -0.27, -0.12, M.steelDark, { rz: s * 0.35, r: 0.006 }); D.cyl(0.026, 0.026, 0.04, s * 0.1, 0.13, 0.285, M.black, { rx: H, seg: 12 }); D.cyl(0.019, 0.019, 0.24, s * 0.028, -0.25, 0.33, M.steelDark, { rx: H, seg: 12 });
  }
  D.cyl(0.155, 0.165, 0.15, 0, -0.02, 0.27, M.steelDark, { rx: H, seg: 28 }); D.geo(new THREE.TorusGeometry(0.135, 0.022, 10, 36), 0, -0.02, 0.35, M.steel, {});
  D.box(0.11, 0.1, 0.3, 0, -0.25, 0.1, M.steelDark, { r: 0.02 }); D.box(0.09, 0.04, 0.1, 0, -0.2, 0, M.steel, { r: 0.01 });
  D.box(0.3, 0.17, 0.12, 0, 0.02, -0.31, M.steelDark, { r: 0.02 }); D.cyl(0.006, 0.004, 0.32, -0.13, 0.4, -0.16, M.steelDark, { seg: 6 }); D.cyl(0.014, 0.014, 0.03, -0.13, 0.25, -0.16, M.steel, { seg: 8 });
  const body = D.build();
  const E = new Kit();
  M.thr = M.thr || emis([0.25, 0.6, 1], 5);
  for (let k = 0; k < 4; k++) E.box(0.25, 0.014, 0.01, 0, -0.04 + k * 0.04, -0.372, M.thr, { r: 0 });
  E.box(0.012, 0.012, 0.012, -0.13, 0.565, -0.16, M.ledR, { r: 0 });
  const em = E.build({ cast: false, receive: false });
  const lensG = new THREE.SphereGeometry(0.112, 24, 16); lensG.scale(1, 1, 0.45);
  const rk = new Kit(0.6); for (let k = 0; k < 3; k++) { rk.at(0, 0, 0, (k * TAU) / 3); rk.box(0.17, 0.008, 0.04, 0.095, 0, 0, M.steelDark, { rx: 0.3, r: 0 }); }
  const rotorG = rk.build({ cast: false }).children[0].geometry;
  const tipG = new THREE.CylinderGeometry(0.021, 0.021, 0.012, 12); tipG.rotateX(H);
  return { body, em, lensG, rotorG, tipG, discG: new THREE.CircleGeometry(0.185, 24) };
})();

const breacherParts = (() => {
  const B = new Kit(0.6), H = PI / 2;
  B.box(0.52, 0.22, 0.68, 0, 0.24, -0.02, M.pDark, { r: 0.03 });
  B.box(0.46, 0.12, 0.44, 0, 0.37, -0.08, M.pOrange, { r: 0.025 });
  B.box(0.62, 0.20, 0.14, 0, 0.18, 0.37, M.hazard, { rx: -0.32, r: 0.015 });
  B.box(0.66, 0.06, 0.08, 0, 0.10, 0.43, M.steelDark, { r: 0.01 });
  for (const s of [-1, 1]) {
    B.box(0.05, 0.22, 0.28, s * 0.19, 0.48, 0.04, M.steelDark, { r: 0.01 });
    B.box(0.10, 0.10, 0.38, s * 0.29, 0.24, 0.22, M.steel, { ry: -s * 0.15, r: 0.015 });
    B.cyl(0.018, 0.008, 0.22, s * 0.24, 0.22, 0.46, M.steelDark, { rx: H, seg: 8 });
  }
  B.box(0.42, 0.035, 0.06, 0, 0.59, 0.04, M.steel, { r: 0.008 });
  B.box(0.34, 0.14, 0.10, 0, 0.28, -0.38, M.steelDark, { r: 0.015 });
  const body = B.build();
  const WK = new Kit(0.5);
  WK.cyl(0.17, 0.17, 0.11, 0, 0, 0, M.tread, { rz: H, seg: 20 });
  WK.cyl(0.09, 0.09, 0.125, 0, 0, 0, M.steel, { rz: H, seg: 12 });
  return { body, wheelG: WK.build({ cast: true }), coreG: new THREE.SphereGeometry(0.14, 20, 16) };
})();

// Phase 2.2 Boss: AEGIS-09 Heavy Pulse-Shield Siege Warden
const bossParts = (() => {
  const K = new Kit(0.75), H = PI / 2;
  // Heavy tracked lower base + armored torso + twin shoulder plasma pods
  K.box(1.18, 0.36, 1.15, 0, 0.26, 0, M.pDark, { r: 0.04 });
  for (const s of [-1, 1]) {
    K.box(0.28, 0.42, 1.32, s * 0.66, 0.24, 0, M.tread, { r: 0.05 });
    K.box(0.32, 0.16, 1.36, s * 0.66, 0.46, 0, M.hazard, { r: 0.02 });
    // Shoulder weapon pods
    K.box(0.34, 0.36, 0.68, s * 0.72, 1.62, 0.12, M.pOrange, { r: 0.03 });
    K.cyl(0.075, 0.085, 0.46, s * 0.72, 1.58, 0.54, M.steelDark, { rx: H, seg: 16 });
  }
  K.cyl(0.42, 0.48, 0.28, 0, 0.58, 0, M.steel, { seg: 20 });
  K.box(1.06, 0.92, 0.86, 0, 1.18, 0, M.pDoor, { r: 0.05 });
  K.box(0.82, 0.32, 0.64, 0, 1.78, -0.04, M.pDark, { r: 0.04 });
  K.box(0.56, 0.18, 0.12, 0, 1.42, 0.45, M.hazard, { r: 0.015 });
  // Rear radiator cage framing the weakpoint core
  for (const s of [-1, 1]) K.box(0.08, 0.52, 0.22, s * 0.28, 1.32, -0.50, M.steelDark, { r: 0.01 });
  const shieldGeo = new THREE.CylinderGeometry(1.12, 1.12, 1.88, 28, 1, true, -0.82, 1.64);
  return {
    body: K.build(),
    shieldGeo,
    visorG: new THREE.BoxGeometry(0.48, 0.10, 0.06),
    coreG: new THREE.CylinderGeometry(0.20, 0.20, 0.44, 20),
  };
})();

const discMat = new THREE.MeshBasicMaterial({ color: 0x8090a0, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const boltGeo = new THREE.CapsuleGeometry(0.045, 0.5, 4, 8); boltGeo.rotateX(PI / 2);
export const boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 1.6, 0.5), fog: false });
export const glowMatB = new THREE.SpriteMaterial({ map: dotTex, color: new THREE.Color(4, 0.7, 0.25), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });

export const drones = [];
export const breachers = [];
export const bosses = [];
export const bolts = [];

export function spawnDrone(hx, hz) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  for (const m of droneParts.body.children) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = true; c.receiveShadow = true; g.add(c); }
  for (const m of droneParts.em.children) g.add(new THREE.Mesh(m.geometry, m.material));
  const eyeMat = emis([1, 0.1, 0.04], 6); const eye = new THREE.Mesh(droneParts.lensG, eyeMat); eye.position.set(0, -0.02, 0.325); g.add(eye);
  const tipMat = emis([1, 0.3, 0.08], 0);
  for (const s of [-1, 1]) { const t = new THREE.Mesh(droneParts.tipG, tipMat); t.position.set(s * 0.028, -0.25, 0.452); g.add(t); }
  const rot = [], discs = [];
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(droneParts.rotorG, M.steelDark); r.position.set(s * 0.72, 0.09, 0); g.add(r); rot.push(r);
    const d = new THREE.Mesh(droneParts.discG, discMat); d.rotation.x = PI / 2; d.position.set(s * 0.72, 0.092, 0); g.add(d);
    discs.push(d); addNoAO(d);
  }
  g.position.set(hx, 9.2, hz); scene.add(g);
  const d = { g, eyeMat, tipMat, rot, discs, pos: g.position, vel: new V3(0, -2.6, 0), hp: 100, state: 'enter', t: 0, fireT: rr(1.4, 2.6), anchorT: 0, anchor: new V3(hx, 3.4, hz), ph: rr(0, 9), hitF: 0, empT: 0, yaw: 0, pitch: 0, hum: createDroneHum() };
  drones.push(d);
  return d;
}

export function spawnBreacher(sx, sy, sz) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  const chassis = new THREE.Group(); // Phase 1.5 Fix: vibrate chassis locally without sinking wheels or pos.y!
  for (const m of breacherParts.body.children) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = true; c.receiveShadow = true; chassis.add(c); }
  const coreMat = emis([0.18, 0.88, 1], 7);
  const core = new THREE.Mesh(breacherParts.coreG, coreMat); core.position.set(0, 0.47, 0.04); chassis.add(core);
  g.add(chassis);
  const wheels = [];
  for (const [wx, wz] of [[-0.32, 0.24], [0.32, 0.24], [-0.32, -0.24], [0.32, -0.24]]) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.17, wz);
    for (const m of breacherParts.wheelG.children) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = true; wg.add(c); }
    g.add(wg); wheels.push(wg);
  }
  g.position.set(sx, sy, sz); scene.add(g);
  const b = { g, chassis, core, coreMat, wheels, pos: g.position, vel: new V3(0, sy > 0.2 ? -4 : 0, 0), hp: 90, state: sy > 0.2 ? 'drop' : 'stalk', t: 0, dashCD: rr(1.2, 2.8), ph: rr(0, 9), hitF: 0, empT: 0, yaw: 0, hum: createGroundHum(68) };
  breachers.push(b);
  return b;
}

export function spawnBoss(sx = RX2 + 1.8, sz = 0, hpScale = 1) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  for (const m of bossParts.body.children) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = true; c.receiveShadow = true; g.add(c); }
  const visorMat = emis([1, 0.18, 0.05], 10);
  const visor = new THREE.Mesh(bossParts.visorG, visorMat); visor.position.set(0, 1.78, 0.30); g.add(visor);
  const rearCoreMat = emis([1, 0.38, 0.06], 9);
  const rearCore = new THREE.Mesh(bossParts.coreG, rearCoreMat); rearCore.position.set(0, 1.32, -0.48); g.add(rearCore);
  const shieldMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.22, 0.88, 1.4), transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false });
  const shield = new THREE.Mesh(bossParts.shieldGeo, shieldMat); shield.position.set(0, 1.12, 0.12); g.add(shield);
  addNoAO(shield);
  g.position.set(sx, 0, sz); g.rotation.y = -PI / 2; scene.add(g);
  const maxHp = Math.round(620 * hpScale), maxShield = Math.round(220 * hpScale);
  const boss = {
    g, visorMat, rearCore, rearCoreMat, shield, shieldMat,
    pos: g.position, vel: new V3(), hp: maxHp, maxHp, shieldHp: maxShield, maxShield,
    shieldRegenT: 0, fireT: 1.8, t: 0, hitF: 0, empT: 0, yaw: -PI / 2, hum: createGroundHum(46),
  };
  bosses.push(boss);
  return boss;
}

export function removeDrone(d) {
  killHum(d);
  removeNoAO(...d.discs); // Phase 1.3 Fix: paired removal from noAO!
  scene.remove(d.g);
  d.eyeMat.dispose(); d.tipMat.dispose();
  const i = drones.indexOf(d); if (i >= 0) drones.splice(i, 1);
}

export function removeBreacher(b) {
  killHum(b);
  scene.remove(b.g);
  b.coreMat.dispose();
  const i = breachers.indexOf(b); if (i >= 0) breachers.splice(i, 1);
}

export function removeBoss(boss) {
  killHum(boss);
  removeNoAO(boss.shield);
  scene.remove(boss.g);
  boss.visorMat.dispose(); boss.rearCoreMat.dispose(); boss.shieldMat.dispose();
  const i = bosses.indexOf(boss); if (i >= 0) bosses.splice(i, 1);
}

export function clearAllEntities() {
  for (const d of [...drones]) removeDrone(d);
  for (const b of [...breachers]) removeBreacher(b);
  for (const bs of [...bosses]) removeBoss(bs);
  for (const b of bolts) { removeNoAO(b.m); scene.remove(b.m); }
  bolts.length = 0;
  window.__hostiles = 0;
}

function spawnDebrisBurst(p, count, speed) {
  for (let i = 0; i < count; i++) {
    const m = debris[dbI]; dbI = (dbI + 1) % debris.length;
    m.position.copy(p); m.scale.setScalar(1); m.visible = true;
    m.userData.v.set(rr(-speed, speed), rr(1.2, speed + 1), rr(-speed, speed));
    m.userData.w.set(rr(-12, 12), rr(-12, 12), rr(-12, 12));
    m.userData.life = rr(3.5, 6);
  }
}

export function explodeDrone(d, playerPos, addShake) {
  const p = d.pos.clone();
  flash(p, 0xff8a30, 150, 0.45, 18); sparks(p, 70, 11, null, 1, [6, 3, 0.9], 0.9); sparks(p, 30, 5, new V3(0, 1, 0), 0.8, [6, 4.5, 2.5], 0.5);
  for (let i = 0; i < 7; i++) puff(p.clone().add(new V3(rr(-0.3, 0.3), rr(-0.2, 0.3), rr(-0.3, 0.3))), new V3(rr(-1.2, 1.2), rr(0.2, 1.6), rr(-1.2, 1.2)), 0.5, rr(1.8, 3), rr(1.2, 2.4), 0.5, i < 3 ? [1.6, 0.7, 0.25] : [0.12, 0.12, 0.13]);
  spawnDebrisBurst(p, 9, 5);
  play('explode', p, 1);
  if (addShake) addShake(clamp(1.3 - p.distanceTo(playerPos) / 12, 0.15, 0.9));
  removeDrone(d);
}

export function explodeBreacher(b, opts = {}) {
  const { selfDet = false, chainCrit = false, playerPos, onHurtPlayer, onAwardKill, addShake } = opts;
  const p = b.pos.clone().add(new V3(0, 0.35, 0));
  flash(p, chainCrit ? 0x40e8ff : 0xff6a20, 190, 0.5, 20);
  sparks(p, 85, 12, null, 1, chainCrit ? [2, 6, 8] : [7, 3, 0.8], 0.95);
  decal(new V3(p.x, 0.005, p.z), 0, 1, 0, rr(1.1, 1.6), scorchTex);
  for (let i = 0; i < 8; i++) puff(p.clone().add(new V3(rr(-0.35, 0.35), rr(0, 0.3), rr(-0.35, 0.35))), new V3(rr(-1.6, 1.6), rr(0.4, 2.0), rr(-1.6, 1.6)), 0.55, rr(2.0, 3.2), rr(1.2, 2.3), 0.52, chainCrit && i < 3 ? [0.3, 1.4, 1.8] : i < 3 ? [1.8, 0.65, 0.2] : [0.12, 0.12, 0.14]);
  spawnDebrisBurst(p, 9, 6);
  play('explode', p, 1.15);
  const dist = playerPos ? p.distanceTo(playerPos) : 99;
  if (addShake) addShake(clamp(1.45 - dist / 11, 0.2, 0.95));
  if (selfDet && onHurtPlayer && dist < 4.7) {
    onHurtPlayer(Math.round(lerp(32, 6, clamp((dist - 1.4) / 3.3, 0, 1))), p);
  }
  removeBreacher(b);
  if (chainCrit) {
    for (const o of [...drones]) if (o.pos.distanceTo(p) < 4.0) {
      o.hp -= 55; o.empT = Math.max(o.empT, 0.85); o.hitF = 1;
      if (o.hp <= 0) { if (onAwardKill) onAwardKill('feed_chain', true); explodeDrone(o, playerPos, addShake); }
    }
    for (const o of [...breachers]) if (o.pos.distanceTo(p) < 4.0) {
      o.hp -= 55; o.empT = Math.max(o.empT, 0.85); o.hitF = 1;
      if (o.hp <= 0) { if (onAwardKill) onAwardKill('feed_chain', true); explodeBreacher(o, { playerPos, addShake }); }
    }
  }
}

export function explodeBoss(boss, playerPos, addShake) {
  const p = boss.pos.clone().add(new V3(0, 1.1, 0));
  flash(p, 0x48e8ff, 260, 0.8, 26);
  sparks(p, 140, 15, null, 1, [3, 6, 8], 1.2);
  sparks(p, 90, 11, new V3(0, 1, 0), 1, [8, 4, 1], 1.0);
  decal(new V3(p.x, 0.005, p.z), 0, 1, 0, 2.2, scorchTex);
  for (let i = 0; i < 14; i++) puff(p.clone().add(new V3(rr(-0.7, 0.7), rr(-0.4, 0.6), rr(-0.7, 0.7))), new V3(rr(-2.2, 2.2), rr(0.6, 2.8), rr(-2.2, 2.2)), 0.7, rr(2.6, 4.2), rr(1.5, 2.8), 0.58, i < 5 ? [0.4, 1.5, 2.0] : [1.8, 0.7, 0.25]);
  spawnDebrisBurst(p, 16, 7.5);
  play('explode', p, 1.4); play('shieldBreak', p, 1.2);
  if (addShake) addShake(0.95);
  removeBoss(boss);
}

// Detonate red Cryo-Coolant Pressure Tank (Cryo-EMP Shockwave)
export function rupturePressTank(tk, ctx) {
  if (!tk.alive) return;
  tk.alive = false; tk.grp.visible = false;
  tk.col[0] = 999; tk.col[3] = 998; // disable collider cleanly
  const p = tk.pos.clone();
  flash(p, 0x40f0ff, 220, 0.65, 22);
  sparks(p, 95, 13, null, 1, [1.8, 6.5, 8.5], 0.95);
  decal(new V3(tk.x, 0.005, tk.z), 0, 1, 0, 1.65, scorchTex);
  for (let i = 0; i < 12; i++) {
    puff(p.clone().add(new V3(rr(-0.4, 0.4), rr(-0.2, 0.4), rr(-0.4, 0.4))), new V3(rr(-2.6, 2.6), rr(0.3, 1.8), rr(-2.6, 2.6)), 0.5, rr(2.2, 3.6), rr(1.6, 2.8), 0.48, [0.45, 0.92, 1.15]);
  }
  play('tankPop', p, 1.25);
  if (ctx.addShake) ctx.addShake(clamp(1.2 - p.distanceTo(ctx.playerPos) / 14, 0.18, 0.75));
  if (ctx.onFeed) ctx.onFeed('feed_tank');

  for (const d of [...drones]) if (d.pos.distanceTo(p) < 5.4) {
    d.hp -= 80; d.empT = Math.max(d.empT, 2.3); d.hitF = 1;
    if (d.hp <= 0) { ctx.onAwardKill('feed_sentry_crit', true); explodeDrone(d, ctx.playerPos, ctx.addShake); }
  }
  for (const b of [...breachers]) if (b.pos.distanceTo(p) < 5.4) {
    b.hp -= 80; b.empT = Math.max(b.empT, 2.3); b.hitF = 1;
    if (b.hp <= 0) { ctx.onAwardKill('feed_breacher_crit', true); explodeBreacher(b, { playerPos: ctx.playerPos, addShake: ctx.addShake }); }
  }
  for (const bs of [...bosses]) if (bs.pos.distanceTo(p) < 6.0) {
    if (bs.shieldHp > 0) {
      bs.shieldHp = Math.max(0, bs.shieldHp - 130);
      if (bs.shieldHp <= 0) { bs.empT = 2.8; bs.shieldRegenT = 8.0; play('shieldBreak', bs.pos, 1.2); if (ctx.onFeed) ctx.onFeed('feed_shield_break'); }
    }
    bs.hp -= 75; bs.empT = Math.max(bs.empT, 2.0); bs.hitF = 1;
    if (bs.hp <= 0) { ctx.onAwardKill('feed_boss_kill', true, 500); explodeBoss(bs, ctx.playerPos, ctx.addShake); }
  }
}

/* ───────────────────────── Navigation, Collision & Enemy AI Update ───────────────────────── */
const _v = new V3(), _v2 = new V3(), _v3 = new V3(), _wp = new V3();

function steerAcrossDoor(from, goal, yH, out) {
  const fZ2 = from.x > 14.2, gZ2 = goal.x > 14.2;
  if (fZ2 !== gZ2 && doorState.open > 0.55) return out.set(14.2, yH, clamp(from.z * 0.35 + goal.z * 0.65, -1.65, 1.65));
  return out.copy(goal);
}

// Phase 1.5 Fix: Lateral feeler steering so ground units smoothly curve around crates/pumps/barriers
function steerGroundAvoidance(pos, dirX, dirZ) {
  const fwdHit = rayBoxes(pos.x, 0.42, pos.z, dirX, 0, dirZ, 1.65);
  if (!fwdHit) return [dirX, dirZ];
  // Cast +/- 48 deg whiskers to pick the clearer flank
  const c = 0.669, s = 0.743;
  const lx = dirX * c - dirZ * s, lz = dirX * s + dirZ * c;
  const rx = dirX * c + dirZ * s, rz = -dirX * s + dirZ * c;
  const lHit = rayBoxes(pos.x, 0.42, pos.z, lx, 0, lz, 2.1);
  const rHit = rayBoxes(pos.x, 0.42, pos.z, rx, 0, rz, 2.1);
  const lClear = lHit ? lHit.t : 2.2, rClear = rHit ? rHit.t : 2.2;
  return lClear >= rClear ? [lx, lz] : [rx, rz];
}

function resolveGroundCircleColliders(pos, rad, maxX) {
  for (let k = 0; k < colliders.length; k++) {
    const c = colliders[k];
    if (c[0] >= c[3] || c[4] <= 0.1 || c[1] >= 1.2) continue;
    const nx = clamp(pos.x, c[0], c[3]), nz_ = clamp(pos.z, c[2], c[5]);
    const dx = pos.x - nx, dz = pos.z - nz_, d2 = dx * dx + dz * dz;
    if (d2 < rad * rad && d2 > 1e-8) {
      const d = Math.sqrt(d2), push = (rad - d) / d;
      pos.x += dx * push; pos.z += dz * push;
    }
  }
  pos.x = clamp(pos.x, -RX + rad + 0.15, maxX - rad - 0.15);
  pos.z = clamp(pos.z, -RZ + rad + 0.15, RZ - rad - 0.15);
}

function pickAnchor(d, playerPos) {
  const inZ2 = playerPos.x > 14.2;
  const xMin = doorState.open > 0.7 ? (inZ2 ? 16.6 : -11.4) : -11.4;
  const xMax = doorState.open > 0.7 ? (inZ2 ? RX2 - 1.6 : 11.4) : 11.4;
  for (let k = 0; k < 6; k++) {
    const a = rr(0, TAU), r = rr(5, 9.5);
    d.anchor.set(clamp(playerPos.x + Math.cos(a) * r, xMin, xMax), rr(2.1, 4.3), clamp(playerPos.z + Math.sin(a) * r, -7.3, 7.3));
    _v.set(playerPos.x - d.anchor.x, playerPos.y + 1.3 - d.anchor.y, playerPos.z - d.anchor.z);
    const l = _v.length() || 1; _v.multiplyScalar(1 / l);
    if (!rayBoxes(d.anchor.x, d.anchor.y, d.anchor.z, _v.x, _v.y, _v.z, l)) break;
  }
  d.anchorT = rr(2.2, 4.4);
}

function fireBolt(origin, aimDir, speed = 24) {
  const m = new THREE.Mesh(boltGeo, boltMat), gl2 = new THREE.Sprite(glowMatB);
  gl2.scale.setScalar(0.9); m.add(gl2); m.position.copy(origin); m.lookAt(origin.clone().add(aimDir));
  scene.add(m); addNoAO(m);
  bolts.push({ m, v: aimDir.clone().multiplyScalar(speed), sp: speed, life: 3.2 });
}

export function updateEnemies(dt, simTime, ctx) {
  const { P, wave, playing, onHurtPlayer, onSelfDetonate, addShake } = ctx;
  const tgt = _v3.set(P.pos.x, P.pos.y + 1.25, P.pos.z);
  const diff = Math.max(0.52, 1 - (wave - 1) * 0.08);

  // 1) Aerial Sentry Drones
  for (let i = drones.length - 1; i >= 0; i--) {
    const d = drones[i]; d.t += dt; d.hitF = Math.max(0, d.hitF - dt * 5); d.empT = Math.max(0, d.empT - dt);
    const empMul = d.empT > 0 ? 0.30 : 1;
    for (const r of d.rot) r.rotation.y += dt * 60 * empMul;
    if (d.state === 'enter') {
      d.vel.set(0, -2.8, 0);
      if (d.pos.y < 3.9) { d.state = 'hunt'; pickAnchor(d, P.pos); }
    } else {
      d.anchorT -= dt; if (d.anchorT <= 0) pickAnchor(d, P.pos);
      steerAcrossDoor(d.pos, d.anchor, 2.6, _wp);
      _v.copy(_wp).sub(d.pos); _v.y += Math.sin(simTime * 1.7 + d.ph) * 0.35;
      d.vel.x += (_v.x * 2.4 * empMul - d.vel.x * 1.5) * dt;
      d.vel.y += (_v.y * 3 - d.vel.y * 2) * dt;
      d.vel.z += (_v.z * 2.4 * empMul - d.vel.z * 1.5) * dt;
      for (const o of drones) if (o !== d) { _v2.copy(d.pos).sub(o.pos); const l = _v2.length(); if (l < 2 && l > 0.01) d.vel.addScaledVector(_v2, ((2 - l) / l) * 6 * dt); }
      for (let k = 0; k < colliders.length; k++) {
        const c = colliders[k]; if (c[0] >= c[3] || c[4] <= 0.05 || c[1] >= RH - 0.05) continue;
        const m = 0.72;
        if (d.pos.x > c[0] - m && d.pos.x < c[3] + m && d.pos.y > c[1] - m && d.pos.y < c[4] + m && d.pos.z > c[2] - m && d.pos.z < c[5] + m) {
          const px = Math.min(d.pos.x - (c[0] - m), (c[3] + m) - d.pos.x), pz = Math.min(d.pos.z - (c[2] - m), (c[5] + m) - d.pos.z), py = (c[4] + m) - d.pos.y;
          if (py > 0 && py < px && py < pz && c[4] < 3.5) d.vel.y += 14 * dt;
          else if (px < pz) d.vel.x += Math.sign(d.pos.x - (c[0] + c[3]) / 2) * 16 * dt;
          else d.vel.z += Math.sign(d.pos.z - (c[2] + c[5]) / 2) * 16 * dt;
        }
      }
      const sp = d.vel.length(), maxSp = 6.2 * empMul; if (sp > maxSp) d.vel.multiplyScalar(maxSp / sp);
      d.fireT -= dt * empMul;
      if (d.state === 'hunt' && d.fireT <= 0 && playing && d.empT <= 0) {
        _v.copy(tgt).sub(d.pos); const l = _v.length() || 1; _v.multiplyScalar(1 / l);
        if (!rayBoxes(d.pos.x, d.pos.y, d.pos.z, _v.x, _v.y, _v.z, l)) { d.state = 'charge'; d.t = 0; play('charge', d.pos, 1); }
        else { d.fireT = 0.5; pickAnchor(d, P.pos); }
      }
      if (d.state === 'charge' && d.t > 0.7) {
        d.state = 'hunt'; d.fireT = rr(1.7, 3.1) * diff;
        const mz = d.g.localToWorld(_v.set(0, -0.25, 0.5)).clone(), dist = mz.distanceTo(tgt);
        const lead = _v2.copy(P.vel).multiplyScalar((dist / 24) * 0.55);
        const aim = tgt.clone().add(lead).add(new V3(rr(-0.3, 0.3), rr(-0.3, 0.25), rr(-0.3, 0.3))).sub(mz).normalize();
        fireBolt(mz, aim, 24);
        play('plasma', mz, 1); flash(mz, 0xff4a18, 60, 0.12, 9); d.vel.addScaledVector(aim, -0.06);
      }
    }
    d.pos.addScaledVector(d.vel, dt);
    d.pos.y = clamp(d.pos.y, d.state === 'enter' ? 0 : 1.45, d.state === 'enter' ? 20 : 4.8);
    d.pos.x = clamp(d.pos.x, -RX + 0.9, (doorState.open > 0.5 || d.pos.x > RX) ? RX2 - 0.9 : RX - 0.9);
    d.pos.z = clamp(d.pos.z, -RZ + 0.9, RZ - 0.9);
    _v.copy(tgt).sub(d.pos); const yaw = Math.atan2(_v.x, _v.z), pitch = -Math.atan2(_v.y, Math.hypot(_v.x, _v.z));
    let dy = yaw - d.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); d.yaw += dy * Math.min(1, dt * 6); d.pitch = damp(d.pitch, clamp(pitch, -0.9, 0.9), 6, dt);
    const rtx = Math.cos(d.yaw), rtz = -Math.sin(d.yaw), lat = d.vel.x * rtx + d.vel.z * rtz;
    d.g.rotation.set(d.pitch, d.yaw, clamp(-lat * 0.09, -0.5, 0.5) + Math.sin(simTime * 2.3 + d.ph) * 0.03);
    const ch = d.state === 'charge' ? d.t / 0.7 : 0;
    d.eyeMat.emissiveIntensity = 3.5 + ch * ch * 60 + d.hitF * 40;
    d.eyeMat.emissive.setRGB(d.empT > 0 ? 0.2 : 1, d.empT > 0 ? 0.9 : 0.1 + ch * 0.35 + d.hitF * 0.8, d.empT > 0 ? 1 : 0.04 + ch * 0.1 + d.hitF * 0.8);
    d.tipMat.emissiveIntensity = ch * ch * 30;
    if (d.hp < 45 && R() < dt * 9) puff(d.pos, new V3(rr(-0.3, 0.3), 0.8, rr(-0.3, 0.3)), 0.2, 0.8, 0.8, 0.35, [0.08, 0.08, 0.09]);
    if ((d.hp < 45 || d.empT > 0) && R() < dt * 7) sparks(d.pos, 3, 3, null, 1, d.empT > 0 ? [1.5, 5, 7] : [5, 3, 1], 0.28);
    if (d.hum) { d.hum.p.positionX.value = d.pos.x; d.hum.p.positionY.value = d.pos.y; d.hum.p.positionZ.value = d.pos.z; d.hum.o1.frequency.value = 96 + d.vel.length() * 7 + ch * 60; d.hum.o2.frequency.value = d.hum.o1.frequency.value * 2.02; }
  }

  // 2) Ground KR-4 Breacher Bots (Phase 1.5 Fix: prime retains collision/bounds, local chassis shake, obstacle avoidance)
  for (let i = breachers.length - 1; i >= 0; i--) {
    const b = breachers[i]; b.t += dt; b.hitF = Math.max(0, b.hitF - dt * 5); b.empT = Math.max(0, b.empT - dt);
    const empMul = b.empT > 0 ? 0.28 : 1;
    if (b.state === 'drop') {
      b.vel.y -= 18 * dt; b.pos.y += b.vel.y * dt;
      if (b.pos.y <= 0) { b.pos.y = 0; b.vel.set(0, 0, 0); b.state = 'stalk'; b.t = 0; play('land', b.pos, 1.1); sparks(b.pos, 18, 5, new V3(0, 1, 0), 1, [5, 3, 1], 0.4); }
      continue;
    }
    b.pos.y = 0;
    const maxBX = (doorState.open > 0.5 || b.pos.x > RX) ? RX2 : RX;
    steerAcrossDoor(b.pos, P.pos, 0, _wp);
    const dxP = P.pos.x - b.pos.x, dzP = P.pos.z - b.pos.z, distP = Math.hypot(dxP, dzP);
    if (b.state === 'prime') {
      b.vel.multiplyScalar(Math.max(0, 1 - 11 * dt));
      b.pos.x += b.vel.x * dt; b.pos.z += b.vel.z * dt;
      resolveGroundCircleColliders(b.pos, 0.44, maxBX); // Never clip through cover or walls during prime!
      const pulse = 0.5 + 0.5 * Math.sin(b.t * 38);
      b.coreMat.emissive.setRGB(1, 0.15 + pulse * 0.5, 0.05 + pulse * 0.2);
      b.coreMat.emissiveIntensity = 18 + b.t * 110;
      b.chassis.position.y = Math.sin(b.t * 55) * 0.016; // Local chassis vibration only!
      if (R() < dt * 18) sparks(_v.copy(b.pos).add(new V3(0, 0.48, 0)), 3, 4, new V3(0, 1, 0), 1, [7, 2, 0.6], 0.25);
      if (b.t >= 0.62) {
        if (onSelfDetonate) onSelfDetonate();
        explodeBreacher(b, { selfDet: playing, playerPos: P.pos, onHurtPlayer, addShake });
        continue;
      }
    } else {
      b.chassis.position.y = 0;
      b.dashCD -= dt * empMul;
      const toGoalX = _wp.x - b.pos.x, toGoalZ = _wp.z - b.pos.z, gl = Math.hypot(toGoalX, toGoalZ) || 1;
      let [dirX, dirZ] = steerGroundAvoidance(b.pos, toGoalX / gl, toGoalZ / gl);
      if (b.state === 'stalk') {
        const weave = Math.sin(simTime * 3.4 + b.ph) * 0.22;
        const wx = dirX - dirZ * weave, wz = dirZ + dirX * weave, wl = Math.hypot(wx, wz) || 1;
        dirX = wx / wl; dirZ = wz / wl;
        if (b.dashCD <= 0 && distP < 10.5 && distP > 3.0 && b.empT <= 0 && playing) {
          if (!rayBoxes(b.pos.x, 0.45, b.pos.z, dxP / distP, 0, dzP / distP, distP - 0.5)) {
            b.state = 'dash'; b.t = 0; b.dashCD = rr(2.6, 4.2) * diff; play('bcharge', b.pos, 1);
          }
        }
      } else if (b.state === 'dash') {
        if (R() < dt * 22) sparks(_v.copy(b.pos).add(new V3(0, 0.06, 0)), 2, 3.5, null, 1, [6, 3.5, 1], 0.22);
        if (b.t > 0.85) b.state = 'stalk';
      }
      const spd = (b.state === 'dash' ? 8.2 : 4.55) * empMul * (1 + Math.min(0.25, (wave - 1) * 0.04));
      b.vel.x = damp(b.vel.x, dirX * spd, 9, dt); b.vel.z = damp(b.vel.z, dirZ * spd, 9, dt);
      for (const o of breachers) if (o !== b) { const ox = b.pos.x - o.pos.x, oz = b.pos.z - o.pos.z, ol = Math.hypot(ox, oz); if (ol < 1.15 && ol > 0.01) { b.vel.x += (ox / ol) * 8 * dt; b.vel.z += (oz / ol) * 8 * dt; } }
      b.pos.x += b.vel.x * dt; b.pos.z += b.vel.z * dt;
      resolveGroundCircleColliders(b.pos, 0.44, maxBX);
      const yaw = Math.atan2(b.vel.x, b.vel.z);
      if (Math.hypot(b.vel.x, b.vel.z) > 0.2) { let dy = yaw - b.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); b.yaw += dy * Math.min(1, dt * 10); }
      b.g.rotation.set(0, b.yaw, 0);
      const wsp = Math.hypot(b.vel.x, b.vel.z); for (const w of b.wheels) w.rotation.x += wsp * dt * 5.5;
      const dsh = b.state === 'dash' ? 1 : 0;
      b.coreMat.emissive.setRGB(b.hitF > 0 ? 1 : dsh ? 1 : 0.18, b.hitF > 0 ? 0.9 : dsh ? 0.42 : 0.88, b.hitF > 0 ? 0.9 : dsh ? 0.08 : 1);
      b.coreMat.emissiveIntensity = 6.5 + dsh * 16 + b.hitF * 35;
      if (b.empT > 0 && R() < dt * 9) sparks(_v.copy(b.pos).add(new V3(0, 0.4, 0)), 3, 3, null, 1, [1.5, 5, 7], 0.25);
      if (playing && distP < 2.25 && Math.abs(P.pos.y - b.pos.y) < 1.9 && b.empT <= 0) {
        b.state = 'prime'; b.t = 0; play('bprime', b.pos, 1.2); flash(_v.copy(b.pos).add(new V3(0, 0.5, 0)), 0xff3a10, 80, 0.5, 8);
      }
    }
    if (b.hum) { b.hum.p.positionX.value = b.pos.x; b.hum.p.positionY.value = b.pos.y + 0.3; b.hum.p.positionZ.value = b.pos.z; b.hum.o1.frequency.value = 64 + Math.hypot(b.vel.x, b.vel.z) * 14 + (b.state === 'prime' ? 140 : 0); }
  }

  // 3) Boss AEGIS-09 (Heavy Pulse-Shield Warden)
  for (let i = bosses.length - 1; i >= 0; i--) {
    const bs = bosses[i]; bs.t += dt; bs.hitF = Math.max(0, bs.hitF - dt * 5); bs.empT = Math.max(0, bs.empT - dt);
    if (bs.shieldHp <= 0) {
      bs.shield.visible = false;
      bs.shieldRegenT -= dt;
      if (bs.shieldRegenT <= 0) { bs.shieldHp = Math.round(bs.maxShield * 0.65); bs.shield.visible = true; play('charge', bs.pos, 1.1); }
    } else {
      bs.shield.visible = true;
      bs.shieldMat.opacity = 0.20 + 0.14 * (bs.shieldHp / bs.maxShield) + Math.sin(simTime * 8) * 0.03;
    }
    const empMul = bs.empT > 0 ? 0.18 : 1;
    // Advance out of lift bay into corridor, then stalk player
    const goal = bs.pos.x > RX2 - 1.2 ? _wp.set(34.5, 0, 0) : steerAcrossDoor(bs.pos, P.pos, 0, _wp);
    const gx = goal.x - bs.pos.x, gz = goal.z - bs.pos.z, gl = Math.hypot(gx, gz) || 1;
    const distP = Math.hypot(P.pos.x - bs.pos.x, P.pos.z - bs.pos.z);
    let [dirX, dirZ] = bs.pos.x > RX2 - 1.2 ? [gx / gl, gz / gl] : steerGroundAvoidance(bs.pos, gx / gl, gz / gl);
    const wantSpd = (distP > 5.5 || bs.pos.x > RX2 - 1.2 ? 2.85 : 0.7) * empMul;
    bs.vel.x = damp(bs.vel.x, dirX * wantSpd, 6, dt);
    bs.vel.z = damp(bs.vel.z, dirZ * wantSpd, 6, dt);
    bs.pos.x += bs.vel.x * dt; bs.pos.z += bs.vel.z * dt;
    if (bs.pos.x <= RX2 - 0.8) resolveGroundCircleColliders(bs.pos, 0.78, doorState.liftOpen > 0.7 ? RX2 + 2.8 : RX2);
    const faceYaw = Math.atan2(P.pos.x - bs.pos.x, P.pos.z - bs.pos.z);
    let dy = faceYaw - bs.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    bs.yaw += dy * Math.min(1, dt * 3.2 * (bs.empT > 0 ? 0.25 : 1));
    bs.g.rotation.set(0, bs.yaw, 0);
    bs.rearCoreMat.emissiveIntensity = 8 + Math.sin(simTime * 6) * 3 + bs.hitF * 30;
    if (bs.empT > 0 && R() < dt * 14) sparks(_v.copy(bs.pos).add(new V3(0, 1.3, 0)), 4, 4, null, 1, [1.8, 5.5, 8], 0.3);

    bs.fireT -= dt * empMul;
    if (bs.fireT <= 0 && playing && bs.empT <= 0 && bs.pos.x < RX2 - 0.4) {
      bs.fireT = rr(2.0, 2.8);
      for (const s of [-0.14, 0, 0.14]) {
        const mz = bs.g.localToWorld(_v.set(s > 0 ? 0.72 : s < 0 ? -0.72 : 0, 1.58, 0.75)).clone();
        const aim = tgt.clone().sub(mz).normalize();
        const ca = Math.cos(s), sa = Math.sin(s);
        const rx = aim.x * ca - aim.z * sa, rz = aim.x * sa + aim.z * ca;
        aim.x = rx; aim.z = rz; aim.normalize();
        fireBolt(mz, aim, 22);
      }
      play('plasma', bs.pos, 1.25); flash(_v.copy(bs.pos).add(new V3(0, 1.6, 0)), 0xff5a20, 90, 0.16, 12);
    }
    if (bs.hum) { bs.hum.p.positionX.value = bs.pos.x; bs.hum.p.positionY.value = 1.0; bs.hum.p.positionZ.value = bs.pos.z; bs.hum.o1.frequency.value = 45 + Math.hypot(bs.vel.x, bs.vel.z) * 10; }
  }

  // 4) Enemy Plasma Bolts
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i], p = b.m.position, sp = b.sp || 24, st = sp * dt;
    b.life -= dt; let dead = b.life <= 0;
    const dx = b.v.x / sp, dy = b.v.y / sp, dz = b.v.z / sp, h = rayBoxes(p.x, p.y, p.z, dx, dy, dz, st);
    const cy = clamp(p.y, P.pos.y + 0.25, P.pos.y + 1.7), pd = Math.hypot(p.x - P.pos.x, p.y - cy, p.z - P.pos.z);
    if (pd < 0.5 && playing) {
      onHurtPlayer(15, p); dead = true; sparks(p, 10, 4, null, 1, [6, 1.5, 0.5], 0.3);
    } else if (h) {
      p.addScaledVector(b.v, h.t / sp);
      if (!(h.ny < 0 && inHole(p.x, p.z))) {
        decal(p, h.nx, h.ny, h.nz, rr(0.45, 0.7), scorchTex);
        sparks(p, 16, 5, _v.set(h.nx, h.ny, h.nz), 0.9, [6, 1.8, 0.5], 0.5);
        flash(p, 0xff4a18, 50, 0.18, 8); play('impact', p, 0.8);
        puff(p, _v.set(h.nx * 0.4, 0.4, h.nz * 0.4), 0.2, 0.9, 0.9, 0.3, [0.3, 0.2, 0.16]);
      }
      dead = true;
    } else p.addScaledVector(b.v, dt);
    if (dead) {
      removeNoAO(b.m); // Phase 1.3 Fix: always clean noAO on bolt removal
      scene.remove(b.m);
      bolts.splice(i, 1);
    }
  }
  window.__hostiles = drones.length + breachers.length + bosses.length;
}
