// The sound engine behind app.audio: context, mixer, bank and voices, and the three ways of making a sound -
// fire (a one-shot at a place), loop (a lasting located texture) and the listener that hears them.
import { Mixer, SPACE_KINDS } from './mixer.js';
import { Bank } from './bank.js';
import { Channels, atten } from './channels.js';
import { MIX } from './table.js';

const xyz = (p, out) => { if (p.x !== undefined) { out[0] = p.x; out[1] = p.y; out[2] = p.z; } else { out[0] = p[0]; out[1] = p[1]; out[2] = p[2]; } return out; };

export class Engine {
  constructor(c) {
    this.c = c; this.mx = new Mixer(c); this.ch = new Channels(c, this.mx, 40);
    this.bank = new Bank(c, (kind, l, r) => { this.irs.push([kind, l, r]); });
    this.irs = []; this.irWait = 0; for (const k of SPACE_KINDS) this.bank.ir(k, c.sampleRate); this.L = [0, 0, 0]; this.F = [0, 0, -1]; this.log = []; this.loops = new Set(); this.occ = null;   // occ: (pos) => 0..1, set by the space prober
    this.tmp = [0, 0, 0]; this.tmp2 = [0, 0, 0];
  }
  // One-shot. o: { g (gain factor), rate, delay, v (variant), occ, lpf, len, off, fade, tail, bus, ref, wet, late }. Returns the channel or null.
  fire(name, pos, o = {}) {
    const M = MIX[name]; if (!M) return null;
    const p = xyz(pos, this.tmp), d = this.ch.dist(p), ref = o.ref || M.ref, roll = M.roll ?? 1, g = M.g * (o.g ?? 1);
    if (g * atten(d, ref, roll) < 0.0006) return null;                       // too far to be heard: not even rendered
    const buf = this.bank.get(name, o.v), now = this.c.currentTime;
    if (!buf) {                                                              // not rendered yet: it is on its way; play it late if that still makes sense
      const late = o.late ?? M.late ?? 0.25, due = now + (o.delay || 0) + late, q = [p[0], p[1], p[2]];
      this.bank.when(name, () => { const t = this.c.currentTime; if (t < due) this.fire(name, q, { ...o, delay: Math.max(0, (o.delay || 0) - (t - now)), late: 0 }); });
      return null;
    }
    const occ = o.occ ?? (this.occ ? this.occ(p, d) : 0);
    const ch = this.ch.play(buf, { pos: p, g, rate: o.rate, ref, roll, bus: o.bus || M.bus, wet: o.wet ?? M.wet, lpf: o.lpf, occ, at: now + (o.delay || 0), len: o.len, off: o.off, fade: o.fade, tail: o.tail, name });
    if (ch && !o.quiet) { this.log.push([name, +now.toFixed(2), Math.round(d)]); if (this.log.length > 24) this.log.shift(); }
    return ch;
  }
  // Lasting located texture: { pos (Vector3 or [x, y, z], may be moved), gain, stop() }. Starts when its sound is ready.
  loop(name, pos, o = {}) {
    const M = MIX[name] || MIX.fountain, h = { name, pos, gain: o.g ?? 1, ch: null, dead: false, occ: 0, o, rate: o.rate || 1, stop: () => { h.dead = true; } };
    this.loops.add(h); this.bank.want(name, 5); h.M = M; return h;
  }
  // every frame: listener, lasting voices, the convolvers as their impulse responses arrive
  update(cam, fwd) {
    const c = this.c, L = c.listener, now = c.currentTime, P = this.L, F = this.F;
    if (cam.x !== P[0] || cam.y !== P[1] || cam.z !== P[2]) { P[0] = cam.x; P[1] = cam.y; P[2] = cam.z; if (L.positionX) { L.positionX.value = cam.x; L.positionY.value = cam.y; L.positionZ.value = cam.z; } else L.setPosition(cam.x, cam.y, cam.z); }
    if (fwd.x !== F[0] || fwd.y !== F[1] || fwd.z !== F[2]) { F[0] = fwd.x; F[1] = fwd.y; F[2] = fwd.z; if (L.forwardX) { L.forwardX.value = fwd.x; L.forwardY.value = fwd.y; L.forwardZ.value = fwd.z; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; } else L.setOrientation(fwd.x, fwd.y, fwd.z, 0, 1, 0); }
    for (const h of this.loops) {
      if (h.dead) { if (h.ch && h.ch.busy && h.ch.src === h.src) this.ch.stop(h.ch, h.o.fadeOut || 0.4); this.loops.delete(h); continue; }
      const M = h.M, hp = xyz(h.pos, this.tmp2), d = this.ch.dist(hp), aud = M.g * h.gain * atten(d, h.o.ref || M.ref, M.roll ?? 1);
      if (h.ch && (!h.ch.busy || h.ch.src !== h.src)) h.ch = null;                                  // its channel was taken for something louder
      if (!h.ch) {
        if (aud < 0.002) continue; const buf = this.bank.get(h.name, h.o.v); if (!buf) continue;
        h.ch = this.ch.play(buf, { pos: hp, g: M.g * h.gain, rate: h.rate, ref: h.o.ref || M.ref, roll: M.roll ?? 1, bus: h.o.bus || M.bus, wet: h.o.wet ?? M.wet, lpf: h.o.lpf, occ: h.occ, loop: this.bank.isLoop(h.name), off: Math.random() * buf.duration, fade: 0.5, name: h.name });
        if (h.ch) h.src = h.ch.src;
      } else if (aud < 0.001) { this.ch.stop(h.ch, 0.5); h.ch = null; }
      else this.ch.move(h.ch, hp, M.g * h.gain, h.occ);
    }
    if (this.irs.length && ++this.irWait > 10) { this.irWait = 0; const [k, l, r] = this.irs.shift(); this.mx.setIR(k, l, r); }   // setting up a convolver takes 2-20 ms: one at a time, just after the sound is switched on
    if (this.mx.hold.on) this.mx.track();
    return this.ch.update(P);
  }
  // open the reverb sends for the space the listener is in
  space(w) { this.mx.setSpace(w, this.c.currentTime); }
}
