// Worship 3: the signs of office (fasces, curule chair).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade } from './lib.js';
import { turn } from './turn.js';
import { pipe } from './solid.js';
import { plate, ribbon } from './flat.js';
import { cushion } from './u_seat.js';

const def = category('worship');

// Fasces: a bundle of birch rods bound with red straps, carried before a magistrate by his lictor.
// variant: 'axe' (with the axe, as borne outside the city boundary)
def('fasces', { grip: [[0, 0.35, 0, 0, 1, 0], [0, 0.75, 0, 0, 1, 0]], carry: 'shoulder', mass: 5 }, (g, o, L) => {
  const n = pk(L, 1, 7, 13), R = 0.036;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = i === 0 ? 0 : R * (i < 7 ? 0.62 : 0.95) * (n === 1 ? 0 : 1), x = Math.cos(a) * d, z = Math.sin(a) * d, r = n === 1 ? R * 1.1 : 0.0125;
    g.set(M.BARK, shade(0xd8d0bc, 0.85 + (i % 4) * 0.06)).ao(1);
    pipe(g, [[x, 0, z], [x * 1.05, 0.75, z * 1.05], [x * 1.15, 1.48 + (i % 3) * 0.02, z * 1.15]], r, { segs: pk(L, 5, 4, 5), cap: L ? 2 : 0 });
  }
  g.set(M.HIDE, 0x8a2a26).ao(1);
  if (L > 0) for (const y of [0.12, 0.42, 0.72, 1.02, 1.32]) { g.push().translate(0, y, 0); turn(g, [[R * 1.32, -0.022], [R * 1.36, 0], [R * 1.32, 0.022]], { segs: pk(L, 6, 8, 12) }); g.pop(); }
  if (L > 0) for (const s of [-1, 1]) ribbon(g, [[0.03 * s, 0.14, 0.045], [0.02 * s, 0.6, 0.049], [-0.03 * s, 1.0, 0.049], [-0.02 * s, 1.3, 0.047]], 0.016, { side: [1, 0, 0] });
  if (o.variant === 'axe') {
    g.set(M.IRON, C.iron).ao(0.85).push().translate(0.03, 1.1, 0);
    plate(g, [[0, -0.05], [0.07, -0.06], [0.17, -0.1], [0.19, 0], [0.17, 0.1], [0.07, 0.06], [0, 0.05]], L ? -0.006 : 0, L ? 0.006 : 0, L ? {} : { caps: 2, walls: false }); g.pop();
  }
});

// Curule chair (sella curulis): the folding seat of the higher magistrates, its crossed legs curved and inlaid
// with ivory, without back or arms.
def('curule_chair', { grip: [[0.3, 0.48, 0, 0, 0, 1], [-0.3, 0.48, 0, 0, 0, 1]], carry: 'hand', mass: 9, at: { seat: [0, 0.54, 0] } }, (g, o, L) => {
  const ivory = 0xe9e0c8;
  g.set(M.MARBLE, o.tint ?? ivory).ao(1);
  for (const z of [-0.2, 0.2]) for (const s of [-1, 1]) {                    // S-curved legs crossing at the middle
    const p = [[s * 0.3, 0.012, z], [s * 0.26, 0.1, z], [s * 0.06, 0.2, z], [-s * 0.08, 0.3, z], [-s * 0.27, 0.4, z], [-s * 0.3, 0.49, z]];
    if (L === 0) ribbon(g, [p[0], p[2], p[3], p[5]], 0.04, { side: [0, 0, 1] });
    else pipe(g, p, 0.018, { segs: pk(L, 3, 4, 8), sub: pk(L, 1, 2, 3), ell: [1.5, 0.7], up: [0, 0, 1], cap: 1 });
  }
  if (L > 0) { for (const s of [-1, 1]) pipe(g, [[s * 0.3, 0.49, -0.24], [s * 0.3, 0.49, 0.24]], 0.02, { segs: pk(L, 4, 4, 8) }); g.set(M.BRONZE, C.bronze).ao(0.8); pipe(g, [[0, 0.25, -0.23], [0, 0.25, 0.23]], 0.008, { segs: pk(L, 3, 4, 6) }); }
  if (L === 2) { g.set(M.GOLD, C.gold).ao(0.8); for (const z of [-0.2, 0.2]) for (const s of [-1, 1]) { g.push().translate(s * 0.3, 0.013, z); turn(g, [[0, 0], [0.026, 0, 1], [0.03, 0.01], [0.02, 0.022]], { segs: 8 }); g.pop(); } }
  g.set(M.CLOTH, 0x7a2030).ao(1);
  if (L === 0) g.box(-0.3, 0.48, -0.22, 0.3, 0.54, 0.22, 'y-'); else cushion(g, [0, 0.52, 0], 0.3, 0.035, 0.23, L, 0.5);
});
