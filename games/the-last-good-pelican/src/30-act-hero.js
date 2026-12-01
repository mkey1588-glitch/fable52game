/* 30-act-hero.js : the hero's performance, s02 to s08 (dawn and the road).
   PEL.cast.hero[shotId](ctx, f, cm) draws him (and his bicycle) for that shot.
     f.t / f.ts   true time: use for travel along the road and for wheel rotation
     f.tq / f.tsq time on twos (12 drawings a second): use for every pose value
     cm           matrix of the character plane (film px after the camera)
   Poses are held, anticipated and eased with PEL.key(time, [[t, value, ease], ...]). */
'use strict';
(function () {
  const { K, M, clamp, lerp, smooth, key } = PEL, R = PEL.rig, ST = PEL.STAGE, T = PEL.T, H = PEL.cast.hero;
  // put a posed head where the camera wants it: returns the view matrix that lands the head centre on `at`
  function headAt(p, at, scale) { const q = R.points(p); return M.trs(M.id(), at[0] - q.head[0] * scale, at[1] - q.head[1] * scale, 0, scale); }
  // tracking shots: if the camera owner has not given the shot a camera yet, track him ourselves so he stays on his mark
  function trackCM(f, cm, st) { if (PEL.cam && PEL.cam[f.sh.id]) return cm; return PEL.camM({ x: st.bikeX(f.t) - st.bikeScreenX + 960, y: 540, z: 1 }, 1); }
  /* blinks: [[start, closing, held shut, opening], ...] -> lid factor 1 (open) .. 0 (shut). No two the same. */
  function blink(ts, list) { let k = 1; for (const b of list) { const a = b[0], c = a + b[1], h = c + b[2], o = h + b[3]; if (ts < a || ts >= o) continue; k = Math.min(k, ts < c ? 1 - PEL.E.in((ts - a) / b[1]) : ts < h ? 0 : PEL.E.out((ts - h) / b[3])); } return k; }
  /* breaths: [[start, in, out, depth], ...] -> chest 0..1. In on an ease, out slower, settling. */
  function breath(ts, list, base) { let v = base || 0; for (const b of list) { const a = b[0], p = a + b[1], e = p + b[2]; if (ts < a || ts >= e) continue; v += b[3] * (ts < p ? PEL.E.io((ts - a) / b[1]) : 1 - PEL.E.io((ts - p) / b[2])); } return v; }
  // beats -> key lists. A beat is [time, value]; ease optional. Shifted copies give the head its two-drawing lag behind the eyes.
  const kl = (beats, i, dt, ease) => beats.map(b => [b[0] + (dt || 0), b[i], ease || (typeof b[b.length - 1] === 'string' ? b[b.length - 1] : 'io')]);

  /* s02 : the eye opens. Asleep; the second bell stroke is still in the air. The lid lifts a little, sinks,
     lifts again; the pupil tightens; the eye goes to the window where the sound came from. He does not want to. */
  H.s02 = function (ctx, f, cm) {
    const st = ST.s02, ts = f.tsq, p = R.pose();
    p.head = .16; p.neck = { a: -1.3, s: .95, c: .2, len: 1 }; p.scarf = 0;
    const o = T.eyeOpen[0] - f.sh.t0;
    p.eye.open = key(ts, [[0, 0], [o, 0], [o + .25, .13, 'out'], [o + .5, .08, 'io'], [o + .95, .38, 'io'], [o + 1.12, .33, 'io'], [o + 1.5, .4, 'io'], [2, .38]]);   // heavy: never more than half open
    p.eye.low = key(ts, [[0, .5], [o + .5, .38], [o + 1, .26], [2, .24]]);
    p.eye.lx = key(ts, [[0, -.25], [o + .95, -.25], [o + 1.1, .05, 'out'], [o + 1.3, .05, 'hold'], [o + 1.55, .5, 'io'], [2, .52]]);
    p.eye.ly = key(ts, [[0, .2], [o + 1, .15], [o + 1.4, -.12], [2, -.1]]);
    p.eye.pupil = key(ts, [[0, 1.3], [o + .5, 1.3], [o + 1.3, 1.08, 'io'], [2, 1.1]]);
    p.eye.hl = [-.34 + .05 * p.eye.lx, -.4];
    p.brow = key(ts, [[0, -.15], [o + .3, -.15], [o + 1.1, -.62, 'io'], [2, -.5]]);
    p.crest = Math.sin(f.tq * 1.3) * .03;
    R.head(ctx, { M: M.mul(cm, headAt(p, st.head, st.scale)), light: st.light }, p);
  };

  /* s08 : the eyes. Medium tracking. The circler slides past behind him (21.3-23.3): eyes to it, the head two
     drawings later; away, forward and down, lids lower; back to it, longer. He stops pedalling while he looks.
     Then he overtakes the carrier (23.5-25.8): eyes to it ahead; away, with one long blink that is a decision
     not to look; then back over his shoulder as it falls behind. Times are seconds into the shot. */
  /* where a misfit on the s08 plain is on screen at film time t, from its staging mark: its layer slides at
     depth d against the tracking camera and crosses screen centre at passT; the carrier also walks. */
  function camX08(t) { const st = ST.s08, sh = PEL.SHOTS[7]; if (PEL.cam && PEL.cam.s08) { const ts = t - sh.t0; return PEL.cam.s08({ t, ts, tq: t, tsq: ts, sh, u: ts / (sh.t1 - sh.t0), d: 0 }).x; } return st.bikeX(t) - st.bikeScreenX + 960; }
  function mark08(c, t, h) { return [960 - (camX08(t) - camX08(c.passT)) * c.d + (c.walk ? (t - c.passT) * c.walk / PEL.ride.UNIT * c.scale : 0), c.ground - h * c.scale]; }
  /* attention, seconds into the shot (21.2). to: eyes on it while it is ahead. away: it is hidden behind him and
     he could look and does not. back: it comes out behind him and he looks after it. */
  /* attention, seconds into the shot. to: eyes on it while it is ahead. away: from the moment it slides behind
     his bill until it comes out behind his neck (he could look and does not). back: it is out behind him and he
     looks after it. The hide / emerge moments are found from the marks against his own silhouette. */
  let S08 = null;
  function beats08() {
    if (S08) return S08;
    const st = ST.s08, t0 = PEL.CUTS[7], q = R.points(R.ridePose()), front = st.bikeScreenX + q.bill[0] * st.scale, back = st.bikeScreenX + (R.BK.seatPos[0] - 22) * st.scale;   // it is out when it clears the back of his body
    const cross = (c, h, xs, from) => { for (let t = from; t < PEL.CUTS[8] + 1; t += 1 / 60) if (mark08(c, t, h)[0] < xs) return t - t0; return 5; };
    const c1 = cross(st.circler, 62, front, t0), c2 = cross(st.circler, 62, back, t0), k1 = cross(st.carrier, 78, front, t0 + 1.5), k2 = cross(st.carrier, 78, back, t0 + 1.5);
    const a = Math.max(.35, c1 - .04), b = Math.max(a + .3, c2 - .08), c = Math.max(2.35, Math.min(k1 - .04, 3.9)), d = Math.max(c + .4, Math.min(k2 - .08, 4.55));
    S08 = {
      to:   [[0, 0], [.2, 0], [.27, 1, 'snap'], [a - .06, 1], [a, 0, 'io'], [2.3, 0], [2.37, 1, 'snap'], [c - .06, 1], [c, 0, 'io'], [4.8, 0]],
      away: [[0, 0], [a - .02, 0], [a + .14, 1, 'io'], [b - .08, 1], [b, 0, 'io'], [c - .02, 0], [c + .14, 1, 'io'], [d - .08, 1], [d, 0, 'io'], [4.8, 0]],
      back: [[0, 0], [b - .06, 0], [b + .02, 1, 'snap'], [Math.max(b + .5, 2.12), 1], [Math.max(b + .6, 2.22), 0, 'io'], [d - .06, 0], [d + .02, 1, 'snap'], [4.8, 1]],
      blinks: [[.22, .05, .02, .09], [a + .06, .08, .1, .18], [b + .05, .06, 0, .09], [2.25, .07, .03, .1], [c + .02, .15, .3, .25], [d + .08, .06, .02, .11]],
      breaths: [[-.3, .55, 1.0, .45], [a + .05, .6, 1.5, .95], [2.3, .4, .7, .4], [c + .1, .5, 1.3, .8], [Math.min(4.5, d + .1), .4, .8, .4]],
      marks: { c1, c2, k1, k2 }
    };
    return S08;
  }
  const att08 = ts => { const B = beats08(); return [key(ts, B.to), key(ts, B.away), key(ts, B.back)]; };
  // attention seen through a lag and spread over n drawings: a move becomes n drawings on a path, never a jump
  function att08s(ts, lag, n) { const o = [0, 0, 0]; for (let k = 0; k < n; k++) { const a = att08(ts - lag - k / 12); o[0] += a[0] / n; o[1] += a[1] / n; o[2] += a[2] / n; } return o; }
  /* the head: follows the eyes two drawings later and takes four drawings to get there; a turn dips through the
     middle (bill down, neck sinks) so the bill swings on an arc and its length changes over several drawings */
  function head08(ts) { const [a, w, b] = att08s(ts, .17, 4), dip = 4 * b * (1 - b) + 2.5 * w * (1 - w) * .5; return [.15 + a * .05 + w * .19 - b * .14 + dip * .12, b * .24, -1.33 - a * .07 + w * .11 - b * .17 + dip * .06, .8 - a * .08 + w * .15 - b * .18 + dip * .08, .3 + w * .08 - b * .1]; }
  // the scarf answers speed and wind: it streams and snaps when he is fast or a gust hits, sags and swings when he slows
  function scarfFlow(tq, x, dh) {
    const sp = clamp(PEL.ride.speed(tq) / 4.2, 0, 1.2), g = PEL.gust(tq, x), wind = clamp(.2 + .55 * sp + .4 * g, 0, 1.15);
    return { wind, phase: PEL.ride.dist(tq) * 2.4 + tq * (1.6 + 3 * g) + 1.4 * PEL.n1(tq * 1.7, 5), lift: clamp(dh * 1.2, -.3, .3) - (1 - sp) * .15 };
  }
  H.s08 = function (ctx, f, cm) {
    const st = ST.s08, ride = PEL.ride, ts = f.tsq, tq = f.tq, x = st.bikeX(f.t);
    const view = M.mul(trackCM(f, cm, st), M.trs(M.id(), x, st.ground, 0, st.scale));
    const cr = R.crankShown(tq), ped = ride.pedalling(tq), p = R.ridePose(), B8 = beats08();
    const [wT, wA, wB] = att08(ts), hd = head08(ts), hd0 = head08(ts - 1 / 12);
    // the body acts each beat too, a little behind the head: looking at them he sinks on the saddle and slumps;
    // looking away he grips and leans into the bars (and drives, when the pedals are his); before the last look back he sits up
    const [bT, bA, bB] = att08s(ts, .25, 6), lookB = Math.max(bT, bB);
    const d = B8.back[B8.back.length - 3][0], su = key(ts, [[0, 0], [d - .5, 0], [d - .2, 1, 'io'], [d + .35, 1], [4.8, .6]]);
    const br = breath(ts, B8.breaths, .1), bl = blink(ts, B8.blinks), drive = ped * (1 + bA * .8);
    p.breath = br; p.squash = .09 * lookB - .04 * bA - .05 * su + .03 * Math.max(0, Math.sin(cr * 2)) * drive;
    p.body = -.3 + .03 * Math.sin(cr) * drive + br * .02 + .05 * lookB + .17 * bA - .13 * su;
    p.x += 2.6 * bA - .8 * su; p.y += Math.sin(cr * 2) * .6 * drive - br * .5 + 1.7 * lookB + .5 * bA - 1.3 * su;
    p.head = hd[0] + .08 * bA; p.turn = hd[1]; p.neck = { a: hd[2] + .1 * bA - .1 * su, s: hd[3] + .07 * lookB, c: hd[4], len: 1 + br * .015 };
    p.wingN = { mode: 'grip', press: .55 * bA }; p.wingF = { mode: 'grip', press: .45 * bA };
    p.drag = clamp((hd0[0] - hd[0]) * 2.6, -.6, .6);
    // where his eye is on screen, and where the one he is looking at is
    const pe8 = R.points(p).eye, ep = M.ap(view, pe8[0], pe8[1]), tq0 = f.sh.t0 + ts, who = ts < 2.3 ? mark08(st.circler, tq0, 62) : mark08(st.carrier, tq0, 78);
    let dx = who[0] - ep[0], dy = who[1] - ep[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    const look = Math.max(wT, wB), fw = [.45, .42], aw = [.32, .74];
    p.eye.lx = lerp(lerp(fw[0], aw[0], wA), clamp(dx * 1.3, -1.3, 1.15), look); p.eye.ly = lerp(lerp(fw[1], aw[1], wA), clamp(dy * .95, -.6, 1), look);
    p.eye.open = (.55 + wT * .13 + wB * .12 - wA * .15) * bl; p.eye.low = .15 + wA * .12 - look * .04;
    p.brow = -.3 - wT * .15 - wA * .45 - wB * .35; p.eye.pupil = 1 + look * .15 - wA * .03; p.eye.hl = [-.32 + .06 * p.eye.lx, -.4];
    const g = PEL.gust(tq, x), dh = hd0[0] - hd[0];
    p.crest = .3 + g * .15 + clamp(dh * 3, -.5, .5) + p.turn * .3; p.tail = .05 * Math.sin(cr) * drive - .06 * lookB;
    p.scarfFlow = scarfFlow(tq, x, dh);
    const ank = (k) => ({ mode: 'pedal', ankleAmp: .2 + .12 * bA, ankle: -.05 * lookB + .04 * PEL.n1(cr * .4 + k, 17) });
    p.legN = ank(0); p.legF = ank(9);
    R.rider(ctx, { M: view, light: st.light }, p, { wheel: ride.wheel(f.t), crank: cr, tag: .15 * Math.sin(tq * 5.3) + .1 * PEL.n1(tq * 2, 3), bag: .03 * Math.sin(cr * 2) * ped + .02 * PEL.n1(tq * 1.6, 4) });
  };

  H.s08.beats = beats08;   // for review: the hide / emerge moments it found

  /* s07 : low tracking beside the wheels. The bicycle is the star: wheels and drive on ones (they are machinery
     and the camera travels with them), the rider above on twos. He drives until 19.2, then coasts and lets the
     cranks come level; the saddlebag swings on its strap and the tag swings after it. */
  function swingKick(t, t0, f, d) { const u = t - t0; return u <= 0 ? 0 : Math.exp(-u * d) * Math.sin(u * f) * smooth(0, .06, u); }
  H.s07 = function (ctx, f, cm) {
    const st = ST.s07, ride = PEL.ride, t = f.t, tq = f.tq, x = st.bikeX(t), stop = T.pedalOn[0][1];
    const bump = .22 * PEL.n1(t * 7.3, 11) + .12 * PEL.n1(t * 17, 12);      // gravel under the tyres
    const view = M.mul(trackCM(f, cm, st), M.trs(M.id(), x, st.ground + bump * st.scale * .1, 0, st.scale));
    const cr = R.crankShown(t), ped = ride.pedalling(t), crq = R.crankShown(tq), pq = ride.pedalling(tq), p = R.ridePose();
    // he sits back as he stops driving
    const sit = smooth(stop - .05, stop + .35, tq);
    /* no two revolutions alike: each stroke's effort drifts (am). The weight goes down hard on the stroke from the front
       to the bottom and floats over the top; the hips rock the saddle toward the leg that pushes; the ankle drops the
       heel over the top and points the toes through the bottom, more on a hard stroke. */
    const rev = crq / PEL.TAU, am = 1 + .35 * PEL.n1(rev * 1.3, 21), push = (Math.pow(Math.max(0, Math.cos(crq)), 1.5) + Math.pow(Math.max(0, -Math.cos(crq)), 1.5)) * am, rock = Math.cos(crq) * am;
    p.y += (push * 1.1 - .5) * pq + sit * .4; p.x += .9 * rock * pq - sit * .5; p.squash = .05 * push * pq - .02;
    p.body = -.3 + .035 * rock * pq + .02 * push * pq + sit * .02;
    p.breath = .2 + .2 * smooth(stop, stop + .6, tq); p.tail = -.06 * sit + .05 * rock * pq;
    p.scarfFlow = scarfFlow(tq, x, 0); p.crest = .3; p.noHead = 1;
    const amT = 1 + .35 * PEL.n1(cr / PEL.TAU * 1.3, 21);
    // each leg redrawn through the turn: the thigh bunches as the knee comes up, the shank swells under the push, the
    // webbed foot spreads on the way down and folds on the way up (on ones, with the pedal it stands on)
    const ank = (k, ph) => { const a = cr + ph, up = Math.pow((1 - Math.sin(a)) / 2, 1.4), ld = Math.pow(Math.max(0, Math.cos(a)), 1.3) * amT * ped;
      return { mode: 'pedal', ankleAmp: (.24 + .1 * amT) * ped, ankle: .16 * (1 - ped) + .05 * PEL.n1(cr * .5 + k, 23) * ped, spread: lerp(.45, lerp(.12, 1, ld), ped), bunch: up * (.6 + .4 * ped), load: ld }; };
    p.legN = ank(0, 0); p.legF = ank(7, Math.PI);
    // the bag: rocked by the pedal strokes and the gravel, then a slow swing forward and back when he stops driving
    const kq = swingKick(tq, stop, 7.2, 2.2), kt = swingKick(tq, stop + .12, 7.2, 1.8);
    const bag = .035 * Math.sin(crq * 2 + .8) * pq + .03 * PEL.n1(tq * 2.1, 3) - .11 * kq;
    const tag = bag * 1.6 + .1 * PEL.n1(tq * 2.9, 7) - .3 * kt + .12 * Math.sin(crq * 2 - .6) * pq;
    R.rider(ctx, { M: view, light: st.light }, p, { wheel: ride.wheel(t), crank: cr, bag, tag });
  };

  /* s04 : he walks the bicycle out on its NEAR side, leaning into it as if it were heavy: near wing forward on
     the grip, far wing on the saddle. A bird's walk with weight. The feet are planted in the world (they never
     slide): the walk is driven by the distance travelled, so it slows and stops exactly as the bicycle does.
     Contact, down, passing, up: the body sinks and squashes on each contact; the head is thrust forward and HELD
     in the world while the body catches up under it, then thrust again. One glance up at the wall, then eyes down. */
  const WALK = { S: 54, stance: .62, off: -7, gy: 2.2 };   // long slow strides: fewer steps for the distance
  function walkFoot(d, o, rootX) {   // d: units travelled; o: phase offset 0 / .5. Returns ankle target (root space), foot angle, spread, lift
    const S = WALK.S, ph = d / S + o, n = Math.floor(ph), c = ph - n, plant = k => (k + .3 - o) * S + 1.5 - rootX, gy = -3.4 + WALK.gy;
    if (c < WALK.stance) { const roll = smooth(.4, .6, c); return { tx: plant(n) - roll * 1.2, ty: gy - roll * 1.6, foot: -roll * .35, spread: 1 - roll * .3, c }; }
    const u = (c - WALK.stance) / (1 - WALK.stance), e = PEL.E.io(u), lift = Math.sin(Math.PI * Math.pow(u, .8)) * 6.5;
    return { tx: lerp(plant(n), plant(n + 1), e), ty: gy - lift - (1 - u) * 1.6 * (1 - smooth(0, .3, u)), foot: lerp(-.35, .05, smooth(.1, .9, u)) + Math.sin(Math.PI * u) * .55, spread: lerp(.7, .95, smooth(.6, 1, u)) - Math.sin(Math.PI * u) * .6, c };
  }
  function headHold(ph) { const u = ((ph * 2 - .06) % 1 + 1) % 1; return u < .68 ? 1 - u / .68 : PEL.E.out((u - .68) / .32); }   // 1 = thrust forward, falls back while the body walks under it
  H.s04 = function (ctx, f, cm) {
    const st = ST.s04, ride = PEL.ride, s = st.scale, t = f.t, tq = f.tq, ts = f.tsq;
    const bx = st.bikeX(t), d = ride.units(t) - ride.units(f.sh.t0), dq = ride.units(tq) - ride.units(f.sh.t0);
    const go = smooth(.05, .7, ts) * (1 - smooth(3.7, 4.2, ts));            // how much he is walking
    const bike = M.mul(cm, M.trs(M.id(), bx, st.ground, 0, s));
    const pv = M.mul(cm, M.trs(M.id(), bx - d * s, st.ground, 0, s));      // walk space -> film (the bike's bb is at x = d)
    const p = R.pose(), ph = dq / WALK.S, ph2 = ph * 2 - .1;
    const bob = (Math.cos(ph2 * PEL.TAU) * .5 + .5);                       // 1 = down (just after a contact), 0 = up (passing)
    const hh = lerp(.5, headHold(ph), go), hhPrev = lerp(.5, headHold((ride.units(tq - 1 / 12) - ride.units(f.sh.t0)) / WALK.S), go);
    const look = key(ts, [[0, 0], [1.42, 0], [1.75, 1, 'io'], [2.3, 1], [2.62, 0, 'io'], [4.2, 0]]);   // the one glance at the wall (four drawings up, four down)
    const eyesUp = key(ts, [[0, 0], [1.34, 0], [1.42, 1, 'snap'], [2.24, 1], [2.32, -.2, 'snap'], [4.2, -.3]]);
    const drop = Math.pow(bob, 1.6);                                         // the weight lands hard on each contact and is lifted slowly through the passing
    p.x = d + WALK.off; p.y = -54 + go * (drop * 5.4 - 2.2) - (1 - go) * .4;
    p.body = -.1 + go * (.07 * drop - .02) - look * .05; p.squash = go * (drop * .13 - .05);
    p.breath = breath(ts, [[.2, .5, 1.1, .45], [2.4, .6, 1.4, .8], [3.6, .4, .9, .45]], .1);
    p.neck = { a: -1.1 + .2 * hh * go - look * .2, s: .86 - .16 * hh * go - look * .12 + .05 * drop * go, c: .34 + .2 * hh * go - look * .1, len: .94 + .15 * hh * go };
    p.head = .3 - .12 * hh * go - look * .32 + .05 * drop * go;
    p.drag = clamp((hh - hhPrev) * -1.4, -.5, .5);
    p.eye.open = (.48 + look * .14) * blink(ts, [[.5, .07, .05, .12], [2.3, .08, .1, .2], [3.55, .08, 0, .1]]);
    p.eye.low = .2 - look * .08; p.eye.lx = .35 - look * .3; p.eye.ly = lerp(.6, -.85, clamp(eyesUp, 0, 1)) + Math.max(0, -eyesUp) * .25; p.eye.pupil = 1 + look * .1;
    p.brow = -.4 - look * .15 - smooth(2.3, 2.7, ts) * .25;
    p.scarfFlow = scarfFlow(tq, bx, (hhPrev - hh) * .4);
    p.crest = .2 + .25 * (hhPrev - hh) * go + look * .15; p.tail = .06 * (bob - .5) * go;
    const A = walkFoot(dq, 0, 0), B = walkFoot(dq, .5, 0);
    p.legN = { tx: A.tx, ty: A.ty, foot: A.foot, spread: A.spread }; p.legF = { tx: B.tx, ty: B.ty, foot: B.foot, spread: B.spread };
    // the hands are where the bicycle is (bike space -> walk space: x + d)
    const BK = R.BK, sw = .4 * Math.sin(ph * PEL.TAU * 2);
    p.wingN = { mode: 'reach', tx: d + BK.grip[0] - .5, ty: BK.grip[1] + .8, bend: 1, hand: .45, spread: .2, curl: .85, press: .3 * bob * go, lag: sw * .12 };
    p.wingF = { mode: 'reach', tx: d + BK.saddle[0] + 1, ty: BK.saddle[1] - 1.4 + bob * .3 * go, bend: -1, hand: -.3, spread: .45, curl: .3, press: .3, lag: -.15 + sw * .1 };
    // the bicycle (wheels rolling, cranks still), then him in front of it
    // cobbles: the bicycle jolts as the wheels drop between stones (on ones, it is the road under a moving wheel)
    const cob = go * (Math.pow(Math.abs(PEL.n1(d * .55, 41)), 3) * 1.3 + Math.pow(Math.abs(PEL.n1(d * .55 + 2.7, 42)), 3) * .9);
    R.bike(ctx, { M: M.mul(bike, M.trs(M.id(), 0, -cob, -cob * .012, 1)), light: st.light }, { wheel: ride.wheel(t), crank: R.crankShown(t), tag: .1 * Math.sin(ph * PEL.TAU * 2 + 1) * go + .04 * PEL.n1(tq, 3), bag: .03 * Math.sin(ph * PEL.TAU * 2) * go });
    R.pelican(ctx, { M: pv, light: st.light }, p);
  };

  /* s03 : on the edge of the bed, profile, the window ahead. A small breath in, then one long breath out:
     the chest settles, the shoulders drop, the neck sinks into a deeper S, the lids come down. Then stillness. */
  // s03 timeline (seconds into the shot): the rise in, the hold at the top, the long fall out
  function poseS03(ts) {
    const b0 = T.breath[0] - PEL.CUTS[2], b1 = T.breath[1] - PEL.CUTS[2], top = b0 + .1, fall = b0 + .22;   // .3 .. 1.6
    const fallE = u => 1 - Math.pow(1 - u, 2.3);                             // the air leaves fast, then the last of it slowly
    return {
      br: key(ts, [[0, .14], [b0 - .24, .12], [top, 1, 'io'], [fall, 1], [b1, 0, fallE], [1.8, 0]]),
      // [head, neck a, neck s, neck c, len, body, drop, squash, open]
      k: key(ts, [[0, [.1, -1.38, .64, .26, 1, -.44, 0, 0, .58]], [b0 - .22, [.1, -1.38, .64, .26, 1, -.44, 0, 0, .58]],
        [top + .04, [-.04, -1.5, .52, .2, 1.045, -.52, -1.3, -.07, .64], 'io'], [fall, [-.04, -1.5, .52, .2, 1.045, -.52, -1.3, -.07, .63]],
        [b0 + .8, [.24, -1.26, .86, .34, .985, -.38, 1.2, .05, .34], 'io'], [b1 + .06, [.42, -1.12, 1.06, .42, .95, -.29, 2.3, .095, .14], 'out'], [1.8, [.42, -1.12, 1.06, .42, .95, -.29, 2.3, .095, .14]]])
    };
  }
  function bodyS03(ts, seat) {
    const A = poseS03(ts), k = A.k, p = R.pose();
    p.y = seat - 16.6 + k[6] * .5; p.body = k[5]; p.breath = A.br; p.squash = k[7];
    p.head = k[0]; p.neck = { a: k[1], s: k[2], c: k[3], len: k[4] };
    p.legN = { tx: 21, ty: seat + 21, foot: .5, spread: .35, bend: -1 }; p.legF = { tx: 16, ty: seat + 22.5, foot: .62, spread: .25, bend: -1 };
    return p;
  }
  H.s03 = function (ctx, f, cm) {
    const st = ST.s03, s = st.scale, ts = f.tsq, seat = (st.seatY - st.root[1]) / s, k = poseS03(ts).k, p = bodyS03(ts, seat);
    const view = M.mul(cm, M.trs(M.id(), st.root[0], st.root[1], 0, s));
    const settle = smooth(.5, T.breath[1] - f.sh.t0, ts), hPrev = poseS03(ts - .17).k[0];
    p.eye.open = k[8] * blink(ts, [[.06, .07, .02, .1]]); p.eye.low = lerp(.12, .3, settle);
    p.eye.lx = lerp(.55, .38, settle); p.eye.ly = lerp(-.15, .4, smooth(.55, 1.5, ts)); p.eye.pupil = 1.08; p.brow = lerp(-.2, -.6, settle);
    p.eye.hl = [-.3, -.42];
    p.drag = clamp((hPrev - k[0]) * 3.2, -.6, .6); p.crest = .08 + clamp((hPrev - k[0]) * 3, -.4, .4); p.tail = .05 * settle;
    p.scarfFlow = { wind: .1, phase: 1.2, lift: -.12 * settle };
    R.pelican(ctx, { M: view, light: st.light }, p);
    // the breath, seen: a few soft puffs of mist leave the bill in the cold room, drift forward and up, thin and go
    const emits = [.58, .74, .93, 1.15, 1.4], tq = ts;
    for (let i = 0; i < emits.length; i++) {
      const e = emits[i], u = (tq - e) / (1.05 + i * .08); if (u < 0 || u > 1) continue;
      const pe = bodyS03(e, seat), q = R.points(pe), bx = lerp(q.head[0], q.bill[0], .9), by = lerp(q.head[1], q.bill[1], .9) + 5;
      const amt = 1 - i * .12, x = bx + 22 * u * amt + 4 * u * u, y = by + 5 * u - 8 * u * u, r = (2.8 + 9.5 * Math.pow(u, .7)) * amt, a = .62 * Math.pow(1 - u, 1.25) * amt;
      const c = M.ap(view, x, y), R0 = r * s, puff = [];
      for (let j = 0; j < 14; j++) { const g = j / 14 * PEL.TAU, w = 1 + .22 * PEL.n1(j * .9 + i * 7, 31) ; puff.push([c[0] + Math.cos(g) * R0 * 1.35 * w, c[1] + Math.sin(g) * R0 * .8 * w]); }
      K.fill(ctx, puff, [214, 224, 240], { a: a * .7, wob: R0 * .12, seed: 900 + i });
      K.fill(ctx, puff.map(q2 => [c[0] + (q2[0] - c[0]) * .55 + R0 * .25, c[1] + (q2[1] - c[1]) * .55 - R0 * .1]), [238, 243, 250], { a: a * .75, wob: R0 * .1, seed: 950 + i });
      if (u < .7) K.line(ctx, puff.slice(1, 8), { seed: 970 + i, w: 1.2, col: [196, 206, 228], a: a, over: 0, wob: 1.5 });
    }
  };

  /* s05 : close on sheet no. 61. His wingtip comes in from lower left on an arc and slows; stops short (the
     hesitation); the fingertips brush the paper, rest with a little weight, slide a few px down the drawing,
     and let go one feather after another. Its shadow on the paper tells how far it is from touching. */
  H.s05 = function (ctx, f, cm) {
    const st = ST.s05, hs = st.hand.scale, ts = f.tsq, t0 = f.sh.t0, P = R.P;
    const b0 = T.brush[0] - t0, b1 = T.brush[1] - t0, b2 = T.brush[2] - t0;    // .9  1.6  2.5
    // the hand sits a little high of the touch mark so its longest feather lies along the drawn pelican's neck
    const c = [st.touch[0] / hs + 4.5, st.touch[1] / hs - 10.5];
    /* tender, not a grab: the hand comes in slowly on an arc, stops short (the hesitation), the fingertips arrive one
       after another and rest, light. Then ONE feather strokes once down the drawn neck while the others lift a hair.
       It does not slide or pull: on letting go the feathers peel off one by one and the hand lifts away from the paper. */
    const tip = key(ts, [[0, [c[0] - 62, c[1] + 58]], [.2, [c[0] - 46, c[1] + 40], 'lin'], [.55, [c[0] - 12, c[1] + 13], 'out'], [.8, [c[0] - 4.4, c[1] + 4.6], 'out'],
      [b0 - .1, [c[0] - 3.6, c[1] + 3.9], 'io'], [b0 + .1, [c[0], c[1]], 'io'], [b1, [c[0] + .05, c[1] + .12], 'io'], [b2 + .05, [c[0] + .05, c[1] + .12]],
      [b2 + .35, [c[0] - 2.4, c[1] + 2.8], 'io'], [3.4, [c[0] - 26, c[1] + 34], 'in3']]);
    const h = key(ts, [[0, 13], [.55, 7], [.8, 4.6, 'out'], [b0 - .1, 4.2], [b0 + .1, .8, 'in'], [b1, .7, 'io'], [b2, .72], [b2 + .3, 3, 'io'], [3.4, 11, 'in']]);
    const press = key(ts, [[0, 0], [b0, 0], [b0 + .15, .2, 'out'], [b1, .32, 'io'], [b2 - .1, .3], [b2 + .1, .05, 'io'], [3.4, 0]]);
    const spread = key(ts, [[0, .45], [.55, .6], [b0 - .1, .5], [b0 + .1, .8, 'out'], [b1, .9, 'io'], [b2, .88], [b2 + .4, .6, 'io'], [3.4, .45]]);
    const curl = key(ts, [[0, .4], [.55, .2], [.8, .34, 'io'], [b0 - .1, .3], [b0 + .1, .05, 'io'], [b2, .07], [b2 + .4, .34, 'io'], [3.4, .4]]);
    const dir = -1.05 + key(ts, [[0, .32], [.55, .1, 'out'], [b0 + .1, 0, 'io'], [b2, -.02], [3.4, .25, 'in']]);
    const lag = key(ts, [[0, .45], [.55, .15, 'out'], [.85, -.12, 'io'], [b0, 0, 'io'], [b2 + .1, 0], [b2 + .5, .3, 'in'], [3.4, .4]]);
    // the stroke: feather 2 turns and draws in, so its tip travels down the drawn neck, once
    const sk0 = b1 + .08, sk1 = b2 - .12, stroke = key(ts, [[0, 0], [sk0, 0], [sk1, 1, 'io'], [3.4, 1]]), others = key(ts, [[0, 0], [sk0 - .05, 0], [sk0 + .15, .3, 'io'], [sk1, .3], [sk1 + .12, 0, 'io'], [3.4, 0]]);
    const fa = [0, 0, .12 * stroke, 0], fl = [1, 1, 1 - .32 * stroke, 1];
    // the feathers arrive one after another (the longest tip first) and peel away one after another
    const arrive = [b0 + .3, b0 + .16, b0 + .05, b0 + .24];
    const lift = [0, 1, 2, 3].map(i => { const a = b2 + (3 - i) * .1, r = arrive[i]; return Math.max(key(ts, [[0, 1], [r - .14, 1], [r, 0, 'in']]), key(ts, [[0, 0], [a, 0], [a + .17, 1, 'out']]), i === 2 ? 0 : others); });
    // wrist from the fingertip; shoulder well off to the lower left
    const wx = tip[0] - Math.cos(dir) * 12.5, wy = tip[1] - Math.sin(dir) * 12.5, sh = [wx - 27, wy + 26];
    const kk = P.ik(sh[0], sh[1], wx, wy, 19, 19, -1), fa0 = Math.atan2(kk.ty - kk.ey, kk.tx - kk.ex);
    const view = { M: M.mul(cm, M.sc(hs)), light: st.light }, o = { spread, curl, press, lift, h, fa, fl, a: .3, off: [-1.1, .18] };   // low light from the right: the shadow lies to the left of the feathers, where the arm does not cover it
    R.handShadow(ctx, view, wx, wy, dir, o);
    R.wing(ctx, view, { sh, tx: wx, ty: wy, bend: -1, hand: dir - fa0, spread, curl, press, lag, lift, fa, fl });
  };

  /* s06 : coast road, extreme wide. Small, steady, a little slumped. */
  H.s06 = function (ctx, f, cm) {
    const st = ST.s06, ride = PEL.ride, x = st.bikeX(f.t), y = st.roadY(x), s = st.scale(x), tq = f.tq;
    const slope = Math.atan2(st.roadY(x + 24) - st.roadY(x - 24), 48), p = R.ridePose(), cr = R.crankShown(tq), ped = ride.pedalling(tq), g = PEL.gust(tq, x);
    p.y += Math.sin(cr * 2) * .6 * ped; p.body = -.3 + Math.sin(cr) * .03 * ped;
    p.neck = { a: -1.36, s: .72, c: .25, len: 1 }; p.head = .14 + Math.sin(cr * 2 - .9) * .03 * ped; p.eye.open = .6; p.brow = -.3;
    p.scarfFlow = scarfFlow(tq, x, 0); p.crest = .2 + g * .25; p.tail = Math.sin(cr) * .05 * ped;
    // his long shadow, laid along the road away from the low sun
    const L = 150 * s / .64, pts = [], bot = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16, sx = x - 6 - u * L, sy = st.roadY(sx) + 3 + u * 2, w = (u < .1 ? 3.5 : u < .48 ? 2.6 + 3 * Math.sin((u - .1) / .38 * Math.PI) : u < .78 ? 6.2 - (u - .48) * 6 : 4.4 * (1 - (u - .78) / .22) + .6) * s / .64; pts.push([sx, sy - w * .62]); bot.push([sx, sy + w * .38]); }
    const sh = M.pts(cm, pts.concat(bot.reverse()));
    K.fill(ctx, sh, K.graded("#6c5a78"), { a: .4, wob: 1.2, seed: 66 });
    R.rider(ctx, { M: M.mul(cm, M.trs(M.id(), x, y + 2, slope, s)), light: st.light }, p, { wheel: ride.wheel(f.t), crank: cr, tag: Math.sin(tq * 6) * .2 * ped, bag: .03 * Math.sin(cr * 2) * ped });
  };

})();
