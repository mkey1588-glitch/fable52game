// A shower: people hurry (the whole street quickens, see street.js), pull a cloak over their heads, crowd under
// whatever shelter the pavement offers and come out again when it stops. Those who sat or played outside go home.
// Wet clothes stay dark for some minutes after.
import { advance, setPlan } from './mind.js';
import { leave } from './plan_help.js';

// Called for a walker whose state does not match the weather: it has begun to rain on them, or stopped.
export function weather(st, w, dt) {
  if (st.shelter > 0.5) {
    if ((w.rainT = (w.rainT ?? st.rnd() * 5) - dt) > 0) return;                          // not everyone notices the first drops at once
    w.rainy = 3; w.rainT = undefined;
    const s = w.step, free = s && s.k === 'go' && !w.place && !w.lead && !w.beast && !w.done;
    if (free && st.rnd() < 0.6) {                                                      // make for shelter, if there is some near
      const p = st.places.find('shelter', { r: 24, from: [w.g.x, w.g.z] });
      if (p) {
        w.plan.splice(w.pi, 0, { k: 'claim', place: p, t: 1, doing: 'making for shelter from the rain' }, { k: 'go', place: p, pace: 1.25 },
          { k: 'stand', t: 900, yaw: p.yaw + Math.PI, until: () => st.shelter < 0.3, pose: st.rnd() < 0.5 ? 'arms' : 'shiver', doing: 'waiting under cover for the rain to stop' }, { k: 'free' }, { k: 'out' });
        w.pi--; w.rainy = 2; advance(st, w); return;
      }
    }
    if (!w.th.length && st.rnd() < 0.6) { w.cloak = st.hold(w, 'cloak', 'over'); if (w.cloak) w.rainy = 1; }
  } else if (st.shelter < 0.3) {
    if (w.cloak) { const i = w.th.indexOf(w.cloak); if (i >= 0) w.th.splice(i, 1); st.drop(w.cloak); w.cloak = null; st.recarry(w); }
    w.rainy = 0;
  }
}
// Someone posted outside (a sitter, an idler, a child at play) gives it up and makes off.
export function sendOff(st, w, doing) {
  const p = w.place; w.posted = false; w.place = null; if (p) { if (p.post === w) p.post = null; if (p.who === w) p.who = null; }
  if (w.g.posture) st.rise(w); w.vb = Math.max(w.vb, 1.3) * 1.15; w.lastX = w.g.x; w.lastZ = w.g.z;
  setPlan(st, w, [leave(st, w, st.eye[0], st.eye[1], doing)]);
}
// Wetness of a figure in sight (called now and then): rain soaks, cover keeps dry, time dries.
export function soak(st, w) {
  const dt = st.time - w.wetT; w.wetT = st.time; const out = !w.inside && w.rainy !== 2;
  let wet = w.wet + (st.rain > 0.2 && out ? st.rain * dt / (w.rainy === 1 ? 50 : 22) : -dt / 220); wet = wet < 0 ? 0 : wet > 1 ? 1 : wet; w.wet = wet;
  if (Math.abs(wet - (w.wetShown || 0)) > 0.04) { st.figs.setWet(w.fig, wet); w.wetShown = wet; }
}
