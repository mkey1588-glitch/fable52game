// The animals of the city: pack mules and donkeys led through the streets, the teams of the circus, draught oxen,
// dogs, and the flocks driven to market. Each is a figure of the figure system (figures.js): a row of 28 bones
// solved by its QuadGait (fauna/qgait.js), its body and tack drawn as parts ('q_*') at three levels of detail.
//   beasts.spawn(x, z, yaw, kind, { load, coat, ground, s, script, tack, mind }) -> b | null
//     kind: 'horse' | 'mule' | 'donkey' | 'ox' | 'dog' | 'mastiff' | 'goat' | 'sheep' | 'pig'
//     load: 0 baskets, 1 amphorae, 2 sacks (pack saddle and halter come with it);  tack: ['halter', 'bridle', 'nosebag', 'harness', ...]
//     mind: false for an animal wholly driven by its script (no idle behaviour of its own)
//   b.g (QuadGait: x, y, z, yaw, v, step(dt, speed, yaw, maxTurn), strain, act), b.hidden, b.lead (a walker holding its rope),
//   b.script(b, dt), b.wide, b.attach (world points, refreshed every frame: withers, back, yoke, poll, bit, chin, breast, girthL/R, croup, nose)
import { QuadGait } from './fauna/qgait.js';
import { KINDS } from './fauna/kinds.js';
import { COATS, lookFor } from './fauna/coats.js';
import { boneP } from './fauna/qsolve.js';
import { Mind } from './fauna/behave.js';
import { Gear } from './fauna/gear.js';
import { Rig } from './fauna/hitch.js';
import { Roam } from './fauna/roam.js';
export { COATS, QuadGait, KINDS };

const FAR = 520, FAR2 = FAR * FAR;
export class Beasts {
  constructor(app) {
    this.app = app; this.list = []; this.figs = null; this.gear = null; this.ms = 0;
    this.ground = (x, z, y) => app.world.groundY(x, z, y);
    this.roam = new Roam(app, this);                         // dogs, tethered donkeys and flocks in the streets round the visitor (roam.on = false: none)
  }
  // kind, options: see the header. Returns null when no row is free or the kind is unknown.
  spawn(x, z, yaw, kind = 'mule', o = {}) {
    const K = KINDS[kind], figs = this.figs || (this.figs = this.app.figures); if (!K || !figs) return null;
    if (!this.gear) this.gear = new Gear(this.app);
    const coats = COATS[kind] || COATS.horse, coat = o.coat || coats[Math.floor(Math.random() * coats.length)], tack = (o.tack || []).slice();
    if (o.load !== undefined) { if (!tack.includes('halter') && !tack.includes('bridle')) tack.push('halter'); tack.push('pack' + o.load); }
    const fig = figs.spawn(lookFor(kind, coat, tack, o.load)); if (!fig) return null;
    const s = o.s || (K.def.s || 1) * (0.96 + Math.random() * 0.08), g = new QuadGait(x, z, yaw, s, o.ground || this.ground, kind);
    const b = { g, fig, row: fig.row, kind, coat, tack, hidden: false, wide: o.load !== undefined ? 1.6 : K.spec.h > 1 ? 1.0 : 0.5, load: o.load, script: o.script || null, lead: null, rope: null, attach: {}, seen: false,
      mind: o.mind === false ? null : new Mind(g, K.def) };
    for (const k in K.spec.attach) b.attach[k] = [x, g.y + K.spec.h * s, z];
    this.list.push(b); return b;
  }
  // Change what an animal wears (tack names as for spawn), keeping its coat.
  dress(b, tack, load = b.load) { b.tack = tack.slice(); b.load = load; this.figs.setLook(b.fig, lookFor(b.kind, b.coat, b.tack, load)); }
  remove(b) {
    if (b.dead) return; b.dead = true; this.figs.release(b.fig); if (b.rope) { this.gear.freeRope(b.rope); b.rope = null; }
    const i = this.list.indexOf(b); if (i >= 0) this.list.splice(i, 1);
  }
  // Put animals to a vehicle: kind 'yoke' (two oxen under a neck yoke) or 'quadriga' (four horses abreast: bridles, harness, the yoke
  // on the middle pair, traces from the outer two). Returns the rig: rig.mid (world point where the pole meets the yoke), rig.fwd, rig.remove().
  hitch(animals, kind = 'yoke') {
    if (!this.gear || animals.length < (kind === 'yoke' ? 2 : 4)) return null;
    if (kind === 'quadriga') for (const b of animals) { this.dress(b, ['bridle', 'harness']); if (b.mind) b.mind.busy = true; }
    const rig = new Rig(this.gear, animals, kind); this.gear.rigs.push(rig); return rig;
  }
  // Something loud or sudden at (x, z): animals within r metres start.
  scare(x, z, r = 12) { for (const b of this.list) { const dx = b.g.x - x, dz = b.g.z - z; if (b.mind && dx * dx + dz * dz < r * r) b.mind.startle(); } }
  update(dt) {
    this.figs = this.figs || this.app.figures; this.roam.update(dt);
    const figs = this.figs; if (!figs || !this.list.length) return; const t0 = performance.now(), cam = this.app.camera.position, bones = figs.bones, L = this.list;
    for (let i = 0; i < L.length; i++) {
      const b = L[i], g = b.g; if (b.script) b.script(b, dt);
      if (b.mind) b.mind.update(dt, b);
      if (b.load !== undefined) g.strain += (Math.min(1, 0.2 + Math.max(0, -g.pose.pitch) * 3.2) * Math.min(1, g.va * 2) - g.strain) * Math.min(1, dt * 2);   // a laden animal leans into its load, most of all uphill
      const dx = g.x - cam.x, dy = g.y + 1 - cam.y, dz = g.z - cam.z, d2 = dx * dx + dy * dy + dz * dz;
      const k = g.hk > 1 ? 1 : g.hk < 0.45 ? 0.45 : g.hk;             // small animals drop detail (and out of sight) sooner than a horse
      if (b.hidden || d2 > FAR2 * k * k) { b.seen = false; if (b.rope) b.rope.visible = false; continue; }
      const lod = figs.lodFor(d2 / (k * k * 1.5)); g.write(bones, b.fig.off, lod); figs.draw(b.fig, lod); b.seen = true;
      const A = g.spec.attach, off = b.fig.off; for (const k in A) { const a = A[k]; boneP(bones, off, a[0], a[1], a[2], a[3], b.attach[k]); }
      // a led animal: the rope from its halter to the hand that holds it
      const w = b.lead, hand = w && !w.dead && w.g && w.g.pose && w.g.pose.wL, ch = b.attach.chin;
      // (a hand that is out of sight is not posed, so its last position is stale: no rope then, rather than one drawn down the street)
      if (hand && d2 < 90 * 90 && (hand[0] - ch[0]) ** 2 + (hand[1] - ch[1]) ** 2 + (hand[2] - ch[2]) ** 2 < 3.4 * 3.4) { if (!b.rope) b.rope = this.gear.rope(); if (b.rope) { b.rope.visible = true; this.gear.hang(b.rope, b.attach.chin, hand, 1.9); } }
      else if (b.rope) { this.gear.freeRope(b.rope); b.rope = null; }
      // sound: hooves on the paving close by, now and then a voice
      const au = this.app.audio; if (au && d2 < 900) { const F = g.feet; for (let k = 0; k < 4; k++) if (F[k].land) { F[k].land = false; if (au.step && g.spec.h > 0.9) au.step(F[k], 'stone', g.va > 3 ? 1.6 : 1.1); }
        if (b.mind && b.mind.voice) { if (au.event) au.event(b.mind.voice, b.attach.poll, { gain: 0.6 }); b.mind.voice = null; } }
      else if (b.mind) b.mind.voice = null;
    }
    this.gear.update(dt);
    this.ms += (performance.now() - t0 - this.ms) * 0.05;
  }
}
