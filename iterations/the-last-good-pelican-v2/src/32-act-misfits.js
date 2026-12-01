/* 32-act-misfits.js : the ones who arrived wrong, and the newborn. Characters with dignity, never jokes.
   PEL.cast.mis[shotId](ctx, f, cm, pass) draws them for that shot; pass is 'back' (behind the hero)
   or 'front' (in front of him). They are built from the same rig as the hero (PEL.rig, PEL.rig.P):
   the same pencil, the same paint, each wrong in one specific way, each with its own white.
     the circler   two bills on one head; front wheel set to one side, so it rides in circles
     the carrier   square front wheel, so it carries the bicycle on its back and walks
     knot-neck     a loop tied in its neck
     legs          its legs came out through the frame, so it scoots
     the newborn   0.62 of his size, rough pencil that never resolves, kinked neck, oval front wheel
   Poses on twos (f.tq), travel and wheels on true time (f.t). */
'use strict';
(function () {
  const { K, M, clamp, lerp, smooth, key, h2, n1, crom, arc, TAU } = PEL;
  const R = PEL.rig, P = R.P, BK = R.BK, ST = PEL.STAGE, T = PEL.T, MIS = PEL.cast.mis;
  const SMALL = ST.SMALL || .62, UNIT = PEL.ride.UNIT, DRAW = {};

  /* ---------- the model sheet for the misfits: each has its own white and its own bicycle colour ---------- */
  const LOOK = {
    newborn: { rough: .85, miss: .55, blue: 1, chick: 1, head: [1.24, 1.3], turn: .3, neckK: .7, squash: .16, pal: { feather: '#f6f2ea', featherSh: '#d5d6de', bill: '#f0d2a8', pouch: '#f3dab4', frame: '#8796a0', frameSh: '#6a7984' } },
    circler: { bill2: -.58, pal: { feather: '#f2e7d4', featherSh: '#cbc1c2', frame: '#8a7a57', frameSh: '#6a5d43' } },
    carrier: { pal: { feather: '#e9e7e1', featherSh: '#b7bbca', frame: '#5c6a7b', frameSh: '#455161' } },
    knot: { knot: 1, pal: { feather: '#f4e7df', featherSh: '#ccbbc3', frame: '#6e7a55', frameSh: '#535d40' } },
    legs: { legs: 1, pal: { feather: '#ecefeb', featherSh: '#bbc4cb', frame: '#75687a', frameSh: '#594f5d' } }
  };
  const NB14 = Object.assign({}, LOOK.newborn, { miss: .14 });        // s14: the pencil still searches, the paint sits nearly on its lines
  const NB_SCARF = Object.assign({}, LOOK.newborn, { scarfK: 1.45 });     // his scarf: far too big for it
  const OVAL = { n: 2, ax: .66 }, SQUARE = { n: 5, ax: 1 };
  const ANG0 = -1.92;                     // the oval wheel's angle when the newborn first sits on it (crest at 7.5 units of travel)

  /* ---------- helpers ---------- */
  function vw(Mx, look, light) { return { M: Mx, light: light, rough: look.rough || 0, miss: look.miss || 0, blue: look.blue || 0, pal: look.pal }; }
  function minv(m) { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; }
  function lp(a, b, u) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lp(v, b[i], u));
    if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const k in b) o[k] = k in a ? lp(a[k], b[k], u) : b[k]; for (const k in a) if (!(k in o)) o[k] = a[k]; return o; }
    return u < .5 ? a : b;
  }
  // the neck centreline exactly as the rig solves it (root space)
  function spine(p) {
    const sq = p.squash || 0, nb = P.rot(17 * (1 + sq), 18 - 30 / (1 + sq) - (p.breath || 0) * 1.2, p.body), N = 12, Ln = 40 * (p.neck.len || 1), sp = [[nb[0] - 3, nb[1] + 5], [nb[0], nb[1]]]; let x = nb[0], y = nb[1];
    for (let k = 1; k <= N; k++) { const u = (k - .5) / N, th = p.neck.a - p.neck.s * Math.cos(Math.PI * u) + (p.neck.c || 0) * u + (p.neck.k || 0) * smooth((p.neck.ku || .5) - .09, (p.neck.ku || .5) + .09, u); x += Math.cos(th) * Ln / N; y += Math.sin(th) * Ln / N; sp.push([x, y]); }
    return sp;
  }
  // camera of a tracking shot at any time (for marks like "crosses screen centre at passT")
  function camAt(id, t) {
    const sh = PEL.SHOTS.find(s => s.id === id), fn = PEL.cam && PEL.cam[id];
    if (fn) { try { const ts = t - sh.t0; return fn({ t, ts, tq: t, tsq: ts, d: 0, sh, u: ts / (sh.t1 - sh.t0) }); } catch (e) { /* fall through */ } }
    const st = ST[id]; return st && st.bikeX ? { x: st.bikeX(t) + 960 - (st.bikeScreenX || 960), y: 540, z: 1 } : { x: 960, y: 540, z: 1 };
  }
  function camOf(f) { return (PEL.cam && PEL.cam[f.sh.id] && f.cam) ? f.cam : camAt(f.sh.id, f.t); }
  function layerX(cam, d, sx) { const z = 1 + ((cam.z || 1) - 1) * d, cx = 960 + (cam.x - 960) * d; return cx + (sx - 960) / z; }
  // the lowest point of a shaped wheel below its axle (the axle rides at this height)
  function axleH(shape, ang) { let h = 0; for (let i = 0; i < 36; i++) { const q = P.wpt(shape, ang, i / 36 * TAU, BK.R); if (q[1] > h) h = q[1]; } return h; }
  /* one foot of a walk (or a scoot): planted while the body passes over it, then a swing. dist and S (stride)
     in units. returns [x relative to the hip, lift, foot angle] */
  function step(dist, S, off, lift) {
    const c = dist / S + off, q = c - Math.floor(c);
    if (q < .6) return [(.3 - q) * S, 0, .06];
    const s = (q - .6) / .4, e = s * s * (3 - 2 * s);
    return [lerp(-.3, .3, e) * S, -Math.sin(Math.PI * s) * lift, .08 + .5 * Math.sin(Math.PI * s)];
  }

  /* ---------- parts the rig does not have ---------- */
  function sideLines(C, W) {
    const n = C.length, F = [], B = [];
    for (let i = 0; i < n; i++) { const a = C[i > 0 ? i - 1 : 0], b = C[i < n - 1 ? i + 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const h = W[i] * .5; F.push([C[i][0] - ty * h, C[i][1] + tx * h]); B.push([C[i][0] + ty * h, C[i][1] - tx * h]); }
    return [F, B];
  }
  /* the neck, drawn here so it can be tied in a knot or dented by a hand.
     o.knot: a loop tied a little above the middle.  o.dent: { scr:[x,y] film px, dir:[x,y], amt, rad } (units) */
  function neckDraw(sk, o) {
    o = o || {}; const sp = sk.sp, n = sp.length, wAt = u => lerp(13, 7.4, Math.pow(clamp(u, 0, 1), .8));
    const parts = [];
    if (o.knot) {
      const i0 = 7, Q = sp[i0], a = sp[i0 - 1], b = sp[i0 + 1]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const r = 7.4, sh = 5.6, cx = Q[0] + dy * r, cy = Q[1] - dx * r, th0 = Math.atan2(Q[1] - cy, Q[0] - cx), sg = (-Math.sin(th0) * dx + Math.cos(th0) * dy) >= 0 ? 1 : -1;
      const loop = u => { const th = th0 + sg * TAU * u; return [cx + Math.cos(th) * r + dx * sh * u, cy + Math.sin(th) * r + dy * sh * u]; };
      const C1 = sp.slice(0, i0 + 1), C2 = [];
      for (let i = 1; i <= 9; i++) C1.push(loop(i / 9 * .57));
      for (let i = 0; i <= 9; i++) C2.push(loop(.5 + i / 9 * .5));
      for (let i = i0 + 1; i < n; i++) { const k = 1 - (i - i0 - 1) / (n - i0 - 2); C2.push([sp[i][0] + dx * sh * k, sp[i][1] + dy * sh * k]); }
      const tot = C1.length + C2.length - 2;
      parts.push({ C: C1, W: C1.map((q, i) => wAt(i / tot)), f0: 5, b0: 7 });
      parts.push({ C: C2, W: C2.map((q, i) => wAt((C1.length - 2 + i) / tot)), f0: 0, b0: 0 });
    } else parts.push({ C: sp, W: sp.map((q, i) => wAt(i / (n - 1))), f0: 5, b0: 7 });
    let dent = null;
    if (o.dent && o.dent.amt > .01) { const iv = minv(sk.root), pt = M.ap(iv, o.dent.scr[0], o.dent.scr[1]); let ddx = iv[0] * o.dent.dir[0] + iv[2] * o.dent.dir[1], ddy = iv[1] * o.dent.dir[0] + iv[3] * o.dent.dir[1]; const dl = Math.hypot(ddx, ddy) || 1; dent = { pt, dir: [ddx / dl, ddy / dl], amt: o.dent.amt, rad: o.dent.rad }; }
    parts.forEach((pt, k) => {
      const sd = sideLines(pt.C, pt.W), F = crom(sd[0], 3), B = crom(sd[1], 3);
      if (dent) for (const S of [F, B]) for (const q of S) { const dd = Math.hypot(q[0] - dent.pt[0], q[1] - dent.pt[1]), g = Math.exp(-dd * dd / (dent.rad * dent.rad)); q[0] += dent.dir[0] * dent.amt * g; q[1] += dent.dir[1] * dent.amt * g; }
      P.paint(M.pts(sk.root, F.concat(B.slice().reverse())), 'feather', 'featherSh', 20 + k * 3, 1.9);
      P.S(M.pts(sk.root, F.slice(pt.f0)), 21 + k * 3, { w: 2.5, t0: .3, g: 1 }); P.S(M.pts(sk.root, B.slice(pt.b0)), 22 + k * 3, { w: 2.5, t0: .3, g: 1 });
      if (k === parts.length - 1 && P.view().s > 2.4) for (let i = 0; i < 3; i++) { const q = B[10 + i * 7], r = F[10 + i * 7]; if (!q || !r) break; const mx = lerp(q[0], r[0], .3), my = lerp(q[1], r[1], .3); P.S(M.pts(sk.root, crom([[q[0], q[1]], [lerp(q[0], mx, .6) + .8, lerp(q[1], my, .6) + 1.6], [mx, my + .6]], 4)), 340 + i, { w: 1.3, a: .4, over: 0 }); }
    });
    // where the hand rests the small feathers part and fan out round it
    if (dent && dent.amt > .5) for (let i = 0; i < 4; i++) { const a = Math.atan2(dent.dir[1], dent.dir[0]) + Math.PI + (i - 1.5) * .55, r0 = dent.rad * .55, l = dent.rad * (.28 + .1 * (i % 2)) * clamp(dent.amt / 2, 0, 1), x = dent.pt[0] + dent.dir[0] * dent.amt * .8 + Math.cos(a) * r0, y = dent.pt[1] + dent.dir[1] * dent.amt * .8 + Math.sin(a) * r0; P.S(M.pts(sk.root, [[x, y], [x + Math.cos(a + .3) * l, y + Math.sin(a + .3) * l]]), 360 + i, { w: 1.3, a: .5, over: 0 }); }
  }
  function scarfDraw(sk, look) {
    if (!sk.p.scarf) return;
    const k = look.scarfK || 1, c = sk.sp[3];
    P.drawScarf(k === 1 ? sk : Object.assign({}, sk, { root: M.mul(sk.root, M.mul(M.tr(c[0], c[1]), M.mul(M.sc(k), M.tr(-c[0], -c[1])))) }));
  }
  function headDraw(sk, look) {
    if (look.bill2) { const J = M.mul(sk.H, M.mul(M.tr(9, -1.4), M.mul(M.rot(look.bill2), M.tr(-9, 1.4)))); P.drawBill(J, 0, .4); }   // the second bill, hinged a little above the first
    P.drawHead(sk);
  }
  // the newborn's construction never got erased: blue body oval, head circle and line of action over the finished paint
  function construct(sk, look) {
    if (!look.blue) return;
    const o = { w: 1.7, col: K.blueC(), a: .5, wob: 1.6, over: 8, t0: .1, t1: .1 };
    K.line(P.ctx(), M.pts(sk.B, arc(.5, .5, 27, 18.5, -2.4, -2.4 + TAU * 1.06, 28)), Object.assign({ seed: 880 }, o));
    K.line(P.ctx(), M.pts(sk.H, arc(.8, -.6, 10.5, 10, -.9, -.9 + TAU * 1.05, 18)), Object.assign({ seed: 881 }, o));
    const sp = sk.sp; K.line(P.ctx(), M.pts(sk.root, crom([[-8, 16], [0, 0], sp[5], sp[sp.length - 1]], 5)), Object.assign({ seed: 882 }, o, { a: .38 }));
  }
  /* the newborn is a chick in every shot: short neck, round body, big head, and a bill about 0.7 of a grown one's
     (the head is turned a little toward us, which foreshortens the bill and shows more of its face) */
  function chickPose(p, look) {
    if (!look.chick) return p;
    const q = Object.assign({}, p, { neck: Object.assign({}, p.neck, { len: (p.neck.len || 1) * look.neckK }) });
    if (q.turn == null || q.turn === 0) q.turn = look.turn; q.squash = (p.squash || 0) + look.squash; return q;
  }
  function skOf(p, look) { const sk = P.solve(chickPose(p, look)); if (look.head) sk.H = M.mul(sk.H, M.sc(look.head[0], look.head[1])); return sk; }

  /* ---------- bodies ---------- */
  // on foot. o.under(sk, V): drawn between the far limbs and the body (a carried bicycle). o.dent: see neckDraw
  function bird(ctx, view, p, look, o) {
    o = o || {}; P.begin(ctx, view); const sk = skOf(p, look); construct(sk, look);   // under everything: it shows only where the paint misses
    P.drawArm(sk, p.wingF, true); P.drawLeg(sk, p.legF, true);
    if (o.under) o.under(sk, P.view());
    P.drawTail(sk); P.drawBody(sk); P.drawLeg(sk, p.legN, false);
    if (o.over) o.over(sk, P.view());
    neckDraw(sk, { knot: look.knot, dent: o.dent }); scarfDraw(sk, look); headDraw(sk, look);
    P.drawArm(sk, p.wingN, false);
    P.end(); return sk;
  }
  /* bicycle placement in rig units: bp.x/bp.y offset, bp.rot about (bp.piv, 0), bp.ys squash about the ground
     (a bicycle falling over toward us), and the pitch an oval front wheel gives the frame (about the rear contact) */
  function bikeLocal(bp) {
    let L = M.id();
    if (bp.x || bp.y) L = M.tr(bp.x || 0, bp.y || 0);
    if (bp.rot) L = M.mul(L, M.mul(M.tr(bp.piv || 0, 0), M.mul(M.rot(bp.rot), M.tr(-(bp.piv || 0), 0))));
    if (bp.ys != null && bp.ys !== 1) L = M.mul(L, M.sc(1, bp.ys));
    if (bp.frontShape && !bp.noPitch) { const h = axleH(bp.frontShape, bp.wheel2 || 0), a = Math.asin(clamp(-h / 69.57, -1, 1)) + .3218; L = M.mul(L, M.mul(M.tr(-30, 0), M.mul(M.rot(a), M.tr(30, 0)))); }
    return L;
  }
  function frameOver(m) {   // the tubes its legs came out through, drawn again over the near leg
    const tb = (a, b, w, seed) => { const Q = M.pts(m, P.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], w, w)); P.paint(Q, 'frame', 'frameSh', seed, w * .32); P.O(Q, seed, { w: 1.9 }); };
    tb(BK.seat, BK.headTop, 2.8, 273); tb([BK.headBot[0] - .6, BK.headBot[1] - 2.5], BK.bb, 3, 274);
  }
  function gripOf(w, bp, far) {
    if (!w || w.mode !== 'grip') return w;
    const st = bp.steer || 0, sy = -st * 2.2, gx = BK.headTop[0] + (BK.grip[0] - BK.headTop[0]) * lerp(1, .55, Math.abs(st));
    return { mode: 'reach', tx: gx + (far ? 1.6 : 0), ty: BK.grip[1] + sy - (far ? 1 : 0), bend: 1, hand: .5, spread: .12, curl: .9, press: w.press || 0, lag: w.lag || 0 };
  }
  function footOf(l, bp, far) { if (l && l.mode === 'pedal') { const pd = R.pedal(bp.crank || 0, far); return { tx: pd[0] - 4, ty: pd[1] - 2.6, foot: .12 + Math.sin((bp.crank || 0) + (far ? Math.PI : 0)) * .18 }; } return l; }
  // a misfit riding (pose p in bicycle space, as R.rider). Its own neck, head, bills and legs.
  function rider(ctx, view, p, bp, look) {
    P.begin(ctx, view); const V = P.view(), m = M.mul(view.M, bikeLocal(bp)); V.M = m; const sk = skOf(p, look); construct(sk, look);
    P.drawBikeFar(m, bp); P.drawLeg(sk, footOf(p.legF, bp, true), true); P.drawArm(sk, gripOf(p.wingF, bp, true), true);
    P.drawBikeMain(m, bp);
    P.drawTail(sk); P.drawBody(sk); neckDraw(sk, { knot: look.knot }); scarfDraw(sk, look); headDraw(sk, look);
    P.drawBikeNear(m, bp);
    P.drawLeg(sk, footOf(p.legN, bp, false), false);
    if (look.legs) frameOver(m);
    P.drawArm(sk, gripOf(p.wingN, bp, false), false);
    V.M = view.M; P.end(); return sk;
  }
  function bikeOnly(ctx, view, bp) { P.begin(ctx, view); const V = P.view(), m = M.mul(view.M, bikeLocal(bp)); V.M = m; P.drawBikeFar(m, bp); P.drawBikeMain(m, bp); P.drawBikeNear(m, bp); V.M = view.M; P.end(); }

  /* ---------- characters ---------- */
  /* the circler. ph: where it is on its circle (facing screen right while sin(ph) < 0). Every time it comes round
     to face the road ahead it leans toward it: the neck reaches, the eye opens, the brow lifts. Going the
     other way its eye stays back on the road. */
  function circlerPose(ph, crank, hope) {
    const fr = -Math.sin(ph), L = smooth(.3, .92, fr) * (hope == null ? 1 : hope), back = smooth(.4, .95, -fr), p = R.ridePose();
    p.scarf = 0; p.x += 2.4 * L; p.y += Math.sin(crank * 2) * .45; p.body = -.32 + .24 * L + Math.sin(crank) * .02;
    p.neck = { a: -1.42 + .4 * L - .06 * back, s: .6 - .26 * L, c: .25 - .12 * L, len: .98 + .07 * L };
    p.head = .12 + .1 * L - .14 * back;
    p.eye = { open: .6 + .32 * L, low: .14 - .1 * L, lx: .2 + .6 * L - 1.05 * back, ly: -.05 - .1 * L, pupil: 1.05 - .15 * L, wet: 0, hl: [-.32, -.38] };
    p.brow = -.3 - .45 * L + .15 * back; p.crest = -.25 * L + .1 * back; p.tail = .05 * L;
    p.wingN = { mode: 'grip', press: .3 * L }; p.wingF = { mode: 'grip' };
    return p;
  }
  function circlerDraw(ctx, Mbase, x, y, sc, ph, phq, light, hope) {
    const fr = -Math.sin(phq), dir = fr >= 0 ? 1 : -1, sx = dir * Math.max(.16, Math.pow(Math.abs(fr), .55));
    const dist = 64 * (ph + 40), crank = 64 * (phq + 40) / 22 / 2.1 + .6;
    const p = circlerPose(phq, crank, hope);
    rider(ctx, vw(M.mul(Mbase, M.trs(M.id(), x, y, 0, sc * sx, sc)), LOOK.circler, light), p, { wheel: dist / 22, crank, steer: .5 }, LOOK.circler);
  }
  // the circler on a layer of a tracking shot (s07, s08): it crosses screen centre at c.passT, facing the road
  const leanT = (id, c) => id === 's08' ? c.passT - .66 : c.passT;
  /* planted on the ground: a long cast shadow toward screen left (low sun), and a little dust where it touches.
     x, y: the ground contact in the layer's px; s: rig scale; m: the layer matrix; wx: contacts [x offsets in units] */
  function grounded(ctx, m, x, y, s, wx, tq, seed) {
    const L = [[x + 46 * s, y + .4 * s], [x + 24 * s, y - 2.6 * s], [x - 40 * s, y - 4.2 * s], [x - 150 * s, y - 2.6 * s], [x - 176 * s, y + .2 * s], [x - 140 * s, y + 2.4 * s], [x - 30 * s, y + 3.6 * s], [x + 26 * s, y + 2.8 * s]];
    K.fill(ctx, M.pts(m, crom(L, 5, true)), K.graded([62, 66, 44]), { a: .42, wob: 1.5 * s, seed });
    K.fill(ctx, M.pts(m, crom(L.map(q => [x + (q[0] - x) * .45, y + (q[1] - y) * .6]), 5, true)), K.graded([50, 50, 38]), { a: .3, wob: s, seed: seed + 1 });
    const dust = K.graded([222, 208, 168]);
    for (const w of wx) for (let i = 0; i < 3; i++) { const r = h2(seed + i * 7, Math.floor(tq * 12)), q = M.ap(m, x + (w - 6 - i * 7 - r * 6) * s, y - (1 + i * 1.6 + r * 2) * s), sz = M.scaleOf(m) * s * (3.5 + i * 1.6); K.fill(ctx, arc(q[0], q[1], sz * .8, sz * .35, 0, TAU, 10), dust, { a: .28 - i * .07, wob: sz * .15, seed: seed + i }); }
  }
  function circlerOnLayer(ctx, f, c, id) {
    const cam = camOf(f), lm = PEL.camM(cam, c.d), cx = layerX(camAt(id, c.passT), c.d, 960), w = TAU / 3.6, tl = leanT(id, c);
    const ph = -Math.PI / 2 + (f.t - tl) * w, phq = -Math.PI / 2 + (f.tq - tl) * w, z = -Math.sin(ph), k = 1 + .07 * z;
    const x = cx + 64 * Math.cos(ph) * c.scale, y = c.ground + z * 64 * c.scale * .1, sx = Math.sign(-Math.sin(phq) || 1) * Math.max(.16, Math.pow(Math.abs(Math.sin(phq)), .55));
    grounded(ctx, lm, x, y, c.scale * k, [-30 * sx, 36 * sx], f.tq, 71);
    circlerDraw(ctx, lm, x, y, c.scale * k, ph, phq, ST[id].light);
  }

  /* the carrier, walking with the bicycle on its back, one wing steadying it. dist: units walked (true time).
     o: { up 0..1 (looks up), hitch (units, - = higher), fast 0..1 } Pose in rig units, ground at y = 0. */
  function carrierPose(dist, tq, o) {
    const S = 40 + 6 * (o.fast || 0), c = dist / S, up = o.up || 0, p = R.pose();
    p.scarf = 0; p.x = 0; p.y = -48.5 - 1.7 * Math.cos(TAU * c * 2) + (o.dip || 0);
    p.body = -.1 + .03 * Math.sin(TAU * c) - .05 * up + .06 * (o.fast || 0);
    p.neck = { a: -1.1 - .42 * up, s: .42 - .1 * up, c: .42 - .3 * up, len: .96 };
    p.head = .24 - .5 * up + .03 * Math.sin(TAU * c * 2 + 1);
    p.eye = { open: .6 + .22 * up, low: .14, lx: .35 + .15 * up - 1.4 * (o.back || 0), ly: .15 - .8 * up, pupil: 1, wet: 0, hl: [-.32, -.38] };
    p.brow = -.35 - .3 * up; p.crest = .1 * Math.sin(TAU * c * 2 - .8); p.tail = .05 * Math.sin(TAU * c * 2 - 1.4);
    const fN = step(dist, S, 0, 5), fF = step(dist, S, .5, 5);
    p.legN = { tx: p.x + 2 + fN[0], ty: -2.7 + fN[1], foot: fN[2] }; p.legF = { tx: p.x + fF[0], ty: -2.7 + fF[1], foot: fF[2] };
    return p;
  }
  function carrierDraw(ctx, Mv, light, dist, tq, o) {
    o = o || {}; const p = carrierPose(dist, tq, o), c = dist / (40 + 6 * (o.fast || 0));
    const sway = .03 * Math.sin(TAU * c * 2 - .6), shp = P.rot(5, -16, p.body);
    const bl = M.mul(M.tr(p.x + shp[0] - 4, p.y + shp[1] - 9 + (o.hitch || 0)), M.mul(M.rot(-.2 + sway), M.tr(-8, 50)));   // on its near shoulder, high enough that both wheels, frame, saddle and bars read
    const near = M.ap(bl, 17, -51.5), far = M.ap(bl, 2, -47);
    p.wingN = { mode: 'reach', tx: near[0], ty: near[1], bend: 1, hand: .55, spread: .2, curl: .85, press: .2 + .5 * (o.heave || 0), lag: -.1 * Math.sin(TAU * c * 2) };
    p.wingF = { mode: 'reach', tx: far[0], ty: far[1], bend: 1, hand: .5, spread: .15, curl: .9 };
    const bp = { wheel: .3 + sway * 3, wheel2: 1.1 - sway * 2, crank: 1.9, steer: .08, frontShape: SQUARE, noPitch: 1 };
    bird(ctx, vw(Mv, LOOK.carrier, light), p, LOOK.carrier, { over: (sk, V) => { const mb = M.mul(V.M, bl); P.drawBikeFar(mb, bp); P.drawBikeMain(mb, bp); P.drawBikeNear(mb, bp); } });
  }

  // knot-neck: rides upright and careful, the loop held still
  function knotPose(crank, tq) {
    const p = R.ridePose(); p.scarf = 0; p.y += Math.sin(crank * 2) * .4; p.body = -.36;
    p.neck = { a: -1.5, s: .45, c: .3, len: 1.18 }; p.head = .2 + .04 * n1(tq * 1.3, 31);
    p.eye = { open: .66, low: .15, lx: .4, ly: .05, pupil: 1, wet: 0, hl: [-.32, -.38] }; p.brow = -.4; p.crest = .1;
    return p;
  }
  // legs-through-the-frame: sits low in the frame and scoots along with both feet
  function legsPose(dist, tq) {
    const p = R.ridePose(), S = 34; p.scarf = 0; p.x = 1.5; p.y = -61.5 + .8 * Math.cos(TAU * dist / S * 2); p.body = -.22;
    p.neck = { a: -1.3, s: .6, c: .3, len: .95 }; p.head = .16; p.eye = { open: .7, low: .12, lx: .55, ly: .1, pupil: 1, wet: 0, hl: [-.32, -.38] }; p.brow = -.25;
    const fN = step(dist, S, 0, 4), fF = step(dist, S, .5, 4);
    p.legN = { tx: p.x + 4 + fN[0], ty: -2.7 + fN[1], foot: fN[2] }; p.legF = { tx: p.x + 2 + fF[0], ty: -2.7 + fF[1], foot: fF[2] };
    return p;
  }

  /* ---------- the newborn ---------- */
  function nbBase() {
    const p = R.ridePose(); p.scarf = 0;
    p.neck = { a: -1.34, s: .6, c: .2, len: .92, k: .55, ku: .46 }; p.head = .1; p.brow = -.45;
    p.eye = { open: .8, low: .1, lx: .45, ly: 0, pupil: 1.15, wet: 0, hl: [-.3, -.4] };
    return p;
  }
  // lying where it fell, face down, the bicycle behind it. Relative to the ground under the bicycle's bottom bracket.
  function lyingPose() {
    const p = R.pose(); p.scarf = 0; p.x = 22; p.y = -16.5; p.body = .3; p.breath = 0;
    p.neck = { a: .18, s: .25, c: .1, len: .9, k: .7, ku: .46 }; p.head = .2;
    p.eye = { open: 0, low: .2, lx: .2, ly: .3, pupil: 1.2, wet: 0, hl: [-.3, -.4] }; p.brow = -.6;
    p.legN = { tx: p.x - 47, ty: -2.6, foot: -.1 }; p.legF = { tx: p.x - 43, ty: -4.6, foot: -.2 };
    p.wingN = { mode: 'reach', tx: 46, ty: -3, bend: 1, hand: .25, spread: .45, curl: .05 }; p.wingF = { mode: 'fold' };
    p.tail = .3; p.crest = .35;
    return p;
  }

  /* s10 : THE FALL. It gathers itself and looks down the road; pushes off; the oval wheel lurches it and it
     over-corrects; half a second where it nearly has it; the kink in its neck throws its balance; it tips;
     impact at T.fall; it lies still; one wing moves; it tries to lift its head and cannot. */
  const D10 = [[29.2, 0], [29.44, 0], [29.6, 2, 'in'], [29.74, 5.4, 'lin'], [29.84, 8.8, 'lin'], [30.1, 13, 'lin'], [30.4, 19, 'lin'], [30.6, 23, 'lin'], [30.86, 25.6, 'out'], [31.2, 27.6, 'in']];
  /* beats: gather and push (29.2-29.6); three lurches, each bigger, each over-corrected (29.78, 30.1, 30.4); a breath where
     it nearly has it (30.48-30.58); the kink throws it (30.58-30.66); the point of no return, held: it is tipping and it
     knows (30.66-30.86); the fall on an arc (30.86-31.2); the bicycle lands a drawing first and bounces; the body hits on
     T.fall with a squash, settles in three drawings; then it breathes, a wing trembles, the head lift fails. */
  const FALL0 = 30.7;   // tip held 30.58-30.78, then five drawings of falling to the impact on T.fall
  function s10ride(tq) {
    const p = nbBase();
    const g = key(tq, [[29.2, 0], [29.3, 0], [29.4, 1, 'io'], [29.48, 1], [29.6, 0, 'out']]), sit = key(tq, [[29.44, 0], [29.58, 1, 'out']]);
    p.x = lerp(4, BK.seatPos[0], sit); p.y = lerp(-57, BK.seatPos[1], sit) + 2.2 * g;
    p.body = key(tq, [[29.2, -.32], [29.38, -.12, 'io'], [29.5, -.44, 'out'], [29.64, -.3], [29.74, -.32], [29.78, -.16, 'snap'], [29.9, -.4, 'io'], [30.02, -.26, 'io'], [30.1, -.06, 'snap'], [30.22, -.48, 'io'], [30.32, -.2, 'io'], [30.4, 0, 'snap'], [30.46, -.46, 'io'], [30.50, -.38, 'io'], [30.58, -.08, 'in'], [30.78, -.02]]);
    p.neck.a = key(tq, [[29.2, -1.36], [29.3, -1.52, 'io'], [29.42, -1.2, 'io'], [29.56, -1.45, 'out'], [29.74, -1.42], [29.8, -1.56, 'snap'], [29.92, -1.26, 'io'], [30.1, -1.62, 'snap'], [30.22, -1.12, 'io'], [30.4, -1.7, 'snap'], [30.42, -1.2, 'io'], [30.50, -1.5, 'io'], [30.58, -1.0, 'in'], [30.78, -.9]]);
    p.neck.len = key(tq, [[29.2, .92], [29.3, .96], [29.42, .88], [29.56, .93], [30.40, .93], [30.50, .99, 'io'], [30.58, .93]]);
    p.neck.k = key(tq, [[29.2, .55], [30.50, .55], [30.57, 1.35, 'snap'], [30.78, 1.3]]);
    p.head = key(tq, [[29.2, .12], [29.3, -.06, 'io'], [29.42, .2], [29.56, .02], [29.78, -.08, 'snap'], [29.9, .18, 'io'], [30.1, -.18, 'snap'], [30.22, .3, 'io'], [30.4, -.22, 'snap'], [30.42, .2, 'io'], [30.50, -.06, 'io'], [30.58, .55, 'in'], [30.78, .62]]);
    p.eye.open = key(tq, [[29.2, .72], [29.3, .86, 'out'], [29.76, .88], [29.8, .5, 'snap'], [29.88, .92, 'out'], [30.1, .95], [30.14, .45, 'snap'], [30.22, 1], [30.4, 1], [30.44, .4, 'snap'], [30.5, .98, 'out'], [30.58, 1], [30.78, 1]]);
    p.eye.lx = key(tq, [[29.2, .2], [29.27, .78, 'snap'], [29.44, .55], [29.78, .55], [29.82, .1, 'snap'], [29.94, .6, 'io'], [30.50, .75], [30.56, .3, 'snap'], [30.78, .25]]);
    p.eye.ly = key(tq, [[29.2, .15], [29.27, -.12, 'snap'], [29.8, 0], [29.84, .35, 'snap'], [29.96, -.05], [30.50, -.15], [30.56, .75, 'snap'], [30.78, .8]]);
    p.eye.pupil = key(tq, [[29.2, 1.2], [29.84, 1.4, 'snap'], [30.1, 1.2], [30.42, 1], [30.56, .7, 'snap'], [30.78, .65]]);
    p.eye.low = key(tq, [[29.2, .12], [30.42, .1], [30.56, 0]]);
    p.brow = key(tq, [[29.2, -.55], [29.3, -.25, 'io'], [29.78, -.35], [29.82, -.8, 'snap'], [30.1, -.85], [30.42, -.3, 'io'], [30.50, -.2], [30.56, -1, 'snap']]);
    p.crest = key(tq, [[29.2, 0], [29.3, .25, 'out'], [29.4, -.1], [29.56, .3], [29.7, .1], [29.82, .4, 'snap'], [29.96, -.25, 'io'], [30.14, .5, 'snap'], [30.28, -.35, 'io'], [30.44, .6, 'snap'], [30.48, -.3, 'io'], [30.58, .4, 'snap'], [30.78, .3]]);
    p.tail = key(tq, [[29.76, 0], [29.84, -.2, 'snap'], [29.98, .12], [30.14, -.3, 'snap'], [30.28, .2], [30.44, -.35, 'snap'], [30.50, .15], [30.62, 0]]);
    const lag = key(tq, [[29.76, 0], [29.82, .3, 'snap'], [29.96, -.15], [30.14, .4, 'snap'], [30.28, -.2], [30.44, .5, 'snap'], [30.50, -.2], [30.62, 0]]);
    p.wingN = { mode: 'grip', lag, press: key(tq, [[29.7, 0], [29.8, .5, 'snap'], [30.14, .7, 'snap'], [30.44, .9, 'snap'], [30.50, .4], [30.58, 1, 'snap']]) }; p.wingF = { mode: 'grip', lag: lag * .8 };
    return { p, sit };
  }
  /* the weave: from 29.8 the whole machine leans 10 degrees and more each way, the front wheel twisting, the body thrown
     the other way, each swing bigger; at 30.45 it tips forward over the front wheel (pivot: the front tyre's contact) */
  const WEAVE = [[29.8, 0], [29.9, .12, 'io'], [30.02, -.14, 'io'], [30.14, .18, 'io'], [30.26, -.21, 'io'], [30.38, .25, 'io'], [30.45, 0, 'io']];
  function s10bp(t, tq) {
    const d = key(t, D10), dq = key(tq, D10), tip = tq >= 30.45;
    const steer = key(tq, [[29.2, 0], [29.7, 0], [29.8, -.2], [29.88, -.55, 'io'], [30.0, .62, 'io'], [30.12, -.72, 'io'], [30.24, .82, 'io'], [30.36, -.9, 'io'], [30.45, .4, 'io'], [30.6, .85, 'io'], [30.7, .95]]);
    const rot = tip ? key(tq, [[30.45, 0], [30.7, .3, 'in']]) : key(tq, WEAVE);
    return { d, dq, weave: tip ? 0 : key(tq, WEAVE), bp: { wheel: d / 22, wheel2: ANG0 + d / 22, crank: dq / 22 / 2.1 - .6, steer, rot, piv: tip ? 36 : 0, frontShape: OVAL } };
  }
  const CATCH = { tx: 24, ty: -5, foot: -.35 }, catchK = tq => key(tq, [[30.5, 0], [30.66, 1, 'out']]);
  DRAW.s10 = function (ctx, f, cm) {
    // the bleached frame: it must still read, so its line stays dark and a breath of colour stays on it
    const g0 = K.grade; K.setGrade(K.gradeMix('bleach', 'neutral', .45));
    try { s10draw(ctx, f, cm); } finally { K.grade = g0; }
  };
  // a pose on the bicycle carried into the space the bicycle sits in (L), so the fall starts exactly where the ride left it
  function poseOut(p, L, rot) {
    const q = lp(p, p, 0), ap = (o, k) => { if (o && o.tx != null) { const v = M.ap(L, o.tx, o.ty); o.tx = v[0]; o.ty = v[1]; } };
    const r = M.ap(L, p.x, p.y); q.x = r[0]; q.y = r[1]; q.body += rot; q.neck = Object.assign({}, p.neck, { a: p.neck.a + rot });
    ap(q.legN); ap(q.legF); ap(q.wingN); ap(q.wingF); return q;
  }
  function s10draw(ctx, f, cm) {
    const st = ST.s10, s = st.scale * SMALL, x0 = st.newborn[0], gy = st.ground, tq = f.tq, t = f.t, look = LOOK.newborn, V = (Mx) => Object.assign(vw(Mx, look, st.light), { lw: 1.25 });
    if (tq < FALL0) {
      const r = s10ride(tq), b = s10bp(t, tq), p = r.p, wq = s10bp(tq, tq).weave;
      p.body -= 1.5 * wq; p.neck.a -= 1.1 * wq; p.head += .6 * wq; p.crest = (p.crest || 0) + 2 * wq;   // thrown against each lean
      const gF = { tx: lerp(9, -7, key(tq, [[29.42, 0], [29.52, 1, 'in']])), ty: -2.7 - 5 * key(tq, [[29.5, 0], [29.56, 1, 'out'], [29.62, 0]]), foot: .1 };
      if (r.sit < 1) { const pf = footOf({ mode: 'pedal' }, b.bp, true); p.legF = lp(gF, pf, smooth(.55, 1, r.sit)); }
      const ck = catchK(tq); if (ck > 0) p.legN = lp(footOf({ mode: 'pedal' }, b.bp, false), CATCH, ck);   // a foot comes off the pedal to catch itself
      rider(ctx, V(M.mul(cm, M.trs(M.id(), x0 + b.d * s, gy, 0, s, s))), p, b.bp, look);
      return;
    }
    const tf = T.fall, u = key(tq, [[FALL0, 0], [tf, 1, 'in']]), dEnd = D10[D10.length - 1][1], b0 = s10bp(FALL0, FALL0), d0 = b0.d - dEnd;
    // the bicycle goes its own way: over its front wheel, rear high, crashes back, clatters, rocks to rest propped on its front tyre
    const bp = Object.assign({}, b0.bp);
    bp.x = key(tq, [[FALL0, d0], [tf, d0 + 5, 'out']]); bp.piv = 36; bp.noPitch = 1;
    bp.rot = key(tq, [[FALL0, .3], [30.8, .58, 'out'], [30.97, .98, 'io'], [tf - .083, .14, 'in'], [tf, .44, 'out'], [tf + .083, .24, 'in'], [tf + .167, .37, 'out'], [tf + .25, .28, 'in'], [tf + .35, .34], [tf + .45, .3], [tf + .6, .32]]);
    bp.y = key(tq, [[tf - .083, 0], [tf, -3, 'out'], [tf + .083, 0, 'in'], [tf + .167, -1.2, 'out'], [tf + .25, 0, 'in']]);
    bp.ys = key(tq, [[FALL0, 1], [tf - .083, .9], [tf + .2, .86]]);
    bp.steer = key(tq, [[FALL0, .95], [tf - .083, .6], [tf, 1], [tf + .167, .8], [tf + .4, .85]]);
    const wImp = ANG0 + dEnd / 22; bp.wheel = b0.bp.wheel; bp.wheel2 = wImp + (t - FALL0) * 3 + 11 * .5 * (1 - Math.exp(-Math.max(0, t - tf + .083) / .5));   // the front wheel spins on, then down
    const view = M.mul(cm, M.trs(M.id(), x0 + dEnd * s, gy, 0, s, s));
    bikeOnly(ctx, V(view), bp);
    // pose A: the bird on the tipped bicycle at FALL0, carried out of bicycle space; pose B: lying well past the front wheel
    const A0 = s10ride(FALL0).p; A0.body -= 0; A0.wingN = gripOf({ mode: 'grip' }, b0.bp, false); A0.wingF = gripOf({ mode: 'grip' }, b0.bp, true);
    A0.legN = lp(footOf({ mode: 'pedal' }, b0.bp, false), CATCH, catchK(FALL0)); A0.legF = footOf({ mode: 'pedal' }, b0.bp, true);
    const A = poseOut(A0, M.mul(M.tr(d0, 0), bikeLocal(b0.bp)), b0.bp.rot);
    const B = lyingPose(), LX = 42; B.x += LX; B.legN.tx += LX; B.legF.tx += LX;
    // impact on T.fall: a deep squash held two drawings, a rebound of more than 20 px, lands again, settles by about 31.9
    B.y += key(tq, [[tf, 1.6], [tf + .083, 1.4], [tf + .167, -7.5, 'out'], [tf + .25, -6, 'in'], [tf + .333, 1, 'in'], [tf + .417, -1.4, 'out'], [tf + .5, .4, 'in'], [tf + .6, -.2], [tf + .7, 0]]);
    B.crest = key(tq, [[tf, .5], [tf + .083, .4], [tf + .167, -.4, 'out'], [tf + .333, .55, 'snap'], [tf + .5, .2], [tf + .7, .3]]);
    B.tail = key(tq, [[tf, .4], [tf + .167, -.15, 'out'], [tf + .333, .4, 'snap'], [tf + .5, .25], [tf + .7, .28]]);
    B.breath = key(tq, [[tf + .5, 0], [tf + .65, .55, 'io'], [tf + .8, .2, 'io']]); B.y -= .8 * B.breath;
    B.eye.open = key(tq, [[tf, 0], [tf + .45, 0], [tf + .55, .3, 'io'], [tf + .6, .22], [tf + .7, .4, 'io'], [tf + .8, .32]]);
    B.eye.lx = key(tq, [[tf + .5, .1], [tf + .7, .5, 'io']]); B.eye.ly = key(tq, [[tf + .5, .35], [tf + .7, .05, 'io'], [tf + .8, .3]]);
    const trem = .09 * n1(tq * 13, 7) * smooth(tf + .45, tf + .55, tq);
    B.wingN.tx = key(tq, [[tf + .45, 46], [tf + .55, 44.5, 'antic'], [tf + .68, 51, 'io'], [tf + .78, 49.5, 'io']]) + LX;
    B.wingN.spread = key(tq, [[tf + .5, .45], [tf + .65, .9, 'io'], [tf + .78, .7, 'io']]) + trem;
    B.wingN.curl = key(tq, [[tf + .5, .05], [tf + .62, -.2, 'io'], [tf + .78, .18, 'io']]) + trem * 1.5;
    // the bill whips: it lags the body down, then whips on the rebound
    B.neck.a = key(tq, [[tf, -.3], [tf + .083, .1], [tf + .167, -.35, 'out'], [tf + .25, -.15], [tf + .333, .45, 'snap'], [tf + .417, .1, 'out'], [tf + .5, .25], [tf + .6, .2], [tf + .68, -.08, 'io'], [tf + .75, -.1], [tf + .8, .16, 'in']]);
    B.head = key(tq, [[tf, -.25], [tf + .083, .2], [tf + .167, -.3, 'out'], [tf + .25, -.1], [tf + .333, .55, 'snap'], [tf + .417, .12, 'out'], [tf + .5, .25], [tf + .6, .2], [tf + .68, .02, 'io'], [tf + .75, 0], [tf + .8, .24, 'in']]);
    B.brow = key(tq, [[tf + .5, -.6], [tf + .68, -1, 'io'], [tf + .8, -.85]]);
    const p = lp(A, B, u);
    if (u < 1) { const arcU = Math.sin(Math.PI * Math.pow(u, .7)); p.y -= 34 * arcU; p.x += 10 * arcU; p.body += .9 * arcU; p.neck.a -= .5 * arcU; p.head += .3 * arcU; p.crest = (p.crest || 0) - .8 * arcU; p.legN.ty -= 26 * arcU; p.legF.ty -= 22 * arcU; p.legN.tx -= 10 * arcU; p.legF.tx -= 12 * arcU; p.wingF = u < .5 ? A.wingF : B.wingF;
      p.wingN = { mode: 'reach', tx: lerp(A.wingN.tx, B.wingN.tx, u) + 14 * arcU, ty: lerp(A.wingN.ty, B.wingN.ty, u) - 6 * arcU, bend: 1, hand: .2, spread: .8, curl: -.2 }; }   // a wing thrown out to catch itself
    const k = key(tq, [[tf - .083, 0], [tf, .28, 'snap'], [tf + .083, .26], [tf + .167, -.1, 'out'], [tf + .25, -.05], [tf + .333, .13, 'in'], [tf + .417, -.03, 'out'], [tf + .5, 0]]), bxr = B.x;
    bird(ctx, V(M.mul(view, M.mul(M.tr(bxr, 0), M.mul(M.sc(1 + k, 1 - k), M.tr(-bxr, 0))))), p, look);
  }

  /* s09 : it is sketched into being, far down the road. Blue construction lines write themselves on, searching
     graphite goes over them, then paint arrives in patches and misses its lines. It never resolves. Near the end
     it blinks awake and its foot finds a pedal. */
  function s09pose(tq) {
    const p = nbBase(); p.x = 4; p.y = -57; p.body = -.36;
    p.neck.a = key(tq, [[28.82, -1.12], [29.0, -1.36, 'io'], [29.2, -1.38]]); p.neck.len = .9;
    p.head = key(tq, [[28.82, .42], [28.98, .14, 'io'], [29.2, .12]]);
    p.eye.open = key(tq, [[28.92, 0], [29.0, .45, 'out'], [29.04, .4], [29.07, 0, 'in'], [29.1, 0], [29.16, .75, 'out'], [29.2, .74]]);
    p.eye.lx = key(tq, [[29.06, .1], [29.12, .5, 'snap'], [29.2, .3]]); p.eye.ly = key(tq, [[29.06, .4], [29.14, .2]]);
    p.brow = -.55; p.legF = { tx: 9, ty: -2.7, foot: .1 };
    p.wingN = { mode: 'grip' }; p.wingF = { mode: 'grip' };
    return p;
  }
  MIS.s09 = function (ctx, f, cm, pass) {
    if (pass !== 'back') return;
    const st = ST.s09, s = st.scale * SMALL, nb = st.newborn, tq = f.tq, k0 = T.sketch[0], k1 = T.sketch[1];
    if (tq < k0) return;
    const Mb = M.mul(cm, M.trs(M.id(), nb[0], nb[1], 0, s, s)), p = s09pose(tq);
    const bp = { wheel: 0, wheel2: ANG0, crank: -.6, steer: 0, frontShape: OVAL };
    const pts = R.points(p), hd = pts.head, sp = spine(p).map(q => [q[0] + p.x, q[1] + p.y]);
    const oval = []; for (let i = 0; i <= 30; i++) { const q = P.wpt(OVAL, ANG0, i / 30 * TAU + .4, 22); oval.push([36 + q[0], -22 + q[1]]); }
        // 1. blue construction lines, each written on in turn
    // in the order a person would lay it in: line of action, body oval, head circle, the two wheels, then the frame
    const blue = [
      [crom([[-4, -2], [-6, -30], [p.x - 2, p.y + 4], [sp[6][0], sp[6][1]], [hd[0], hd[1]]], 6), 26.3, 26.62],
      [arc(p.x, p.y, 25, 17, -2.6, -2.6 + TAU * 1.04, 30, p.body), 26.62, 26.95],
      [arc(hd[0], hd[1], 10, 12, -1, -1 + TAU * 1.05, 22), 26.95, 27.18],
      [arc(-30, -22, 22, 22, 2.2, 2.2 + TAU * 1.03, 30), 27.18, 27.45],
      [oval, 27.45, 27.72],
      [[[-30, -22], [0, -19], [24, -52], [-8, -49], [-30, -22]], 27.72, 27.92],
      [[[24, -52], [36, -22]], 27.86, 27.95],
      [[[-62, 0], [-10, .6], [40, -.4], [78, .3]], 27.9, 28.05]
    ];
        const D = k1 - k0, mB = x => k0 + (x - 26.3) / 1.75 * .45 * D, mG = x => k0 + .45 * D + (x - 27.7) / .78 * .3 * D;   // blue to 45%, graphite to 75%, paint to the end of T.sketch
    blue.forEach((b, i) => { const pr = PEL.E.out(clamp((tq - mB(b[1])) / (mB(b[2]) - mB(b[1])), 0, 1)); if (pr <= 0) return; const Q = b[0], n = Q.length; K.line(ctx, M.pts(Mb, Q.slice(0, Math.max(2, Math.ceil(n * pr)))), { seed: 900 + i, w: 3.6, col: K.blueC(), a: .9, wob: 1.2, over: 7, t0: .08, t1: .12 }); });
    // 2. searching graphite over them
    const gr = [
      [arc(p.x, p.y, 24, 16.5, -2.2, -2.2 + TAU, 26, p.body), 27.7, 27.95],
      [sp.slice(1), 27.8, 28.05],
      [arc(hd[0], hd[1], 9, 9.5, -.6, -.6 + TAU, 18), 27.9, 28.1],
      [crom([[hd[0] + 8, hd[1] - 3], [hd[0] + 30, hd[1] + 1], [hd[0] + 52, hd[1] + 7]], 4), 28.0, 28.2],
      [arc(-30, -22, 21.5, 21.5, .5, .5 + TAU, 26), 28.05, 28.3],
      [oval.map(q => [q[0] + .8, q[1] - .6]), 28.15, 28.38],
      [[[0, -19], [24, -52], [-8, -49], [0, -19], [-30, -22]], 28.2, 28.42],
      [[[p.x - 1, p.y + 12], [p.x + 6, -30], [9, -3]], 28.3, 28.48]
    ];
    gr.forEach((g, i) => { const pr = clamp((tq - mG(g[1])) / (mG(g[2]) - mG(g[1])), 0, 1); if (pr <= 0) return; const Q = g[0], n = Q.length; K.rough(ctx, M.pts(Mb, Q.slice(0, Math.max(2, Math.ceil(n * pr)))), { seed: 950 + i, w: 2.6, n: 3, col: K.inkC(), a: .85 }); });
    // 3. paint arrives in patches (it misses its lines: the rig is told so)
    const blobs = [[p.x, p.y, 30, 28.25], [-30, -22, 27, 28.33], [hd[0], hd[1], 15, 28.41], [sp[7][0], sp[7][1], 13, 28.47], [2, -36, 24, 28.53], [36, -22, 27, 28.59], [hd[0] + 28, hd[1] + 4, 18, 28.67], [4, -18, 20, 28.75]];
    let open = 0; const clip = [];
    blobs.forEach((b, i) => { const b3 = k0 + .75 * D + (b[3] - 28.25) / .5 * (.25 * D - .2), g = key(tq, [[b3, 0], [b3 + .2, 1, 'out']]); if (g <= 0) return; if (g >= 1) open++; const Q = []; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, r = b[2] * g * (.82 + .3 * h2(i * 31 + j, K.boilN >> 1 & 3)); Q.push([b[0] + Math.cos(a) * r, b[1] + Math.sin(a) * r]); } clip.push(K.warpPts(M.pts(Mb, Q))); });
    if (!clip.length) return;
    ctx.save();
    if (open < blobs.length) { ctx.beginPath(); for (const Q of clip) { ctx.moveTo(Q[0][0], Q[0][1]); for (let j = 1; j < Q.length; j++) ctx.lineTo(Q[j][0], Q[j][1]); ctx.closePath(); } ctx.clip(); }
    // the near foot finds its pedal
    const fp = key(tq, [[29.02, 0], [29.18, 1, 'io']]), pd = footOf({ mode: 'pedal' }, bp, false);
    p.legN = lp({ tx: 12, ty: -2.7, foot: .1 }, pd, fp); p.legN.ty -= 5 * Math.sin(Math.PI * fp);
    rider(ctx, vw(Mb, LOOK.newborn, st.light), p, bp, LOOK.newborn);
    ctx.restore();
  };

  const PROP = { wheel: 1.25, wheel2: 1.7, crank: 1.3, steer: .85, rot: .32, piv: 36, ys: .86, frontShape: OVAL, noPitch: 1 };
  /* s13 : lying where it fell, its bicycle behind it. Its eye follows him as he comes; as he kneels it makes itself small. */
  DRAW.s13 = function (ctx, f, cm) {
    const st = ST.s13, s = st.scale * SMALL, tq = f.tq, ox = st.newborn[0] - 22 * s, look = LOOK.newborn, k0 = T.kneel[0], k1 = T.kneel[1];
    bikeOnly(ctx, vw(M.mul(cm, M.trs(M.id(), ox - 40 * s, st.ground + 2 * s, 0, s, s)), look, st.light), PROP);
    const p = lyingPose(), small = key(tq, [[k0 + .1, 0], [k0 + .9, 1, 'io'], [k1, 1]]);
    p.neck.a = key(tq, [[38.0, .2], [38.25, .2], [38.5, -.1, 'io'], [k0, -.12], [k0 + .9, .32, 'io']]);
    p.neck.len = lerp(.9, .74, small); p.neck.s = lerp(.25, .75, small); p.neck.c = lerp(.1, .4, small);
    p.head = key(tq, [[38.0, .22], [38.5, .06, 'io'], [k0, .06], [k0 + .9, .55, 'io']]);
    p.body = lerp(.3, .38, small); p.y += 1.6 * small; p.x -= 2 * small;
    p.eye.open = key(tq, [[38.0, .3], [38.12, .3], [38.24, .62, 'io'], [38.9, .6], [38.96, .1, 'in'], [39.04, .58, 'out'], [k0 + .3, .55], [k0 + .9, .2, 'io'], [k1, .16], [k1 + .2, .22]]);
    // he is behind it (screen left): the eye goes back over its shoulder and follows him in
    p.eye.lx = key(tq, [[38.0, .2], [38.22, .2], [38.32, -.95, 'snap'], [38.9, -.8], [39.3, -.6, 'io'], [k0 + .6, -.35, 'io'], [k1, -.4]]);
    p.eye.ly = key(tq, [[38.3, .1], [39.0, -.05], [k0 + .6, -.2, 'io'], [k1, .25, 'io']]);
    p.eye.pupil = key(tq, [[38.3, 1.35], [k0, 1.25], [k0 + .6, 1.45, 'io']]);
    p.brow = key(tq, [[38.2, -.55], [38.4, -.85, 'io'], [k0, -.75], [k0 + .8, -1, 'io']]);
    p.wingN.tx = lerp(46, 34, small); p.wingN.ty = lerp(-3, -6, small); p.wingN.curl = lerp(.05, .7, small); p.wingN.spread = lerp(.45, .15, small);
    p.legN.tx += 3 * small; p.legF.tx += 3 * small; p.crest = .3 - .15 * small; p.tail = .3 - .1 * small;
    // it breathes: slow while it watches him come, quicker and shallower as he kneels
    p.breath = key(tq, [[38.0, .1], [38.55, .8, 'io'], [39.15, .1, 'io'], [39.7, .75, 'io'], [40.05, .2, 'io'], [40.4, .65, 'io'], [40.75, .15, 'io'], [41.1, .6, 'io'], [41.4, .35, 'io']]); p.y -= 1.1 * p.breath; p.body -= .03 * p.breath;
    // as he kneels it gathers itself off the ground into the cowering crouch s14 opens on: feet under it, head low
    const g = key(tq, [[40.3, 0], [40.55, .25, 'io'], [41.0, 1, 'io']]);
    let q = p;
    if (g > 0) {
      const c = R.pose(); c.scarf = 0; c.x = p.x; c.y = -29; c.body = .16; c.neck = { a: -.22, s: .74, c: 0, len: 1, k: .55, ku: .46 }; c.head = .3; c.eye = Object.assign({}, p.eye); c.brow = p.brow;
      c.legN = { tx: c.x + 6, ty: -2.7, foot: .9 }; c.legF = { tx: c.x - 2, ty: -2.7, foot: 1 }; c.wingN = { mode: 'reach', tx: c.x + 14, ty: -2, bend: 1, hand: .3, spread: .3, curl: .3 }; c.breath = p.breath; c.crest = .1; c.tail = .1;
      q = lp(p, c, g); q.y -= 3 * Math.sin(Math.PI * g); q.neck.a += .25 * Math.sin(Math.PI * g); q.head += .2 * Math.sin(Math.PI * g);   // the head stays low while the body comes up
      if (g >= 1) q.wingN = { mode: 'fold' };
    }
    bird(ctx, vw(M.mul(cm, M.trs(M.id(), ox, st.ground, 0, s, s)), look, st.light), q, look);
  };

  /* s14 : under his hand. It flinches (eye shut, neck pulled down), finds the hand is still there, and leans in.
     A breath. Where the hand rests the feathers of its neck dent. */
  DRAW.s14 = function (ctx, f, cm) {
    const st = ST.s14, ts = f.tsq, t0 = f.sh.t0, flinch = st.flinch(ts), con = T.contact - t0, fl1 = T.flinch[1] - t0, l0 = T.lean[0] - t0, l1 = T.lean[1] - t0;
    const q = R.pose();
    const F = Math.max(0, flinch);   // the flinch is in the whole body: shoulders hunch, it draws together, a shudder
    q.body = .16 + flinch * .03 + F * .12; q.neck = { a: -.22 + flinch * .11, s: .74 + flinch * .08, c: 0, len: 1 - Math.max(0, flinch) * .05, k: .55, ku: .46 }; q.head = .3 + flinch * .1 + key(ts, [[l0, 0], [l1, -.08, 'io']]);
    q.eye = {
      open: key(ts, [[0, .58], [.9, .6], [.98, .1, 'in'], [1.06, .6, 'out'], [con - .3, .66], [con, .72], [con + .05, .4, 'snap'], [con + .12, .74, 'out'], [con + .2, .03, 'snap'], [fl1 + .12, .08], [fl1 + .3, .1], [fl1 + .42, .38, 'io'], [l0, .44], [l0 + .5, .3, 'io'], [l1, .06, 'io'], [6, 0]]),
      low: .1 + Math.max(0, flinch) * .5 + key(ts, [[l0, 0], [l1, .2, 'io']]),
      lx: key(ts, [[0, .1], [.8, .15], [1.5, .45, 'io'], [con - .3, .55], [con, .5], [fl1 + .3, .5], [fl1 + .5, .85, 'io'], [l0 + .3, .8], [l1, .3, 'io']]),
      ly: key(ts, [[0, -.5], [1.5, -.75, 'io'], [con, -.7], [fl1 + .3, -.6], [fl1 + .5, -.9, 'io'], [l0 + .3, -.85], [l1, -.3, 'io']]),
      pupil: key(ts, [[0, 1.2], [con, 1.3], [fl1 + .4, 1.45], [l0 + .4, 1.25, 'io']]), wet: 0, hl: [-.3, -.4]
    };
    q.brow = key(ts, [[0, -.7], [con, -.75], [con + .12, -.85], [con + .2, -1, 'snap'], [fl1 + .4, -.85], [l0, -.7, 'io'], [l1, -.3, 'io']]);
    q.crest = key(ts, [[con + .12, 0], [con + .2, -.3, 'snap'], [con + .42, .15, 'io'], [con + .67, 0, 'io'], [l1, -.1]]);
    q.scarf = 0; q.wingN = { mode: 'fold' }; q.tail = -.25 * F; q.legN = { tx: 6 - 3 * F, ty: 26 - 2 * F, foot: .9 }; q.legF = { tx: -2, ty: 27, foot: 1 };
    // breathing, keyed: a held breath while the hand hovers, a gasp at the flinch, a long breath out as it leans in
    q.breath = key(ts, [[0, .35], [.8, .55, 'io'], [1.6, .3, 'io'], [2.2, .45, 'io'], [con - .2, .5], [con + .12, .5], [con + .22, .78, 'snap'], [fl1 + .35, .6], [l0 + .1, .55], [l0 + .8, .85, 'io'], [l1 + .5, .12, 'io'], [6, .2]]);
    const press = key(ts, [[0, 0], [con, 0], [con + .1, .35, 'out'], [fl1, .3], [l0, .55, 'io'], [l1, 1, 'io'], [6, 1]]);
    const c = st.contact, sk = st.sink ? st.sink(ts) : press * .7, shud = key(ts, [[con + .12, 0], [con + .2, 1], [con + .62, 0, 'out']]) * (h2(K.boilN, 3) - .5) * 2;
    const hunch = M.mul(M.tr(0, 17), M.mul(M.sc(1 + .05 * F, 1 - .07 * F), M.tr(0, -17)));
    /* the neck under his hand, at the contact mark, moves down by 9 px * flinch(ts) + 10 px * sink(ts) (the whole body sinking)
       + 2.2 units * sink(ts) (the nape giving: gaussian, radius 8 units round the mark): about 31 px at sink 1; the feathers spread round the dent */
    const S = st.small.scale, r0 = st.small.root;
    // its bicycle lies flat on the road further back, beyond its head: small, clear of both birds and of the wing
    bikeOnly(ctx, vw(M.mul(cm, M.trs(M.id(), 1745, 828, 0, 3.1, 3.1)), NB14, st.light), { wheel: 1.25, wheel2: 1.7, crank: 1.3, steer: .8, ys: .3, rot: .03, piv: 0, frontShape: OVAL, noPitch: 1 });
    // planted: belly and folded feet on the road, a contact shadow under it
    const GY = r0[1] + 9.5 * S, gl = 9.5 - (flinch * 9 + 10 * sk) / S;
    K.fill(ctx, crom([[r0[0] - 34 * S, GY + 1], [r0[0] - 10 * S, GY - 2.4 * S], [r0[0] + 22 * S, GY - 2 * S], [r0[0] + 34 * S, GY + .5 * S], [r0[0] + 12 * S, GY + 3 * S], [r0[0] - 20 * S, GY + 2.6 * S]], 5, true), K.graded([70, 58, 70]), { a: .3, wob: 6, seed: 141 });
    q.legN = { tx: 9 - 3 * F, ty: gl - 1.2, foot: .05 }; q.legF = { tx: 3 - 2 * F, ty: gl - 1.8, foot: .05 };
    q.body += .05 * sk; q.neck.a += .06 * sk;   // the back and shoulders follow the nape down
    bird(ctx, vw(M.mul(cm, M.mul(M.trs(M.id(), r0[0] + shud * 1.6, r0[1] + flinch * 9 + 10 * sk + shud * .8, 0, S), hunch)), NB14, st.light), q, NB14,
      { dent: { scr: [c[0], c[1] + flinch * 9 + 10 * sk], dir: [0, 1], amt: ts > con ? 2.2 * sk : 0, rad: 8 } });
  };

  /* s15 : it sits up and watches the scarf come off him; holds very still while it is wrapped (the base of its
     neck at STAGE.s15.scarfAt); from T.scarfOn it wears it (it is far too big), looks down at the red and
     touches it with a wingtip. It faces him (screen left). */
  function sitPose() {
    const p = R.pose(); p.scarf = 0; p.x = 0; p.y = 0; p.body = -.78; p.breath = .3;
    p.neck = { a: -1.5, s: .5, c: .25, len: .9, k: .55, ku: .46 }; p.head = .16;
    p.eye = { open: .7, low: .12, lx: .5, ly: .1, pupil: 1.2, wet: 0, hl: [-.3, -.4] }; p.brow = -.5; p.tail = .2;
    return p;
  }
  DRAW.s15 = function (ctx, f, cm) {
    const st = ST.s15, s = st.scale * SMALL, tq = f.tq, so = T.scarfOff, wr = T.wrap, on = T.scarfOn;
    const p = sitPose(), sp3 = spine(chickPose(p, LOOK.newborn))[3], ox = st.scarfAt[0] + s * (p.x + sp3[0]), oy = st.scarfAt[1] - s * (p.y + sp3[1]), gl = (st.ground - oy) / s;
    // before the wrap it may move; from wr[0] it holds the wrap pose exactly
    const w = key(tq, [[47.2, 0], [so[0] + .1, 0], [so[0] + .4, 1, 'io'], [so[1] - .15, 1], [wr[0], 0, 'io']]);
    p.neck.a -= .1 * w; p.neck.len += .04 * w; p.head -= .2 * w;
    p.eye.lx = key(tq, [[47.2, .45], [so[0] + .05, .7, 'snap'], [so[1] - .2, .8], [wr[0] + .1, .55, 'io'], [wr[0] + .6, .45], [on, .4], [on + .14, .15, 'io'], [49.4, .12]]);
    p.eye.ly = key(tq, [[47.2, .2], [so[0] + .05, -.25, 'snap'], [so[0] + .5, -.45, 'io'], [so[1] - .1, .1, 'io'], [wr[0] + .3, .35, 'io'], [on, .45], [on + .14, .85, 'io'], [49.4, .9]]);
    p.eye.open = key(tq, [[47.2, .55], [so[0] + .05, .75, 'out'], [47.75, .78], [47.81, .08, 'in'], [47.88, .74, 'out'], [wr[0] + .5, .7], [wr[0] + .85, .45, 'io'], [on, .5], [on + .12, .7, 'io'], [on + .3, .66], [on + .34, .2, 'in'], [49.4, .55, 'out']]);
    p.eye.pupil = key(tq, [[47.2, 1.3], [so[0] + .3, 1.5, 'io'], [wr[0] + .4, 1.25], [on, 1.25], [on + .14, 1.5, 'io']]);
    p.brow = key(tq, [[47.2, -.6], [so[0] + .2, -.85, 'io'], [wr[0], -.6], [wr[0] + .8, -.4, 'io'], [on, -.45], [on + .16, -.85, 'io'], [49.4, -.7]]);
    p.head += key(tq, [[on, 0], [on + .06, -.03, 'io'], [on + .2, .36, 'io'], [49.4, .4]]); p.neck.c += key(tq, [[on, 0], [on + .2, .18, 'io']]);
    p.breath = key(tq, [[47.2, .3], [47.6, .5, 'io'], [wr[0] - .1, .35, 'io'], [wr[1], .35], [on + .05, .55, 'io']]);
    p.crest = key(tq, [[so[0], 0], [so[0] + .1, -.2, 'out'], [so[0] + .35, .1], [wr[0], 0]]);
    p.legN = { tx: 13, ty: gl - 2.7, foot: .05 }; p.legF = { tx: 9, ty: gl - 3.4, foot: .08 };
    // its near wing props it on the ground; at the end it lifts to touch the red
    const tch = key(tq, [[on + .08, 0], [on + .32, 1, 'back'], [49.4, 1]]), at = [sp3[0] + 5, sp3[1] + 2.5];
    p.wingN = { mode: 'reach', tx: lerp(18, at[0] + 4, tch), ty: lerp(gl - 6, at[1] + 1, tch), bend: 1, hand: lerp(.5, -.3, tch), spread: lerp(.4, .25, tch), curl: lerp(.1, .55, tch), press: key(tq, [[on + .3, 0], [on + .38, .45, 'out']]) };
    p.wingF = { mode: 'fold' };
    if (tq >= on) { p.scarf = 1; p.scarfFlow = { wind: .12 + .12 * PEL.gust(tq, ox), phase: tq * 3, lift: -.15 }; }
    bird(ctx, vw(M.mul(cm, M.trs(M.id(), ox, oy, 0, -s, s)), NB_SCARF, st.light), p, NB_SCARF);
  };

  /* s07 : the circler, seen past his wheels on the flat ground beyond the road */
  DRAW.s07 = function (ctx, f) { circlerOnLayer(ctx, f, ST.s07.circler, 's07'); };

  /* s08 : the circler slides past behind him; then he overtakes the carrier walking on the far verge.
     As he passes it looks up at him, hitches the bicycle higher, and keeps walking. */
  DRAW.s08c = function (ctx, f) { circlerOnLayer(ctx, f, ST.s08.circler, 's08'); };
  function carrier08X(t) { const c = ST.s08.carrier, v = (c.walk || 1) / UNIT; return layerX(camAt('s08', c.passT), c.d, 960) + (t - c.passT) * v * c.scale; }
  DRAW.s08k = function (ctx, f) {
    const st = ST.s08, c = st.carrier, tq = f.tq, v = (c.walk || 1) / UNIT;
    // it looks up at him while it is still beside him (before he covers it), and hitches the bicycle once he is by
    const up = key(tq, [[c.passT - 1.3, 0], [c.passT - 1.08, 1, 'io'], [c.passT - .62, 1], [c.passT - .4, .15, 'io']]);
    const hz = c.passT - .72, hitch = key(tq, [[hz, 0], [hz + .1, 1.5, 'in'], [hz + .22, -5, 'out'], [hz + .42, -3.6, 'io']]), dip = key(tq, [[hz, 0], [hz + .1, 1.8, 'in'], [hz + .22, -.6, 'out'], [hz + .4, 0, 'io']]);
    const heave = key(tq, [[hz + .06, 0], [hz + .18, 1, 'out'], [hz + .4, 0, 'io']]);
    const lm = PEL.camM(f.cam, c.d), cx = carrier08X(f.t), dd = (f.t - 21.2) * v, fN = step(dd, 40, 0, 5), fF = step(dd, 40, .5, 5);
    grounded(ctx, lm, cx, c.ground, c.scale, [fN[1] ? 99 : fN[0] + 2, fF[1] ? 99 : fF[0]].filter(w => w < 90), tq, 77);
    carrierDraw(ctx, M.mul(lm, M.trs(M.id(), cx, c.ground, 0, c.scale, c.scale)), st.light, (f.t - 21.2) * v, tq, { up, back: up, hitch, dip, heave });
  };

  /* s18 : the procession. Behind him along the path into the grass, facing screen left, each with its own rhythm:
     the newborn in the scarf on its oval wheel, wobbling but riding; the circler weaving in arcs but getting
     there; the carrier walking fast; knot-neck; legs-through-the-frame. */
  let PATH = null;
  function pathAt(u) {
    const st = ST.s18; if (u >= 0) return st.path(u);
    if (st.path.length && u < 0) { const q = st.path(u), a = st.path(0); return [q[0], q[1], Math.min(q[2], a[2] * 1.08)]; }   // off screen behind: further down the road, no bigger than at the lens
    const a = st.path(0), b = st.path(1 / 6), k = -u * 6; return [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k, a[2] + (a[2] - b[2]) * k];
  }
  function pathUnits(u) {   // distance along the path in rig units (the wheels roll by this)
    if (!PATH) { PATH = new Float32Array(401); for (let i = 1; i <= 400; i++) { const a = pathAt((i - 1) / 400), b = pathAt(i / 400); PATH[i] = PATH[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]) / ((a[2] + b[2]) / 2); } }
    if (u <= 0) { const a = pathAt(0), b = pathAt(.01); return u * 100 * Math.hypot(b[0] - a[0], b[1] - a[1]) / a[2]; }
    const x = clamp(u, 0, 1) * 400, i = Math.min(399, Math.floor(x)); return PATH[i] + (PATH[i + 1] - PATH[i]) * (x - i);
  }
  // each walks its own line a little off his: nearer the lens or further from it, never in single file
  const FL = ST.s18.follow || [.09, .17, .25, .33, .41];
  // the newborn in the scarf right behind him on his line; the others spaced out, alternating sides, gaps uneven
  const LAG18 = { nb: [FL[0], 0], ci: [.84, -1.1], ca: [1.08, 1.0], kn: [1.32, -1.1], lg: [1.56, 1.0] };   // he and the small one first; each of the others enters from off screen behind, about 1.3 s apart   // wide gaps: near the lens each one is big, so each needs its own patch of field
  function at18(id, t) { const st = ST.s18, L = LAG18[id], side = L[1], u = st.heroU(t) - L[0], pt = pathAt(u); const sc = id === 'nb' ? pt[2] : Math.min(pt[2], 1.75); return { u, pt: [pt[0] + side * 16 * sc, pt[1] + side * 30 * sc, sc * (1 + side * .07)], d: pathUnits(u) }; }   // the followers are kept a little smaller than the lens would make them, so they never stack
  function circ18X(a) { const ph = a.d / 30; return [a.pt[0] + Math.sin(ph) * 8 * a.pt[2], a.pt[1] - Math.cos(ph) * 30 * a.pt[2] * .14]; }
  // the newborn: his scarf on it, its oval wheel, wobbling but riding
  DRAW.s18nb = function (ctx, f, cm) {
    const tq = f.tq, a = at18('nb', f.t), s = a.pt[2] * SMALL, p = nbBase(), w1 = n1(tq * 1.6, 11), w2 = n1(tq * 2.3 + 4, 12);
    p.body = -.3 + .1 * w2; p.neck.a = -1.36 - .12 * w1; p.head = .1 + .08 * w2; p.eye.open = .85; p.eye.lx = .6; p.brow = -.2; p.crest = .2 * w1;
    p.scarf = 1; p.scarfFlow = { wind: .55 + .3 * PEL.gust(tq, a.pt[0]), phase: tq * 8, lift: 0 }; p.wingN = { mode: 'grip', lag: .2 * w1 }; p.wingF = { mode: 'grip' };
    const bp = { wheel: a.d / 22, wheel2: ANG0 + a.d / 22, crank: a.d / 22 / 2.1, steer: .4 * n1(tq * 1.9, 13), rot: .035 * w1, piv: 0, frontShape: OVAL };
    rider(ctx, vw(M.mul(cm, M.trs(M.id(), a.pt[0], a.pt[1], 0, -s, s)), NB_SCARF, ST.s18.light), p, bp, NB_SCARF);
  };
  // the circler: weaving, its front wheel still set to one side, but getting there
  DRAW.s18ci = function (ctx, f, cm) {
    const a = at18('ci', f.t), s = a.pt[2], ph = a.d / 30, psi = .95 * Math.sin(ph), xy = circ18X(a);
    const sx = Math.max(.3, Math.cos(psi)), crank = a.d / 22 / 2.1, p = circlerPose(-Math.PI / 2, crank, smooth(.75, 1, Math.cos(psi)));
    p.eye.lx = .5 + .3 * Math.sin(psi);
    rider(ctx, vw(M.mul(cm, M.trs(M.id(), xy[0], xy[1], -.05 * Math.sin(psi), -s * sx, s)), LOOK.circler, ST.s18.light), p, { wheel: a.d / 22, crank, steer: .5 }, LOOK.circler);
  };
  // the carrier, walking fast with the bicycle on its back
  DRAW.s18ca = function (ctx, f, cm) { const a = at18('ca', f.t), s = a.pt[2]; carrierDraw(ctx, M.mul(cm, M.trs(M.id(), a.pt[0], a.pt[1], 0, -s, s)), ST.s18.light, a.d, f.tq, { fast: 1, up: .25 }); };
  // knot-neck
  DRAW.s18kn = function (ctx, f, cm) { const a = at18('kn', f.t), s = a.pt[2], crank = a.d / 22 / 2.1 + 2; rider(ctx, vw(M.mul(cm, M.trs(M.id(), a.pt[0], a.pt[1], 0, -s, s)), LOOK.knot, ST.s18.light), knotPose(crank, f.tq), { wheel: a.d / 22, crank }, LOOK.knot); };
  // legs-through-the-frame, scooting
  DRAW.s18lg = function (ctx, f, cm) { const a = at18('lg', f.t), s = a.pt[2]; rider(ctx, vw(M.mul(cm, M.trs(M.id(), a.pt[0], a.pt[1], 0, -s, s)), LOOK.legs, ST.s18.light), legsPose(a.d, f.tq), { wheel: a.d / 22, crank: 2.4 }, LOOK.legs); };

  /* s06 : the extreme wide. We meet them here, small and clear, before he passes them: the circler going round
     and round on the open ground just beyond the road ahead of him, leaning toward the road each time it faces
     right; the carrier far ahead on the road, bike on its back, walking toward screen right. */
  const S06C = { x: 1225, a: 70, far: 16, lean: 15.4 }, S06K = { x0: 1500, v: 34 };
  function s06circ(t) { const st = ST.s06, ph = -Math.PI / 2 + (t - S06C.lean) * TAU / 3.6, z = -Math.sin(ph), x = S06C.x + S06C.a * Math.cos(ph); return { ph, x, y: st.roadY(x) - st.half(x) - S06C.far + z * 5, s: st.scale(x) * .9 * (1 + .05 * z) }; }
  function s06carr(t) { const st = ST.s06, x = S06K.x0 + (t - 14) * S06K.v; return { x, y: st.roadY(x) - st.half(x) * .35, s: st.scale(x) }; }
  DRAW.s06c = function (ctx, f, cm) { const a = s06circ(f.t); circlerDraw(ctx, cm, a.x, a.y, a.s, a.ph, a.ph, ST.s06.light); };
  DRAW.s06k = function (ctx, f, cm) { const a = s06carr(f.t); carrierDraw(ctx, M.mul(cm, M.trs(M.id(), a.x, a.y, 0, a.s, a.s)), ST.s06.light, (a.x - S06K.x0) / a.s, f.tq, {}); };

  /* ---------- drawings are made on twos and held ----------
     Each character is drawn once per drawing (12 a second) onto its own sheet, from the drawing's time alone, and
     that sheet is laid down every frame where the character's travel and the camera put it. A pure function of
     time: the sheet's content depends only on the drawing index, so any frame in any order looks the same.
     stagger spreads the redraws of a crowd over different frames (a fifth of a drawing each). */
  const CACHE = {};
  function gradeAt(id, t) { const st = ST[id], g = st && st.grade, sh = PEL.SHOTS.find(q => q.id === id); if (!g) return 'neutral'; if (typeof g === 'string') return g; return K.gradeMix(g[0], g[1], smooth(.1, .9, (t - sh.t0) / (sh.t1 - sh.t0))); }
  function held(c, f, slot, stagger, box, matAt, draw) {
    const sh = f.sh, id = sh.id, di = Math.floor((f.t - sh.t0) * PEL.TWOS + stagger + 1e-6), tq = Math.max(sh.t0, sh.t0 + (di - stagger) / PEL.TWOS);
    const k = c.getTransform().a, Mq = matAt(tq), o0 = M.ap(Mq, 0, 0), o1 = M.ap(matAt(f.t), 0, 0), key = id + ':' + di + ':' + k;
    let e = CACHE[slot]; if (!e) e = CACHE[slot] = { cv: K.canvas(8, 8), key: '' };
    if (e.key !== key) {
      const bb = PEL.bbox(M.pts(Mq, [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]]));
      const X0 = Math.floor(Math.max(-300, bb[0])) - 30, Y0 = Math.floor(Math.max(-300, bb[1])) - 30, X1 = Math.ceil(Math.min(2220, bb[2])) + 30, Y1 = Math.ceil(Math.min(1380, bb[3])) + 30;
      const cw = Math.max(8, Math.ceil((X1 - X0) * k)), ch = Math.max(8, Math.ceil((Y1 - Y0) * k));
      if (e.cv.width < cw || e.cv.height < ch) { e.cv.width = Math.max(e.cv.width, cw); e.cv.height = Math.max(e.cv.height, ch); }
      const x = e.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, e.cv.width, e.cv.height); x.setTransform(k, 0, 0, k, -X0 * k, -Y0 * k);
      const g0 = K.grade, b0 = K.boilN, lw = K.lw, wb = K.wob;
      K.setGrade(gradeAt(id, tq)); K.boilN = sh.i * 1000 + di;
      const f2 = Object.assign({}, f, { t: tq, ts: tq - sh.t0, tq, tsq: tq - sh.t0, d: di, u: (tq - sh.t0) / (sh.t1 - sh.t0), cam: camAt(id, tq) });
      try { draw(x, f2, PEL.camM(f2.cam, 1)); } finally { K.grade = g0; K.boilN = b0; K.lw = lw; K.wob = wb; }
      e.key = key; e.X0 = X0; e.Y0 = Y0; e.w = cw; e.h = ch;
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    c.drawImage(e.cv, 0, 0, e.w, e.h, Math.round((e.X0 + o1[0] - o0[0]) * k), Math.round((e.Y0 + o1[1] - o0[1]) * k), e.w, e.h);
    c.restore();
  }
  const camMat = (id, t, d) => PEL.camM(camAt(id, t), d == null ? 1 : d);
  const RIDE_BOX = [-75, -150, 130, 14];
  MIS.s06 = function (ctx, f, cm, pass) {
    if (pass !== 'back') return;
    held(ctx, f, 's06c', 0, RIDE_BOX, t => { const a = s06circ(t); return M.mul(camMat('s06', t), M.trs(M.id(), a.x, a.y, 0, a.s, a.s)); }, DRAW.s06c);
    held(ctx, f, 's06k', .5, [-80, -150, 130, 14], t => { const a = s06carr(t); return M.mul(camMat('s06', t), M.trs(M.id(), a.x, a.y, 0, a.s, a.s)); }, DRAW.s06k);
  };
  MIS.s10 = function (ctx, f, cm, pass) {
    if (pass !== 'back') return;
    const st = ST.s10, s = st.scale * SMALL;
    held(ctx, f, 'nb', 0, [-90, -170, 230, 16], t => M.mul(camMat('s10', t), M.trs(M.id(), st.newborn[0] + key(Math.min(t, FALL0), D10) * s, st.ground, 0, s, s)), DRAW.s10);
  };
  MIS.s13 = function (ctx, f, cm, pass) {
    if (pass !== 'back') return;
    const st = ST.s13, s = st.scale * SMALL;
    held(ctx, f, 'nb', 0, [-130, -90, 140, 16], t => M.mul(camMat('s13', t), M.trs(M.id(), st.newborn[0], st.ground, 0, s, s)), DRAW.s13);
  };
  MIS.s14 = function (ctx, f, cm, pass) {
    if (pass !== 'back') return;
    const st = ST.s14;
    held(ctx, f, 'nb', 0, [-50, -75, 122, 45], t => M.mul(camMat('s14', t), M.trs(M.id(), st.small.root[0], st.small.root[1], 0, st.small.scale)), DRAW.s14);
  };
  MIS.s15 = function (ctx, f, cm, pass) {
    if (pass !== 'back') return;
    const st = ST.s15, s = st.scale * SMALL;
    held(ctx, f, 'nb', 0, [-120, -120, 90, 60], t => M.mul(camMat('s15', t), M.trs(M.id(), st.scarfAt[0], st.scarfAt[1], 0, s, s)), DRAW.s15);
  };
  function circMat(id, c) { const w = TAU / 3.6, tl = leanT(id, c); return t => { const ph = -Math.PI / 2 + (t - tl) * w, z = -Math.sin(ph); return M.mul(camMat(id, t, c.d), M.trs(M.id(), layerX(camAt(id, c.passT), c.d, 960) + 64 * Math.cos(ph) * c.scale, c.ground + z * 64 * c.scale * .1, 0, c.scale, c.scale)); }; }
  MIS.s07 = function (ctx, f, cm, pass) {
    if (pass !== 'back' || !ST.s07.circler) return;
    held(ctx, f, 'ci', 0, RIDE_BOX, circMat('s07', ST.s07.circler), DRAW.s07);
  };
  MIS.s08 = function (ctx, f, cm, pass) {
    if (pass !== 'back') return;
    const st = ST.s08;
    if (st.circler && f.t < 23.8) held(ctx, f, 'ci', 0, RIDE_BOX, circMat('s08', st.circler), DRAW.s08c);
    if (st.carrier && f.t > 22.6) held(ctx, f, 'ca', .5, [-80, -150, 130, 14], t => M.mul(camMat('s08', t, st.carrier.d), M.trs(M.id(), carrier08X(t), st.carrier.ground, 0, st.carrier.scale, st.carrier.scale)), DRAW.s08k);
  };
  MIS.s18 = function (ctx, f, cm, pass) {
    if (pass !== 'front') return;
    const m = (id, xy) => t => { const a = at18(id, t), q = xy ? xy(a) : a.pt; return M.mul(camMat('s18', t), M.trs(M.id(), q[0], q[1], 0, a.pt[2], a.pt[2])); };
    held(ctx, f, 's18nb', 0, RIDE_BOX, m('nb'), DRAW.s18nb);
    held(ctx, f, 's18ci', .2, RIDE_BOX, m('ci', circ18X), DRAW.s18ci);
    held(ctx, f, 's18ca', .4, [-130, -150, 80, 14], m('ca'), DRAW.s18ca);
    held(ctx, f, 's18kn', .6, RIDE_BOX, m('kn'), DRAW.s18kn);
    held(ctx, f, 's18lg', .8, RIDE_BOX, m('lg'), DRAW.s18lg);
  };
})();
