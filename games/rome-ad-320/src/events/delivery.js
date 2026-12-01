// The palace delivery: a cart up the ramp, a porter up the steps.
import * as THREE from 'three';
import { Staged, meshFromGeo, moveTo, stretch } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { RNG, wrapAngle } from '../core/util.js';
import { makeLook } from '../people/looks.js';
import { amphora } from '../monuments/kit3.js';

// ---- the palace delivery ---------------------------------------------------------------------------
export class Delivery extends Staged {
  constructor(app) { super(app, 'delivery', { radius: 260, replayLabel: 'Send the cart up again' }); this.range = 800; this.ready = false; app.monuments.whenReady('palatine', (A, info) => this.setup(A, info)); }
  setup(A, info) {
    const app = this.app, st = app.street, r = new RNG(21), gnd = (x, z, y) => app.world.groundY(x, z, y === undefined ? 1e9 : y);
    this.A = A; this.pos.copy(A.yard); this.stock = 0;
    const jar = new Geo(); amphora(jar, 0, 0, 0, 1, { type: 'wine' }); this.jarGeo = jar;
    this.porter = st.spawnActor(A.stepsFoot.x + 3, A.stepsFoot.z + 5, 0, makeLook(r, 'slave'), gnd);
    this.jar = meshFromGeo(jar); this.group.add(this.jar); this.row = [];
    for (let i = 0; i < 8; i++) { const m = meshFromGeo(jar); const d = new THREE.Vector3(A.yard.x - A.gate.x, 0, A.yard.z - A.gate.z).normalize(); m.position.set(A.gate.x + (-d.z) * (2.6 + i * 0.42) + d.x * -0.9, A.gate.y, A.gate.z + d.x * (2.6 + i * 0.42) + d.z * -0.9); m.rotation.z = 0.12; m.visible = false; this.group.add(m); this.row.push(m); }
    // ox cart
    const mk = (x, z) => app.beasts.spawn(x, z, 0, 'ox', { ground: gnd });
    this.oxen = [mk(A.rampFoot.x - 8, A.rampFoot.z + 1), mk(A.rampFoot.x - 8, A.rampFoot.z - 1)].filter(Boolean); if (this.oxen.length === 2) app.beasts.hitch(this.oxen, 'yoke');
    const cg = new Geo(); cg.set(M.WOOD, 0x6b5238); cg.box(-0.85, 0.75, -1.5, 0.85, 0.85, 1.3, ''); for (const sx of [-0.85, 0.8]) cg.box(sx, 0.85, -1.5, sx + 0.05, 1.3, 1.3, ''); cg.tube([[0, 0.8, 1.3], [0, 1.0, 3.0], [0, 1.27, 4.05]], 0.05, 5);
    for (let i = 0; i < 6; i++) amphora(cg, -0.5 + (i % 3) * 0.5, 0.85, -1.0 + Math.floor(i / 3) * 0.9, 0.95, { type: 'wine', tilt: 0.1 });
    for (const sx of [-0.95, 0.95]) { cg.push().translate(sx, 0.6, -0.2).rotZ(Math.PI / 2); cg.set(M.WOOD, 0x4f3a26); cg.cyl(0, -0.04, 0, 0.6, 0.08, 14, true, true); cg.pop(); }
    this.cart = meshFromGeo(cg); this.group.add(this.cart); this.cartPos = new THREE.Vector3(A.rampFoot.x - 11, A.rampFoot.y, A.rampFoot.z); this.cartYaw = Math.PI / 2;
    this.drover = st.spawnActor(A.rampFoot.x - 6, A.rampFoot.z + 2.4, 0, makeLook(r, 'worker'), gnd);
    if (!this.porter || !this.drover || this.oxen.length < 2) { this.dead = true; return; }
    const dirX = new THREE.Vector3(A.rampTop.x - A.rampFoot.x, 0, A.rampTop.z - A.rampFoot.z).normalize();
    this.route = [[A.rampFoot.x - dirX.x * 9, A.rampFoot.z - dirX.z * 9], [A.rampFoot.x, A.rampFoot.z], [A.rampTop.x, A.rampTop.z], [A.rampTop.x + dirX.x * 14, A.rampTop.z + dirX.z * 14], [A.gate.x + (A.yard.x - A.gate.x) * 2.2, A.gate.z + (A.yard.z - A.gate.z) * 2.2]];
    this.leg = 0; this.lead = this.route[0].slice(); this.phase = 'wait'; this.pstate = 'idle'; this.carry = false;
    this.porter.script = (w, dt) => this.porterAct(w, dt); this.drover.script = (w, dt) => this.droverAct(w, dt);
    for (const o of this.oxen) o.script = null; this.ready = true;
    this.views = [{ name: 'The steps from the lane', get: () => ({ pos: new THREE.Vector3(A.stepsFoot.x + 9, A.stepsFoot.y + 1.7, A.stepsFoot.z + 7), target: new THREE.Vector3(A.stepsTop.x, A.stepsTop.y + 1, A.stepsTop.z) }) },
      { name: 'The service yard', get: () => ({ pos: new THREE.Vector3(A.yard.x + 14, A.yard.y + 5, A.yard.z + 12), target: new THREE.Vector3(A.gate.x, A.gate.y + 1.5, A.gate.z) }) }];
  }
  porterAct(w, dt) {
    const A = this.A, g = w.g, go = (p, yaw) => moveTo(w, p.x, p.z, dt, this.carry ? 0.95 : 1.25, 0.25, yaw);
    g.hold = this.carry ? { R: [2.2, 1.4, 0.2], L: [0.2, 0.3, 0.05] } : null; g.stoop = this.carry ? 0.45 : 0;
    if (this.pstate === 'idle') { g.step(dt, 0, g.yaw); if (this.state === 'running') { this.pstate = 'up1'; this.carry = true; } }
    else if (this.pstate === 'up1') { if (go(A.stepsFoot)) this.pstate = 'up2'; }
    else if (this.pstate === 'up2') { if (go(A.stepsTop)) this.pstate = 'up3'; }
    else if (this.pstate === 'up3') { const t = this.row[Math.min(7, this.stock)].position; if (moveTo(w, t.x + (A.yard.x - A.gate.x) * 0.12, t.z + (A.yard.z - A.gate.z) * 0.12, dt, 0.95, 0.3)) { this.carry = false; this.row[Math.min(7, this.stock)].visible = true; this.stock = Math.min(8, this.stock + 1); this.pstate = 'down1'; this.pt = 2; } }
    else if (this.pstate === 'down1') { this.pt -= dt; g.step(dt, 0, g.yaw); if (this.pt < 0) this.pstate = 'down2'; }
    else if (this.pstate === 'down2') { if (go(A.stepsTop)) this.pstate = 'down3'; }
    else if (this.pstate === 'down3') { if (go(A.stepsFoot)) { this.pstate = this.stock < 4 || this.phase !== 'done' ? 'rest' : 'idleEnd'; this.pt = 4; } }
    else if (this.pstate === 'rest') { this.pt -= dt; g.step(dt, 0, g.yaw); if (this.pt < 0) { this.pstate = 'up1'; this.carry = true; } }
    else g.step(dt, 0, g.yaw);
  }
  droverAct(w, dt) { const L = this.lead; const fx = Math.sin(this.cartYaw), fz = Math.cos(this.cartYaw); moveTo(w, L[0] + fz * 1.9 + fx * 1.2, L[1] - fx * 1.9 + fz * 1.2, dt, 1.3, 0.3, this.cartYaw); w.g.hold = this.phase === 'go' ? { R: [1.2, 0.8, 0.2] } : null; }
  setActive(on) { if (!this.ready) return; this.group.visible = on; this.porter.hidden = this.drover.hidden = !on; for (const o of this.oxen) o.hidden = !on; }
  reset() { if (!this.ready) return; this.leg = 0; this.lead = this.route[0].slice(); this.phase = 'wait'; for (const o of this.oxen) { o.g.x = this.lead[0]; o.g.z = this.lead[1]; } this.pstate = 'idle'; }
  start() { if (!this.ready) { this.state = 'waiting'; return; } this.phase = 'go'; if (this.app.ui) this.app.ui.setCaption('Wine for the palace: the cart takes the ramp, the porter the steps', 5200); }
  idle(dt) { if (this.ready) this.place(dt, 0); }
  run(dt) {
    if (!this.ready) return; let v = 0;
    if (this.phase === 'go') { const tg = this.route[this.leg + 1], dx = tg[0] - this.lead[0], dz = tg[1] - this.lead[1], d = Math.hypot(dx, dz); v = 0.85; if (d < 0.4) { this.leg++; if (this.leg >= this.route.length - 1) { this.phase = 'done'; this.state = 'aftermath'; } } else { this.lead[0] += dx / d * v * dt; this.lead[1] += dz / d * v * dt; this.goal = Math.atan2(dx, dz); } }
    this.place(dt, v);
  }
  place(dt, v) {
    const L = this.lead, yaw = this.goal ?? Math.PI / 2;
    this.oxen.forEach((o, i) => { const sg = i ? -1 : 1, tx = L[0] + Math.cos(yaw) * 0.6 * sg, tz = L[1] - Math.sin(yaw) * 0.6 * sg, g = o.g; g.step(dt, v, yaw, 0.9); g.x += (tx - g.x) * 0.3; g.z += (tz - g.z) * 0.3; g.strain = v > 0 ? 0.8 : 0; });
    const tx = L[0] - Math.sin(this.cartYaw) * 3.4, tz = L[1] - Math.cos(this.cartYaw) * 3.4; this.cartYaw += wrapAngle(Math.atan2(L[0] - this.cartPos.x, L[1] - this.cartPos.z) - this.cartYaw) * Math.min(1, dt * 3);
    this.cartPos.x += (tx - this.cartPos.x) * Math.min(1, dt * 6); this.cartPos.z += (tz - this.cartPos.z) * Math.min(1, dt * 6); this.cartPos.y = this.app.world.groundY(this.cartPos.x, this.cartPos.z, this.cartPos.y + 1.5);
    const ahead = this.app.world.groundY(L[0], L[1], this.cartPos.y + 2.5); this.cart.position.copy(this.cartPos); this.cart.rotation.set(-Math.atan2(ahead - this.cartPos.y, 3.4), this.cartYaw, 0, 'YXZ');
    const h = this.porter.g.pose.wR; this.jar.visible = this.carry && !!h; if (h && this.carry) { const hp = this.porter.g.pose.headPos; this.jar.position.set(hp[0] - Math.cos(this.porter.g.yaw) * 0.2, hp[1] - 0.25, hp[2] + Math.sin(this.porter.g.yaw) * 0.2); this.jar.rotation.set(0.25, this.porter.g.yaw, 1.35, 'YXZ'); }
  }
}

