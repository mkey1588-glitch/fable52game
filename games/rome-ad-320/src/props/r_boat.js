// Transport 5: boat gear (oar, steering oar, boat hook, anchor, coiled rope, bollard, gangplank). Long things lie along x.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, TAU } from './lib.js';
import { pot, turn } from './turn.js';
import { pipe, plank, torus } from './solid.js';
import { plate, ribbon } from './flat.js';

const def = category('transport');
const OARWOOD = 0xa68a5c, WET = 0x6f5a3c;
// a flat blade in the plane y = y0: outline in (x, z)
const flatBlade = (g, pts, y0, t) => { g.push().translate(0, y0, 0).rotX(Math.PI / 2); plate(g, pts, -t, 0, t ? {} : { caps: 2, walls: false }); g.pop(); };
const shaft = (g, a, b, r, L, grip0, grip1) => { if (L === 0) return ribbon(g, [a, b], r * 2.4, { side: [0, 0, 1] }); return pipe(g, [a, b], r, { segs: pk(L, 4, 5, 8), wood: true, col: (t) => (t > grip0 && t < grip1 ? 0x6f5536 : t > 0.75 ? WET : OARWOOD) }); };

// Oar of a river boat: the blade is dark with water, the loom polished by the hands.
def('oar', { grip: [[-1.6, 0.03, 0, 1, 0, 0], [-1.2, 0.03, 0, 1, 0, 0]], carry: 'shoulder', mass: 5 }, (g, o, L) => {
  g.set(M.WOOD, OARWOOD).ao(1); shaft(g, [-1.8, 0.022, 0], [0.9, 0.022, 0], 0.024, L, 0, 0.22);
  g.hex(WET); flatBlade(g, [[0.8, -0.03], [1.0, -0.07], [1.7, -0.075], [1.8, 0], [1.7, 0.075], [1.0, 0.07], [0.8, 0.03]], L ? 0.012 : 0.02, L ? 0.02 : 0);
});

// Steering oar (gubernaculum) with its tiller: one hangs on each quarter of a ship.
def('steering_oar', { grip: [[-1.9, 0.05, 0.25, 0, 0, 1]], carry: 'two', mass: 28 }, (g, o, L) => {
  g.set(M.WOOD, OARWOOD).ao(1); const y = L === 2 ? 0.045 : L ? 0.04 : 0.02; shaft(g, [-2.1, y, 0], [0.7, y, 0], 0.045, L, 0, 0.1);
  if (L === 0) ribbon(g, [[-1.9, y, 0], [-1.9, y, 0.45]], 0.05, { side: [1, 0, 0] }); else pipe(g, [[-1.9, y, -0.05], [-1.9, y, 0.45]], 0.022, { segs: pk(L, 4, 4, 8), wood: true, col: (t) => (t > 0.5 ? 0x6f5536 : OARWOOD) });
  g.hex(WET); flatBlade(g, [[0.5, -0.05], [0.9, -0.2], [2.0, -0.21], [2.15, 0], [2.0, 0.21], [0.9, 0.2], [0.5, 0.05]], 0.02, L ? 0.04 : 0);
  if (L > 0) pipe(g, [[0.6, 0.05, 0], [2.1, 0.05, 0]], [0.04, 0.012], { segs: pk(L, 4, 4, 6), wood: true, cap: 0 });
});

// Boat hook (contus): a long pole with an iron spike and hook, for fending off and for punting in the shallows.
def('boat_hook', { grip: [[-0.9, 0.022, 0, 1, 0, 0], [-0.3, 0.022, 0, 1, 0, 0]], carry: 'shoulder', mass: 3 }, (g, o, L) => {
  g.set(M.WOOD, OARWOOD).ao(1); shaft(g, [-1.6, 0.02, 0], [1.4, 0.02, 0], 0.019, L, 0.1, 0.5);
  g.set(M.IRON, C.iron).ao(0.5);
  if (L === 0) return ribbon(g, [[1.4, 0.02, 0], [1.6, 0.02, 0]], 0.03, { side: [0, 0, 1] });
  pipe(g, [[1.36, 0.02, 0], [1.5, 0.02, 0], [1.62, 0.02, 0]], [0.021, 0.014, 0.002], { segs: pk(L, 4, 4, 6), ao: (t) => 0.4 + 0.5 * t });
  pipe(g, [[1.44, 0.02, 0.012], [1.5, 0.02, 0.06], [1.46, 0.02, 0.1], [1.4, 0.02, 0.085]], [0.009, 0.008, 0.007, 0.003], { segs: pk(L, 3, 3, 5), sub: pk(L, 1, 1, 3) });
});

// Iron anchor with a removable stock, lying on the quay with the stock standing up.
def('anchor', { grip: [[-0.8, 0.05, 0, 1, 0, 0], [0.4, 0.05, 0, 1, 0, 0]], carry: 'two', mass: 110 }, (g, o, L) => {
  g.set(M.IRON, C.iron).ao(0.3);
  const r = (a, b, w, h) => { if (L === 0) ribbon(g, [a, b], w, { side: [0, 0, 1] }); else pipe(g, [a, b], w / 2, { segs: 4, ell: [1, h / w], up: [0, 1, 0] }); };
  r([-0.95, 0.029, 0], [0.75, 0.029, 0], 0.07, 0.06);                                                    // shank
  for (const s of [-1, 1]) { const p = [[0.75, 0.029, 0], [0.7, 0.029, s * 0.22], [0.5, 0.029, s * 0.42], [0.3, 0.029, s * 0.5]]; if (L === 0) ribbon(g, p, 0.07, { side: [0, 1, 0] }); else pipe(g, p, [0.035, 0.032, 0.03, 0.012], { segs: 4, sub: pk(L, 1, 1, 3), ell: [1, 0.8], up: [0, 1, 0] }); }
  if (L > 0) for (const s of [-1, 1]) { g.push().translate(0.33, 0.029, s * 0.49).rotY(s * 0.6); g.box(-0.08, -0.012, -0.045, 0.06, 0.012, 0.045); g.pop(); }      // flukes
  r([-0.78, 0.012, 0], [-0.78, 1.15, 0], 0.045, 0.045);                                                // stock
  if (L > 0) { g.ao(0.6).push().translate(-1.0, 0.029, 0); torus(g, 0.07, 0.014, { segs: pk(L, 6, 8, 14), tsegs: pk(L, 3, 3, 5) }); g.pop(); }
});

// Coil of rope. variant: 'big' (a ship's cable)
def('rope_coil', { grip: [[0.24, 0.08, 0, 0, 0, 1]], carry: 'shoulder', mass: 12, at: { top: 0.16 } }, (g, o, L) => {
  const k = o.variant === 'big' ? 1.8 : 1, rr = 0.016 * k, R = 0.24 * k, hex = o.tint ?? 0x9a8460; g.set(M.ROPE, hex).ao(1);
  if (L === 0) return turn(g, [[R + rr, 0], [R + rr, rr * 8, 1], [R * 0.55, rr * 8, 1], [R * 0.55, 0]], { segs: 6 });
  const turns = pk(L, 0, 5, 10), per = pk(L, 0, 8, 16), p = [];
  for (let i = 0; i <= turns * per; i++) { const t = i / per, a = t * TAU, lay = Math.floor(t / (turns / 2)), rad = R - (t % 2 >= 1 ? rr * 2.1 : 0) * (L === 2 ? 1 : 0); p.push([Math.cos(a) * rad, rr + (L === 2 ? Math.floor(t / 2) : t) * rr * (L === 2 ? 1.9 : 1.5), Math.sin(a) * rad]); }
  p.push([R + 0.12 * k, rr, 0.1 * k], [R + 0.3 * k, rr, 0.06 * k]);
  pipe(g, p, rr * (L === 1 ? 1.25 : 1), { segs: pk(L, 3, 3, 5), cap: 2 });
});

// Mooring post of travertine, grooved by ropes. variant: 'timber' (an oak post driven in at the river's edge)
def('bollard', { grip: [], carry: 'cart', mass: 260, at: { top: 0.62, tie: [0, 0.34, 0] } }, (g, o, L) => {
  if (o.variant === 'timber') { g.set(M.BARK, 0x4a3e30).ao(1); pot(g, [[0.13, 0], [0.125, 0.3], [0.1, 0.36], [0.125, 0.42], [0.12, 0.8], [0.09, 0.85, 1], [0, 0.86]], L, { segs: [6, 10, 18], col: (y) => (y > 0.3 && y < 0.42 ? 0x9a8460 : y > 0.84 ? 0x8a6a48 : 0x4a3e30) }); return; }
  const hex = o.tint ?? C.travertine; g.set(M.TRAVERTINE, hex).ao(1);
  g.box(-0.25, 0, -0.25, 0.25, 0.1, 0.25, 'y-');
  pot(g, [[0.2, 0.1], [0.19, 0.26], [0.15, 0.33], [0.19, 0.4], [0.21, 0.52], [0.16, 0.6], [0, 0.62]], L, { segs: [5, 10, 20], keep: 5, col: (y) => (y > 0.27 && y < 0.4 ? shade(hex, 0.72) : hex) });
});

// Gangplank with cleats nailed across for the porters' feet.
def('gangplank', { grip: [[-1.7, 0.03, 0, 0, 0, 1], [1.7, 0.03, 0, 0, 0, 1]], carry: 'two', mass: 38, at: { top: 0.05 } }, (g, o, L) => {
  const hex = o.tint ?? 0x8a6e4a; g.set(M.WOOD, hex).ao(1);
  plank(g, -1.8, 0, -0.26, 1.8, 0.05, 0.26, 'y-');
  g.hex(shade(hex, 0.8)); const n = pk(L, 0, 6, 10); for (let i = 0; i < n; i++) { const x = -1.6 + i * 3.2 / (n - 1); plank(g, x - 0.025, 0.05, -0.26, x + 0.025, 0.075, 0.26, L === 2 ? 'y-' : 'y-z+z-', 2); }
});
