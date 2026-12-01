// Street-level houses with courts (domus, horrea), garden villas and planted lots. Pure.
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { insetPoly } from '../world/planGraph.js';
import { column } from '../monuments/kit.js';
import { pine, cypress, broadleaf, shrub } from '../monuments/kit3.js';
import { wallStyle, roof, roofTint, courtEntrance } from './common.js';
import { gardenNear } from '../flora/garden.js';
import { courtShell, plantLot, villaFoot } from './far.js';
import { rect, cellWall, reveal, sidewalk } from './near.js';
import { courtShellNear } from './dwell/courtnear.js';

export function trees(g, lot, heightAt) {
  const r = new RNG(lot.seed ^ 0x99);
  for (const t of plantLot(lot, heightAt)) {
    const y = heightAt(t[0], t[1]);
    if (t[3] === 0) cypress(g, t[0], y, t[1], t[2], r); else if (t[3] === 1) pine(g, t[0], y, t[1], t[2], r); else broadleaf(g, t[0], y, t[1], t[2], r, r.chance(0.4) ? C.leafOlive : C.leafPlane);
  }
}

export function nearCourtLot(g, plugs, lot, heightAt, data) {
  const poly = lot.poly, n = poly.length, [wm, wh] = wallStyle(lot), ent = courtEntrance(lot), r = ent.r;
  const y0 = lot.y0 - 0.6, base = lot.base, top = base + lot.h, horreum = lot.kind === 'horreum';
  const shell = courtShellNear(g, plugs, lot);                        // court walls with the doors of the rooms (plan shared with dwell.js), ring roof
  const ek = ent.k;                                                   // the longest street edge carries the entrance
  const uo0 = (lot.seed % 89) * 2.7;
  for (let k = 0; k < n; k++) {
    const a = poly[k], b = poly[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3) continue;
    g.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]); plugs.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]);
    g.set(wm, wh).ao(1);
    if (lot.edge[k] < 0) { rect(g, 0, y0, len, top, -0.06, uo0, base); g.pop(); plugs.pop(); continue; }
    rect(g, 0, y0, len, base, 0, uo0 + k * 13, base);
    const holes = [];
    if (k === ek) holes.push([ent.x0, ent.x1, base, base + ent.dh, 'door']);
    const wy = base + (horreum ? lot.h * 0.66 : Math.min(2.7, lot.h * 0.55)), ww = horreum ? 0.28 : 0.55, wh2 = horreum ? 0.9 : 0.6;
    for (let x = 1.6 + r.f(); x < len - 1.4; x += horreum ? 4.2 : 3.4 + r.f()) {
      if (holes.some((h) => x + ww > h[0] - 0.6 && x < h[1] + 0.6)) continue;
      holes.push([x, x + ww, wy, wy + wh2, 'win']);
    }
    holes.sort((p, q) => p[0] - q[0]);
    let x = 0;
    for (const h of holes) {                                           // wall strips between openings, then the bay with the opening
      g.set(wm, wh).ao(1); rect(g, x, base, h[0], top, 0, uo0 + k * 13, base);
      cellWall(g, h[0], base, h[1], top, [[h[0], h[2], h[1], h[3]]], uo0 + k * 13, base);
      reveal(g, h[0], h[2], h[1], h[3], h[4] === 'door' ? 0.5 : 0.35, h[4] !== 'door');
      if (h[4] === 'door') {
        g.set(M.TRAVERTINE, 0xd6cbb3).ao(1);
        const f = horreum ? 0.3 : 0.2; g.box(h[0] - f, base, 0, h[0], h[3] + f, 0.08, 'z-'); g.box(h[1], base, 0, h[1] + f, h[3] + f, 0.08, 'z-'); g.box(h[0] - f * 1.3, h[3], 0, h[1] + f * 1.3, h[3] + f, 0.12, 'z-');
        if (!horreum) { g.box(h[0] - f * 1.5, h[3] + f, 0, h[1] + f * 1.5, h[3] + f + 0.1, 0.2, 'z-'); }
        g.box(h[0] - 0.1, base - 0.04, -0.5, h[1] + 0.1, base + 0.07, 0.1, 'y-');
        plugs.set(M.WOOD, C.woodDark).ao(0.8); rect(plugs, h[0], base + 0.07, h[1], h[3], -0.42);
      } else { plugs.set(M.LITWIN, 0xffb066).ao(0.6); rect(plugs, h[0], h[2], h[1], h[3], -0.35); }
      x = h[1];
    }
    g.set(wm, wh).ao(1); rect(g, x, base, len, top, 0, uo0 + k * 13, base);
    if (horreum) { g.set(M.BRICK, 0xe6d8c8); for (let bx = 2.2; bx < len - 1; bx += 4.2) { if (holes.some((h) => h[4] === 'door' && bx > h[0] - 0.9 && bx < h[1] + 0.9)) continue; g.box(bx - 0.3, y0, 0, bx + 0.3, top - 0.6, 0.32, 'z-y-'); } }
    g.set(M.TILE, roofTint(lot)); g.quad([0, top - 0.02, 0.4], [len, top - 0.02, 0.4], [len, top + 0.1, -0.05], [0, top + 0.1, -0.05]);   // eave tiles
    sidewalk(g, lot, a, b, len, lot.edge[k], heightAt);
    g.pop(); plugs.pop();
  }
  g.ao(1);
  if (!shell.inner) { roof(g, { ...lot, roof: 'gable' }, poly, top, { ov: 0.4, gables: [wm, wh] }); return; }
  const inner = shell.inner, m = inner.length;
  if (horreum) {
    g.set(M.FLAG, 0xb8ad98).ao(0.95); g.cap(inner, base + 0.04, true);
    return;
  }
  // domus: peristyle garden with a portico on small columns, pool and planting
  g.set(M.MOSAIC, 0xe8e0d0).ao(0.85); g.cap(inner, base + 0.05, true);
  const walk = insetPoly(inner.map((p) => [p[0], p[1], { w: 1.9 }]));
  if (walk && walk.length === m) {
    const eave = shell.eave, ey = eave - 0.55;
    g.set(M.TILE, roofTint(lot)).ao(1);
    for (let i = 0; i < m; i++) { const j = (i + 1) % m; g.quad([walk[i][0], ey, walk[i][1]], [walk[j][0], ey, walk[j][1]], [inner[j][0], eave, inner[j][1]], [inner[i][0], eave, inner[i][1]]); }
    const colH = ey - base - 0.05;
    for (let i = 0; i < m; i++) {
      const a = walk[i], b = walk[(i + 1) % m], len = Math.hypot(b[0] - a[0], b[1] - a[1]), nc = Math.max(1, Math.round(len / 2.7));
      for (let c = 0; c < nc; c++) { const t = c / nc; column(g, a[0] + (b[0] - a[0]) * t, base + 0.05, a[1] + (b[1] - a[1]) * t, colH, 0.34, { order: 'tus', lod: 1, shaft: [M.STUCCO, c % 2 || true ? 0xe6dcc8 : 0x9c3a26], trim: [M.STUCCO, 0xe6dcc8], segs: 7 }); }
      g.set(M.WOOD, C.woodDark).ao(0.8); g.tube([[a[0], ey - 0.06, a[1]], [b[0], ey - 0.06, b[1]]], 0.07, 4);
    }
    const gp = walk.map((p) => [p[0], p[1]]);
    g.set(M.GRASS, 0xffffff).ao(1); g.cap(gp, base + 0.1, true);
    g.set(M.TRAVERTINE, 0xd4c9b2); g.walls(gp, base, base + 0.1);
    let cx = 0, cz = 0; for (const p of gp) { cx += p[0]; cz += p[1]; } cx /= m; cz /= m;
    if (r.chance(0.7)) { g.set(M.TRAVERTINE, 0xd9cfba); g.cbox(cx, base + 0.1, cz, 2.2, 0.32, 1.3, 'y-'); g.set(M.WATER, C.water); g.quad([cx - 0.95, base + 0.36, cz + 0.5], [cx + 0.95, base + 0.36, cz + 0.5], [cx + 0.95, base + 0.36, cz - 0.5], [cx - 0.95, base + 0.36, cz - 0.5]); }
    for (let i = 0; i < m; i++) { const p = gp[i]; shrub(g, cx + (p[0] - cx) * 0.6, base + 0.1, cz + (p[1] - cz) * 0.6, 0.55 + 0.3 * r.f(), r.chance(0.5) ? C.leafOlive : 0x4f7040); }
    if (r.chance(0.5)) broadleaf(g, cx + 1.8, base + 0.1, cz + 0.6, 4 + 2 * r.f(), r, C.leafOlive);
  }
}

export function nearGreenLot(g, plugs, lot, heightAt, data) {
  const poly = lot.poly, n = poly.length, [wm, wh] = wallStyle(lot), r = new RNG(lot.seed ^ 0x2468);
  if (lot.kind === 'villa') {
    const f = villaFoot(lot), y0 = lot.y0 - 0.6, vy = lot.base + lot.h * 0.9, base = lot.base;
    for (let k = 0; k < f.length; k++) {
      const a = f[k], b = f[(k + 1) % f.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3) continue;
      g.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]); plugs.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]);
      g.set(wm, wh).ao(1); rect(g, 0, y0, len, base, 0, k * 9, base);
      const nb = Math.max(1, Math.round(len / 3.2)), w = len / nb;
      for (let i = 0; i < nb; i++) {
        const x0 = i * w, door = k === 0 && i === (nb >> 1);
        const h = door ? [x0 + w / 2 - 0.8, base, x0 + w / 2 + 0.8, base + 2.6] : [x0 + w / 2 - 0.45, base + 1.1, x0 + w / 2 + 0.45, base + 2.4];
        g.set(wm, wh).ao(1); cellWall(g, x0, base, x0 + w, vy, [h], k * 9, base); reveal(g, h[0], h[1], h[2], h[3], 0.35, !door);
        plugs.set(door ? M.WOOD : M.LITWIN, door ? C.woodDark : 0xffb066).ao(0.7); rect(plugs, h[0], h[1], h[2], h[3], -0.35);
      }
      g.pop(); plugs.pop();
    }
    roof(g, { ...lot, roof: 'hip' }, f, vy, { ov: 0.5, gables: [wm, wh] });
    // garden wall with tile coping along the streets
    for (let k = 0; k < n; k++) {
      if (lot.edge[k] < 0) continue;
      const a = poly[k], b = poly[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), seg = Math.max(1, Math.round(len / 6));
      for (let i = 0; i < seg; i++) {
        const p = [a[0] + (b[0] - a[0]) * i / seg, a[1] + (b[1] - a[1]) * i / seg], q = [a[0] + (b[0] - a[0]) * (i + 1) / seg, a[1] + (b[1] - a[1]) * (i + 1) / seg];
        if (k === 0 && i === (seg >> 1)) continue;                       // gateway
        const yp = heightAt(p[0], p[1]), yq = heightAt(q[0], q[1]), yt = Math.max(yp, yq) + 2.3;
        g.push().frame(q[0], 0, q[1], p[0] - q[0], p[1] - q[1]); const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        g.set(wm, wh).ao(1); g.box(0, Math.min(yp, yq) - 0.5, -0.4, l, yt, 0, 'y-');
        g.set(M.TILE, 0xe6dccf); g.box(-0.02, yt, -0.5, l + 0.02, yt + 0.12, 0.1, 'y-'); g.pop();
      }
    }
  }
  trees(g, lot, heightAt);
  gardenNear(g, lot, heightAt);
}
