// Staged events: small scripted scenes that wait for their first visitor, play through whether or
// not anyone is watching, leave their consequences in place, and can be replayed on request.
import * as THREE from 'three';
import { makeSurfaceMaterial, geometryFromPack, surfaceDepthMaterial } from '../render/materials.js';
import { wrapAngle } from '../core/util.js';

let propMat = null;
export function propMaterial() { return propMat || (propMat = makeSurfaceMaterial({ key: 'city' })); }
// Mesh from a Geo built on the main thread.
export function meshFromGeo(geo, cast = true) {
  const m = new THREE.Mesh(geometryFromPack(geo.pack()), propMaterial()); m.castShadow = cast; m.receiveShadow = true; m.customDepthMaterial = surfaceDepthMaterial(); return m;
}
// Stretch a unit mesh (built along +y from 0 to 1) between two points: ropes, poles, oars.
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion();
export function stretch(mesh, a, b, thick = 1) {
  _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]).sub(_a); const l = _b.length() || 1e-4;
  mesh.position.copy(_a); mesh.quaternion.setFromUnitVectors(_up, _b.multiplyScalar(1 / l)); mesh.scale.set(thick, l, thick);
}
// Put a prop in a figure's hand. g: the figure's Gait (after it has been written this frame); side 'L' | 'R'.
// The hand frame has x across the palm, y back along the forearm, z towards the thumb. o.along names the hand
// axis the prop's own +y follows ('z' default: a handle gripped in the fist, pointing out past the thumb;
// '-z', 'y', '-y', 'x', '-x'); o.off = [x, y, z] offset in the hand frame (m); o.spin = turn about the prop's y.
const AX = { x: [0, 1], '-x': [0, -1], y: [3, 1], '-y': [3, -1], z: [6, 1], '-z': [6, -1] }, _m = new THREE.Matrix4(), _ry = new THREE.Matrix4();
export function inHand(mesh, g, side, o = {}) {
  const p = g.pose, pc = side === 'L' ? p.pL : p.pR, hm = side === 'L' ? p.hmL : p.hmR; if (!pc || !hm) return false;
  const [ia, sa] = AX[o.along || 'z'], ib = ia === 3 ? 6 : 3, yx = hm[ia] * sa, yy = hm[ia + 1] * sa, yz = hm[ia + 2] * sa;
  let zx = hm[ib], zy = hm[ib + 1], zz = hm[ib + 2]; const xx = yy * zz - yz * zy, xy = yz * zx - yx * zz, xz = yx * zy - yy * zx; zx = xy * yz - xz * yy; zy = xz * yx - xx * yz; zz = xx * yy - xy * yx;
  const f = o.off || [0, 0, 0], s = o.scale || 1;
  _m.set(xx * s, yx * s, zx * s, pc[0] + hm[0] * f[0] + hm[3] * f[1] + hm[6] * f[2], xy * s, yy * s, zy * s, pc[1] + hm[1] * f[0] + hm[4] * f[1] + hm[7] * f[2], xz * s, yz * s, zz * s, pc[2] + hm[2] * f[0] + hm[5] * f[1] + hm[8] * f[2], 0, 0, 0, 1);
  if (o.spin) _m.multiply(_ry.makeRotationY(o.spin));
  mesh.matrixAutoUpdate = false; mesh.matrix.copy(_m); mesh.matrixWorldNeedsUpdate = true; return true;
}
// Walk an actor towards a point; returns true on arrival.
export function moveTo(w, x, z, dt, speed, stop = 0.18, faceYaw) {
  const g = w.g, dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz);
  if (d < stop) { g.step(dt, 0, faceYaw === undefined ? g.yaw : faceYaw); return Math.abs(wrapAngle((faceYaw === undefined ? g.yaw : faceYaw) - g.yaw)) < 0.2 && g.v < 0.08; }
  g.step(dt, Math.min(speed ?? w.speed, 0.4 + d * 1.6), Math.atan2(dx, dz)); return false;
}
export const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const lerp3 = (a, b, t, out = [0, 0, 0]) => { out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t; return out; };

// Sequence of beats. Each beat: { d: seconds | null, run(k, dt, beat), until(): boolean, enter(), exit() }
export class Timeline {
  constructor() { this.beats = []; this.i = 0; this.t = 0; this.done = false; this.started = false; }
  add(d, run, o = {}) { this.beats.push({ d, run, ...o }); return this; }
  wait(d) { return this.add(d, null); }
  reset() { this.i = 0; this.t = 0; this.done = false; this.started = false; }
  update(dt) {
    if (this.done) return; let guard = 0;
    while (guard++ < 8) {
      const b = this.beats[this.i]; if (!b) { this.done = true; return; }
      if (!this.started) { this.started = true; this.t = 0; if (b.enter) b.enter(); }
      this.t += dt; const k = b.d ? Math.min(1, this.t / b.d) : 0;
      if (b.run) b.run(k, dt, this.t);
      const fin = b.until ? b.until(this.t) : this.t >= (b.d || 0);
      if (!fin) return;
      if (b.exit) b.exit(); this.i++; this.started = false; dt = 0;
    }
  }
}

export class Staged {
  // o: { pos: THREE.Vector3, radius, replayLabel }
  constructor(app, id, o = {}) {
    this.app = app; this.id = id; this.pos = o.pos || new THREE.Vector3(); this.radius = o.radius || 60; this.replayLabel = o.replayLabel || 'Replay';
    this.state = 'waiting'; this.t = 0; this.seen = false; this.group = new THREE.Group(); this.group.name = 'event:' + id; app.scene.add(this.group);
    this.active = false; this.viewIndex = 0;
  }
  approach() {}                                                   // a flight towards the event has begun
  arrive() { this.seen = true; if (this.state === 'waiting') this.begin(); }
  begin() { this.state = 'running'; this.t = 0; this.start(); }
  replay() { this.reset(); this.begin(); }
  start() {} reset() {} run() {} idle() {}
  near(r = this.radius) { return this.app.camera.position.distanceTo(this.pos) < r; }
  update(dt) {
    const d = this.app.camera.position.distanceTo(this.pos);
    this.active = d < (this.range || 450);
    if (this.setActive) this.setActive(this.active);
    if (!this.active && this.state === 'waiting') return;
    if (this.state === 'waiting') { if (d < this.radius && !this.app.controls.flight) this.arrive(); else this.idle(dt); return; }
    this.t += dt; this.run(dt);
  }
}
