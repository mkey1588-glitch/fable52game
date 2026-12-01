// Voices: a pool of located channels (level -> low-pass -> HRTF panner, with a send to the reverb before the
// panner). A sound takes a free channel for as long as it lasts; when all are taken the quietest gives way.
// The low-pass carries both the air between source and listener and any wall that stands in the way.
const air = (d) => 20000 / (1 + d / 70);                                  // distance dulls: 10 kHz at 70 m, 2.6 kHz at 450 m
export const cutoff = (d, occ, lpf) => Math.min(lpf || 20000, air(d) * Math.pow(0.045, occ));   // a wall leaves about 900 Hz
export const atten = (d, ref, roll) => ref / (ref + roll * Math.max(0, d - ref));

export class Channels {
  constructor(c, mixer, max = 40) { this.c = c; this.mx = mixer; this.max = max; this.list = []; this.L = [0, 0, 0]; this.stolen = 0; this.dropped = 0; this.made = 0; }
  make() {
    const c = this.c, ch = { in: c.createGain(), lp: c.createBiquadFilter(), pan: c.createPanner(), send: c.createGain(), busy: false, end: 0, src: null, bus: null, pos: [0, 0, 0] };
    ch.lp.type = 'lowpass'; ch.lp.Q.value = 0.5; ch.pan.panningModel = 'HRTF'; ch.pan.distanceModel = 'inverse'; ch.send.gain.value = 0;
    ch.in.connect(ch.lp); ch.lp.connect(ch.pan); ch.lp.connect(ch.send); ch.send.connect(this.mx.rev);
    this.list.push(ch); return ch;
  }
  dist(p) { const L = this.L; return Math.hypot(p[0] - L[0], p[1] - L[1], p[2] - L[2]); }
  // Play a buffer at a place. o: { pos [x, y, z], g, rate, ref, roll, bus, wet, lpf, occ, at (context time), loop,
  //   off (start offset s), fade (fade-in s), tail (fade-out s), keep (never stolen), len (seconds to play of a one-shot) }
  play(buf, o) {
    const c = this.c, now = c.currentTime, d = this.dist(o.pos), ref = o.ref || 4, roll = o.roll ?? 1, occ = o.occ || 0, g = (o.g ?? 1) * (1 - 0.72 * occ), aud = g * atten(d, ref, roll);
    if (aud < 0.0004 && !o.keep) { this.dropped++; return null; }
    let ch = null, at = Math.max(o.at || 0, now + 0.004);
    for (const x of this.list) if (!x.busy && (!ch || x.bus === (o.bus || 'events'))) { ch = x; if (x.bus === (o.bus || 'events')) break; }
    if (!ch && this.list.length < this.max && this.made < 2) { ch = this.make(); this.made++; }            // a panner costs 50 microseconds to make: two a frame at most
    if (!ch) {                                                           // all taken: the quietest gives way, if it is quieter than the newcomer
      let low = null; for (const x of this.list) if (!x.keep && (!low || x.aud < low.aud)) low = x;
      if (!low || (low.aud > aud * 0.8 && !o.keep)) { this.dropped++; return null; }
      this.stop(low, 0.02); at = Math.max(at, now + 0.035); ch = low; this.stolen++;
    }
    const bus = o.bus || 'events'; if (ch.bus !== bus) { if (ch.bus) ch.pan.disconnect(); ch.pan.connect(this.mx.bus[bus]); ch.bus = bus; }
    const s = c.createBufferSource(), rate = o.rate || 1; s.buffer = buf; s.playbackRate.value = rate; s.loop = !!o.loop; s.connect(ch.in);
    const G = ch.in.gain; G.cancelScheduledValues(at); if (o.fade) { G.setValueAtTime(0, at); G.linearRampToValueAtTime(g, at + o.fade); } else G.setValueAtTime(g, at);
    ch.lp.frequency.cancelScheduledValues(at); ch.lp.frequency.setValueAtTime(cutoff(d, occ, o.lpf), at);
    const P = ch.pan, p = o.pos; P.positionX.value = p[0]; P.positionY.value = p[1]; P.positionZ.value = p[2]; P.refDistance = ref; P.rolloffFactor = roll;
    ch.send.gain.cancelScheduledValues(at); ch.send.gain.setValueAtTime((o.wet ?? 0.5) * g * Math.sqrt(atten(d, ref, roll)), at);
    const len = o.loop ? Infinity : (o.len || (buf.duration - (o.off || 0))) / rate;
    if (o.tail && !o.loop) G.setTargetAtTime(0, at + len - o.tail, o.tail / 3);                    // a piece cut from a longer texture ends softly
    if (o.loop) s.start(at, o.off || 0); else s.start(at, o.off || 0, len * rate);
    Object.assign(ch, { busy: true, src: s, end: at + len + 0.06, aud, g, base: o.g ?? 1, ref, roll, occ, lpf: o.lpf, wet: o.wet ?? 0.5, keep: !!o.keep, loop: !!o.loop, name: o.name }); ch.pos[0] = p[0]; ch.pos[1] = p[1]; ch.pos[2] = p[2];
    return ch;
  }
  // fade a channel out and free it
  stop(ch, fade = 0.15) {
    if (!ch.busy) return; const now = this.c.currentTime; ch.in.gain.cancelScheduledValues(now); ch.in.gain.setTargetAtTime(0, now, fade / 3);
    try { ch.src.stop(now + fade + 0.01); } catch (e) { /* not started yet */ } ch.end = now + fade + 0.02; ch.loop = false; ch.keep = false; ch.aud = 0;
  }
  // a lasting voice follows its source: place, level (g, or undefined to keep), wall in the way (occ 0..1)
  move(ch, pos, g, occ) {
    if (!ch.busy) return; const now = this.c.currentTime, P = ch.pan;
    if (pos && (pos[0] !== ch.pos[0] || pos[1] !== ch.pos[1] || pos[2] !== ch.pos[2])) { P.positionX.setTargetAtTime(pos[0], now, 0.05); P.positionY.setTargetAtTime(pos[1], now, 0.05); P.positionZ.setTargetAtTime(pos[2], now, 0.05); ch.pos[0] = pos[0]; ch.pos[1] = pos[1]; ch.pos[2] = pos[2]; }
    if (g !== undefined) ch.base = g; if (occ !== undefined) ch.occ = occ;
    const d = this.dist(ch.pos), gg = ch.base * (1 - 0.72 * ch.occ), a = atten(d, ch.ref, ch.roll); ch.aud = gg * a;
    if (Math.abs(gg - ch.g) > 0.002 * Math.max(gg, 0.01)) { ch.g = gg; ch.in.gain.setTargetAtTime(gg, now, 0.12); }
    ch.lp.frequency.setTargetAtTime(cutoff(d, ch.occ, ch.lpf), now, 0.15); ch.send.gain.setTargetAtTime(ch.wet * gg * Math.sqrt(a), now, 0.15);
  }
  // once a frame: free what has finished; returns the number of voices alive. The first thirty-two channels are
  // made one a frame after the sound is switched on, the rest when a busy moment needs them.
  update(L) { this.L = L; this.made = 0; if (this.list.length < 32) { this.make(); this.made = 1; } const now = this.c.currentTime; let n = 0; for (const ch of this.list) if (ch.busy) { if (now > ch.end) { ch.busy = false; ch.src = null; ch.keep = false; } else n++; } return n; }
}
