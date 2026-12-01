// What the Briar King fights with that is not his body (docs/modules/briar_king.md):
//   thorn runners     lines of briar that race along the water from where his blade struck it. Jump them.
//   the root ring     a ring is lit on the water where the pilgrim stands; a breath later the roots come up in it. Leave it.
//   the petal storm   a turning wall of petals closes on the court and stands: only what lies inside it is safe.
//   the thorn garden  bramble walls come up along lit lines and stand for a while.
// The ring of water his leap throws out and the burst along his blade are the Cantor's (BossFx, which this extends).
// Each is a rule (where it is, whom it strikes: decided here, step by step) and a picture.
//
// LIGHT ANNOUNCES WHAT CAN HURT, as in the first fight: everything here is drawn on the water as light before it
// comes (a line, a ring), for long enough to read and act on. Pale ember before the bloom, blood red after it.
//
// Pictures: one pool of thorns (an instanced mesh: a hooked spike, grown out of the water and sunk again), marks of
// light on the water (additive, unlit), the storm's petals (an instanced mesh) in a faint curtain of light. All
// built once; idle things are parked under the floor at no size. Nothing here uses Math.random(): hash(counter).
import * as THREE from 'three';
import { BossFx } from './boss_fx.js';
import { WATER_Y } from '../core/constants.js';
import { hash } from '../core/math.js';

const TAU = Math.PI * 2;
const THORNS = 760, PETALS = 1300;
const EMBER = new THREE.Color(1.0, 0.62, 0.30), BLOOD = new THREE.Color(1.0, 0.10, 0.07), WHITE = new THREE.Color(1, 1, 1);
const PARK = new THREE.Matrix4().makeScale(1e-5, 1e-5, 1e-5).setPosition(0, -50, 0);
const _p = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color(), _e = new THREE.Euler();
const _up = new THREE.Vector3(0, 1, 0), _x = new THREE.Vector3(1, 0, 0);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const glowMat = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });

/** A thorn: a hooked spike one unit tall standing on the origin, leaning toward +z as it rises, with three side thorns. */
function thornGeometry() {
  const RS = 5, HS = 7, pos = [], col = [], idx = [];
  const shade = (v) => { const k = v * v; return [0.030 + 0.075 * k, 0.032 + 0.022 * k, 0.020 + 0.008 * k]; };      // dark at the root, a dry red-brown at the point
  for (let j = 0; j <= HS; j++) {
    const v = j / HS, r = 0.085 * Math.pow(1 - v, 0.8) + 0.003, off = 0.24 * v * v, c = shade(v);
    for (let k = 0; k < RS; k++) { const a = (k / RS) * TAU; pos.push(Math.cos(a) * r, v, Math.sin(a) * r + off); col.push(c[0], c[1], c[2]); }
  }
  for (let j = 0; j < HS; j++) for (let k = 0; k < RS; k++) { const a = j * RS + k, b = j * RS + ((k + 1) % RS), c = a + RS, d = b + RS; idx.push(a, c, b, b, c, d); }
  // side thorns: small three-sided hooks standing out of the stem
  for (const [v, ang, len] of [[0.22, 0.6, 0.2], [0.42, 2.9, 0.17], [0.6, 4.6, 0.13]]) {
    const r = 0.085 * Math.pow(1 - v, 0.8), off = 0.24 * v * v, ox = Math.cos(ang), oz = Math.sin(ang), base = pos.length / 3, c0 = shade(v), c1 = [0.12, 0.055, 0.03];
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU, ux = -oz, uz = ox; pos.push(ox * r * 0.6 + ux * Math.cos(a) * 0.028, v + Math.sin(a) * 0.035, oz * r * 0.6 + off + uz * Math.cos(a) * 0.028); col.push(c0[0], c0[1], c0[2]); }
    pos.push(ox * (r + len), v + len * 0.45, oz * (r + len) + off); col.push(c1[0], c1[1], c1[2]);
    idx.push(base, base + 1, base + 3, base + 1, base + 2, base + 3, base + 2, base, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
  return g;
}

/** A line of light on the water: one unit long (+z from the origin), one unit wide, brightest down its middle, fading at both ends. */
function lineGeometry() {
  const N = 12, pos = [], col = [], idx = [];
  for (let j = 0; j <= N; j++) {
    const v = j / N, end = Math.min(1, v * 8) * Math.min(1, (1 - v) * 4);
    for (const [x, b] of [[-0.5, 0], [-0.1, 0.22], [0, 1], [0.1, 0.22], [0.5, 0]]) { pos.push(x, 0, v); col.push(b * end, b * end, b * end); }
  }
  for (let j = 0; j < N; j++) for (let k = 0; k < 4; k++) { const a = j * 5 + k, b = a + 1, c = a + 5, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
  return g;
}
/** A ring of light on the water of radius one: a bright rim, a faint floor inside it. */
function circleGeometry() {
  const N = 72, R = [[0, 0.10], [0.80, 0.07], [0.93, 1], [1.0, 0.35], [1.07, 0]], pos = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) { const a = (i / N) * TAU; for (const [r, b] of R) { pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); col.push(b, b, b); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < R.length - 1; k++) { const a = i * R.length + k, b = a + 1, c = a + R.length, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
  return g;
}
/** A petal: a small cupped leaf of four triangles, a hand long. */
function petalGeometry() {
  const g = new THREE.BufferGeometry(), w = 0.5, c = 0.16;
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, -w, c, -0.05, w, c, -0.05, -w * 0.8, c * 0.6, 0.3, w * 0.8, c * 0.6, 0.3, 0, 0.02, 0.5], 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
  return g;
}
/** The storm's curtain: an open cylinder of radius one, one unit tall, bright at the water, nothing at the top. */
function curtainGeometry() {
  const N = 64, ROWS = [[0, 0.9], [0.18, 0.5], [0.55, 0.16], [1, 0]], pos = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) { const a = (i / N) * TAU; for (const [y, b] of ROWS) { pos.push(Math.cos(a), y, Math.sin(a)); col.push(b, b, b); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < ROWS.length - 1; k++) { const a = i * ROWS.length + k, b = a + 1, c = a + ROWS.length, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
  return g;
}

export class KingFx extends BossFx {
  constructor(ctx, boss) {
    super(ctx, boss);
    this.seq = 1; this.bloom = 0; this.tone = new THREE.Color().copy(EMBER);
    // ---- thorns
    const mat = this.thornMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, emissive: new THREE.Color(1.0, 0.16, 0.08), emissiveIntensity: 0.012 });
    const tm = this.thornMesh = new THREE.InstancedMesh(thornGeometry(), mat, THORNS); tm.name = 'king-thorns'; tm.frustumCulled = false; tm.castShadow = true; tm.receiveShadow = false;
    for (let i = 0; i < THORNS; i++) { tm.setMatrixAt(i, PARK); tm.setColorAt(i, WHITE); }
    this.group.add(tm);
    this.th = []; for (let i = 0; i < THORNS; i++) this.th.push({ on: false, x: 0, z: 0, yaw: 0, lean: 0, h: 1, w: 1, born: 0, grow: 0.12, hold: 1, sink: 0.4 });
    this.thNext = 0; this.thLive = 0;
    // ---- marks of light on the water
    this.lineGeo = lineGeometry(); this.circleGeo = circleGeometry();
    this.marks = [];
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(i < 8 ? this.lineGeo : this.circleGeo, glowMat()); mesh.name = 'king-mark'; mesh.frustumCulled = false; mesh.scale.setScalar(1e-5); mesh.position.y = -50; mesh.renderOrder = 3;
      this.group.add(mesh); this.marks.push({ on: false, line: i < 8, mesh, t: 0, dur: 1, power: 1, stay: 0 });
    }
    // ---- what is loose
    this.aim = { on: false, n: 0, spread: 0, marks: [] };          // the runners' lines while he still turns with the pilgrim
    this.runners = []; for (let i = 0; i < 8; i++) this.runners.push({ on: false, x: 0, z: 0, dx: 0, dz: 1, head: 0, v: 14, max: 30, laid: 0, done: false, damage: 0, t: 0 });
    this.roots = []; for (let i = 0; i < 6; i++) this.roots.push({ on: false, x: 0, z: 0, r: 3, t: 0, delay: 1, damage: 0, mark: null, up: false });
    this.walls = []; for (let i = 0; i < 6; i++) this.walls.push({ on: false, x0: 0, z0: 0, x1: 0, z1: 0, t: 0, delay: 1, stand: 6, damage: 0, mark: null, up: false, tick: 0 });
    // ---- the storm
    const pm = this.petalMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.40, 0.022, 0.032), roughness: 0.6, metalness: 0, side: THREE.DoubleSide, emissive: new THREE.Color(1.0, 0.06, 0.05), emissiveIntensity: 0.1 });
    const sm = this.stormMesh = new THREE.InstancedMesh(petalGeometry(), pm, PETALS); sm.name = 'king-storm'; sm.frustumCulled = false; sm.castShadow = false; sm.visible = false;
    for (let i = 0; i < PETALS; i++) sm.setMatrixAt(i, PARK);
    this.curtain = new THREE.Mesh(curtainGeometry(), glowMat()); this.curtain.name = 'king-storm-curtain'; this.curtain.frustumCulled = false; this.curtain.visible = false; this.curtain.layers.set(2);
    this.group.add(sm, this.curtain);
    this.stormS = { on: false, x: 0, z: 0, R: 20, R0: 20, R1: 7, t: 0, closing: 5, hold: 7, open: 1.4, damage: 0, tick: 0, k: 0 };
  }

  // ------------------------------------------------------------------------------------------------ thorns
  /** One thorn comes up at (x, z): `h` tall, turned to `yaw` (it hooks that way), after `delay`, standing for `hold`. */
  thorn(x, z, yaw, h, delay = 0, hold = 1, lean = 0.25) {
    const i = this.thNext; this.thNext = (i + 1) % THORNS;
    const t = this.th[i], n = this.seq++;
    t.on = true; t.x = x; t.z = z; t.yaw = yaw; t.lean = lean; t.h = h; t.w = h * (0.75 + 0.5 * hash(n * 3 + 1)); t.born = this.time + delay; t.grow = 0.1 + 0.08 * hash(n * 3 + 2); t.hold = hold; t.sink = 0.45 + 0.3 * hash(n * 3 + 3);
    t.still = false; this.thornMesh.setMatrixAt(i, PARK); this.thornMesh.instanceMatrix.needsUpdate = true;      // (whatever stood in this place of the pool is gone)
    return t;
  }
  thornsUpdate() {
    const tm = this.thornMesh; let live = 0, wrote = false;
    for (let i = 0; i < THORNS; i++) {
      const t = this.th[i]; if (!t.on) continue;
      const age = this.time - t.born; live++;
      if (age < 0) continue;
      let k;
      if (age < t.grow) { const u = age / t.grow; k = 1 - (1 - u) * (1 - u) * (1 - 1.8 * u); }      // it springs up past its height and settles
      else if (age < t.grow + t.hold) k = 1;
      else { const u = (age - t.grow - t.hold) / t.sink; if (u >= 1) { t.on = false; tm.setMatrixAt(i, PARK); wrote = true; live--; continue; } k = 1 - u * u; }
      if (k === 1 && t.still) continue;
      t.still = k === 1;
      _e.set(t.lean, t.yaw, 0, 'YXZ'); _q.setFromEuler(_e);
      _p.set(t.x, WATER_Y - 0.06, t.z); _s.set(t.w * (0.6 + 0.4 * k), t.h * k, t.w * (0.6 + 0.4 * k));
      tm.setMatrixAt(i, _m.compose(_p, _q, _s)); wrote = true;
      // it comes up hot and cools
      const hot = Math.max(0, 1 - age / 0.35); _c.setRGB(1 + 2.2 * hot, 1 + 0.9 * hot, 1 + 0.5 * hot); tm.setColorAt(i, _c);
    }
    this.thLive = live;
    if (wrote) { tm.instanceMatrix.needsUpdate = true; if (tm.instanceColor) tm.instanceColor.needsUpdate = true; }
  }
  /** A clump of thorns bursting out of the water round a point (where he lands, where he is struck down). */
  thornBurst(x, z, r = 3, n = 14, h = 2.2, hold = 1.2) {
    for (let i = 0; i < n; i++) {
      const k = this.seq++, a = (i / n) * TAU + hash(k) * 0.5, rr = r * (0.55 + 0.45 * hash(k + 7));
      this.thorn(x + Math.sin(a) * rr, z + Math.cos(a) * rr, a, h * (0.6 + 0.6 * hash(k + 13)), 0.02 + 0.1 * hash(k + 5), hold * (0.8 + 0.4 * hash(k + 9)), 0.35);      // hooked outward
    }
    const ctx = this.ctx; if (ctx.water) ctx.water.ripple(x, z, 2.5, 1.2); if (ctx.candles && ctx.candles.blow) ctx.candles.blow(x, z, r + 2, 1);
  }

  // ------------------------------------------------------------------------------------------------ marks
  mark(line) { for (const m of this.marks) if (!m.on && m.line === line) { m.on = true; m.t = 0; m.stay = 0; m.power = 1; return m; } return null; }
  markOff(m) { if (!m) return; m.on = false; m.mesh.scale.setScalar(1e-5); m.mesh.position.y = -50; }
  /** Lay a line mark from (x, z) along (dx, dz), `len` long and `w` wide. */
  markLine(m, x, z, dx, dz, len, w) { if (!m) return; m.mesh.position.set(x, WATER_Y + 0.03, z); m.mesh.rotation.set(0, Math.atan2(dx, dz), 0); m.mesh.scale.set(w, 1, len); }
  marksUpdate(dt) {
    for (const m of this.marks) {
      if (!m.on) continue;
      m.t += dt;
      const u = Math.min(1, m.t / Math.max(0.05, m.dur));
      // it comes up quickly, beats faster as its time runs out, and flares at the end
      const beat = 0.72 + 0.28 * Math.sin(m.t * (7 + 22 * u * u));
      const k = Math.min(1, m.t / 0.12) * (0.55 + 1.6 * u * u) * beat * m.power;
      m.mesh.material.color.copy(this.tone).multiplyScalar((m.line ? 0.8 : 1.5) * k);
    }
  }

  // ------------------------------------------------------------------------------------------------ thorn runners
  /** The runners' lines are lit and turn with him until they are loosed: n lines fanned `spread` radians apart. */
  runnerWarn(n = 3, spread = 0.3) {
    this.runnerDrop();
    const A = this.aim; A.on = true; A.n = n; A.spread = spread; A.marks.length = 0;
    for (let i = 0; i < n; i++) { const m = this.mark(true); if (m) { m.dur = 1.5; A.marks.push(m); } }
    this.aimUpdate();
  }
  runnerDrop() { const A = this.aim; if (!A.on) return; A.on = false; for (const m of A.marks) this.markOff(m); A.marks.length = 0; }
  /** Where the runners start and which way each goes, as he stands now: out[i] = { x, z, dx, dz }. */
  runnerLines(out = []) {
    const b = this.boss, A = this.aim, yaw = b.yaw + (b.aim || 0), fx = Math.sin(yaw), fz = Math.cos(yaw), x = b.pos.x + fx * 4.6, z = b.pos.z + fz * 4.6;
    out.length = 0;
    for (let i = 0; i < A.n; i++) { const a = yaw + (i - (A.n - 1) / 2) * A.spread; out.push({ x, z, dx: Math.sin(a), dz: Math.cos(a) }); }
    return out;
  }
  aimUpdate() {
    const A = this.aim; if (!A.on) return;
    const L = this.runnerLines(this._lines || (this._lines = []));
    for (let i = 0; i < A.marks.length && i < L.length; i++) this.markLine(A.marks[i], L[i].x, L[i].z, L[i].dx, L[i].dz, this.reachOf(L[i]), 1.1);
  }
  /** How far a line runs before it leaves the court. */
  reachOf(l) { const B = this.ctx.arena && this.ctx.arena.bounds; if (!B) return 30; let t = 60; if (Math.abs(l.dx) > 1e-4) t = Math.min(t, ((l.dx > 0 ? B.hx : -B.hx) - l.x) / l.dx); if (Math.abs(l.dz) > 1e-4) t = Math.min(t, ((l.dz > 0 ? B.hz : -B.hz) - l.z) / l.dz); return Math.max(3, Math.min(44, t + 2)); }
  /** The blade has struck the water: the lines are fixed where they lie and the thorns run out along them. */
  runnerLoose(o = {}) {
    const A = this.aim; if (!A.on) return 0;
    const L = this.runnerLines([]), ctx = this.ctx, p = ctx.player; let n = 0, soon = 9;
    for (let i = 0; i < L.length; i++) {
      let r = null; for (const k of this.runners) if (!k.on) { r = k; break; }
      if (!r) break;
      const l = L[i]; r.on = true; r.x = l.x; r.z = l.z; r.dx = l.dx; r.dz = l.dz; r.head = 0; r.laid = 0; r.v = o.speed || 14; r.max = this.reachOf(l); r.damage = o.damage || 24; r.t = 0;
      r.done = this.time - this.spared < 0.4; r.mark = A.marks[i] || null; if (r.mark) { r.mark.dur = r.max / r.v; r.mark.t = 0; r.mark.power = 0.6; }
      n++;
      if (p && p.alive) { const ax = p.pos.x - l.x, az = p.pos.z - l.z, along = ax * l.dx + az * l.dz, side = Math.abs(ax * l.dz - az * l.dx); if (along > 0 && side < 1.6) soon = Math.min(soon, along / r.v); }
    }
    A.on = false; A.marks.length = 0;
    if (soon < 9 && ctx.combat.warn) ctx.combat.warn({ target: p, eta: soon, kind: 'runner' });
    return n;
  }
  runnersUpdate(dt) {
    const ctx = this.ctx, p = ctx.player;
    for (const r of this.runners) {
      if (!r.on) continue;
      r.t += dt; const was = r.head; r.head = Math.min(r.max, r.head + r.v * dt);
      // thorns come up behind the head, a pace apart, hooked the way it runs
      while (r.laid < r.head) {
        const k = this.seq++, side = (hash(k) - 0.5) * 0.7, x = r.x + r.dx * r.laid + r.dz * side, z = r.z + r.dz * r.laid - r.dx * side;
        this.thorn(x, z, Math.atan2(r.dx, r.dz) + (hash(k + 3) - 0.5) * 0.9, 1.0 + 1.1 * hash(k + 5), 0, 0.75 + 0.5 * hash(k + 9), 0.3);
        if ((k & 3) === 0) { if (ctx.water) ctx.water.ripple(x, z, 0.9, 0.7); if (ctx.candles && ctx.candles.blow) ctx.candles.blow(x, z, 1.6, 0.7); }
        r.laid += 0.5 + 0.25 * hash(k + 11);
      }
      if (ctx.water && r.head > was) ctx.water.wake(r.x + r.dx * was, r.z + r.dz * was, r.x + r.dx * r.head, r.z + r.dz * r.head, 1.2);
      if (!r.done && p && p.alive) {
        const ax = p.pos.x - r.x, az = p.pos.z - r.z, along = ax * r.dx + az * r.dz, side = Math.abs(ax * r.dz - az * r.dx);
        if (side < 0.8 && along > was - 1.0 && along < r.head + 0.25) {
          _d.set(r.dx, 0, r.dz); _p.set(p.pos.x, 0.5, p.pos.z);
          const hit = ctx.combat.strike({ attacker: this.boss, target: p, point: _p.clone(), dir: _d.clone(), damage: r.damage, poise: 25, heavy: false, unblockable: true, kind: 'runner' });
          if (hit) for (const k of this.runners) k.done = true;      // one volley strikes him once
        }
      }
      if (r.head >= r.max) { r.on = false; if (r.mark) this.markOff(r.mark); r.mark = null; }
    }
  }

  // ------------------------------------------------------------------------------------------------ the root ring
  /** A ring is lit on the water at (x, z); after `delay` the roots come up in it. o: { r, delay, damage } */
  rootRing(x, z, o = {}) {
    let g = null; for (const r of this.roots) if (!r.on) { g = r; break; }
    if (!g) return null;
    g.on = true; g.x = x; g.z = z; g.r = o.r || 3.2; g.t = 0; g.delay = o.delay || 1; g.damage = o.damage || 28; g.up = false;
    g.mark = this.mark(false); if (g.mark) { g.mark.dur = g.delay; g.mark.mesh.position.set(x, WATER_Y + 0.03, z); g.mark.mesh.rotation.set(0, 0, 0); g.mark.mesh.scale.set(g.r, 1, g.r); }
    const ctx = this.ctx, p = ctx.player;
    if (p && p.alive && ctx.combat.warn && Math.hypot(p.pos.x - x, p.pos.z - z) < g.r + 1.5) ctx.combat.warn({ target: p, eta: g.delay, kind: 'root' });
    return g;
  }
  rootsUpdate(dt) {
    const ctx = this.ctx, p = ctx.player;
    for (const g of this.roots) {
      if (!g.on) continue;
      g.t += dt;
      if (!g.up && g.t >= g.delay) {
        g.up = true;
        // the roots: great hooks standing round the ring and closing over it like fingers, and a thicket inside
        const N = 15;
        for (let i = 0; i < N; i++) { const k = this.seq++, a = (i / N) * TAU + hash(k) * 0.2; this.thorn(g.x + Math.sin(a) * g.r * 0.96, g.z + Math.cos(a) * g.r * 0.96, a + Math.PI, 3.1 + 1.5 * hash(k + 3), 0.05 * hash(k + 5), 0.95, 0.5); }
        for (let i = 0; i < 12; i++) { const k = this.seq++, a = hash(k) * TAU, rr = g.r * 0.8 * Math.sqrt(hash(k + 1)); this.thorn(g.x + Math.sin(a) * rr, g.z + Math.cos(a) * rr, hash(k + 2) * TAU, 1.2 + 1.6 * hash(k + 3), 0.04 * hash(k + 5), 0.8, 0.2); }
        if (ctx.water) ctx.water.ripple(g.x, g.z, 3.5, 1.4);
        if (ctx.candles && ctx.candles.blow) ctx.candles.blow(g.x, g.z, g.r + 3, 1.6);
        if (ctx.vfx && ctx.vfx.spray) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; _p.set(g.x + Math.sin(a) * g.r * 0.9, WATER_Y, g.z + Math.cos(a) * g.r * 0.9); _d.set(-Math.sin(a) * 0.3, 1, -Math.cos(a) * 0.3).normalize(); ctx.vfx.spray(_p, _d, 10, 0.9); }
        _p.set(g.x, WATER_Y, g.z); ctx.bus.emit('boss-slam', { pos: _p.clone(), radius: g.r + 1, power: 0.9, roots: true });
        if (g.mark) g.mark.stay = 0.25;
        if (p && p.alive && this.time - this.spared >= 0.4 && Math.hypot(p.pos.x - g.x, p.pos.z - g.z) < g.r + 0.15) {
          _d.set(p.pos.x - g.x, 0, p.pos.z - g.z); if (_d.lengthSq() < 1e-4) _d.set(0, 0, 1); _d.normalize(); _p.set(p.pos.x, 0.6, p.pos.z);
          ctx.combat.strike({ attacker: this.boss, target: p, point: _p.clone(), dir: _d.clone(), damage: g.damage, poise: 45, heavy: true, unblockable: true, kind: 'root' });
        }
      }
      if (g.up && g.t >= g.delay + 0.25) { if (g.mark) this.markOff(g.mark); g.mark = null; }
      if (g.t >= g.delay + 1.6) g.on = false;
    }
  }

  // ------------------------------------------------------------------------------------------------ the thorn garden
  /** A bramble wall: lit as a line from (x0, z0) to (x1, z1), it comes up after `delay` and stands for `stand` seconds. */
  wall(x0, z0, x1, z1, o = {}) {
    let w = null; for (const k of this.walls) if (!k.on) { w = k; break; }
    if (!w) return null;
    w.on = true; w.x0 = x0; w.z0 = z0; w.x1 = x1; w.z1 = z1; w.t = 0; w.delay = o.delay || 1.1; w.stand = o.stand || 6; w.damage = o.damage || 16; w.up = false; w.tick = 0;
    const len = Math.hypot(x1 - x0, z1 - z0) || 1;
    w.mark = this.mark(true); if (w.mark) { w.mark.dur = w.delay; this.markLine(w.mark, x0, z0, (x1 - x0) / len, (z1 - z0) / len, len, 1.4); }
    return w;
  }
  wallsUpdate(dt) {
    const ctx = this.ctx, p = ctx.player;
    for (const w of this.walls) {
      if (!w.on) continue;
      w.t += dt;
      const len = Math.hypot(w.x1 - w.x0, w.z1 - w.z0) || 1, dx = (w.x1 - w.x0) / len, dz = (w.z1 - w.z0) / len;
      if (!w.up && w.t >= w.delay) {
        w.up = true; if (w.mark) this.markOff(w.mark); w.mark = null;
        for (let s = 0; s < len; s += 0.42) {                          // two ragged rows, coming up along the line like a fuse
          const k = this.seq++, side = (hash(k) - 0.5) * 0.9, x = w.x0 + dx * s + dz * side, z = w.z0 + dz * s - dx * side;
          this.thorn(x, z, hash(k + 1) * TAU, 1.5 + 1.5 * hash(k + 2), (s / len) * 0.45, w.stand - (s / len) * 0.45 + 0.4 * hash(k + 4), 0.18);
          if ((k & 7) === 0 && ctx.water) ctx.water.ripple(x, z, 1.2, 0.8);
        }
        if (ctx.candles && ctx.candles.blow) for (let s = 0; s < len; s += 4) ctx.candles.blow(w.x0 + dx * s, w.z0 + dz * s, 3, 1.1);
        _p.set((w.x0 + w.x1) / 2, WATER_Y, (w.z0 + w.z1) / 2); ctx.bus.emit('boss-slam', { pos: _p.clone(), radius: 4, power: 0.7, roots: true });
      }
      if (w.up && p && p.alive) {
        w.tick -= dt;
        const ax = p.pos.x - w.x0, az = p.pos.z - w.z0, along = ax * dx + az * dz, sd = ax * dz - az * dx;
        const risen = Math.min(len, (w.t - w.delay) / 0.45 * len);
        if (w.tick <= 0 && Math.abs(sd) < 0.85 && along > -0.4 && along < risen + 0.4) {
          _d.set(dz * (sd >= 0 ? 1 : -1), 0, -dx * (sd >= 0 ? 1 : -1)); _p.set(p.pos.x, 0.6, p.pos.z);
          if (ctx.combat.strike({ attacker: this.boss, target: p, point: _p.clone(), dir: _d.clone(), damage: w.damage, poise: 25, heavy: false, unblockable: true, kind: 'garden' })) w.tick = 0.8;
        }
      }
      if (w.t >= w.delay + w.stand + 0.8) w.on = false;
    }
  }

  // ------------------------------------------------------------------------------------------------ the petal storm
  /** A wall of petals closes on (x, z) from the court's edge to `r1` metres, stands, and breaks. o: { r0, r1, closing, hold, damage } */
  storm(x, z, o = {}) {
    const S = this.stormS;
    S.on = true; S.x = x; S.z = z; S.R0 = o.r0 || 21; S.R1 = o.r1 || 7.5; S.R = S.R0; S.t = 0; S.closing = o.closing || 5; S.hold = o.hold || 7; S.open = 1.4; S.damage = o.damage || 12; S.tick = 0.9; S.k = 0;
    this.stormMesh.visible = true; this.curtain.visible = true;
    const ctx = this.ctx; if (ctx.candles && ctx.candles.blow) ctx.candles.blow(x, z, 30, 2);
    return S;
  }
  /** Is (x, z) outside the storm's wall (in it)? */
  inStorm(x, z) { const S = this.stormS; return S.on && S.k > 0.5 && Math.hypot(x - S.x, z - S.z) > S.R - 0.5; }
  stormUpdate(dt) {
    const S = this.stormS; if (!S.on) return;
    const ctx = this.ctx, p = ctx.player;
    S.t += dt;
    const end = S.closing + S.hold;
    if (S.t < S.closing) { const u = smooth(S.t / S.closing); S.R = S.R0 + (S.R1 - S.R0) * u; S.k = Math.min(1, S.t / 1.2); }
    else if (S.t < end) { S.R = S.R1 + 0.25 * Math.sin((S.t - S.closing) * 0.9); S.k = 1; }
    else { const u = (S.t - end) / S.open; if (u >= 1) { this.stormOff(); return; } S.R = S.R1 + 14 * u * u; S.k = 1 - u; }
    // the rule: whoever is in the wall or beyond it is torn at, and thrown toward the middle
    if (p && p.alive && S.k > 0.5 && S.t < end) {
      S.tick -= dt;
      const d = Math.hypot(p.pos.x - S.x, p.pos.z - S.z);
      if (d > S.R - 0.5 && S.tick <= 0) {
        _d.set(S.x - p.pos.x, 0, S.z - p.pos.z); if (_d.lengthSq() < 1e-4) _d.set(0, 0, 1); _d.normalize(); _p.set(p.pos.x, 1.0, p.pos.z);
        ctx.combat.strike({ attacker: this.boss, target: p, point: _p.clone(), dir: _d.clone(), damage: S.damage, poise: 15, heavy: false, unblockable: true, kind: 'storm' });
        S.tick = 0.7;
      }
    }
    // the picture
    const sm = this.stormMesh, H = 7.5, T = this.time;
    for (let i = 0; i < PETALS; i++) {
      const a0 = hash(i * 5 + 1) * TAU, y0 = hash(i * 5 + 2), off = (hash(i * 5 + 3) - 0.5), w = 0.75 + 0.9 * hash(i * 5 + 4), sz = 0.16 + 0.2 * hash(i * 5 + 5);
      const r = Math.max(0.5, S.R + off * off * off * 9 + 0.4 * Math.sin(T * 1.3 + i)), a = a0 + T * w * (7.5 / Math.max(4, r)) * 0.55;
      const y = ((y0 + T * (0.05 + 0.1 * w)) % 1) * H * (0.25 + 0.75 * S.k) + 0.05;
      _p.set(S.x + Math.sin(a) * r, y, S.z + Math.cos(a) * r);
      _e.set(T * (1.7 + w) + i, a + T * 0.6 * w, T * (1.1 + 0.7 * w) + i * 0.37); _q.setFromEuler(_e);
      const s = sz * (0.3 + 0.7 * S.k) * (1 - 0.5 * (y / H) * (y / H)); _s.set(s, s, s);
      sm.setMatrixAt(i, _m.compose(_p, _q, _s));
    }
    sm.instanceMatrix.needsUpdate = true;
    const cu = this.curtain; cu.position.set(S.x, WATER_Y + 0.02, S.z); cu.scale.set(S.R, 5.5, S.R);
    cu.material.color.copy(BLOOD).multiplyScalar(0.14 * S.k * (0.85 + 0.15 * Math.sin(T * 5)));      // (faint: at 0.5 the lens, which stands inside the wall, saw the whole court through a red veil)
    if (ctx.candles && ctx.candles.blow && ((S.t * 4) | 0) !== (((S.t - dt) * 4) | 0)) { const a = hash(this.seq++) * TAU; ctx.candles.blow(S.x + Math.sin(a) * S.R, S.z + Math.cos(a) * S.R, 4, 0.9); }      // the petals on the water are drawn up into it
  }
  stormOff() { const S = this.stormS; S.on = false; S.k = 0; this.stormMesh.visible = false; this.curtain.visible = false; }

  // ------------------------------------------------------------------------------------------------ all of it
  update(dt) {
    super.update(dt);
    const b = this.boss; this.bloom += ((b && b.phase === 2 && b.alive !== false ? 1 : 0) - this.bloom) * Math.min(1, dt * 1.5);
    this.tone.copy(EMBER).lerp(BLOOD, this.bloom);
    this.aimUpdate(); this.runnersUpdate(dt); this.rootsUpdate(dt); this.wallsUpdate(dt); this.stormUpdate(dt);
    this.marksUpdate(dt); this.thornsUpdate();
  }
  spare(maxAge = 0.6) { super.spare(maxAge); for (const r of this.runners) if (r.on && r.t < maxAge) r.done = true; }
  get busy() { if (super.busy) return true; for (const r of this.runners) if (r.on) return true; for (const g of this.roots) if (g.on && !g.up) return true; return false; }
  /** Is anything standing that the court must wait for (the ending, a cutscene)? */
  get standing() { return this.thLive > 0 || this.stormS.on; }
  clear() {
    super.clear();
    if (!this.th) return;                                          // (BossFx's own constructor has not finished)
    if (this.soft) { this.wither(); return; }                      // (he is dying: what stands sinks, it is not snatched away)
    this.runnerDrop();
    for (const r of this.runners) r.on = false; for (const g of this.roots) g.on = false; for (const w of this.walls) w.on = false;
    for (const m of this.marks) this.markOff(m);
    for (let i = 0; i < THORNS; i++) { this.th[i].on = false; this.thornMesh.setMatrixAt(i, PARK); }
    this.thornMesh.instanceMatrix.needsUpdate = true; this.thLive = 0;
    this.stormOff();
  }
  /** Let everything that stands sink and the storm break, without striking anyone again (he is dying; a cutscene begins). */
  wither() {
    this.runnerDrop();
    for (const r of this.runners) { if (r.on && r.mark) this.markOff(r.mark); r.on = false; } for (const g of this.roots) { if (g.on && g.mark) this.markOff(g.mark); g.on = false; } for (const w of this.walls) { if (w.on && w.mark) this.markOff(w.mark); w.on = false; }
    for (let i = 0; i < THORNS; i++) { const t = this.th[i]; if (t.on) { const age = this.time - t.born; if (age < 0) t.on = false; else if (age < t.grow + t.hold) { t.born = this.time - t.grow - t.hold + hash(i) * 0.5; t.still = false; } } }
    const S = this.stormS; if (S.on && S.t < S.closing + S.hold) { S.R1 = S.R; S.t = S.closing + S.hold; }
  }
  dispose() {
    super.dispose();
    this.thornMesh.geometry.dispose(); this.thornMat.dispose(); this.thornMesh.dispose();
    this.stormMesh.geometry.dispose(); this.petalMat.dispose(); this.stormMesh.dispose();
    this.curtain.geometry.dispose(); this.curtain.material.dispose();
    for (const m of this.marks) m.mesh.material.dispose();
    this.lineGeo.dispose(); this.circleGeo.dispose();
  }
}
