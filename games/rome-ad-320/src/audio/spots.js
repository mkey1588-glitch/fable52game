// What is at hand around the visitor (app.local): a trade heard where a work spot says it is practised, the cry
// of a seller behind a counter, taverns after dark, and the effect sources of buildings - water spouts, flames,
// drips, flies. Only the nearest few sound; each is a located voice with the walls between taken into account.
// act: [sounds [[name, gain, delay, rate]], beat (s), blows in a run [min, max], rest [min, max]] or a loop name
const ACTS = {
  hammer: [[['hammer', 1, 0], ['anvil', 0.45, 0.27]], 0.56, [4, 9], [2, 6]], carve: [[['mallet', 0.9, 0], ['chisel', 1, 0.005]], 0.44, [4, 10], [2, 6]],
  saw: [[['saw', 1, 0]], 0.86, [5, 12], [3, 8]], cut: [[['chop', 1, 0]], 0.8, [2, 5], [3, 9]], knead: [[['slap', 0.6, 0]], 0.9, [3, 6], [3, 8]], sweep: [[['sweep', 1, 0]], 0.75, [5, 12], [4, 10]],
  scrub: [[['sweep', 0.5, 0, 1.4]], 0.5, [6, 12], [3, 7]], tread: [[['step_water', 2, 0]], 0.62, [8, 20], [2, 6]], count: [[['chink', 1, 0]], 0.5, [3, 8], [3, 8]], weigh: [[['chink', 0.8, 0]], 1, [1, 1], [4, 10]],
  shave: [[['snip', 1, 0]], 0.45, [3, 8], [2, 6]], stitch: [[['mallet', 0.4, 0, 1.5]], 0.5, [3, 6], [3, 8]], stir: [[['scrape', 0.3, 0]], 1.6, [2, 4], [5, 10]], pour: [[['pour', 1, 0]], 1, [1, 1], [6, 15]],
  serve: [[['pour', 0.8, 0], ['chink', 0.5, 1.4]], 1, [1, 1], [5, 12]], grind: 'mill', weave: 'loom', turn: 'wheel',
  // patterns behind app.audio.emitter(): a boat being rowed, a crowd chanting, a workshop at its several tasks
  row: [[['oar', 1, 0]], 2.38, [1e6, 1e6], [0, 0]], chant: [[['chant', 1, 0]], 6.2, [1e6, 1e6], [0, 0]], workshop: [[['mallet', 1, 0]], 0.5, [3, 8], [1.5, 5], ['carve', 'saw', 'hammer', 'stitch']],
};
const CRIERS = { bread: 1, greens: 1, fish: 1, poultry: 0.8, cheese: 0.7, oil: 0.6, wine: 0.5, bar: 0.4, butcher: 0.5, pots: 0.4, cloth: 0.4, lamps: 0.3 };
const FX = { jet: 'fountain', flame: 'fire', torch: 'fire', embers: 'fire', flies: 'bees' };
const rnd = (a) => a[0] + Math.random() * (a[1] - a[0]);

export class Spots {
  constructor(eng) { this.eng = eng; this.t = 0; this.scan = 0; this.work = new Map(); this.sell = new Map(); this.fx = new Map(); this.extra = []; this.blows = 0; }
  // a pattern asked for through app.audio.emitter(): h = { pos, gain, dead }
  pattern(h, act) { this.extra.push({ a: ACTS[act], at: h.pos, h, next: this.t + Math.random(), left: 0 }); }
  // the nearest `max` of a list within r metres: [[d2, item], ...]
  nearest(list, p, r, max, ok) { const c = []; for (const s of list) { if (ok && !ok(s)) continue; const dx = s.x - p.x, dz = s.z - p.z, dy = s.y - p.y, d2 = dx * dx + dz * dz + dy * dy; if (d2 < r * r) c.push([d2, s]); } c.sort((a, b) => a[0] - b[0]); if (c.length > max) c.length = max; return c; }
  // keep the map of live things in step with the chosen ones: make(key, item) for new ones, drop(state) for gone ones
  sync(map, chosen, keyOf, make, drop) { const seen = new Set(); for (const [, s] of chosen) { const k = keyOf(s); seen.add(k); if (!map.has(k)) map.set(k, make(s)); } for (const [k, v] of map) if (!seen.has(k)) { drop(v); map.delete(k); } }
  update(dt, app, audio) {
    const L = app.local; this.t += dt; if (!L) return;
    const p = app.camera.position, E = this.eng, h = app.clock.hour, day = h > 5.5 && h < 19.5, night = h > 18.5 || h < 5.5;
    if ((this.scan -= dt) < 0) {
      this.scan = 0.5;
      const late = (s) => s.trade === 'bar' || s.trade === 'wine';
      this.sync(this.work, this.nearest(L.spots, p, 32, 5, (s) => s.t === 'work' && ACTS[s.act] && (day || late(s))), (s) => s.id ?? s, (s) => { const a = ACTS[s.act], at = s.hand || [s.x, s.y + 0.9, s.z]; return typeof a === 'string' ? { loop: E.loop(a, at, {}), at } : { a, at, next: this.t + Math.random() * 3, left: 0 }; }, (v) => { if (v.loop) v.loop.stop(); });
      const deep = h > 0.5 && h < 5.5 ? 0.3 : 1;                                                             // after midnight the taverns thin out
      this.sync(this.sell, this.nearest(L.spots, p, 26, day ? 4 : 2, (s) => s.t === 'vendor' && (day ? CRIERS[s.trade] : late(s) && night)), (s) => s.id ?? s, (s) => { const at = [s.x, s.y + 1.5, s.z], bar = late(s); return { at, bar, s, next: this.t + 2 + Math.random() * 20, loop: bar ? E.loop(night ? 'tavern' : 'babble', at, { g: night ? 0.6 * deep : 0.4 }) : null, pipes: bar && night && (s.id || 0) % 3 === 0 ? E.loop('pipes', at, { g: 0.5 * deep }) : null, night }; }, (v) => { if (v.loop) v.loop.stop(); if (v.pipes) v.pipes.stop(); });
      for (const [k, v] of this.sell) if (v.bar && v.night !== night) { v.loop.stop(); if (v.pipes) v.pipes.stop(); this.sell.delete(k); }                 // the tavern fills up at dusk
      this.sync(this.fx, this.nearest(L.fx, p, 34, 7, (f) => FX[f.k] || f.k === 'drip'), (f) => f, (f) => { const s = f.s || 1, at = [f.x, f.y - (f.k === 'jet' ? (f.h || 0.6) : 0), f.z];
        return f.k === 'drip' ? { at, next: this.t + Math.random() * 2 } : { at, loop: E.loop(FX[f.k], at, { g: Math.min(1.6, f.k === 'torch' ? 0.6 * s : f.k === 'embers' ? 0.5 * s : s), v: f.k === 'jet' ? ((f.h || 0) > 1 || s > 1.4 ? 1 : 0) : f.k === 'torch' ? 1 : f.k === 'embers' ? 2 : f.k === 'flies' ? 1 : 0 }) }; }, (v) => { if (v.loop) v.loop.stop(); });
    }
    // trades: runs of blows with rests between, a little unevenly, as a hand works
    if (this.extra.length) this.extra = this.extra.filter((v) => !v.h.dead);
    for (const v of [...this.work.values(), ...this.extra]) {
      if (!v.a || this.t < v.next) continue; let [snd, beat, run, rest, mixed] = v.a;
      if (v.left <= 0) { v.left = Math.round(rnd(run)); if (mixed) v.task = ACTS[mixed[(Math.random() * mixed.length) | 0]]; }
      if (v.task) { snd = v.task[0]; beat = v.task[1]; }
      const force = (0.8 + 0.4 * Math.random()) * (v.h ? v.h.gain : 1); for (const [n, g, d, r] of snd) E.fire(n, v.at, { g: g * force, delay: d, rate: (r || 1) * (0.97 + 0.06 * Math.random()), quiet: true }); this.blows++;
      v.next = this.t + (--v.left > 0 ? beat * (0.9 + 0.2 * Math.random()) : rnd(rest));
    }
    // sellers cry their goods now and then, more often the busier the hour
    for (const v of this.sell.values()) if (!v.bar && this.t > v.next) { E.fire('call', v.at, { v: (v.s.id || 0) % 6, rate: 0.95 + ((v.s.id || 0) % 11) / 100 }); v.next = this.t + (25 + 50 * Math.random()) / (CRIERS[v.s.trade] || 0.5); }
    const wet = app.weather.rain > 0.2 || app.weather.wet > 0.5;
    for (const v of this.fx.values()) if (v.next !== undefined && this.t > v.next) { E.fire('drip', v.at, { g: 0.6 + 0.6 * Math.random(), quiet: true }); v.next = this.t + (wet ? 0.25 + 0.5 * Math.random() : 1 + 3 * Math.random()); }
  }
  probe() { return { spots: { work: this.work.size, sellers: this.sell.size, fx: this.fx.size, blows: this.blows } }; }
}
