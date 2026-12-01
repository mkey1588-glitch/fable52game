// Helpers shared by the makers of purposes (plans.js, plans2.js).
import { CAST, pick, makePerson } from './folk.js';
import { skip } from './mind.js';
import { setPath } from './move.js';
import { exitPoint } from './zone.js';

const _x = [0, 0];
export const his = (w) => (w.sex === 'f' ? 'her' : 'his');
// A new person standing at (x, z), turned at random.
export function born(st, cast, x, z) { const w = st.make(makePerson(st.rng, cast), x, z, st.rnd() * 6.283); if (w) { w.q = st.rnd(); w.hand = st.rnd() < 0.5 ? 1 : -1; } return w; }
export const castOf = (st, k) => pick(st.rng, CAST[k], (c) => c[0]);
// The step that takes someone out of the scene: a street point onward from where they stand, out of the visitor's sight.
export function leave(st, w, fromX, fromZ, doing) { exitPoint(st, w.lastX ?? w.g.x, w.lastZ ?? w.g.z, fromX, fromZ, _x); return { k: 'go', x: _x[0], z: _x[1], doing }; }
// In a street found already busy, people are met part-way through what they are doing.
export function midway(st, w, steps) {
  if (steps > 0) skip(st, w, steps);
  if (w.walking && w.path.length > 3) {                    // somewhere along the walk
    const P = w.path, m = Math.floor(st.rnd() * (P.length / 3 - 1)), f = st.rnd(), ax = m ? P[m * 3 - 3] : w.g.x, az = m ? P[m * 3 - 2] : w.g.z;
    st.jump(w, ax + (P[m * 3] - ax) * f, az + (P[m * 3 + 1] - az) * f, Math.atan2(P[m * 3] - ax, P[m * 3 + 1] - az)); P.splice(0, m * 3); setPath(st, w);
  }
  if (w.mate) st.jump(w.mate, w.g.x - Math.sin(w.g.yaw) * 0.9, w.g.z - Math.cos(w.g.yaw) * 0.9, w.g.yaw);
}
// A companion: walks beside or behind and has no plan of its own.
export function mate(st, w, c, doing) {
  const m = born(st, c, w.g.x - Math.sin(w.g.yaw) * 0.8, w.g.z - Math.cos(w.g.yaw) * 0.8); if (!m) return null;
  m.lead = w; w.mate = m; m.side = c.side ?? 0.7; m.back = c.back ?? 0.05; m.gap = 0.95; m.who.doing = doing || c.doing || ''; if (c.carry) st.hold(m, c.carry[0], c.carry[1]);
  w.vb = Math.min(w.vb, m.vb * 1.05, 1.25); return m;
}
