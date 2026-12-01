// The Forum: a speaker on the Rostra and his shifting audience; others cross the square behind them.
import * as THREE from 'three';
import { Staged, meshFromGeo, moveTo, stretch } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { RNG, wrapAngle } from '../core/util.js';
import { makeLook } from '../people/looks.js';
import { amphora } from '../monuments/kit3.js';

// ---- Forum: a speaker on the Rostra, listeners who come and go, others crossing behind them ----
export class ForumScene extends Staged {
  constructor(app) {
    super(app, 'orator', { radius: 110, replayLabel: 'Hear him again' }); this.range = 420; this.ready = false;
    app.monuments.whenReady('forum', (A) => this.setup(A)); setTimeout(() => { if (!this.ready) this.setup({}); }, 30000);
  }
  setup(A) {
    if (this.ready) return; const app = this.app, mon = app.monuments, e = mon.sites.get('forum'), W = (p) => mon.toWorld(e, p), st = app.street, r = new RNG(11);
    const ros = A.rostra || W([-80, 3.5, 0]), cc = A.crowdCentre || W([-66, 0, 0]), ca = A.crossA || W([-44, 0, -23]), cb = A.crossB || W([-40, 0, 23]);
    this.ros = ros; this.cc = cc; this.pos.copy(cc); this.fy = e.site.y;
    const out = new THREE.Vector3(cc.x - ros.x, 0, cc.z - ros.z).normalize(), side = new THREE.Vector3(-out.z, 0, out.x); this.out = out; this.side = side;
    const gnd = (x, z, y) => app.world.groundY(x, z, y === undefined ? this.fy + 1 : Math.min(y, this.fy + 1.2));
    this.speaker = st.spawnActor(ros.x + out.x * 0.6, ros.z + out.z * 0.6, Math.atan2(out.x, out.z), makeLook(r, 'official'), () => ros.y);
    if (!this.speaker) { this.dead = true; return; }
    this.speaker.script = (w, dt) => { const g = w.g, t = this.t, on = this.state === 'running' && this.day;
      g.step(dt, 0, Math.atan2(out.x, out.z) + (on ? Math.sin(t * 0.31) * 0.5 : 0));
      g.hold = on ? { R: [1.5 + Math.sin(t * 1.7) * 0.5, 0.5 + 0.4 * Math.sin(t * 2.3 + 1), 0.25 + 0.15 * Math.sin(t * 0.9)], L: [0.5, 1.2, 0.02] } : { L: [0.5, 1.2, 0.02] }; g.chestPitch = on ? -0.06 : 0; };
    this.crowd = [];
    for (let i = 0; i < 46; i++) {
      const ring = 3.5 + Math.sqrt(r.f()) * 9.5, a = (r.f() - 0.5) * 2.1, x = ros.x + out.x * (ring * Math.cos(a) + 1.5) + side.x * ring * Math.sin(a), z = ros.z + out.z * (ring * Math.cos(a) + 1.5) + side.z * ring * Math.sin(a);
      const w = st.spawnActor(x, z, 0, makeLook(r, r.weighted(['man', 'official', 'elder', 'woman', 'worker'], [5, 3, 2, 1, 3])), gnd); if (!w) break;
      const m = { w, hx: x, hz: z, x, z, mode: 'listen', timer: r.range(15, 140), ph: r.f() * 9, outer: ring > 9 }; this.crowd.push(m);
      w.script = (ww, dt) => this.listener(m, dt);
    }
    this.cross = [];
    for (let i = 0; i < 12; i++) {
      const s = i % 2 ? 1 : -1, a = s > 0 ? ca : cb, b = s > 0 ? cb : ca, off = 4 + r.f() * 26, t0 = r.f();
      const from = [a.x + out.x * off, a.z + out.z * off], to = [b.x + out.x * off, b.z + out.z * off];
      const w = st.spawnActor(from[0] + (to[0] - from[0]) * t0, from[1] + (to[1] - from[1]) * t0, 0, makeLook(r), gnd); if (!w) break;
      const c = { w, from, to, dirn: 1 }; this.cross.push(c);
      w.script = (ww, dt) => { const tg = c.dirn > 0 ? c.to : c.from; if (moveTo(ww, tg[0], tg[1], dt, ww.speed, 0.6)) c.dirn = -c.dirn; };
    }
    this.day = true; this.ready = true;
  }
  listener(m, dt) {
    const g = m.w.g, ros = this.ros; m.timer -= dt;
    const faceS = Math.atan2(ros.x - g.x, ros.z - g.z);
    if (m.mode === 'listen') {
      moveTo(m.w, m.x, m.z, dt, 0.9, 0.2, faceS + Math.sin(this.t * 0.2 + m.ph) * 0.15); g.headPitch = -0.12; g.headYaw = Math.sin(this.t * 0.37 + m.ph) * 0.2;
      g.hold = this.state === 'running' && Math.sin(this.t * 0.6 + m.ph) > 0.93 ? { R: [2.3, 0.4, 0.2] } : null;
      if (m.timer < 0 && m.outer) { m.mode = 'leave'; const s = this.side, k = Math.random() < 0.5 ? 1 : -1; m.lx = m.hx + s.x * 30 * k + this.out.x * 12; m.lz = m.hz + s.z * 30 * k + this.out.z * 12; }
      else if (m.timer < 0) { m.timer = 20 + Math.random() * 80; m.x = m.hx + (Math.random() - 0.5) * 0.8; m.z = m.hz + (Math.random() - 0.5) * 0.8; }   // shift a little
    } else if (m.mode === 'leave') { g.hold = null; if (moveTo(m.w, m.lx, m.lz, dt, m.w.speed, 0.5)) { m.mode = 'wait'; m.timer = 5 + Math.random() * 25; } }
    else if (m.mode === 'wait') { g.step(dt, 0, g.yaw); if (m.timer < 0) m.mode = 'return'; }
    else if (moveTo(m.w, m.hx, m.hz, dt, m.w.speed, 0.3)) { m.mode = 'listen'; m.timer = 40 + Math.random() * 120; m.x = m.hx; m.z = m.hz; }
  }
  setActive(on) { if (!this.ready) return; const h = this.app.clock.hour; this.day = h > 6 && h < 18.8; const vis = on && this.day; this.speaker.hidden = !vis; for (const m of this.crowd) m.w.hidden = !vis; for (const c of this.cross) c.w.hidden = !on || h < 5.5 || h > 20.5; }
  start() { const a = this.app; if (a.ui && this.day) a.ui.setCaption('A speaker on the Rostra; the square goes about its business', 5000); if (a.audio) a.audio.event('speech', this.ros); }
  run() {}
}

