// What floats on the Briar Cloister's water: rose petals, where the Drowned Choir has candles.
//
// A few thousand petals lie on the water of the court and its walks, white and crimson, in loose rafts. They are the
// court's roses: everything that comes to the water moves them. A step parts them, a roll throws them aside, a blow
// of the King's on the floor lifts those round it into the air and they come down turning; and a few are always
// falling from the briar overhead. At the bloom (phase two) every white petal turns crimson, in a wave that runs out
// from the King, and many rise off the water at once.
//
// It answers to the candles' name and keeps the candles' contract (docs/engine.md, "Water"), so the game, the water,
// the cutscenes' stage and the effects ask it what they would ask the candles:
//   petals.count                              how many there are
//   petals.lit                                0..1: the share that is still white (1 until the bloom)
//   petals.snuff(center, radius, seconds)     the petals within `radius` of `center` turn crimson
//   petals.snuffAll(seconds)                  the bloom: every petal turns, spreading out from the King
//   petals.relight(fraction, seconds)         bring the white share back up to `fraction` (the fight begun again)
//   petals.blow(x, z, radius, power)          what a blow on the floor does to them (the bus's `boss-slam` calls it)
//   petals.snow = 0..1                        the ending: white petals fall over the whole court like snow
//   petals.update(dt), petals.dispose()
//   petals.burning, petals.litNear(), petals.prepare(camera)      as the candles' own, where they mean anything here
//
// One instanced mesh, one draw call, on layer 2 (a petal lying on the water has no reflection to draw). Everything
// that moves a petal is worked out in update(dt) from one seeded generator, so a picture run repeats exactly.
import * as THREE from 'three';
import { WATER_Y } from '../core/constants.js';
import { rng } from '../core/math.js';

export const ASSETS = {};

const COUNT = 3000;               // petals in all
const FALLING = 70;               // of them, how many are in the air at any moment in phase one (they fall from the briar and lie where they land)
const LIE = WATER_Y + 0.012;      // where a lying petal's middle is: just over the water's skin
const FLIES = 80;                // fireflies about the briar and over the water

/** A soft round dot for the fireflies: bright in the middle, nothing at the rim. */
function dotTexture() {
  const n = 32, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) * 2, v = Math.max(0, 1 - d), k = Math.round(255 * (v * v * v * 0.75 + (d < 0.22 ? 0.25 : 0)));
    data[(y * n + x) * 4] = data[(y * n + x) * 4 + 1] = data[(y * n + x) * 4 + 2] = k; data[(y * n + x) * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
const WHITE = [[0.84, 0.78, 0.66], [0.92, 0.86, 0.74], [0.74, 0.68, 0.58]];
const CRIMSON = [[0.40, 0.012, 0.028], [0.52, 0.02, 0.04], [0.30, 0.008, 0.02]];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

/** One petal: a shallow cupped blade, its root at the origin, lying in the xz plane and pointing along +z. Six triangles. */
export function petalGeometry() {
  const P = [0, 0, 0, -0.34, 0.03, 0.42, 0.34, 0.03, 0.42, -0.30, 0.07, 0.80, 0.30, 0.07, 0.80, 0, 0.11, 1.0, 0, -0.035, 0.52];
  const I = [0, 2, 6, 0, 6, 1, 1, 6, 3, 6, 2, 4, 3, 6, 4, 3, 4, 5];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

export class Candles {
  constructor(ctx) {
    this.ctx = ctx; this.count = COUNT; this.lit = 1; this.burning = 1; this.time = 0;
    this.snow = 0;                                               // 0..1: the ending: white petals fall over the whole court like snow (src/cine/briar.js sets it)
    this.tune = {}; this.drawn = { hero: 0, near: 0, mid: 0, far: 0, hidden: 0, triangles: COUNT * 6, mirrorTriangles: 0 };
    const r = this.rand = rng(9041), A = ctx.arena, b = A.bounds, W = A.water;
    const n = COUNT;
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.z = new Float32Array(n);
    this.vx = new Float32Array(n); this.vy = new Float32Array(n); this.vz = new Float32Array(n);
    this.yaw = new Float32Array(n); this.tilt = new Float32Array(n); this.roll = new Float32Array(n); this.spin = new Float32Array(n);
    this.size = new Float32Array(n); this.tone = new Uint8Array(n);
    this.white = new Uint8Array(n);            // 1: a white petal (it turns at the bloom)
    this.red = new Float32Array(n);            // 0 white .. 1 crimson, as it is drawn now
    this.turnAt = new Float32Array(n).fill(Infinity);      // the clock at which it starts to turn
    this.air = new Uint8Array(n);              // 1: in the air
    this.bloomT = -1;
    // where they lie: rafts (a middle and a spread), thicker toward the arcades and round the tomb, and a thin scatter everywhere
    const rafts = [], half = b.hx + 2.5;
    for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.6) * half; rafts.push([Math.cos(a) * d * 1.05, Math.sin(a) * d * 1.05, 0.9 + r() * 2.6]); }
    for (let i = 0; i < 10; i++) rafts.push([(r() - 0.5) * 12, -b.hz + 0.5 - r() * 3.5, 1.2 + r() * 2.2]);      // before the tomb
    for (let i = 0; i < n; i++) {
      let x, z;
      for (let tries = 0; tries < 8; tries++) {
        if (r() < 0.8) { const f = rafts[Math.floor(r() * rafts.length)], a = r() * 6.283, d = Math.sqrt(-2 * Math.log(1 - r() * 0.98)) * f[2] * 0.5; x = f[0] + Math.cos(a) * d; z = f[1] + Math.sin(a) * d; }
        else { x = (r() * 2 - 1) * (half + 4); z = (r() * 2 - 1) * (half + 4); }
        if (x > W.x0 + 1 && x < W.x1 - 1 && z > W.z0 + 1 && z < W.z1 - 1 && !this._inStone(x, z)) break;
      }
      this.x[i] = x; this.z[i] = z; this.y[i] = LIE;
      this.yaw[i] = r() * 6.283; this.size[i] = 0.10 + r() * 0.09; this.tone[i] = Math.floor(r() * 3);
      this.white[i] = r() < 0.6 ? 1 : 0; this.red[i] = this.white[i] ? 0 : 1;
    }
    for (let i = 0; i < FALLING; i++) this._drop(i, true);
    // drawing
    const mat = this.material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
    mat.name = 'petals';
    const mesh = this.mesh = new THREE.InstancedMesh(petalGeometry(), mat, n);
    mesh.name = 'petals'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.layers.set(2);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < n; i++) { this._paint(i); this._place(i); }
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    ctx.scene.add(mesh);
    // ---- fireflies: small warm lights that drift about the briar on the piers and low over the water, each breathing
    // in its own time. (Points with a soft dot, added to the picture: no light of the game's, no shadows.) In the bloom
    // they turn to embers.
    {
      const N = this.flyN = FLIES, piers = (ctx.arena.piers || []).filter((p) => Math.hypot(p.x, p.z) < 40), fr = rng(9043);
      this.flyHome = new Float32Array(N * 3); this.flyK = new Float32Array(N * 4);
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        let x, y, z;
        if (piers.length && fr() < 0.72) { const p = piers[Math.floor(fr() * piers.length)], a = fr() * 6.283, d = 1.1 + fr() * 2.4; x = p.x + Math.cos(a) * d; z = p.z + Math.sin(a) * d; y = 0.5 + Math.pow(fr(), 1.4) * 7.5; }
        else { x = (fr() * 2 - 1) * (b.hx + 1); z = (fr() * 2 - 1) * (b.hz + 1); y = 0.35 + fr() * 2.4; }
        this.flyHome[i * 3] = x; this.flyHome[i * 3 + 1] = y; this.flyHome[i * 3 + 2] = z;
        this.flyK[i * 4] = fr() * 6.283; this.flyK[i * 4 + 1] = 0.25 + fr() * 0.5; this.flyK[i * 4 + 2] = 0.5 + fr() * 1.3; this.flyK[i * 4 + 3] = 0.6 + fr() * 0.8;      // phase, how fast it breathes, how far it roams, how bright
      }
      const g = this.flyGeo = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
      const m = this.flyMat = new THREE.PointsMaterial({ size: 0.34, sizeAttenuation: true, map: dotTexture(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      m.name = 'fireflies';
      const pts = this.flies = new THREE.Points(g, m); pts.name = 'fireflies'; pts.frustumCulled = false; pts.renderOrder = 8;
      ctx.scene.add(pts);
      this._flies(0);
    }
    // the room answers a blow, as the candles do
    this.offs = [
      ['boss-slam', (e) => { if (e && e.pos) this.blow(e.pos.x, e.pos.z, e.radius || 3, e.power === undefined ? 1 : e.power); }],
      ['land', (e) => { if (e && e.pos) this.blow(e.pos.x, e.pos.z, e.who === 'boss' ? 3.4 : 1.2, e.who === 'boss' ? (e.hard ? 0.7 : 0.45) : 0.18); }],
      ['roll', (e) => { if (e && e.pos) this.blow(e.pos.x, e.pos.z, 1.3, 0.2); }],
    ].map(([name, fn]) => { ctx.bus.on(name, fn); return [name, fn]; });
  }

  /** The fireflies' places and lights now. */
  _flies(t) {
    const N = this.flyN, H = this.flyHome, K = this.flyK, P = this.flyGeo.attributes.position.array, C = this.flyGeo.attributes.color.array;
    const g = this.ctx.gfx && this.ctx.gfx.mood ? Math.min(1, Math.max(0, this.ctx.gfx.mood.gold)) : 0;
    const cr = 1.0, cg = 0.80 - 0.50 * g, cb = 0.30 - 0.18 * g;      // firefly gold; an ember red in the bloom
    for (let i = 0; i < N; i++) {
      const ph = K[i * 4], sp = K[i * 4 + 1], roam = K[i * 4 + 2], br = K[i * 4 + 3], k = i * 3;
      P[k] = H[k] + Math.sin(t * sp * 0.61 + ph) * roam + Math.sin(t * sp * 1.7 + ph * 3.1) * 0.25;
      P[k + 1] = Math.max(0.2, H[k + 1] + Math.sin(t * sp * 0.83 + ph * 1.7) * roam * 0.5 + Math.sin(t * sp * 2.3 + ph) * 0.12);
      P[k + 2] = H[k + 2] + Math.cos(t * sp * 0.53 + ph * 2.3) * roam + Math.cos(t * sp * 1.9 + ph) * 0.25;
      // a slow breath: dark for most of it, lit for a third
      const w = Math.sin(t * sp * 1.9 + ph * 5.0), lit = w > 0.3 ? (w - 0.3) / 0.7 : 0, a = lit * lit * (3 - 2 * lit) * br * 1.7;
      C[k] = cr * a; C[k + 1] = cg * a; C[k + 2] = cb * a;
    }
    this.flyGeo.attributes.position.needsUpdate = true; this.flyGeo.attributes.color.needsUpdate = true;
  }

  _inStone(x, z) { for (const c of this.ctx.arena.colliders) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < c.r * c.r) return true; } for (const p of this.ctx.arena.piers || []) { const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz < 2.6) return true; } return false; }

  /** Send petal i to the air above the court to fall (first: already somewhere on its way down). */
  _drop(i, first) {
    const r = this.rand, b = this.ctx.arena.bounds, side = Math.floor(r() * 4), s = (r() * 2 - 1) * (b.hx + 1), d = b.hx - 1.5 + r() * 4;
    this.x[i] = side < 2 ? s : (side === 2 ? d : -d); this.z[i] = side < 2 ? (side === 0 ? d : -d) : s;
    if (r() < 0.35) { this.x[i] = (r() * 2 - 1) * b.hx; this.z[i] = (r() * 2 - 1) * b.hz; }       // and some come down over the open court
    this.y[i] = first ? 0.4 + r() * 9 : 7 + r() * 5;
    this.vx[i] = (r() - 0.5) * 0.5; this.vz[i] = (r() - 0.5) * 0.5; this.vy[i] = -0.3 - r() * 0.4;
    this.tilt[i] = r() * 6.283; this.roll[i] = r() * 6.283; this.spin[i] = (r() - 0.5) * 5; this.air[i] = 1;
  }

  _paint(i) {
    const w = WHITE[this.tone[i]], c = CRIMSON[this.tone[i]], k = this.red[i];
    _c.setRGB(w[0] + (c[0] - w[0]) * k, w[1] + (c[1] - w[1]) * k, w[2] + (c[2] - w[2]) * k);
    this.mesh.setColorAt(i, _c);
  }
  _place(i) {
    const s = this.size[i];
    if (this.air[i]) _e.set(this.tilt[i], this.yaw[i], this.roll[i], 'YXZ'); else _e.set(0, this.yaw[i], 0, 'YXZ');
    _m.compose(_p.set(this.x[i], this.y[i], this.z[i]), _q.setFromEuler(_e), _s.set(s, s, s));
    this.mesh.setMatrixAt(i, _m);
  }

  /** The petals within `radius` of `center` turn crimson over `seconds`. */
  snuff(center, radius, seconds = 1) { for (let i = 0; i < COUNT; i++) if (this.white[i] && this.red[i] < 1 && Math.hypot(this.x[i] - center.x, this.z[i] - center.z) < radius) this.turnAt[i] = Math.min(this.turnAt[i], this.time + this.rand() * seconds); }
  /** The bloom: every petal turns, in a wave out from the King, and many rise off the water. */
  snuffAll(seconds = 0) {
    const k = this.ctx.boss && this.ctx.boss.pos ? this.ctx.boss.pos : { x: 0, z: 0 }, r = this.rand;
    let far = 1; for (let i = 0; i < COUNT; i++) far = Math.max(far, Math.hypot(this.x[i] - k.x, this.z[i] - k.z));
    for (let i = 0; i < COUNT; i++) {
      const d = Math.hypot(this.x[i] - k.x, this.z[i] - k.z) / far;
      if (!(seconds > 0)) { if (this.white[i]) { this.red[i] = 1; this.turnAt[i] = Infinity; } continue; }
      if (this.white[i]) this.turnAt[i] = this.time + d * seconds + r() * 0.3;
      if (!this.air[i] && r() < 0.34) { this.air[i] = 2; this.spin[i] = this.time + d * seconds; }      // 2: waiting for the wave to lift it (spin holds the moment)
    }
    this.lit = 0; this.burning = 0; this.bloomT = this.time;
  }
  /** The white share back up to `fraction` (the fight begun again): at once, or over `seconds`. */
  relight(fraction = 1, seconds = 0) {
    if (fraction < 1) return;                                           // the candles come back a few at a time in phase two: the roses do not turn white again
    for (let i = 0; i < COUNT; i++) if (this.white[i]) { this.red[i] = 0; this.turnAt[i] = Infinity; }
    this.lit = 1; this.burning = 1; this.bloomT = -1; this._all = true;
  }
  litNear() { return false; }
  prepare() {}

  /** A blow on the floor at (x, z): the petals round it are thrown outward, and near a strong one they leave the water. */
  blow(x, z, radius = 3, power = 1) {
    const r = this.rand, R = radius * (0.9 + 0.5 * power), R2 = R * R;
    for (let i = 0; i < COUNT; i++) {
      const dx = this.x[i] - x, dz = this.z[i] - z, d2 = dx * dx + dz * dz;
      if (d2 > R2 || this.air[i] === 1) continue;
      const d = Math.sqrt(d2) || 0.01, k = (1 - d / R) * power;
      this.vx[i] += (dx / d) * k * (2.2 + r() * 2.4); this.vz[i] += (dz / d) * k * (2.2 + r() * 2.4);
      if (k > 0.22 && r() < 0.25 + k) { this.air[i] = 1; this.y[i] = LIE + 0.02; this.vy[i] = k * (2.4 + r() * 3.6); this.spin[i] = (r() - 0.5) * 14; this.tilt[i] = r() * 6.283; this.roll[i] = r() * 6.283; }
    }
  }

  update(dt) {
    const t = this.time += dt, r = this.rand, ctx = this.ctx, P = ctx.player, B = ctx.boss, W = ctx.arena.water;
    const px = P ? P.pos.x : 1e9, pz = P ? P.pos.z : 1e9, bx = B ? B.pos.x : 1e9, bz = B ? B.pos.z : 1e9;
    const pr = 0.62, br = (B && B.radius ? B.radius : 1.5) + 0.5, drag = Math.exp(-2.6 * dt), phase2 = this.bloomT >= 0;
    let colour = this._all, airborne = 0; this._all = false;
    for (let i = 0; i < COUNT; i++) {
      // turning crimson
      if (t >= this.turnAt[i] && this.red[i] < 1) { this.red[i] = Math.min(1, this.red[i] + dt / 0.7); this._paint(i); colour = true; }
      const a = this.air[i];
      if (a === 2) { if (t >= this.spin[i]) { this.air[i] = 1; this.y[i] = LIE + 0.02; this.vy[i] = 1.2 + r() * 2.6; this.vx[i] += (r() - 0.5) * 1.6; this.vz[i] += (r() - 0.5) * 1.6; this.spin[i] = (r() - 0.5) * 12; this.tilt[i] = r() * 6.283; this.roll[i] = r() * 6.283; } }
      if (this.air[i] === 1) {
        // in the air: it falls slowly, turning, carried a little by its own sway
        airborne++;
        this.vy[i] += (-2.2 - this.vy[i] * 2.4) * dt;                    // a petal's own drag: it never falls fast
        const sway = Math.sin(t * 2.3 + i) * 0.5;
        this.x[i] += (this.vx[i] + sway * Math.cos(this.yaw[i])) * dt; this.z[i] += (this.vz[i] + sway * Math.sin(this.yaw[i])) * dt; this.y[i] += this.vy[i] * dt;
        this.vx[i] *= drag; this.vz[i] *= drag;
        this.tilt[i] += this.spin[i] * dt; this.roll[i] += this.spin[i] * 0.6 * dt; this.yaw[i] += this.spin[i] * 0.3 * dt;
        if (this.y[i] <= LIE && this.vy[i] < 0) { this.y[i] = LIE; this.air[i] = 0; this.vy[i] = 0; this.vx[i] *= 0.3; this.vz[i] *= 0.3; if (ctx.water && ctx.water.ripple && Math.hypot(this.x[i] - px, this.z[i] - pz) < 9) ctx.water.ripple(this.x[i], this.z[i], 0.05, 0.12); }
        this._place(i);
        continue;
      }
      // lying on the water: bodies part them
      let dx = this.x[i] - px, dz = this.z[i] - pz, d2 = dx * dx + dz * dz;
      if (d2 < pr * pr) { const d = Math.sqrt(d2) || 0.01, k = (pr - d) / pr; this.vx[i] += (dx / d) * k * 9 * dt * 6; this.vz[i] += (dz / d) * k * 9 * dt * 6; }
      dx = this.x[i] - bx; dz = this.z[i] - bz; d2 = dx * dx + dz * dz;
      if (d2 < br * br) { const d = Math.sqrt(d2) || 0.01, k = (br - d) / br; this.vx[i] += (dx / d) * k * 7 * dt * 6; this.vz[i] += (dz / d) * k * 7 * dt * 6; }
      const vx = this.vx[i], vz = this.vz[i];
      if (vx * vx + vz * vz > 1e-6) {
        this.x[i] += vx * dt; this.z[i] += vz * dt; this.yaw[i] += (vx - vz) * dt * 1.5;
        this.vx[i] = vx * drag; this.vz[i] = vz * drag;
        if (this.x[i] < W.x0 + 0.5) this.x[i] = W.x0 + 0.5; else if (this.x[i] > W.x1 - 0.5) this.x[i] = W.x1 - 0.5;
        if (this.z[i] < W.z0 + 0.5) this.z[i] = W.z0 + 0.5; else if (this.z[i] > W.z1 - 0.5) this.z[i] = W.z1 - 0.5;
        this._place(i);
      } else { this.vx[i] = 0; this.vz[i] = 0; }
    }
    // a few are always falling from the briar (more after the bloom)
    const want = this.snow > 0 ? FALLING * (1 + 9 * this.snow) : phase2 ? FALLING * 2.4 : FALLING;
    // (the ending's snow: many at once, every one of them white, and they begin high over the whole court)
    for (let k = this.snow > 0 ? 6 : 1; k > 0 && airborne < want; k--) { const i = Math.floor(r() * COUNT); if (!this.air[i]) { this._drop(i, false); if (this.snow > 0) { this.white[i] = 1; this.red[i] = 0; this.turnAt[i] = Infinity; this._paint(i); colour = true; this.x[i] = (r() * 2 - 1) * 15; this.z[i] = (r() * 2 - 1) * 15; this.y[i] = 5 + r() * 9; } this._place(i); airborne++; } }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (colour && this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this._flies(t);
  }

  dispose() {
    for (const [name, fn] of this.offs) this.ctx.bus.off(name, fn);
    this.ctx.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.material.dispose();
    this.ctx.scene.remove(this.flies); this.flyGeo.dispose(); if (this.flyMat.map) this.flyMat.map.dispose(); this.flyMat.dispose();
  }
}
