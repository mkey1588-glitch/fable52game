/* 31-act-hero-b.js : the hero's performance, s09 to s18 (the bell, the brake, the decision, the touch,
   the scarf, the gate, the sea).
   PEL.cast.hero[shotId](ctx, f, cm) draws him (and his bicycle) for that shot.
     f.t / f.ts   true time: use for travel along the road and for wheel rotation
     f.tq / f.tsq time on twos (12 drawings a second): use for every pose value
     cm           matrix of the character plane (film px after the camera)
   Poses are held, anticipated and eased with PEL.key; holds keep breathing (moving holds). */
'use strict';
(function () {
  const { K, M, clamp, lerp, smooth, key, n1, crom, arc, TAU } = PEL, R = PEL.rig, P = R.P, ST = PEL.STAGE, T = PEL.T, H = PEL.cast.hero;
  const U = t => PEL.ride.units(t);
  function headAt(p, at, scale) { const q = R.points(p); return M.trs(M.id(), at[0] - q.head[0] * scale, at[1] - q.head[1] * scale, 0, scale); }
  const pt = (k) => [k[0], k[1]];
  // a breathing hold: slow, uneven, on twos (never a clean sine)
  const breathe = (tq, seed) => .5 + .5 * (.75 * Math.sin(tq * 1.9 + seed) + .25 * n1(tq * .9, seed + 3));
  // small living tremor (on twos)
  const tremor = (tq, seed, amp) => amp * (n1(tq * 5.3, seed) * .7 + n1(tq * 11.7, seed + 9) * .3);
  // world x of a tracking shot: if the camera owner has no camera for the shot yet, keep him on his screen mark
  function trackX(id, st, t) { return PEL.cam[id] ? st.bikeX(t) : st.bikeScreenX; }

  /* ================= s09 : the bell; he is small in the wide ================= */
  H.s09 = function (ctx, f, cm) {
    const st = ST.s09, ride = PEL.ride, tq = f.tq, ts = f.tsq, t0 = f.sh.t0, b1 = T.bell[2] - t0, b2 = T.bell[3] - t0;
    const x = st.bikeX(f.t), y = st.ground, s = st.scale, p = R.ridePose();
    const lift = key(ts, [[0, 0], [b1 + .04, 0], [b1 + .12, -.12, 'in'], [b1 + .38, 1, 'out3'], [b2, .92, 'io'], [b2 + .1, 1.05, 'io'], [3.2, 1]]);
    const see = key(ts, [[0, 0], [b2 + .1, 0], [b2 + .55, 1, 'io'], [3.2, 1]]);
    const pd = ride.pedalling(f.t);
    p.y += Math.sin(ride.crank(tq) * 2) * .5 * pd;
    p.body = lerp(-.3, -.4, lift) + see * .06 + Math.sin(ride.crank(tq)) * .025 * pd;
    p.neck = { a: lerp(-1.36, -1.52, lift) + see * .12, s: lerp(.72, .3, lift) - see * .05, c: lerp(.25, .05, lift) + see * .12, len: lerp(1, 1.06, lift) };
    p.head = lerp(.16, -.06, lift) + see * .12; p.eye.open = lerp(.55, .85, lift); p.brow = lerp(-.3, .1, lift) - see * .5;
    p.scarfFlow = { wind: .7 * (1 - .25 * see), phase: tq * 9, lift: 0 }; p.crest = .25 + key(ts, [[0, 0], [b1 + .12, 0], [b1 + .3, .45, 'out'], [b1 + .7, 0, 'io'], [3.2, 0]]) + Math.sin(tq * 7) * .06; p.tail = Math.sin(tq * 5) * .04;
    R.rider(ctx, { M: M.mul(cm, M.trs(M.id(), x, y, 0, s)), light: st.light }, p, { wheel: ride.wheel(f.t), crank: ride.crank(f.t), tag: Math.sin(tq * 6) * .2 * (1 - .5 * see) });
  };

  /* ================= s10 : he is there when it falls =================
     The last half second after the impact: the front of his bicycle, his wingtip on the grip and his long shadow
     roll in from screen left, slowing. No face: only the front wheel and fork, the bar, the hand. Placed on the
     camera he is given (the camera follows the fall), so he enters the frame wherever it is looking. */
  H.s10 = function (ctx, f, cm) {
    const st = ST.s10, s = st.scale, ride = PEL.ride, t = f.t, BK = R.BK;
    if (t < 31.42) return;
    // where the front axle sits on screen: in from the left edge, slowing toward the brake
    const ax = key(t, [[31.42, -190], [31.72, 150, 'out'], [32.0, 235, 'out']]);
    const wx = (ax - cm[4]) / cm[0] - BK.front[0] * s, wy = st.ground, view = { M: M.mul(cm, M.trs(M.id(), wx, wy, 0, s)), light: st.light };
    const bp = { wheel: ride.wheel(t), crank: ride.crank(t), pitch: 0, tag: 0 };
    P.begin(ctx, view);
    // his long shadow on the road, running ahead of him into the frame
    K.fill(ctx, M.pts(view.M, crom([[-140, .6], [-40, -1.2], [30, -1.6], [62, -.6], [70, 1], [40, 2.6], [-40, 2.8], [-140, 2.4]], 4, true)), 'rgb(60,52,66)', { a: .3, wob: 4, seed: 1010 });
    const m = P.bikeM(bp); P.drawBikeFar(m, bp); P.drawBikeMain(m, bp); P.drawBikeNear(m, bp);
    // the near wing-arm from off frame to the grip; the hand is already shifting toward the lever
    const sq = key(t, [[31.42, 0], [31.85, 0], [32.0, .25, 'io']]);
    P.drawArm({ root: m, p: { x: 0, y: 0, body: 0 } }, { mode: 'reach', sh: [4, -80], tx: BK.grip[0] + .4, ty: BK.grip[1] + .2, bend: 1, hand: .5 + sq * .3, spread: .12, curl: .9 + sq * .3, lag: key(t, [[31.42, .3], [31.8, -.05, 'io'], [32, 0]]) }, false);
    P.end();
  };

  /* ================= s11 : the brake ================= */
  H.s11 = function (ctx, f, cm) {
    const st = ST.s11, ride = PEL.ride, ts = f.tsq, tq = f.tq, t0 = f.sh.t0, b0 = T.brake[0] - t0, b1 = T.brake[1] - t0;
    const x = trackX('s11', st, f.t), s = st.scale;
    // the hand: it shifts onto the lever (anticipation), then squeezes hard as the bike bites
    const sq = key(ts, [[0, 0], [b0 - .1, 0], [b0 - .02, -.12, 'io'], [b0 + .12, .82, 'snap'], [b1 - .3, .95, 'io'], [b1, 1, 'io'], [b1 + .2, .78, 'io'], [1.8, .72]]);
    const pitch = key(ts, [[0, 0], [b0, 0], [b0 + .25, .03, 'out'], [b1 - .25, .038, 'io'], [b1, .012, 'in'], [b1 + .14, -.014, 'out'], [b1 + .3, .004, 'io'], [1.8, 0]]);
    const fwd = key(ts, [[0, 0], [b0 - .05, 0], [b0 + .05, -.15, 'io'], [b0 + .4, .75, 'out'], [b1 - .05, 1.15, 'io'], [b1 + .1, 1.3, 'out'], [b1 + .3, -.3, 'io'], [b1 + .45, .08, 'io'], [1.8, 0, 'io']]);
    const breath = key(ts, [[0, 0], [b1 + .25, 0], [b1 + .45, 1, 'io'], [1.8, .7, 'io']]);
    const down = key(ts, [[0, 0], [b1 - .2, 0], [b1 + .1, 1, 'io'], [1.8, 1]]);
    const p = R.ridePose();
    p.x += fwd * 5 + down * 3; p.y += down * 8 + fwd * 1.6 - breath * 1.4; p.body = -.3 + fwd * .26 - down * .04; p.breath = breath;
    p.neck = { a: -1.42 + fwd * .26, s: .5 - fwd * .12 + breath * .04, c: .2 + fwd * .16, len: 1 + breath * .02 }; p.head = .1 + fwd * .14; p.eye.open = .7; p.brow = -.4;
    const wind = key(ts, [[0, .62], [b0, .58], [b1, .08, 'io'], [1.8, .05]]);
    const swing = key(ts, [[0, 0], [b0 + .1, 0], [b0 + .5, -.55, 'out'], [b1, -.7, 'io'], [b1 + .22, .32, 'io'], [b1 + .44, -.08, 'io'], [1.8, 0]]);
    p.scarfFlow = { wind, phase: tq * 9 * (1 - down * .8), lift: swing };
    p.crest = .2 + swing * .5; p.tail = -swing * .12;
    p.wingN = { mode: 'reach', tx: R.BK.grip[0] + .4, ty: R.BK.grip[1] + .2, bend: 1, hand: .5 + sq * .32, spread: .12 - sq * .06, curl: .9 + sq * .55, press: Math.max(0, sq) * .35, lag: -fwd * .3 };
    // a foot goes down at the stop
    if (down > 0) { const pd = R.pedal(PEL.ride.crank(f.t), false), a = [pd[0] - 4, pd[1] - 2.6], g = [18, -3.2], lf = Math.sin(Math.PI * down) * 6; p.legN = { tx: lerp(a[0], g[0], down), ty: lerp(a[1], g[1], down) - lf, foot: lerp(.12, -.05, down) }; }
    const tag = key(ts, [[0, 0], [b0 + .08, 0], [b0 + .45, -.55, 'out'], [b1, -.65, 'io'], [b1 + .2, .45, 'io'], [b1 + .42, -.18, 'io'], [b1 + .6, .06, 'io'], [1.8, 0]]);
    const view = { M: M.mul(cm, M.trs(M.id(), x, st.ground, 0, s)), light: st.light };
    const bp = { wheel: ride.wheel(f.t), crank: ride.crank(f.t), brake: clamp(sq, 0, 1), pitch, tag };
    R.rider(ctx, view, p, bp);
    // the story of the brake, drawn over the rig's bicycle: cable pulls, caliper bites the rim, the tyre squashes
    const bite = clamp(sq, 0, 1), load = clamp(pitch / .038, -.4, 1), spin = ride.speed(f.t) > .05 ? 1 : 0;
    P.begin(ctx, view); const m = P.bikeM(bp), BK = R.BK, fc = BK.front;
    // brake cable from the lever round to the caliper; it straightens as it is pulled
    P.S(M.pts(m, crom([[14.5, -61.2], [21 + bite * 1.2, -62.4 + bite * 1.5], [28.2 - bite * .4, -56.5 + bite * .4], [31.2, -48.6]], 6)), 1101, { w: 1.5, a: .9 });
    // caliper arm from the fork crown down to the rim, the pad closing on it
    const pa = -1.92 + bite * .05, rr = BK.R - 2.6, pad = [fc[0] + Math.cos(pa) * rr, fc[1] + Math.sin(pa) * rr], piv = [31.4, -47.6];
    const arm = M.pts(m, P.tube([piv, [lerp(piv[0], pad[0], .5) - .7, lerp(piv[1], pad[1], .5)], [pad[0] - .4, pad[1] - 1.2]], 1.6, 1.1)); P.paint(arm, 'metal', 'metalSh', 1102, .3); P.O(arm, 1102, { w: 1.5 });
    const pb = M.pts(M.mul(m, M.trs(M.id(), pad[0], pad[1], pa + Math.PI / 2, 1)), [[-1.6, -.9 - bite * .5], [1.6, -.9 - bite * .5], [1.7, .7], [-1.7, .7]]);
    K.fill(ctx, pb, K.inkC(), { a: .85 });
    if (bite > .3 && spin) for (let i = 0; i < 3; i++) { const a = pa + .08 + i * .07, r1 = BK.R - 2.9; P.S(M.pts(m, [[fc[0] + Math.cos(a) * r1, fc[1] + Math.sin(a) * r1], [fc[0] + Math.cos(a + .1 + i * .02) * r1, fc[1] + Math.sin(a + .1 + i * .02) * r1]]), 1110 + i, { w: 1.3, a: .5 * bite, over: 0 }); }   // rub on the rim
    // the tyre flattens a little at its contact patch as the weight comes onto it
    const fl = .6 + .9 * Math.max(0, load), hw = 4.5 + 2.5 * Math.max(0, load);
    const bul = M.pts(m, crom([[fc[0] - hw - 1.5, -2.4], [fc[0] - hw * .5, -.4 - fl * .25], [fc[0], .1], [fc[0] + hw * .5, -.4 - fl * .25], [fc[0] + hw + 1.5, -2.4], [fc[0], -1.6]], 4, true));
    K.fill(ctx, bul, P.C('tyre'));
    P.S(M.pts(m, [[fc[0] - hw - 1.2, -.9], [fc[0], .15], [fc[0] + hw + 1.2, -.9]]), 1120, { w: 2.2, over: .5 });
    P.end();
  };

  /* ================= s12 : the decision ================= */
  const P12 = (function () { const p = R.pose(); p.neck = { a: -1.36, s: .78, c: .25, len: 1 }; p.head = .16; return p; })();
  H.s12 = function (ctx, f, cm) {
    const st = ST.s12, ts = f.tsq, tq = f.tq, t0 = f.sh.t0, dart = 34.6 - t0, br = 36.3 - t0, dc = T.decide - t0;
    const sc = Array.isArray(st.scale) ? st.scale[0] : st.scale;
    // the breath lifts the whole head: small breaths through the hold, one deep one in before the decision
    const deep = key(ts, [[0, 0], [br - .1, 0], [br + .28, 1, 'io'], [dc, .9], [dc + .6, .55, 'io'], [4.2, .35, 'io']]), bw = breathe(f.tq, 2.4);
    const V = M.mul(cm, M.mul(M.tr(0, -(bw * 7 + deep * 20)), headAt(P12, st.head, sc)));
    const p = R.pose();
    // posture: a tired S that sinks; a breath in; then he draws himself tall
    const sink = key(ts, [[0, 0], [1.6, 0], [2.4, 1, 'io'], [br, 1.1, 'io'], [br + .22, .7, 'io'], [dc, .75, 'io'], [4.2, .75]]);
    const tall = key(ts, [[0, 0], [dc, 0], [dc + .08, -.08, 'io'], [dc + .55, 1.04, 'out3'], [dc + .8, 1, 'io'], [4.2, 1]]);
    const bth = breathe(tq, 1.2) * (1 - tall * .5);
    p.neck = { a: -1.36 - tall * .1 + sink * .05, s: .78 + sink * .09 - tall * .32 + bth * .02, c: .25 + sink * .06 - tall * .1, len: 1 + tall * .03 + bth * .008 };
    p.head = .16 + sink * .2 - tall * .3 - deep * .04 + key(ts, [[0, 0], [dart - .02, 0], [dart + .1, .03, 'io'], [dart + .32, -.26, 'out'], [dart + .62, -.24], [dart + .86, .1, 'io'], [dart + 1.05, .06, 'io'], [4.2, .06]]);
    p.crest = key(ts, [[0, 0], [dart + .1, 0], [dart + .3, .2, 'out'], [dart + .7, -.05, 'io'], [dc + .1, 0], [dc + .5, -.3, 'out'], [dc + 1, .05, 'io'], [4.2, 0]]) + tremor(tq, 4, .03);
    // eyes: on the fallen one; a dart down the road to the gate, held; back; lids lower; open at the decision
    const look = key(ts, [[0, [.42, .55]], [dart - .08, [.44, .56]], [dart + .08, [.88, -.12], 'snap'], [dart + .58, [.86, -.1]], [dart + .74, [.4, .5], 'snap'], [dc, [.36, .58]], [dc + .4, [.3, .48], 'io'], [4.2, [.3, .46]]]);
    p.eye.lx = look[0]; p.eye.ly = look[1];
    let open = key(ts, [[0, .55], [dart, .55], [dart + .08, .66, 'out'], [dart + .6, .62], [dart + .78, .5, 'io'], [1.7, .48], [2.4, .06, 'io'], [br - .05, .03], [br + .2, .2, 'io'], [dc, .2], [dc + .55, .64, 'out3'], [dc + .9, .62, 'io'], [4.2, .62]]);
    // one slow blink after the decision (two drawings down, one shut, three up)
    const bl = dc + .92; if (ts >= bl && ts < bl + .5) { const d = Math.round((ts - bl) * 12); open *= [.5, .1, 0, .2, .5, .78][Math.min(d, 5)]; }
    p.eye.open = open; p.eye.low = .16 + sink * .1 - tall * .1; p.eye.pupil = lerp(1.08, .96, tall); p.eye.hl = [-.34 + .05 * p.eye.lx, -.4];
    p.brow = key(ts, [[0, -.45], [dart - .05, -.45], [dart + .1, -.62, 'snap'], [dart + .6, -.6], [1.6, -.55, 'io'], [2.4, -1, 'io'], [dc, -1.05], [dc + .1, -1.1, 'io'], [dc + .5, .42, 'out3'], [dc + .8, .34, 'io'], [4.2, .34]]);
    p.scarfFlow = { wind: .12, phase: tq * 2, lift: 0 };
    // one swallow before he decides: the pouch tightens, the throat moves
    const sw = key(ts, [[0, 0], [2.0, 0], [2.12, 1, 'io'], [2.26, -.5, 'io'], [2.42, 0, 'io'], [4.2, 0]]);
    p.pouch = .2 * sink - sw * .5; p.neck.len += sw * .012; p.head += sw * .03;
    R.head(ctx, { M: V, light: st.light }, p);
  };

  /* ================= kneeling and standing (built from the rig's own legs and arms) ================= */
  // kneel space: origin at the kneel mark on the ground, units = rig units
  function kneelPose() {
    const p = R.pose(); p.x = 0; p.y = -26; p.body = .1;
    p.legN = { tx: -7, ty: -1.2, foot: 0 }; p.legF = { tx: -11, ty: -1.4, foot: 0 };
    p.neck = { a: -.82, s: .42, c: .32, len: 1 }; p.head = .55;
    p.wingN = { mode: 'reach', tx: 26, ty: -5, bend: 1, hand: .25, spread: .35, curl: .25 }; p.wingF = { mode: 'reach', tx: 21, ty: -7, bend: 1, hand: .2, spread: .3, curl: .3 };
    p.eye.open = .62; p.eye.lx = .45; p.eye.ly = .55; p.brow = -.5; return p;
  }

  /* ================= s13 : kickstand, off the bicycle, two steps, he kneels ================= */
  H.s13 = function (ctx, f, cm) {
    const st = ST.s13, ts = f.tsq, tq = f.tq, t0 = f.sh.t0, kk = T.kick - t0, k1 = T.kneel[1] - t0, s = st.scale, BK = R.BK;
    const KM = M.mul(cm, M.trs(M.id(), st.kneel[0], st.ground, 0, s)), BX = (st.bike[0] - st.kneel[0]) / s, light = st.light;
    const SW = .62, PL = .95, REL = 1.04, HS = 1.75, KN = 2.0;      // swing starts, far foot planted, grip let go, steps end, kneel starts
    // the bicycle leans a few degrees onto its stand while he pulls his leg over, and rocks back when he lets go
    const bl = key(ts, [[0, 0], [SW - .04, 0], [.79, -.04, 'io'], [PL, -.03, 'io'], [REL + .06, .008, 'io'], [REL + .24, 0, 'io'], [3.4, 0]]);
    const kf = [BK.kick[0] + Math.cos(1.8) * 17.4, 0];
    const BM = M.mul(cm, M.mul(M.trs(M.id(), st.bike[0], st.ground, 0, s), M.mul(M.tr(kf[0], 0), M.mul(M.rot(bl), M.tr(-kf[0], 0)))));
    const bp = { wheel: PEL.ride.wheel(f.t), crank: PEL.ride.crank(f.t), kick: key(ts, [[0, 0], [kk - .12, 0], [kk, 1, 'snap'], [3.4, 1]]) };
    bp.pitch = key(ts, [[0, 0], [kk, 0], [kk + .06, -.008, 'out'], [kk + .2, .003, 'io'], [SW, 0], [PL, .004], [PL + .08, -.006, 'io'], [PL + .2, 0, 'io'], [3.4, 0]]);
    bp.tag = key(ts, [[0, 0], [kk, 0], [kk + .1, .3, 'out'], [kk + .3, -.12, 'io'], [.8, .25, 'io'], [1.1, -.1, 'io'], [1.4, 0, 'io'], [3.4, 0]]);
    const look = (p, k) => { p.eye.lx = .5; p.eye.ly = .35 + k * .25; p.eye.open = .62 + tremor(tq, 7, .02); p.brow = -.45 - k * .15; };
    const bth = breathe(tq, 2);
    const scarfLift = key(ts, [[0, 0], [kk, 0], [kk + .1, .15], [kk + .4, 0], [.79, .18, 'io'], [1.1, -.06, 'io'], [1.4, .03, 'io'], [KN + .2, .05], [k1 - .3, -.1, 'io'], [k1 + .05, .07, 'io'], [k1 + .3, -.03, 'io'], [3.4, 0]]);
    if (ts < SW) {
      // astride, slid forward off the saddle, near foot on the ground; the foot flicks the stand down
      const p = R.ridePose(), up = key(ts, [[0, 0], [.48, 0], [SW, .5, 'io']]);
      p.x = 2 + up * 3; p.y = -60 - up * 1.5; p.body = -.25 + up * .08;
      // the choice, in the body: he looks up the road to the gate (head lifts, a held beat), then down at the small one
      const gate = key(ts, [[0, .2], [.06, 1, 'out'], [.26, 1], [.38, 0, 'io'], [SW, 0]]);
      p.neck = { a: -1.12 - gate * .32 + bth * .02, s: .55 - gate * .2, c: .3 - gate * .15, len: 1 + gate * .04 }; p.head = .32 - gate * .42; look(p, 0);
      p.eye.lx = lerp(.5, .85, gate); p.eye.ly = lerp(.35, -.2, gate); p.brow = lerp(-.45, -.15, gate); p.eye.open = .62 + gate * .1;
      const foot = key(ts, [[0, [18, -3.2]], [kk - .28, [18, -3.2]], [kk - .14, [5, -9], 'io'], [kk - .02, [-3, -4], 'in'], [kk + .04, [-2.4, -2.6], 'out'], [kk + .2, [14, -3.2], 'io'], [SW, [16, -3.2]]]);
      p.legN = { tx: foot[0], ty: foot[1], foot: key(ts, [[0, -.05], [kk - .14, .3], [kk, -.2, 'in'], [kk + .2, -.05], [SW, 0]]) };
      p.scarfFlow = { wind: .1, phase: tq * 2, lift: scarfLift };
      R.rider(ctx, { M: BM, light }, p, bp); return;
    }
    if (ts < REL) {
      // the dismount: weight onto the down foot, the far leg swung back over the saddle and rear wheel on an arc,
      // planted beside it; the far wing lets go first, the near wing keeps the grip until he is standing
      const p = R.pose();
      p.x = key(ts, [[SW, 3.5], [.79, 7, 'io'], [PL, 12, 'io'], [REL, 13]]); p.y = key(ts, [[SW, -61.5], [.79, -64, 'out'], [PL, -54.5, 'io'], [REL, -53.2, 'out']]);
      p.body = key(ts, [[SW, -.2], [.79, .08, 'io'], [PL, -.18, 'io'], [REL, -.28, 'io']]);
      p.neck = { a: key(ts, [[SW, -1.12], [.79, -.98, 'io'], [REL, -1.15, 'io']]), s: .55, c: .3, len: 1 }; p.head = .34; look(p, 0);
      p.legN = { tx: 16, ty: -3.2, foot: 0 };
      const fa = key(ts, [[SW, [2, -22]], [.70, [-14, -48], 'io'], [.79, [-30, -64], 'io'], [.87, [-18, -40], 'io'], [PL, [6, -3.2], 'in'], [REL, [6, -3.2]]]);
      p.legF = { tx: fa[0], ty: fa[1], foot: key(ts, [[SW, .2], [.79, -.6], [PL, .1, 'in']]) };
      const gN = { mode: 'reach', tx: BK.grip[0] + .4, ty: BK.grip[1], bend: 1, hand: .5, spread: .12, curl: .9 };
      const gF = key(ts, [[SW, [BK.grip[0] + 1.6, BK.grip[1] - 1]], [.72, [BK.grip[0] + 1.6, BK.grip[1] - 1]], [.86, [p.x + 18, p.y - 2], 'io'], [REL, [p.x + 12, p.y + 12], 'io']]);
      p.wingN = gN; p.wingF = { mode: 'reach', tx: gF[0], ty: gF[1], bend: 1, hand: .3, spread: .35, curl: .3, lag: key(ts, [[.72, 0], [.86, .3, 'out'], [REL, -.1, 'io']]) };
      p.tail = key(ts, [[SW, 0], [.79, .3, 'io'], [PL, -.15, 'io'], [REL, .05, 'io']]); p.crest = key(ts, [[SW, 0], [.79, -.2, 'io'], [PL, .2, 'io'], [REL, 0, 'io']]);
      p.scarfFlow = { wind: .1, phase: tq * 2, lift: scarfLift };
      const crossed = ts >= .83;
      P.begin(ctx, { M: BM, light }); const m = P.bikeM(bp), V = P.view(); V.M = m; const k = P.solve(p);
      P.drawBikeFar(m, bp); if (!crossed) P.drawLeg(k, p.legF, true); P.drawArm(k, p.wingF, true);
      P.drawBikeMain(m, bp); P.drawTail(k); P.drawBody(k); P.drawNeck(k); P.drawScarf(k); P.drawHead(k);
      P.drawBag(m, bp); P.drawBikeNear(m, bp); P.drawLeg(k, p.legN, false); if (crossed) P.drawLeg(k, p.legF, false); P.drawArm(k, p.wingN, false);
      P.end(); return;
    }
    // off the bicycle: it stands on its stand behind him
    R.bike(ctx, { M: BM, light }, bp);
    // three steps with weight, a hesitation over the small one, then the kneel (anticipation up, knees fold, tail fans)
    const nearX = key(ts, [[REL, BX + 16], [1.22, BX + 16], [1.4, -44, 'io'], [1.58, -44], [HS, -8, 'io'], [3.4, -8]]), farX = key(ts, [[REL, BX + 6], [1.22, -74, 'io'], [1.4, -74], [1.58, -20, 'io'], [3.4, -20]]);
    const sw = (a, b) => ts > a && ts < b ? Math.sin(Math.PI * (ts - a) / (b - a)) : 0, swN = sw(1.22, 1.4) + sw(1.58, HS) * .8, swF = sw(REL, 1.22) + sw(1.4, 1.58);
    const heel = key(ts, [[0, 0], [HS, 0], [HS + .1, 1, 'io'], [KN, 1], [KN + .14, 0, 'io']]);     // standing over it, weight back on his heels
    const rx = key(ts, [[REL, BX + 13], [1.22, -86, 'io'], [1.4, -62, 'io'], [1.58, -36, 'io'], [HS, -14, 'io'], [KN, -11, 'io'], [k1, -6, 'io'], [3.4, -6]]) - heel * 2.2;
    const contact = Math.max(0, 1 - Math.min(Math.abs(ts - 1.22), Math.abs(ts - 1.4), Math.abs(ts - 1.58), Math.abs(ts - HS)) / .08);
    const kn = key(ts, [[0, 0], [KN, 0], [KN + .14, -.08, 'io'], [k1 - .25, .96, 'io'], [k1, 1, 'out'], [3.4, 1]]);
    const hes = key(ts, [[0, 0], [HS, 0], [HS + .1, 1, 'io'], [KN + .1, 1], [k1, 0, 'io']]);   // the beat standing over it
    const kp = kneelPose();
    const p = R.pose();
    p.x = rx; p.y = lerp(-53.2 - (1 - contact) * 1.2 + contact * 1 + hes * bth * .5, kp.y, Math.max(0, kn)) - Math.min(0, kn) * 18 + (kn >= 1 ? bth * .4 : 0);
    p.body = lerp(-.28 + contact * .04 + hes * .1 - heel * .16, kp.body, Math.max(0, kn)) + Math.min(0, kn) * 1.2;
    const fl = (x, w, lift) => ({ tx: x, ty: -3.2 - w * lift, foot: .1 - w * .5 }), kw = clamp(kn, 0, 1);
    const lN = fl(nearX, swN, 8), lF = fl(farX, swF, 7);
    p.legN = { tx: lerp(lN.tx, rx + kp.legN.tx, kw), ty: lerp(lN.ty, kp.legN.ty, kw), foot: lerp(lN.foot, 0, kw) };
    p.legF = { tx: lerp(lF.tx, rx + kp.legF.tx, kw), ty: lerp(lF.ty, kp.legF.ty, kw), foot: lerp(lF.foot, 0, kw) };
    // arms: the near hand leaves the grip last and swings into the walk; at the hesitation they come a little forward; then to the ground
    const step = ts < 1.22 ? -swF : ts < 1.4 ? swN : ts < 1.58 ? -swF : swN;
    const arm = (sw2, side) => ({ mode: 'reach', tx: rx + 8 + sw2 * 6 * side + hes * 6, ty: p.y + 14 - Math.abs(sw2) * 1.5 - hes * 3, bend: 1, hand: .3, spread: .3, curl: .35, lag: -sw2 * .3 * side });
    let aN = arm(step, 1); const rel = key(ts, [[REL, 0], [REL + .16, 1, 'out']]);
    if (rel < 1) { const g = [BX + BK.grip[0] + 4, BK.grip[1]]; aN = Object.assign({}, aN, { tx: lerp(g[0], aN.tx, rel), ty: lerp(g[1], aN.ty, rel), lag: lerp(0, .35, rel) }); }
    const aF = arm(step, -1), kA = key(ts, [[0, 0], [KN + .14, 0], [k1 - .1, 1, 'io'], [3.4, 1]]);
    const ka = (a, b) => ({ mode: 'reach', tx: lerp(a.tx, rx + b.tx, kA), ty: lerp(a.ty, b.ty, kA), bend: 1, hand: lerp(a.hand, b.hand, kA), spread: lerp(a.spread, b.spread, kA), curl: lerp(a.curl, b.curl, kA), lag: lerp(a.lag, 0, kA) + key(ts, [[0, 0], [k1 - .1, 0], [k1 + .1, .3, 'out'], [k1 + .4, 0, 'io'], [3.4, 0]]) });
    p.wingN = ka(aN, kp.wingN); p.wingF = ka(aF, kp.wingF);
    p.neck = { a: lerp(-1.15 + hes * .28, kp.neck.a, kw) + (kn < 0 ? kn * .6 : 0), s: lerp(.5 + hes * .1, kp.neck.s, kw), c: lerp(.3 + hes * .1, kp.neck.c, kw) + contact * .04, len: 1 + bth * .006 };
    p.head = lerp(.32 + hes * .3, kp.head, kw) + contact * .03; look(p, Math.max(kw, hes));
    p.tail = key(ts, [[0, 0], [KN + .14, -.1], [k1 - .3, .38, 'io'], [k1 + .1, .1, 'io'], [k1 + .35, .2, 'io'], [3.4, .16]]) + contact * .06;
    p.crest = key(ts, [[0, 0], [KN + .14, .05], [k1 - .2, -.3, 'io'], [k1 + .15, .12, 'io'], [3.4, 0]]) + contact * .08;
    p.scarfFlow = { wind: .08, phase: tq * 2, lift: scarfLift };
    R.pelican(ctx, { M: KM, light }, p);
  };

  /* ================= a bespoke wingtip (close-ups) =================
     All in the units of matrix Vm (call between P.begin/P.end). o: {
       W:[x,y] root of the primaries (the wrist), a: direction the feathers point, spread (-.3 together .. 1 fanned),
       bend (+ tips lift away from the surface side, - droop toward it), press 0..1 (flatten, broaden),
       surf: x -> y of the surface under the hand (units, y down) or null, drape 0..1 (lay along it),
       El, Sh: elbow and shoulder of the forearm (or null), lag: covert follow-through (rad),
       lens, wid, shadow: { h, light, a } (drawn first, only over what is already painted), seed } */
  function featherLine(R0, a, L, b, surf, drape, prog) {
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, C = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14; let x = R0[0] + ca * L * t + nx * L * b * t * t, y = R0[1] + sa * L * t + ny * L * b * t * t;
      if (surf) { const ys = surf(x); if (ys != null) { if (y > ys) y = ys; else if (drape > 0) y = lerp(y, ys, drape * smooth(.04, .42, t) * (prog == null ? 1 : clamp((prog - t) / .22, 0, 1))); } }
      C.push([x, y]);
    }
    return C;
  }
  function featherPoly(C, wid) {
    const n = C.length, A = [], B = []; let L = 0; const acc = [0]; for (let i = 1; i < n; i++) { L += Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]); acc.push(L); }
    const cap = Math.min(.5, wid * .95 / L);
    for (let i = 0; i < n; i++) {
      const a = C[i > 0 ? i - 1 : 0], b = C[i < n - 1 ? i + 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const t = acc[i] / L, g = t > 1 - cap ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 1 + cap) / cap, 2))) : 1;
      const hw = wid * .5 * Math.pow(Math.min(1, t / .14 + .15), .5) * (1 - .22 * Math.pow(t, 1.5)) * g;
      A.push([C[i][0] - ty * hw, C[i][1] + tx * hw]); B.push([C[i][0] + ty * hw, C[i][1] - tx * hw]);
    }
    // round the tip with a few points between the two sides
    const e = C[n - 1], d = [C[n - 1][0] - C[n - 2][0], C[n - 1][1] - C[n - 2][1]], dl = Math.hypot(d[0], d[1]) || 1, r = wid * .08;
    return A.concat([[e[0] + d[0] / dl * r, e[1] + d[1] / dl * r]], B.reverse());
  }
  function wingtip(Vm, o) {
    const { paint, O, S, leaf } = P, ctxX = P.ctx();
    const n = 5, lens = o.lens || [15.5, 17.5, 19, 18, 16], wid = (o.wid || 6.4) * (1 + (o.press || 0) * .16), sp = o.spread || 0, a0 = o.a, W = o.W, seed = o.seed || 1400;
    const px = -Math.sin(a0), py = Math.cos(a0), F = [];
    for (let i = 0; i < n; i++) {
      const k = i - 2, a = a0 + k * (.045 + sp * .095) - (o.press || 0) * k * .012, R0 = [W[0] + px * k * 1.55 - Math.cos(a0) * Math.abs(k) * .7, W[1] + py * k * 1.55 - Math.sin(a0) * Math.abs(k) * .7];
      const C = featherLine(R0, a + (o.fo ? o.fo[i] : 0), lens[i] * (1 - (o.press || 0) * .03), (o.bend || 0) + k * .008 + (o.fb ? o.fb[i] : 0), o.surf, o.drape || 0, o.prog);
      F.push({ C, P: featherPoly(C, wid * (i === 2 ? 1.04 : 1)), i });
    }
    if (o.shadow && o.shadow.a > .005) {   // the hand's shade on what lies under it
      const sh = o.shadow, off = [-sh.light[0] * sh.h * .9, -sh.light[1] * sh.h * .9 + .4];
      ctxX.save(); ctxX.globalCompositeOperation = 'source-atop';
      for (const q of F) { K.fill(ctxX, M.pts(Vm, q.P.map(v => [v[0] + off[0], v[1] + off[1]])), 'rgb(66,48,76)', { a: sh.a, wob: 3, seed: seed + q.i }); }
      ctxX.restore();
    }
    // the forearm, from the shoulder (off frame) to the wrist; its wrist end is hidden under the coverts
    if (o.Sh) {
      const ex = o.El[0] - o.Sh[0], ey = o.El[1] - o.Sh[1], el2 = Math.hypot(ex, ey) || 1, nx = ey / el2, ny = -ex / el2;   // nx,ny: the upper side of the upper arm
      const bulge = o.upper ? [lerp(o.Sh[0], o.El[0], .5) + nx * 1.8, lerp(o.Sh[1], o.El[1], .5) + ny * 1.8] : null;
      const Cn = crom(bulge ? [o.Sh, bulge, o.El, [lerp(o.El[0], W[0], .6), lerp(o.El[1], W[1], .6)], W] : [o.Sh, o.El, [lerp(o.El[0], W[0], .6), lerp(o.El[1], W[1], .6)], W], 6), A = P.tube(Cn, (o.armW || [11, 6.6])[0], (o.armW || [11, 6.6])[1]), hn = A.length / 2, Q = M.pts(Vm, A);
      paint(Q, 'feather', 'featherSh', seed + 20, 1.4); S(Q.slice(0, hn - 2), seed + 21, { w: 2.6, g: 1, t0: .1, t1: .35 }); S(Q.slice(hn + 2), seed + 22, { w: 1.9, t0: .3, t1: .2 });
      if (o.upper) {
        // a soft rounded shoulder, then the upper arm dressed in rows of broad overlapping coverts that get smaller toward the elbow
        const r0 = (o.armW || [11])[0] * .62, sh = []; for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; sh.push([o.Sh[0] + Math.cos(t) * r0 * (1 + .08 * Math.sin(t * 3)), o.Sh[1] + Math.sin(t) * r0 * .9]); }
        const SQ = M.pts(Vm, crom(sh, 3, true)); paint(SQ, 'feather', 'featherSh', seed + 25, 1.2); S(SQ.slice(4, 30), seed + 26, { w: 2.4, g: 1 });
        const da = Math.atan2(ey, ex), n = Math.max(4, Math.round(el2 / 4.4));
        for (let j = n - 1; j >= 0; j--) for (let row = 0; row < 3; row++) {
          const t = (j + (row % 2) * .5) / n, w = lerp(1, .55, t), off = (row - 1) * 3.4 * w + 1.2, r = [lerp(o.Sh[0], o.El[0], t) + nx * off, lerp(o.Sh[1], o.El[1], t) + ny * off];
          const len = lerp(12, 7, t) * (row === 1 ? 1 : .86), a = da + (row - 1) * -.12 + (o.lag || 0) * t * .5;
          const L = M.pts(M.mul(Vm, M.trs(M.id(), r[0], r[1], a, 1)), leaf(len, lerp(6, 3.8, t), (row - 1) * -.05, true));
          paint(L, 'feather', 'featherSh', seed + 120 + j * 3 + row, .5); O(L, seed + 120 + j * 3 + row, { w: 1.7, a: .85 });
        }
      }
    }
    // primaries: the ones on the far side of the hand first, so they shingle down onto the neck
    for (let j = n - 1; j >= 0; j--) {
      const q = F[j], Q = M.pts(Vm, q.P), C = q.C, L = C.length;
      paint(Q, 'feather', 'featherSh', seed + 30 + q.i, .3); O(Q, seed + 30 + q.i, { w: 2.1 });
      const sh = C.slice(1, L - 2).map((v, m) => [v[0] + px * .35, v[1] + py * .35]);
      S(M.pts(Vm, sh), seed + 40 + q.i, { w: 1.3, a: .5, over: 0 });                     // the shaft
      for (let b = 0; b < 4; b++) {                                                       // a few barbs
        const m = 3 + b * 2 + (q.i % 2), c0 = C[m], c1 = C[m + 1], tx = c1[0] - c0[0], ty = c1[1] - c0[1], tl = Math.hypot(tx, ty) || 1, sg = b % 2 ? 1 : -1;
        const nx2 = -ty / tl * sg, ny2 = tx / tl * sg, w2 = wid * .34;
        S(M.pts(Vm, [[c0[0] + nx2 * .8, c0[1] + ny2 * .8], [c0[0] + nx2 * w2 + tx / tl * 1.4, c0[1] + ny2 * w2 + ty / tl * 1.4]]), seed + 50 + q.i * 7 + b, { w: 1, a: .32, over: 0 });
      }
    }
    // coverts: overlapping feathers that taper back up the forearm (the ones nearer the shoulder lie on top)
    if (o.Sh) {
      const ux = o.El[0] - W[0], uy = o.El[1] - W[1], ul = Math.hypot(ux, uy) || 1, lag = o.lag || 0;
      const rows = o.rows || 2, ni = o.ncov || (o.rows ? 6 : 5);
      for (let i = ni - 1; i >= 0; i--) for (let row = 0; row < rows; row++) {
        const d = 2.6 + i * (o.covSp || (o.rows ? 3.3 : 3)) + row * 1.5, off = (row === 1 ? 1.9 : row === 2 ? -3.6 : -1.4) - i * .2, r = [W[0] + ux / ul * d + px * off, W[1] + uy / ul * d + py * off];
        const len = Math.max(4.2, (row ? 7 : 8.2) - i * (o.ncov ? .35 : .8)), a = a0 + .06 - i * .03 + lag * (1 + i * .3) + (row ? .1 : -.02);
        const Q = M.pts(M.mul(Vm, M.trs(M.id(), r[0], r[1], a, 1)), leaf(len, Math.max(2.4, (row ? 3.4 : 4.2) - i * (o.ncov ? .12 : .3)), -.05, false));
        paint(Q, 'feather', 'featherSh', seed + 70 + row * 9 + i, .25); O(Q, seed + 70 + row * 9 + i, { w: 1.7, a: .85 });
        S(M.pts(M.mul(Vm, M.trs(M.id(), r[0], r[1], a, 1)), [[1, 0], [len * .45, -.15], [len * .8, -.5]]), seed + 90 + row * 9 + i, { w: 1, a: .35, over: 0 });
      }
    }
  }

  /* ================= s14 : THE TOUCH ================= */
  // the top of the small one's neck under his hand, in film px (the same solve the misfit owner draws, with its dent)
  function s14NeckTop(fl, dentAmt, c, sk) {
    sk = sk || 0;
    // the small one's neck, solved as the misfit owner solves it (pose, hunch, flinch drop, dent under the hand)
    const F = Math.max(0, fl), nk = { a: -.22 + fl * .11 + .06 * sk, s: .74 + fl * .08, c: 0, len: 1 - F * .05, k: .55, ku: .46 }, body = .16 + fl * .03 + F * .12 + .05 * sk, sc = ST.s14.small.scale, rt = ST.s14.small.root;
    const nb = P.rot(17, -12, body), N = 12, Ln = 40 * nk.len, sp = [[nb[0] - 3, nb[1] + 5], [nb[0], nb[1]]]; let x = nb[0], y = nb[1];
    for (let k = 1; k <= N; k++) { const u = (k - .5) / N, th = nk.a - nk.s * Math.cos(Math.PI * u) + nk.c * u + nk.k * smooth(nk.ku - .09, nk.ku + .09, u); x += Math.cos(th) * Ln / N; y += Math.sin(th) * Ln / N; sp.push([x, y]); }
    const n = sp.length, top = [], dy0 = fl * 9 + 10 * sk, dp = [c[0], c[1] + dy0], hx = 1 + .05 * F, hy = 1 - .07 * F;
    for (let i = 0; i < n; i++) {
      const a = sp[i > 0 ? i - 1 : 0], b = sp[i < n - 1 ? i + 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const h = lerp(13, 7.4, Math.pow(i / (n - 1), .8)) * .5, ux = sp[i][0] + ty * h, uy = sp[i][1] - tx * h;
      const q = [rt[0] + sc * ux * hx, rt[1] + dy0 + sc * (17 + (uy - 17) * hy)];
      const dd = Math.hypot(q[0] - dp[0], q[1] - dp[1]), rr = 8 * sc, g = Math.exp(-dd * dd / (rr * rr));
      q[1] += dentAmt * sc * g; top.push(q);
    }
    return top;
  }
  function surfOf(top, hs, lift) {   // x (hand units) -> y (hand units) of the surface; extrapolated past its ends
    const T2 = top.map(q => [q[0] / hs, q[1] / hs - lift]);
    return function (x) {
      let i = 0; while (i < T2.length - 2 && T2[i + 1][0] < x) i++;
      const a = T2[i], b = T2[i + 1], u = (x - a[0]) / ((b[0] - a[0]) || 1e-3);
      if (x < T2[0][0]) return T2[0][1] + (x - T2[0][0]) * (T2[1][1] - T2[0][1]) / ((T2[1][0] - T2[0][0]) || 1e-3) * .7;
      return lerp(a[1], b[1], clamp(u, 0, 1.5));
    };
  }
  /* s14, a close two-shot. At the top of the shot his wing is folded at his side: only his bowed head, neck and
     the top of his shoulder are in frame at left. The reach is the event: the wing unfolds and travels across the
     frame on an arc, feathers dragging; it hovers over the nape; retreats (fingers closing) and holds; commits; lands
     with weight and goes down with the neck; the feathers bend and fan one after another. A beat after the flinch his
     head comes down toward it and his lids lower. Then a moving hold: breath, one feather re-settling, the lean. */
  const P14 = (function () { const p = R.pose(); p.neck = { a: -1.5, s: .4, c: .5, len: 1 }; p.head = .55; p.body = .32; return p; })();
  const hh = (i, k) => PEL.h2(i * 7 + 3, k);          // fixed per-feather variety
  // the arm of an open wing, drawn as a person draws one: secondaries hanging off the forearm's trailing edge, the
  // bone line, then coverts in irregular rows (bigger at the shoulder, smaller toward the wrist), never two alike
  function wingArm(Vm, sh, el, wr, o) {
    const { paint, O, S, leaf } = P, seed = o.seed || 1600, rf = o.ruffle || 0, tq = o.tq || 0, lag = o.lag || 0;
    const fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]), ua = Math.atan2(el[1] - sh[1], el[0] - sh[0]);
    // secondaries: long, soft, hanging from the forearm, longest near the elbow
    for (let i = 7; i >= 0; i--) {
      const t = .06 + i * .12, r = [lerp(el[0], wr[0], t), lerp(el[1], wr[1], t)], len = (15 - i * .9) * (.84 + .3 * hh(i, 1)), sg = Math.cos(fa) >= 0 ? 1 : -1;
      const a = fa + Math.PI - sg * (.78 - i * .035) + (hh(i, 2) - .5) * .16 + lag * (1 - t) * .6 + rf * .14 * n1(tq * 9 + i, seed + i);
      const L = M.pts(M.mul(Vm, M.trs(M.id(), r[0], r[1], a, 1)), leaf(len, 4.6 + hh(i, 3) * 1.4, (hh(i, 4) - .5) * .12 + rf * .05, true));
      paint(L, 'feather', 'featherSh', seed + i, .35); O(L, seed + i, { w: 1.6, a: .8 });
      S(M.pts(M.mul(Vm, M.trs(M.id(), r[0], r[1], a, 1)), [[1.2, 0], [len * .5, 0], [len * .85, .2]]), seed + 20 + i, { w: 1, a: .3, over: 0 });
    }
    // the limb itself: a soft shoulder, a fleshy upper arm, the elbow, the forearm tapering to the wrist
    const mid = [lerp(sh[0], el[0], .5) + Math.cos(ua - Math.PI / 2) * 1.6, lerp(sh[1], el[1], .5) + Math.sin(ua - Math.PI / 2) * 1.6];
    const Cn = crom([sh, mid, el, [lerp(el[0], wr[0], .55), lerp(el[1], wr[1], .55)], wr], 6), A = P.tube(Cn, 11, 5.4), hn = A.length / 2, Q = M.pts(Vm, A);
    paint(Q, 'feather', 'featherSh', seed + 40, 1.3); S(Q.slice(2, hn - 1), seed + 41, { w: 2.5, g: 1, t0: .15, t1: .3 }); S(Q.slice(hn + 1, A.length - 3), seed + 42, { w: 1.9, t0: .3, t1: .2 });
    // coverts: three loose rows along the whole limb, from the wrist back to the shoulder (nearer the body lies on top)
    const path = crom([wr, [lerp(el[0], wr[0], .5), lerp(el[1], wr[1], .5)], el, mid, sh], 6), PL = PEL.plen(path), Rs = PEL.resample(path, 1);
    const at = (d) => { const k = clamp(Math.round(d / PL * (Rs.length - 1)), 0, Rs.length - 1), a = Rs[Math.max(0, k - 1)], b = Rs[Math.min(Rs.length - 1, k + 1)]; return [Rs[k], Math.atan2(a[1] - b[1], a[0] - b[0])]; };
    let n = 0;
    for (let row = 2; row >= 0; row--) for (let k = 0, NK = [13, 10, 8][row]; k < NK; k++) {
      const u = clamp((k + .35 + row * .22 + (hh(n, 5) - .5) * .3) / NK, .02, .97), d = u * PL, [q, dirToWrist] = at(d), nx = Math.cos(dirToWrist + Math.PI / 2), ny = Math.sin(dirToWrist + Math.PI / 2), side = Math.cos(dirToWrist) >= 0 ? -1 : 1;
      const off = side * (row - .8) * (2.6 + u * 1.6) + (hh(n, 6) - .5) * 1.2, r = [q[0] + nx * off, q[1] + ny * off];
      const len = (5 + u * 6.5 + row * 1.6) * (.8 + .4 * hh(n, 7)), wd = (2.6 + u * 2.4 + row * .5) * (.85 + .3 * hh(n, 8));
      const a = dirToWrist + side * (.12 + row * .1) + (hh(n, 9) - .5) * .3 + rf * .2 * n1(tq * 8 + n * .7, seed + n) + lag * u * .4;
      const L = M.pts(M.mul(Vm, M.trs(M.id(), r[0], r[1], a, 1)), leaf(len, wd, (hh(n, 10) - .5) * .16, hh(n, 11) > .5));
      paint(L, 'feather', 'featherSh', seed + 60 + n, .3); O(L, seed + 60 + n, { w: 1.5 + row * .15, a: .75 + hh(n, 12) * .2 });
      n++;
    }
  }
  H.s14 = function (ctx, f, cm) {
    const st = ST.s14, ts = f.tsq, tq = f.tq, t0 = f.sh.t0, flinch = st.flinch(ts), sink = st.sink ? st.sink(ts) : 0;
    const con = T.contact - t0, fl1 = T.flinch[1] - t0, l0 = T.lean[0] - t0, l1 = T.lean[1] - t0;
    const R0 = .3, R1 = 1.4, H0 = 1.52, H1 = 1.82, D0 = 2.02;       // reach; hover; retreat; held; commit
    const c = st.contact, U = st.hand.scale, hero = st.hero || { scale: 11, head: [300, 240] };
    const Vm = M.mul(cm, M.sc(U)), bth = breathe(tq, 9);
    /* ---- his body: bowed head, neck, scarf, the top of the shoulder ---- */
    const F = Math.max(0, flinch), stay = key(ts, [[0, 0], [fl1, 0], [fl1 + .5, 1, 'io'], [5.8, 1]]), lean = key(ts, [[0, 0], [l0, 0], [l1, 1, 'io'], [5.8, 1]]);
    const out = key(ts, [[0, 0], [l0 + .1, 0], [l0 + .45, 1, 'io'], [l1 + .3, -.2, 'io'], [5.8, 0, 'io']]);
    const startle = key(ts, [[0, 0], [con + .12, 0], [con + .22, 1, 'snap'], [fl1 + .3, .35, 'io'], [l0, .15], [l1, 0, 'io'], [5.8, 0]]);
    const reach = key(ts, [[0, 0], [R0, 0], [R1, 1, 'io'], [5.8, 1]]);
    const p = R.pose(); p.body = P14.body + reach * .05 + lean * .03; p.breath = .3 + bth * .4;
    p.neck = { a: P14.neck.a + reach * .08 + startle * .05 + stay * .25 + lean * .1, s: P14.neck.s - stay * .14, c: P14.neck.c + stay * .26, len: 1 + stay * .12 + bth * .006 };
    p.head = P14.head - startle * .1 + stay * .1 + lean * .06 + out * .03;
    const look = key(ts, [[0, [.88, .1]], [R0, [.6, .45], 'io'], [.85, [.75, -.2], 'io'], [R1, [.8, -.3], 'io'], [H0, [.92, .12], 'snap'], [H1, [.72, -.4], 'snap'], [D0 + .1, [.92, .1], 'snap'], [D0 + .4, [.75, -.3], 'snap'], [con + .4, [.82, -.1]], [l0, [.9, .12], 'io'], [5.8, [.9, .14]]]);
    p.eye.lx = look[0]; p.eye.ly = look[1];
    let open = key(ts, [[0, .5], [R0, .6, 'io'], [R1, .64], [con - .1, .66], [con + .12, .64], [con + .22, .9, 'snap'], [fl1 + .3, .7, 'io'], [fl1 + .6, .5, 'io'], [l1, .3, 'io'], [5.8, .32]]);
    const bl = H1 + .02; if (ts >= bl && ts < bl + .42) { const d = Math.round((ts - bl) * 12); open *= [.45, .05, .3, .7, .9][Math.min(d, 4)]; }
    p.eye.open = open; p.eye.low = .18 + stay * .12; p.eye.pupil = lerp(1.05, 1.2, startle); p.eye.hl = [-.32, -.4];
    p.brow = key(ts, [[0, -.55], [R1, -.7, 'io'], [H1, -.9, 'io'], [con, -.92], [con + .22, -1, 'snap'], [fl1 + .3, -.85], [l1, -.1, 'io'], [5.8, -.08]]);
    p.crest = key(ts, [[0, 0], [R0, 0], [R0 + .3, -.2, 'io'], [R1, .1, 'io'], [con + .12, 0], [con + .22, -.25, 'snap'], [con + .5, .1, 'io'], [con + .8, 0, 'io'], [5.8, 0]]) + tremor(tq, 23, .03);
    p.pouch = out * .2; p.scarfFlow = { wind: .06, phase: tq * 2, lift: key(ts, [[R0, 0], [R0 + .4, .2, 'io'], [R1, -.05, 'io'], [5.8, 0]]) };
    const q0 = R.points(P14), root = [hero.head[0] / U - q0.head[0], hero.head[1] / U - q0.head[1]];
    // his head comes down toward it after it stays (about 35 px and a tilt); the breath lifts him
    p.x = root[0] + stay * 2 + lean * 1.5; p.y = root[1] + stay * 2 + lean * 1.5 - startle * .7 - bth * .25 + out * .4;
    p.wingN = { mode: 'none' };
    P.begin(ctx, { M: Vm, light: st.light });
    const sk = P.solve(p);
    P.drawTail(sk); P.drawBody(sk); P.drawNeck(sk); P.drawScarf(sk); P.drawHead(sk);
    const shoulder = [p.x + P.rot(11, -7, p.body)[0], p.y + P.rot(11, -7, p.body)[1]];
    /* ---- his wing ---- */
    // wrist path (units): folded at his side; up and out on an arc; across; over the nape; back and up; down to it
    const top = s14NeckTop(flinch, ts > con ? 2.2 * sink : 0, c, sink);
    const surf = surfOf(top, U, .5);
    const nape = [c[0] / U - 19, 0]; nape[1] = surf(nape[0]) - 1.1;
    const fold = [p.x + 1, p.y + 5], hov = [nape[0] - 1, nape[1] - 5], ret = [nape[0] - 7, nape[1] - 11.5];
    const WP = [[0, fold], [R0, fold], [R0 + .32, [p.x + 28, p.y - 12], 'io'], [R0 + .72, [lerp(p.x, hov[0], .66), hov[1] + 3], 'io'], [R1, hov, 'out'],
      [H0, [hov[0] + .4, hov[1] - .3], 'io'], [H0 + .26, ret, 'out'], [H1, [ret[0] - .4, ret[1] - .2], 'io'], [D0, [ret[0] + .3, ret[1] + .4], 'io'], [con - .3, [nape[0] - .6, nape[1] - 4.5], 'io'], [con, nape, 'in'], [5.8, nape]];
    const wp = key(ts, WP), wpPrev = key(ts - 1 / 12, WP), vx = wp[0] - wpPrev[0], vy = wp[1] - wpPrev[1], spd = Math.hypot(vx, vy);
    const tr = key(ts, [[0, 0], [R1 - .1, 0], [R1, 1, 'io'], [D0, .8], [con - .15, .3, 'io'], [con, 0], [5.8, 0]]);
    let wx = wp[0] + tremor(tq, 41, .55 * tr), wy = wp[1] + tremor(tq, 57, .45 * tr);
    // contact: the hand goes down with the neck and recovers; the lean of the small one pushes it up a little
    if (ts >= con) { const sf = surf(wx) - 1.1; wy = sf + key(ts, [[con, 0], [con + .1, .7, 'out'], [con + .28, -.15, 'io'], [con + .45, 0, 'io'], [5.8, 0]]) - bth * .22; }
    const ruffle = clamp(spd / 3, 0, 1) * key(ts, [[0, 1], [con, 1], [con + .3, 0]]);
    const a0 = key(ts, [[0, Math.PI - .15], [R0, Math.PI - .15], [R0 + .32, 2.0, 'io'], [R0 + .72, .7, 'io'], [R1, .18, 'out'], [H0 + .26, -.05, 'io'], [D0, -.02], [con, .2, 'io'], [5.8, .22]]) - clamp(vy * .04, -.15, .15);
    const fan = key(ts, [[0, -.25], [R0, -.3], [R0 + .5, .1, 'io'], [R1, .4, 'out'], [H0, .35], [H0 + .26, -.35, 'io'], [D0, -.28], [con - .14, .35, 'io'], [con + .3, .55, 'out'], [l0, .52], [l1, .8, 'io'], [5.8, .82]]);
    const press = key(ts, [[0, 0], [con, 0], [con + .12, .55, 'out'], [con + .3, .38, 'io'], [fl1, .4], [l0, .5, 'io'], [l1, .9, 'io'], [5.8, .9]]);
    const bend = key(ts, [[0, 0], [R1, .04, 'io'], [H0 + .26, -.08, 'io'], [D0, -.06], [con - .12, .06, 'io'], [5.8, .06]]) + clamp(vy * .03, -.1, .1);
    const drape = key(ts, [[0, 0], [con - .06, 0], [con + .1, 1, 'out'], [5.8, 1]]), prog = key(ts, [[0, 0], [con - .06, 0], [con + .26, 1.35, 'io'], [5.8, 1.35]]);
    // per feather: a little life in the hover; the fan after contact runs one feather after another; one re-settles in the hold
    const fo = [], fb = [], live = key(ts, [[0, 0], [R1, 1], [D0, 1], [con, 0], [5.8, 0]]);
    for (let i = 0; i < 5; i++) {
      const lag = clamp((ts - con - i * .05) / .14, 0, 1), resettle = i === 3 ? key(ts, [[0, 0], [l1 + .25, 0], [l1 + .4, .12, 'io'], [l1 + .62, -.03, 'io'], [l1 + .8, 0, 'io'], [5.8, 0]]) : 0;
      fo.push(live * .05 * n1(tq * 1.9 + i * .7, 300 + i) + (i - 2) * .03 * lag + ruffle * .1 * n1(tq * 7 + i, 340 + i) + resettle);
      fb.push(live * .035 * n1(tq * 1.4 + i, 320 + i) + ruffle * .06 * n1(tq * 6 + i, 360 + i) - resettle * .5);
    }
    const lagW = clamp(-vx * .05, -.25, .25) + key(ts, [[0, 0], [con, 0], [con + .12, -.12, 'out'], [con + .4, .04, 'io'], [con + .7, 0, 'io']]);
    const ext = reach;    // the elbow opens as the wing unfolds
    const sh = [shoulder[0] - bth * .1, shoulder[1] - bth * .3];
    const kk = P.ik(sh[0], sh[1], wx, wy, 40, 46, 1), foldEl = [p.x - 19, p.y + 7], ek = smooth(R0, R0 + .45, ts);
    const el = [lerp(foldEl[0], kk.ex, ek), lerp(foldEl[1], kk.ey, ek)]; if (ek >= 1) { wx = kk.tx; wy = kk.ty; }
    wingtip(Vm, { W: [wx, wy], a: a0, spread: fan, bend, press, surf: ts > con - .3 ? surf : null, drape, prog, fo, fb, lens: [16.5, 19, 20.5, 18, 15],
      shadow: { h: Math.max(0, nape[1] - wy) + .5, light: st.light, a: ts > R1 ? .28 * clamp(1 - (nape[1] - wy) / 9, 0, 1) : 0 }, seed: 1400 });
    wingArm(Vm, sh, el, [wx, wy], { seed: 1600, ruffle, tq, lag: lagW });
    P.end();
  };

  /* ================= s15 : the scarf ================= */
  function ribbon(V, pts, w0, w1, seed, twist, fold) {
    twist = twist || 0;
    // a loose scarf: a soft ribbon in the scarf's own two colours, pencilled like the rest
    const C = crom(pts, 4), n = C.length, A = [], B = [];
    for (let i = 0; i < n; i++) { const a = C[i > 0 ? i - 1 : 0], b = C[i < n - 1 ? i + 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const u = i / (n - 1), w = lerp(w0, w1, u) * (1 - .1 * Math.sin(u * 9 + seed)) * (1 - twist * .45 * Math.pow(Math.abs(Math.sin(u * 5.2 + seed * .3)), 3)) * .5; A.push([C[i][0] - ty * w, C[i][1] + tx * w]); B.push([C[i][0] + ty * w, C[i][1] - tx * w]); }
    const Q = M.pts(V, A.concat(B.reverse()));
    P.paint(Q, 'scarf', 'scarfSh', seed, 1.1); P.O(Q, seed, { w: 2 });
    if (n > 8) P.S(M.pts(V, C.slice(2, n - 2).map((q, i) => [q[0] + .6, q[1] + .5])), seed + 1, { w: 1.2, a: .35, over: 0 });   // a fold down its length
  }
  const add = (N, d) => [N[0] + d[0], N[1] + d[1]];
  H.s15 = function (ctx, f, cm) {
    const st = ST.s15, ts = f.tsq, tq = f.tq, t0 = f.sh.t0, s = st.scale, light = st.light;
    const o0 = T.scarfOff[0] - t0, o1 = T.scarfOff[1] - t0, w1 = T.wrap[1] - t0, on = T.scarfOn - t0;
    const KM = M.mul(cm, M.trs(M.id(), st.kneel[0], st.ground, 0, s)), S = [(st.scarfAt[0] - st.kneel[0]) / s, (st.scarfAt[1] - st.ground) / s];
    const p = kneelPose(), bth = breathe(tq, 5);
    // the reach: he leans out over his knees toward the small one, and back again
    const lean = key(ts, [[0, 0], [o1 - .1, 0], [o1 + .1, -.06, 'io'], [w1 - .55, 1, 'io'], [on + .02, 1], [2.2, .9, 'io']]);
    p.x = lean * 13; p.y = -26 - lean * 1.5 + bth * .3; p.body = .1 + lean * .24;
    p.neck = { a: lerp(-1.3, -1.62, lean) + key(ts, [[0, 0], [o0, 0], [o0 + .2, -.25, 'io'], [o1, -.18], [o1 + .3, 0, 'io'], [2.2, 0]]), s: lerp(.5, .66, lean), c: lerp(.25, .05, lean), len: 1 + bth * .005 };
    p.head = lerp(1.15, 1.6, lean) + key(ts, [[0, 0], [o0 + .1, 0], [o0 + .3, .25, 'io'], [o1, .2], [o1 + .3, 0, 'io'], [2.2, 0]]);
    p.eye.lx = key(ts, [[0, .45], [o0, .3, 'io'], [o1, .4], [1.2, .6, 'io'], [2.2, .6]]); p.eye.ly = key(ts, [[0, .5], [o0 + .1, .85, 'io'], [o1, .6], [1.2, .45, 'io'], [2.2, .5]]);
    p.eye.open = key(ts, [[0, .62], [o0 + .1, .5], [o1, .58], [w1, .55], [2.2, .5]]); p.brow = key(ts, [[0, -.5], [o1, -.62], [w1, -.4, 'io'], [2.2, -.55]]);
    // the scarf on his neck until it comes away; then it is a loose ribbon in his hands
    p.legN = { tx: -7, ty: -1.2, foot: 0 }; p.legF = { tx: -11, ty: -1.4, foot: 0 };
    const OFF = o0 + .26;
    P.begin(ctx, { M: KM, light }); const sk = P.solve(p); P.end();
    const sp = sk.sp, N = [p.x + (sp[3][0] + sp[4][0]) / 2, p.y + (sp[3][1] + sp[4][1]) / 2];
    p.scarf = ts < OFF ? 1 : 0;
    p.scarfFlow = { wind: .12, phase: tq * 2, lift: key(ts, [[0, 0], [o0, 0], [OFF, .5, 'io']]) };
    // ribbon states (9 points). A: loose on the neck; A2: the front end pulled up and out in an arc; B: off, held
    // between both hands; C: carried over the small one's neck; D: wrapped (as the small one will wear it).
    const A = [[-8.5, 15], [-7, 9.5], [-5.4, 4.2], [-2.6, 2.4], [1, 3.4], [4.6, 3], [6.4, 5.2], [6.8, 10], [6.2, 14.6]].map(d => add(N, d));
    const A2 = [[-6.6, 11], [-5.4, 6.4], [-4, 2.6], [-.6, 1.6], [3.6, 1], [8, -1.8], [12.4, -5.6], [16.4, -8.4], [20, -10]].map(d => add(N, d));
    const B = [[3, 1.5], [5.4, 7], [8.6, 11.6], [12.6, 14.2], [17, 14.8], [21.2, 13.2], [24.6, 10], [27.2, 6], [29, 1.6]].map(d => add(N, d));
    const C = [[-17, 5], [-14, 9.4], [-10.4, 11.8], [-6.4, 11.4], [-3, 8.6], [-1, 4.4], [.2, .4], [-.6, -2.8], [-3, -4.6]].map(d => add(S, d));
    const D = [[-8, 12.6], [-6.6, 8], [-4.8, 3.6], [-3.6, .6], [0, -.2], [3.8, .8], [4.6, 3], [2, 4.8], [-2.6, 4.2]].map(d => add(S, d));
    const flat = a => a.flatMap(q => q), unflat = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
    // cloth: the held ends go where the hands take them; the middle lags behind them, sags, and settles after
    const KS = [[OFF, flat(A)], [o0 + .45, flat(A2), 'io'], [o1, flat(B), 'io'], [o1 + .12, flat(B), 'io'], [w1 - .55, flat(C), 'io'], [w1 - .04, flat(D), 'io'], [2.2, flat(D)]];
    const slack = key(ts, [[OFF, 0], [o0 + .45, .6], [o1, 2.6, 'io'], [w1 - .55, 2, 'io'], [w1 - .1, .2, 'io'], [2.2, 0]]);
    const held = ts < w1 - .3 ? 1 : 0, rib = [];
    for (let j = 0; j < 9; j++) {
      const mid = Math.sin(Math.PI * j / 8), lagj = held ? .11 * mid : .06 * (j / 8), k = key(Math.max(OFF, ts - lagj), KS);
      const st0 = ts - (w1 - .04), wob = st0 > 0 ? .9 * Math.exp(-st0 * 5) * Math.sin(st0 * 17) * (.3 + .7 * Math.abs(4 - j) / 4) : 0;
      rib.push([k[j * 2], k[j * 2 + 1] + slack * mid + wob]);
    }
    // hands: to the neck; the near hand draws the end out in an arc; both carry it across; they wrap, linger, withdraw
    const handN = key(ts, [[0, [25, -9]], [o0 - .02, [25, -9]], [OFF, add(N, [3, 3.6]), 'io'], [o0 + .45, add(N, [14, -1]), 'io'], [o1, add(N, [27, -1]), 'io'], [o1 + .12, add(N, [27.4, -1.2])], [w1 - .55, add(S, [-4, 9]), 'io'], [w1 - .1, add(S, [-6, 4]), 'io'], [on + .04, add(S, [-6.5, 4.4])], [2.2, add(S, [-13, 9]), 'io']]);
    const handF = key(ts, [[0, [21, -7]], [o0 + .02, [21, -7]], [OFF + .04, add(N, [-1.8, 1.2]), 'io'], [o0 + .45, add(N, [-1, 2]), 'io'], [o1, add(N, [-1.5, -1.5]), 'io'], [w1 - .55, add(S, [-20, 2]), 'io'], [w1 - .1, add(S, [-10, -2]), 'io'], [on + .04, add(S, [-10.4, -1.6])], [2.2, add(S, [-15, 2]), 'io']]);
    const grip = key(ts, [[0, 0], [o0, 0], [OFF, 1, 'io'], [w1, 1], [on + .04, .6, 'io'], [2.2, .2]]);
    const lagN = key(ts, [[0, 0], [o0 + .3, .25], [o0 + .5, -.2, 'io'], [o1 + .1, .1, 'io'], [w1 - .5, .3, 'io'], [w1 - .2, -.15, 'io'], [2.2, .25, 'io']]);
    const dN = Math.atan2(handN[1] - p.y, handN[0] - p.x), dF = Math.atan2(handF[1] - p.y, handF[0] - p.x);
    p.wingN = { mode: 'reach', tx: handN[0] - Math.cos(dN) * 3, ty: handN[1] - Math.sin(dN) * 3, bend: 1, hand: .35 + grip * .25, spread: lerp(.35, .18, grip), curl: lerp(.25, .85, grip), press: grip * .1, lag: lagN };
    p.wingF = { mode: 'reach', tx: handF[0] - Math.cos(dF) * 3, ty: handF[1] - Math.sin(dF) * 3, bend: 1, hand: .3 + grip * .2, spread: lerp(.3, .16, grip), curl: lerp(.3, .8, grip), lag: lagN * .7 };
    p.tail = key(ts, [[0, .16], [w1 - .5, .32, 'io'], [2.2, .22, 'io']]); p.crest = key(ts, [[0, 0], [o1, .2, 'io'], [w1 - .5, -.25, 'io'], [2.2, 0, 'io']]);
    // the ribbon hangs from his hands behind the near wing, in front of his body
    // draw with the rig's parts: far wing and leg, body, neck, head; then the ribbon; then the near wing over it
    P.begin(ctx, { M: KM, light }); const k = P.solve(p);
    P.drawArm(k, p.wingF, true); P.drawLeg(k, p.legF, true); P.drawTail(k); P.drawBody(k); P.drawLeg(k, p.legN, false);
    P.drawNeck(k); P.drawScarf(k); P.drawHead(k);
    P.drawArm(k, p.wingN, false);
    if (ts >= OFF && ts < on) { ribbon(KM, rib, 4.2, 4.8, 1501, 1); const fk = key(ts, [[w1 - .4, 0], [w1 - .05, 1, 'io']]); if (fk > .05) { P.begin(ctx, { M: KM, light }); P.S(M.pts(KM, crom([add(rib[3], [-.4, -.6]), add(rib[4], [0, .2]), add(rib[5], [.3, -.4])], 4)), 1590, { w: 1.3, a: .55 * fk, over: 0 }); P.S(M.pts(KM, [add(rib[2], [.6, -.2]), add(rib[3], [.4, 1.2])]), 1591, { w: 1.2, a: .45 * fk, over: 0 }); P.end(); } }
    P.end();
  };

  /* ================= s16 : his eye, wet ================= */
  H.s16 = function (ctx, f, cm) {
    const st = ST.s16, ts = f.tsq, tq = f.tq, t0 = f.sh.t0, w0 = T.wet[0] - t0, w1 = T.wet[1] - t0, d = f.d;
    const p = R.pose(); p.scarf = 0; p.neck = { a: -1.42, s: .5, c: .22, len: 1 }; p.head = .1;
    const V = M.mul(cm, headAt(p, st.head, st.scale));
    // the tear line wells; one long blink (two drawings closing, two shut, opening slower); it clears; he looks up and ahead
    const di = Math.round(ts * 12), shut = [1, 1, 1, 1, 1, 1, 1, .55, .15, 0, 0, .22, .45, .68, .84][Math.min(di, 14)], squeeze = di === 10 ? 1 : 0;
    const after = di >= 11;
    p.eye.wet = after ? .2 : key(ts, [[0, 0], [w0 + .05, .04], [.4, .8, 'io'], [.55, 1, 'out'], [2, 1]]);
    if (shut < 1) p.eye.wet *= after ? shut * shut : shut * .25;     // the tear line goes under the lid as it closes; it never shows as a shape
    p.eye.low = after ? .14 : key(ts, [[0, .1], [.55, .3, 'io'], [2, .3]]);
    p.eye.open = (after ? .82 : key(ts, [[0, .64], [w1, .6, 'io'], [2, .6]])) * shut;
    p.eye.lx = after ? .36 : .2 + tremor(tq, 3, .03); p.eye.ly = after ? -.32 : .22;
    p.eye.pupil = after ? .98 : key(ts, [[0, 1.02], [w1, 1.14, 'io'], [2, 1.14]]);
    p.eye.hl = [-.32 + .05 * p.eye.lx, -.4];
    p.brow = squeeze ? -.95 : after ? -.15 : key(ts, [[0, -.45], [w1, -.75, 'io'], [2, -.75]]);
    p.head += after ? -.025 : 0; p.crest = tremor(tq, 6, .03);
    R.head(ctx, { M: V, light: st.light }, p);
  };

  /* ================= s17 : over the shoulder =================
     A back view built here from the rig's parts: we are behind him and a little to his left. Units: rig units from
     the head mark at STAGE.s17.back.scale. Depth order: frame and bar, his far wing-arm, neck, the two shoulder
     masses (far, then near), the near wing-arm, the head. */
  H.s17 = function (ctx, f, cm) {
    const st = ST.s17, ts = f.tsq, tq = f.tq, t0 = f.sh.t0, g0 = T.gateLook[0] - t0, g1 = T.gateLook[1] - t0, b0 = T.bars[0] - t0, b1 = T.bars[1] - t0;
    const sc = st.back.scale, hx = st.back.head[0], hy = st.back.head[1], light = st.light;
    // he looks at the gate; a beat where it goes out of him (head and shoulders sag); he straightens; the head turns
    // away with intent; the hands turn the bar; the body leans into the turn and he rides out
    const sag = key(ts, [[0, 0], [g1 - .05, 0], [g1 + .45, 1, 'io'], [b0 - .02, 1.05], [b0 + .2, -.25, 'out'], [b0 + .42, 0, 'io'], [4.2, 0]]);
    const turn = key(ts, [[0, 0], [g0, 0], [g0 + .08, -.06, 'io'], [g0 + .75, 1, 'io'], [g1, 1.06, 'io'], [b0 - .02, .9, 'io'], [b0 + .12, .92], [b0 + .4, -.9, 'io'], [b0 + .55, -1.04, 'io'], [4.2, -1, 'io']]);
    const low = key(ts, [[0, 0], [g1 - .1, 0], [g1 + .45, 1.3, 'io'], [b0 - .02, 1.35], [b0 + .2, .1, 'out'], [b0 + .4, .2, 'io'], [4.2, .3]]);
    const bar = key(ts, [[0, 0], [b0 + .2, 0], [b0 + .32, .07, 'io'], [b1, -1, 'io'], [b1 + .2, -1.08, 'io'], [4.2, -1.02, 'io']]);
    const crk = PEL.ride.crank(f.t), pd = PEL.ride.pedalling(f.t);
    // two pedal strokes as he rides away: the body rocks from side to side over them
    const ph = key(ts, [[0, 0], [b0 + .35, 0], [4.2, Math.PI * 4, 'in']]), rock = Math.sin(ph) * smooth(b0 + .35, b0 + .7, ts);
    const lean = key(ts, [[0, 0], [b0 + .4, 0], [b1 + .1, -.1, 'io'], [4.2, -.14, 'io']]) + rock * .11;
    const go = Math.max(0, U(f.t) - U(53.6)) * sc * .62;
    const bth = breathe(tq, 11) + sag * 1.5 - Math.abs(rock) * .8, lagS = key(ts, [[0, 0], [b0 + .1, 0], [b0 + .45, .14, 'io'], [b1 + .1, -.1, 'io'], [4.2, 0, 'io']]);
    const piv = [hx + 60, 1300], W = M.mul(cm, M.mul(M.trs(M.id(), piv[0] - go, piv[1] + go * .04, lean, 1), M.tr(-piv[0], -piv[1])));
    const Bm = M.trs(W, hx, hy, 0, sc);
    const hd = [(turn * 8 - low * 4) / sc + bar * .5 - rock * .9, (low * 26 + sag * 40 + bth * 2.2 - turn * 2) / sc];
    const Hm = M.trs(Bm, hd[0], hd[1], -turn * .04 - low * .04, 1);
    P.begin(ctx, { M: Bm, light });
    const { paint, O, S, tube, leaf } = P;
    // the bicycle's front end from behind: top tube running away to the stem; a slim swept bar; grips; levers
    const bc = [(st.bars.c[0] - hx) / sc, (st.bars.c[1] - hy) / sc], bh = st.bars.half / sc, ba = bar * .24, fs = 1 - Math.abs(bar) * .12;
    const gL = [bc[0] - Math.cos(ba) * bh * fs, bc[1] - Math.sin(ba) * bh * fs + Math.max(0, -bar) * 1.5], gR = [bc[0] + Math.cos(ba) * bh * fs, bc[1] + Math.sin(ba) * bh * fs];
    const stem = [bc[0] + bar * .8, bc[1] - 3.2];
    const sm = M.pts(Bm, tube([[stem[0], stem[1] + 1.6], [stem[0] + .2, stem[1] - 1.6]], 2.6, 2.2)); paint(sm, 'metal', 'metalSh', 1701, .3); O(sm, 1701, { w: 1.6 });
    const sweep = (g, sg) => crom([stem, [lerp(stem[0], g[0], .45), lerp(stem[1], g[1], .45) - .6], [lerp(stem[0], g[0], .82), lerp(stem[1], g[1], .82) + .1], g], 6);
    for (const [g, sg, sd] of [[gL, -1, 1702], [gR, 1, 1704]]) {
      const Q = M.pts(Bm, tube(sweep(g, sg), 1.5, 1.3)); paint(Q, 'metal', 'metalSh', sd, .25); O(Q, sd, { w: 1.6 });
      S(M.pts(Bm, crom([[g[0] - sg * 3.4, g[1] - .6], [g[0] - sg * 4.4, g[1] - 3.2], [g[0] - sg * 3.6, g[1] - 5.4]], 4)), sd + 1, { w: 1.8 });   // brake lever, reaching forward
      const gp = M.pts(Bm, tube([[g[0] - sg * 1.6, g[1] - sg * Math.sin(ba) * 1.6], [g[0] + sg * 3.4, g[1] + sg * Math.sin(ba) * 3.4]], 3.2, 3)); paint(gp, 'tyre', null, sd + 2, 0); O(gp, sd + 2, { w: 1.7 });
    }
    const sw = 1 + bth * .012 + sag * .11, lx = lean * 6, hunch = low * .6 + sag * 5 - turn * .2, ey = q => 45.6 - (45.6 - q) * (1 - .1 * sag);
    const bt = clamp(-bar, 0, 1.1);     // how far the bicycle has swung: its side comes into view under him
    if (bt > .05) {
      const rw = M.pts(Bm, tube(arc(lx + 8 * bt, 55, 2 + 13 * bt, 11, -Math.PI * .95, -Math.PI * .05, 16), 2.4, 2.4)); paint(rw, 'tyre', null, 1708, 0); O(rw, 1708, { w: 1.7 });
      const bg = M.pts(Bm, crom([[lx + 6 * bt, 39.5], [lx + 17 * bt, 39], [lx + 18 * bt, 47.5], [lx + 6.6 * bt, 48]], 3, true)); paint(bg, 'bag', 'bagSh', 1709, .4); O(bg, 1709, { w: 1.8 });
    }
    // under him: the top arc of the rear tyre seen end-on, the back of the saddle
    const ty = M.pts(Bm, tube(crom([[lx + .3, 56], [lx + .1, 49.5], [lx, 46.6]], 4), 2.6, 2.2)); paint(ty, 'tyre', null, 1710, 0); O(ty, 1710, { w: 1.7 });
    const sd = M.pts(Bm, crom([[lx - 5.4, 45.6], [lx, 44.2], [lx + 5.4, 45.6], [lx + 4.6, 47.6], [lx, 48.4], [lx - 4.6, 47.6]], 4, true)); paint(sd, 'leather', 'leatherSh', 1711, .3); O(sd, 1711, { w: 1.8 });
    // a fan of tail feathers at the bottom of the egg
    const tf = key(ts, [[0, 0], [b0 + .2, 0], [b1, .18, 'io'], [4.2, .1, 'io']]);
    for (let i = 0; i < 5; i++) { const k = i - 2, a = Math.PI / 2 + k * .26 - tf, m = M.trs(Bm, lx + k * 1.5, 42.6, a, 1), L = M.pts(m, leaf(7.2 - Math.abs(k) * .6, 3.4, k * .02, true)); paint(L, 'feather', 'featherSh', 1712 + i, .3); O(L, 1712 + i, { w: 1.7 }); }
    // wing-arms: from the sides of the egg, low; slim, a few coverts; elbow, then down and forward to the grips
    const armTo = (shp, g, sg, seed) => {
      const wr = [g[0] - sg * .4, g[1] + 1.2], el = [shp[0] + sg * 4.6, lerp(shp[1], wr[1], .45) + .6];
      const A = M.pts(Bm, tube(crom([shp, el, wr], 6), 5, 3.4)), hn = A.length / 2; paint(A, 'feather', 'featherSh', seed, .7);
      S(A.slice(2, hn), seed + 1, { w: 2, g: 1 }); S(A.slice(hn, A.length - 2), seed + 2, { w: 1.8 });
      const fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
      for (let i = 0; i < 3; i++) { const t = .2 + i * .25, q = [lerp(el[0], wr[0], t), lerp(el[1], wr[1], t) + 1.2], m = M.trs(Bm, q[0], q[1], Math.PI / 2 + sg * .5 + lagS * sg, 1), L = M.pts(m, leaf(4.4 - i * .6, 2.2, sg * .08)); paint(L, 'feather', 'featherSh', seed + 10 + i, .2); O(L, seed + 10 + i, { w: 1.4 }); }
      wingtip(Bm, { W: [wr[0], wr[1] + .3], a: -Math.PI / 2 + ba * .6 - sg * .14, spread: .35, bend: sg * .05, lens: [4.4, 5.2, 5.6, 5.3, 4.6], wid: 2.8, seed: seed + 30 });
    };
    armTo([14.6 * sw + lx, 33], gR, 1, 1740); armTo([-15.6 * sw + lx, 33.5], gL, -1, 1730);
    // the neck: slim, a slight S even from behind, thinner than the head; it goes in behind the top of the egg
    const nb = [lx * .7 + .4, ey(20.4 + hunch) + 4], nm = [lerp(hd[0], nb[0], .5) + 1.4, lerp(hd[1] + 5, nb[1], .5)];
    const NC = crom([[hd[0], hd[1] + 4], [lerp(hd[0], nm[0], .5) - .8, lerp(hd[1] + 4, nm[1], .5)], nm, [lerp(nm[0], nb[0], .5) - .6, lerp(nm[1], nb[1], .5)], nb], 5);
    const nk = M.pts(Bm, tube(NC, 5.6, 7.2)), nh = nk.length / 2; paint(nk, 'feather', 'featherSh', 1750, .5); S(nk.slice(1, nh - 1), 1751, { w: 2.2, g: 1 }); S(nk.slice(nh + 1), 1752, { w: 2.1 });
    for (let i = 1; i < 4; i++) { const q = NC[Math.round(i * (NC.length - 1) / 4)]; S(M.pts(Bm, crom([[q[0] - 1.4, q[1] - .5], [q[0], q[1] + .4], [q[0] + 1.4, q[1] - .4]], 3)), 1753 + i, { w: 1.1, a: .4, over: 0 }); }
    // the body: one egg, narrow at the top where the neck goes in, widest low down, sitting on the saddle
    const egg = M.pts(Bm, crom([[0, 20.4 + hunch], [5.4, 21.6 + hunch * .6], [10.6, 26], [14.6, 32.6], [16.4, 38], [14.4, 42.6], [7.6, 45], [0, 45.6], [-7.8, 45], [-15, 42.6], [-17.2, 38], [-15.6, 32.4], [-11.2, 25.8], [-5.6, 21.5 + hunch * .6]].map(q => [q[0] * sw + lx, ey(q[1])]), 6, true));
    paint(egg, 'feather', 'featherSh', 1760, 2.2); O(egg, 1760, { w: 2.6, parts: 3 });
    // a soft seam of feathers down the middle of the back, and scallop rows that follow the egg's curve
    S(M.pts(Bm, crom([[lx + .4, 24], [lx + .9, 31], [lx + .3, 38], [lx + .6, 43]], 4)), 1768, { w: 1.3, a: .45, over: 0, t0: .4, t1: .4 });
    for (let r = 0; r < 4; r++) { const y = 27.5 + r * 4.3, hw = [9, 12.6, 14.4, 13.4][r], n = 3 + r; for (let k = 0; k < n * 2; k++) {
      const u = (k + .5) / (n * 2), x = lerp(-hw, hw, u) + lx, yy = y + Math.pow(Math.abs(u - .5) * 2, 2) * -2.4 * (r < 2 ? 1 : .6) + (k % 2) * .4;
      S(M.pts(Bm, arc(x, yy, 1.5, 1.05, .3, Math.PI - .3, 6)), 1770 + r * 20 + k, { w: 1.1, a: .36, over: 0 }); } }
    P.end();
    // the head from behind: the back of the skull (no face), crest, nape tufts; the far half of the bill past the cheek
    P.begin(ctx, { M: Hm, light });
    const tq2 = clamp(turn, -1, 1.1), bang = .17 + low * .22, bl = 12 + tq2 * 4.5, bx0 = 5.6 + tq2 * 1.2, by0 = 1.2 + low * .6;
    const tip = [bx0 + Math.cos(bang) * bl, by0 + Math.sin(bang) * bl];
    if (bl > 3) {
      const pouch = M.pts(Hm, crom([[bx0 - 1, by0 + 1.4], [lerp(bx0, tip[0], .5), lerp(by0, tip[1], .5) + 2.6], [tip[0] - 1.6, tip[1] + .9], [lerp(bx0, tip[0], .5), lerp(by0, tip[1], .5) + .9], [bx0 - .6, by0 + .2]], 4, true));
      paint(pouch, 'pouch', 'pouchSh', 1781, .3); O(pouch, 1781, { w: 1.7 });
      const bill = M.pts(Hm, crom([[bx0 - 1, by0 - 2.1], [lerp(bx0, tip[0], .5), lerp(by0, tip[1], .5) - 1.2], [tip[0] - .4, tip[1] - .5], [tip[0] + .4, tip[1] + .5], [tip[0] - .5, tip[1] + 1], [lerp(bx0, tip[0], .5), lerp(by0, tip[1], .5) + .4], [bx0 - 1, by0 + .8]], 4, true));
      paint(bill, 'bill', 'billSh', 1780, .35); O(bill, 1780, { w: 2 });
    }
    if (tq2 > .25) { const e = M.pts(Hm, crom([[5.6, -4.4], [7.1 + tq2 * .5, -3.8], [7.4 + tq2 * .6, -1.4], [6.4, -.6], [5.5, -2.2]], 4, true)); paint(e, 'skin', 'skinSh', 1782, .2); S(e.slice(3, 14), 1782, { w: 1.3, a: .6 * clamp((tq2 - .25) * 3, 0, 1), over: 0 }); }
    const skull = M.pts(Hm, crom([[-6.8, 2.6], [-7.6, -2.6], [-5.6, -7.2], [-.6, -9.2], [4.6, -8], [7.4, -3.8], [7.2, 1.6], [4.6, 5.8], [-.4, 7.4], [-4.8, 6.4]], 6, true));
    paint(skull, 'feather', 'featherSh', 1785, .9); O(skull, 1785, { w: 2.5, parts: 3 });
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * .45, r0 = 4.6 + (i % 2) * 1.2; S(M.pts(Hm, crom([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a + .1) * (r0 + 1), Math.sin(a + .1) * (r0 + 1) + .4], [Math.cos(a + .3) * r0, Math.sin(a + .3) * r0 + .3]], 3)), 1786 + i, { w: 1.2, a: .38, over: 0 }); }
    if (0) for (let i = 0; i < 2; i++) { const sg = i ? 1 : -1, m = M.trs(Hm, sg * 3.6, 5.4, Math.PI / 2 - sg * .55, 1), L = M.pts(m, leaf(3.4, 2.6, sg * .1)); paint(L, 'feather', 'featherSh', 1792 + i, .2); S(L.slice(1, 11), 1792 + i, { w: 1.5 }); }
    const cr = key(ts, [[0, 0], [g0 + .1, 0], [g0 + .5, .26, 'io'], [g0 + 1, -.06, 'io'], [g1 + .2, 0], [g1 + .6, -.18, 'io'], [b0 + .1, 0, 'io'], [b0 + .5, -.3, 'io'], [b1 + .1, .14, 'io'], [4.2, 0, 'io']]) + tremor(tq, 17, .03);
    for (let i = 0; i < 3; i++) { const m = M.trs(Hm, -2.2 + i * 1.5, -8.2 + i * .3, -1.95 - i * .32 + cr * (1 + i * .3), 1), L = M.pts(m, leaf(7.6 - i * 1.2, 2.5, -.14)); paint(L, 'feather', 'featherSh', 1795 + i, .3); O(L, 1795 + i, { w: 1.9 }); }
    P.end();
  };

  /* ================= s18 : away into the grass toward the sea ================= */
  // the rider drawn from the rig's parts, so the head can turn round on its own (hsx: head x-scale, -1 = looking back)
  function riderParts(ctx, view, p, bp, hsx) {
    const BK = R.BK;
    P.begin(ctx, view); const m = P.bikeM(bp), V = P.view(); V.M = m; const k = P.solve(p);
    const st = bp.steer || 0, sy = -st * 2.2, gx = BK.headTop[0] + (BK.grip[0] - BK.headTop[0]) * lerp(1, .55, Math.abs(st));
    const grip = (w, far) => (w && w.mode === 'grip') ? { mode: 'reach', tx: gx + (far ? 1.6 : 0), ty: BK.grip[1] + sy - (far ? 1 : 0), bend: 1, hand: .5, spread: .12, curl: .9, press: w.press || 0, lag: w.lag || 0 } : w;
    const foot = (l, far) => { if (l && l.mode === 'pedal') { const pd = R.pedal(bp.crank || 0, far); return { tx: pd[0] - 4, ty: pd[1] - 2.6, foot: .12 + Math.sin((bp.crank || 0) + (far ? Math.PI : 0)) * .18 }; } return l; };
    P.drawBikeFar(m, bp); P.drawLeg(k, foot(p.legF, true), true); P.drawArm(k, grip(p.wingF, true), true);
    P.drawBikeMain(m, bp); P.drawTail(k); P.drawBody(k); P.drawNeck(k); P.drawScarf(k);
    if (hsx != null && hsx !== 1) k.H = M.mul(k.H, M.sc(hsx, 1));
    P.drawHead(k); P.drawBag(m, bp); P.drawBikeNear(m, bp); P.drawLeg(k, foot(p.legN, false), false); P.drawArm(k, grip(p.wingN, false), false);
    V.M = view.M; P.end();
  }
  H.s18 = function (ctx, f, cm) {
    const st = ST.s18, ride = PEL.ride, ts = f.tsq, tq = f.tq, u = st.heroU(f.t), pth = st.path(u), s = pth[2];
    // the tyres meet the grass: a wobble that dies away
    const wob = Math.exp(-Math.max(0, f.t - 54.95) * 2.4) * smooth(54.8, 55.0, f.t);
    const steer = wob * .22 * Math.sin((f.t - 54.8) * 9.5), roll = wob * .05 * Math.sin((f.t - 54.8) * 9.5 - .9);
    // while he is still big: he looks back once, over his shoulder, at the small one in the scarf; then ahead, and rides
    const back = key(ts, [[0, 0], [.35, 0], [.6, 1, 'io'], [1.15, 1], [1.4, 0, 'io'], [5.2, 0]]);
    const hsx = back < .5 ? Math.max(.35, Math.cos(Math.PI * back)) : Math.min(-.35, Math.cos(Math.PI * back));
    const p = R.ridePose(), pd = ride.pedalling(f.t), cr = ride.crank(f.t);
    // pedalling with weight: the body drops onto each down-stroke and rocks over it
    p.y += (.9 * Math.abs(Math.sin(cr)) - .45) * pd; p.x += Math.sin(cr) * .5 * pd; p.body = -.26 + Math.sin(cr) * .06 * pd + roll * .6 + back * .05;
    p.neck = { a: -1.36 - back * .18 + Math.sin(cr * 2) * .02 * pd, s: .45 + back * .12, c: .22 + back * .1, len: 1 }; p.head = .08 + back * .1;
    p.eye.open = .72 + back * .08; p.eye.lx = .3; p.eye.ly = back * .35; p.brow = lerp(-.1, -.45, back); p.scarf = 0;
    p.crest = .2 + Math.sin(tq * 6) * .05 + back * .2; p.tail = Math.sin(cr) * .05 * pd;
    p.wingN = { mode: 'grip', press: .3 * pd * Math.max(0, Math.sin(cr)) }; p.wingF = { mode: 'grip', press: .3 * pd * Math.max(0, -Math.sin(cr)) };
    riderParts(ctx, { M: M.mul(cm, M.trs(M.id(), pth[0], pth[1], roll, -s, s)), light: st.light }, p, { wheel: ride.wheel(f.t), crank: cr, steer, tag: Math.sin(tq * 5) * .2 }, hsx);
  };

})();
