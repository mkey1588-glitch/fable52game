import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { A } from './assets.js';

// People are built from capsules and boxes and animated by hand. They face +Z.
const mats = new Map();
export function M(color, rough = 0.85) {
  const k = color + '|' + rough;
  let m = mats.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough }); mats.set(k, m); }
  return m;
}

const GEO = {
  thigh: new THREE.CapsuleGeometry(0.078, 0.3, 3, 8),
  shin: new THREE.CapsuleGeometry(0.06, 0.3, 3, 8),
  upper: new THREE.CapsuleGeometry(0.052, 0.2, 3, 8),
  fore: new THREE.CapsuleGeometry(0.044, 0.2, 3, 8),
  head: new THREE.SphereGeometry(0.115, 14, 12),
  hand: new THREE.SphereGeometry(0.05, 8, 6),
  box: new THREE.BoxGeometry(1, 1, 1),
  barrel: new THREE.CylinderGeometry(0.012, 0.012, 1, 8),
};

function mesh(geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true;
  return m;
}

// AK-style rifle pointing +Z, origin near the grip.
let gunKit = null;
function kit() {
  if (gunKit) return gunKit;
  const steel = new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.4, metalness: 0.9 });
  const worn = new THREE.MeshStandardMaterial({ color: 0x34363a, roughness: 0.5, metalness: 0.85 });
  const w = A.tex.wood_table_001;
  const wood = new THREE.MeshStandardMaterial({ color: 0xc06a3a, map: w && w.map, roughnessMap: w && w.roughnessMap, roughness: 0.75 });
  const R = (a, b, d, r) => new RoundedBoxGeometry(a, b, d, 3, r);
  const cyl = (r, len) => { const g = new THREE.CylinderGeometry(r, r, len, 14); g.rotateX(Math.PI / 2); return g; };
  return gunKit = { steel, worn, wood,
    receiver: R(0.046, 0.07, 0.34, 0.008), cover: R(0.04, 0.024, 0.28, 0.01), barrel: cyl(0.0095, 0.44), gas: cyl(0.0115, 0.2),
    guard: R(0.052, 0.046, 0.19, 0.014), guardTop: R(0.04, 0.03, 0.17, 0.012), stock: R(0.04, 0.078, 0.26, 0.014), butt: R(0.042, 0.1, 0.014, 0.004),
    grip: R(0.034, 0.105, 0.046, 0.012), mag: R(0.03, 0.06, 0.068, 0.008), brake: cyl(0.0145, 0.055), block: R(0.03, 0.05, 0.03, 0.004),
    post: new THREE.BoxGeometry(0.006, 0.03, 0.006), rear: R(0.03, 0.02, 0.014, 0.003), tg: new THREE.TorusGeometry(0.028, 0.004, 6, 12, Math.PI) };
}
export function makeGun() {
  const k = kit(), g = new THREE.Group();
  g.add(mesh(k.receiver, k.steel, 0, 0, 0.17));
  g.add(mesh(k.cover, k.worn, 0, 0.042, 0.15));
  g.add(mesh(k.barrel, k.steel, 0, 0.012, 0.58));
  g.add(mesh(k.gas, k.worn, 0, 0.04, 0.45));
  g.add(mesh(k.guard, k.wood, 0, -0.004, 0.43));
  g.add(mesh(k.guardTop, k.wood, 0, 0.038, 0.44));
  const stock = mesh(k.stock, k.wood, 0, -0.028, -0.13); stock.rotation.x = 0.13; g.add(stock);
  const butt = mesh(k.butt, k.steel, 0, -0.045, -0.262); butt.rotation.x = 0.13; g.add(butt);
  const grip = mesh(k.grip, k.wood, 0, -0.085, 0.03); grip.rotation.x = -0.32; g.add(grip);
  for (let i = 0; i < 4; i++) { // curved magazine
    const a = 0.12 + i * 0.16, m = mesh(k.mag, k.worn, 0, -0.06 - i * 0.052, 0.2 + i * i * 0.011);
    m.rotation.x = a; g.add(m);
  }
  const tg = mesh(k.tg, k.steel, 0, -0.04, 0.085); tg.rotation.set(0, Math.PI / 2, Math.PI); g.add(tg);
  g.add(mesh(k.block, k.steel, 0, 0.04, 0.73)); g.add(mesh(k.post, k.steel, 0, 0.075, 0.73));
  g.add(mesh(k.rear, k.steel, 0, 0.064, 0.03));
  g.add(mesh(k.brake, k.steel, 0, 0.012, 0.82));
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.012, 0.86); g.add(muzzle);
  g.muzzle = muzzle;
  return g;
}

export function makeHuman(o = {}) {
  const skin = M(o.skin ?? 0x5b3a26), shirt = M(o.shirt ?? 0x2b2b30), pants = M(o.pants ?? 0x1e2430), shoe = M(o.shoe ?? 0x101012);
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const hips = new THREE.Group(); hips.position.y = 0.9; root.add(hips);
  hips.add(mesh(GEO.box, pants, 0, 0, 0, 0.3, 0.2, 0.2));
  const torso = new THREE.Group(); torso.position.y = 0.06; hips.add(torso);
  torso.add(mesh(GEO.box, shirt, 0, 0.17, 0, 0.31, 0.26, 0.19));
  torso.add(mesh(GEO.box, shirt, 0, 0.4, 0, 0.38, 0.24, 0.21));
  const head = new THREE.Group(); head.position.y = 0.56; torso.add(head);
  head.add(mesh(GEO.box, skin, 0, 0.02, 0, 0.08, 0.08, 0.08));
  head.add(mesh(GEO.head, o.mask ? M(0x121214) : skin, 0, 0.16, 0, 1, 1.15, 1.05));
  if (o.mask) head.add(mesh(GEO.box, skin, 0, 0.18, 0.1, 0.15, 0.035, 0.04));
  if (o.cap) { head.add(mesh(GEO.box, M(o.cap), 0, 0.265, -0.005, 0.22, 0.07, 0.24)); head.add(mesh(GEO.box, M(o.cap), 0, 0.24, 0.14, 0.18, 0.02, 0.1)); }
  if (o.helmet) head.add(mesh(GEO.head, M(o.helmet, 0.4), 0, 0.19, -0.01, 1.2, 1.15, 1.25));

  const arm = side => {
    const sh = new THREE.Group(); sh.position.set(side * 0.235, 0.47, 0); torso.add(sh);
    sh.add(mesh(GEO.upper, o.sleeves === false ? skin : shirt, 0, -0.14, 0));
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    el.add(mesh(GEO.fore, skin, 0, -0.13, 0));
    el.add(mesh(GEO.hand, skin, 0, -0.28, 0));
    return [sh, el];
  };
  const leg = side => {
    const hp = new THREE.Group(); hp.position.set(side * 0.095, -0.05, 0); hips.add(hp);
    hp.add(mesh(GEO.thigh, pants, 0, -0.21, 0));
    const kn = new THREE.Group(); kn.position.y = -0.42; hp.add(kn);
    kn.add(mesh(GEO.shin, pants, 0, -0.2, 0));
    kn.add(mesh(GEO.box, shoe, 0, -0.4, 0.05, 0.1, 0.07, 0.25));
    return [hp, kn];
  };
  // facing +Z, the figure's right hand is on -X
  const [armL, elL] = arm(1), [armR, elR] = arm(-1), [legL, knL] = leg(1), [legR, knR] = leg(-1);
  const h = { root, hips, torso, head, armL, elL, armR, elR, legL, knL, legR, knR, phase: Math.random() * 6, gun: null, aim: null };
  if (o.gun) {
    h.aim = new THREE.Group(); h.aim.position.set(-0.13, 0.42, 0.12); torso.add(h.aim);
    h.gun = makeGun(); h.aim.add(h.gun);
  }
  if (o.scale) root.scale.setScalar(o.scale);
  return h;
}

export function animHuman(h, dt, speed, pitch = 0) {
  const moving = speed > 0.2;
  if (moving) h.phase += dt * (2.2 + speed * 1.55);
  const k = moving ? Math.min(speed / 4.2, 1.4) : 0;
  const s = Math.sin(h.phase), c = Math.cos(h.phase), A = 0.62 * Math.min(k, 1.2);
  h.legL.rotation.x = -s * A; h.legR.rotation.x = s * A;
  h.knL.rotation.x = Math.max(0, c) * 1.1 * Math.min(k, 1.2) + 0.05;
  h.knR.rotation.x = Math.max(0, -c) * 1.1 * Math.min(k, 1.2) + 0.05;
  h.hips.position.y = 0.9 - Math.abs(s) * 0.035 * k;
  h.torso.rotation.x = 0.05 + 0.08 * k;
  if (h.aim) {
    h.aim.rotation.x = -pitch - h.torso.rotation.x;
    h.armR.rotation.set(-1.15 - pitch, 0, 0.2); h.elR.rotation.x = -0.55;
    h.armL.rotation.set(-1.3 - pitch, 0, -0.6); h.elL.rotation.x = -0.3;
  } else {
    h.armL.rotation.x = s * A * 0.8; h.armR.rotation.x = -s * A * 0.8;
    h.elL.rotation.x = h.elR.rotation.x = -0.2 - 0.5 * k;
  }
}
