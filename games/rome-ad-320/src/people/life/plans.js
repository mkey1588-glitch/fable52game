// Purposes: a newcomer to the street gets a person, a plan (mind.js) and the things that go with it.
// Each maker returns the walker, or null if the street has no place for that purpose right now.
import { ERRANDS, pick } from './folk.js';
import { trade, open } from './trades.js';
import { setPlan } from './mind.js';
import { streetPoint } from './zone.js';
import { his, born, castOf, leave, midway, mate } from './plan_help.js';
import { MORE } from './plans2.js';

const _v = [0, 0];
const MAKE = {
  // Passing through on an errand that shows: from somewhere out of sight, past the visitor, on out of sight.
  pass(st, x, z, ei, burst) {
    const h = st.app.clock.hour, E = pick(st.rng, ERRANDS, (e) => e.w(h)); if (!(E.w(h) > 0)) return null;
    if (streetPoint(st, _v, true) < 0) return null;
    const w = born(st, pick(st.rng, E.cast, (c) => c[0]), x, z); if (!w) return null;
    w.who.doing = E.doing; if (E.pace) w.vb *= E.pace; if (E.carry) st.hold(w, E.carry[0], E.carry[1]);
    if (E.with) mate(st, w, E.with);
    w.lastX = _v[0]; w.lastZ = _v[1];
    setPlan(st, w, [{ k: 'go', x: _v[0], z: _v[1], pose: E.pose, doing: E.doing }, { ...leave(st, w, x, z, E.doing), pose: E.pose }]);
    if (burst) midway(st, w, st.rnd() < 0.4 ? 1 : 0); return w;
  },
  // Buying at a shop counter: wait a turn, ask, pay, take the goods and carry them away.
  buy(st, x, z, ei, burst) {
    const h = st.app.clock.hour, C = st.places.find('counter', { ok: (p) => p.pair && p.pair.post && !p.pair.post.dead && trade(p.s.trade).thing && !trade(p.s.trade).eat && open(p.s.trade, h, p.pair.key) });
    if (!C) return null; const T = trade(C.s.trade), V = C.pair.post, w = born(st, castOf(st, 'buy'), x, z); if (!w) return null;
    const ox = C.x - Math.sin(C.yaw) * 1.1, oz = C.z - Math.cos(C.yaw) * 1.1, hand = C.s.hand || [C.x + Math.sin(C.yaw) * 0.6, C.y + 0.95, C.z + Math.cos(C.yaw) * 0.6]; let coin = null, goods = null;
    if (st.rnd() < 0.35) st.hold(w, 'basket', 'handL');
    w.lastX = C.x; w.lastZ = C.z;
    setPlan(st, w, [
      { k: 'go', x: ox, z: oz, doing: `going to ${T.shop} for ${T.goods}` },
      { k: 'claim', place: C, t: 50, doing: `waiting ${his(w)} turn at ${T.shop}` },
      { k: 'go', place: C },
      { k: 'do', f: () => { V.serving = w; V.serveT = 0; } },
      { k: 'stand', t: 1.6 + st.rnd() * 1.5, pose: 'talk', look: V, doing: `asking the ${T.keeper} for ${T.goods}` },
      { k: 'do', f: () => { coin = st.hold(w, 'coin', 'palm'); } },
      { k: 'stand', t: 1.4, pose: 'give', target: hand, look: V, doing: `paying the ${T.keeper}` },
      { k: 'do', f: () => { if (coin) st.lay(w, coin, hand[0], hand[1], hand[2], C.yaw, 25); V.serveT = 100; goods = st.hold(V, T.thing, 'palm'); st.sound('chink', hand); } },
      { k: 'stand', t: 1.6, pose: 'take', target: hand, look: V, doing: `taking ${T.goods} from the ${T.keeper}` },
      { k: 'do', f: () => { if (goods) st.pass(V, goods, w, T.style); V.serving = null; } },
      { k: 'free' }, { k: 'out' },
      { k: 'do', f: () => { if (V.serving === w) V.serving = null; w.who.doing = goods ? `carrying ${T.goods} home from ${T.shop}` : `walking on: too long a wait at ${T.shop}`; } },
      leave(st, w, x, z),
    ]);
    if (burst) midway(st, w, st.rnd() < 0.5 ? Math.floor(st.rnd() * 4) : 0); return w;
  },
  // A driver leading a laden mule; people squeeze past it in single file.
  mule(st, x, z, ei, burst) {
    if (st.mules.length >= 5 || st.nav.edges[ei].cls > 2) return null; let ok = false; for (let i = 0; i < 6 && !ok; i++) { const e = streetPoint(st, _v, true); ok = e >= 0 && st.nav.edges[e].cls <= 2; } if (!ok) return null;
    const w = born(st, [1, 'muleteer', 1, 'mule-driver (mulio)'], x, z); if (!w) return null; if (!st.errands.mule(w)) { st.remove(w); return null; }
    const d = 'leading a laden mule through ' + st.quarter; w.lastX = _v[0]; w.lastZ = _v[1];
    setPlan(st, w, [{ k: 'go', x: _v[0], z: _v[1], pose: 'lead', doing: d }, { ...leave(st, w, x, z, d), pose: 'lead' }]); if (burst) midway(st, w, 0); return w;
  },
  // Two porters with a great jar slung from a pole between them.
  pole(st, x, z, ei, burst) {
    if (st.errands.pairs.length >= 2 || st.nav.edges[ei].w < 1.6 || streetPoint(st, _v, true) < 0) return null;
    const c = [1, 'porter', 1, 'pole-porter (phalangarius)'], a = born(st, c, x, z), b = a && born(st, c, x, z); if (!b) { if (a) st.remove(a); return null; }
    const d = 'carrying a jar of oil slung from a pole, in step with his mate'; st.errands.pole(a, b); b.who.doing = d; st.setAct(b, 'shoulder'); a.lastX = _v[0]; a.lastZ = _v[1];
    setPlan(st, a, [{ k: 'go', x: _v[0], z: _v[1], pose: 'shoulder', doing: d }, { ...leave(st, a, x, z, d), pose: 'shoulder' }]); if (burst) midway(st, a, 0); return a;
  },
  litter: (st, x, z, ei, burst) => (st.nav.edges[ei].cls <= 1 ? st.trains.litter(x, z, burst) : null),
  cart: (st, x, z, ei, burst) => (st.nav.edges[ei].cls <= 1 ? st.trains.cart(x, z, burst) : null),
  ...MORE,
};
export function spawnWith(st, purpose, x, z, ei, burst) { const f = MAKE[purpose]; return f ? f(st, x, z, ei, burst) : null; }
