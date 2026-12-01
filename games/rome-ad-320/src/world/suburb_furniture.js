// What stands in the fields at walking distance, built where the terrain shader paints it (through the JS twin of
// the patchwork, suburb_fields.js): olive and fruit trees on their quincunx, vines in their rows, haycocks on the
// mown ground, thickets, thorn bushes, hedges with their trees. One 200 m cell at a time. Pure.
import { fieldAt, fieldToWorld, warp, vn, fbm2, hI } from './suburb_fields.js';
import { SUB_CELL } from './suburb_plan.js';
import { M, C } from '../core/mats.js';
import { lump, plantTree, smallTree, wildBush } from './suburb_trees.js';
import { hedges } from './suburb_furniture2.js';
import { blankets } from './suburb_crops.js';

const FRUIT = ['fig', 'pomegranate', 'fig', 'laurel'], seedOf = (x, z) => (Math.round(x * 7) * 73856093 ^ Math.round(z * 7) * 19349663) >>> 0;

// free(x, z): false on roads, plots, water and inside the walls. Returns counts for the record.
export function furnish(g, cell, heightAt, free) {
  const x0 = ((cell >> 7) - 64) * SUB_CELL, z0 = (((cell & 127)) - 64) * SUB_CELL, n = { tree: 0, vine: 0, cock: 0, bush: 0 };
  const inCell = (x, z) => x >= x0 && x < x0 + SUB_CELL && z >= z0 && z < z0 + SUB_CELL;
  const fields = new Map(), border = [];
  for (let z = z0 - 6; z <= z0 + SUB_CELL + 6; z += 6) for (let x = x0 - 6; x <= x0 + SUB_CELL + 6; x += 6) {
    const F = fieldAt(x, z); if (!fields.has(F.key)) fields.set(F.key, F); if (F.eR < 18) border.push([x, z]);
  }
  for (const F of fields.values()) {
    // a point of the plot given in row coordinates (fl) -> world, if it lies in this plot, this cell and on free ground
    const at = (a, b) => {
      const fx = F.swap ? b - F.hh[1] * 9 : a - F.hh[0] * 9, fy = F.swap ? a - F.hh[0] * 9 : b - F.hh[1] * 9, v = fy / F.FH, u = fx / F.wk + F.uoff;
      if (v < F.lo || v >= F.hi || u < F.lou || u >= F.hiu) return null;
      const p = fieldToWorld(F, fx, fy); if (!inCell(p[0], p[1]) || !free(p[0], p[1]) || fieldAt(p[0], p[1]).key !== F.key) return null;
      return p;
    };
    // extent of the plot in row coordinates
    const fx0 = (F.lou - F.uoff) * F.wk, fx1 = (F.hiu - F.uoff) * F.wk, fy0 = F.lo * F.FH, fy1 = F.hi * F.FH;
    const a0 = (F.swap ? fy0 : fx0) + F.hh[0] * 9, a1 = (F.swap ? fy1 : fx1) + F.hh[0] * 9, b0 = (F.swap ? fx0 : fy0) + F.hh[1] * 9, b1 = (F.swap ? fx1 : fy1) + F.hh[1] * 9;
    const c = F.crop, sign = F.hh[0] > 0.5 ? 1 : -1, along = (b) => b * sign - (F.hh[1] - 0.5) * 70;
    if (c === 6 || c === 7) {                                         // olives, fruit trees
      const sp = c === 6 ? 9 : 6.5;
      for (let cy = Math.floor(b0 / sp); cy <= Math.floor(b1 / sp); cy++) for (let cx = Math.floor(a0 / sp) - 1; cx <= Math.floor(a1 / sp) + 1; cx++) {
        const off = 0.5 * (((cy % 2) + 2) % 2), p = at((cx + 0.5 + (hI(cx + 3, cy + 3) - 0.5) * 0.25 - off) * sp, (cy + 0.5 + (hI(cx + 11, cy + 11) - 0.5) * 0.25) * sp); if (!p) continue;
        const rad = (c === 6 ? 2.7 : 2.0) * (0.75 + 0.5 * hI(cx + 29, cy + 29));
        smallTree(g, c === 6 ? 'olive' : FRUIT[Math.floor(F.hh[2] * 4)], p[0], heightAt(p[0], p[1]) - 0.1, p[1], c === 6 ? rad * 1.9 : rad * 2.3, seedOf(p[0], p[1])); n.tree++;
      }
    } else if (c === 5) {                                             // vines: a leafy ridge four metres at a time, a stake at each end
      const dir = fieldToWorld(F, F.swap ? 1 : 0, F.swap ? 0 : 1), org = fieldToWorld(F, 0, 0), ux = dir[0] - org[0], uz = dir[1] - org[1];
      for (let row = Math.floor(a0 / 2.4); row <= Math.floor(a1 / 2.4); row++) for (let s = Math.floor(b0 / 4); s <= Math.floor(b1 / 4); s++) {
        if (vn(row * 7.3, (s + 0.5) * 4 * 0.85) < 0.2) continue;
        const p = at((row + 0.5) * 2.4, (s + 0.5) * 4); if (!p) continue;
        const y = heightAt(p[0], p[1]), ax = p[0] - ux * 2, az = p[1] - uz * 2, bx = p[0] + ux * 2, bz = p[1] + uz * 2, wx = -uz * 0.27, wz = ux * 0.27, h = 1.0 + 0.25 * hI(row, s);
        g.set(M.FOLIAGE, 0x5f7a3a).ao(0.75);                          // the leafy ridge of a row, clear of the ground
        g.quad([ax + wx, y + 0.62, az + wz], [bx + wx, y + 0.62, bz + wz], [bx, y + h + 0.4, bz], [ax, y + h + 0.4, az]); g.quad([bx - wx, y + 0.62, bz - wz], [ax - wx, y + 0.62, az - wz], [ax, y + h + 0.4, az], [bx, y + h + 0.4, bz]);
        g.set(M.WOOD, C.woodPale).ao(1).box(ax - 0.03, y - 0.3, az - 0.03, ax + 0.03, y + h + 0.5, az + 0.03, 'y-y+'); n.vine++;
      }
    } else if (c === 3) {                                             // haycocks on the ground mown first
      for (let cy = Math.floor(b0 / 8); cy <= Math.floor(b1 / 8); cy++) for (let cx = Math.floor(a0 / 8); cx <= Math.floor(a1 / 8); cx++) {
        const b = (cy + 0.5 + (hI(cx + 7, cy + 7) - 0.5) * 0.4) * 8; if (along(b) < 23) continue;
        const p = at((cx + 0.5 + (hI(cx, cy) - 0.5) * 0.4) * 8, b); if (!p) continue;
        g.set(M.STRAW, 0xb9a060); lump(g, p[0], heightAt(p[0], p[1]) - 0.1, p[1], [[0.95, 0], [0.8, 0.6], [0.1, 1.25]], 6, 0.8); n.cock++;
      }
    } else if (c === 11 || c === 9) {                                 // thickets of the waste; thorn bushes on the pasture
      const st = c === 11 ? 7 : 5;
      for (let j = Math.floor(b0 / st); j <= Math.floor(b1 / st); j++) for (let i = Math.floor(a0 / st); i <= Math.floor(a1 / st); i++) {
        const p = at((i + 0.15 + 0.7 * hI(i + 5, j + 71)) * st, (j + 0.15 + 0.7 * hI(i + 91, j + 13)) * st); if (!p) continue;
        const w = warp(p[0], p[1]), o = F.hh[2] * 31, big = fbm2(w[0] * 0.021 + o, w[1] * 0.021 + o), y = heightAt(p[0], p[1]), k = hI(i + 17, j + 29);
        if (c === 11) { if (big + F.hh[0] * 0.3 < 0.47) continue;                                 // holm oak and the odd pine over a brake of bushes
          if (k < 0.06) plantTree(g, 1, p[0], y - 0.1, p[1], 11 + 6 * hI(i, j + 3), seedOf(p[0], p[1])); else if (k < 0.5) smallTree(g, 'oak', p[0], y - 0.1, p[1], 5 + 6 * hI(i, j + 3), seedOf(p[0], p[1])); else wildBush(g, p[0], y, p[1], 1.2 + k, 1.6 + 2 * k, seedOf(p[0], p[1])); n.tree++; }
        else if (vn(w[0] * 0.15 + F.hh[2] * 7, w[1] * 0.15 + F.hh[2] * 7) > 0.67 && big > 0.45) { wildBush(g, p[0], y, p[1], 0.9 + k, 1.2 + 1.2 * k, seedOf(p[0], p[1])); n.bush++; }
      }
    }
  }
  n.bush += hedges(g, fields, border, inCell, free, heightAt);
  n.crop = blankets(g, fields, inCell, free, heightAt);
  g.ao(1); return n;
}
