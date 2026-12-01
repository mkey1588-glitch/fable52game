// Dealing with others (2): haggle, pay and palm (coins told into an open hand), talk (four tempers), laugh, argue, plead, watch.
import { define, family } from './play.js';
import { W, L, R, TAU, armK, bend, state, sync, tick, crossed, at, dir, mix, palm, look, hold, foot, pulse, sstep, meet, face, bearing, clamp, hash, wrap } from './core.js';
import { onChest, onHead, onHip, chestDir, headDir } from './body.js';

family('social');
const whom = (g, ctx) => (ctx.other ? face(g, ctx) : ctx.target || at(g, 0, 1.6, 3));
// which of two partners leads a shared cycle: decided by where they stand, so each works it out the same way
const leads = (g, o, st) => (st.lead === undefined ? (st.lead = !o || g.x + g.z * 1.7 > o.x + o.z * 1.7) : st.lead);
// the speaking hand: palm up before the body, beating time with the words; k = size of the beat
function beatHand(g, s, t, k, w) { const sg = s ? -1 : 1, b = Math.sin(t * 13.5) * Math.sin(t * 3.1 + 1);
  palm(s, onChest(g, sg * (0.2 + 0.05 * b * k), -0.06 + 0.07 * b * k, 0.3 + 0.04 * k), chestDir(g, -sg * 0.2, 0.25 + 0.3 * b * k, 1), chestDir(g, -sg * 0.35, 0.9, -0.1)); armK(s, w); W.grip[s] = 0.2; }

define('haggle', { layer: 'upper', loop: true, still: true, pair: 'haggle', dist: 0.95, make: (o) => state(o), update(g, st, dt, ctx) {
  // one names a price with the hand held out, the other shakes the head and waves it away, then names his own; a half turn away, and back
  const o = ctx.other, ph = sync(st, dt, ctx, 7, leads(g, o, st) ? 0 : 0.5), say = pulse(ph, 0.02, 0.08, 0.4, 0.48), no = pulse(ph, 0.56, 0.62, 0.8, 0.88), off = pulse(ph, 0.84, 0.9, 0.95, 1);
  beatHand(g, R, st.t, 0.8, say);
  palm(L, onChest(g, 0.26 + 0.1 * Math.sin(st.t * 8) * no, 0.0, 0.3), chestDir(g, -0.3, 0.9, 0.3), chestDir(g, 0.1, 0, 1)); armK(L, no); W.grip[L] = 0.1;         // the flat hand that brushes the offer aside
  W.talk = 0.85 * say + 0.4 * no; W.headYaw = 0.22 * Math.sin(st.t * 7) * no + 0.5 * off; W.chestYaw = 0.3 * off; W.chestPitch = 0.07 * say - 0.04 * no; W.headRoll = 0.08 * no;
  if (off < 0.3) look(whom(g, ctx));
} });

define('pay', { layer: 'upper', loop: true, still: true, pair: 'palm', dist: 0.85, make: (o) => state(o), update(g, st, dt, ctx) {
  // the purse in the left hand; the right takes coin after coin and sets each down in the other's palm, counting, eyes on the coins
  const o = ctx.other, ph = sync(st, dt, ctx, 5.5), M = o ? meet(g, o, 1.0, 0.05) : at(g, -0.05, 1.0, 0.44), n = 4, w = pulse(ph, 0.04, 0.12, 0.8, 0.9), q = clamp((ph - 0.14) / 0.62, 0, 0.9999) * n, f = q % 1;
  const purse = onChest(g, 0.12, -0.16, 0.2), over = [M[0], M[1] + (0.06 - 0.035 * pulse(f, 0.5, 0.62, 0.66, 0.8)) * g.s, M[2]], go = pulse(f, 0.25, 0.5, 0.78, 1);
  palm(L, purse, chestDir(g, -0.6, 0.2, 0.75), chestDir(g, -0.3, 0.95, 0)); armK(L, w); W.grip[L] = 0.6;
  palm(R, mix(onChest(g, 0.05, -0.1, 0.24), over, go), dir(g, 0.2, -0.75, 0.6), dir(g, 0.3, -0.5, -0.8)); armK(R, w); W.grip[R] = 0.7 - 0.25 * pulse(f, 0.6, 0.66, 0.7, 0.8);
  W.chestPitch = bend(g, M, 0.02) * w; W.talk = 0.35 * w; W.headPitch = 0.1 * w; look(go > 0.5 ? M : purse);
  if (ph > 0.14 && ph < 0.76 && st.f !== undefined && st.f < 0.64 && f >= 0.64) W.cue = 'chink'; st.f = f;
}, grips(g, st, G) { G.purse = G.L; G.coin = G.R; } });

define('palm', { layer: 'upper', loop: true, still: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the open right hand held out to be paid, giving a little under each coin; at the end it closes and weighs what it holds
  const o = ctx.other, ph = sync(st, dt, ctx, 5.5), M = o ? meet(g, o, 1.0, -0.05) : at(g, 0.05, 1.0, 0.44), w = pulse(ph, 0.02, 0.1, 0.92, 0.99), q = clamp((ph - 0.14) / 0.62, 0, 0.9999) * 4, f = q % 1;
  const dip = pulse(f, 0.6, 0.66, 0.7, 0.86) * (ph > 0.14 && ph < 0.76 ? 1 : 0), weigh = pulse(ph, 0.8, 0.84, 0.9, 0.94) * Math.abs(Math.sin(st.t * 9));
  palm(R, [M[0], M[1] - (0.01 + 0.008 * dip - 0.025 * weigh) * g.s, M[2]], dir(g, 0.2, 0.05, 1), dir(g, 0.2, 0.97, 0)); armK(R, w); W.grip[R] = 0.22 + 0.6 * sstep(0.78, 0.82, ph);
  W.chestPitch = bend(g, M, 0.02) * w; look(ph > 0.8 ? whom(g, ctx) : M); W.headPitch = 0.1 * pulse(ph, 0.9, 0.93, 0.95, 0.99);
}, grips(g, st, G) { G.coin = G.R; } });

define('talk', { layer: 'upper', loop: true, pair: 'talk', dist: 0.95, make: (o) => { const st = state(o); st.temper = o.temper ?? ['calm', 'lively', 'emphatic', 'sly'][Math.floor(st.k * 3.99)]; return st; }, update(g, st, dt, ctx) {
  // opts.temper: 'calm' one easy hand | 'lively' both hands and the whole body | 'emphatic' the edge of the hand chopping the points home | 'sly' close, behind the hand
  const o = ctx.other, ph = sync(st, dt, ctx, 7.5, leads(g, o, st) ? 0 : 0.5), say = o ? pulse(ph, 0.03, 0.1, 0.44, 0.52) : 0.5 + 0.5 * Math.sin(st.t * 0.5), T = st.temper, t = st.t, hear = 1 - say;
  W.talk = (T === 'sly' ? 0.45 : 0.9) * say + 0.08 * hear * pulse((t * 0.31 + st.k) % 1, 0.7, 0.75, 0.8, 0.85); W.headPitch = 0.07 * hear * Math.max(0, Math.sin(t * 2.2 + st.k * 6)) ** 3;
  if (T === 'calm') beatHand(g, R, t, 0.5, say);
  else if (T === 'lively') { beatHand(g, R, t, 1.1, say); beatHand(g, L, t + 0.7, 1.0, say); W.sway = 0.02 * Math.sin(t * 2.6) * say; W.chestPitch = 0.05 * say; W.headRoll = 0.07 * Math.sin(t * 3.3) * say; }
  else if (T === 'emphatic') { const c = Math.pow(0.5 - 0.5 * Math.cos(t * 5.4), 0.35);
    palm(R, onChest(g, -0.17, 0.12 - 0.2 * c, 0.3 + 0.07 * c), chestDir(g, 0.15, 0.7 - 0.9 * c, 0.8), chestDir(g, 1, 0, 0)); armK(R, say); W.grip[R] = 0.1; W.chestPitch = 0.09 * say; W.headPitch += 0.06 * c * say; }
  else { palm(R, onHead(g, 0.06, -0.09, 0.14), headDir(g, 0.2, 0.9, 0.3), headDir(g, 1, 0, -0.2)); armK(R, say); W.grip[R] = 0.15; W.chestPitch = 0.12 * say; W.chestRoll = 0.07 * say; W.headRoll = 0.1 * say; }
  const away = T === 'sly' && say > 0.5 ? pulse((t * 0.23) % 1, 0.4, 0.46, 0.56, 0.62) : 0;
  look(away > 0.4 ? at(g, 3, 1.5, -1) : whom(g, ctx));
} });

define('laugh', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt, ctx) {
  // the head goes back, the mouth open, the shoulders shake; then forward over a hand pressed to the belly, eyes screwed up
  st.t += dt; const u = st.t / 2.8, a = pulse(u, 0.03, 0.2, 0.7, 1), sh = Math.sin(st.t * 31) * a * (1 - 0.6 * u), fw = sstep(0.3, 0.55, u) * (1 - sstep(0.8, 1, u));
  W.jaw = a * (0.55 + 0.3 * Math.sin(st.t * 31)); W.headPitch = -0.28 * a * (1 - fw) + 0.2 * fw + 0.03 * sh; W.chestPitch = -0.08 * a * (1 - fw) + 0.16 * fw + 0.035 * sh; W.rise = 0.006 * sh;
  palm(R, onChest(g, 0.02, -0.14, 0.14), chestDir(g, 0.9, 0.2, 0), chestDir(g, 0, 0, -1)); armK(R, fw * (st.k > 0.3 ? 1 : 0)); W.grip[R] = 0.3; if (a > 0.5) g.blinkT = Math.min(g.blinkT, 0.12);
  if (st.t - dt < 0.3 && st.t >= 0.3) W.cue = 'laugh'; return u >= 1;
} });

define('argue', { layer: 'full', loop: true, pair: 'argue', dist: 0.85, make: (o) => state(o), update(g, st, dt, ctx) {
  // one leans in and jabs the points home at the other's chest; the other rocks back, shakes the head, throws both hands wide; then the other way round
  const o = ctx.other, ph = sync(st, dt, ctx, 5, leads(g, o, st) ? 0 : 0.5), at_ = pulse(ph, 0.02, 0.08, 0.42, 0.5), back = pulse(ph, 0.52, 0.6, 0.9, 0.98), jab = Math.pow(0.5 - 0.5 * Math.cos(st.t * 7.5), 0.75) * at_;
  const tgt = o ? onChest(o, 0, 0.1, 0.2) : at(g, 0, 1.3, 0.75), sh = onChest(g, -0.19, 0.2, 0.02), reach = mix(onChest(g, -0.2, 0.0, 0.26), mix(sh, tgt, Math.min(0.72, 0.5 * g.s / (Math.hypot(tgt[0] - sh[0], tgt[1] - sh[1], tgt[2] - sh[2]) || 1))), jab);
  palm(R, reach, mix(chestDir(g, 0, 0.3, 1), [tgt[0] - sh[0], tgt[1] - sh[1], tgt[2] - sh[2]], 0.8), chestDir(g, 0.6, -0.8, 0)); armK(R, at_); W.grip[R] = 0.2;
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1, up = back * (0.6 + 0.4 * Math.sin(st.t * 4)); if (s === L || back > at_) { palm(s, onChest(g, sg * 0.4, 0.02 + 0.1 * up, 0.2), chestDir(g, sg * 0.7, 0.3, 0.6), chestDir(g, -sg * 0.2, 0.9, 0.2)); armK(s, back); W.grip[s] = 0.1; } }
  W.talk = 0.6 + 0.4 * at_; W.chestPitch = 0.14 * at_ - 0.07 * back; W.fwd = 0.05 * at_ - 0.04 * back; W.headYaw = 0.2 * Math.sin(st.t * 8.5) * back; W.headPitch = -0.08 * at_;
  look(whom(g, ctx)); if (at_ > 0.5 && crossed({ was: (st.t - dt) * 7.5 / TAU % 1, ph: st.t * 7.5 / TAU % 1 }, 0.5)) W.cue = 'jab';
} });

define('plead', { layer: 'upper', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // both hands held out and up, palms open, the head on one side; they close together before the breast and are shaken; out again
  const ph = tick(st, dt, 4.6 + st.k), cl = pulse(ph, 0.5, 0.62, 0.84, 0.96), tr = Math.sin(st.t * 12) * 0.012 * cl + 0.03 * Math.sin(st.t * 2.1) * (1 - cl);
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1;
    palm(s, mix(onChest(g, sg * 0.2, 0.0 + tr, 0.42), onChest(g, sg * 0.022, 0.1 + tr, 0.22), cl), mix(chestDir(g, sg * 0.25, 0.3, 1), chestDir(g, 0, 0.9, 0.5), cl), mix(chestDir(g, -sg * 0.3, 0.95, 0), chestDir(g, -sg, 0, 0), cl)); W.grip[s] = 0.12; }
  W.chestPitch = 0.12; W.stoop = 0.4; W.headRoll = 0.12 * (st.k > 0.5 ? 1 : -1); W.headPitch = -0.12; W.talk = 0.75; look(whom(g, ctx));
} });

define('watch', { layer: 'upper', loop: true, make: (o) => state(o, { yaw: null }), update(g, st, dt, ctx) {
  // eyes, then head, then shoulders follow something that passes (ctx.target); past the shoulder the feet are asked to turn (controller.yaw)
  st.t += dt; const T = ctx.target || at(g, Math.sin(st.t * 0.5) * 5, 1.3, 4), b = bearing(g, T);
  W.chestYaw = clamp(b, -1.3, 1.3) * 0.4; W.sway = clamp(b, -1, 1) * 0.02; look(T);
  if (st.yaw === null) st.yaw = g.yaw; if (Math.abs(wrap(Math.atan2(T[0] - g.x, T[2] - g.z) - st.yaw)) > 1.2) st.yaw = Math.atan2(T[0] - g.x, T[2] - g.z) - Math.sign(b) * 0.4; W.yaw = st.yaw;
} });
