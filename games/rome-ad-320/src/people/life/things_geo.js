// The small table of things people carry, hand over and leave behind. Each builder draws one object into a Geo
// at the origin. `at` says where the origin is: 'base' (it stands on y = 0), 'grip' (the hand holds the origin and
// the thing hangs or sticks out from it along +y), 'mid' (its middle). mid / r / top: height of the middle, body
// radius there, total height (used to seat it on a shoulder, a head, a hip). An object library (src/props) can
// replace any builder: set `prop` to its name there. Pure.
import { M, C } from '../../core/mats.js';
import { amphora, basket, sack, loaf } from '../../monuments/kit3.js';

const jar = (g) => {                                    // water jar (urna): bellied, narrow-necked, two handles
  g.set(M.POTTERY, 0xb9774a); g.lathe([[0.07, 0], [0.17, 0.1], [0.2, 0.24], [0.15, 0.37], [0.07, 0.43], [0.085, 0.5], [0.06, 0.5]], { segs: 9 });
  for (const s of [-1, 1]) g.tube([[s * 0.075, 0.47, 0], [s * 0.17, 0.44, 0], [s * 0.17, 0.33, 0]], 0.013, 4);
};
const jug = (g) => {                                    // one-handled jug hanging from the fingers
  g.set(M.POTTERY, 0xa9623c); g.lathe([[0.04, -0.27], [0.085, -0.22], [0.09, -0.14], [0.045, -0.06], [0.05, -0.02], [0.035, -0.02]], { segs: 8 });
  g.tube([[0.04, -0.03, 0], [0.085, 0, 0], [0.1, -0.1, 0], [0.085, -0.15, 0]], 0.009, 4);
};
const bundle = (g) => { g.set(M.CLOTH, 0xb8a888); g.sphere(0, 0, 0, 0.13, 8, 5, 0.7); g.set(M.ROPE, 0x8a7450); g.tube([[-0.13, 0, 0], [0, 0.095, 0], [0.13, 0, 0]], 0.008, 3); g.tube([[0, 0, -0.13], [0, 0.095, 0], [0, 0, 0.13]], 0.008, 3); };
const pot = (g) => { g.set(M.POTTERY, 0x7a4a34); g.lathe([[0.05, 0], [0.12, 0.05], [0.13, 0.12], [0.1, 0.17], [0.115, 0.19], [0.095, 0.19]], { segs: 9 }); for (const s of [-1, 1]) g.tube([[s * 0.11, 0.17, 0], [s * 0.15, 0.15, 0], [s * 0.13, 0.1, 0]], 0.009, 3); };
const fish = (g) => {                                   // two fish on a loop of rush
  g.set(M.ROPE, 0x8a8a50); g.tube([[0, 0, 0], [0.012, -0.1, 0], [0, -0.16, 0]], 0.004, 3);
  for (const [x, l] of [[-0.022, 0.3], [0.022, 0.24]]) { g.set(M.MEAT, 0x9aa3a8).ao(0.9); g.push().translate(x, -0.16, 0).rotZ(x * 3); g.lathe([[0.004, -l], [0.02, -l * 0.8], [0.034, -l * 0.45], [0.026, -l * 0.15], [0.006, 0]], { segs: 5 }); g.tri3([0, -l, 0], [-0.04, -l - 0.05, 0], [0.04, -l - 0.05, 0]); g.pop(); }
  g.ao(1);
};
const greens = (g) => {                                 // a bunch of leeks, held by the tie, heads down
  for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * 0.02, z = Math.sin(a) * 0.02;
    g.set(M.PRODUCE, 0xdcd8b8); g.tube([[x, 0.02, z], [x * 1.4, -0.16, z * 1.4]], 0.011, 4); g.set(M.PRODUCE, 0x4f7a34); g.tube([[x, 0.02, z], [x * 3.5, 0.2, z * 3.5], [x * 6, 0.34, z * 6]], 0.012, 3, 0.004); }
  g.set(M.ROPE, 0x8a7450); g.cyl(0, -0.01, 0, 0.034, 0.02, 6, false);
};
const bowl = (g) => { g.set(M.POTTERY, 0xb5532f); g.lathe([[0.03, 0], [0.085, 0.045], [0.09, 0.05], [0.078, 0.045], [0.02, 0.012]], { segs: 9 }); g.set(M.FOOD, 0x8a6a3a); g.disc(0, 0.036, 0, 0, 0.07, 9, true); };
const lantern = (g) => {                                // bronze lantern with horn panes, hanging from its chain
  g.set(M.BRONZE, C.bronze).ao(0.6); g.tube([[0, 0, 0], [0, -0.08, 0]], 0.005, 3); g.cyl(0, -0.11, 0, 0.065, 0.03, 7, true, true); g.cyl(0, -0.36, 0, 0.07, 0.03, 7, true, true);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; g.tube([[Math.cos(a) * 0.06, -0.34, Math.sin(a) * 0.06], [Math.cos(a) * 0.06, -0.1, Math.sin(a) * 0.06]], 0.006, 3); }
  g.set(M.GLOW, 0xffb050).ao(1).sphere(0, -0.23, 0, 0.045, 6, 4, 1.5);
};
const coin = (g) => { g.set(M.BRONZE, 0xb9a070).ao(0.9); for (let i = 0; i < 3; i++) g.cyl(i * 0.016 - 0.016, i * 0.002, (i % 2) * 0.012, 0.011, 0.0025, 8, true, true); g.ao(1); };
const cloak = (g) => {                                  // a cloak or sack held over the head in rain: it sags between the hands, hangs past them and down the back
  g.set(M.CLOTH, 0x8d7f69); const N = 7;
  const P = (u, v) => { const a = Math.abs(u - 0.5), side = Math.max(0, a - 0.3), back = Math.max(0, v - 0.55);
    return [(u - 0.5) * 0.86 - Math.sign(u - 0.5) * side * 0.35, 0.07 - a * a * 0.9 - side * 1.9 - back * 1.05 - Math.max(0, 0.16 - v) * 0.45 + Math.sin(u * 9.4 + v * 3.1) * 0.012, (0.42 - Math.min(v, 0.6)) * 0.9 - back * 0.3]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) g.quad(P(i / N, j / N), P((i + 1) / N, j / N), P((i + 1) / N, (j + 1) / N), P(i / N, (j + 1) / N), i / N, j / N, 1 / N, 1 / N);
};
const faggot = (g) => {                                 // a bundle of brushwood for the ovens and the baths
  g.set(M.BARK, 0x6a5238); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.075 : 0; g.tube([[Math.cos(a) * r, -0.05 * (i % 3), Math.sin(a) * r], [Math.cos(a + 0.3) * r * 1.2, 0.5, Math.sin(a + 0.3) * r], [Math.cos(a) * r, 1.0 + 0.06 * (i % 2), Math.sin(a) * r]], 0.038, 4, 0.02); }
  g.set(M.ROPE, 0x8a7450); for (const y of [0.25, 0.75]) g.lathe([[0.125, y - 0.012], [0.125, y + 0.012]], { segs: 7 });
};
const tablet = (g) => { g.set(M.WOOD, 0x5a4028); g.box(-0.085, -0.06, -0.012, 0.085, 0.06, 0, ''); g.box(-0.085, -0.06, 0.003, 0.085, 0.06, 0.015, ''); g.set(M.ROPE, 0x7a3a2a); g.tube([[-0.05, -0.06, 0.0015], [-0.05, 0.06, 0.0015]], 0.004, 3); };
const hen = (g) => {                                    // a live hen carried by the legs
  g.set(M.PLUMAGE, 0x9a5a2e); g.sphere(0, -0.24, 0, 0.1, 7, 5, 1.15); g.sphere(0.02, -0.4, 0.05, 0.04, 5, 4); g.tri3([-0.1, -0.2, 0], [-0.2, -0.3, 0.03], [-0.1, -0.33, 0]); g.tri3([0.1, -0.2, 0], [0.2, -0.3, 0.03], [0.1, -0.33, 0]);
  g.set(M.FOOD, 0xc9a040); for (const s of [-1, 1]) g.tube([[0, 0, 0], [s * 0.02, -0.14, 0]], 0.006, 3); g.set(M.FOOD, 0xb02a20); g.sphere(0.02, -0.445, 0.07, 0.014, 4, 3);
};
const staff = (g) => { g.set(M.WOOD, 0x6a5034); g.tube([[0, -0.9, 0], [0.01, -0.3, 0], [0, 0.22, 0]], 0.014, 5, 0.017); };
const hammer = (g) => { g.set(M.WOOD, 0x6a5034); g.tube([[0, -0.08, 0], [0, 0.24, 0]], 0.013, 5); g.set(M.IRON, C.iron).ao(0.8); g.box(-0.028, 0.2, -0.06, 0.028, 0.26, 0.06, ''); g.ao(1); };
const broom = (g) => { g.set(M.WOOD, 0x6a5034); g.tube([[0, -0.75, 0], [0, 0.45, 0]], 0.014, 5); g.set(M.STRAW, 0x9a8450); g.lathe([[0.02, -0.74], [0.045, -0.85], [0.1, -1.08], [0.0, -1.1]], { segs: 6 }); };
const knife = (g) => { g.set(M.WOOD, 0x4a3424); g.tube([[0, -0.05, 0], [0, 0.05, 0]], 0.012, 4); g.set(M.IRON, C.iron).ao(0.9); g.tri3([0, 0.05, -0.015], [0, 0.05, 0.02], [0, 0.26, 0.012]); g.ao(1); };
const tray = (g) => { g.set(M.WOOD, C.woodPale); g.box(-0.34, 0, -0.22, 0.34, 0.025, 0.22, ''); for (let i = 0; i < 6; i++) loaf(g, -0.22 + (i % 3) * 0.22, 0.025, -0.1 + Math.floor(i / 3) * 0.2, 0.095); };

export const THINGS = {
  amphora: { at: 'base', mid: 0.5, r: 0.16, top: 1.0, shadow: true, cap: 96, build: (g) => amphora(g, 0, 0, 0, 0.95, { type: 'wine' }) },
  oiljar: { at: 'base', mid: 0.35, r: 0.25, top: 0.7, shadow: true, cap: 64, build: (g) => amphora(g, 0, 0, 0, 0.85, { type: 'oil' }) },
  sack: { at: 'base', mid: 0.34, r: 0.27, top: 0.67, shadow: true, cap: 96, build: (g) => sack(g, 0, 0, 0, 0.9) },
  basket: { at: 'base', mid: 0.12, r: 0.25, top: 0.24, shadow: true, cap: 96, build: (g) => basket(g, 0, 0, 0, 0.25, 0.22, 0x6f8f3a) },
  tray: { at: 'base', mid: 0.03, r: 0.3, top: 0.1, shadow: true, cap: 16, build: tray },
  jar: { at: 'base', mid: 0.24, r: 0.2, top: 0.5, shadow: true, cap: 96, build: jar },
  faggot: { at: 'base', mid: 0.5, r: 0.13, top: 1.0, shadow: true, cap: 24, build: faggot },
  cloak: { at: 'mid', mid: 0, r: 0.3, top: 0.1, shadow: true, cap: 96, build: cloak },
  jug: { at: 'grip', cap: 48, build: jug }, loaf: { at: 'mid', mid: 0.05, r: 0.11, cap: 64, build: (g) => loaf(g, 0, -0.05, 0, 0.11) },
  bundle: { at: 'mid', mid: 0, r: 0.12, cap: 64, build: bundle }, pot: { at: 'base', mid: 0.1, r: 0.12, top: 0.19, cap: 32, build: pot },
  fish: { at: 'grip', cap: 24, build: fish }, greens: { at: 'grip', cap: 32, build: greens }, bowl: { at: 'base', mid: 0.03, r: 0.09, top: 0.05, cap: 48, build: bowl },
  lantern: { at: 'grip', cap: 24, build: lantern }, coin: { at: 'mid', mid: 0, r: 0.02, cap: 32, build: coin }, tablet: { at: 'mid', mid: 0, r: 0.08, cap: 24, build: tablet },
  hen: { at: 'grip', cap: 16, build: hen }, staff: { at: 'grip', cap: 48, build: staff },
  hammer: { at: 'grip', cap: 32, build: hammer }, broom: { at: 'grip', cap: 24, build: broom }, knife: { at: 'grip', cap: 24, build: knife },
};
