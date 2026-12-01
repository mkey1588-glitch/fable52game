// The small life of a day in May: birds by the hour, dogs and beasts, the far sounds that give a city its
// depth, someone in a room upstairs, insects and frogs after dark. Each kind has a rate that the world sets
// (hour, district, weather, the river, gardens, how high the listener is); by night nearly all rates fall away,
// so that a lane holds one or two distinct sounds and the dark between them.
import { districtAt } from '../world/plan.js';
import { SITES } from '../world/data.js';

const BATHS = SITES.filter((s) => s.kind === 'baths');

const bump = (h, c, w) => Math.max(0, 1 - Math.abs(h - c) / w);
const GREEN = { horti: 1, domus: 0.55, castra: 0.2, campus: 0.25, trans: 0.2, insula: 0.08, horrea: 0.1 };
const BUSY = { insula: 1, campus: 0.8, trans: 0.85, horrea: 0.6, domus: 0.25, horti: 0.08, castra: 0.1 };
// kind: [per minute (s) => rate, sound, where: roof | air | far | street | upstairs, distance [min, max] m, options]
const KINDS = [
  [(s) => 13 * s.day * s.dry * (0.4 + 0.6 * s.busy), 'sparrow', 'roof', [6, 34]], [(s) => 3 * s.day * s.dry * s.busy, 'swallow', 'roof', [5, 20]],
  [(s) => (1.2 * s.day + 9 * s.dusk + 4 * s.dawn) * s.dry, 'swift', 'air', [15, 70]], [(s) => 2.4 * s.day * s.dry, 'coo', 'roof', [8, 30]],
  [(s) => 2.2 * s.day * s.dry * s.green, 'dove', 'roof', [10, 40]], [(s) => (7 * s.dawn + 4 * s.dusk + 0.4 * s.day) * s.dry * (0.25 + s.green), 'blackbird', 'roof', [12, 50]],
  [(s) => 0.5 * s.day, 'crow', 'air', [30, 90]], [(s) => 3 * s.dawn, 'cluck', 'far', [50, 160], { v: 2 }], [(s) => 0.5 * s.day * s.busy, 'cluck', 'street', [10, 30], { v: 0 }],
  [(s) => 3.2 * s.night * s.dry * Math.max(s.green, s.river), 'nightingale', 'roof', [20, 70]], [(s) => 0.9 * s.night * (0.35 + s.green), 'owl', 'roof', [25, 80], { series: [5, 9, 2.7] }],
  [(s) => 0.5 * s.day + 0.9 * s.night, 'bark', 'far', [40, 160]], [(s) => 0.15 * s.day * s.busy, 'bray', 'far', [40, 140]], [(s) => 0.15 * s.night + 0.1 * s.day * s.busy, 'moo', 'far', [60, 160]],
  [(s) => 0.08 * s.day, 'neigh', 'far', [50, 140]], [(s) => 0.25 * s.night, 'meow', 'street', [8, 30]],
  [(s) => 1.3 * s.day * s.act * s.busy, 'anvil', 'far', [50, 140]], [(s) => 1.6 * s.day * s.act * s.busy, 'call', 'far', [45, 130]], [(s) => 1.0 * s.day * s.act * s.busy, 'shout', 'far', [50, 140]],
  [(s) => 0.5 * s.day * s.act * s.busy, 'laughter', 'far', [20, 60]], [(s) => 0.3 * s.day * s.act * s.busy, 'cry', 'far', [25, 70]], [(s) => 0.35 * s.day * s.act * s.busy, 'slam', 'far', [25, 80]],
  [(s) => (0.25 * s.day * s.busy + 0.7 * s.night) * (s.busy > 0.2 ? 1 : 0.2), 'cart', 'far', [70, 170], { len: 5.5, tail: 1.5, fade: 1.2 }],
  [(s) => (1.5 * s.quiet + 0.5) * Math.max(0.12, s.act) * s.built, 'upstairs', 'upstairs', [0, 14]],
];
const UPSTAIRS = [['speech_f', 3], ['speech_m', 3], ['hum', 2], ['cough', 2], ['cry', 1], ['sing', 1.5], ['laughter', 1], ['creak', 2], ['chink', 1], ['pour', 1], ['knock', 0.6], ['boards', 2.5]];

export class Life {
  constructor(eng) { this.eng = eng; this.t = 0; this.scan = 0; this.s = {}; this.count = 0; this.series = []; this.loops = { crickets: null, frogs: null, bees: null }; this.spot = [0, 0, 0]; }
  where(kind, r, app, p) {
    const a = Math.random() * 6.283, d = r[0] + Math.random() * (r[1] - r[0]), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, W = app.world, P = app.plan, gy = W.groundY ? W.groundY(x, z) : 0;
    if (kind === 'air') return [x, Math.max(gy, p.y) + 25 + 40 * Math.random(), z];
    if (kind === 'roof') { const perch = app.local && app.local.fx ? app.local.fx.filter((f) => f.k === 'perch' && Math.hypot(f.x - p.x, f.z - p.z) < r[1]) : []; if (perch.length && Math.random() < 0.7) { const f = perch[(Math.random() * perch.length) | 0]; return [f.x, f.y, f.z]; }
      const roof = P && P.roofHeight ? P.roofHeight(x, z, 6) : -Infinity; return [x, Number.isFinite(roof) ? roof + 0.3 : gy + 5 + 6 * Math.random(), z]; }
    if (kind === 'upstairs') { let best = null, bd = 1e9; if (P && P.lotsNear) P.lotsNear(p.x, p.z, 16, (lot) => { if (lot.kind !== 'insula' && lot.kind !== 'domus' && lot.kind !== 'workshop') return; if (lot.storeys < 2) return; const dd = Math.hypot(lot.cx - p.x, lot.cz - p.z); if (dd < bd && dd < 30) { bd = dd; best = lot; } });
      if (!best) return null; const k = 0.7 / Math.max(1, bd), fl = 1 + ((Math.random() * (best.storeys - 1)) | 0); return [p.x + (best.cx - p.x) * (1 - k * 3), best.base + best.groundH + (fl - 1) * best.storeyH + 1.4, p.z + (best.cz - p.z) * (1 - k * 3)]; }
    return [x, gy + (kind === 'far' ? 1.2 : 0.5), z];
  }
  update(dt, app, audio) {
    this.t += dt; const E = this.eng, p = app.camera.position;
    for (let i = this.series.length - 1; i >= 0; i--) { const q = this.series[i]; if (this.t > q.next) { E.fire(q.name, q.pos, { v: q.v, g: q.g }); q.next = this.t + q.gap * (0.95 + 0.1 * Math.random()); if (--q.left <= 0) this.series.splice(i, 1); } }
    if ((this.scan -= dt) > 0) return; const step = 0.25; this.scan = step;
    const h = app.clock.hour, night = app.sky.night, w = app.weather, alt = app.controls.altitude(), low = Math.max(0, 1 - alt / 150), dist = districtAt(p.x, p.z), ind = audio.indoor;
    const lot = app.plan && app.plan.lotAt ? app.plan.lotAt(p.x, p.z) : null, rd = app.riverDist ? Math.abs(app.riverDist(p.x, p.z)) : 999, act = app.street && app.street.activity ? app.street.activity(h) : (night > 0.5 ? 0.08 : 1);
    const s = this.s; s.night = night > 0.6 ? 1 : 0; s.day = night < 0.35 ? 1 : 0; s.dawn = bump(h, 5.3, 1.0); s.dusk = bump(h, 19.4, 0.9); s.dry = w.rain > 0.3 ? 0.08 : 1; s.busy = BUSY[dist] ?? 0.4; s.act = act;
    s.green = Math.max(GREEN[dist] ?? 0.1, lot && lot.kind === 'garden' ? 1 : 0); s.river = rd < 160 ? 1 - rd / 160 : 0; s.built = s.busy > 0.15 ? 1 : 0.3; s.quiet = s.busy < 0.5 || s.night ? 1 : 0;
    const open = low * (1 - 0.85 * ind), carry = 1 + 1.3 * s.night;                    // in the still of the night a sound carries: nothing covers it
    for (const [rate, name, kind, r, o] of KINDS) {
      if (Math.random() > rate(s) * (kind === 'upstairs' ? Math.max(low, 0) : open) * step / 60) continue;
      const pos = this.where(kind, r, app, p); if (!pos) continue; this.count++;
      if (name === 'upstairs') { let tot = 0; for (const u of UPSTAIRS) tot += u[1]; let k = Math.random() * tot, pick = UPSTAIRS[0][0]; for (const u of UPSTAIRS) { if ((k -= u[1]) <= 0) { pick = u[0]; break; } }
        if (pick === 'boards') for (let i = 0, n = 3 + ((Math.random() * 4) | 0); i < n; i++) E.fire('step_wood', [pos[0] + i * 0.5, pos[1] - 1.4, pos[2]], { delay: i * 0.55, lpf: 1500, g: 1.3, occ: 0.25 });
        else E.fire(pick, pos, { lpf: 2400, occ: 0.3, g: 1.1 * carry }); }
      else if (o && o.series) { const n = o.series[0] + ((Math.random() * (o.series[1] - o.series[0])) | 0); this.series.push({ name, pos, v: Math.random() < 0.8 ? 0 : 2, g: carry, left: n, gap: o.series[2], next: this.t }); }
      else E.fire(name, pos, { ...o, rate: 0.94 + 0.12 * Math.random(), g: (0.7 + 0.5 * Math.random()) * carry });
    }
    // the baths open at the eighth hour: their bronze gong says so (Martial: "sonat aes thermarum")
    if (h > 13.4 && h < 14.6 && this.t > (this.gong || 0)) for (const b of BATHS) { const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < 320) { this.gong = this.t + 25 + 30 * Math.random(); E.fire('gong', [b.x, b.y + 5, b.z], { g: 1.2 * open, late: 2 }); break; } }
    // lasting small choirs: crickets in the gardens at dusk and by night, frogs by the river (in the reeds a little
    // way along the bank from where the water laps), bees on a sunny hedge
    const want = { crickets: (s.night || s.dusk > 0.3 ? 1 : 0) * s.green * s.dry * open, frogs: s.night * s.river * open, bees: s.day * s.dry * (s.green > 0.5 ? 1 : 0) * (h > 8 && h < 18 ? 1 : 0) * open };
    if (Math.hypot(this.spot[0] - p.x, this.spot[2] - p.z) > 28) { const a = Math.random() * 6.283; this.spot = [p.x + Math.cos(a) * 9, (app.world.groundY ? app.world.groundY(p.x, p.z) : 0) + 0.3, p.z + Math.sin(a) * 9]; }
    for (const k in want) { const L = this.loops, v = want[k]; if (v > 0.02 && !L[k]) L[k] = E.loop(k, k === 'bees' ? [this.spot[0] - 3, this.spot[1] + 0.9, this.spot[2] + 2] : this.spot, { g: 0, v: 0 }); if (L[k]) { L[k].gain = v; if (k !== 'bees') { const rv = k === 'frogs' && audio.venues && audio.venues.river ? audio.venues.river.pos : null; L[k].pos = rv ? [rv[0] + 14, 0.2, rv[2] + 17] : this.spot; } if (v <= 0.02) { L[k].stop(); L[k] = null; } } }
  }
  probe() { return { life: this.count, hour: { ...this.s } }; }
}
