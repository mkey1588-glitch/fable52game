// Walking figure: footfalls planted on the real ground, weight carried over the standing foot,
// arms and trunk counter-swinging. One Gait drives one row of a SkinnedCrowd.
import { solveHuman, LEN, DYN } from './rig.js';
import { wrapAngle, clamp } from '../core/util.js';

const TAU = Math.PI * 2, SWING = 0.4;                // fraction of the cycle a foot is in the air
const ease = (t) => t * t * (3 - 2 * t);

export class Gait {
  // ground(x, z, yRef) -> walkable height near yRef
  constructor(x, z, yaw, s, ground) {
    this.x = x; this.z = z; this.yaw = yaw; this.s = s; this.ground = ground; this.v = 0; this.phase = Math.random();
    this.y = ground(x, z, 1e9); this.pelvisY = this.y + 0.95 * s; this.t = Math.random() * 10;
    this.feet = [0, 1].map((i) => { const sg = i ? -1 : 1, fx = x + Math.cos(yaw) * 0.09 * s * sg, fz = z - Math.sin(yaw) * 0.09 * s * sg; return { x: fx, y: ground(fx, fz, this.y + 1), z: fz, pitch: 0, yaw, air: false, fx: fx, fy: 0, fz: fz, tx: fx, ty: 0, tz: fz }; });
    this.idle = 1; this.stoop = 0; this.armL = null; this.armR = null; this.swingK = 1; this.headYaw = 0; this.headPitch = 0; this.chestPitch = 0; this.chestYaw = 0;
    this.stance = null;          // { fwd, wide, crouch }: fighting or working stance
    this.handL = null; this.handR = null;   // { p: palm target, dir: fingers direction, n: way the palm faces } (world); overrides armL / armR
    this.grip = [0.18, 0.18];    // finger curl, left and right: 0 open .. 1 fist
    this.lookAt = null;          // world point the head and eyes turn to (within what a neck allows), or null
    // Posture other than standing or walking (the figure must then be stepped with speed 0):
    //   { kind: 'sit', seat: world height of the seat, back: lean back 0..1 }   on a bench, step, stool, cart
    //   { kind: 'kneel', one: true for one knee } | { kind: 'squat' } | { kind: 'lie', face: 1 up | -1 down, y: height of the bed or ground }
    this.posture = null;
    this.talk = 0;               // 0..1: speaking (the jaw works, the head nods a little)
    this.jaw = 0; this.gaze = [0, 0]; this.blink = 0; this.blinkT = 1 + Math.random() * 4; this.mv = yaw; this.seed = Math.random();
    this.hold = null;            // optional fixed swing pose for an arm: { L: [pitch, bend, out], R: [...] }
    this.pose = { x: 0, y: 0, z: 0, yaw: 0, s, footL: [0, 0, 0, 0, 0, 0], footR: [0, 0, 0, 0, 0, 0], chest: [0, 0, 0], head: [0, 0], swingL: [0, 0.2, 0.06], swingR: [0, 0.2, 0.06], armL: null, armR: null };
  }
  stride() { return this.s * (0.7 + 0.55 * this.v); }
  // Advance: speed (m/s); `yaw` is where the body faces (0 = +z); moveYaw (optional) is the direction of travel,
  // so a figure can back away or sidestep while facing an opponent.
  step(dt, speed, yaw, moveYaw) {
    this.t += dt;
    const dy = wrapAngle(yaw - this.yaw); this.yaw += clamp(dy, -3.2 * dt, 3.2 * dt);
    this.v += clamp(speed - this.v, -3.0 * dt, 2.2 * dt);
    const s = this.s, moving = this.v > 0.06, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const mv = moveYaw === undefined ? this.yaw : moveYaw, mx = Math.sin(mv), mz = Math.cos(mv), stn = this.stance; this.mv = mv; this.dt = dt;
    if (moving) {
      if (this.idle > 0.5) this.phase = 0.42;                                                // first shift the weight, then lift (the right foot leaves the ground at 0.5)
      this.idle = Math.max(0, this.idle - dt * 3);
      const cyc = this.v / this.stride(); this.phase = (this.phase + dt * cyc) % 1;
      this.x += mx * this.v * dt; this.z += mz * this.v * dt;
    } else this.idle = Math.min(1, this.idle + dt * 2);
    this.y = this.ground(this.x, this.z, this.y + 0.8);
    for (let i = 0; i < 2; i++) {
      const f = this.feet[i], sg = i ? -1 : 1, ph = (this.phase + (i ? 0.5 : 0)) % 1, lat = 0.085 * s * sg;
      const wd = stn ? stn.wide * s * sg : 0, fw = stn ? stn.fwd * s * sg : 0; if (moving && f.shuffle !== undefined) f.shuffle = undefined;
      const hx = this.x + fz * (lat + wd) + fx * fw, hz = this.z - fx * (lat + wd) + fz * fw;   // home of the foot: under the hip, shifted by the stance
      if (moving && ph < SWING) {
        if (!f.air) {
          f.air = true; f.fx = f.x; f.fy = f.y; f.fz = f.z;
          const cyc = this.v / this.stride(), tLeft = (SWING - ph) / cyc, ahead = this.v * tLeft + 0.3 * this.stride();
          f.tx = hx + mx * ahead; f.tz = hz + mz * ahead; f.ty = this.ground(f.tx, f.tz, this.y + 0.9);
        }
        const u = ph / SWING, e = ease(u), clear = 0.07 * s + Math.max(0, f.ty - f.fy) * 0.9;
        f.x = f.fx + (f.tx - f.fx) * e; f.z = f.fz + (f.tz - f.fz) * e; f.y = f.fy + (f.ty - f.fy) * e + clear * Math.sin(Math.PI * u);
        f.pitch = 0.55 * (1 - u) * (1 - u) - 0.32 * u * u * (u < 0.98 ? 1 : 0); f.yaw = this.yaw;
      } else {
        if (f.air && f.shuffle === undefined) {
          if (moving) { f.air = false; f.x = f.tx; f.y = f.ty; f.z = f.tz; f.land = this.t; }
          else { f.fx = f.x; f.fy = f.y; f.fz = f.z; f.shuffle = 0; }             // stopped in mid-step: bring the foot down, do not jump it there
        }
        if (moving) { const st = (ph - SWING) / (1 - SWING); f.pitch = st < 0.12 ? -0.25 * (1 - st / 0.12) : st > 0.8 ? 0.5 * (st - 0.8) / 0.2 : 0; }
        else {                                                          // standing: shuffle the feet under the body if they were left behind
          f.pitch *= 0.8; const d = Math.hypot(f.x - hx, f.z - hz);
          if (f.shuffle === undefined && d > 0.16 * s && !this.feet[1 - i].air && this.idle > 0.6) { f.air = true; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.tx = hx; f.tz = hz; f.ty = this.ground(hx, hz, this.y + 0.9); f.shuffle = 0; }
        }
      }
      if (!moving && f.shuffle !== undefined) {
        f.shuffle += dt / 0.35; const u = Math.min(1, f.shuffle), e = ease(u);
        f.x = f.fx + (f.tx - f.fx) * e; f.z = f.fz + (f.tz - f.fz) * e; f.y = f.fy + (f.ty - f.fy) * e + 0.04 * s * Math.sin(Math.PI * u);
        if (u >= 1) { f.air = false; f.shuffle = undefined; f.yaw = this.yaw; }
      }
    }
  }
  // Write the bones of this figure into its row. level 0 = everything, 1 = no fingers, toes, jaw (figures further off).
  write(bones, off, level = 0) {
    const s = this.s, p = this.pose, L = this.feet[0], R = this.feet[1], ph = this.phase, w = 1 - this.idle;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    // weight over the standing foot; slow sway when idle
    const sway = (-Math.cos(TAU * (ph - 0.2)) * 0.028 * w + Math.sin(this.t * 0.9) * 0.018 * this.idle) * s;
    const gl = L.air ? Math.min(L.fy, L.ty) : L.y, gr = R.air ? Math.min(R.fy, R.ty) : R.y;
    const base = (gl + gr) / 2 - Math.abs(gl - gr) * 0.32;
    const bob = (0.5 - 0.5 * Math.cos(2 * TAU * ph)) * 0.032 * s * w;
    const target = base + (0.95 - 0.03 * this.v * w - this.stoop * 0.04 - (this.stance ? this.stance.crouch : 0) - (this.drop || 0)) * s - 0.032 * s * w + bob;
    if (!this.posture) this.pelvisY += (target - this.pelvisY) * 0.5;      // (a posture sets the height of the pelvis itself)
    const lead = 0.02 * this.v * w;
    p.x = this.x + fz * sway + fx * lead; p.z = this.z - fx * sway + fz * lead; p.y = this.pelvisY; p.yaw = this.yaw; p.s = s;
    p.twist = 0.10 * Math.sin(TAU * ph) * w; p.roll = -0.035 * Math.cos(TAU * (ph - 0.2)) * w; p.lean = 0.03 + 0.035 * this.v * w + this.stoop * 0.18;
    p.chest[0] = this.chestPitch + this.stoop * 0.22; p.chest[1] = -0.16 * Math.sin(TAU * ph) * w + this.chestYaw; p.chest[2] = 0.03 * Math.cos(TAU * (ph - 0.2)) * w;
    p.head[0] = this.headPitch + this.stoop * 0.1; p.head[1] = this.headYaw;
    const dt = this.dt || 0.016, T = this.lookAt, hp = p.headPos;
    let gx = 0, gy = 0;
    if (T && hp) {                                                    // turn the head towards a point; the eyes go the rest of the way
      const dx = T[0] - hp[0], dy = T[1] - hp[1], dz = T[2] - hp[2], d = Math.hypot(dx, dz) || 1e-3;
      let ya = Math.atan2(dx, dz) - this.yaw; ya -= Math.round(ya / TAU) * TAU; const pi = -Math.atan2(dy, d);
      const hy = clamp(ya, -1.15, 1.15) * 0.8, hpi = clamp(pi, -0.6, 0.7) * 0.8, k = Math.min(1, dt * 5);
      this.lookYaw = (this.lookYaw || 0) + (hy - (this.lookYaw || 0)) * k; this.lookPitch = (this.lookPitch || 0) + (hpi - (this.lookPitch || 0)) * k;
      gx = clamp((ya - this.lookYaw) * 1.6, -1, 1); gy = clamp(-(pi - this.lookPitch) * 1.6, -1, 1);
    } else if (this.lookYaw || this.lookPitch) { const k = Math.min(1, dt * 4); this.lookYaw -= this.lookYaw * k; this.lookPitch -= this.lookPitch * k; }
    p.head[0] += this.lookPitch || 0; p.head[1] += this.lookYaw || 0;
    this.gaze[0] += (gx - this.gaze[0]) * Math.min(1, dt * 12); this.gaze[1] += (gy - this.gaze[1]) * Math.min(1, dt * 12);
    this.blinkT -= dt; if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 4.5; this.blink = this.blinkT < 0.13 ? 1 : 0;
    const breath = Math.sin(this.t * (1.5 + this.seed * 0.5) + this.seed * 9); p.chest[0] += breath * 0.007;
    if (this.talk > 0) { const sy = Math.sin(this.t * 17 + this.seed * 5) * Math.sin(this.t * 4.3 + this.seed * 11); this.jaw = this.talk * Math.max(0, 0.25 + 0.75 * sy); p.head[0] += this.talk * 0.03 * Math.sin(this.t * 3.1 + this.seed * 7); }
    else if (this.jaw > 0 && !this.jawHold) this.jaw = Math.max(0, this.jaw - dt * 6);
    p.jaw = this.jaw; p.gripL = this.grip[0]; p.gripR = this.grip[1]; p.handL = this.handL; p.handR = this.handR;
    const A = (0.28 + 0.2 * this.v) * w * this.swingK, a = A * Math.sin(TAU * (ph - 0.45));
    if (this.hold && this.hold.L) { p.swingL[0] = this.hold.L[0]; p.swingL[1] = this.hold.L[1]; p.swingL[2] = this.hold.L[2]; } else { p.swingL[0] = a; p.swingL[1] = 0.18 + 0.35 * Math.max(0, a) + 0.1 * w; p.swingL[2] = 0.07; }
    if (this.hold && this.hold.R) { p.swingR[0] = this.hold.R[0]; p.swingR[1] = this.hold.R[1]; p.swingR[2] = this.hold.R[2]; } else { p.swingR[0] = -a; p.swingR[1] = 0.18 + 0.35 * Math.max(0, -a) + 0.1 * w; p.swingR[2] = 0.07; }
    p.armL = this.armL; p.armR = this.armR;
    p.footL[0] = L.x; p.footL[1] = L.y; p.footL[2] = L.z; p.footL[3] = L.pitch; p.footL[4] = L.yaw; p.footL[5] = L.air ? 1 : 0;
    p.footR[0] = R.x; p.footR[1] = R.y; p.footR[2] = R.z; p.footR[3] = R.pitch; p.footR[4] = R.yaw; p.footR[5] = R.air ? 1 : 0;
    if (this.posture) this.posed(p);
    if (this.tweak) this.tweak(p, this);                               // last word on the pose (src/people/acts)
    solveHuman(bones, off, p, level);
    const o = off + DYN;                                              // per-frame data read by the figure shader
    bones[o] = this.blink; bones[o + 1] = this.gaze[0]; bones[o + 2] = this.gaze[1]; bones[o + 3] = this.jaw;
    bones[o + 4] = Math.sin(this.mv) * this.v; bones[o + 5] = Math.cos(this.mv) * this.v; bones[o + 6] = ph; bones[o + 7] = this.v * w;
    bones[o + 8] = 1; bones[o + 9] = breath; bones[o + 10] = 0; bones[o + 11] = this.seed;
  }
  // Sitting, kneeling, squatting, lying: place the pelvis and the feet for the posture; arms, chest and head stay free.
  posed(p) {
    const P = this.posture, s = this.s, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), lx = fz, lz = -fx, k = this.postK = Math.min(1, (this.postK || 0) + (this.dt || 0.016) * 2.5);
    const foot = (F, sg, fwd, y, pitch) => { const x = this.x + lx * 0.1 * s * sg + fx * fwd * s, z = this.z + lz * 0.1 * s * sg + fz * fwd * s; F[0] += (x - F[0]) * k; F[2] += (z - F[2]) * k; F[1] += ((y === undefined ? this.ground(x, z, this.y + 0.6) : y) - F[1]) * k; F[3] = pitch * k; F[4] = this.yaw; F[5] = 0; };
    const py = (y) => { this.pelvisY += (y - this.pelvisY) * 0.3; p.y = this.pelvisY; p.x = this.x; p.z = this.z; p.twist = 0; p.roll = 0; };
    if (P.kind === 'sit') { const low = Math.max(0, 0.42 * s - (P.seat - this.y)); py(P.seat + 0.09 * s); p.sit = true; p.lean = -0.08 - 0.25 * (P.back || 0); p.chest[0] += 0.1 - 0.1 * (P.back || 0);
      foot(p.footL, 1, 0.40 - low * 0.5, undefined, 0); foot(p.footR, -1, 0.36 - low * 0.5, undefined, 0); }
    else if (P.kind === 'squat') { py(this.y + 0.3 * s); p.sit = true; p.lean = 0.35; p.chest[0] += 0.25; foot(p.footL, 1.3, 0.06, undefined, 0); foot(p.footR, -1.3, 0.04, undefined, 0); }
    else if (P.kind === 'kneel') { py(this.y + (P.one ? 0.5 : 0.47) * s); p.sit = false; p.lean = 0.06;
      foot(p.footL, 1, -0.42, this.y + 0.02 * s, 1.15); if (P.one) { p.sit = true; foot(p.footR, -1.2, 0.34, undefined, 0); } else foot(p.footR, -1, -0.42, this.y + 0.02 * s, 1.15); }
    else if (P.kind === 'lie') { const up = P.face === -1 ? 1 : -1, y = (P.y ?? this.y) + 0.11 * s; py(y); p.sit = false; p.lean = up * 1.5; p.chest[0] = up * 0.9 * 0 + 0; p.head[0] = up * -0.1;
      foot(p.footL, 1, 0.8, y - 0.06 * s, up < 0 ? -1.2 : 1.2); foot(p.footR, -1, 0.78, y - 0.06 * s, up < 0 ? -1.2 : 1.2); }
  }
  // World position of a point given in the chest frame (left, up, forward), for carried things.
  chestPoint(l, u, f) {
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    return [this.pose.x + fz * l + fx * f, this.pelvisY + (0.17 + u) * this.s, this.pose.z - fx * l + fz * f];
  }
  teleport(x, z, yaw) {
    this.x = x; this.z = z; this.yaw = yaw; this.y = this.ground(x, z, 1e9); this.pelvisY = this.y + 0.95 * this.s; this.v = 0;
    this.feet.forEach((f, i) => { const sg = i ? -1 : 1; f.x = x + Math.cos(yaw) * 0.085 * this.s * sg; f.z = z - Math.sin(yaw) * 0.085 * this.s * sg; f.y = this.ground(f.x, f.z, this.y + 1); f.air = false; f.shuffle = undefined; f.pitch = 0; f.yaw = yaw; });
  }
}
export { LEN };
