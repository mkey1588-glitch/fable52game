// Building 2: the site (mortar tub and hoe, lime sack, pulley block, scaffolding pole, a bay of scaffolding).
import { M, C } from '../core/mats.js';
import { category, PROPS } from './reg.js';
import { pk, aim } from './lib.js';
import { turn } from './turn.js';
import { pipe, plank, torus } from './solid.js';
import { plate, ribbon, ngon } from './flat.js';
import { fillTop } from './fill.js';
import { haft, ASH_WOOD } from './t_smith.js';

const def = category('building');
const FIR = 0xa68558;
const lash = (g, p, L, r = 0.07) => { if (L < 2) return; g.set(M.ROPE, 0x9a8460).ao(1).push().translate(p[0], p[1], p[2]); torus(g, r, 0.012, { segs: 8, tsegs: 3 }); g.pop(); };

// Mortar tub: a wide wooden trough in which lime and sand are worked up. fill: mortar (default), lime, sand, water
def('mortar_tub', { grip: [[0.55, 0.2, 0, 0, 0, 1], [-0.55, 0.2, 0, 0, 0, 1]], carry: 'two', mass: 60, at: { top: 0.22 } }, (g, o, L) => {
  g.set(M.WOOD, 0x8a7458).ao(1);
  if (L === 0) plank(g, -0.55, 0, -0.35, 0.55, 0.22, 0.35, 'y+');
  else { plank(g, -0.55, 0, -0.35, 0.55, 0.03, 0.35); for (const s of [-1, 1]) { plank(g, -0.55, 0.03, s * 0.335 - 0.015, 0.55, 0.22, s * 0.335 + 0.015, 'y-'); plank(g, s * 0.535 - 0.015, 0.03, -0.32, s * 0.535 + 0.015, 0.22, 0.32, 'y-z+z-', 2); } }
  if (o.fill !== false) { g.push().translate(0, 0.15, 0).scale(1, 1, 0.62); fillTop(g, o.fill && o.fill !== true ? o.fill : 'mortar', 0.515, 0, L, { heap: 0.08 }); g.pop(); }
  if (L === 2) { g.set(M.PLASTER, 0xe2ddd0).ao(1); for (const [x, z] of [[0.3, 0.352], [-0.2, 0.352], [0.552, 0.1]]) g.box(x - 0.06, 0.14, z - 0.001, x + 0.05, 0.22, z + 0.001); }      // slopped lime
});

// Mortar hoe: the long-handled rake that mixes the tub.
def('mortar_hoe', { grip: [[-0.6, 0.02, 0, 1, 0, 0], [-0.1, 0.02, 0, 1, 0, 0]], carry: 'shoulder', mass: 2.4 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.9, 0.018, 0], [0.5, 0.018, 0], 0.018, L, 0.1, 0.6);
  g.set(M.IRON, C.iron).ao(0.6).push().translate(0.5, 0.002, 0).rotY(Math.PI / 2).rotX(-0.25);
  plate(g, [[-0.07, 0], [0.07, 0], [0.085, 0.16], [-0.085, 0.16]], L ? -0.004 : 0, L ? 0.004 : 0, L ? {} : { caps: 2, walls: false }); g.pop();
  if (L === 2) { g.set(M.PLASTER, 0xd9d4c8).ao(1); g.box(0.49, 0.1, -0.07, 0.512, 0.16, 0.07); }
});

// Sack of slaked lime, white with its own dust.
def('lime_sack', { grip: [[0, 0.66, 0, 1, 0, 0]], carry: 'shoulder', mass: 35 }, (g, o, L) => {
  PROPS.sack(g, { lod: L, tint: 0xd8d2c2, seed: o.seed });
  if (L > 0) { g.set(M.PLASTER, 0xeeeae0).ao(1); ngon(g, 0.38, pk(L, 6, 8, 14), 0.003, { rz: 0.3 }); }
});

// Pulley block (trochlea) with two sheaves in a wooden shell, hung by its strop; a rope is rove through it.
def('pulley_block', { grip: [[0, 0.42, 0, 1, 0, 0]], mass: 6, at: { hang: [0, 0.44, 0], rope: [0, 0.12, 0] } }, (g, o, L) => {
  g.set(M.WOOD, 0x7a5a3a).ao(1);
  for (const z of L ? [-0.05, 0, 0.05] : [0]) { g.push().translate(0, 0, z); plate(g, [[-0.05, 0.03], [0.05, 0.03], [0.08, 0.12], [0.07, 0.26], [0.03, 0.33], [-0.03, 0.33], [-0.07, 0.26], [-0.08, 0.12]], L ? -0.012 : -0.06, L ? 0.012 : 0.06); g.pop(); }
  if (L > 0) { g.set(M.WOOD, 0x9a7a52); for (const z of [-0.025, 0.025]) { aim(g, [0, 0.14, z - 0.012], [0, 0, 1]); turn(g, [[0, 0], [0.06, 0, 1], [0.052, 0.012], [0.06, 0.024, 1], [0, 0.024]], { segs: pk(L, 6, 8, 14) }); g.pop(); } g.set(M.IRON, C.iron).ao(0.5); pipe(g, [[0, 0.14, -0.07], [0, 0.14, 0.07]], 0.008, { segs: pk(L, 3, 4, 6) }); }
  g.set(M.IRON, C.iron).ao(0.5); const hook = [[0, 0.33, 0], [0, 0.4, 0], [0.03, 0.43, 0], [0.045, 0.4, 0], [0.03, 0.375, 0]];
  if (L === 0) ribbon(g, hook, 0.02, { side: [0, 0, 1] }); else pipe(g, hook, 0.008, { segs: pk(L, 3, 4, 6), sub: pk(L, 1, 1, 3) });
  g.set(M.ROPE, 0x9a8460).ao(1); if (L > 0) for (const z of [-0.025, 0.025]) for (const s of [-1, 1]) pipe(g, [[s * 0.055, 0.14, z], [s * 0.055, 0, z]], 0.009, { segs: pk(L, 3, 3, 5), cap: 0 });
});

// Scaffolding pole of fir.
def('scaffold_pole', { grip: [[-1.0, 0.05, 0, 1, 0, 0], [1.0, 0.05, 0, 1, 0, 0]], carry: 'shoulder', mass: 22 }, (g, o, L) => {
  g.set(M.WOOD, FIR).ao(1); if (L === 0) ribbon(g, [[-2.4, 0.05, 0], [2.4, 0.045, 0]], 0.1, { side: [0, 0, 1] }); else pipe(g, [[-2.4, 0.052, 0], [2.4, 0.042, 0]], [0.054, 0.044], { segs: pk(L, 4, 5, 8), wood: true });
});

// A bay of scaffolding: four standards, ledgers and putlogs lashed with rope, two decks of planks, a ladder way.
def('scaffold', { grip: [], carry: 'cart', mass: 320, at: { decks: [2.0, 3.9], top: 4.8 } }, (g, o, L) => {
  g.set(M.WOOD, FIR).ao(1);
  const pole = (a, b, r = 0.045) => { if (L === 0) ribbon(g, [a, b], r * 2, { side: a[1] === b[1] ? [0, 1, 0] : [0.7, 0, 0.7] }); else pipe(g, [a, b], r, { segs: pk(L, 3, 4, 6), wood: true, cap: L === 2 ? 3 : 0 }); };
  for (const x of [-1.1, 1.1]) for (const z of [-0.6, 0.6]) pole([x, 0, z], [x * 0.98, 4.8, z], 0.05);
  for (const y of [2.0, 3.9]) {
    if (L > 0) { for (const z of [-0.6, 0.6]) pole([-1.3, y - 0.1, z], [1.3, y - 0.1, z]); for (const x of [-1.1, 0, 1.1]) pole([x, y - 0.02, -0.75], [x, y - 0.02, 0.75], 0.04); }
    g.hex(0x9a7a52); for (let i = 0; i < (L ? 4 : 1); i++) { const z = L ? -0.52 + i * 0.3 : -0.6; plank(g, -1.25, y + 0.02, z, 1.25, y + 0.06, z + (L ? 0.27 : 1.2), L === 2 ? '' : 'y-x+x-', 0); } g.hex(FIR);
    for (const x of [-1.1, 1.1]) for (const z of [-0.6, 0.6]) lash(g, [x, y - 0.1, z], L);
  }
  if (L > 0) { pole([-1.1, 0.1, -0.6], [1.1, 1.9, -0.6], 0.035); pole([-1.1, 2.9, 0.62], [1.1, 2.9, 0.62], 0.03); pole([-1.1, 4.8, 0.62], [1.1, 4.8, 0.62], 0.03); }
});
