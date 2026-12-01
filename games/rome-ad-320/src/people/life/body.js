// What shows on a person in sight, each frame: where they look, the action they are in, and — after the bones
// are solved — where the things they hold sit.
import { toolOf } from './acts.js';
import { soak } from './rain.js';

const CTX = { t: 0, hand: null, target: null, other: null, ground: null }, _f = [0, 0, 0];
const ctxOf = (st, w, o) => { CTX.t = st.time; CTX.hand = o ? o.hand || null : null; CTX.target = o ? o.target || null : null; CTX.other = o && o.other ? o.other.g : null; CTX.ground = w.g.ground; return CTX; };

// Before g.write(): glances, the running action, the carrying pose.
export function live(st, w, dt) {
  const g = w.g;
  if (w.glT > 0) {                                      // looking at someone or something for a moment
    const o = w.gl, og = o.g, z = w.gz; w.glT -= dt; z[0] = og.x; z[2] = og.z; z[1] = o.eyeY !== undefined ? o.eyeY : og.pose && og.pose.headPos ? og.pose.headPos[1] : (og.y || g.y) + 1.4;
    g.lookAt = z; if (w.glT <= 0 || o.dead) { w.gl = null; w.glT = 0; g.lookAt = null; }
  } else if ((w.glC -= dt) < 0) {                       // the visitor, when close: a look, then back to one's business
    w.glC = 2.5 + st.rnd() * 7; const c = st.cam, dx = c.g.x - g.x, dz = c.g.z - g.z, d2 = dx * dx + dz * dz;
    if (d2 < 22 && Math.abs(c.eyeY - g.y - 1.5) < 2.5 && dx * Math.sin(g.yaw) + dz * Math.cos(g.yaw) > -0.3 * Math.sqrt(d2)) st.glance(w, c, 0.9 + st.rnd() * 1.6);
  }
  if (w.actOut) { w.actOut.update(dt, ctxOf(st, w, null)); if (w.actOut.done) w.actOut = null; }
  if (w.carry) w.carry.update(dt, ctxOf(st, w, null));
  const c = w.act; if (c) { c.update(dt, ctxOf(st, w, w.actO)); if (c.cue) w.cue = c.cue; if (c.done) w.act = null; }
  if (((st.frame + w.id) & 31) === 0) soak(st, w);
  const a = st.app.audio;                                 // footfalls of those close enough to hear
  if (a && a.step && w.near) for (let i = 0; i < 2; i++) { const f = g.feet[i]; if (f.land !== undefined && f.land !== (i ? w.landR : w.landL)) { if (i) w.landR = f.land; else w.landL = f.land; _f[0] = f.x; _f[1] = f.y; _f[2] = f.z; a.step(_f, 'stone', (w.th.length ? 0.8 : 0.55) * g.s); } }
}

// After g.write(), for someone sitting, squatting or kneeling: bring the hips to the height the posture asks for.
// (The gait pulls a posed pelvis part of the way back towards standing height; this offset finds and cancels
// whatever error there is, and stays at nothing if there is none.)
export function settle(w) {
  const g = w.g, P = g.posture, s = g.s, D = P.kind === 'sit' ? P.seat + 0.09 * s : P.kind === 'squat' ? g.y + 0.3 * s : P.kind === 'kneel' ? g.y + (P.one ? 0.5 : 0.47) * s : null; if (D === null) return;
  w.sitO = (w.sitO || 0) - 0.6 * (g.pose.y - D); g.pelvisY += w.sitO;
}
// After g.write(): put what is held where the hands (head, shoulder ...) now are.
export function placeThings(st, w) {
  const g = w.g, p = g.pose, T = st.things, hp = p.headPos; if (!hp) return;
  const yaw = g.yaw, s = g.s, fx = Math.sin(yaw), fz = Math.cos(yaw), lx = fz, lz = -fx, th = w.th;
  for (let i = 0; i < th.length; i++) {
    const h = th[i], t = h.t, d = t.def, r = d.r || 0.1, gr = w.carry && w.carry.grips && w.carry.grips[i];
    if (gr && gr.pos) { T.frame(t, gr.pos, gr.x, gr.y, gr.z); continue; }
    switch (h.style) {
      case 'hand': T.put(t, p.pR[0], p.pR[1] - 0.01, p.pR[2], yaw, 0, 0, d.at === 'base' ? d.top : 0); break;
      case 'handL': T.put(t, p.pL[0], p.pL[1] - 0.01, p.pL[2], yaw, 0, 0, d.at === 'base' ? d.top : 0); break;
      case 'staff': T.put(t, p.pR[0], p.pR[1], p.pR[2], yaw, 0.1, 0, 0); break;
      case 'palm': T.put(t, p.pR[0], p.pR[1] + 0.012, p.pR[2], yaw, 0, 0, 0); break;
      case 'palmL': T.put(t, p.pL[0], p.pL[1] + 0.012, p.pL[2], yaw, 0, 0, 0); break;
      case 'crook': T.put(t, hp[0] + fx * (0.1 + r * 0.6) + lx * 0.12, hp[1] - 0.42 * s, hp[2] + fz * (0.1 + r * 0.6) + lz * 0.12, yaw + 0.4, 0.2, 0.25, d.mid || 0); break;
      case 'shoulder': T.put(t, hp[0] - lx * (0.2 * s + r * 0.25), hp[1] - 0.27 * s + r * 0.9, hp[2] - lz * (0.2 * s + r * 0.25), yaw, 1.42, 0, d.mid || 0); break;
      case 'head': T.put(t, hp[0] - fx * 0.03, hp[1] + 0.115 * s, hp[2] - fz * 0.03, yaw, 0, 0, 0); break;
      case 'both': T.put(t, (p.pL[0] + p.pR[0]) / 2, (p.pL[1] + p.pR[1]) / 2 - 0.02, (p.pL[2] + p.pR[2]) / 2, yaw, 0, 0, d.at === 'mid' ? -r : 0); break;
      case 'back': T.put(t, hp[0] - fx * (0.2 + r), hp[1] - 0.3 * s, hp[2] - fz * (0.2 + r), yaw, 0.15, 1.5708, d.mid || 0); break;
      case 'hip': T.put(t, hp[0] + lx * (0.2 + r * 0.7) + fx * 0.02, hp[1] - 0.62 * s, hp[2] + lz * (0.2 + r * 0.7) + fz * 0.02, yaw, 0, -0.3, d.mid || 0); break;
      case 'over': T.put(t, hp[0], hp[1] + 0.13 * s, hp[2], yaw, 0.1, 0, 0); break;
      default: T.grip(t, p.pR, p.hmR);
    }
    if (h.light) h.light.p.set(p.pR[0], p.pR[1] - 0.2, p.pR[2]);
  }
  if (w.tool) { const c = w.act, gr = c && c.grips && c.grips[0]; if (gr && gr.pos) T.frame(w.tool, gr.pos, gr.x, gr.y, gr.z); else if (toolOf(c)) T.grip(w.tool, p.pR, p.hmR); else T.hide(w.tool); }
}
