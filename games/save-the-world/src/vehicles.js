import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tex, mulberry } from './textures.js';
import { A } from './assets.js';

// Every vehicle is built facing +X with its wheels on y = 0.
const box = new THREE.BoxGeometry(1, 1, 1);
const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20); wheelGeo.rotateX(Math.PI / 2);
const hubGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.25, 12); hubGeo.rotateX(Math.PI / 2);
const tyre = new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.9 });
const hub = new THREE.MeshStandardMaterial({ color: 0x9a9c9e, roughness: 0.35, metalness: 0.9 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x0c1114, roughness: 0.06, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 });
const black = new THREE.MeshStandardMaterial({ color: 0x121213, roughness: 0.65 });
const chrome = new THREE.MeshStandardMaterial({ color: 0xb8babd, roughness: 0.25, metalness: 1 });
const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffe2a0, emissiveIntensity: 3, roughness: 0.2 });
const tailMat = new THREE.MeshStandardMaterial({ color: 0x8a1010, emissive: 0xff2010, emissiveIntensity: 1.6, roughness: 0.3 });
const paint = (c, worn = 0) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38 + worn * 0.25, metalness: 0.15, clearcoat: 0.8 - worn * 0.6, clearcoatRoughness: 0.2 + worn * 0.3 });
const geoCache = new Map();
function rbox(w, h, d, r) {
  const k = [w, h, d, r].join();
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 4, r));
  return geoCache.get(k);
}

function part(g, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

function wheels(g, xs, zHalf, r = 0.34, wide = 1) {
  g.wheels = [];
  for (const x of xs) for (const s of [-1, 1]) {
    const k = r / 0.34;
    const w = part(g, wheelGeo, tyre, x, r, s * zHalf, k, k, wide);
    w.add(new THREE.Mesh(hubGeo, hub));
    g.wheels.push(w);
  }
}

// A downloaded model scaled to `len` metres, wheels on y = 0, nose toward +X.
// `turn` spins it first if the model was built facing another way. `tint`
// recolours it (only the material called `only`, when given).
const tints = new Map();
function fromModel(name, len, turn = 0, tint = null, only = null) {
  const m = A.veh[name].clone(); m.rotation.y = turn; m.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(m), s = len / (b.max.x - b.min.x);
  m.scale.multiplyScalar(s); m.position.set(-(b.min.x + b.max.x) / 2 * s, -b.min.y * s, -(b.min.z + b.max.z) / 2 * s);
  if (tint !== null) m.traverse(o => {
    if (!o.isMesh || (only && o.material.name !== only)) return;
    const k = o.material.uuid + tint;
    if (!tints.has(k)) { const c = o.material.clone(); c.color.set(tint); tints.set(k, c); }
    o.material = tints.get(k);
  });
  const g = new THREE.Group(); g.add(m); g.wheels = [];
  g.dims = { len, wid: (b.max.z - b.min.z) * s, hgt: (b.max.y - b.min.y) * s };
  return g;
}

const SLOGANS = ["GOD'S TIME IS BEST", 'NO CONDITION IS PERMANENT', 'WHO KNOWS TOMORROW', 'SLOW AND STEADY', 'ONE DAY AT A TIME', 'PATIENCE'];
const sloganMats = SLOGANS.map(() => null);
function slogan(i) {
  if (!sloganMats[i]) sloganMats[i] = new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true, map: tex(512, 64, (g, w, h) => {
    g.fillStyle = '#111'; g.font = '900 40px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SLOGANS[i], w / 2, h / 2 + 2);
  }) });
  return sloganMats[i];
}
// road dust and rust along the bottom of a body panel
const grime = tex(256, 256, (g, w, h) => {
  const r = mulberry(4);
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, h * 0.35, 0, h);
  gr.addColorStop(0, 'rgba(120,90,60,0)'); gr.addColorStop(1, 'rgba(105,78,52,.75)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = h * 0.3 + r() * h * 0.7, rad = 5 + r() * 16;
    const rg = g.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, 'rgba(110,60,25,.6)'); rg.addColorStop(1, 'rgba(110,60,25,0)');
    g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
});
const plate = new THREE.MeshStandardMaterial({ roughness: 0.5, map: tex(128, 40, (g, w, h) => {
  g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#16305a'; g.font = '800 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KJA 482', w / 2, h / 2 + 1);
}) });
const planeGeo = new THREE.PlaneGeometry(1, 1);

const danfoYellow = paint(0xe9b50c, 0.7); danfoYellow.map = grime;
const danfoTop = paint(0xe9b50c, 0.7);
const DANFO_TINTS = [null, 0xe6e2d8, 0xfff4d6, 0xd9d4c8];
export function makeDanfo(seed = 0) {
  if (A.veh.danfo) { const d = fromModel('danfo', 4.55, 0, DANFO_TINTS[seed % DANFO_TINTS.length]); d.dims.wid = 1.9; return d; }
  const g = new THREE.Group(), r = mulberry(seed + 50);
  part(g, rbox(4.5, 0.98, 1.8, 0.09), danfoYellow, 0, 0.89, 0);
  part(g, rbox(4.34, 0.86, 1.72, 0.12), danfoTop, -0.02, 1.77, 0);
  for (const y of [1.04, 1.2]) part(g, box, black, 0, y, 0, 4.515, 0.07, 1.815);
  for (const s of [-1, 1]) {
    part(g, box, glass, -0.25, 1.82, s * 0.855, 3.55, 0.44, 0.03);
    for (const x of [-2.0, -1.05, -0.1, 0.85, 1.5]) part(g, box, danfoTop, x, 1.82, s * 0.862, 0.075, 0.46, 0.03);
    part(g, box, black, 0.9, 1.25, s * 0.905, 0.015, 1.5, 0.012); part(g, box, black, -0.15, 1.25, s * 0.905, 0.015, 1.5, 0.012);
    part(g, rbox(0.06, 0.17, 0.26, 0.025), lampMat, 2.245, 0.95, s * 0.62);
    part(g, rbox(0.05, 0.22, 0.14, 0.02), tailMat, -2.245, 0.95, s * 0.74);
    part(g, box, black, 1.86, 1.62, s * 1.0, 0.05, 0.2, 0.13);
  }
  part(g, box, glass, 2.152, 1.8, 0, 0.03, 0.52, 1.5); part(g, box, glass, -2.192, 1.82, 0, 0.03, 0.42, 1.3);
  part(g, box, black, 2.252, 0.78, 0, 0.02, 0.2, 0.85);
  part(g, rbox(0.16, 0.2, 1.86, 0.05), black, 2.26, 0.5, 0); part(g, rbox(0.16, 0.2, 1.86, 0.05), black, -2.26, 0.5, 0);
  const sl = part(g, planeGeo, slogan(seed % SLOGANS.length), -2.257, 0.72, 0, 1.3, 0.16, 1); sl.rotation.y = -Math.PI / 2; sl.castShadow = false;
  const pl = part(g, planeGeo, plate, -2.345, 0.5, 0, 0.42, 0.13, 1); pl.rotation.y = -Math.PI / 2; pl.castShadow = false;
  if (r() < 0.7) { // roof rack with load
    for (const x of [-1.4, -0.3, 0.8]) part(g, box, black, x, 2.23, 0, 0.04, 0.06, 1.5);
    for (const s of [-1, 1]) part(g, box, black, -0.3, 2.26, s * 0.74, 2.3, 0.03, 0.03);
    for (let i = 0; i < 3; i++) part(g, rbox(0.8, 0.34, 0.9, 0.1), new THREE.MeshStandardMaterial({ color: [0xb89a6a, 0x3b5f8f, 0x8c8c86, 0x6b4a2a][r() * 4 | 0], roughness: 1 }), -1.25 + i * 0.9, 2.43, (r() - 0.5) * 0.4);
  }
  wheels(g, [1.45, -1.45], 0.8);
  g.dims = { len: 4.7, wid: 1.85, hgt: 2.2 };
  return g;
}

const kekeYellow = paint(0xe9b50c, 0.4);
export function makeKeke() {
  if (A.veh.keke) return fromModel('keke', 2.7, -Math.PI / 2);
  const g = new THREE.Group();
  part(g, rbox(1.9, 0.6, 1.25, 0.1), kekeYellow, -0.15, 0.62, 0);
  part(g, rbox(0.55, 0.75, 0.75, 0.14), kekeYellow, 1.0, 0.72, 0);
  part(g, rbox(2.25, 0.09, 1.34, 0.04), black, 0, 1.76, 0);
  part(g, box, glass, 1.06, 1.38, 0, 0.03, 0.62, 0.78);
  for (const s of [-1, 1]) { part(g, box, black, 1.05, 1.3, s * 0.42, 0.05, 0.86, 0.05); part(g, box, black, -1.05, 1.3, s * 0.62, 0.05, 0.86, 0.05); part(g, rbox(0.05, 0.12, 0.12, 0.02), tailMat, -1.11, 0.75, s * 0.52); }
  part(g, box, black, -1.05, 1.28, 0, 0.06, 0.82, 1.25);
  part(g, rbox(0.5, 0.32, 1.1, 0.08), black, -0.4, 1.02, 0);
  part(g, rbox(0.05, 0.13, 0.15, 0.03), lampMat, 1.28, 0.9, 0);
  wheels(g, [-0.75], 0.62, 0.24, 0.6);
  const fw = part(g, wheelGeo, tyre, 1.15, 0.24, 0, 0.7, 0.7, 0.5); g.wheels.push(fw);
  g.dims = { len: 2.6, wid: 1.35, hgt: 1.8 };
  return g;
}

const CAR_COLORS = [0xc4c8cd, 0xeeeeea, 0x101012, 0x5c1010, 0x23344a, 0x6f745f, 0x8d8f92];
const carPaints = CAR_COLORS.map(c => paint(c, 0.15));
export function makeCar(seed = 0) {
  if (A.veh.camry) { const d = fromModel('camry', 4.8, Math.PI / 2, CAR_COLORS[seed % CAR_COLORS.length], 'CAMRY'); d.dims.wid = Math.min(d.dims.wid, 1.9); return d; }
  const g = new THREE.Group(), c = carPaints[seed % carPaints.length];
  part(g, rbox(4.35, 0.62, 1.76, 0.16), c, 0, 0.64, 0);
  part(g, rbox(2.35, 0.56, 1.58, 0.2), glass, -0.22, 1.18, 0);
  part(g, rbox(1.9, 0.08, 1.5, 0.04), c, -0.22, 1.455, 0);
  for (const x of [-1.25, -0.22, 0.8]) for (const s of [-1, 1]) part(g, box, c, x, 1.2, s * 0.772, 0.09, 0.5, 0.05).rotation.z = x > 0 ? -0.35 : x < -1 ? 0.35 : 0;
  part(g, rbox(0.12, 0.2, 1.8, 0.05), black, 2.17, 0.44, 0); part(g, rbox(0.12, 0.2, 1.8, 0.05), black, -2.17, 0.44, 0);
  part(g, box, chrome, 2.181, 0.62, 0, 0.015, 0.1, 0.8);
  for (const s of [-1, 1]) { part(g, rbox(0.06, 0.13, 0.36, 0.03), lampMat, 2.15, 0.74, s * 0.62); part(g, rbox(0.06, 0.13, 0.32, 0.03), tailMat, -2.15, 0.76, s * 0.64); }
  wheels(g, [1.36, -1.36], 0.8, 0.32);
  g.dims = { len: 4.45, wid: 1.8, hgt: 1.5 };
  return g;
}

const busBlue = paint(0x163f8e, 0.3), busWhite = paint(0xe9e9e4, 0.3), busRed = paint(0xb81c1c, 0.3);
export function makeBus() {
  if (A.veh.townbus) return fromModel('townbus', 10.8);
  const g = new THREE.Group();
  part(g, rbox(11, 2.7, 2.5, 0.16), busBlue, 0, 1.8, 0);
  part(g, box, busWhite, 0, 1.38, 0, 11.02, 0.16, 2.52); part(g, box, busRed, 0, 1.24, 0, 11.02, 0.07, 2.52);
  for (const s of [-1, 1]) {
    part(g, box, glass, -0.2, 2.35, s * 1.245, 9.6, 0.9, 0.03);
    for (let x = -4.4; x < 4.6; x += 1.2) part(g, box, busBlue, x, 2.35, s * 1.252, 0.08, 0.92, 0.03);
    part(g, rbox(0.06, 0.18, 0.36, 0.03), lampMat, 5.5, 0.98, s * 0.92); part(g, rbox(0.06, 0.26, 0.2, 0.03), tailMat, -5.5, 1.0, s * 1.02);
  }
  part(g, box, glass, 5.495, 2.25, 0, 0.03, 1.15, 2.2); part(g, box, glass, -5.495, 2.45, 0, 0.03, 0.7, 1.9);
  part(g, rbox(0.14, 0.26, 2.54, 0.05), black, 5.5, 0.6, 0); part(g, rbox(0.14, 0.26, 2.54, 0.05), black, -5.5, 0.6, 0);
  wheels(g, [3.6, -3.4], 1.13, 0.5, 1.3);
  g.dims = { len: 11.2, wid: 2.55, hgt: 3.15 };
  return g;
}

const MAKERS = { danfo: makeDanfo, keke: makeKeke, car: makeCar, bus: makeBus };

// A parked vehicle: scenery plus a collision box.
export function parkVehicle(game, kind, x, z, dir = 1, seed = 0) {
  const g = MAKERS[kind](seed);
  g.position.set(x, 0, z); if (dir < 0) g.rotation.y = Math.PI;
  game.scene.add(g);
  const d = g.dims;
  const c = game.physics.add(x - d.len / 2, 0, z - d.wid / 2, x + d.len / 2, d.hgt, z + d.wid / 2, 'metal');
  if (c) c.model = g;
  return g;
}

const HALF = 140, SPAN = 280, smokeAt = new THREE.Vector3();
export const LANES = [{ z: 3.3, dir: 1 }, { z: 6.3, dir: 1 }, { z: -3.3, dir: -1 }, { z: -6.3, dir: -1 }];

export class Traffic {
  constructor(game) {
    this.game = game; this.v = [];
    const r = mulberry(99);
    LANES.forEach((lane, li) => {
      const n = 4; let seed = li * 10;
      for (let i = 0; i < n; i++) {
        const outer = li === 1 || li === 3;
        let kind; const k = r();
        if (outer && i === 0) kind = 'bus';
        else if (k < 0.5) kind = 'danfo'; else if (k < 0.8) kind = 'car'; else kind = 'keke';
        const g = MAKERS[kind](seed++);
        if (lane.dir < 0) g.rotation.y = Math.PI;
        game.scene.add(g);
        const d = g.dims;
        const cruise = (kind === 'keke' ? 6.5 : kind === 'bus' ? 8 : 9.5) + r() * 2.5;
        const v = { g, kind, lane: li, z: lane.z, dir: lane.dir, x: -HALF + (i + r() * 0.6) * (SPAN / n), speed: cruise, cruise, len: d.len, wid: d.wid, hgt: d.hgt, horn: 0,
          col: game.physics.addDyn({ minx: 0, miny: 0, minz: lane.z - d.wid / 2, maxx: 0, maxy: d.hgt, maxz: lane.z + d.wid / 2, vx: 0, tag: 'vehicle' }) };
        v.col.model = g; v.col.vehicle = v;
        this.v.push(v);
      }
    });
  }

  // Shot enough times, a vehicle is wrecked: it stops dead and smokes.
  damage(v, p) {
    v.hp = (v.hp ?? (v.kind === 'bus' ? 14 : v.kind === 'keke' ? 5 : 8)) - 1;
    if (v.hp > 0 || v.wreck) return;
    const g = this.game;
    v.wreck = true; v.smokeT = 0; v.g.rotation.z = 0.035;
    g.fx.sparks(p, 30, 0xffb040, 9, 0.04, true); g.fx.sparks(p, 16, 0xdfefff, 5, 0.04, false); g.fx.puff(p, 0x1c1a18, 1.5, 7);
    g.sound.smash(); g.toast(v.kind === 'bus' ? 'Bus wrecked.' : 'Vehicle wrecked.', 1.6);
  }
  reset() { for (const v of this.v) { v.hp = undefined; v.wreck = false; v.g.rotation.z = 0; } }

  update(dt) {
    const game = this.game, chars = game.characters;
    for (const v of this.v) {
      let target = v.cruise;
      for (const o of this.v) {
        if (o === v || o.lane !== v.lane) continue;
        let gap = (o.x - v.x) * v.dir; if (gap < 0) gap += SPAN;
        gap -= (o.len + v.len) / 2;
        if (gap < v.speed * 1.3 + 3) target = Math.min(target, gap < 2 ? 0 : o.speed * 0.9);
      }
      v.horn -= dt;
      for (const ch of chars) {
        const b = ch.body;
        if (!ch.alive || b.y > 1.6 || Math.abs(b.z - v.z) > v.wid / 2 + 0.7) continue;
        const gap = (b.x - v.x) * v.dir - v.len / 2;
        if (gap > -0.5 && gap < 4 + v.speed * 0.95) {
          target = 0;
          if (v.horn <= 0 && ch === game.player) { v.horn = 1.2 + Math.random(); game.sound.horn(Math.hypot(b.x - v.x, b.z - v.z)); }
        }
      }
      if (v.wreck) {
        target = 0; v.smokeT -= dt;
        if (v.smokeT <= 0) { v.smokeT = 0.2; smokeAt.set(v.x + v.dir * v.len * 0.36, v.hgt * 0.7, v.z); game.fx.puff(smokeAt, 0x2a2623, 0.8, 1); }
      }
      const dv = target - v.speed;
      v.speed += Math.max(-15 * dt, Math.min(5 * dt, dv));
      if (v.speed < 0.05 && target === 0) v.speed = 0;
      v.x += v.speed * v.dir * dt;
      if (v.x * v.dir > HALF) v.x -= v.dir * SPAN;
      v.g.position.set(v.x, 0, v.z);
      const spin = v.speed * dt / 0.34;
      for (const w of v.g.wheels) w.rotation.z -= spin;
      const c = v.col; c.minx = v.x - v.len / 2; c.maxx = v.x + v.len / 2; c.vx = v.speed * v.dir;
      // anyone caught by a moving vehicle gets shoved out, and hurt if it was fast
      for (const ch of chars) {
        const b = ch.body;
        if (!ch.alive || b.y > v.hgt - 0.3) continue;
        if (b.x + b.r <= c.minx || b.x - b.r >= c.maxx || b.z + b.r <= c.minz || b.z - b.r >= c.maxz) continue;
        const front = (b.x - v.x) * v.dir > v.len / 2 - 0.7;
        if (front) {
          b.x = v.x + v.dir * (v.len / 2 + b.r + 0.02);
          if (v.speed > 3) { ch.hurt(v.speed * 5, 'traffic'); b.vx = v.dir * v.speed; b.vy = 4.5; b.onGround = false; b.knock = 0.5; }
        } else {
          b.z = b.z > v.z ? c.maxz + b.r + 0.01 : c.minz - b.r - 0.01;
        }
      }
    }
  }
}
