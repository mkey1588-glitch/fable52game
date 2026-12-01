// Circus Maximus: four quadrigae of the factions run the last two laps anticlockwise round the
// barrier. Greens and Blues come to the line together. Afterwards the teams walk their horses down;
// the winner stands below the judges with the palm until the race is run again.
import * as THREE from 'three';
import { Staged, meshFromGeo, stretch, ease } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { GU } from '../render/materials.js';
import { solveHuman } from '../people/rig.js';
import { COATS } from '../people/beasts.js';

const X0 = -60, XF = 198, XN = -158;                               // finish line, far and near turning posts (local x)
const TEAMS = [['Green', 0x3f7a3a, 0x2a5a2a], ['Blue', 0x2f5a9a, 0x1f3f7a], ['Red', 0x9a2f24, 0x7a1f1a], ['White', 0xe9e4d6, 0xc9c2b0]];

// Position on the course at distance s along a lap, at offset d from the barrier axis: returns [x, z, heading]
function course(s, d) {
  const r = 4 + d, a = XF - X0, c = XF - XN, e = X0 - XN, arc = Math.PI * r, lap = a + c + e + 2 * arc; s = ((s % lap) + lap) % lap;
  if (s < a) return [X0 + s, r, Math.PI / 2, lap];
  s -= a; if (s < arc) { const t = s / r; return [XF + Math.sin(t) * r, Math.cos(t) * r, Math.PI / 2 + t, lap]; }
  s -= arc; if (s < c) return [XF - s, -r, -Math.PI / 2, lap];
  s -= c; if (s < arc) { const t = s / r; return [XN - Math.sin(t) * r, -Math.cos(t) * r, -Math.PI / 2 + t, lap]; }
  s -= arc; return [XN + s, r, Math.PI / 2, lap];
}

export class Race extends Staged {
  constructor(app) {
    super(app, 'race', { radius: 330, replayLabel: 'Run the race again' }); this.range = 900; this.ready = false;
    app.monuments.whenReady('circus', (A, info) => this.setup(A, info)); setTimeout(() => { if (!this.ready) this.setup({}, {}); }, 30000);
  }
  setup(A) {
    if (this.ready) return;
    const app = this.app, mon = app.monuments, e = mon.sites.get('circus'), cs = e.cos, sn = e.sin, st = app.street;
    this.e = e; this.y = e.site.y + 0.02; this.pos.copy(mon.toWorld(e, [X0, 0, 20]));
    this.toW = (x, z) => [e.site.x + x * cs - z * sn, e.site.z + x * sn + z * cs]; this.hd = (h) => h - e.site.a;      // local heading (atan2(x, z) in local) to world yaw
    const ground = () => this.y;
    this.teams = TEAMS.map(([name, tint, dark], i) => {
      const horses = []; for (let h = 0; h < 4; h++) { const b = app.beasts.spawn(0, 0, 0, 'horse', { coat: COATS.horse[(i + h) % 4], ground, s: 0.98 }); if (b) { b.script = null; horses.push(b); } } if (horses.length === 4) app.beasts.hitch(horses, 'quadriga');
      const cg = new Geo(); cg.set(M.WOOD, 0x6b4a30); cg.box(-0.55, 0.55, -0.35, 0.55, 0.6, 0.45, ''); cg.set(M.STUCCO, tint); cg.lathe([[0.56, 0.6], [0.6, 1.05], [0.58, 1.12]], { segs: 8, a0: -0.2, a1: Math.PI + 0.2, cz: 0.05 });
      cg.set(M.WOOD, 0x5a4028); cg.tube([[0, 0.62, 0.4], [0, 0.82, 1.6], [0, 1.2, 3.0], [0, 1.33, 3.36]], 0.035, 5); cg.cyl(0, 0, 0, 0.03, 0.01, 4);
      cg.push().rotZ(Math.PI / 2); cg.cyl(0, -0.82, 0, 0.035, 1.64, 6, true, true); cg.pop();
      const car = meshFromGeo(cg); this.group.add(car);
      const wg = new Geo(); wg.set(M.WOOD, 0x5a4028); wg.push().rotZ(Math.PI / 2); wg.lathe([[0.3, -0.03], [0.34, -0.03], [0.34, 0.03], [0.3, 0.03]], { segs: 12 }); wg.cyl(0, -0.05, 0, 0.06, 0.1, 6, true, true); wg.pop(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; wg.tube([[0, 0, 0], [0, Math.sin(a) * 0.31, Math.cos(a) * 0.31]], 0.015, 3); }
      const wheels = [meshFromGeo(wg), meshFromGeo(wg)]; wheels.forEach((w) => this.group.add(w));
      const rg = new Geo(); rg.set(M.HIDE, 0x3a2a1e); rg.cyl(0, 0, 0, 0.008, 1, 4, false, false); const reins = [meshFromGeo(rg, false), meshFromGeo(rg, false)]; reins.forEach((r) => this.group.add(r));
      const look = { variant: 0, s: 0.97, tints: [0xc4946c, tint, dark, 0x2a1d14, 0x4a3424] }, crowd = st.crowds[0], row = crowd.alloc(); if (row >= 0) crowd.setTints(row, look.tints);
      return { name, horses, car, wheels, reins, row, crowd, s: -6 - i * 0.2, d: 2.5 + i * 3.4, v: 0, spin: 0, i, bias: [0.0, -0.4, -3.5, -9][i] };
    });
    const pg = new Geo(); pg.set(M.FOLIAGE, 0x7a8a3a); pg.tube([[0, 0, 0], [0.02, 0.6, 0], [0.14, 1.2, 0]], 0.014, 4); for (let k = 0; k < 9; k++) { const t = 0.25 + k * 0.1; pg.tri3([0.02 + t * 0.09, t, 0], [0.24, t + 0.15, 0.03], [0.03 + t * 0.1, t + 0.07, 0]); pg.tri3([0.02 + t * 0.09, t, 0], [0.03 + t * 0.1, t + 0.07, 0], [-0.18, t + 0.15, -0.03]); }
    this.palm = meshFromGeo(pg); this.group.add(this.palm); this.palm.visible = false;
    this.pose = { chest: [0, 0, 0], head: [0, 0], swingL: [0, 0, 0], swingR: [0, 0, 0], footL: [0, 0, 0, 0, 0], footR: [0, 0, 0, 0, 0] };
    this.laps = 2; this.ready = true; this.resetScene();
  }
  resetScene() { this.clock = 0; this.finished = false; this.winner = null; this.palm.visible = false; this.excite = 0.15; this.teams.forEach((t, i) => { t.s = -7 - (i % 2) * 0.4; t.d = 2.5 + i * 3.4; t.v = 0; t.done = false; t.rank = 0; }); this.placeAll(0); }
  reset() { if (this.ready) this.resetScene(); }
  setActive(on) { if (!this.ready) return; this.group.visible = on; for (const t of this.teams) for (const h of t.horses) h.hidden = !on; }
  idle(dt) { if (this.ready) this.placeAll(dt); }
  start() { if (!this.ready) { this.state = 'waiting'; return; } this.clock = 0; const a = this.app; if (a.ui) a.ui.setCaption('The last two laps', 4000); if (a.audio) a.audio.event('roar', this.pos); }
  run(dt) {
    if (!this.ready) return; this.clock += dt; const t = this.clock, lap = course(0, 6)[3], total = this.laps * lap + 7;
    const lead = Math.max(...this.teams.map((x) => x.s)), toGo = total - 7 - lead;
    for (const tm of this.teams) {
      // pace: flat out on the straights, checked at the posts; a little private rhythm for each team
      const p = course(tm.s, tm.d), turning = Math.abs(Math.abs(p[2]) - Math.PI / 2) > 0.02;
      let want = (turning ? 8.4 : 11.6) + Math.sin(t * 0.33 + tm.i * 1.9) * 0.5;
      if (!this.finished) {
        // keep the field where the story needs it: Green and Blue locked together, Green in front by half a length at the line
        const target = lead + tm.bias + (tm.i === 1 ? Math.sin(t * 0.25) * 2.2 * Math.min(1, toGo / 120) : 0) + (tm.i === 0 && toGo < 110 ? 0.9 : 0);
        if (tm.i > 0 || toGo < 110) want += Math.max(-2.2, Math.min(2.2, (target - tm.s) * 0.9)); else if (tm.i === 0) want += Math.max(-1.5, Math.min(1.5, (lead - 0.6 + Math.sin(t * 0.25 + 2) * 2 - tm.s) * 0.8));
      }
      if (t < 1.2) want = 0;
      if (tm.done) want = tm === this.winner ? (tm.s < tm.stopAt ? 2.2 : 0) : (tm.s < tm.stopAt ? 3 : 0);
      tm.v += Math.max(-4.5 * dt, Math.min(3.4 * dt, want - tm.v)); tm.s += tm.v * dt;
      // the inside line is shortest: whoever leads takes it, the rest file out beside or behind
      const ahead = this.teams.filter((o) => o !== tm && o.s > tm.s - 5 && o.s < tm.s + 9 && o.d < tm.d + 0.1).length, wantD = 2.6 + (tm.done ? tm.i : this.teams.filter((o) => o !== tm && Math.abs(o.s - tm.s) < 8 && (o.s > tm.s || (Math.abs(o.s - tm.s) < 0.01 && o.i < tm.i))).length) * 3.3;
      tm.d += Math.max(-1.6 * dt, Math.min(1.6 * dt, wantD - tm.d));
      if (!tm.done && tm.s >= total - 7) { tm.done = true; tm.rank = this.teams.filter((o) => o.done).length; if (tm.rank === 1) { this.winner = tm; tm.stopAt = total - 7 + lap + 30; const a = this.app; if (a.ui) a.ui.setCaption(`${tm.name} takes it on the line`, 5000); if (a.audio) a.audio.event('roar', this.pos); } else tm.stopAt = total - 7 + lap * 0.55 + tm.rank * 16; }
    }
    if (this.teams.every((x) => x.done) && !this.finished) this.finished = true;
    this.excite = this.finished ? Math.max(0.2, this.excite - dt * 0.05) : Math.min(1, 0.45 + (1 - Math.min(1, toGo / 400)) * 0.6);
    if (this.finished && this.winner.v < 0.1 && this.state !== 'aftermath') { this.state = 'aftermath'; this.palm.visible = true; }
    this.placeAll(dt);
  }
  placeAll(dt) {
    const cam = this.app.camera.position, own = cam.distanceTo(this.pos) < 520 && this.app.camera.position.distanceTo(new THREE.Vector3(572, 15, 255)) > cam.distanceTo(this.pos);
    let leadTeam = this.teams[0]; for (const t of this.teams) if (t.s > leadTeam.s) leadTeam = t;
    if (own) { GU.uCrowd.value.y += (this.excite - GU.uCrowd.value.y) * Math.min(1, dt * 2 + 0.01); const lp = course(leadTeam.s, leadTeam.d), w = this.toW(lp[0], lp[1]); GU.uCrowdF.value.set(w[0], w[1], 150); }
    const st = this.app.street, P = this.pose;
    for (const tm of this.teams) {
      const p = course(tm.s, tm.d), w = this.toW(p[0], p[1]), yaw = this.hd(p[2]), fx = Math.sin(yaw), fz = Math.cos(yaw), lx = fz, lz = -fx;
      tm.horses.forEach((h, k) => { const off = (k - 1.5) * 0.78, tx = w[0] + lx * off + fx * 2.9, tz = w[1] + lz * off + fz * 2.9, g = h.g; g.step(dt || 0.001, tm.v, yaw, 6); g.x += (tx - g.x) * 0.6; g.z += (tz - g.z) * 0.6; g.strain = Math.min(1, tm.v / 11); });
      tm.car.position.set(w[0], this.y, w[1]); tm.car.rotation.set(0, yaw, 0); tm.spin += tm.v * (dt || 0) / 0.34;
      tm.wheels.forEach((wm, k) => { const sg = k ? -1 : 1; wm.position.set(w[0] + lx * 0.82 * sg, this.y + 0.34, w[1] + lz * 0.82 * sg); wm.rotation.set(tm.spin, yaw, 0, 'YXZ'); });
      // driver: braced, leaning into the reins tied round his waist
      if (tm.row >= 0) {
        const lean = 0.18 + 0.25 * Math.min(1, tm.v / 11), sway = Math.sin(this.clock * 6 + tm.i) * 0.02 * Math.min(1, tm.v / 6);
        P.x = w[0] + fx * 0.02 + lx * sway; P.z = w[1] + fz * 0.02 + lz * sway; P.y = this.y + 0.6 + 0.86; P.yaw = yaw; P.s = 0.97; P.lean = lean; P.twist = 0; P.roll = 0; P.sit = false; P.chest[0] = 0.15; P.head[0] = -0.2;
        for (let i = 0; i < 2; i++) { const sg = i ? -1 : 1, f = i ? P.footR : P.footL; f[0] = w[0] + lx * 0.16 * sg + fx * (i ? -0.14 : 0.16); f[1] = this.y + 0.6; f[2] = w[1] + lz * 0.16 * sg + fz * (i ? -0.14 : 0.16); f[3] = 0; f[4] = yaw; }
        const hy = this.y + 1.75, whip = tm.v > 9 && Math.sin(this.clock * 3 + tm.i * 2) > 0.6;
        P.armL = [w[0] + lx * 0.2 + fx * 0.62, hy, w[1] + lz * 0.2 + fz * 0.62]; P.armR = whip ? [w[0] - lx * 0.3 + fx * 0.3, hy + 0.7, w[1] - lz * 0.3 + fz * 0.3] : [w[0] - lx * 0.2 + fx * 0.62, hy, w[1] - lz * 0.2 + fz * 0.62];
        solveHuman(tm.crowd.bones, tm.crowd.offset(tm.row), P); if (this.active) st.extra[0].push(tm.row);
        tm.reins.forEach((r, k) => { const h = tm.horses[k ? 3 : 0]; if (h) { stretch(r, k ? P.armR : P.armL, h.attach.bit); } });
        if (this.palm.visible && tm === this.winner) { this.palm.position.set(P.armR[0], P.armR[1], P.armR[2]); }
      }
    }
  }
}
