// Work at a spot (3): weave, scrub, carve, count, shave, stitch, turn (potter's wheel), winch.
import { define, family, frame, shaftFrame } from './play.js';
import { W, L, R, TAU, bend, state, tick, crossed, eyes, work, at, ats, sit, off, dir, mix, toward, palm, tool, look, stance, blow, stroke, pulse, sstep, osc } from './core.js';

family('work');
define('weave', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // upright loom: the weft is handed through the shed from one hand to the other, beaten up twice, the heddle rod drawn for the next shed
  const ph = tick(st, dt, 3.3 + 0.6 * st.k), H = work(g, ctx, 0, 1.22, 0.46), d = st.n % 2 ? -1 : 1, G = d > 0 ? R : L, T = d > 0 ? L : R;
  const give = sstep(0.02, 0.18, ph), draw = sstep(0.16, 0.38, ph), beat = pulse(ph, 0.42, 0.47, 0.49, 0.56) + pulse(ph, 0.57, 0.62, 0.64, 0.71), hed = pulse(ph, 0.74, 0.84, 0.9, 0.99);
  const y = 0.07 * beat, gx = -d * (0.3 - 0.17 * give) * (1 - hed * 0.3), tx = d * (0.13 + 0.2 * draw);
  palm(G, off(g, H, gx, y, -0.03), dir(g, d * 0.5, 0.3, 0.8), dir(g, 0, -0.9, 0.3)); palm(T, mix(off(g, H, tx, y, -0.03), off(g, H, 0.26 * (T ? -1 : 1), -0.26, -0.1 - 0.1 * hed), T === L ? hed : 0), dir(g, -d * 0.5, 0.3, 0.8), dir(g, 0, -0.9, 0.3));
  W.grip[G] = 0.5 - 0.3 * give; W.grip[T] = 0.25 + 0.5 * Math.max(draw * (1 - sstep(0.4, 0.45, ph)), hed); st.sh = ph < 0.17 ? G : ph < 0.42 ? T : -1;
  W.chestYaw = 0.12 * d * (draw - 0.5) * (ph < 0.42 ? 1 : 0); W.chestPitch = 0.05 + 0.05 * beat; W.sway = 0.03 * d * (draw - give); W.rise = 0.012 * beat;
  eyes(g, st, dt, off(g, H, d * (draw - 0.5) * 0.3, 0, 0), 9); if (crossed(st, 0.47) || crossed(st, 0.62)) W.cue = 'knock';
}, grips(g, st, G) { G.thing = st.sh === R ? G.R : G.L; } });

define('scrub', { layer: 'full', loop: true, bench: 0.8, benchAt: 0.45, braced: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // cloth rubbed hard on the board with both fists, the trunk rocking behind them; then dipped, lifted and wrung
  const ph = tick(st, dt, 0.58 + 0.12 * st.k), k = st.n % 12, H = work(g, ctx, 0, 0.84, 0.38), q = k < 9 ? 0 : (k - 9 + ph) / 3;
  const rub = 1 - pulse(q, 0.0, 0.1, 0.9, 1), u = osc(ph) * rub, dip = pulse(q, 0.04, 0.2, 0.3, 0.46), wr = pulse(q, 0.46, 0.6, 0.86, 0.98), tw = Math.sin(q * 30) * wr;
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1;
    palm(s, off(g, H, sg * 0.075, 0.03 - 0.05 * u - 0.15 * dip + 0.2 * wr, -0.1 + 0.18 * u + 0.16 * dip - 0.02 * wr), dir(g, -sg * 0.3, -0.3 - sg * 0.45 * tw, 1), dir(g, 0, -1, 0.2 - sg * 0.45 * tw)); W.grip[s] = 0.85; }
  W.bal = 0.4 + 0.6 * wr; W.chestPitch = bend(g, off(g, H, 0, 0.03 - 0.05 * u - 0.15 * dip, 0.08 * u + 0.16 * dip), 0.2, 0.4) - 0.08 * wr; W.fwd = 0.03 * u;
  stance(0.04, 0.05, 0.02); eyes(g, st, dt, H, 8);
  if (crossed(st, 0.5)) W.cue = k < 9 ? 'scrub' : k === 9 ? 'splash' : k === 11 ? 'drip' : null;
} });

define('carve', { layer: 'full', loop: true, fast: true, bench: 0.95, benchAt: 0.52, make: (o) => state(o), update(g, st, dt, ctx) {
  // chisel in the left hand, mallet in the right: three taps, then the carver leans in, blows the dust off and sets the edge again
  const ph = tick(st, dt, 0.5 + 0.1 * st.k), k = st.n % 5, tap = k < 3, see = tap ? 0 : pulse((k - 3 + ph) / 2, 0.05, 0.3, 0.7, 0.95), H = work(g, ctx, 0, 1.0, 0.46);
  const h = tap ? blow(ph, 0.46, 0.7) : 0.35 * see, ax = dir(g, -0.3, -0.45, 0.85), tip = off(g, H, 0.02 - 0.004 * (st.n % 15), 0, (tap && ph > 0.7 ? 0.003 : 0));
  tool(L, tip, ax, dir(g, -0.5, 0.6, 0.1), 0.13); W.grip[L] = 0.85;
  const butt = mix(tip, off(g, tip, 0.3, 0.45, -0.85), 0.2), head = off(g, butt, 0.08 * h, 0.12 * h, -0.2 * h);
  tool(R, head, dir(g, 0.8, 0.5 - 0.5 * h, 0.1 + 0.5 * h), dir(g, 0, -0.3, -1), 0.24); W.grip[R] = 0.9;
  W.chestPitch = 0.22 + 0.1 * see; W.headRoll = 0.1 * see; W.jaw = 0.25 * pulse(see, 0.7, 0.9, 1.1, 1.2); stance(0.06, 0.04, 0.01);
  look(tip); if (tap && crossed(st, 0.7)) W.cue = 'tap';
}, grips(g, st, G) { G.chisel = G.L; G.mallet = G.R; } });

define('count', { layer: 'full', loop: true, bench: 0.86, benchAt: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // coins drawn one by one from the heap to the pile under the fingertips, lips moving; every so often one is held up and looked at hard
  const ph = tick(st, dt, 0.55 + 0.15 * st.k), k = st.n % 14, insp = k >= 11 ? pulse((k - 11 + ph) / 3, 0.05, 0.35, 0.7, 0.97) : 0, u = stroke(ph, 0.5), H = work(g, ctx, 0, 0.9, 0.42);
  const heap = off(g, H, -0.15, 0.025, 0.03), pile = off(g, H, 0.04, 0.025, -0.05), p = mix(heap, pile, u); p[1] += (ph > 0.5 ? 0.035 * Math.sin(Math.PI * (ph - 0.5) * 2) : 0) * g.s;
  palm(R, mix(p, at(g, -0.1, 1.38, 0.3), insp), dir(g, 0.3, -0.7 + 1.4 * insp, 0.7), dir(g, 0.2 + 0.5 * Math.sin(st.t * 2.2) * insp, -0.4, -0.9)); W.grip[R] = 0.45 + 0.3 * insp;
  palm(L, off(g, H, 0.17, 0.012, -0.05), dir(g, -0.5, 0, 0.85), dir(g, 0, -1, 0)); W.grip[L] = 0.2;
  W.chestPitch = 0.2 - 0.1 * insp; W.talk = 0.22 * (1 - insp); W.headRoll = 0.12 * insp; W.headPitch = 0.02 * Math.sin(TAU * ph);
  if (insp > 0.3) look(at(g, -0.1, 1.38, 0.3)); else eyes(g, st, dt, pile, 12); if (!insp && crossed(st, 0.5)) W.cue = 'chink';
}, grips(g, st, G) { G.coin = G.R; } });

define('shave', { layer: 'full', loop: true, pair: 'sit', pairAt: [0.36, 0.44, Math.PI / 2], make: (o) => state(o), update(g, st, dt, ctx) {
  // the left hand steadies the customer's head, the razor comes down the cheek in short careful strokes and is wiped on the forearm
  const ph = tick(st, dt, 1.0 + 0.3 * st.k), k = st.n % 5, wipe = k === 4 ? pulse(ph, 0.1, 0.35, 0.65, 0.9) : 0, o = ctx.other;
  const C = o && o.pose.headPos ? o.pose.headPos : work(g, ctx, 0, 1.24, 0.44), u = pulse(ph, 0.2, 0.3, 0.74, 0.8), d = pulse(ph, 0.3, 0.72, 0.82, 0.98), kk = k < 4 ? k + sstep(0.85, 1, ph) : 4 * (1 - sstep(0.1, 0.9, ph));
  const cheek = off(g, C, -0.03 - 0.012 * kk, -0.035 - 0.07 * d, -0.1 - 0.035 * (1 - u)), arm = at(g, 0.2, 1.12, 0.22 + 0.03 * Math.sin(st.t * 9) * wipe);
  tool(R, mix(cheek, arm, wipe), dir(g, 0.6, 0.25, 0.7), dir(g, 0.2, -0.9, 0), 0.1); W.grip[R] = 0.8;
  palm(L, off(g, C, 0.06, 0.1, -0.02), dir(g, -0.4, -0.25, 0.9), dir(g, -0.2, -0.95, 0.2)); W.grip[L] = 0.3;
  W.chestPitch = 0.2; W.headRoll = 0.13; W.sway = 0.02 * Math.sin(st.t * 0.5); stance(0.05, 0.05, 0.02);
  look(wipe > 0.4 ? arm : cheek); if (!wipe && crossed(st, 0.3)) W.cue = 'scrape';
}, grips(g, st, G) { G.razor = G.R; } });

define('stitch', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt) {
  // seated: the needle goes in with a short push, the thread is drawn out up and away to the length of the arm and pulled tight
  const ph = tick(st, dt, 2.2 + 0.5 * st.k), wk = ats(g, 0.07, 0.75, 0.3), push = pulse(ph, 0.04, 0.14, 0.18, 0.26), out = pulse(ph, 0.24, 0.6, 0.72, 0.96), tug = pulse(ph, 0.6, 0.64, 0.68, 0.74);
  sit(g, 0.42);
  palm(L, off(g, wk, 0.06, -0.01, 0), dir(g, -0.7, 0.2, 0.6), dir(g, -0.4, 0.8, -0.3)); W.grip[L] = 0.7;
  tool(R, mix(off(g, wk, -0.05, 0.04 - 0.03 * push, 0.0), ats(g, -0.5 - 0.04 * tug, 1.12 + 0.04 * tug, 0.26), out), dir(g, 0.6 - 0.9 * out, -0.5 + 0.9 * out, 0.4), dir(g, 0.6, 0.7, -0.2), 0.05); W.grip[R] = 0.85;
  W.chestPitch = 0.3 - 0.08 * out; W.chestYaw = -0.1 * out; W.headPitch = 0.1;
  look(wk); if (crossed(st, 0.14)) W.cue = 'prick'; else if (crossed(st, 0.64)) W.cue = 'pull';
}, grips(g, st, G) { G.needle = G.R; G.thing = G.L; } });

define('turn', { layer: 'full', loop: true, bench: 0.5, benchAt: 0.2, make: (o) => state(o), update(g, st, dt, ctx) {
  // a potter seated at the wheel: two pulls on the rim to set it spinning, then both hands close on the clay and draw the wall up
  const ph = tick(st, dt, 6.5 + st.k), H = ctx.hand ? work(g, ctx) : ats(g, 0, 0.62, 0.42), spin = pulse(ph, 0.02, 0.05, 0.2, 0.24), q = (ph / 0.1) % 1, pull = spin * stroke(q, 0.45), up = pulse(ph, 0.3, 0.84, 0.86, 0.9), wet = pulse(ph, 0.88, 0.92, 0.96, 1);
  sit(g, 0.38);
  const rim = off(g, H, -0.26, -0.05, 0.06 - 0.24 * pull), clayR = off(g, H, -0.075, 0.03 + 0.17 * up, 0), clayL = off(g, H, 0.05, 0.05 + 0.17 * up, 0.01), bowl = off(g, H, -0.3, 0, -0.14);
  palm(R, mix(mix(clayR, rim, spin), bowl, wet), dir(g, 0.5 - 0.5 * spin, -0.6, 0.7), dir(g, 1 - spin, -0.3 - 0.6 * spin, 0)); W.grip[R] = 0.35 + 0.3 * spin;
  palm(L, clayL, dir(g, -0.5, -0.6, 0.7), dir(g, -1, -0.3, 0)); W.grip[L] = 0.4;
  W.chestPitch = 0.36 - 0.06 * up; W.chestYaw = -0.12 * spin * (1 - pull); look(spin > 0.5 ? rim : clayL);
  if (spin > 0.5 && crossed({ was: st.was / 0.1 % 1, ph: q }, 0.4)) W.cue = 'spin';
} });

define('winch', { layer: 'full', loop: true, braced: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // both hands on the crank: the back bends as the handle goes down and away, the legs and back bring it up and over
  const ph = tick(st, dt, 2.1 + 0.4 * st.k), a = TAU * (ph + 0.06 * Math.sin(TAU * ph)), c = Math.cos(a), s = Math.sin(a), H = work(g, ctx, 0, 0.98, 0.44), hd = off(g, H, 0, 0.2 * c, -0.04 + 0.2 * s);
  for (let k = 0; k < 2; k++) { tool(k, off(g, hd, k ? -0.09 : 0.09, 0, 0), dir(g, k ? 1 : -1, 0, 0), dir(g, 0, -0.85 - 0.15 * c, 0.5 - 0.2 * s)); W.grip[k] = 0.95; }
  W.bal = 0.3; W.chestPitch = bend(g, hd, 0.12, 0.3, 1.1, 0.5); W.lean += 0.02 - 0.08 * c; W.fwd = 0.04 * s; stance(0.2, 0.05, 0.07 - 0.06 * c);
  eyes(g, st, dt, ctx.target || H, 5); if (crossed(st, 0.5)) W.cue = 'creak';
}, grips(g, st, G) { shaftFrame(g, G.crank || (G.crank = frame()), R, L); } });
