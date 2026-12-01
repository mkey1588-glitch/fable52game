// Points on the figure's own body, from its last solved pose: where a hand goes to touch the head, the chest, the hips.
import { chestFrame, chestPoint } from './arms.js';
import { tmp, at, dir } from './core.js';

// The pose is only as fresh as the last g.write(): a figure that was not drawn for a while (culled) has a stale one,
// and then the points fall back to where the part is on a figure standing upright.
const live = (g) => g.acts && g.t - g.acts.tSolved < 0.25 && g.pose.headM;
import { euler, m3 } from '../rig.js';

// Head: (l, u, f) from the centre of the head at eye height, in the head's own axes (metres at s = 1).
//   mouth (0, -0.085, 0.085)  eyes (+-0.032, -0.005, 0.07)  brow (0, 0.03, 0.09)  crown (0, 0.1, 0)  chin (0, -0.125, 0.07)  ear (+-0.08, -0.015, -0.01)
export function onHead(g, l, u, f, o = tmp()) {
  const p = g.pose, h = p.headPos, m = p.headM, s = g.s * (p.headK || 1); if (!live(g)) return at(g, l, 1.62 + u, 0.02 + f, o);
  o[0] = h[0] + (m[0] * l + m[3] * u + m[6] * f) * s; o[1] = h[1] + (m[1] * l + m[4] * u + m[7] * f) * s; o[2] = h[2] + (m[2] * l + m[5] * u + m[8] * f) * s; return o;
}
export const MOUTH = [0, -0.085, 0.085], BROW = [0, 0.03, 0.09], CROWN = [0, 0.1, 0], CHIN = [0, -0.125, 0.07];
// direction in the head's axes
export function headDir(g, l, u, f, o = tmp()) { const m = g.pose.headM; if (!live(g)) return dir(g, l, u, f, o); o[0] = m[0] * l + m[3] * u + m[6] * f; o[1] = m[1] * l + m[4] * u + m[7] * f; o[2] = m[2] * l + m[5] * u + m[8] * f; return o; }
// Chest: (l, u, f) from the chest joint (1.20 m high at rest; shoulders at u = 0.2, breastbone at f = 0.12, belly at u = -0.12).
export function onChest(g, l, u, f, o = tmp()) { const p = g.pose; if (!live(g)) return at(g, l, 1.2 + u, f, o); return chestPoint(chestFrame(p), l, u, f, o); }
// Hips: (l, u, f) from the sacrum (0.95 m high at rest; hip bones at l = +-0.16, belt at u = 0.09).
export function onHip(g, l, u, f, o = tmp()) {
  const p = g.pose, s = g.s; if (!live(g)) return at(g, l, 0.95 + u, f, o);
  euler(p.yaw + (p.twist || 0), p.lean || 0, p.roll || 0);
  o[0] = p.x + (m3[0] * l + m3[3] * u + m3[6] * f) * s; o[1] = p.y + (m3[1] * l + m3[4] * u + m3[7] * f) * s; o[2] = p.z + (m3[2] * l + m3[5] * u + m3[8] * f) * s; return o;
}
// direction in the chest's axes
export function chestDir(g, l, u, f, o = tmp()) { const p = g.pose; if (!live(g)) return dir(g, l, u, f, o); const C = chestFrame(p); o[0] = C.l[0] * l + C.u[0] * u + C.f[0] * f; o[1] = C.l[1] * l + C.u[1] * u + C.f[1] * f; o[2] = C.l[2] * l + C.u[2] * u + C.f[2] * f; return o; }
