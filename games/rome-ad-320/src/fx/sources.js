// Continuous sources: the handles returned by fx.source() and the ones made for the entries of app.local.fx.
// A source emits only while the visitor is within its range; the rate thins out over the far half of it.
// Smoke that would cover the view several times over (many sources at arm's length) is thinned out as a whole:
// each emitter states how much screen its particles cover (cov: screens x m2 per unit of rate at size 1).
import * as THREE from 'three';
import { windAt } from '../world/wind.js';
import { EMITTERS } from './emitters.js';
import { dirOf } from './emit_util.js';

const inert = () => ({ pos: new THREE.Vector3(), rate: 1, stop() {} });
const SCREENS = 5;                                   // layers of smoke over the whole view that are worth their cost

export class Sources {
  constructor(fx) { this.fx = fx; this.list = []; this.auto = new Map(); this.version = -1; this.tick = 0; this.thin = 1; this.fwd = new THREE.Vector3(); }
  add(kind, pos, opts) {
    if (!pos || !Object.hasOwn(EMITTERS, kind)) return inert();
    const def = EMITTERS[kind];
    const p = new THREE.Vector3(); if (pos.isVector3) p.copy(pos); else p.set(+pos[0] || 0, +pos[1] || 0, +pos[2] || 0);
    const list = this.list;
    const e = { pos: p, rate: 1, stop() { e._dead = true; },
      _def: def, _s: opts.s > 0 ? +opts.s : 1, _h: opts.h, _speed: opts.speed, _color: opts.color, _inside: opts.inside,
      _dir: dirOf(opts.dir), _acc: Math.random(), _prev: p.clone(),
      _expo: 1, _shadeY: this.fx.shadeAt(p.x, p.y, p.z), _lod: 0, _dead: false, _n: list.length };
    if (def.init) def.init(this.fx, e);
    list.push(e); return e;
  }
  // Follow app.local.fx: new entries get a source, vanished ones are stopped.
  sync(local) {
    this.version = local.version;
    for (const e of this.auto.values()) e._seen = false;
    for (const f of local.fx) {
      if (!f || !Object.hasOwn(EMITTERS, f.k)) continue;
      const key = f.k + '|' + Math.round(f.x * 100) + '|' + Math.round(f.y * 100) + '|' + Math.round(f.z * 100);
      let e = this.auto.get(key);
      if (!e) { e = this.add(f.k, [f.x, f.y, f.z], f); this.auto.set(key, e); }
      e._seen = true;
    }
    for (const [key, e] of this.auto) if (!e._seen) { e.stop(); this.auto.delete(key); }
  }
  update(dt, app) {
    const fx = this.fx, list = this.list, cam = fx.cam, time = app.clock.time, fw = app.camera.getWorldDirection(this.fwd), thin = this.thin;
    if (app.local && app.local.version !== this.version) this.sync(app.local);
    this.tick++; let cover = 0;
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i], def = e._def;
      if (e._dead) { list[i] = list[list.length - 1]; list.pop(); continue; }
      const p = e.pos, d = Math.hypot(p.x - cam.x, p.y - cam.y, p.z - cam.z);
      const lod = e._lod = Math.max(0, Math.min(1, 2 - 2 * d / def.range));
      if (lod > 0 && (this.tick + e._n) % 45 === 0) e._shadeY = fx.shadeAt(p.x, p.y, p.z);
      if (def.frame) def.frame(fx, e, dt, lod);
      let rate = Math.max(0, Math.min(1, e.rate)) * lod * (def.rateOf ? def.rateOf(fx, e) : def.rate);
      if (def.cov && rate > 0 && (d < 6 || (p.x - cam.x) * fw.x + (p.y - cam.y) * fw.y + (p.z - cam.z) * fw.z > 0)) { cover += rate * def.cov * e._s * e._s / Math.max(d * d, 4); rate *= thin; }
      if (rate > 0) {
        e._acc += rate * dt;
        if (e._acc >= 1) {
          const w = windAt(p.x, p.z, time, fx.wind), n = Math.min(12, Math.floor(e._acc)), q = e._prev;
          e._acc -= Math.floor(e._acc);
          for (const pool of fx.pools) { pool.wx = w[0] * e._expo; pool.wz = w[2] * e._expo; pool.e1 = 0; pool.e2 = e._shadeY; pool.e3 = 0; pool.delay = 0; }
          for (let k = 0; k < n; k++) { const u = (k + Math.random()) / n; def.emit(fx, e, q.x + (p.x - q.x) * u, q.y + (p.y - q.y) * u, q.z + (p.z - q.z) * u); }
        }
      }
      e._prev.copy(p);
    }
    this.thin += (Math.min(1, SCREENS / Math.max(cover, 1e-3)) - thin) * Math.min(1, dt * 2);
  }
}
