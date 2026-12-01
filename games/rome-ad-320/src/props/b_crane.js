// Building 3: the treadwheel crane of the great building sites and the river wharves (as on the tomb of the Haterii).
// The load hangs at +z. Parts: base (trestles that carry the wheel), treadwheel (turns about x), jib (luffs about x).
import { M, C } from '../core/mats.js';
import { category, assemble, PROPS } from './reg.js';
import { pk, aim, TAU } from './lib.js';
import { turn } from './turn.js';
import { pipe, beam } from './solid.js';
import { ribbon } from './flat.js';

const def = category('building');
const OAK = 0x6b5238, FIR = 0x8a6a44, HEAD = [0, 8.7, 2.3];
const rope = (g, pts, L, r = 0.022) => { g.set(M.ROPE, 0x9a8460).ao(1); if (L === 0) ribbon(g, pts, r * 4, { side: [1, 0, 0] }); else pipe(g, pts, r, { segs: pk(L, 3, 3, 5), cap: 0 }); };

def('crane', { grip: [], carry: 'cart', mass: 2600, at: { hook: [0, 3.6, 2.3], head: HEAD, wheel: [0, 2.0, -1.7] },
  parts: { base: { prop: 'crane_base', at: [0, 0, 0] }, treadwheel: { prop: 'crane_treadwheel', at: [0, 0.3, -1.7], pivot: [0, 2.0, -1.7], axis: [1, 0, 0] }, jib: { prop: 'crane_jib', at: [0, 0, 0], pivot: [0, 0.2, 0.3], axis: [1, 0, 0] } } },
(g, o) => assemble(g, 'crane', o));

def('crane_base', { carry: 'cart', mass: 700 }, (g, o, L) => {
  g.set(M.WOOD, OAK).ao(1);
  for (const s of [-1, 1]) {
    const x = s * 0.85;
    for (const dz of [-1.5, 1.5]) { if (L === 0) ribbon(g, [[x, 0, -1.7 + dz], [x, 2.05, -1.7]], 0.2, { side: [0, 0, 1] }); else beam(g, [x, 0.1, -1.7 + dz], [x, 2.12, -1.7 + dz * 0.04], 0.16, 0.18, { up: [1, 0, 0], caps: L === 2 }); }
    if (L > 0) { beam(g, [x, 0.1, -3.5], [x, 0.1, 0.5], 0.18, 0.2, { caps: L === 2 }); if (L === 2) { beam(g, [x, 1.0, -2.42], [x, 1.0, -0.98], 0.1, 0.12, { caps: false }); g.set(M.IRON, C.iron).ao(0.5); g.box(x - 0.1, 1.9, -1.82, x + 0.1, 2.14, -1.58); g.set(M.WOOD, OAK).ao(1); } }
  }
  if (L === 2) for (const z of [-3.4, 0.4]) beam(g, [-1.1, 0.26, z], [1.1, 0.26, z], 0.16, 0.14);
});

// The treadwheel: two men walk inside it and their weight winds the rope on the axle.
def('crane_treadwheel', { grip: [], carry: 'cart', mass: 600, at: { hub: [0, 1.7, 0], tread: [0, 0.12, 0] } }, (g, o, L) => {
  const R = 1.7, w = 0.55, segs = pk(L, 8, 12, 24);
  g.set(M.WOOD, FIR).ao(1); aim(g, [0, R, 0], [1, 0, 0]);
  turn(g, [[R, -w], [R, w]], { segs, wood: true, staves: segs * 2 });                                     // outside of the drum
  if (L === 2) { g.ao(0.7); turn(g, [[R - 0.06, w], [R - 0.06, -w]], { segs, wood: true, staves: segs * 2 }); g.ao(1); }   // the floor the men tread
  g.hex(OAK);
  for (const s of [-1, 1]) {
    if (L > 0) turn(g, s > 0 ? [[R, w], [R - 0.22, w]] : [[R - 0.22, -w], [R, -w]], { segs });
    const n = pk(L, 2, 4, 8);
    for (let i = 0; i < n / 2; i++) { const a = i / n * TAU + 0.2, c = Math.cos(a) * (R - 0.1), sn = Math.sin(a) * (R - 0.1); if (L < 2) ribbon(g, [[c, s * w, sn], [-c, s * w, -sn]], 0.12, { side: [-sn, 0, c] }); else beam(g, [c, s * w, sn], [-c, s * w, -sn], 0.07, 0.11, { up: [0, 1, 0], caps: false }); }
  }
  if (L > 0) pipe(g, [[0, -1.05, 0], [0, 1.05, 0]], 0.14, { segs: pk(L, 4, 5, 10), wood: true, cap: L === 2 ? 3 : 0 });
  if (L > 0) { g.set(M.ROPE, 0x9a8460); turn(g, [[0.16, 0.7], [0.19, 0.75], [0.19, 0.95], [0.16, 1.0]], { segs: pk(L, 4, 6, 10) }); }
  g.pop();
});

// The jib: two fir masts lashed at the head, braced by rungs, with the tackle and its stays.
def('crane_jib', { grip: [], carry: 'cart', mass: 1100, at: { head: HEAD, hook: [0, 3.6, 2.3] } }, (g, o, L) => {
  g.set(M.WOOD, FIR).ao(1);
  for (const s of [-1, 1]) { const a = [s * 1.2, 0.2, 0.3], b = [s * 0.08, HEAD[1], HEAD[2]]; if (L === 0) ribbon(g, [a, b], 0.26, { side: [0, 0, 1] }); else pipe(g, [a, b], [0.14, 0.1], { segs: pk(L, 4, 5, 8), wood: true, cap: L === 2 ? 3 : 0 }); }
  if (L > 0) for (let i = 1; i <= pk(L, 0, 3, 7); i++) { const t = i / (pk(L, 0, 3, 7) + 1), y = 0.2 + t * (HEAD[1] - 0.2), z = 0.3 + t * (HEAD[2] - 0.3), x = 1.2 - t * 1.12; if (L === 1) ribbon(g, [[-x, y, z], [x, y, z]], 0.1, { side: [0, 1, 0] }); else beam(g, [-x - 0.1, y, z], [x + 0.1, y, z], 0.07, 0.09); }
  for (const s of L ? [-1, 1] : [0]) rope(g, [HEAD, [s * 1.6, 0.05, -4.6]], L);                          // back stays to their stakes
  if (L > 0) rope(g, [[0, 2.15, -1.7], [0, HEAD[1] - 0.25, HEAD[2] - 0.05]], L, 0.018);                  // the fall, from the axle up to the head
  rope(g, [[0, HEAD[1] - 0.3, HEAD[2]], [0, 4.1, 2.3]], L, 0.03);
  if (L === 2) { g.push().translate(0, HEAD[1] - 0.72, HEAD[2]); PROPS.pulley_block(g, { lod: 0 }); g.pop(); g.push().translate(0, 3.66, 2.3); PROPS.pulley_block(g, { lod: 1 }); g.pop(); }
  if (L === 1) { g.set(M.WOOD, OAK); for (const y of [HEAD[1] - 0.7, 3.68]) g.box(-0.07, y, 2.24, 0.07, y + 0.32, 2.36); }
  if (L > 0) { g.set(M.IRON, C.iron).ao(0.5); pipe(g, [[0, 3.66, 2.3], [0, 3.55, 2.3], [0.07, 3.48, 2.3], [0.1, 3.55, 2.3]], 0.02, { segs: pk(L, 3, 3, 5) }); g.set(M.WOOD, OAK); if (L === 2) for (const s of [-1, 1]) pipe(g, [[s * 1.6, 0, -4.6], [s * 1.6, 0.5, -4.7]], 0.06, { segs: 6, wood: true, cap: 2 }); }
});
