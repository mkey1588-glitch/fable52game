// Containers 3: chest (with its lid as a moving part), casket, crate, barrel.
import { M, C } from '../core/mats.js';
import { category, assemble } from './reg.js';
import { pk, shade } from './lib.js';
import { turn } from './turn.js';
import { plank, torus } from './solid.js';
import { fillTop } from './fill.js';
import { hoop } from './v_bucket.js';

const def = category('containers');
const OAK = 0x7a5a3a, FIR = 0xa68558;

// Chest (arca) of oak boards bound with iron: clothes, tools, a shop's stock. Parts: body, lid (hinged at the back).
def('chest', { grip: [[0.47, 0.3, 0, 0, 0, 1], [-0.47, 0.3, 0, 0, 0, 1]], carry: 'two', mass: 38, at: { top: 0.5, seat: [0, 0.5, 0] },
  parts: { body: { prop: 'chest_body', at: [0, 0, 0] }, lid: { prop: 'chest_lid', at: [0, 0.4, -0.24], pivot: [0, 0.44, -0.24], axis: [1, 0, 0] } } }, (g, o) => assemble(g, 'chest', o));
def('chest_body', { carry: 'two', mass: 30 }, (g, o, L) => {
  const hex = o.tint ?? OAK; g.set(M.WOOD, hex).ao(1);
  if (L === 0) { plank(g, -0.45, 0, -0.24, 0.45, 0.44, 0.24, 'y-y+'); return; }
  plank(g, -0.45, 0.03, 0.215, 0.45, 0.44, 0.24); plank(g, -0.45, 0.03, -0.24, 0.45, 0.44, -0.215);
  plank(g, -0.45, 0.03, -0.215, -0.425, 0.44, 0.215, 'z+z-', 2); plank(g, 0.425, 0.03, -0.215, 0.45, 0.44, 0.215, 'z+z-', 2);
  g.ao(0.55); plank(g, -0.425, 0.05, -0.215, 0.425, 0.07, 0.215, 'x+x-z+z-y-'); g.ao(1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) plank(g, sx * 0.43 - 0.03, 0, sz * 0.22 - 0.03, sx * 0.43 + 0.03, 0.05, sz * 0.22 + 0.03, 'y+');
  g.set(M.IRON, C.iron).ao(0.4);
  for (const x of [-0.3, 0.3]) g.box(x - 0.025, 0.03, 0.24, x + 0.025, 0.44, 0.244, 'z-');
  g.ao(0.75).box(-0.05, 0.3, 0.24, 0.05, 0.4, 0.246, 'z-');                                         // lock plate, rubbed bright
  if (L === 2) for (const s of [-1, 1]) { g.ao(0.9).push().translate(s * 0.456, 0.3, 0).rotZ(Math.PI / 2); torus(g, 0.04, 0.006, { segs: 12, tsegs: 4 }); g.pop(); }
});
def('chest_lid', { grip: [[0, 0.1, 0.46, 1, 0, 0]], carry: 'two', mass: 8 }, (g, o, L) => {          // the hinge line is at y = 0.04, z = 0
  const hex = o.tint ?? OAK; g.set(M.WOOD, hex).ao(1).push().translate(0, 0.04, 0);
  plank(g, -0.46, 0, 0, 0.46, 0.035, 0.49, L === 0 ? 'y-' : '');
  if (L === 0) { g.pop(); g.set(M.IRON, C.iron).ao(0.6).box(-0.03, 0, 0.49, 0.03, 0.07, 0.496, 'z-'); return; }
  for (const x of [-0.3, 0.3]) plank(g, x - 0.03, 0.035, 0.01, x + 0.03, 0.055, 0.48, 'y-', 2);
  g.set(M.IRON, C.iron).ao(0.4); for (const x of [-0.3, 0.3]) g.box(x - 0.022, 0.055, 0, x + 0.022, 0.059, 0.49, 'y-');
  g.ao(0.8).box(-0.03, -0.04, 0.49, 0.03, 0.03, 0.496, 'z-');                                        // hasp
  g.pop();
});

// Casket for jewellery, coin or documents: wood faced with bronze sheet, on four feet. variant: 'open'
def('casket', { grip: [[0.15, 0.1, 0, 0, 0, 1], [-0.15, 0.1, 0, 0, 0, 1]], carry: 'two', mass: 3 }, (g, o, L) => {
  const hex = o.tint ?? 0x5c3a26; g.set(M.PAINTWOOD, hex).ao(1);
  g.box(-0.15, L === 0 ? 0 : 0.02, -0.1, 0.15, 0.15, 0.1, L === 0 ? 'y-' : '');
  if (o.variant === 'open') { g.push().translate(0, 0.15, -0.1).rotX(-1.9); g.box(-0.152, 0, 0, 0.152, 0.03, 0.2); g.pop(); g.set(M.CLOTH, 0x7a2a2a).ao(0.6).box(-0.14, 0.151, -0.09, 0.14, 0.153, 0.09, 'y-'); }
  else g.box(-0.152, 0.15, -0.102, 0.152, 0.18, 0.102, 'y-');
  if (L === 0) return;
  g.set(M.BRONZE, C.bronze).ao(0.6);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.box(sx * 0.135 - 0.015, 0, sz * 0.085 - 0.015, sx * 0.135 + 0.015, 0.02, sz * 0.085 + 0.015, 'y+'); g.box(sx * 0.151 - 0.002, 0.02, sz * 0.101 - 0.002, sx * 0.151 + 0.002, 0.15, sz * 0.101 + 0.002); }
  g.ao(0.9).box(-0.025, 0.09, 0.1, 0.025, 0.14, 0.104, 'z-');
  if (L === 2) for (const x of [-0.09, 0.09]) { g.ao(0.5).box(x - 0.03, 0.04, 0.1, x + 0.03, 0.13, 0.1015, 'z-'); }
});

// Slatted crate. fill: what shows between the slats and over the top
def('crate', { grip: [[0.3, 0.3, 0, 0, 0, 1], [-0.3, 0.3, 0, 0, 0, 1]], carry: 'two', mass: 18, at: { top: 0.4 } }, (g, o, L) => {
  const hex = o.tint ?? FIR, w = 0.3, d = 0.2, h = 0.4; g.set(M.WOOD, hex).ao(1);
  if (L === 0) { plank(g, -w, 0, -d, w, h, d, 'y-'); return; }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) plank(g, sx * (w - 0.02) - 0.02, 0, sz * (d - 0.02) - 0.02, sx * (w - 0.02) + 0.02, h, sz * (d - 0.02) + 0.02, 'y-');
  const rows = pk(L, 0, 2, 3);
  for (let i = 0; i < rows; i++) { const y = 0.03 + i * (h - 0.11) / (rows - 1); for (const s of [-1, 1]) { plank(g, -w, y, s * d - 0.006, w, y + 0.07, s * d + 0.006, 'x+x-'); plank(g, s * w - 0.006, y, -d, s * w + 0.006, y + 0.07, d, 'z+z-', 2); } }
  g.hex(shade(hex, 0.85)).ao(0.6); plank(g, -w + 0.01, 0.02, -d + 0.01, w - 0.01, 0.035, d - 0.01, 'x+x-z+z-');
  if (o.fill) { g.push().translate(0, 0.3, 0).scale(1, 1, d / w); fillTop(g, o.fill, w - 0.03, 0, L, { def: 'apples', heap: 0.3, seed: o.seed }); g.pop(); }
});

// Barrel (cupa): tall and slender, of fir staves under bands of hazel hoops - wine from Gaul and the north. variant: 'lying'
def('barrel', { grip: [[0.3, 0.9, 0, 0, 0, 1], [-0.3, 0.9, 0, 0, 0, 1]], carry: 'cart', mass: 190, at: { top: 1.1 } }, (g, o, L) => {
  const hex = o.tint ?? 0x9a7a52, lie = o.variant === 'lying';
  g.push(); if (lie) g.translate(0, 0.3, 0).rotZ(Math.PI / 2).translate(0, -0.55, 0);
  g.set(M.WOOD, hex).ao(1);
  const prof = [[0, 0.03], [0.2, 0.03, 1], [0.215, 0, 1], [0.225, 0], [0.275, 0.25], [0.3, 0.55], [0.275, 0.85], [0.225, 1.1], [0.215, 1.1, 1], [0.2, 1.07, 1], [0, 1.07]];
  turn(g, L === 0 ? [[0, 0], [0.225, 0, 1], [0.3, 0.55], [0.225, 1.1, 1], [0, 1.1]] : prof, { segs: pk(L, 6, 12, 24), wood: true, staves: 18, crease: 0.8 });
  if (L > 0) { g.hex(0x5a4630); for (const [y, r] of L === 1 ? [[0.13, 0.258], [0.97, 0.258]] : [[0.07, 0.239], [0.13, 0.251], [0.19, 0.263], [0.91, 0.263], [0.97, 0.251], [1.03, 0.239]]) hoop(g, r + 0.002, y, L === 1 ? 0.16 : 0.045, L, 0.006); }
  if (L === 2) { g.set(M.WOOD, 0x4a3626); g.push().translate(0.3, 0.55, 0).rotZ(-Math.PI / 2); g.cyl(0, 0, 0, 0.022, 0.02, 8, true); g.pop(); }
  g.pop();
  if (lie && L > 0) { g.set(M.WOOD, OAK); for (const z of [-0.3, 0.3]) for (const s of [-1, 1]) plank(g, s * 0.17 - 0.07, 0, z - 0.04, s * 0.17 + 0.07, 0.06, z + 0.04, 'y-'); }
});
