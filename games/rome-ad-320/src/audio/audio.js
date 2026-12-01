// Sound of the city, all synthesised (no samples, no files). This is the interface the rest of the app calls
// (docs/V2.md section 6); the work is done by the modules beside it:
//   worker.js + catalog.js + syn_*.js  every sound, rendered off the main thread by pure synthesis code
//   engine.js, mixer.js, channels.js   context, buses, reverb, limiter, the pool of located voices
//   place.js    where the listener stands: reverberation of the space, walls between source and ear
//   beds.js     wind, the hum of the city, the wash of rain, the river: wide beds shaped live
//   walkers.js  footfalls and hooves from the gaits, talk where people stand together
//   spots.js    trades at work spots, sellers' cries, taverns, fountains and fires (app.local)
//   venues.js   the crowds of arena and circus, the river bank, rain where it falls, thunder
//   life.js     birds by the hour, beasts, far sounds, someone upstairs, insects and frogs
//   adapt.js    what the staged scenes are doing, turned into sound
// Nothing exists until toggle() is first called (browsers want a gesture); while off, update() returns at once.
import * as THREE from 'three';
import { Engine } from './engine.js';
import { MIX, EVENTS, EMITTERS } from './table.js';
import { Place } from './place.js';
import { Beds } from './beds.js';
import { Walkers } from './walkers.js';
import { Spots } from './spots.js';
import { Venues } from './venues.js';
import { Life } from './life.js';
import { Adapt } from './adapt.js';

export class Audio {
  constructor(app) {
    this.app = app; this.enabled = false; this.ctx = null; this.indoor = 0; this.eng = null; this.parts = []; this.cpu = { sum: 0, n: 0, max: 0 }; this.fwd = new THREE.Vector3(); this.time = 0; this.spoke = -99; this.ext = {}; this.tick = 0;
    if (typeof window !== 'undefined') window.__audioProbe = () => this.probe();
  }
  toggle() {
    if (!this.ctx) { try { this.init(); } catch (e) { console.warn('sound is not available here:', e.message || e); this.ctx = null; return; } }
    this.enabled = !this.enabled; const c = this.ctx; clearTimeout(this.sleep);
    if (this.enabled) c.resume(); else this.sleep = setTimeout(() => { if (!this.enabled) c.suspend(); }, 700);
    this.eng.mx.fade(this.enabled, c.currentTime);
  }
  init() {
    const AC = window.AudioContext || window.webkitAudioContext; this.ctx = new AC({ latencyHint: 'interactive' }); this.eng = new Engine(this.ctx);
    this.place = new Place(); this.eng.occ = (p, d) => this.place.occ(p, d); this.beds = new Beds(this.eng); this.parts = [this.place, this.beds, new Walkers(this.eng), (this.spots = new Spots(this.eng)), (this.venues = new Venues(this.eng)), new Life(this.eng), new Adapt(this.eng)];
  }
  // ---- one-shots ------------------------------------------------------------------------------------------
  // name: see docs/V2.md section 6. opts: { gain, pitch, delay }. Unknown names are ignored.
  event(name, pos, opts = {}) {
    if (!this.enabled || !pos) return; const E = this.eng, g = opts.gain ?? 1, rate = opts.pitch, delay = opts.delay || 0;
    if (name === 'speech') { E.fire('oration', pos, { g, rate, delay, late: 3 }); this.spoke = this.time; return; }      // a speaker begins; while his scene runs he goes on (adapt.js)
    if (name === 'thunder') { E.fire(opts.far ? 'thunder_far' : 'thunder_near', pos, { g, delay }); return; }
    const def = EVENTS[name]; if (!def) return;
    if (typeof def === 'string') E.fire(def, pos, { g, rate, delay });
    else for (const [s, k, t, x] of def) E.fire(s, pos, { g: g * k, rate, delay: delay + t, ...x });
  }
  // a footfall: surface stone | earth | wood | sand | water (or nail: hobnailed boots); weight about 1 for a grown walker
  step(pos, surface = 'stone', weight = 1) {
    if (!this.enabled) return; const n = 'step_' + surface;
    this.eng.fire(MIX[n] ? n : 'step_stone', pos, { g: 0.55 + 0.45 * weight, rate: 1.12 - 0.14 * weight + 0.06 * (Math.random() - 0.5), quiet: true });
  }
  // a lasting located source: { pos: Vector3 (move it freely), gain, stop() }. opts: { gain, pitch, variant }
  emitter(kind, pos, opts = {}) {
    const p = new THREE.Vector3(); if (pos) { if (pos.x !== undefined) p.copy(pos); else p.set(pos[0], pos[1], pos[2]); }
    this.ext[kind] = true; const name = EMITTERS[kind] || (MIX[kind] ? kind : null), h = { pos: p, gain: opts.gain ?? 1, stop() { this.dead = true; if (this.h) this.h.stop(); } };
    if (!name) return h;
    if (!this.pendingEmitters) this.pendingEmitters = []; else if (this.pendingEmitters.length > 64) this.pendingEmitters = this.pendingEmitters.filter((e) => !e[0].dead);
    this.pendingEmitters.push([h, name, opts]); return h;
  }
  // ---- first-generation calls, kept working ----------------------------------------------------------------
  burst(pos, o = {}) { if (!this.enabled) return; const f = o.f || 900; this.eng.fire(f < 320 ? 'thud' : f < 1400 ? 'mallet' : o.dur > 1 ? 'gust' : 'crack', pos, { g: Math.min(1.5, (o.gain || 0.5) * 1.2), delay: o.delay || 0, ref: o.ref }); }
  tone(pos, o) { if (!this.enabled) return; this.eng.fire(o.f > 2000 ? 'sparrow' : o.f > 700 ? 'bell' : 'drum', pos, { g: Math.min(1.5, (o.gain || 0.2) * 2.5), delay: o.delay || 0, ref: o.ref }); }
  speech(pos, n = 6, gain = 0.16, pitch = 1) { if (!this.enabled) return; this.eng.fire(pitch > 1.1 ? 'speech_f' : 'speech_m', pos, { g: Math.min(2, gain * 6), len: n > 8 ? undefined : Math.max(0.5, n * 0.22) }); }
  oar(b) { if (!this.enabled) return; this.eng.fire('oar', [b.x, 0.3, b.z], { g: 1, rate: 0.97 + 0.06 * Math.random(), quiet: true }); }
  // ---- every frame ---------------------------------------------------------------------------------------------
  update(dt, app) {
    if (!this.enabled) return; const t0 = performance.now(), E = this.eng, cam = app.camera; this.time += dt;
    cam.getWorldDirection(this.fwd);
    if (this.pendingEmitters) { for (const [h, name, o] of this.pendingEmitters) if (!h.dead) { if (name[0] === '>') this.spots.pattern(h, name.slice(1)); else { h.h = E.loop(name, h.pos, { g: h.gain, rate: o.pitch, v: o.variant }); h.h.ext = h; } } this.pendingEmitters = null; }
    for (const l of E.loops) if (l.ext) l.gain = l.ext.gain;
    if ((this.tick = (this.tick + 1) % 8) === 0) { const P = cam.position, pl = this.place;                 // walls between the listener and each lasting source
      for (const l of E.loops) { const q = l.pos, x = q.x ?? q[0], y = q.y ?? q[1], z = q.z ?? q[2]; l.occ = l.o.occ ?? Math.min(l.o.occMax ?? 1, pl.occ([x, y, z], Math.hypot(x - P.x, y - P.y, z - P.z))); } }
    let t1 = t0; for (const p of this.parts) { p.update(dt, app, this); const t2 = performance.now(); p.ms = (p.ms || 0) + t2 - t1; t1 = t2; }
    this.voices = E.update(cam.position, this.fwd) + this.beds.n;
    const ms = performance.now() - t0, c = this.cpu; c.sum += ms; c.n++; if (ms > c.max) c.max = ms;
  }
  // ---- for tests: what is sounding, measured ----------------------------------------------------------------
  probe() {
    if (!this.eng) return { running: false, voices: 0, peak: 0, rms: {}, reverb: {}, indoor: 0, lastEvents: [] };
    const E = this.eng, m = E.mx.probe(), c = this.cpu, out = { running: this.enabled && this.ctx.state === 'running', voices: this.voices || 0, peak: m.peak, rms: m.rms, left: m.left, right: m.right, centroid: m.centroid, reduction: m.reduction,
      reverb: Object.fromEntries(Object.entries(E.mx.space).map(([k, s]) => [k, +s.w.toFixed(2)])), indoor: +this.indoor.toFixed(2), lastEvents: E.log.slice(-12),
      cpu: { mean: +(c.sum / Math.max(1, c.n)).toFixed(3), max: +c.max.toFixed(2), frames: c.n, parts: Object.fromEntries(this.parts.map((p) => { const v = +((p.ms || 0) / Math.max(1, c.n)).toFixed(3); p.ms = 0; return [p.constructor.name, v]; })) }, bank: E.bank.stats(), stolen: E.ch.stolen, dropped: E.ch.dropped, channels: E.ch.list.length, loops: E.loops.size, time: +this.ctx.currentTime.toFixed(2) };
    for (const p of this.parts) if (p.probe) Object.assign(out, p.probe());
    c.sum = 0; c.n = 0; c.max = 0; return out;
  }
}
