// Plain poses of the street, used until the actions library (src/people/acts) is there, and for any name it
// lacks. A pose is driven like an action of that library: c = pose(g, name, opts); c.update(dt, ctx) every frame
// before g.write(); c.stop() eases out and c.done turns true; c.cue is set for one frame when something
// happens ('give', 'take', 'strike', 'set-down', 'lift').
const REST = [0, 0.2, 0.07], sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), ease = (t) => t * t * (3 - 2 * t);
// Arm poses: L / R = [pitch, bend, out,  swing of pitch, swing of bend, beats per second]; chest, head = pitch;
// stoop; talk; full = takes the whole body (the figure should stand still); once = ends by itself after so many seconds.
const ARMS = {
  crook: { L: [0.5, 1.72, 0.02] },                                          // in the crook of the left arm
  hand: { R: [0.04, 0.14, 0.05, 0.05, 0, 0] },                              // hanging from the right hand
  handL: { L: [0.04, 0.14, 0.05, 0.05, 0, 0] },
  both: { L: [0.72, 1.32, -0.06], R: [0.72, 1.32, -0.06] },                 // held in front in both hands
  back: { L: [0.95, 2.15, 0.1], R: [0.95, 2.15, 0.1], stoop: 0.8, chest: 0.22 },   // on the back, both hands at the shoulders
  hip: { L: [0.28, 1.25, 0.36] },                                           // on the left hip, the arm round it
  over: { L: [2.45, 1.55, 0.5], R: [2.45, 1.55, 0.5], stoop: 0.4, head: 0.14 },    // a cloak held over the head
  lead: { L: [-0.5, 0.2, 0.1] },                                            // a rope trailing from the left hand
  staff: { R: [0.42, 0.75, 0.1, 0.18, 0.1, 0] },                            // leaning on a stick
  talk: { R: [0.32, 1.6, 0.12, 0.16, 0.35, 2.2], talk: 1 },
  listen: { L: [0.32, 1.62, -0.12], R: [0.36, 1.5, -0.14], head: 0.04 },    // arms loosely crossed
  greet: { R: [2.15, 0.7, 0.36, 0.1, 0.2, 4.5], talk: 0.6, once: 1.2 },                      // a hand raised to an acquaintance in passing
  call: { R: [1.7, 0.5, 0.3, 0.2, 0.3, 1.6], talk: 1, head: -0.1 },         // a seller crying his goods
  point: { R: [1.45, 0.12, 0.2], talk: 0.5 },
  hips: { L: [0.1, 1.5, 0.7], R: [0.1, 1.5, 0.7] },
  arms: { L: [0.4, 1.75, -0.2], R: [0.45, 1.65, -0.22] },                   // arms folded
  lean: { L: [0.42, 1.2, 0.12], R: [0.4, 1.15, 0.1], chest: 0.34, head: -0.1, full: true },  // forearms on a sill or a rail
  beg: { R: [1.0, 0.75, 0.1, 0.06, 0.06, 0.4], head: 0.25, chest: 0.2, talk: 0.25, full: true },
  pray: { R: [1.95, 1.9, 0.1, 0.1, 0.2, 0.25], L: [0.5, 1.5, -0.05], head: 0.22, talk: 0.3, full: true },   // the hand to the lips, head bowed
  drink: { R: [1.6, 2.25, 0.12, 0.2, 0.25, 0.35], head: -0.16, full: false },
  eat: { L: [0.62, 1.4, -0.02], R: [1.2, 1.95, 0.1, 0.55, 0.45, 0.55], head: 0.1 },         // a bowl in the left hand, the right goes to the mouth
  cheer: { L: [2.6, 0.4, 0.3, 0.2, 0.2, 3], R: [2.5, 0.4, 0.3, 0.2, 0.2, 3.3] },
  shiver: { L: [0.45, 1.8, -0.22, 0.03, 0.03, 7], R: [0.5, 1.7, -0.24, 0.03, 0.03, 7.4], stoop: 0.5 },      // hugging oneself in the wet
  rest: { L: [0.3, 1.1, 0.02], R: [0.3, 1.1, 0.02], chest: 0.12, head: 0.1 },               // hands in the lap (seated)
  tally: { L: [0.7, 1.4, -0.05], R: [0.8, 1.35, -0.1, 0.05, 0.1, 2.5], head: 0.32 },        // telling coins in the palm
  drunk: { L: [0.2, 0.5, 0.35, 0.3, 0.2, 0.5], R: [0.5, 0.9, 0.3, 0.4, 0.3, 0.37], head: 0.2, chest: 0.12 },
};

export class Pose {
  constructor(g, name, o, f) { this.g = g; this.name = name; this.o = o || {}; this.f = f; this.t = 0; this.k = 0; this.out = false; this.done = false; this.cue = null; this.grips = null; this.s0 = g.stoop; this.L = [0, 0, 0]; this.R = [0, 0, 0]; this.ph = Math.random() * 6; }
  update(dt, ctx) {
    this.t += dt; this.cue = null; this.k = sat(this.k + (this.out ? -dt * 3.5 : dt * 3));
    if (this.out && this.k <= 0) { this.clear(); this.done = true; return; }
    this.f(this, ease(this.k), dt, ctx || this.o);
  }
  stop() { this.out = true; }
  // give the figure back as it was
  clear() {
    const g = this.g, h = g.hold; if (h) { if (h.L === this.L) h.L = null; if (h.R === this.R) h.R = null; }
    if (this.hand) { g.handL = g.handR = null; } g.talk = 0; g.chestPitch = 0; g.headPitch = 0; g.stoop = this.s0; g.stance = null; g.drop = 0; g.grip[0] = g.grip[1] = 0.18; if (this.P) g.posture = null;
  }
  arm(side, a, k) {
    const out = this[side], h = this.g.hold || (this.g.hold = { L: null, R: null }), w = a.length > 3 ? Math.sin(this.t * a[5] * 6.283 + this.ph) : 0;
    out[0] = REST[0] + (a[0] + (a[3] || 0) * w - REST[0]) * k; out[1] = REST[1] + (a[1] + (a[4] || 0) * w - REST[1]) * k; out[2] = REST[2] + (a[2] - REST[2]) * k; h[side] = out;
  }
}
function arms(c, k) {
  const A = c.A, g = c.g; if (A.L) c.arm('L', A.L, k); if (A.R) c.arm('R', A.R, k);
  if (A.chest !== undefined) g.chestPitch = A.chest * k; if (A.head !== undefined) g.headPitch = A.head * k;
  if (A.stoop !== undefined) g.stoop = c.s0 + (A.stoop - c.s0) * k * (A.stoop > c.s0 ? 1 : 0); if (A.talk) g.talk = A.talk * k;
  if (A.once && c.t > A.once && !c.out) c.stop();
}
export const SPECIAL = {};                                // poses that need more than arm angles (poses2.js fills this)
export const names = () => Object.keys(ARMS).concat(Object.keys(SPECIAL));
// A pose controller for a Gait, or null if the name is unknown.
export function pose(g, name, o) {
  const A = ARMS[name]; if (A) { const c = new Pose(g, name, o, arms); c.A = A; c.layer = A.full ? 'full' : 'upper'; return c; }
  const S = SPECIAL[name]; if (S) { const c = new Pose(g, name, o, S.f); c.layer = S.layer || 'full'; c.hand = true; if (S.init) S.init(c); return c; }
  return null;
}
