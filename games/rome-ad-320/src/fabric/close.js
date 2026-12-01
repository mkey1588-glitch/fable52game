// Arm's-reach detail, built per 40 m cell around the visitor. This file only walks the plan and hands each
// place to the builder that owns it:
//   shops.js      what is inside a shop                         shopRoom(ctx)
//   furniture.js  what stands on and in front of a facade       shopFront(ctx), doorFront(ctx), edgeClose(ctx), courtFront(ctx), cellStreet(ctx)
//   dwell.js      the insides of dwellings and warehouses       insulaInside(ctx), courtInside(ctx)
//   flora/garden.js  planted lots                               gardenClose(ctx)
// The context objects are described in docs/V2.md ("Close-detail contexts"). Pure; runs in workers.
import { Geo } from '../core/geo.js';
import { RNG, pointInPoly } from '../core/util.js';
import { bays, groundCell, tradeOf, facadeStyle, frontage, cellIJ, courtEntrance, CELL } from './common.js';
import { courtInner } from './far.js';
import { walkLevel } from './near.js';
import { frontExtras } from './near_style.js';
import { shopRoom, shopLayout } from './shops.js';
import { shopFront, doorFront, edgeClose, courtFront, cellStreet } from './furniture.js';
import { insulaInside, courtInside } from './dwell.js';
import { gardenClose } from '../flora/garden.js';

// Context of one street edge of a lot. The four Geos are left in the facade frame of that edge:
// origin at poly[k+1] on the ground-floor wall face, +x along the wall towards poly[k], +y up (world height),
// +z out into the street. With an arcaded front the wall face (z = 0) stands `arcade` metres behind the street line.
function edgeCtx(G, plan, lot, heightAt, out, k, common) {
  const poly = lot.poly, n = poly.length, a = poly[k], b = poly[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const hx = (a[0] - b[0]) / len, hz = (a[1] - b[1]) / len, cls = lot.edge[k], F = frontage(lot, k, len), arc = F.arcade;
  const W = (x, y, z) => [b[0] + hx * x - hz * (z - arc), y, b[1] + hz * x + hx * (z - arc)];
  for (const q of G.all) { q.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]); if (arc) q.translate(0, 0, -arc); }
  const sw = F.sidewalk, yawOut = Math.atan2(-hz, hx), lvl = walkLevel(lot, k, heightAt);     // the pavement as the near level built it (kerb, steps, raised walks)
  let nspot = 0;
  return { ...common, k, cls, len, a, b, W, arcade: arc, sw, yawOut, yawIn: yawOut + Math.PI,
    extras: frontExtras(lot, k, len),      // what the near level hangs on this front: { balcony, pentice, stair } (see near_style.js) - keep clear of it
    // height of the surface a person stands on at a point of the frame (default: in front of the wall)
    walkY: (x, z = 0.6) => lvl(x, z - arc),
    // register a place where a person can do something; x, y, z in the frame, yaw as for people (0 = +z of the world)
    spot: (t, x, y, z, yaw, extra) => { const p = W(x, y, z), s = { t, x: p[0], y: p[1], z: p[2], yaw, id: lot.id * 256 + k * 64 + (nspot++), ...extra }; if (s.hand) s.hand = W(s.hand[0], s.hand[1], s.hand[2]); out.spots.push(s); return s; },
    done: () => { for (const q of G.all) q.pop(); } };
}

function insulaLot(G, plan, lot, heightAt, out) {
  const poly = lot.poly, n = poly.length, base = lot.base, gH = lot.groundH, sH = lot.storeyH, st = lot.storeys, g1 = base + gH, top = base + lot.h;
  const style = facadeStyle(lot), depth0 = Math.min(4.6, Math.sqrt(lot.area) * 0.36);
  const common = { g: G.g, gi: G.gi, gd: G.gd, gn: G.gn, plan, lot, heightAt, out, base, gH, sH, st, g1, top, style };
  for (let k = 0; k < n; k++) {
    if (lot.edge[k] < 0) continue;
    const a = poly[k], b = poly[(k + 1) % n]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.3) continue;
    const E = edgeCtx(G, plan, lot, heightAt, out, k, common), B = bays(lot, k, E.len), w = B.w; E.B = B; E.w = w;
    const inLot = (x, z) => { const p = E.W(x, 0, z); return pointInPoly(p[0], p[2], poly); };
    for (let i = 0; i < B.n; i++) {
      const x0 = E.len - (i + 1) * w, x1 = E.len - i * w, bay = B.u0 + i, kind = groundCell(bay);
      const ctx = { ...E, i, bay, x0, x1, kind, r: new RNG((lot.seed ^ Math.imul(bay + 1, 0x9e3779b1)) >>> 0) };
      if (kind === 'shop') {
        ctx.trade = tradeOf(lot, bay); ctx.hole = [x0 + 0.14 * w, base, x0 + 0.86 * w, base + 0.70 * gH];
        let d = depth0;                                               // keep the room inside the plot (corner and wedge plots are shallow)
        while (d > 1.2 && !(inLot(x0 + 0.1, -d - 0.25) && inLot(x1 - 0.1, -d - 0.25))) d *= 0.7;
        ctx.depth = d > 1.2 ? d : 0;
        const n0 = G.gi.nv; shopRoom(ctx); out.stat.shop += G.gi.nv - n0;      // (where no room fits, the shops builder walls the opening up)
        ctx.layout = shopLayout(ctx);                                 // { blind, counter: [x0, x1] | null, top, entry }: what the front must keep clear
        if (!ctx.layout.blind) shopFront(ctx);
      } else { ctx.hole = [x0 + 0.34 * w, base, x0 + 0.66 * w, base + 0.56 * gH]; doorFront(ctx); }
    }
    edgeClose(E); E.done();
  }
  const n0 = G.gi.nv, n1 = G.gu.nv; insulaInside({ ...common, gu: G.gu }); out.stat.dwell += G.gi.nv - n0; out.stat.rooms += G.gu.nv - n1;
}

function courtLot(G, plan, lot, heightAt, out) {
  const base = lot.base, top = base + lot.h, ent = courtEntrance(lot), ci = courtInner(lot);
  const common = { g: G.g, gi: G.gi, gd: G.gd, gn: G.gn, plan, lot, heightAt, out, base, top, ent, inner: ci.inner, eave: ci.eave };
  if (ent.k >= 0) { const E = edgeCtx(G, plan, lot, heightAt, out, ent.k, common); courtFront(E); E.done(); }
  const n0 = G.gi.nv; courtInside(common); out.stat.court += G.gi.nv - n0;
}

// One cell (ci, cj are cell indices: world x in [ci*40, ci*40+40), z likewise) of tile `key`.
// Returns packs: close (casts shadows), inside (shop rooms, courts, floors and stairs; no shadows), rooms (the rooms
// of the storeys above the ground: shown only near the visitor), day / night (shown only then), and data.
export function buildCloseCell(plan, heightAt, key, ci, cj) {
  const G = { g: new Geo(1 << 14), gi: new Geo(1 << 14), gd: new Geo(1 << 10), gn: new Geo(1 << 10), gu: new Geo(1 << 14) }; G.all = [G.g, G.gi, G.gd, G.gn];
  const out = { lamps: [], spots: [], fx: [], stat: { shop: 0, dwell: 0, rooms: 0, court: 0 } }, t = plan.tiles.get(key);      // stat: vertices of the interiors by kind
  if (t) for (const id of t.lots) {
    const lot = plan.lots[id], c = cellIJ(lot.cx, lot.cz); if (c[0] !== ci || c[1] !== cj) continue;
    if (lot.kind === 'insula' || lot.kind === 'workshop') insulaLot(G, plan, lot, heightAt, out);
    else if (lot.kind === 'domus' || lot.kind === 'horreum') courtLot(G, plan, lot, heightAt, out);
    else gardenClose({ g: G.g, gi: G.gi, gd: G.gd, gn: G.gn, plan, lot, heightAt, out });
  }
  cellStreet({ g: G.g, gi: G.gi, gd: G.gd, gn: G.gn, plan, heightAt, out, key, cell: [ci, cj], bounds: [ci * CELL, cj * CELL, (ci + 1) * CELL, (cj + 1) * CELL],
    streets: t ? t.streets.map((i) => plan.streets[i]) : [] });
  return { close: G.g.pack(), inside: G.gi.pack(), rooms: G.gu.pack(), day: G.gd.pack(), night: G.gn.pack(), data: out };
}
