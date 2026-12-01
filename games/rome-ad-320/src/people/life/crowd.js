// Keeping the streets around the visitor peopled: who comes, and when they go. People appear and leave where
// the visitor cannot see them (behind buildings, behind his back) and their ways lead past him.
import { R, survey, streetPoint } from './zone.js';
import { spawnWith } from './plans.js';

const _p = [0, 0];
const bump = (h, a, b) => (h > a && h < b ? Math.sin(Math.PI * (h - a) / (b - a)) : 0);

// What a newcomer is about: weights by hour, district and weather.
function purpose(st, h) {
  if (st.only) return st.only;                             // the lab can ask for one purpose only
  const m = bump(h, 6, 12.5), mid = bump(h, 11.5, 15), aft = bump(h, 14, 19), eve = bump(h, 17, 21), dawn = bump(h, 4.4, 7.2), nt = h > 20.5 || h < 4.4 ? 1 : 0;
  const wet = st.shelter, port = st.district === 'horrea' ? 2.6 : st.district === 'trans' ? 1.5 : st.district === 'domus' ? 0.5 : 1, W = st.mixW;
  W.pass = 26 + 10 * dawn + 12 * nt; W.buy = (30 * m + 14 * aft + 6 * eve) * (1 - 0.5 * wet); W.eat = 3 * m + 14 * mid + 6 * aft + 12 * eve + 9 * nt;
  W.haul = (16 * dawn + 12 * m + 5 * mid + 9 * aft) * port; W.water = (8 * dawn + 8 * m + 3 * mid + 7 * aft + 5 * eve) * (1 - 0.6 * wet); W.shrine = 2 * m + 1.5 * eve;
  W.stroll = (3 * m + 2 * mid + 5 * aft + 15 * eve) * (1 - wet); W.chat = (4 * m + 3 * mid + 4 * aft + 7 * eve + nt) * (1 - 0.8 * wet); W.sit = (3 * m + 6 * mid + 6 * aft + 5 * eve) * (1 - wet); W.give = 1.5 * m + 1.5 * aft;
  W.mule = (3 * dawn + 4 * m + 3 * aft) * port; W.pole = (1.5 * m + aft) * port;
  W.litter = (m + 1.6 * aft) * (st.district === 'domus' || st.district === 'campus' ? 2 : 1); W.cart = h >= 16.6 || h < 5.4 ? 2.5 + 3 * nt : 0;        // wheels only from the tenth hour to dawn
  let t = 0; for (const k in W) t += W[k]; let v = st.rnd() * t; for (const k in W) { v -= W[k]; if (v <= 0) return k; } return 'pass';
}

export function populate(st, dt) {
  const app = st.app, cam = app.camera.position, alt = app.controls.altitude(), W = st.walkers;
  if (alt > 320) { for (const w of W) if (!w.keep && !w.script) st.remove(w); st.mobile = 0; return; }
  const fwd = app.controls.forward(st.v3), reach = Math.max(0, Math.min(120, alt * 1.2)); st.focus.set(cam.x + fwd.x * reach, 0, cam.z + fwd.z * reach);
  st.sight.centre(st.focus.x, st.focus.z);
  if (Math.hypot(st.focus.x - st.cand.x, st.focus.z - st.cand.z) > 14 || (st.spawnT += dt) > 4) { survey(st); st.spawnT = 0; }
  let mobile = 0;                                          // retire: far behind, or finished and out of sight
  for (const w of W) {
    if (w.keep || w.script || w.posted || w.dead) continue; mobile++;
    const dx = w.g.x - st.focus.x, dz = w.g.z - st.focus.z, d2 = dx * dx + dz * dz;
    if (d2 > (R + 60) * (R + 60) || (!w.vis && (d2 > (R + 15) * (R + 15) || (w.done && !w.lead)))) { st.remove(w); mobile--; }
  }
  st.mobile = mobile; if ((st.spawnClock -= dt) > 0) return; st.spawnClock = 0.1; st.fresh = false;
  const h = app.clock.hour, all = st.max * st.activity(h) * (1 - 0.3 * st.shelter), posts = st.places.all.length ? st.posts.count : all * 0.36;      // before the spots have loaded, leave room for those who will stand at them
  const want = Math.round(Math.min(Math.max(all - posts, all * 0.5), st.cand.tot * 0.45));         // and no more than the streets in range have room for
  // just arrived and the spots of the street are still loading: bring only some of the people yet, so that the rest can have places to go to
  if (st.early > 0 && st.places.all.length) st.grace = 3;   // the spots have just come in: the rest arrive in the middle of what they do there
  st.early = st.places.all.length ? 0 : st.early + 0.1; const cap = st.early > 0 && st.early < 4 ? want * 0.4 : want;
  if (mobile >= cap || !st.cand.e.length) return;
  const burst = st.fresh = (mobile < want * 0.55 && want - mobile > 25) || ((st.grace -= 0.1) > 0 && mobile < want * 0.92), n = burst ? 36 : Math.min(8, want - mobile);     // an empty street (just arrived): people everywhere at once
  for (let i = 0; i < n; i++) {
    const ei = streetPoint(st, _p, false); if (ei < 0) return; const x = _p[0], z = _p[1];
    if (Math.hypot(x - cam.x, z - cam.z) < 7) continue;
    if (!burst && !st.unseen(x, z)) continue;
    if (!spawnWith(st, purpose(st, h), x, z, ei, burst)) spawnWith(st, 'pass', x, z, ei, burst);
  }
}
