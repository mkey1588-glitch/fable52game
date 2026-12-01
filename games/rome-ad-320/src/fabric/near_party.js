// Street-level housing: party walls. Where a building stands taller than its neighbour (or beside an open plot)
// its side wall shows: rough brick or old render, a window or two walled up when the neighbour was still low,
// the line of a roof that once leaned against it and the sockets of its beams. Pure.
// Drawn in the frame of the edge; the wall stands 6 cm inside the plot line so that neighbours never coincide.
import { M } from '../core/mats.js';
import { RNG, pointInPoly } from '../core/util.js';
import { rect, poly, archBand } from './near_kit.js';
import { dim, mixHex } from './near_style.js';

const Z = -0.06;
// Height up to which the neighbour across the party edge covers the wall, at three places along it (y0 = open plot).
function cover(plan, lot, a, b, len) {
  const hx = (a[0] - b[0]) / len, hz = (a[1] - b[1]) / len, blk = plan.blocks[lot.block], out = [];
  for (const t of [1 / 6, 0.5, 5 / 6]) {
    const x = b[0] + hx * len * t - hz * 0.6, z = b[1] + hz * len * t + hx * 0.6; let h = -1e9;
    if (blk) for (const id of blk.lots) {
      const o = plan.lots[id]; if (o === lot || Math.abs(o.cx - x) > 60 || Math.abs(o.cz - z) > 60 || !pointInPoly(x, z, o.poly)) continue;
      if (o.kind === 'insula' || o.kind === 'workshop' || o.kind === 'domus' || o.kind === 'horreum') h = o.base + o.h;
      break;
    }
    out.push(h);
  }
  return out;
}

export function partyWall(g, lot, S, k, a, b, len, plan, uo) {
  const base = lot.base, top = base + lot.h, y0 = lot.y0 - 0.6, cov = cover(plan, lot, a, b, len);
  const show = cov.map((h) => top - Math.max(h, y0) > 0.6);
  g.set(S.wm, S.wh).ao(1);
  if (!show[0] && !show[1] && !show[2]) { rect(g, 0, y0, len, top, Z, uo, base); return; }
  // the part in the open: brick left bare, or the old wash gone grey; cleaner where it was rendered with the front
  const r = new RNG((S.seed ^ Math.imul(k + 3, 0x7feb352d)) >>> 0);
  const fin = S.bare || (S.q < 0.42 && r.f() < 0.55) ? [M.BRICK, S.bare ? S.wh : S.brick[1]] : [M.PLASTER, mixHex(S.wh, 0xa8a094, 0.22 + 0.3 * r.f())];
  for (let i = 0; i < 3; i++) {
    if (i > 0 && cov[i] === cov[i - 1]) continue;                       // one stretch per neighbour
    let j = i; while (j < 2 && cov[j + 1] === cov[i]) j++;
    const xa = len * i / 3, xb = len * (j + 1) / 3, ys = Math.max(y0, Math.min(top, cov[i]));
    g.set(S.wm, S.wh).ao(1); rect(g, xa, y0, xb, ys, Z, uo, base);
    if (top - ys < 0.05) continue;
    g.set(fin[0], fin[1]); g.ao(ys > y0 + 1 ? 0.92 : 1); rect(g, xa, ys, xb, top, Z, uo, base);
    const w = xb - xa, hgt = top - ys; if (w < 3.2 || hgt < 2.3) continue;
    const zo = Z + 0.012;
    if (r.f() < 0.5) {                                                  // a window walled up: its arch, and the newer brick or render in it
      const n = w > 7 && r.f() < 0.5 ? 2 : 1;
      for (let q = 0; q < n; q++) {
        const cx = xa + w * (n === 1 ? 0.3 + 0.4 * r.f() : 0.28 + 0.44 * q), cy = Math.min(top - 1.9, ys + 0.5 + r.f() * Math.max(0, hgt - 2.6));
        g.set(fin[0] === M.BRICK ? M.BRICK : M.PLASTER, fin[0] === M.BRICK ? dim(fin[1], r.chance(0.5) ? 1.12 : 0.84) : mixHex(fin[1], 0xe6dcc6, 0.5)).ao(0.95);
        rect(g, cx - 0.45, cy, cx + 0.45, cy + 1.3, zo, uo + 5.3, base + 1.7);
        g.set(M.BRICK, dim(S.brick[1], 0.82)); archBand(g, cx - 0.45, cx + 0.45, cy + 1.3, 0, 0.27, zo + 0.004);
      }
    }
    if (hgt > 2.8 && w > 4.5 && r.f() < 0.42) {                         // where a lower roof once leaned: the flashing line, clean wall under it, beam sockets
      const x0 = xa + 0.3 + r.f() * 0.6, x1 = xb - 0.3 - r.f() * 0.6, ye = ys + 0.25 + r.f() * 0.5, rise = Math.min(hgt - 1.2, (x1 - x0) * 0.19), xm = (x0 + x1) / 2, t = 0.13;
      g.set(M.PLASTER, mixHex(S.wh, 0xe9e1cf, 0.5)).ao(1); poly(g, [x0, ys, x1, ys, x1, ye, xm, ye + rise, x0, ye], zo, uo + 9, base + 3);
      g.set(M.PLASTER, 0xe2dccd); poly(g, [x0 - 0.1, ye, xm, ye + rise, xm, ye + rise + t, x0 - 0.1, ye + t], zo + 0.004, uo, base + 9);
      poly(g, [xm, ye + rise, x1 + 0.1, ye, x1 + 0.1, ye + t, xm, ye + rise + t], zo + 0.004, uo, base + 9);
      g.set(M.DARK, 0);
      for (let x = x0 + 0.5; x < x1 - 0.3; x += 0.95) { rect(g, x - 0.09, ye - 0.32, x + 0.09, ye - 0.12, zo + 0.004); }
    }
  }
  g.ao(1);
}
