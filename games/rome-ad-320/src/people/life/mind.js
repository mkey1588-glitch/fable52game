// What a person is doing now: a plan is a list of steps, taken one after the other.
//   { k: 'go', x, z | place, pace, hand, yaw }      walk there by the streets (a place: stand on its spot, facing as it says)
//   { k: 'stand', t, yaw, pose, target, hand, look } stand for t seconds in a pose (see acts.js); look: a walker to face and watch
//   { k: 'sit', t, seat, back, pose }               sit on a seat at that height above the ground
//   { k: 'claim', place, t }                        wait in line for a place until it is free (give up after t seconds: jump past 'out')
//   { k: 'free' }  { k: 'out' }                     leave the place held;  the label a failed claim jumps to
//   { k: 'do', f }                                  f(st, w): something happens at once (a thing changes hands)
//   go and stand steps may carry each(st, w, dt), called every frame, and stand steps until(st, w) -> true to end early
//   { k: 'wander' }                                 walk on at random for ever
// Any step may carry `doing`: the words for w.who.doing while it lasts. When the plan runs out the person is done
// and walks on until out of sight.
import { setPath } from './move.js';
import { wayTo, wayOn } from './way.js';
import { nearestEdge } from './nav.js';

const _h = [0, 0, 0];
export function setPlan(st, w, plan) { w.plan = plan; w.pi = -1; w.step = null; advance(st, w); }
export function advance(st, w) {
  for (;;) {
    const s = w.plan ? w.plan[++w.pi] : null; w.step = s || null; w.stT = 0;
    if (!s) { w.plan = null; w.done = true; st.setAct(w, null); wander(st, w); return; }
    if (s.doing) w.who.doing = s.doing;
    if (s.k === 'do') { s.f(st, w); continue; }
    if (s.k === 'out') continue;
    if (s.k === 'free') { st.places.leave(w); continue; }
    begin(st, w, s); return;
  }
}
function wander(st, w) {
  if (w.toNode === undefined || w.toNode < 0) { const ei = nearestEdge(st.nav, w.g.x, w.g.z, 8, _h); if (ei < 0) { w.walking = false; return; } const E = st.nav.edges[ei]; w.ei = ei; w.e = E; w.toNode = Math.sin(w.g.yaw) * E.dx + Math.cos(w.g.yaw) * E.dz >= 0 ? E.b : E.a; }
  w.gy = null; w.face = null; wayOn(st, w); setPath(st, w);
}
function begin(st, w, s) {
  const g = w.g;
  if (s.k === 'go') {
    const p = s.place, x = p ? p.x : s.x, z = p ? p.z : s.z; if (g.posture) st.rise(w);
    w.gy = null; w.face = null; w.v0 = w.vb * (s.pace || 1); wayTo(st, w, x, z, s); setPath(st, w); st.setAct(w, s.pose || null, s); w.toNode = -1;
    let len = 0, px = g.x, pz = g.z; for (let i = 0, P = w.path; i < P.length; i += 3) { len += Math.hypot(P[i] - px, P[i + 1] - pz); px = P[i]; pz = P[i + 1]; }
    w.due = len / Math.max(0.3, w.v0) * 2.5 + 25;          // if the way is barred for good, give up and go on with the day
  } else if (s.k === 'stand') { w.walking = false; w.face = s.yaw ?? (w.place ? w.place.yaw : null); st.setAct(w, s.pose || null, s); }
  else if (s.k === 'sit') { w.walking = false; w.face = s.yaw ?? (w.place ? w.place.yaw : g.yaw); st.sit(w, s.seat, s.back || 0); st.setAct(w, s.pose || 'rest', s); }
  else if (s.k === 'claim') { w.walking = false; st.places.join(w, s.place); }
  else if (s.k === 'wander') wander(st, w);
}
// Called every frame for everyone with a plan (seen or not).
export function tick(st, w, dt) {
  const s = w.step; if (!s) { if (w.arrived && w.done) wander(st, w); return; }
  w.stT += dt; if (s.each && (w.vis || !w.posted)) s.each(st, w, dt);
  if (s.k === 'go') {
    if (!w.arrived && w.stT < w.due) return; const p = s.place;
    if (p) { w.gy = p.y; w.face = s.yaw ?? p.yaw; } else if (s.yaw !== undefined) w.face = s.yaw;
    advance(st, w);
  } else if (s.k === 'stand' || s.k === 'sit') {
    if (s.look) { const o = s.look.g || null; if (o) w.face = Math.atan2(o.x - w.g.x, o.z - w.g.z); }
    if (s.until ? s.until(st, w) || w.stT > (s.t || 60) : w.stT > s.t) { if (s.k === 'sit') st.rise(w); advance(st, w); }
  } else if (s.k === 'claim') {
    const p = s.place;
    if (p.who === w) { advance(st, w); return; }
    if (w.stT > (s.t || 45) || !st.places.alive(p)) { st.places.leave(w); let i = w.pi; while (i < w.plan.length && w.plan[i].k !== 'out') i++; w.pi = i; advance(st, w); return; }
    st.places.wait(w, p);
  } else if (s.k === 'wander') { if (w.arrived) wander(st, w); if (w.speed !== undefined) w.v0 = w.speed; }
}
// Start a plan part-way through (a street found already busy): the first n steps happen at once.
export function skip(st, w, n) {
  for (let i = 0; i < n && w.step; i++) {
    const s = w.step, g = w.g;
    if (s.k === 'go') { const P = w.path, m = P.length - 3; if (m < 0) break; st.jump(w, P[m], P[m + 1], s.place ? s.place.yaw : g.yaw); w.pk = m; w.walking = false; w.arrived = true; tick(st, w, 0); }
    else if (s.k === 'claim') { if (s.place.who && s.place.who !== w) break; s.place.who = w; w.place = s.place; advance(st, w); }
    else if (s.k === 'stand' || s.k === 'sit') { if (s.k === 'sit') st.rise(w); advance(st, w); }
    else break;
  }
}
