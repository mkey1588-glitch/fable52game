// Children at a 'play' spot: two to four of them squat over a game of nuts by the doorway; every so often one
// jumps up, runs across the street and back to the game.
import { makePerson } from './folk.js';
import { setPlan } from './mind.js';
import { nearestEdge, edgeXZ } from './nav.js';

const _h = [0, 0, 0], _p = [0, 0];
export class Kids {
  constructor(st) { this.st = st; }
  start(p) {
    const st = this.st, n = 2 + Math.floor(st.rnd() * 2.7), G = { p, m: [] }, e = nearestEdge(st.nav, p.x, p.z, 10, _h), E = e >= 0 ? st.nav.edges[e] : null, t0 = _h[0], lat0 = _h[1];
    const cx = p.x + Math.sin(p.yaw) * 0.5, cz = p.z + Math.cos(p.yaw) * 0.5;                        // the heap of nuts, a step out from the spot
    for (let i = 0; i < n; i++) {
      const a = p.yaw + Math.PI + (i - (n - 1) / 2) * 1.5, hx = cx + Math.sin(a) * 0.5, hz = cz + Math.cos(a) * 0.5, face = a + Math.PI;
      const w = st.make(makePerson(st.rng, { kind: st.rnd() < 0.6 ? 'boy' : 'girl', rank: 1, role: i ? 'child of the neighbourhood' : 'child of the house' }), hx, hz, face); if (!w) break;
      w.posted = true; w.role = 'play'; w.kid = G; w.vb = 2.2 + st.rnd() * 0.7; w.gy = null; G.m.push(w); st.jump(w, hx, hz, face);
      const run = { k: 'go', x: hx, z: hz, doing: 'running across the street' };
      setPlan(st, w, [
        { k: 'stand', t: 6 + st.rnd() * 30, yaw: face, pose: 'nuts', doing: 'playing at nuts by the doorway' },
        { k: 'do', f: () => { if (!E) { run.x = hx; run.z = hz; return; } edgeXZ(st.nav, E, Math.max(0.5, Math.min(E.len - 0.5, t0 + (st.rnd() - 0.5) * 9)), -Math.sign(lat0 || 1) * (E.w - 0.7 - st.rnd() * 0.8), _p); run.x = _p[0]; run.z = _p[1]; if (w.vis && st.rnd() < 0.5) st.sound('shout', [hx, p.y + 1, hz]); } },
        run,
        { k: 'stand', t: 0.4 + st.rnd() * 1.6, pose: st.rnd() < 0.5 ? 'cheer' : null, doing: 'catching breath on the far side of the street' },
        { k: 'go', x: hx, z: hz, yaw: face, doing: 'running back to the game' },
        { k: 'do', f: () => { w.pi = -1; } },
      ]);
      w.stT = st.rnd() * 20;
    }
    if (G.m.length) { p.post = G.m[0]; p.who = G.m[0]; G.m[0].place = p; st.posts.count++; }
  }
}
