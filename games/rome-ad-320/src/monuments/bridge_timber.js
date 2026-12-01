// Pons Sublicius: the all-timber pile bridge, kept in wood for religion's sake (no iron in it).
// Pile bents with raking fender piles, cap beams, stringers, a plank deck and rails; earth-filled ramps.
import { M, C } from '../core/mats.js';
import { timber, woodTube } from './boats.js';

const OAK = 0x6f5a40, OAK_WET = 0x3c342a, OAK_NEW = 0x8f7450, BED = -5;
// Squared timber between two points (section w x h), grain along it.
function baulk(g, a, b, w, h) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), lh = Math.hypot(dx, dz);
  g.push().translate(a[0], a[1], a[2]); if (lh > 1e-6) g.rotY(Math.atan2(-dz, dx));
  g.rotZ(Math.atan2(dy, lh)); timber(g, 0, -h / 2, -w / 2, l, h / 2, w / 2, 'x'); g.pop();
}
export function bridgeTimber(g, L, far) {
  const { len, W, half, rampL, Y } = L, nb = Math.max(2, Math.round(len / 6.2)), hd = W / 2 - 0.12;
  const bents = []; for (let i = 0; i <= nb; i++) bents.push(-half + len * i / nb);
  L.bents = bents; L.xs = [-half - rampL, ...bents, half + rampL];
  const pz = [-W * 0.41, -W * 0.14, W * 0.14, W * 0.41];
  g.ao(1);
  for (let i = 0; i <= nb; i++) {
    const x = bents[i], y = Y(x), capB = y - 0.78, repl = (i * 7) % 5 === 0;               // some bents are fresh replacements
    const dry = repl ? OAK_NEW : OAK;
    if (far) {
      g.set(M.WOOD, OAK); for (const z of [pz[0], pz[3]]) g.box(x - 0.2, BED, z - 0.2, x + 0.2, capB, z + 0.2, 'y-y+');
      g.box(x - 0.2, capB, -W / 2 - 0.3, x + 0.2, capB + 0.4, W / 2 + 0.3);
      continue;
    }
    for (const z of pz) {                                                                 // piles: dark and slimy in the water
      g.set(M.WOOD, OAK_WET); woodTube(g, [[x, BED, z], [x, 0.7, z]], 0.21, 6);
      g.set(M.WOOD, dry); woodTube(g, [[x, 0.7, z], [x, capB, z]], 0.21, 6, 0.19);
    }
    for (const s of [-1, 1]) {                                                            // raking fender piles up- and downstream
      const zb = W / 2 + 1.7, zt = W * 0.43, yt = capB - 0.5, zm = zb + (zt - zb) * (0.7 - BED) / (yt - BED);
      g.set(M.WOOD, OAK_WET); woodTube(g, [[x, BED, s * zb], [x, 0.7, s * zm]], 0.19, 6);
      g.set(M.WOOD, dry); woodTube(g, [[x, 0.7, s * zm], [x, yt, s * zt]], 0.19, 6, 0.17);
    }
    g.set(M.WOOD, dry);
    timber(g, x - 0.2, capB, -W / 2 - 0.35, x + 0.2, capB + 0.4, W / 2 + 0.35, 'z');        // cap beam
    for (const sx of [-1, 1]) timber(g, x + sx * 0.27 - 0.07, 1.0, -W * 0.46, x + sx * 0.27 + 0.07, 1.26, W * 0.46, 'z');   // paired walings
    baulk(g, [x + 0.26, 1.3, pz[0]], [x + 0.26, capB - 0.3, pz[3]], 0.12, 0.2); baulk(g, [x - 0.26, 1.3, pz[3]], [x - 0.26, capB - 0.3, pz[0]], 0.12, 0.2);   // cross braces
  }
  // stringers, deck planks, wheel guards, rails
  for (let i = 0; i < nb; i++) {
    const xa = bents[i], xb = bents[i + 1], ya = Y(xa), yb = Y(xb), fresh = (i * 5) % 7 === 0;
    g.set(M.WOOD, OAK);
    if (!far) for (const z of [-W * 0.41, -W * 0.2, 0, W * 0.2, W * 0.41]) baulk(g, [xa - 0.3, ya - 0.24, z], [xb + 0.3, yb - 0.24, z], 0.3, 0.28);
    g.set(M.WOOD, fresh ? 0xa08860 : 0x8a7454);                                           // planks laid across, some renewed
    g.quad([xa, ya, -hd], [xa, ya, hd], [xb, yb, hd], [xb, yb, -hd], -hd, xa);
    g.quad([xa, ya - 0.1, hd], [xa, ya - 0.1, -hd], [xb, yb - 0.1, -hd], [xb, yb - 0.1, hd], hd, xa);
    for (const s of [-1, 1]) {
      const z = s * hd;
      g.set(M.WOOD, OAK);
      if (s > 0) g.quad([xa, ya - 0.1, z], [xb, yb - 0.1, z], [xb, yb, z], [xa, ya, z]); else g.quad([xb, yb - 0.1, z], [xa, ya - 0.1, z], [xa, ya, z], [xb, yb, z]);
      if (far) { if (s > 0) g.quad([xa, ya + 0.5, z], [xb, yb + 0.5, z], [xb, yb + 1.1, z], [xa, ya + 1.1, z]); else g.quad([xb, yb + 0.5, z], [xa, ya + 0.5, z], [xa, ya + 1.1, z], [xb, yb + 1.1, z]); continue; }
      baulk(g, [xa, ya + 0.1, s * (hd - 0.12)], [xb, yb + 0.1, s * (hd - 0.12)], 0.2, 0.2);                             // wheel guard
      baulk(g, [xa, ya + 1.08, s * (hd - 0.07)], [xb, yb + 1.08, s * (hd - 0.07)], 0.12, 0.14);                         // top rail
      baulk(g, [xa, ya + 0.62, s * (hd - 0.07)], [xb, yb + 0.62, s * (hd - 0.07)], 0.09, 0.1);
      const xm = (xa + xb) / 2, ym = (ya + yb) / 2;
      for (const [px, py] of [[xa, ya], [xm, ym]]) timber(g, px - 0.07, py, s * (hd - 0.07) - 0.07, px + 0.07, py + 1.16, s * (hd - 0.07) + 0.07, 'y', 'y-');
      baulk(g, [xa + 0.1, ya + 0.2, s * (hd - 0.07)], [xm - 0.1, ym + 1.0, s * (hd - 0.07)], 0.06, 0.09); baulk(g, [xm + 0.1, ym + 1.0, s * (hd - 0.07)], [xb - 0.1, yb + 0.2, s * (hd - 0.07)], 0.06, 0.09);
    }
  }
  if (!far) for (const s of [-1, 1]) timber(g, half - 0.07, Y(half), s * (hd - 0.07) - 0.07, half + 0.07, Y(half) + 1.16, s * (hd - 0.07) + 0.07, 'y', 'y-');
  // approach ramps: earth between plank revetments held by posts
  for (const sg of [-1, 1]) {
    const x0 = sg * half, x1 = sg * (half + rampL), y0 = Y(x0), y1 = Y(x1), xa = Math.min(x0, x1), xb = Math.max(x0, x1), ya = sg > 0 ? y0 : y1, yb = sg > 0 ? y1 : y0;
    g.set(M.EARTH, 0xffffff); g.quad([xa, ya, hd], [xb, yb, hd], [xb, yb, -hd], [xa, ya, -hd], xa, -hd);
    g.set(M.WOOD, OAK);
    g.quad([xa, -4, W / 2], [xb, -4, W / 2], [xb, yb + 0.25, W / 2], [xa, ya + 0.25, W / 2], xa, -4); g.quad([xb, -4, -W / 2], [xa, -4, -W / 2], [xa, ya + 0.25, -W / 2], [xb, yb + 0.25, -W / 2], -xb, -4);
    for (const s of [-1, 1]) {
      if (s > 0) g.quad([xb, yb, hd], [xa, ya, hd], [xa, ya + 0.25, hd], [xb, yb + 0.25, hd]); else g.quad([xa, ya, -hd], [xb, yb, -hd], [xb, yb + 0.25, -hd], [xa, ya + 0.25, -hd]);
      g.quad([xa, ya + 0.25, s > 0 ? W / 2 : -hd], [xb, yb + 0.25, s > 0 ? W / 2 : -hd], [xb, yb + 0.25, s > 0 ? hd : -W / 2], [xa, ya + 0.25, s > 0 ? hd : -W / 2]);
      if (!far) for (let k = 0; k <= 4; k++) { const x = x0 + (x1 - x0) * k / 4 * 0.98; timber(g, x - 0.12, -4, s * (W / 2 + 0.02) - 0.12, x + 0.12, Y(x) + 0.5, s * (W / 2 + 0.02) + 0.12, 'y', 'y-'); }
    }
    if (sg > 0) g.quad([x1, -4, W / 2], [x1, -4, -W / 2], [x1, y1, -W / 2], [x1, y1, W / 2]); else g.quad([x1, -4, -W / 2], [x1, -4, W / 2], [x1, y1, W / 2], [x1, y1, -W / 2]);
    if (sg > 0) g.quad([x0, -4, -W / 2], [x0, -4, W / 2], [x0, y0 - 0.1, W / 2], [x0, y0 - 0.1, -W / 2]); else g.quad([x0, -4, W / 2], [x0, -4, -W / 2], [x0, y0 - 0.1, -W / 2], [x0, y0 - 0.1, W / 2]);
  }
}
