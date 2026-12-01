// More purposes: eating at a bar, a porter's delivery, water from the fountain, a prayer at the shrine, a walk
// with a friend, a seat on a bench, a coin for the beggar. (Talk in the street: plans3.js.)
import { trade, open } from './trades.js';
import { setPlan } from './mind.js';
import { streetPoint } from './zone.js';
import { his, born, castOf, leave, midway } from './plan_help.js';
import { CHAT } from './plans3.js';

const _v = [0, 0];
const front = (p, d) => [p.x - Math.sin(p.yaw) * d, p.z - Math.cos(p.yaw) * d];          // a step back from a place, on the street side
const handOf = (p) => p.s.hand || [p.x + Math.sin(p.yaw) * 0.6, p.y + 0.95, p.z + Math.cos(p.yaw) * 0.6];

export const MORE = {
  // A meal standing at the counter of a cook-shop, or a cup at the wine shop; the bowl goes back on the counter.
  eat(st, x, z, ei, burst) {
    const h = st.app.clock.hour, C = st.places.find('counter', { ok: (p) => p.pair && p.pair.post && !p.pair.post.dead && trade(p.s.trade).eat && open(p.s.trade, h, p.pair.key) });
    if (!C) return null; const T = trade(C.s.trade), V = C.pair.post, w = born(st, castOf(st, 'eat'), x, z); if (!w) return null;
    const o = front(C, 1.1), hand = handOf(C), wine = T.key === 'wine', food = wine ? 'a cup of wine mixed with water' : T.goods; let coin = null, bowl = null;
    w.lastX = C.x; w.lastZ = C.z;
    setPlan(st, w, [
      { k: 'go', x: o[0], z: o[1], doing: `going to ${T.shop} for something to ${wine ? 'drink' : 'eat'}` }, { k: 'claim', place: C, t: 40, doing: `waiting for room at the counter of ${T.shop}` }, { k: 'go', place: C },
      { k: 'do', f: () => { V.serving = w; V.serveT = 0; coin = st.hold(w, 'coin', 'palm'); } },
      { k: 'stand', t: 1.5, pose: 'give', target: hand, look: V, doing: `paying the ${T.keeper}` },
      { k: 'do', f: () => { if (coin) st.lay(w, coin, hand[0], hand[1], hand[2], C.yaw, 20); V.serveT = 100; bowl = st.hold(V, 'bowl', 'palm'); st.sound('chink', hand); } },
      { k: 'stand', t: 1.5, pose: 'take', target: hand, look: V },
      { k: 'do', f: () => { if (bowl) st.pass(V, bowl, w, wine ? 'palm' : 'palmL'); V.serving = null; } },
      { k: 'stand', t: 30 + st.rnd() * 50, pose: wine ? 'drink' : 'eat', doing: `${wine ? 'drinking' : 'eating'} ${food} at the counter of ${T.shop}` },
      { k: 'do', f: () => { if (bowl) st.lay(w, bowl, hand[0] + 0.2, hand[1], hand[2] + 0.1, 0, 45); } },
      { k: 'free' }, { k: 'out' }, { k: 'do', f: () => { if (V.serving === w) V.serving = null; w.who.doing = bowl ? 'going back to work' : 'looking for another cook-shop'; } }, leave(st, w, x, z),
    ]);
    if (burst) midway(st, w, st.rnd() < 0.6 ? 2 + Math.floor(st.rnd() * 6) : 0); return w;
  },
  // A porter brings a shop its supply, sets it down by the door, says a word and goes back for more.
  haul(st, x, z, ei, burst) {
    const C = st.rnd() < 0.75 ? st.places.find('counter', { ok: (p) => p.pair && p.pair.post && !p.pair.post.dead && trade(p.s.trade).supply }) : null;
    const T = C ? trade(C.s.trade) : null, S = T ? T.supply : st.rng.pick([['amphora', 'shoulder', 'a jar of wine'], ['sack', 'shoulder', 'a sack of wheat'], ['oiljar', 'shoulder', 'a jar of African oil'], ['basket', 'head', 'a basket of greens']]);
    const w = born(st, castOf(st, 'haul'), x, z); if (!w) return null; const load = st.hold(w, S[0], S[1]), src = S[3] || 'the Emporium quays'; w.vb *= 0.85; w.road = st.rnd() < 0.6;
    if (!C) { if (streetPoint(st, _v, true) < 0) _v[0] = x, _v[1] = z; const d = `carrying ${S[2]} from ${src} to a shop beyond ${st.quarter}`; setPlan(st, w, [{ k: 'go', x: _v[0], z: _v[1], doing: d }, leave(st, w, x, z, d)]); if (burst) midway(st, w, 0); return w; }
    const k = (C.h > 0.5 ? 1 : -1) * 0.85, px = C.x + Math.cos(C.yaw) * k, pz = C.z - Math.sin(C.yaw) * k, V = C.pair.post;      // beside the counter, against the wall
    w.lastX = C.x; w.lastZ = C.z;
    setPlan(st, w, [
      { k: 'go', x: px - Math.sin(C.yaw) * 0.35, z: pz - Math.cos(C.yaw) * 0.35, yaw: C.yaw, doing: `carrying ${S[2]} from ${src} to ${T.shop} in ${st.quarter}` },
      { k: 'stand', t: 1.7, pose: 'setdown', doing: `setting down ${S[2]} at ${T.shop}` },
      { k: 'do', f: () => { if (load) st.lay(w, load, px + Math.sin(C.yaw) * 0.2, C.y, pz + Math.cos(C.yaw) * 0.2, C.yaw + C.h * 6, 200 + st.rnd() * 200, 0.12); w.vb /= 0.85; w.road = false; st.sound('thud', [px, C.y, pz]); } },
      { k: 'stand', t: 2 + st.rnd() * 2, pose: 'talk', look: V, doing: `telling the ${T.keeper} what he has brought` },
      leave(st, w, x, z, `going back to ${src} for another load`),
    ]);
    if (burst) midway(st, w, st.rnd() < 0.3 ? 3 : 0); return w;
  },
  // Water: to the fountain with an empty jar, fill it at the spout, carry it home.
  water(st, x, z, ei, burst) {
    const F = st.places.find('fountain'); if (!F) return null; const w = born(st, castOf(st, 'water'), x, z); if (!w) return null;
    const jar = st.hold(w, 'jar', 'hand'), o = front(F, 1.0), up = w.sex === 'f' ? (st.rnd() < 0.6 ? 'head' : 'hip') : 'shoulder'; w.lastX = F.x; w.lastZ = F.z;
    setPlan(st, w, [
      { k: 'go', x: o[0], z: o[1], doing: 'going to the fountain with an empty jar' }, { k: 'claim', place: F, t: 60, doing: `waiting ${his(w)} turn at the fountain` }, { k: 'go', place: F },
      { k: 'do', f: () => { if (jar) jar.style = 'both'; } },
      { k: 'stand', t: 7 + st.rnd() * 4, pose: 'fill', hand: F.s.hand, doing: 'filling the jar at the spout' },
      { k: 'stand', t: 1.6, pose: 'lift', doing: 'lifting the full jar' },
      { k: 'do', f: () => { if (jar) { jar.style = up; st.recarry(w); w.vb *= 0.85; st.sound('splash', [F.x, F.y + 0.8, F.z]); } } },
      { k: 'free' }, { k: 'out' }, leave(st, w, x, z, 'carrying water home from the fountain'),
    ]);
    if (burst) midway(st, w, st.rnd() < 0.4 ? Math.floor(st.rnd() * 5) : 0); return w;
  },
  // A prayer at the shrine of the crossroads, sometimes a honey-cake left on its ledge.
  shrine(st, x, z, ei, burst) {
    const S = st.places.find('shrine'); if (!S) return null; const w = born(st, castOf(st, 'shrine'), x, z); if (!w) return null;
    const o = front(S, 0.9), cake = st.rnd() < 0.45 ? st.hold(w, 'loaf', 'palm') : null, hand = handOf(S); w.lastX = S.x; w.lastZ = S.z;
    setPlan(st, w, [
      { k: 'go', x: o[0], z: o[1], doing: 'going to the shrine at the crossroads' + (cake ? ' with a honey-cake' : '') }, { k: 'claim', place: S, t: 30 }, { k: 'go', place: S },
      { k: 'stand', t: 5 + st.rnd() * 6, pose: 'pray', doing: 'praying to the Lares of the crossroads, hand to the lips' },
      { k: 'do', f: () => { if (cake) st.lay(w, cake, hand[0], hand[1], hand[2], 0, 400); } },
      { k: 'free' }, { k: 'out' }, leave(st, w, x, z, 'going on after a prayer at the shrine'),
    ]);
    if (burst) midway(st, w, st.rnd() < 0.3 ? 3 : 0); return w;
  },
  ...CHAT,
};
