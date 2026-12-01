// Poses that reach for something: the crafts practised at `work` spots (hands at the spot's `hand` point),
// handing over and taking, setting a load down and picking it up, sweeping, children's games.
// ctx = { hand, target } as for the actions library. See poses.js.
import { SPECIAL } from './poses.js';

// [hands that move ('R' right, 'B' both together, 'A' both in turn), up, forward, sideways (m), beats per second,
//  snap (the hand comes down hard), bend of the back, tool in the right hand, cue on each beat, right hand held higher by]
const WORK = {
  knead: ['B', 0.05, 0.11, 0, 1.2, 0, 0.3], hammer: ['R', 0.34, 0.05, 0, 1.7, 1, 0.22, 'hammer', 'strike'], pour: ['R', 0.1, 0, 0.05, 0.3, 0, 0.12, null, 'pour', 0.12],
  weigh: ['R', 0.03, 0, 0.02, 0.5, 0, 0.05, null, null, 0.32], grind: ['B', 0, 0.12, 0.12, 0.8, 0, 0.3], saw: ['R', 0.02, 0.2, 0, 1.5, 0, 0.3],
  write: ['R', 0.008, 0.01, 0.03, 2.2, 0, 0.3], cut: ['R', 0.16, 0.02, 0, 1.3, 1, 0.2, 'knife', 'strike'], stir: ['R', 0, 0.08, 0.08, 1, 0, 0.18, null, null, 0.1],
  weave: ['A', 0, 0.02, 0.22, 0.8, 0, 0.1], scrub: ['B', 0.02, 0.16, 0, 1.6, 0, 0.45], carve: ['R', 0.12, 0.03, 0, 2.6, 1, 0.25, 'hammer', 'strike'],
  count: ['R', 0.01, 0.02, 0.06, 2, 0, 0.25], shave: ['R', 0.03, 0.01, 0.03, 1.2, 0, 0.1, 'knife'], stitch: ['R', 0.14, 0.02, 0.1, 0.9, 0, 0.2],
  turn: ['B', 0.01, 0, 0.01, 1, 0, 0.35], serve: ['B', 0, 0, 0, 0, 0, 0.06], fill: ['B', 0, 0, 0, 0, 0, 0.5], tread: ['B', 0, 0, 0, 0, 0, 0.1],
  give: ['R', 0, 0, 0, 0, 0, 0.1], take: ['R', 0, 0, 0, 0, 0, 0.1], sweep: ['R', 0, 0.1, 0.3, 0.7, 0, 0.3, 'broom'],
};

function init(c) {
  c.W = WORK[c.name]; c.tool = c.W[7] || null; c.beat = 0; c.pl = [0, 0, 0]; c.pr = [0, 0, 0]; c.dl = [0, 0, 1]; c.dr = [0, 0, 1]; c.nl = [0, -1, 0]; c.nr = [0, -1, 0];
  c.hl = { p: c.pl, dir: c.dl, n: c.nl }; c.hr = { p: c.pr, dir: c.dr, n: c.nr };
}
// Both hands to a point within reach (the spot's hand point, a partner's hand, or just in front), moving to the craft's rhythm.
function work(c, k, dt, ctx) {
  const g = c.g, W = c.W, s = g.s, fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), lx = fz, lz = -fx, sy = g.pelvisY + 0.42 * s;
  const give = c.name === 'give' || c.name === 'take', H = give ? (ctx && ctx.target) || null : (ctx && ctx.hand) || c.o.hand;
  let bx = g.x + fx * 0.42 * s, by = g.y + (give ? 1.08 : 0.95) * s, bz = g.z + fz * 0.42 * s;
  if (H) { let dx = H[0] - g.x, dy = H[1] - sy, dz = H[2] - g.z; const d = Math.hypot(dx, dy, dz), m = (give ? 0.6 : 0.54) * s; if (d > m) { dx *= m / d; dy *= m / d; dz *= m / d; } bx = g.x + dx; by = sy + dy; bz = g.z + dz; }
  const ph = c.t * W[4] * 6.283, sn = Math.sin(ph), cs = Math.cos(ph), u = W[5] ? Math.pow(0.5 - 0.5 * cs, 2.5) : sn;
  if (W[8] && W[4]) { const b = Math.floor(ph / 6.283); if (b !== c.beat) { c.beat = b; c.cue = W[8]; } }
  if (give && !c.gave && c.k >= 1 && c.t > 0.7) { c.gave = true; c.cue = c.name; }
  for (let side = 0; side < 2; side++) {
    const sg = side ? -1 : 1, T = side ? c.pr : c.pl, D = side ? c.dr : c.dl, Nn = side ? c.nr : c.nl;
    if (give && !side) { g.handL = null; continue; }
    const mv = W[0] === 'B' || W[0] === 'A' || side === 1, a = W[0] === 'A' && !side ? -1 : 1, up = mv ? W[1] * u * a : 0, fw = mv ? W[2] * sn * a : 0, sd = mv ? W[3] * cs * a : 0;
    const off = give ? -0.03 : sg * 0.11 * s, hx = g.x + lx * sg * 0.21 * s, hy = g.pelvisY - 0.1 * s, hz = g.z + lz * sg * 0.21 * s;     // where the hand hangs at rest
    const tx = bx + lx * (off + sd) + fx * fw, ty = by + up + (side ? W[9] || 0 : 0), tz = bz + lz * (off + sd) + fz * fw;
    T[0] = hx + (tx - hx) * k; T[1] = hy + (ty - hy) * k; T[2] = hz + (tz - hz) * k;
    const tip = W[5] ? 0.9 - u * 1.3 : give ? 0 : 0.35;             // the wrist cocks back as a hammer rises
    D[0] = fx * Math.cos(tip); D[1] = -Math.sin(tip); D[2] = fz * Math.cos(tip);
    if (give) { Nn[0] = 0; Nn[1] = 1; Nn[2] = 0; } else if (W[7] && side) { Nn[0] = lx; Nn[1] = 0; Nn[2] = lz; } else { Nn[0] = 0; Nn[1] = -1; Nn[2] = 0; }
    if (side) g.handR = c.hr; else g.handL = c.hl;
    g.grip[side] = W[7] && side ? 0.95 : give ? 0.05 : 0.3;
  }
  g.chestPitch = W[6] * k + (W[5] ? -0.08 * u * k : 0); g.headPitch = (give ? 0.05 : 0.22) * k;
  if (c.name === 'tread') g.drop = (0.04 + 0.04 * Math.sin(c.t * 5)) * k;
}
for (const n in WORK) SPECIAL[n] = { f: work, init, layer: n === 'give' || n === 'take' ? 'upper' : 'full' };

// A load on the right shoulder or on the head: the right hand goes up to steady it. o.r, o.top: radius and height of the load.
function steady(c, k) {
  const g = c.g, hp = g.pose.headPos, s = g.s, r = c.o.r || 0.15, fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), rx = -fz, rz = fx, head = c.name === 'head'; if (!hp) return;
  const out = head ? r * 0.9 : 0.2 * s + r * 0.75, up = head ? 0.115 * s + Math.min(0.15, (c.o.top || 0.2) * 0.5) : -0.27 * s + r * 1.7, fw = head ? 0 : 0.12;
  const hx = g.x + rx * 0.21 * s, hy = g.pelvisY - 0.1 * s, hz = g.z + rz * 0.21 * s, T = c.pr;
  T[0] = hx + (hp[0] + rx * out + fx * fw - hx) * k; T[1] = hy + (hp[1] + up - hy) * k; T[2] = hz + (hp[2] + rz * out + fz * fw - hz) * k;
  c.dr[0] = fx * 0.3 - rx * 0.2; c.dr[1] = 1; c.dr[2] = fz * 0.3 - rz * 0.2; c.nr[0] = -rx; c.nr[1] = -0.4; c.nr[2] = -rz; g.handR = c.hr; g.grip[1] = 0.35;
  if (!head) g.stoop = c.s0 + (0.3 - c.s0) * k * (c.s0 < 0.3 ? 1 : 0);
}
const hands = (c) => { c.pr = [0, 0, 0]; c.dr = [0, 1, 0]; c.nr = [0, -1, 0]; c.hr = { p: c.pr, dir: c.dr, n: c.nr }; };
SPECIAL.shoulder = { f: steady, init: hands, layer: 'upper' }; SPECIAL.head = { f: steady, init: hands, layer: 'upper' };

// Bend, put the load down (cue 'set-down') or take it up (cue 'lift'), straighten. Ends by itself.
function stoop(c, k, dt) {
  const g = c.g, t = c.t, b = t < 0.7 ? t / 0.7 : t < 1.0 ? 1 : Math.max(0, 1 - (t - 1.0) / 0.6), e = b * b * (3 - 2 * b);
  g.chestPitch = 0.95 * e; g.headPitch = 0.2 * e; g.drop = 0.22 * e; c.arm('L', DOWNARM, e); c.arm('R', DOWNARM, e);
  if (!c.gave && t > 0.75) { c.gave = true; c.cue = c.name === 'lift' ? 'lift' : 'set-down'; }
  if (t > 1.6 && !c.out) { g.drop = 0; c.stop(); }
}
const DOWNARM = [1.25, 0.25, 0.05];
SPECIAL.setdown = { f: stoop, layer: 'full' }; SPECIAL.lift = { f: stoop, layer: 'full' };

// Children at a game of nuts: squatting, tossing a nut at the heap.
function nuts(c, k) {
  const g = c.g, w = Math.sin(c.t * 2.1 + c.ph), th = Math.max(0, w);
  g.posture = c.out ? null : c.P || (c.P = { kind: 'squat' }); c.arm('R', [0.9 + th * 0.7, 0.9 - th * 0.6, 0.1], k); c.arm('L', [0.6, 1.5, 0.1], k); g.headPitch = 0.2 * k;
}
SPECIAL.nuts = { f: nuts, layer: 'full' };
