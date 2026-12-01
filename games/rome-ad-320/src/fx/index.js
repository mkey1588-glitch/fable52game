// Ambient effects: smoke, dust, flame, water jets, rain at the ground, birds, small life. (Owner: effects.)
// The interface other systems call; every call is safe at any time, with any arguments:
//   app.fx.burst(kind, pos, opts)     one-off puff or spray at pos (Vector3 or [x, y, z])
//       kind: 'dust' | 'sand' | 'splash' | 'sparks' | 'smokepuff' | 'flour' | 'chips' | 'spray' | 'feathers' | 'leaves'
//       opts: { n: amount 0..1, dir: [x, y, z], speed, size, color }
//   const h = app.fx.source(kind, pos, opts)   continuous: 'smoke' | 'steam' | 'flame' | 'torch' | 'embers' | 'jet' | 'drip' | 'dust' | 'incense' | 'flies'
//       opts: { s: size, dir: [x, y, z], h: fall of a jet or drip, speed, color, inside }
//       h.pos (Vector3, may be moved every frame), h.rate (0..1), h.stop()
//   app.fx.scare(pos, radius)         birds within radius of pos take off
// Sources listed by the close-detail cells and monuments (app.local.fx) are picked up automatically, and so are
// their 'perch' entries (pigeons settle there).
//
// How it is put together (all in this folder):
//   pool.js, kinds.js, glsl.js    stateless GPU particles: three pools, one draw call each - puffs (puff_glsl.js: smoke,
//                                 steam, dust, mist), bits (bit_glsl.js: sparks, drops, grains, chips, leaves, feathers,
//                                 flies, fireflies) and rings flat on a surface (ring_glsl.js: ripples, foam, crowns)
//   sources.js, emitters.js, emit_*.js, bursts.js    what feeds the pools
//   flame.js, jet.js (batch.js)   flames and water jets: instanced cards and ribbons
//   rain.js                       splashes where rain lands, run-off from the eaves
//   columns.js                    the smoke of the whole city seen from the air
//   birds.js, pigeons.js, pigeon_fly.js, air_birds.js, low_birds.js    pigeons, kites, swifts, swallows, sparrows
//   life.js                       flies, midges, fireflies
//   heights.js, heights_src.js    how high things stand (shadow line for the smoke, clear air for the birds)
import * as THREE from 'three';
import { GU } from '../render/materials.js';
import { FXU, probeVertexAtmos } from './glsl.js';
import { noiseTexture } from './noise.js';
import { kindTexture } from './kinds.js';
import { Pool } from './pool.js';
import { fxMaterial } from './material.js';
import { puffVert, puffFrag } from './puff_glsl.js';
import { bitVert, bitFrag } from './bit_glsl.js';
import { ringVert, ringFrag } from './ring_glsl.js';
import { Flames } from './flame.js';
import { Jets } from './jet.js';
import { Rain } from './rain.js';
import { Columns } from './columns.js';
import { Birds } from './birds.js';
import { Life } from './life.js';
import { Pigeons } from './pigeons.js';
import { Kites, Swifts } from './air_birds.js';
import { Swallows, Sparrows } from './low_birds.js';
import { Sources } from './sources.js';
import { Heights } from './heights.js';
import { underRoof } from './heights_src.js';
import { burst } from './bursts.js';

const WRAP = 2048;                                   // seconds after which the effect clock is set back
const _v = new THREE.Vector3();

export class Fx {
  constructor(app) {
    this.app = app; this.base = app.clock ? app.clock.time : 0; this.t = 0; this.parts = [];
    this.cam = new THREE.Vector3(); this.wind = [0, 0, 0];
    FXU.uFxNoise.value = noiseTexture(); FXU.uFxKinds.value = kindTexture();
    const va = this.vatmos = probeVertexAtmos(app.renderer);
    this.puff = new Pool(6144, fxMaterial(va, puffVert, puffFrag), 24);
    this.ring = new Pool(1024, fxMaterial(va, ringVert, ringFrag), 21);
    this.bit = new Pool(6144, fxMaterial(va, bitVert, bitFrag), 26);
    this.pools = [this.ring, this.puff, this.bit];
    for (const p of this.pools) app.scene.add(p.mesh);
    this.heights = new Heights(app);
    this.flames = new Flames(this); this.jets = new Jets(this);
    this.sources = new Sources(this);
    this.parts.push(this.rain = new Rain(this), this.columns = new Columns(this), this.birds = new Birds(this), this.life = new Life(this));
    this.birds.kinds.push(new Pigeons(this.birds), new Kites(this.birds), new Swifts(this.birds), new Swallows(this.birds), new Sparrows(this.birds));
    app.engine.useAfter();
  }
  burst(kind, pos, opts) { try { burst(this, kind, pos, opts || {}); } catch (e) { this._warn(e); } }
  source(kind, pos, opts) {
    try { return this.sources.add(kind, pos, opts || {}); } catch (e) { this._warn(e); return { pos: new THREE.Vector3(), rate: 1, stop() {} }; }
  }
  scare(pos, radius) {
    try { if (pos) { const v = pos.isVector3 ? pos : _v.set(+pos[0] || 0, +pos[1] || 0, +pos[2] || 0); this.birds.scare(v.x, v.y, v.z, radius > 0 ? +radius : 8); } } catch (e) { this._warn(e); }
  }
  // World height above (x, z) from which the sun (or moon) is seen; a point below it is in shadow.
  shadeAt(x, y, z) { return this.heights.shadeY(x, z); }
  indoor(x, y, z) { const plan = this.app.plan; return !!(plan && plan.lotAt) && underRoof(plan, x, y, z); }
  _warn(e) { if (!this.warned) { this.warned = true; console.error('fx:', e); } }
  // Light on a white surface from above and below, the light's direction in view space, the mean wind.
  _frame(dt, app) {
    const sky = app.sky, cam = app.camera, night = sky ? sky.night : 0;
    this.cam.copy(cam.position);
    if (sky) {
      const sa = sky.skyAmb || sky.fogColor, ga = sky.groundAmb || sky.fogColor;
      const f = sky.fogColor, S = FXU.uFxSky.value.setRGB(f.r * 0.72 + sa.r * 0.2, f.g * 0.72 + sa.g * 0.2, f.b * 0.72 + sa.b * 0.2), kd = 1.7 * (1 - night), kn = 0.5 * night;
      FXU.uFxGnd.value.setRGB(ga.r * kd + S.r * kn, ga.g * kd + S.g * kn, ga.b * kd + S.b * kn);
    }
    FXU.uFxSunV.value.copy(GU.uSunDir.value).transformDirection(cam.matrixWorldInverse);
    FXU.uFxUpV.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse);
    const w = GU.uWind.value, k = 1 - Math.exp(-dt * 0.7), sp = w.z * 0.96;         // mean of the gusts (see world/wind.js)
    _v.set(w.x * sp, 0, w.y * sp); FXU.uFxWind.value.lerp(_v, k);
  }
  update(dt, app) {
    try {
      this.t = app.clock.time - this.base;
      if (this.t > WRAP) { this.base += WRAP; this.t -= WRAP; for (const p of this.pools) p.rebase(WRAP); }
      FXU.uFxT.value = this.t;
      for (const p of this.pools) { p.now = this.t; p.dt = dt; }
      this._frame(dt, app);
      if (app.controls.altitude() < 600) this.heights.want(this.cam.x, this.cam.z, 110);
      this.heights.step();
      this.flames.begin(); this.jets.begin();
      this.sources.update(dt, app);
      this.flames.end(); this.jets.end();
      for (const s of this.parts) s.update(dt, app);
      for (const p of this.pools) p.flush();
    } catch (e) { this._warn(e); }
  }
}
