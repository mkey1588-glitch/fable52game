// Worship 1: the gear of sacrifice (portable altar, incense box and burner, libation dish, jug, knife, axe).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, TAU } from './lib.js';
import { turn, pot, vessel } from './turn.js';
import { pipe, ball } from './solid.js';
import { plate, blade } from './flat.js';
import { fillTop } from './fill.js';
import { handle, contents } from './v_table.js';
import { flame } from './v_light.js';
import { haft, ASH_WOOD } from './t_smith.js';

const def = category('worship');
const bronze = (g, p = 0.6) => g.set(M.BRONZE, C.bronze).ao(p);

// Small marble altar that two men can carry to where the offering is made. opts.lit: fire on it. variant: 'tripod'
def('altar_portable', { grip: [[0.2, 0.3, 0, 0, 1, 0], [-0.2, 0.3, 0, 0, 1, 0]], carry: 'two', mass: 85, at: { top: 0.62, flame: [0, 0.62, 0] } }, (g, o, L) => {
  if (o.variant === 'tripod') {
    bronze(g, 0.55); vessel(g, [[0, 0.52], [0.1, 0.53], [0.17, 0.57], [0.19, 0.62]], L, { wall: 0.005, i0: 1, inAo: 0.3, segs: [6, 10, 18] });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a); pipe(g, [[c * 0.2, 0.006, s * 0.2], [c * 0.16, 0.3, s * 0.16], [c * 0.13, 0.56, s * 0.13]], [0.014, 0.01, 0.012], { segs: pk(L, 3, 4, 6), cap: L ? 1 : 0 }); }
  } else {
    g.set(M.MARBLE, o.tint ?? 0xe6e0d2).ao(1);
    const s = (y0, y1, w) => g.box(-w, y0, -w, w, y1, w, L ? 'y-' : 'y-y+');
    if (L === 0) { s(0, 0.08, 0.2); g.box(-0.15, 0.08, -0.15, 0.15, 0.5, 0.15, 'y-y+'); g.box(-0.2, 0.5, -0.2, 0.2, 0.6, 0.2, 'y-'); }
    else { s(0, 0.07, 0.2); s(0.07, 0.1, 0.17); g.box(-0.15, 0.1, -0.15, 0.15, 0.48, 0.15, 'y-y+'); s(0.48, 0.52, 0.17); s(0.52, 0.58, 0.2); }
    if (L > 0) { for (const sx of [-1, 1]) pipe(g, [[sx * 0.165, 0.6, -0.2], [sx * 0.165, 0.6, 0.2]], 0.035, { segs: pk(L, 4, 6, 10) }); g.ao(0.6).set(M.ASH, 0x4a4744).box(-0.13, 0.58, -0.17, 0.13, 0.585, 0.17, 'y-'); }
    if (L === 2) { g.set(M.RELIEF, 0xe6e0d2).ao(1); g.box(-0.12, 0.16, 0.15, 0.12, 0.42, 0.153, 'z-'); }
  }
  if (o.lit) { fillTop(g, 'embers', 0.11, 0.59, L, { heap: 0.3, max: pk(L, 0, 4, 8) }); flame(g, [0, 0.61, 0], 0.16, L); }
});

// Incense box (acerra) with its lid open on the grains of frankincense.
def('incense_box', { grip: [[0, 0.04, 0.05, 1, 0, 0]], mass: 0.5 }, (g, o, L) => {
  bronze(g, 0.65); g.box(-0.07, 0, -0.045, 0.07, 0.07, 0.045, 'y+');
  if (L === 0) return;
  g.ao(0.4).box(-0.064, 0.02, -0.039, 0.064, 0.07, 0.039, 'y+y-'); g.set(M.PRODUCE, 0xd9c08a).ao(0.9).box(-0.064, 0.05, -0.039, 0.064, 0.052, 0.039, 'y-');
  bronze(g, 0.75); g.push().translate(0, 0.07, -0.045).rotX(-1.9); g.box(-0.072, 0, 0, 0.072, 0.008, 0.092); g.pop();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * 0.06 - 0.01, -0.0, sz * 0.036 - 0.01, sx * 0.06 + 0.01, 0.006, sz * 0.036 + 0.01, 'y+');
});

// Incense burner (turibulum): a bronze cup on a tall stem with a pierced cover. opts.lit: coals glowing
def('incense_burner', { grip: [[0, 0.12, 0, 0, 1, 0]], mass: 1.3, at: { flame: [0, 0.3, 0] } }, (g, o, L) => {
  bronze(g, 0.6);
  pot(g, [[0, 0], [0.06, 0, 1], [0.065, 0.008], [0.03, 0.03], [0.014, 0.06], [0.014, 0.14], [0.03, 0.165], [0.06, 0.2], [0.066, 0.235]], L, { segs: [5, 10, 16], keep: 5, ao: (y) => (y > 0.05 && y < 0.15 ? 0.9 : 0.5) });
  if (o.lit) { g.set(M.EMBER, 0xff6a20).ao(1); turn(g, [[0.062, 0.228], [0, 0.236]], { segs: pk(L, 5, 10, 16) }); }
  else { bronze(g, 0.5); pot(g, [[0.066, 0.235], [0.06, 0.26], [0.035, 0.285], [0.012, 0.295], [0.014, 0.31], [0, 0.315]], L, { segs: [5, 10, 16], keep: 3 }); }
});

// Libation dish (patera) with a boss in the middle. variant: 'handle' (a long grip ending in a ram's head), 'silver'
def('patera', { grip: [[0.1, 0.02, 0, 0, 0, 1]], mass: 0.5 }, (g, o, L) => {
  if (o.variant === 'silver') g.set(M.SILVER, C.silver).ao(0.8); else bronze(g, 0.75);
  const prof = [[0, 0.003], [0.03, 0.003, 1], [0.034, 0, 1], [0.04, 0, 1], [0.085, 0.012], [0.105, 0.03], [0.108, 0.036]];
  const v = vessel(g, prof, L, { wall: 0.003, i0: 4, inAo: 0.9 });
  if (L > 0) ball(g, [0, 0.008, 0], 0.022, 0.012, 0.022, { v0: 0.5, segs: pk(L, 5, 8, 12), rings: pk(L, 2, 2, 4) });
  if (o.variant === 'handle') { pipe(g, [[0.1, 0.03, 0], [0.24, 0.03, 0]], [0.012, 0.01], { segs: pk(L, 4, 5, 8), cap: 0 }); ball(g, [0.25, 0.03, 0], 0.02, 0.015, 0.016, { segs: pk(L, 4, 6, 8), rings: pk(L, 2, 3, 5) }); }
  contents(g, o, L, v, prof, 0.003, 'wine', 0.5);
});

// Bronze jug for wine at the sacrifice, with a high looped handle.
def('jug_ritual', { grip: [[0, 0.17, -0.075, 0, 1, 0]], mass: 1.2 }, (g, o, L) => {
  bronze(g, 0.65);
  const prof = [[0, 0.004], [0.028, 0.004, 1], [0.03, 0, 1], [0.036, 0, 1], [0.045, 0.012], [0.068, 0.06], [0.064, 0.1], [0.034, 0.14], [0.026, 0.16], [0.03, 0.185], [0.042, 0.2]];
  const v = vessel(g, prof, L, { wall: 0.003, i0: 4, depth: 0.06, inAo: 0.4 });
  g.ao(0.95); handle(g, [[0, 0.195, -0.038], [0, 0.245, -0.06], [0, 0.2, -0.09], [0, 0.11, -0.066]], 0.007, L);
  contents(g, o, L, v, prof, 0.003, 'wine', 0.6);
});

// Sacrificial knife (culter): the broad triangular blade of the victimarius.
def('knife_sacrificial', { grip: [[-0.1, 0.012, 0, 1, 0, 0]], mass: 0.5 }, (g, o, L) => {
  g.set(M.WOOD, 0x5c4028).ao(1); haft(g, [-0.17, 0.012, 0], [-0.03, 0.012, 0], 0.012, L, 0, 1);
  g.set(M.IRON, C.iron).ao(0.9).push().translate(0, 0.012, 0).rotX(Math.PI / 2);
  plate(g, [[-0.04, -0.012], [0.0, -0.045], [0.16, -0.0], [0.0, 0.012]], L ? -0.002 : 0, L ? 0.002 : 0, L ? {} : { caps: 2, walls: false }); g.pop();
});

// Sacrificial axe with a hammer back, to stun the victim before the knife.
def('axe_sacrificial', { grip: [[-0.5, 0.022, 0, 1, 0, 0], [-0.15, 0.022, 0, 1, 0, 0]], carry: 'shoulder', mass: 3 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.75, 0.022, 0], [0.08, 0.022, 0], 0.017, L, 0.05, 0.7);
  g.set(M.IRON, C.iron).ao(0.5); g.box(0.0, 0.002, -0.035, 0.07, 0.042, 0.03, L ? '' : 'y-');
  g.ao(0.9).push().translate(0, 0.022, 0).rotX(Math.PI / 2);
  plate(g, [[0.0, 0.03], [0.07, 0.03], [0.12, 0.17], [0.035, 0.2], [-0.05, 0.17]], L ? -0.004 : 0, L ? 0.004 : 0, L ? {} : { caps: 2, walls: false }); g.pop();
});
