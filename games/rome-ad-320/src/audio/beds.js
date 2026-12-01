// Beds: the sounds that have no single place - the hum of the city, wind over the roofs and in the leaves, the
// wash of rain, the river running. Each is two looped noise buffers (one per ear, so the bed is wide) through a
// filter that the world moves: the gusts are those that bend the trees, the rain is the rain that falls.
import { districtAt } from '../world/plan.js';
import { windAt } from '../world/wind.js';

const BUSY = { insula: 1, campus: 0.8, trans: 0.85, horrea: 0.6, domus: 0.25, horti: 0.08, castra: 0.1 };
const GREEN = { horti: 1, domus: 0.5, castra: 0.2, campus: 0.2 };

export class Beds {
  constructor(eng) {
    this.eng = eng; const c = eng.c; this.out = c.createBiquadFilter(); this.out.type = 'lowpass'; this.out.frequency.value = 18000; this.out.Q.value = 0.5; this.out.connect(eng.mx.bus.ambience);
    this.send = c.createGain(); this.send.gain.value = 0; this.out.connect(this.send); this.send.connect(eng.mx.rev);       // indoors the murmur from outside comes in by the door and rings in the room
    this.beds = {}; this.n = 0; this.wind = [0, 0, 0]; this.frame = 0; this.state = {};
    // name: [noise, filter type, frequency, q]
    for (const [k, src, type, f, q] of [['hum', 'air', 'bandpass', 360, 0.45], ['wind', 'air', 'bandpass', 420, 0.9], ['eaves', 'air', 'bandpass', 900, 7], ['leaves', 'hiss', 'bandpass', 5200, 0.7], ['rain', 'hiss', 'highpass', 2600, 0.5], ['river', 'air', 'bandpass', 800, 0.6]]) {
      const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; fl.connect(g); g.connect(this.out); this.beds[k] = { src, fl, g, v: 0, on: false, nodes: null };
    }
    eng.bank.want('air', 8, true); eng.bank.want('hiss', 6, true);
  }
  // a bed runs only while it is audible: its two sources are started and stopped with it
  set(k, v, f, now) {
    const b = this.beds[k], c = this.eng.c;
    if (v > 0.0015 && !b.on) { const L = this.eng.bank.get(b.src, 0), R = this.eng.bank.get(b.src, 1); if (!L || !R) return; const m = c.createChannelMerger(2); b.nodes = [L, R].map((buf, i) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = 0.9 + 0.2 * Math.random(); s.connect(m, 0, i); s.start(now, Math.random() * buf.duration); return s; }); m.connect(b.fl); b.merge = m; b.on = true; }
    if (v <= 0.0015 && b.on && b.v <= 0.0015) { for (const s of b.nodes) s.stop(now + 1.2); const m = b.merge; setTimeout(() => m.disconnect(), 1500); b.on = false; }
    if (Math.abs(v - b.v) > 0.0008) { b.v = v; b.g.gain.setTargetAtTime(v, now, 0.35); }
    if (f && b.on) b.fl.frequency.setTargetAtTime(f, now, 0.25);
  }
  update(dt, app, audio) {
    if ((this.frame++ & 3) !== 0) return;                             // a few parameter moves, every fourth frame
    const now = this.eng.c.currentTime, p = app.camera.position, alt = app.controls.altitude(), w = app.weather, h = app.clock.hour, ind = audio.indoor;
    const low = Math.max(0, 1 - alt / 220), dist = districtAt(p.x, p.z), act = app.street ? app.street.activity(h) : (h > 6 && h < 20 ? 1 : 0.08), open = 1 - 0.75 * ind;
    this.out.frequency.setTargetAtTime(18000 * Math.pow(0.05, ind), now, 0.2); this.send.gain.setTargetAtTime(0.25 + 1.6 * ind, now, 0.4);                                     // indoors the outside world is dull: 900 Hz
    // the hum: half a million people going about a day, heard as one murmur; almost nothing at night
    const busy = BUSY[dist] ?? 0.4; this.set('hum', ((0.012 + 0.075 * low * busy) * act * (1 - 0.5 * w.rain) + 0.02 * (1 - low) * act) * open, 300 + 140 * busy, now);
    // wind: the same gusts that move the cloths and trees; stronger aloft and in a storm
    windAt(p.x, p.z, app.clock.time, this.wind); const sp = Math.hypot(this.wind[0], this.wind[2]), gust = Math.min(1.6, sp / 6), high = Math.min(1, alt / 400);
    this.set('wind', (0.02 + 0.13 * gust * gust + 0.1 * high) * open, 300 + 420 * gust + 200 * high, now);
    this.set('eaves', 0.012 * gust * gust * low * open * (busy > 0.2 ? 1 : 0.3), 700 + 500 * gust, now);
    const lot = app.plan && app.plan.lotAt ? app.plan.lotAt(p.x, p.z) : null, green = Math.max(GREEN[dist] || 0.05, lot && lot.kind === 'garden' ? 1 : 0);
    this.set('leaves', 0.05 * gust * green * low * open, 4200 + 1800 * gust, now);
    this.set('rain', 0.16 * w.rain * (1 - 0.85 * ind) * Math.max(0.25, low), 2200 + 1200 * w.rain, now);
    const rd = app.riverDist ? app.riverDist(p.x, p.z) : 999, near = Math.max(0, 1 - Math.max(0, rd) / 140);
    this.set('river', 0.07 * near * near * Math.max(0.2, low) * open, 700, now);
    this.state = { district: dist, busy, activity: +act.toFixed(2), gust: +gust.toFixed(2), river: Math.round(rd) }; this.n = 0; for (const k in this.beds) if (this.beds[k].on) this.n++;
  }
  probe() { return { beds: Object.fromEntries(Object.entries(this.beds).map(([k, b]) => [k, +b.v.toFixed(3)])), world: this.state }; }
}
