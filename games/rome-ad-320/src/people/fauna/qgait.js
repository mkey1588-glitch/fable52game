// Quadruped locomotion: footfalls planted on the real ground in the true order of each gait, the body carried
// over them. One QuadGait drives one animal (one row of the figure system); see qpose.js for the pose it writes.
//   walk    four-beat, lateral sequence: left hind, left fore, right hind, right fore
//   trot    two-beat, diagonal pairs, a moment of suspension
//   canter  three-beat: hind, the diagonal pair, the leading fore, suspension
//   gallop  four-beat (transverse), a long suspension with the legs gathered
// Order of the feet everywhere: left fore, right fore, left hind, right hind.
import { wrapAngle, clamp } from '../../core/util.js';
import { KINDS } from './kinds.js';
import { writeQuad } from './qpose.js';

// td: when each foot comes down (fraction of the stride); duty: share of the stride it stays down; lift: how high it is carried (m at 1.4 m withers); flex: how far the knee folds
export const GAITS = [
  { name: 'walk', td: [0.25, 0.75, 0, 0.5], duty: 0.64, lift: 0.065, flex: 0.9 },
  { name: 'trot', td: [0, 0.5, 0.5, 0], duty: 0.43, lift: 0.12, flex: 1.25 },
  { name: 'canter', td: [0.33, 0.63, 0, 0.33], duty: 0.37, lift: 0.15, flex: 1.4 },
  { name: 'gallop', td: [0.42, 0.53, 0, 0.11], duty: 0.26, lift: 0.2, flex: 1.55 },
];
const KEY = ['walk', 'trot', 'canter', 'gallop'], frac = (x) => x - Math.floor(x), ease = (t) => t * t * (3 - 2 * t);

export class QuadGait {
  // ground(x, z, yRef) -> walkable height near yRef; kind: a name in KINDS (default: the horse)
  constructor(x, z, yaw, s, ground, kind = 'horse') {
    const K = KINDS[kind] || KINDS.horse, sp = K.spec; this.spec = sp; this.def = K.def; this.kind = K.def.name; this.hk = sp.h / 1.4;
    this.x = x; this.z = z; this.yaw = yaw; this.s = s; this.ground = ground; this.v = 0; this.t = Math.random() * 20; this.phase = Math.random(); this.seed = Math.random();
    this.y = ground(x, z, 1e9); this.mode = 'walk'; this.mi = 0; this.W = [1, 0, 0, 0]; this.td = GAITS[0].td.slice(); this.duty = 0.64; this.freq = 1; this.lead = 1;
    this.vx = 0; this.vz = 0; this.va = 0; this.ax = x; this.az = z; this.yawRate = 0; this.turn = 1.6; this.strain = 0; this.headK = 0; this.idle = 1; this.shuf = 0;
    this.feet = sp.legs.map((L, i) => { const f = { x: 0, y: 0, z: 0, air: false, still: false, k: 1, u: 0, dur: 0.3, lift: 0, r0x: 0, r0z: 0, fy: 0, ty: 0, q: 0.5, down: -9, pitch: 0, flex: 0, yaw, land: false }; this.home(i, x, z, yaw, f); f.y = ground(f.x, f.z, this.y + 1); return f; });
    this.mat = new Float64Array(12);                         // body frame for things carried: columns (left, up, forward), then the position of the middle of the back
    this.pose = { x, y: 0, z, yaw, s, pitch: 0, roll: 0, bend: 0, arch: 0, rollF: 0, neck: [0, 0, 0], head: [0, 0, 0], jaw: 0, earL: [0, 0], earR: [0, 0], tail: [0, 0, 0, 0], feet: this.feet };
    this.hipY = NaN; this.shY = NaN;
    // what the animal does besides walking (set by behave.js or by a script): see qpose.js
    this.act = { graze: 0, look: 0, lookP: 0, shake: 0, chew: 0, cock: -1, cockK: 0, earL: [0, 0], earR: [0, 0], swish: 0, tailUp: 0, sit: 0, lie: 0, scratch: 0, sniff: 0, startle: 0, drink: 0, shift: 0 };
  }
  // where foot i belongs when the body is at (x, z) heading yaw: under its shoulder or hip (lying: forelegs out in front, hind feet tucked beside the belly)
  home(i, x, z, yaw, o) { const L = this.spec.legs[i], s = this.s, sn = Math.sin(yaw), cs = Math.cos(yaw), A = this.act, lx = L.foot[0] * s * (A ? 1 + A.sit * 0.3 + A.lie * (i > 1 ? 0.9 : 0.15) : 1), lz = (L.foot[2] + (A ? A.lie * (i > 1 ? 0.3 : 0.42) * this.spec.h + A.sit * (i > 1 ? 0.12 * this.spec.h : 0) : 0)) * s; o.x = x + cs * lx + sn * lz; o.z = z - sn * lx + cs * lz; return o; }
  plant() { this.feet.forEach((f, i) => { this.home(i, this.x, this.z, this.yaw, f); f.y = this.ground(f.x, f.z, this.y + 1); f.air = false; f.pitch = 0; f.flex = 0; f.q = 0.5; }); this.vx = this.vz = this.va = 0; this.ax = this.x; this.az = this.z; this.hipY = this.shY = NaN; }
  teleport(x, z, yaw) { this.x = x; this.z = z; this.yaw = yaw; this.y = this.ground(x, z, 1e9); this.v = 0; this.plant(); }
  // Advance: speed (m/s), heading to turn to, turning rate allowed (rad/s). Others may move x and z between steps.
  step(dt, speed, yaw, maxTurn = this.turn) {
    const s = this.s, G = this.def.gait, A = this.act; this.t += dt; this.dt = dt;
    let mx = (this.x - this.ax) / dt, mz = (this.z - this.az) / dt;                    // what really happened since the last step
    if (mx * mx + mz * mz > 1600) { this.y = this.ground(this.x, this.z, 1e9); this.plant(); mx = mz = 0; }   // moved bodily (a scene reset): stand where we are put
    this.ax = this.x; this.az = this.z; const kf = Math.min(1, dt * 12); this.vx += (mx - this.vx) * kf; this.vz += (mz - this.vz) * kf;
    const dy = clamp(wrapAngle(yaw - this.yaw), -maxTurn * dt, maxTurn * dt); this.yaw += dy; this.yawRate += (dy / dt - this.yawRate) * Math.min(1, dt * 8);
    if (A.sit > 0.3 || A.lie > 0.3) speed = 0;
    this.v += clamp(speed - this.v, -5 * dt, (this.mi > 1 ? 5 : 2.2) * dt);
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); this.x += fx * this.v * dt; this.z += fz * this.v * dt;
    this.va = Math.sqrt(this.vx * this.vx + this.vz * this.vz); const moving = this.v > 0.05 || this.va > 0.12, va = Math.max(this.va, this.v * 0.5);
    this.y = this.ground(this.x, this.z, this.y + 1);
    // gait by speed, with a little hysteresis; the footfall pattern slides from one gait to the next
    let mi = this.mi; const up = [G.vTrot, G.vCanter, G.vGallop];
    while (mi < 3 && va > up[mi]) mi++; while (mi > 0 && va < up[mi - 1] * 0.85) mi--;
    if (mi !== this.mi) { if (mi > 1 && this.mi <= 1) this.lead = this.yawRate > 0.05 ? -1 : 1; this.mi = mi; this.mode = KEY[mi]; }
    const W = this.W, kw = Math.min(1, dt * 4); let duty = 0, freq = 0, lift = 0, flex = 0;
    for (let k = 0; k < 4; k++) { W[k] += ((k === mi ? 1 : 0) - W[k]) * kw; const g = GAITS[k], f = G[g.name] || G.walk; duty += W[k] * g.duty; freq += W[k] * (f[0] + f[1] * va); lift += W[k] * g.lift; flex += W[k] * g.flex; }
    duty = clamp(duty + (G.duty || 0) - (mi === 0 ? 0.04 * Math.min(1, va / G.vTrot) : 0), 0.2, 0.8); freq /= Math.sqrt(s); duty = Math.max(0.16, Math.min(duty, 0.78 * this.spec.h * s * freq / Math.max(va, 0.1))); this.duty = duty; this.freq = freq; this.liftH = lift * this.hk * s; this.flexK = flex;   // (a leg can cover only so much ground: at speed the hooves are down for a shorter share of the stride)
    const T = GAITS[mi].td, kt = dt * 2.2;
    for (let i = 0; i < 4; i++) { const tg = T[this.lead > 0 || mi < 2 ? i : i ^ 1]; let d = tg - this.td[i]; d -= Math.round(d); this.td[i] = frac(this.td[i] + clamp(d, -kt, kt)); }
    if (moving) { if (this.idle > 0.6) this.phase = frac(this.td[0] + duty - 0.02); this.idle = Math.max(0, this.idle - dt * 3); this.phase = frac(this.phase + dt * freq); }   // from a stand, a foreleg leads off
    else this.idle = Math.min(1, this.idle + dt * 2);
    const Ts = duty / freq, P = this._p || (this._p = { x: 0, z: 0 }); let flying = 0; for (let i = 0; i < 4; i++) if (this.feet[i].air) flying++;
    for (let i = 0; i < 4; i++) {
      const f = this.feet[i], q = frac(this.phase - this.td[i]);
      if (f.air) {
        // in the air the foot is carried with the body: it leaves the ground and meets it again at the ground's own speed, and between
        // the two it is brought from behind its shoulder or hip to in front of it (half the ground a stance covers)
        f.u += dt / f.dur; const u = f.u < 1 ? f.u : 1, e = ease(u), m = 1 - u, m2 = m * m, u2 = u * u, B = (u * m2 * m2 * m2 * m2 - m * u2 * u2 * u2 * u2) * f.dur;
        this.home(i, 0, 0, f.still ? this.yaw : this.yaw + this.yawRate * f.dur * m, P); const r1x = P.x + this.vx * Ts * 0.5 * f.k, r1z = P.z + this.vz * Ts * 0.5 * f.k;
        f.x = this.x + f.r0x + (r1x - f.r0x) * e - this.vx * B; f.z = this.z + f.r0z + (r1z - f.r0z) * e - this.vz * B;
        if (f.u >= 1) { f.air = false; f.y = this.ground(f.x, f.z, this.y + 1); f.down = this.t; f.land = true; f.q = 0; }
        else { f.y = f.fy + (f.ty - f.fy) * e + (f.lift + Math.max(0, f.ty - f.fy) * 0.8) * Math.sin(Math.PI * Math.pow(u, 0.85)); f.q = -1; }
      } else if (moving && q >= duty && this.t - f.down > Ts * 0.45 && A.sit < 0.3) {
        const D = Math.max(0.1, (1 - q) / freq);                         // lift off
        this.home(i, this.x + this.vx * (D + Ts * 0.5), this.z + this.vz * (D + Ts * 0.5), this.yaw + this.yawRate * D, P);
        f.air = true; f.still = false; f.k = 1; f.u = 0; f.dur = D; f.lift = this.liftH * (i > 1 ? 0.8 : 1); f.r0x = f.x - this.x; f.r0z = f.z - this.z; f.fy = f.y; f.ty = this.ground(P.x, P.z, this.y + 1); f.yaw = this.yaw; flying++;
      } else if (moving) f.q = Math.min(1, q / duty);
      else {                                                           // standing: bring a foot left behind back under the body, one at a time
        f.q = 0.5; this.home(i, this.x, this.z, this.yaw, P); const dx = f.x - P.x, dz = f.z - P.z, lim = (A.cock === i ? 0.3 : 0.13) * s * this.hk;
        if (dx * dx + dz * dz > lim * lim && !(A.scratch > 0.03 && A.cock === i) && flying === 0 && this.idle > 0.5 && this.t - this.shuf > 0.3 && A.lie < 0.3) { f.air = true; f.still = true; f.k = 0; f.u = 0; f.dur = 0.32; f.lift = 0.045 * s * this.hk; f.r0x = f.x - this.x; f.r0z = f.z - this.z; f.fy = f.y; f.ty = this.ground(P.x, P.z, this.y + 1); f.yaw = this.yaw; this.shuf = this.t; flying++; }
      }
    }
  }
  // Write the bones of this animal into its row (lod 0..2), with the per-frame data the figure shader reads.
  write(bones, off, lod = 0) { writeQuad(this, bones, off, lod); }
  // World position of a point in the body frame (left, up, forward from the middle of the back), in the animal's own scale.
  point(l, u, f) { const M = this.mat; return [M[9] + M[0] * l + M[3] * u + M[6] * f, M[10] + M[1] * l + M[4] * u + M[7] * f, M[11] + M[2] * l + M[5] * u + M[8] * f]; }
}
