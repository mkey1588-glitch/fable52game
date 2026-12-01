// Work (4): serve and buy (over a counter, on a shared clock), dig, stack (lift and stack).
import { define, family, frame, shaftFrame } from './play.js';
import { W, L, R, armK, bend, state, sync, tick, crossed, eyes, work, at, off, dir, mix, toward, palm, tool, look, stance, foot, pulse, sstep, meet, face } from './core.js';
import { onHip, onChest, chestDir } from './body.js';

family('work');
const PERIOD = 8;
define('serve', { layer: 'full', loop: true, pair: 'buy', dist: 1.15, bench: 0.9, benchAt: 0.45, make: (o) => state(o), update(g, st, dt, ctx) {
  // the goods are taken up from the counter, held out to the customer, let go when taken; then the open left hand goes out for the coins and drops them in the box
  const ph = sync(st, dt, ctx, PERIOD), o = ctx.other, H = work(g, ctx, 0, 0.92, 0.3), M = o ? meet(g, o, 1.08, 0.08) : at(g, -0.08, 1.08, 0.55), M2 = o ? meet(g, o, 1.04, -0.1) : at(g, 0.1, 1.04, 0.52);
  const pick = pulse(ph, 0.02, 0.1, 0.12, 0.2), give = pulse(ph, 0.14, 0.3, 0.41, 0.5), rest = off(g, H, -0.2, 0.012, 0.02), goods = off(g, H, -0.3, 0.07, 0.1);
  palm(R, mix(mix(rest, goods, pick), M, give), dir(g, 0.3, -0.3 * pick, 1), dir(g, Math.sin(give * 2.8), -Math.cos(give * 2.8), 0)); W.grip[R] = 0.15 + 0.5 * pulse(ph, 0.08, 0.12, 0.38, 0.42); st.has = ph > 0.1 && ph < 0.4;
  const hand = pulse(ph, 0.44, 0.56, 0.74, 0.8), box = pulse(ph, 0.78, 0.86, 0.9, 0.97), restL = off(g, H, 0.2, 0.012, 0.02);
  palm(L, mix(mix(restL, M2, hand), off(g, H, 0.3, -0.16, -0.12), box), dir(g, -0.3, -0.5 * box, 1), dir(g, -Math.sin(hand * 2.9), -Math.cos(hand * 2.9), 0)); W.grip[L] = 0.15 + 0.7 * pulse(ph, 0.72, 0.76, 0.86, 0.9);
  W.chestPitch = 0.05 + 0.1 * give + 0.08 * hand + 0.14 * box; W.chestYaw = -0.2 * pick + 0.15 * box; W.talk = 0.6 * pulse(ph, 0.26, 0.32, 0.46, 0.56); W.headPitch = 0.12 * pulse(ph, 0.9, 0.93, 0.95, 1);
  if (pick > 0.3) look(goods); else if (hand > 0.6 && ph > 0.56) look(M2); else if (box > 0.4) look(off(g, H, 0.3, -0.16, -0.12)); else look(face(g, ctx));
  if (crossed(st, 0.88)) W.cue = 'chink'; else if (crossed(st, 0.4)) W.cue = 'give';
}, grips(g, st, G) { G.goods = G.R; } });

define('buy', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // points out what is wanted, takes it in the left hand and tucks it to the chest; the right hand finds the purse and tells three coins into the open palm
  const ph = sync(st, dt, ctx, PERIOD), o = ctx.other, M = o ? meet(g, o, 1.08, -0.08) : at(g, 0.08, 1.08, 0.55), M2 = o ? meet(g, o, 1.04, 0.1) : at(g, -0.1, 1.04, 0.52);
  const pt = pulse(ph, 0.01, 0.06, 0.1, 0.16), take = pulse(ph, 0.28, 0.38, 0.42, 0.54), keep = sstep(0.42, 0.56, ph) * (1 - sstep(0.96, 1, ph));
  palm(L, mix(M, onChest(g, 0.1, -0.1, 0.17), keep), mix(dir(g, -0.3, 0, 1), chestDir(g, -0.8, 0.3, 0.3), keep), mix(dir(g, 0, 1, 0), chestDir(g, 0, 0.3, -1), keep)); armK(L, Math.max(take, keep)); W.grip[L] = 0.15 + 0.5 * sstep(0.39, 0.42, ph) * (1 - sstep(0.96, 1, ph)); st.has = ph > 0.4 && ph < 0.97;
  const purse = pulse(ph, 0.3, 0.42, 0.5, 0.58), pay = pulse(ph, 0.52, 0.58, 0.73, 0.82), tell = pulse(ph, 0.6, 0.615, 0.62, 0.635) + pulse(ph, 0.65, 0.665, 0.67, 0.685) + pulse(ph, 0.7, 0.715, 0.72, 0.735);
  const coin = off(g, M2, 0, 0.075 - 0.03 * tell, -0.02), point = at(g, -0.22, 1.05, 0.47);
  palm(R, mix(mix(point, onHip(g, -0.13, 0.06, 0.13), sstep(0.2, 0.42, ph)), coin, pay), dir(g, 0.3 * (1 - purse), -0.6 * purse - 0.5 * pay, 1 - 0.8 * purse), dir(g, 0.4, -0.8, -0.3 * purse)); armK(R, Math.max(pt, purse, pay)); W.grip[R] = 0.75 - 0.25 * tell - 0.3 * pt;
  W.chestPitch = 0.04 + 0.08 * Math.max(take, pay); W.talk = 0.6 * pulse(ph, 0.02, 0.06, 0.16, 0.24); W.headPitch = 0.1 * pulse(ph, 0.86, 0.9, 0.92, 0.97);
  if (pt > 0.3) look(point); else if (take > 0.5 && ph < 0.45) look(M); else if (purse > 0.5 && ph < 0.52) look(onHip(g, -0.13, 0.06, 0.13)); else if (pay > 0.5) look(M2); else look(face(g, ctx));
  if (crossed(st, 0.615) || crossed(st, 0.665) || crossed(st, 0.715)) W.cue = 'chink'; else if (crossed(st, 0.4)) W.cue = 'take';
}, grips(g, st, G) { G.goods = G.L; G.coin = G.R; } });

define('dig', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt) {
  // the spade is set, driven in under the right foot with the weight over it, levered back, lifted and the earth thrown off to the left
  const ph = tick(st, dt, 3.4 + 0.6 * st.k), a1 = sstep(0.14, 0.4, ph), a2 = sstep(0.4, 0.54, ph), a3 = sstep(0.56, 0.72, ph), bk = sstep(0.78, 1, ph), flick = pulse(ph, 0.68, 0.72, 0.74, 0.8);
  const B = mix(mix(mix(mix(at(g, -0.05, 0.02, 0.52), at(g, -0.05, -0.15, 0.5), a1), at(g, -0.05, 0.03, 0.5), a2), at(g, 0.38 + 0.1 * flick, 0.5, 0.55), a3), at(g, -0.05, 0.02, 0.52), bk);
  const T = mix(mix(mix(mix(at(g, -0.12, 1.25, 0.2), at(g, -0.12, 1.1, 0.22), a1), at(g, -0.15, 0.84, -0.02), a2), at(g, 0.02, 0.98, 0.12), a3), at(g, -0.12, 1.25, 0.2), bk);
  const ax = toward(B, T), low = mix(T, B, 0.32 + 0.14 * a3 * (1 - bk));
  tool(L, mix(T, B, 0.03), ax, dir(g, -1, 0, 0.3)); tool(R, low, ax, dir(g, 1, 0, 0.3)); W.grip[L] = W.grip[R] = 0.95;
  const up = pulse(ph, 0.1, 0.2, 0.36, 0.46); foot(R, 0.15 * pulse(ph, 0.1, 0.17, 0.2, 0.38) + 0.035 * up, 0.42 * up, 0.03 * up, 0.15 * up);
  W.chestPitch = bend(g, low, 0.12, 1, 1.25, 0.58, R); W.chestYaw = 0.5 * a3 * (1 - bk); W.twist = 0.2 * a3 * (1 - bk); W.fwd = 0.1 * up; W.sway = -0.03 * up + 0.04 * a3 * (1 - bk); stance(0.08, 0.06, 0.03 + 0.04 * a1 * (1 - a2));
  look(a3 * (1 - bk) > 0.4 ? at(g, 1.2, 0.2, 0.6) : B); if (crossed(st, 0.3)) W.cue = 'dig'; else if (crossed(st, 0.72)) W.cue = 'throw';
}, grips(g, st, G) { shaftFrame(g, G.spade || (G.spade = frame()), L, R); } });

define('stack', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // down to the load with bent knees, hands under it; the legs lift, the load comes in to the body, the trunk turns and sets it on the pile
  const ph = tick(st, dt, 6 + st.k), S = ctx.hand ? work(g, ctx) : at(g, 0.14, 0.3, 0.42), P = ctx.target && Math.hypot(ctx.target[0] - g.x, ctx.target[2] - g.z) < 0.8 ? ctx.target : at(g, -0.42, 1.02, 0.4);
  const reach = sstep(0.0, 0.19, ph), lift = sstep(0.2, 0.44, ph), put = sstep(0.46, 0.66, ph), away = sstep(0.7, 0.86, ph), idle = at(g, 0, 0.98, 0.26), carry = at(g, 0.02, 1.02, 0.27);
  const H = mix(mix(mix(mix(idle, S, reach), carry, lift), P, put), idle, away), cy = 0.28 * reach * (1 - lift) - 0.78 * put * (1 - away), c = Math.cos(cy), s = Math.sin(cy), has = st.has = ph > 0.19 && ph < 0.68;
  for (let k = 0; k < 2; k++) { const sg = k ? -1 : 1, w = 0.22 - 0.06 * sstep(0.1, 0.19, ph) * (1 - away);
    palm(k, off(g, H, sg * w * c, -0.02, -sg * w * s), dir(g, s - sg * 0.2 * c, -0.35, c + sg * 0.2 * s), dir(g, -sg * c, 0.25, sg * s)); W.grip[k] = 0.2 + 0.25 * pulse(ph, 0.16, 0.2, 0.66, 0.7); }
  const held = lift * (1 - sstep(0.62, 0.7, ph));
  W.chestPitch = bend(g, off(g, H, -0.2 * c, -0.02, 0.2 * s), 0.04, 1, 1.25, 0.56, R); W.lean -= 0.07 * held; W.chestYaw = cy; W.twist = 0.35 * cy; stance(0.03, 0.09, 0.02);
  look(put > 0.3 && away < 0.5 ? P : reach < 1 || lift < 0.5 ? S : H); if (crossed(st, 0.2)) W.cue = 'lift'; else if (crossed(st, 0.68)) W.cue = 'set-down';
}, grips(g, st, G) { const J = G.load || (G.load = frame()), l = dir(g, 1, 0, 0), f = dir(g, 0, 0, 1); for (let i = 0; i < 3; i++) { J.pos[i] = (G.L.pos[i] + G.R.pos[i]) / 2; J.x[i] = l[i]; J.y[i] = i === 1 ? 1 : 0; J.z[i] = f[i]; } } });
