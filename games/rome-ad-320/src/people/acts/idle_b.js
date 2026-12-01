// Idle life (2): sit, eat, drink, drink-hand, fill-jar, wash, doze, yawn.
import { define, family, frame } from './play.js';
import { W, L, R, armK, bend, state, tick, crossed, eyes, work, at, ats, sit, off, dir, mix, palm, look, hold, foot, stance, pulse, sstep, osc, face } from './core.js';
import { onHead, onChest, headDir, chestDir } from './body.js';

family('idle');
define('sit', { layer: 'full', loop: true, in: 0.6, out: 0.6, make: (o) => { const st = state(o, { seat: o.seat ?? 0.45 }); st.way = o.way ?? Math.floor(st.k * 3.99); return st; }, update(g, st, dt, ctx) {
  // opts.way: 0 upright, hands on the thighs | 1 forward, elbows on the knees, hands clasped | 2 back, propped on the hands, legs out | 3 low (kerb or step), arms round the knees
  st.t += dt; const w = st.way, h = w === 3 ? Math.min(st.seat, 0.16) : st.seat; sit(g, h, w === 2 ? 0.55 : 0);
  if (w === 0) { for (let s = 0; s < 2; s++) { palm(s, ats(g, s ? -0.11 : 0.11, h + 0.165, 0.27), dir(g, s ? 0.2 : -0.2, -0.15, 1), dir(g, 0, -1, 0)); W.grip[s] = 0.25; } }
  else if (w === 1) { W.chestPitch = 0.5; W.headPitch = -0.3; palm(L, ats(g, 0.03, h + 0.13, 0.45), dir(g, -0.7, -0.3, 0.6), dir(g, -0.9, 0, 0.3)); palm(R, ats(g, -0.02, h + 0.12, 0.46), dir(g, 0.7, -0.3, 0.6), dir(g, 0.9, 0, 0.3)); W.grip[L] = W.grip[R] = 0.5; }
  else if (w === 2) { for (let s = 0; s < 2; s++) { palm(s, ats(g, s ? -0.27 : 0.27, h + 0.03, -0.16), dir(g, s ? -0.6 : 0.6, 0, -0.8), dir(g, 0, -1, 0)); W.grip[s] = 0.1; foot(s, 0, 0.24, s ? 0.05 : -0.05, -0.25); } W.chestPitch = -0.1; }
  else { W.chestPitch = 0.35; palm(L, ats(g, 0.02, h + 0.36, 0.44), dir(g, -0.9, -0.1, 0.3), dir(g, 0, 0, -1)); palm(R, ats(g, -0.06, h + 0.31, 0.45), dir(g, 0.9, -0.1, 0.3), dir(g, 0, 0, -1)); W.grip[L] = W.grip[R] = 0.45; }
  if (ctx.other) { look(face(g, ctx)); } else eyes(g, st, dt, at(g, Math.sin(st.t * 0.21 + st.k * 8) * 3, 1.3, 5), 5);
} });

// the hand comes to the mouth (a point of the head, so head and hand meet wherever the head is)
const toMouth = (g, s, from, a, back, up) => mix(from, onHead(g, (s ? -1 : 1) * 0.045, -0.1 + up, 0.085 + back), a);

define('eat', { layer: 'upper', loop: true, make: (o) => state(o), update(g, st, dt) {
  // the bite is brought up, the mouth opens for it, the head pulls back to tear it off; then chewing, looking about
  const ph = tick(st, dt, 4.6 + st.k), a = pulse(ph, 0.04, 0.2, 0.3, 0.44), bite = pulse(ph, 0.16, 0.22, 0.26, 0.3), chew = pulse(ph, 0.32, 0.4, 0.86, 0.96);
  const rest = onChest(g, -0.12, -0.14, 0.22);
  palm(R, toMouth(g, R, rest, a, 0.07, 0), mix(chestDir(g, 0.5, 0.2, 0.8), headDir(g, 0.75, 0.1, -0.6), a), mix(chestDir(g, 0.3, 0.9, 0), headDir(g, -0.2, 0.9, -0.3), a)); W.grip[R] = 0.6;
  palm(L, onChest(g, 0.12, -0.2, 0.2), chestDir(g, -0.6, 0.1, 0.8), chestDir(g, -0.2, 1, 0)); W.grip[L] = 0.35;
  W.jaw = 0.7 * bite + 0.22 * chew * (0.5 + 0.5 * Math.sin(st.t * 9.5)); W.headPitch = 0.1 * a - 0.12 * pulse(ph, 0.26, 0.3, 0.32, 0.38);
  if (a > 0.3) look(rest); else eyes(g, st, dt, at(g, Math.sin(st.t * 0.4) * 3, 1.5, 4), 4);
  if (crossed(st, 0.27)) W.cue = 'bite';
}, grips(g, st, G) { G.food = G.R; G.bowl = G.L; } });

define('drink', { layer: 'upper', loop: true, make: (o) => state(o), update(g, st, dt) {
  // the cup comes to the lips, the head goes back as it is tipped, two swallows, down again; now and then the mouth is wiped with the back of the hand
  const ph = tick(st, dt, 5.6 + st.k), a = pulse(ph, 0.05, 0.22, 0.46, 0.62), tip = pulse(ph, 0.2, 0.3, 0.42, 0.5), wipe = st.n % 3 === 2 ? pulse(ph, 0.66, 0.74, 0.8, 0.9) : 0;
  palm(R, toMouth(g, R, onChest(g, -0.14, -0.1, 0.24), a, 0.045, -0.03 + 0.03 * tip), headDir(g, 0.5, 0.3 + 0.5 * tip, 0.6 - 0.5 * tip), headDir(g, 1, 0, 0.1)); W.grip[R] = 0.7;
  palm(L, onHead(g, 0.03 - 0.06 * sstep(0.74, 0.8, ph), -0.09, 0.11), headDir(g, -0.9, 0.3, 0.1), headDir(g, 0, 0, 1)); armK(L, wipe); W.grip[L] = 0.4;
  W.headPitch = -0.3 * tip; W.chestPitch = -0.05 * tip; W.jaw = 0.25 * tip;
  if (a < 0.3) eyes(g, st, dt, at(g, Math.sin(st.t * 0.33) * 3, 1.5, 4), 4);
  if (crossed(st, 0.33) || crossed(st, 0.4)) W.cue = 'gulp';
}, grips(g, st, G) { G.cup = G.R; } });

define('drink-hand', { layer: 'full', loop: true, braced: true, bench: 0.8, benchAt: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // bent to the spout: the cupped right hand fills under the jet and is carried to the mouth, which comes down to meet it; the left hand props on the rim
  const ph = tick(st, dt, 2.7 + 0.5 * st.k), H = work(g, ctx, -0.06, 0.92, 0.46), a = pulse(ph, 0.3, 0.5, 0.74, 0.9), shake = st.n % 4 === 3 ? pulse(ph, 0.86, 0.9, 0.96, 1) : 0;
  palm(R, mix(off(g, H, 0, -0.05 + 0.03 * Math.sin(st.t * 30) * shake, 0), onHead(g, -0.03, -0.14, 0.1), a), mix(dir(g, 0.4, 0, 0.9), headDir(g, 0.7, 0.2, -0.5), a), mix(dir(g, 0, 1, 0), headDir(g, 0.3, 0.6, -0.7), a)); W.grip[R] = 0.42;
  palm(L, off(g, H, 0.3, -0.1, -0.08), dir(g, -0.4, -0.2, 0.9), dir(g, 0, -1, 0)); W.grip[L] = 0.2;
  W.bal = 0.3; W.chestPitch = bend(g, off(g, H, 0.3, -0.1, -0.08), 0.3, 0.3) + 0.08 * a; W.headPitch = 0.15 + 0.2 * a; W.jaw = 0.3 * pulse(ph, 0.5, 0.56, 0.7, 0.76);
  look(a > 0.3 ? onHead(g, 0, -0.3, 0.3) : H); if (crossed(st, 0.56)) W.cue = 'sip'; else if (crossed(st, 0.1)) W.cue = 'splash';
} });

define('fill-jar', { layer: 'full', loop: true, bench: 0.6, benchAt: 0.55, make: (o) => state(o), update(g, st, dt, ctx) {
  // the jar is held under the spout by neck and base; as it fills the arms sag and the back takes the weight; lifted clear and rested on the rim
  const ph = tick(st, dt, 9 + 2 * st.k), H = work(g, ctx, 0, 1.0, 0.44), under = pulse(ph, 0.06, 0.16, 0.74, 0.84), full = st.full = sstep(0.16, 0.74, ph) * (1 - sstep(0.96, 1, ph));
  const J = mix(off(g, H, -0.1, -0.16, -0.22), off(g, H, 0, -0.26 - 0.035 * full, -0.02), under);
  palm(R, off(g, J, -0.1, 0.1, -0.03), dir(g, 0.5, -0.2, 0.8), dir(g, 1, 0, 0.1)); palm(L, off(g, J, 0.07, -0.13, 0.02), dir(g, -0.6, 0.2, 0.7), dir(g, -0.3, 0.95, 0)); W.grip[R] = 0.85; W.grip[L] = 0.3;
  W.chestPitch = bend(g, off(g, J, 0.07, -0.13, 0.02), 0.08, 1, 1.25, 0.58, L) + 0.04 * under; W.lean -= 0.05 * full * under; W.chestYaw = -0.25 * (1 - under); stance(0.05, 0.05, 0.02);
  if (under > 0.5) look(off(g, J, 0, 0.14, 0)); else eyes(g, st, dt, J, 3);
  if (crossed(st, 0.16)) W.cue = 'pour'; else if (crossed(st, 0.74)) W.cue = 'full'; else if (crossed(st, 0.86)) W.cue = 'set-down';
}, grips(g, st, G) { const J = G.jar || (G.jar = frame()), l = dir(g, 1, 0, 0), f = dir(g, 0, 0, 1); for (let i = 0; i < 3; i++) { J.pos[i] = (G.L.pos[i] + G.R.pos[i]) / 2; J.x[i] = l[i]; J.y[i] = i === 1 ? 1 : 0; J.z[i] = f[i]; } } });

define('wash', { layer: 'full', loop: true, bench: 0.74, benchAt: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // both hands into the water and rubbed together; water lifted in them to the face, which comes down into it; the face rubbed; hands shaken
  const ph = tick(st, dt, 7.5 + st.k), H = work(g, ctx, 0, 0.8, 0.44), rub = pulse(ph, 0.06, 0.12, 0.3, 0.36), up = pulse(ph, 0.38, 0.5, 0.68, 0.8), fr = up * Math.sin(st.t * 7), shake = pulse(ph, 0.84, 0.87, 0.94, 0.98);
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1, r = rub * Math.sin(st.t * 9 + s * 3.14) * 0.03;
    palm(s, mix(off(g, H, sg * (0.05 + 0.03 * (1 - rub)), -0.03 + 0.05 * Math.sin(st.t * 28) * shake, r), onHead(g, sg * 0.05, -0.045 + 0.04 * fr, 0.115), up), mix(dir(g, -sg * 0.5, -0.3, 0.8), headDir(g, -sg * 0.25, 0.9, -0.3), up), mix(dir(g, -sg * 0.9, -0.2, 0), headDir(g, 0, 0.3, -1), up)); W.grip[s] = 0.3; }
  W.chestPitch = bend(g, off(g, H, 0.08, -0.03, 0.03), 0.3) + 0.1 * up; W.headPitch = 0.2 + 0.25 * up; if (up > 0.6) g.blinkT = 0.1;
  look(H); if (crossed(st, 0.1) || crossed(st, 0.48)) W.cue = 'splash';
} });

define('doze', { layer: 'full', loop: true, in: 0.9, out: 0.5, make: (o) => state(o, { seat: o.seat ?? 0.45 }), update(g, st, dt) {
  // seated against the wall, hands in the lap: the head sinks by degrees, the eyes shut, then jerks up, half awake, and sinks again
  const ph = tick(st, dt, 8 + 3 * st.k), sink = sstep(0.1, 0.86, ph) * (1 - sstep(0.88, 0.93, ph)), h = st.seat; sit(g, h, 0.45);
  palm(L, ats(g, 0.03, h + 0.17, 0.2), dir(g, -0.8, -0.2, 0.5), dir(g, 0, -0.9, -0.4)); palm(R, ats(g, -0.03, h + 0.19, 0.22), dir(g, 0.8, -0.2, 0.5), dir(g, 0, -0.9, -0.4)); W.grip[L] = W.grip[R] = 0.4;
  W.headPitch = 0.08 + 0.5 * sink; W.headRoll = 0.16 * sink * (st.k > 0.5 ? 1 : -1); W.chestPitch = 0.1 + 0.08 * sink + 0.025 * Math.sin(st.t * 1.3); W.jaw = 0.12 * sink;
  if (ph < 0.9 || ph > 0.97) g.blinkT = 0.1;
} });

define('yawn', { layer: 'upper', loop: false, in: 0.5, out: 0.6, make: (o) => state(o), update(g, st, dt) {
  // the mouth opens wide, the head goes back, the eyes shut; the fists come up by the ears and the arms push out and up, the back arched
  st.t += dt; const T = 4.4, u = st.t / T, a = pulse(u, 0.02, 0.3, 0.6, 0.95), ext = pulse(u, 0.3, 0.5, 0.62, 0.8), cover = st.k > 0.6;
  W.jaw = pulse(u, 0.08, 0.3, 0.55, 0.72); W.headPitch = -0.3 * a; W.chestPitch = -0.16 * a; W.lean = -0.05 * a; if (a > 0.5) g.blinkT = 0.1;
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1;
    if (cover && s === R) { palm(R, onHead(g, -0.01, -0.09, 0.13), headDir(g, 0.8, 0.5, -0.1), headDir(g, 0, 0, -1)); W.grip[R] = 0.5; }
    else { hold(s, 1.9 + 0.9 * ext, 2.1 - 1.7 * ext, 0.5 + 0.5 * ext); W.grip[s] = 0.9 - 0.7 * ext; } armK(s, a); }
  return u >= 1;
} });
