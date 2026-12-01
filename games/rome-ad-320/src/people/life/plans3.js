// Company: a walk with a friend, two or three who stop to talk while the street goes round them, a seat on a
// bench, a coin for the beggar.
import { setPlan } from './mind.js';
import { streetPoint } from './zone.js';
import { edgeXZ, laneOff } from './nav.js';
import { born, castOf, leave, midway, mate } from './plan_help.js';

const _v = [0, 0], _m = [0, 0];
// Two walking and talking: the one who speaks turns to the other, who listens; then the other way round.
function banter(st, w, dt) {
  const m = w.mate; if (!m || m.dead || (w.talkT -= dt) > 0) return; w.talkT = 2.5 + st.rnd() * 4; w.says = !w.says;
  const a = w.says ? w : m, b = w.says ? m : w; if (!a.th.length) st.setAct(a, 'talk'); st.setAct(b, null); st.glance(a, b, 1.6); if (st.rnd() < 0.6) st.glance(b, a, 1.2);
}
// A knot of talkers: whoever has arrived stands in the ring; the word passes from one to another.
function ring(st, G, dt) {
  G.t -= dt; if (G.t < 0 || st.shelter > 0.5) G.over = true; if ((G.tt -= dt) > 0) return;      // talked out, or it has come on to rain G.tt = 2.2 + st.rnd() * 3.5;
  const here = G.m.filter((w) => !w.dead && w.step && w.step.k === 'stand'); if (here.length < 2) { for (const w of here) st.setAct(w, 'arms'); return; }
  const sp = here[Math.floor(st.rnd() * here.length)];
  for (const w of here) { st.setAct(w, w === sp ? 'talk' : st.rnd() < 0.3 ? 'hips' : 'listen'); if (w !== sp) st.glance(w, sp, 2.5); else st.glance(w, here[(here.indexOf(w) + 1) % here.length], 2); }
  if (st.rnd() < 0.12) st.sound('laughter', [G.x, G.y + 1.5, G.z]);
}

export const CHAT = {
  stroll(st, x, z, ei, burst) {
    if (streetPoint(st, _v, true) < 0) return null; const c = castOf(st, 'stroll'), w = born(st, c, x, z); if (!w) return null;
    const d = 'out walking with a friend, talking'; mate(st, w, { kind: c[1], rank: c[2], role: c[3], side: w.hand * -0.7, back: 0.05 }, d);
    w.vb = Math.min(w.vb, 0.95) * (0.8 + st.rnd() * 0.2); w.talkT = 1; w.lastX = _v[0]; w.lastZ = _v[1];
    setPlan(st, w, [{ k: 'go', x: _v[0], z: _v[1], doing: d, each: banter }, { ...leave(st, w, x, z, d), each: banter }]);
    if (burst) midway(st, w, 0); return w;
  },
  // Two or three stop to talk at the side of the street. They come separately and leave separately.
  chat(st, x, z, ei, burst) {
    const e = streetPoint(st, _v, true); if (e < 0) return null; const E = st.nav.edges[e], nav = st.nav, A = nav.nodes[E.a];
    const t = (_v[0] - A.x) * E.dx + (_v[1] - A.z) * E.dz, side = st.rnd() < 0.5 ? 1 : -1; edgeXZ(nav, E, Math.max(1, Math.min(E.len - 1, t)), side * laneOff(E, 0.25, false), _m);
    if (st.blocked(_m[0], _m[1], 1.1)) return null;
    const n = st.rnd() < 0.65 ? 2 : 3, G = { m: [], x: _m[0], z: _m[1], y: st.world.groundY(_m[0], _m[1], 1e9), t: 45 + st.rnd() * 110, tt: 0, over: false }, a0 = st.rnd() * 6.283;
    for (let i = 0; i < n; i++) {
      let px = x, pz = z; if (i) { let ok = false; for (let k = 0; k < 6 && !ok; k++) { if (streetPoint(st, _v, false) < 0) break; ok = burst || st.unseen(_v[0], _v[1]); } if (!ok) break; px = _v[0]; pz = _v[1]; }
      const w = born(st, castOf(st, 'chat'), px, pz); if (!w) break; G.m.push(w);
      const a = a0 + i * 6.283 / n, sx = G.x + Math.sin(a) * 0.52, sz = G.z + Math.cos(a) * 0.52; w.lastX = G.x; w.lastZ = G.z;
      setPlan(st, w, [
        { k: 'go', x: sx, z: sz, yaw: a + Math.PI, doing: 'going to meet ' + (n > 2 ? 'friends' : 'a friend') + ' in the street' },
        { k: 'stand', t: 400, yaw: a + Math.PI, until: () => G.over, each: i ? null : (s, ww, dt) => ring(s, G, dt), doing: 'talking with ' + (n > 2 ? 'neighbours' : 'a neighbour') + ' at the side of the street' },
        leave(st, w, px, pz, 'going on after a talk in the street'),
      ]);
      if (burst) midway(st, w, 1);
    }
    return G.m[0] || null;
  },
  // An old man comes to the bench, sits a while watching the street, and goes.
  sit(st, x, z, ei, burst) {
    const B = st.places.find(st.rnd() < 0.7 ? 'bench' : 'sit') || st.places.find('bench'); if (!B) return null; const w = born(st, castOf(st, 'sit'), x, z); if (!w) return null;
    const stick = w.look.kind === 'elder' && st.rnd() < 0.6 ? st.hold(w, 'staff', 'staff') : null, seat = B.y + (B.s.seat ?? (B.t === 'bench' ? 0.45 : 0.24)); w.lastX = B.x; w.lastZ = B.z;
    setPlan(st, w, [
      { k: 'go', x: B.x + Math.sin(B.yaw) * 0.7, z: B.z + Math.cos(B.yaw) * 0.7, doing: 'going to sit down for a while' }, { k: 'claim', place: B, t: 20 }, { k: 'go', place: B },
      { k: 'sit', t: 70 + st.rnd() * 160, seat, back: 0.2, pose: stick ? 'staff' : 'rest', doing: 'sitting ' + (B.t === 'bench' ? 'on the bench' : 'on the step') + ', watching the street go by' },
      { k: 'free' }, { k: 'out' }, leave(st, w, x, z, 'going home'),
    ]);
    if (burst) midway(st, w, st.rnd() < 0.6 ? 3 : 0); return w;
  },
  // Someone stops and puts a coin in the beggar's hand.
  give(st, x, z, ei, burst) {
    const B = st.places.by.beg.find((p) => p.post && !p.post.dead && !p.post.giver && Math.hypot(p.x - st.eye[0], p.z - st.eye[1]) < 50); if (!B) return null;
    const w = born(st, castOf(st, 'give'), x, z); if (!w) return null; const V = B.post, hand = [B.x + Math.sin(B.yaw) * 0.35, B.y + 0.45, B.z + Math.cos(B.yaw) * 0.35]; let coin = null; V.giver = w; w.lastX = B.x; w.lastZ = B.z;
    setPlan(st, w, [
      { k: 'go', x: B.x + Math.sin(B.yaw) * 0.95, z: B.z + Math.cos(B.yaw) * 0.95, yaw: B.yaw + Math.PI, doing: 'on the way home, feeling for a coin' },
      { k: 'do', f: () => { coin = st.hold(w, 'coin', 'palm'); } },
      { k: 'stand', t: 1.8, pose: 'give', target: hand, look: V, doing: 'giving a coin to the beggar' },
      { k: 'do', f: () => { if (coin) st.lay(w, coin, hand[0], B.y + 0.07, hand[2], 0, 90); st.sound('chink', hand); V.giver = null; V.thanks = 2.5; } },
      leave(st, w, x, z, 'going home'),
    ]);
    w.onRemove = () => { if (V.giver === w) V.giver = null; };
    return w;
  },
};
