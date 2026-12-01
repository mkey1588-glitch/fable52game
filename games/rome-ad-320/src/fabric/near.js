// Street-level housing: the ordinary insulae and workshops of the city as they are seen from the street and
// from the rooftops. Openings sit exactly where the distant FACADE shader paints them and the massing is that
// of the far level, so nothing shifts between levels of detail. This file walks the lots of one tile; the
// parts are built by the near_* modules:
//   near_style  how a building is finished      near_wall   the street front, cell by cell
//   near_open   upper windows                   near_door   shops and street doors
//   near_balc   balconies                       near_pent   pentices, outside stairs
//   near_walk   pavement, kerb, steps           near_terrace  raised walks on sloping streets
//   near_roof   the roof described              near_roof2  eaves, ridges, vents     near_roof3  terraces, light wells
//   near_party  side walls above lower neighbours   near_arcade arcaded ground floors
//   near_kit    emitters shared by all of them
import { Geo } from '../core/geo.js';
import { M } from '../core/mats.js';
import { roof, cellIJ, cellKey } from './common.js';
import { nearCourtLot, nearGreenLot } from './near2.js';
import { rect, cellWall, reveal, setCanyon } from './near_kit.js';
import { lotStyle, frontExtras } from './near_style.js';
import { balcony } from './near_balc.js';
import { pentice, outsideStair } from './near_pent.js';
import { edgeCtx, streetWall, shores } from './near_wall.js';
import { sidewalk, walkLevel } from './near_walk.js';
import { roofPlan } from './near_roof.js';
import { pitchedDress } from './near_roof2.js';
import { terraceRoof } from './near_roof3.js';
import { partyWall } from './near_party.js';
import { arcade } from './near_arcade.js';
import { insetPoly } from '../world/planGraph.js';

export { rect, cellWall, reveal, setCanyon, sidewalk, walkLevel };

function insula(g, plugs, lot, heightAt, data, plan, plugsUp = plugs) {
  const poly = lot.poly, n = poly.length, S = lotStyle(lot), base = lot.base, top = base + lot.h, R = roofPlan(lot, poly, top, 0.42); let arc = null;
  for (let k = 0; k < n; k++) {
    const a = poly[k], b = poly[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3) continue;
    g.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]); plugs.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]); if (plugsUp !== plugs) plugsUp.push().frame(b[0], 0, b[1], a[0] - b[0], a[1] - b[1]);
    if (lot.edge[k] < 0) partyWall(g, lot, S, k, a, b, len, plan, (lot.seed % 97) * 3.1 + k * 17);
    else {
      const E = edgeCtx(lot, S, k, len, heightAt); if (S.jetty && R.role[k] === 'eave') E.jetty = S.jetty;
      streetWall(g, plugs, E, plugsUp);
      const W = sidewalk(g, lot, a, b, len, E.cls, heightAt, E.arcade ? [] : undefined), X = frontExtras(lot, k, len);
      if (E.arcade) { arcade(g, E, W); arc = arc || new Array(n).fill(0); arc[k] = E.arcade; }
      if (X.balcony) balcony(g, E, X.balcony); else if (X.pentice) pentice(g, E, X.pentice); else shores(g, E, W);
      if (X.stair) { const xf = X.stair.up > 0 ? X.stair.x0 : X.stair.x1; outsideStair(g, E, X.stair, W.level(xf, 0.5), X.balcony.y); }
    }
    setCanyon(null); g.pop(); plugs.pop(); if (plugsUp !== plugs) plugsUp.pop();
  }
  const floor = arc ? insetPoly(poly.map((p, i) => [p[0], p[1], { w: arc[i] }])) : poly;      // the floor stops at an arcaded front
  g.set(M.CONCRETE, 0xb8a290).ao(0.55); if (floor) g.cap(floor.map((p) => [p[0], p[1]]), base + 0.02, true);   // ground floor: beaten mortar
  g.ao(1);
  if (lot.roof === 'flat') terraceRoof(g, lot, S, poly, top, data);
  else { roof(g, lot, poly, top, { ov: 0.42, gables: [S.wm, S.wh] }); pitchedDress(g, lot, S, R, data); }
}

export function buildNearTile(plan, heightAt, key) {
  const g = new Geo(1 << 16), plugs = new Geo(1 << 12), plugsUp = new Geo(1 << 12), data = { fx: [] };
  const t = plan.tiles.get(key), plugRanges = [], plugUpRanges = [];
  // lots in cell order, so that the panels behind openings can be hidden cell by cell when rooms are built there:
  // those of the ground storey (plugs) and those behind the windows above (plugsUp) separately
  const lots = t ? t.lots.map((id) => plan.lots[id]) : [], ck = (l) => { const c = cellIJ(l.cx, l.cz); return cellKey(c[0], c[1]); };
  lots.sort((p, q) => ck(p) - ck(q));
  let cur = -1, start = 0, startUp = 0;
  const flush = () => { if (plugs.ni > start) plugRanges.push({ cell: cur, start, count: plugs.ni - start }); if (plugsUp.ni > startUp) plugUpRanges.push({ cell: cur, start: startUp, count: plugsUp.ni - startUp }); };
  for (const lot of lots) {
    const c = ck(lot); if (c !== cur) { flush(); cur = c; start = plugs.ni; startUp = plugsUp.ni; }
    if (lot.kind === 'insula' || lot.kind === 'workshop') insula(g, plugs, lot, heightAt, data, plan, plugsUp);
    else if (lot.kind === 'domus' || lot.kind === 'horreum') nearCourtLot(g, plugs, lot, heightAt, data);
    else nearGreenLot(g, plugs, lot, heightAt, data);
  }
  flush();
  return { near: g.pack(), plugs: plugs.pack(), plugRanges, plugsUp: plugsUp.pack(), plugUpRanges, data };
}
