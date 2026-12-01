// People and animals in the street, heard as they move: every footfall of the walkers near the listener comes
// from the gait that draws them (the foot's own landing time), on whatever they are walking on; hooves likewise;
// and where people stand together, they talk - in turn, with a laugh now and then.
import { districtAt } from '../world/plan.js';
import { SITE } from '../world/data.js';

const SOFT = { horrea: 'earth', castra: 'earth', horti: 'earth' };
const SAND = ['colosseum', 'circus', 'stadium', 'ludus'].map((id) => SITE[id]).filter(Boolean);
// what is underfoot at a point
export function surfaceAt(app, x, y, z) {
  if (app.riverDist && app.riverDist(x, z) < 0 && y < 0.6) return 'water';
  for (const s of SAND) if (Math.abs(x - s.x) < 330 && Math.abs(z - s.z) < 330 && Math.abs(y - s.y) < 1.2) { const dx = x - s.x, dz = z - s.z, c = Math.cos(s.a), sn = Math.sin(s.a), lx = dx * c + dz * sn, lz = -dx * sn + dz * c; if (lx > s.rect[0] * 0.75 && lx < s.rect[2] * 0.75 && lz > s.rect[1] * 0.5 && lz < s.rect[3] * 0.5) return 'sand'; }
  const lot = app.plan && app.plan.lotAt ? app.plan.lotAt(x, z) : null;
  if (lot && lot.kind !== 'garden' && lot.kind !== 'court' && y > lot.base + 2) return 'wood';            // upper floors are timber
  if (lot && lot.kind === 'garden') return 'earth';
  return SOFT[districtAt(x, z)] || 'stone';
}
const voiceOf = (w) => (w.look && w.look.kind === 'child' ? 'speech_c' : w.look && (w.look.kind === 'woman' || (w.look.variant === 1 && w.look.kind !== 'official' && w.look.kind !== 'elder')) ? 'speech_f' : 'speech_m');
const rateOf = (w) => 0.93 + ((w.id || 0) % 17) / 100;

export class Walkers {
  constructor(eng) { this.eng = eng; this.near = []; this.herd = []; this.seen = new WeakMap(); this.air = new WeakMap(); this.t = 0; this.scan = 0; this.groups = new Map(); this.steps = 0; this.talk = 0; this.crowd = null; this.idle = 6; }
  update(dt, app, audio) {
    const st = app.street; this.t += dt; if (!st || !st.walkers) return;
    const p = app.camera.position, E = this.eng;
    if ((this.scan -= dt) < 0) { this.scan = 0.3; this.find(app, p); this.gather(app, p); }
    // footfalls: a foot that has landed since last frame
    for (const w of this.near) {
      const g = w.g, f = g.feet; let s = this.seen.get(g); if (!s) { this.seen.set(g, s = [f[0].land || 0, f[1].land || 0]); continue; }
      for (let i = 0; i < 2; i++) { const l = f[i].land || 0; if (l !== s[i]) { s[i] = l; if (w.hidden) continue; const soldier = w.look && w.look.kind === 'soldier', surf = surfaceAt(app, f[i].x, f[i].y, f[i].z);
        audio.step([f[i].x, f[i].y + 0.05, f[i].z], soldier && surf === 'stone' ? 'nail' : surf, (g.s || 1) * (0.75 + 0.25 * Math.min(2, g.v)) * (w.carry || w.mule ? 1.25 : 1)); this.steps++; } }
    }
    // hooves: a hoof that was in the air and is now down
    for (const b of this.herd) {
      const g = b.g, F = g.feet; let m = this.air.get(g) | 0, n = 0;
      for (let i = 0; i < F.length; i++) { if (F[i].air) n |= 1 << i; else if (m & (1 << i) && !b.hidden && g.v < 5) { const soft = surfaceAt(app, F[i].x, F[i].y, F[i].z) !== 'stone'; E.fire(soft ? 'hoof_soft' : 'hoof', [F[i].x, F[i].y + 0.05, F[i].z], { g: (b.kind === 'ox' ? 1.2 : 0.9) * (0.7 + 0.3 * Math.min(2, g.v)), rate: (b.kind === 'ox' ? 0.85 : 1) * (0.95 + 0.1 * Math.random()), quiet: true }); } }
      this.air.set(g, n);
    }
    // talk: each knot of standing people has the floor passed round it
    const act = st.activity ? st.activity(app.clock.hour) : 1;
    for (const G of this.groups.values()) {
      if ((G.next -= dt) > 0 || !G.who.length) continue;
      const w = G.who[(G.turn++) % G.who.length], g = w.g, k = Math.random(), pos = [g.x, g.y + 1.5 * (g.s || 1), g.z];
      E.fire(k < 0.1 ? 'laughter' : k < 0.16 ? 'greet' : voiceOf(w), pos, { rate: rateOf(w) * (w.look && w.look.kind === 'elder' ? 0.94 : 1), g: 0.8 + 0.4 * Math.random() }); this.talk++;
      G.next = (0.5 + 2.8 * Math.random()) / Math.max(0.3, act) / Math.sqrt(Math.min(6, G.who.length) / 2);
    }
    // a lone walker now and then: a cough, a whistle, a tune hummed, a greeting thrown across the street
    if ((this.idle -= dt * act) < 0 && this.near.length) { this.idle = 9 + 16 * Math.random(); const w = this.near[(Math.random() * this.near.length) | 0], g = w.g; if (!w.hidden && g.v > 0.3) E.fire(w.mate || w.lead ? voiceOf(w) : ['cough', 'whistle', 'greet', 'hum', 'grunt'][(Math.random() * 5) | 0], [g.x, g.y + 1.5, g.z], { rate: rateOf(w) }); }
  }
  // the dozen walkers and the few beasts nearest the listener
  find(app, p) {
    const pick = (list, r, max, out) => { const c = []; for (const w of list) { if (w.dead) continue; const dx = w.g.x - p.x, dz = w.g.z - p.z, d2 = dx * dx + dz * dz + (w.g.y - p.y) ** 2; if (d2 < r * r) c.push([d2, w]); }
      if (c.length > max) { c.sort((a, b) => a[0] - b[0]); c.length = max; } out.length = 0; for (const e of c) out.push(e[1]); };
    pick(app.street.walkers, 26, 12, this.near); if (app.beasts && app.beasts.list) pick(app.beasts.list, 40, 5, this.herd);
  }
  // knots of people standing within three metres of one another (within 30 m of the listener)
  gather(app, p) {
    const cells = new Map(), old = this.groups, now = new Map(); let big = null;
    for (const w of app.street.walkers) { if (w.dead || w.hidden || w.g.v > 0.15) continue; const dx = w.g.x - p.x, dz = w.g.z - p.z; if (dx * dx + dz * dz > 900 || Math.abs(w.g.y - p.y) > 12) continue; const k = Math.round(w.g.x / 3) * 4096 + Math.round(w.g.z / 3); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(w); }
    for (const [k, a] of cells) { if (a.length < 2) continue; const o = old.get(k); now.set(k, { who: a, next: o ? o.next : Math.random() * 2, turn: o ? o.turn : 0 }); if (!big || a.length > big.length) big = a; }
    if (now.size > 5) { const keep = [...now.entries()].sort((a, b) => b[1].who.length - a[1].who.length).slice(0, 5); now.clear(); for (const [k, v] of keep) now.set(k, v); }
    this.groups = now;
    // a real crowd (the listeners below the Rostra) also gets a continuous murmur at its middle
    let n = 0, cx = 0, cy = 0, cz = 0; for (const a of cells.values()) for (const w of a) { n++; cx += w.g.x; cy += w.g.y; cz += w.g.z; }
    if (n >= 10) { if (!this.crowd) this.crowd = this.eng.loop('babble', [0, 0, 0], { v: 1, g: 0 }); const h = this.crowd; h.pos = [cx / n, cy / n + 1.5, cz / n]; h.gain = Math.min(1.6, 0.5 + n / 30); }
    else if (this.crowd) { this.crowd.stop(); this.crowd = null; }
  }
  probe() { return { walkers: this.near.length, groups: this.groups.size, steps: this.steps, talk: this.talk }; }
}
