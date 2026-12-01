// Emporium: a block of marble comes off a barge. Two men tread the wheel of the crane, the jib is
// eased inland, two more steady the load on tag lines, and the block is let down onto its timbers,
// where it stays. (Treadwheel cranes of this kind are shown on the Haterii relief.)
import * as THREE from 'three';
import { Staged, Timeline, meshFromGeo, stretch, moveTo, ease } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { makeLook } from '../people/looks.js';

export class Crane extends Staged {
  constructor(app) {
    super(app, 'crane', { radius: 120, replayLabel: 'Land another block' }); this.range = 600; this.ready = false;
    app.monuments.whenReady('port', (A, info) => this.setup(A, info)); setTimeout(() => { if (!this.ready) this.setup({}, {}); }, 30000);
  }
  setup(A, info) {
    if (this.ready) return; const app = this.app, mon = app.monuments, e = mon.sites.get('port'), W = (p) => mon.toWorld(e, p), st = app.street, r = new RNG(8);
    const qy = (info && info.quayY) ?? -1.6, base = A.crane || W([30, qy, 96]), land = A.blockLanding || W([30, qy, 90]);
    const inl = new THREE.Vector3(land.x - base.x, 0, land.z - base.z).normalize(), along = new THREE.Vector3(-inl.z, 0, inl.x);
    this.base = base; this.inl = inl; this.along = along; this.pos.copy(base); this.qy = base.y; this.waterY = 0.0;
    const P = (a, b, y) => [base.x + inl.x * a + along.x * b, y, base.z + inl.z * a + along.z * b]; this.P = P;
    const gnd = () => this.qy;                          // the crew work on the level quay
    // fixed parts: the frame that carries the wheel, the sleepers, a barge-side stack of blocks
    const g = new Geo(); g.push().frame(base.x, base.y, base.z, inl.x, inl.z);          // local +x inland, +z along the quay
    g.set(M.WOOD, C.woodDark); for (const z of [-1.5, 1.5]) { g.tube([[5.2, 0, z], [5.2, 2.6, z]], 0.11, 5); g.tube([[8.4, 0, z], [5.2, 2.6, z]], 0.09, 5); } g.tube([[5.2, 2.5, -1.7], [5.2, 2.5, 1.7]], 0.09, 5);
    g.set(M.WOOD, 0x8a6a44); for (const x of [9.0, 10.2, 11.4]) g.box(x - 0.15, 0, -1.3, x + 0.15, 0.3, 1.3, 'y-');     // timber sleepers at the landing... placed by anchor below
    g.pop();
    const fixed = meshFromGeo(g); this.group.add(fixed);
    // jib: two legs meeting at the head, pivoting at the quay edge about the axis along the quay
    const jg = new Geo(); jg.set(M.WOOD, C.wood); jg.tube([[0, 0, -1.6], [0, 11, 0]], 0.13, 6, 0.1); jg.tube([[0, 0, 1.6], [0, 11, 0]], 0.13, 6, 0.1); jg.tube([[0, 5.5, -0.8], [0, 5.5, 0.8]], 0.07, 5);
    jg.set(M.IRON, C.iron); jg.box(-0.12, 10.7, -0.2, 0.12, 11.1, 0.2, '');
    this.jib = meshFromGeo(jg); this.jibPivot = new THREE.Group(); this.jibPivot.add(this.jib); this.group.add(this.jibPivot);
    this.jibPivot.position.set(base.x + inl.x * 0.8, base.y, base.z + inl.z * 0.8); this.jibPivot.rotation.y = Math.atan2(-inl.z, inl.x);       // local +x -> inland
    // treadwheel
    const wg = new Geo(); wg.set(M.WOOD, 0x6b5238); wg.push().rotX(Math.PI / 2); wg.lathe([[1.75, -0.55], [1.75, 0.55]], { segs: 16, inside: true }); wg.lathe([[1.85, -0.6], [1.85, 0.6]], { segs: 16 }); wg.disc(0, -0.6, 0, 1.55, 1.85, 16, false); wg.disc(0, 0.6, 0, 1.55, 1.85, 16, true); wg.cyl(0, -0.9, 0, 0.14, 1.8, 6, true, true); wg.pop();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const z of [-0.58, 0.58]) wg.tube([[0, 0, z], [Math.cos(a) * 1.8, Math.sin(a) * 1.8, z]], 0.045, 4); }
    this.wheel = meshFromGeo(wg); this.group.add(this.wheel); const wp = P(5.2, 0, this.qy + 2.5); this.wheel.position.set(wp[0], wp[1], wp[2]); this.wheel.rotation.y = Math.atan2(-inl.z, inl.x); this.wheelPos = wp;
    // block, ropes, hook
    const bg = new Geo(); bg.set(M.MARBLE, 0xe9e4d8); bg.box(-1.2, 0, -0.6, 1.2, 1.0, 0.6, ''); bg.set(M.ROPE, 0x9a8460); for (const x of [-0.7, 0.7]) { bg.tube([[x, 1.0, -0.62], [x, 1.02, 0.62]], 0.025, 4); bg.tube([[x, 0, -0.62], [x, 1.0, -0.62]], 0.025, 4); bg.tube([[x, 0, 0.62], [x, 1.0, 0.62]], 0.025, 4); bg.tube([[x, 1.02, 0], [0, 1.7, 0]], 0.02, 4); }
    bg.set(M.FRESCO, 0x7a2f24); bg.box(0.5, 0.3, 0.605, 1.0, 0.6, 0.61, 'z-');                                           // quarry mark in red paint
    this.block = meshFromGeo(bg); this.group.add(this.block); this.blockGeo = bg; this.landed = [];
    const rg = new Geo(); rg.set(M.ROPE, 0x9a8460); rg.cyl(0, 0, 0, 0.02, 1, 5, false, false);
    this.ropes = [0, 1, 2, 3, 4].map(() => { const m = meshFromGeo(rg, false); this.group.add(m); return m; });
    // crew
    const mk = (a, b, kind, ground) => st.spawnActor(...[P(a, b, 0)[0], P(a, b, 0)[2]], 0, makeLook(r, kind), ground || gnd);
    this.tread = [mk(5.2, -0.3, 'slave', () => this.wheelPos[1] - 1.72), mk(5.2, 0.3, 'slave', () => this.wheelPos[1] - 1.72)]; this.tag = [mk(2, -3.5, 'worker'), mk(2, 3.5, 'worker')]; this.boss = mk(4, 5.5, 'man');
    if ([...this.tread, ...this.tag, this.boss].some((x) => !x)) { this.dead = true; return; }
    this.treadYaw = Math.atan2(inl.x, inl.z);
    this.tread.forEach((w, i) => { const home = P(5.2, i ? 0.3 : -0.3, 0); w.script = (ww, dt) => { const gg = ww.g, v = Math.abs(this.wheelV) * 1.75, dir = this.wheelV >= 0 ? this.treadYaw : this.treadYaw + Math.PI; gg.step(dt, Math.min(1.2, v), dir);
      const dx = gg.x - home[0], dz = gg.z - home[2]; gg.x = home[0]; gg.z = home[2]; for (const f of gg.feet) { f.x -= dx; f.z -= dz; f.fx -= dx; f.fz -= dz; f.tx -= dx; f.tz -= dz; } gg.hold = { L: [1.5, 0.4, 0.2], R: [1.5, 0.4, 0.2] }; }; });
    this.tag.forEach((w, i) => { w.script = (ww, dt) => { const b = this.blockPos, tx = b[0] + along.x * (i ? 3.3 : -3.3) - inl.x * 0.6, tz = b[2] + along.z * (i ? 3.3 : -3.3) - inl.z * 0.6; moveTo(ww, tx, tz, dt, 1.0, 0.25, Math.atan2(b[0] - ww.g.x, b[2] - ww.g.z));
      const near = this.guide > 0.5; ww.g.armL = near ? [b[0] + along.x * (i ? 1.25 : -1.25), b[1] + 0.6, b[2] + along.z * (i ? 1.25 : -1.25)] : null; ww.g.armR = near ? [b[0] + along.x * (i ? 1.25 : -1.25) + inl.x * 0.3, b[1] + 0.75, b[2] + along.z * (i ? 1.25 : -1.25) + inl.z * 0.3] : null; ww.g.hold = near ? null : { L: [0.9, 0.9, 0.1], R: [1.1, 0.8, 0.1] }; if (near) { ww.g.x += (b[0] + along.x * (i ? 1.75 : -1.75) - ww.g.x) * Math.min(1, dt * 2); ww.g.z += (b[2] + along.z * (i ? 1.75 : -1.75) - ww.g.z) * Math.min(1, dt * 2); } }; });
    this.boss.script = (ww, dt) => { const b = this.blockPos; ww.g.step(dt, 0, Math.atan2(b[0] - ww.g.x, b[2] - ww.g.z)); ww.g.hold = this.state === 'running' ? { R: [2.2 + Math.sin(this.t * 3) * 0.2, 0.5, 0.3] } : null; ww.g.headPitch = -0.3; };
    this.ready = true; this.count = 0; this.resetScene();
    this.views = [{ name: 'On the quay', get: () => ({ pos: new THREE.Vector3(...P(7.5, 10, this.qy + 1.7)), target: new THREE.Vector3(...P(2, 0, this.qy + 3)) }) }, { name: 'From the river', get: () => ({ pos: new THREE.Vector3(...P(-30, -16, 9)), target: new THREE.Vector3(...P(3, 0, this.qy + 3)) }) }];
  }
  resetScene() { this.ang = -0.42; this.rope = 13.2; this.wheelV = 0; this.wheelA = 0; this.swing = 0; this.swingV = 0; this.guide = 0; this.hooked = true; this.tl = null; this.block.visible = true; this.blockPos = this.hang(); }
  reset() { if (this.ready) { if (!this.hooked && this.block.visible && this.count < 3) { const m = meshFromGeo(this.blockGeo); m.position.copy(this.block.position); m.rotation.copy(this.block.rotation); this.group.add(m); this.landed.push(m); } this.resetScene(); } }
  head() { const b = this.jibPivot.position, c = Math.cos(this.ang), s = Math.sin(this.ang); return [b.x + this.inl.x * s * 11, b.y + c * 11, b.z + this.inl.z * s * 11]; }
  hang() { const h = this.head(); return [h[0] + this.inl.x * this.swing, h[1] - this.rope - 1.7, h[2] + this.inl.z * this.swing]; }
  setActive(on) { if (!this.ready) return; this.group.visible = on; for (const w of [...this.tread, ...this.tag, this.boss]) w.hidden = !on; }
  idle(dt) { if (this.ready) this.place(dt); }
  start() {
    if (!this.ready) { this.state = 'waiting'; return; } const tl = new Timeline(); this.tl = tl; const a = this.app;
    const slot = 9.0 + this.count * 0 , restY = this.qy + 0.3, cap = (t) => a.ui && a.ui.setCaption(t, 4500);
    const ropeFor = (y) => this.head()[1] - 1.7 - y;
    tl.add(11, (k) => { this.wheelV = 1; this.rope = 13.2 + (ropeFor(this.qy + 2.6) - 13.2) * ease(k); }, { enter: () => cap('The treadwheel takes the strain') });
    tl.add(10, (k) => { this.wheelV = 0.15; const e = ease(k); this.ang = -0.42 + 1.27 * e; this.rope = ropeFor(this.qy + 2.6 + 0.6 * Math.sin(Math.PI * e)); this.swingV += Math.sin(k * 14) * 0.004; }, { enter: () => cap('The jib is eased inland') });
    tl.add(12, (k) => { this.wheelV = -0.7; const e = ease(k); this.rope = ropeFor(this.qy + 2.6 - (2.6 - 0.34) * (1 - (1 - e) * (1 - e))); this.guide = k > 0.45 ? 1 : 0; }, { enter: () => cap('Down onto the timbers'), exit: () => { this.wheelV = 0; if (a.audio) a.audio.event('thud', this.base); } });
    tl.add(2.5, (k) => { this.rope = ropeFor(restY) + 0.25 * ease(k); this.guide = k < 0.6 ? 1 : 0; }, { exit: () => { this.hooked = false; this.count++; } });
    tl.add(7, (k) => { this.wheelV = 0.6; const e = ease(k); this.rope = ropeFor(restY) + 0.25 - 3.5 * e; this.ang = 0.85 - 1.27 * ease(Math.max(0, (k - 0.3) / 0.7)); }, { exit: () => { this.wheelV = 0; this.state = 'aftermath'; } });
  }
  run(dt) { if (!this.ready) return; if (this.tl) this.tl.update(dt); this.place(dt); }
  place(dt) {
    this.swingV += (-this.swing * 2.2 - this.swingV * 0.9) * dt; this.swing += this.swingV * dt;
    this.jib.rotation.z = -this.ang; this.wheelA += this.wheelV * dt * 0.7; this.wheel.rotation.set(0, this.wheel.rotation.y, this.wheelA, 'YXZ');
    const h = this.head(), hk = this.hang(); if (this.hooked) { this.blockPos = hk; this.block.position.set(hk[0], hk[1], hk[2]); this.block.rotation.set(0, Math.atan2(this.along.x, this.along.z) + Math.PI / 2 + this.swing * 0.2, 0); }
    const hookTop = [hk[0], hk[1] + 1.7, hk[2]], P = this.P, b = this.jibPivot.position;
    stretch(this.ropes[0], hookTop, h); stretch(this.ropes[1], h, [this.wheelPos[0], this.wheelPos[1] + 1.8, this.wheelPos[2]]);
    stretch(this.ropes[2], h, P(12.5, 0, this.qy + 0.2));                                                               // back stay to a ground anchor
    for (let i = 0; i < 2; i++) { const w = this.tag[i].g.pose, hand = w.wR || [0, 0, 0]; if (this.hooked && this.guide < 0.5) { this.ropes[3 + i].visible = true; stretch(this.ropes[3 + i], hand, [this.blockPos[0] + this.along.x * (i ? 1.2 : -1.2), this.blockPos[1] + 0.5, this.blockPos[2] + this.along.z * (i ? 1.2 : -1.2)]); } else this.ropes[3 + i].visible = false; }
  }
}
