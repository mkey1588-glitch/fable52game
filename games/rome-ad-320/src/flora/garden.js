// Gardens of planted lots (villa grounds, garden plots, back courts): what grows and stands there beyond the
// trees. Pure; runs in workers. (Owner: vegetation.)
//   gardenNear(g, lot, heightAt)   street-level detail for the whole lot, seen from up to ~300 m: walks, clipped
//                                  hedges, beds, pergolas with vines, pools, orchard rows, kitchen plots, statue bases.
//   gardenClose(ctx)               arm's-reach detail for the same lot (see fabric/close.js for ctx): it is laid
//                                  OVER the street-level garden and trees, never replaces them - twigs and life-size
//                                  leaves on every tree of the lot, flowers, pots, seats, edging; spots and fx.
// Both read the same plan (garden_layout.js); tree positions are plantLot's.
import * as T from './trees.js';
import { gardenPlan } from './garden_layout.js';
import { path, pool, pergola, pedestal, seat } from './garden_parts.js';
import { bed, kitchen, figure, extrasForLot } from './garden_beds.js';

function feature(g, f, Y, out) {
  const p = f.p, y = p ? Y(p[0], p[1]) : 0;
  if (f.t === 'path') path(g, f, Y);
  else if (f.t === 'hedge') T.hedge(g, [f.a[0], Y(f.a[0], f.a[1]), f.a[1]], [f.b[0], Y(f.b[0], f.b[1]), f.b[1]], f.h, f.w);
  else if (f.t === 'topiary') T.topiary(g, p[0], y, p[1], f.s, f.shape);
  else if (f.t === 'pool') pool(g, f, Y, out);
  else if (f.t === 'pergola') {
    const top = pergola(g, f, Y), c = Math.cos(f.rot), s = Math.sin(f.rot);
    T.vine(g, [p[0] - c * f.hx, top, p[1] - s * f.hx], [p[0] + c * f.hx, top, p[1] + s * f.hx], f.hz * 2 + 0.6);
    if (out) for (const k of [-0.5, 0.4]) out.fx.push({ k: 'perch', x: p[0] + c * f.hx * k - s * f.hz, y: top, z: p[1] + s * f.hx * k + c * f.hz });
  } else if (f.t === 'fruit') T.fruitTree(g, p[0], y, p[1], f.h, f.kind);
  else if (f.t === 'palm') T.datePalm(g, p[0], y, p[1], f.h);
  else if (f.t === 'kitchen') kitchen(g, f, Y);
  else if (f.t === 'bed') bed(g, f, Y);
  else if (f.t === 'statue') { const top = pedestal(g, f, Y); figure(g, f, top); if (out) out.fx.push({ k: 'perch', x: p[0], y: top, z: p[1] }); }
  else if (f.t === 'bench') seat(g, f, Y, out);
  else if (f.t === 'shrub') {
    const lite = { max: 14 };
    if (f.kind === 'oleander') T.oleander(g, p[0], y, p[1], f.r * 1.3, null, lite); else if (f.kind === 'laurel') T.laurelBush(g, p[0], y, p[1], f.r, null, lite);
    else if (f.kind === 'myrtle') T.myrtle(g, p[0], y, p[1], f.r * 0.8, null, lite); else if (f.kind === 'rose') T.roseBush(g, p[0], y, p[1], f.r * 0.7, null, lite);
    else for (let i = 0; i < 3; i++) T.acanthus(g, p[0] + Math.cos(i * 2.1) * 0.5, Y(p[0] + Math.cos(i * 2.1) * 0.5, p[1] + Math.sin(i * 2.1) * 0.5), p[1] + Math.sin(i * 2.1) * 0.5, 0.7);
  }
}

export function gardenNear(g, lot, heightAt) {
  const plan = gardenPlan(lot, heightAt), was = T.setTreeDetail(1), ex = T.setTreeExtras(false);
  for (const f of plan.feats) feature(g, f, heightAt, null);
  T.setTreeDetail(was); T.setTreeExtras(ex); g.ao(1).flex(0);
}

export function gardenClose(ctx) {
  const { g, lot, heightAt, out } = ctx, plan = gardenPlan(lot, heightAt), was = T.setTreeDetail(2), ex = T.setTreeExtras(true);
  const mine = { spots: [], fx: [] }, n = plan.trees.length + plan.feats.filter((f) => f.t === 'fruit').length;
  const share = T.setTreeShare(Math.min(1, 16 / Math.max(1, n)));
  // the trees of the lot (the same plants fabric/near2.js trees() draws): their twigs and life-size leaves
  T.lotTrees(g, lot, plan.trees, heightAt, 2, true);
  for (const t of plan.trees.slice(0, 6)) mine.fx.push({ k: 'perch', x: t[0] + 0.8, y: heightAt(t[0], t[1]) + t[2] * (t[3] === 0 ? 0.98 : 0.62), z: t[1] + 0.5 });
  for (const f of plan.feats) feature(g, f, heightAt, mine);
  extrasForLot(g, lot, plan, heightAt);
  T.setTreeShare(share); T.setTreeDetail(was); T.setTreeExtras(ex); g.ao(1).flex(0);
  mine.spots.forEach((s, i) => { s.id = lot.id * 256 + 200 + i; out.spots.push(s); });
  for (const f of mine.fx) out.fx.push(f);
}
