/* 20-bg-a.js : painted sets for the first half of the film (s01 to s08, plus s11 which shares s07's angle):
   pre-dawn town, his room, the wall of drawings, the golden road and the tracking sets.
   Each painter returns { layers: [...], marks: {...} } and is registered in PEL.bg.painters[setName]; the set a
   shot uses is named in PEL.STAGE[shotId].set. Everything here is painted ONCE, before playback; nothing runs per
   frame. Things that move (bell, washing, grass blades, glints, leaves, smoke) belong to the effects owner: this
   file paints the poles, the ground, the empty arch and hands over their positions as `marks`. See 18-paintkit.js. */
'use strict';
(function () {
  const { K, M, clamp, lerp, smooth, rng, n1, n2, n2p, crom, tone, mix, css, rgb, TAU, h2 } = PEL, BG = PEL.bg;
  const { PAD, VP, LW, LH, ramp, layer, grainFlat, grainAtop, melt, paintSky, cumulus, ridge, yAt, slopeAt, land } = BG;
  const LOOP = 4096, SKYP = 2560;            // repeat periods of the tracking layers (multiples of the 512 px grain tile)

  /* ============================== helpers ============================== */
  // a layer that repeats sideways with period P; world x 0..P, world y y0..y1
  // (the canvas is 2 px wider than the period, so neighbouring copies overlap and never leave a hairline between them)
  function loopL(d, pass, name, y0, y1, P, o) { return layer(d, pass, Object.assign({ name, w: P + 2, h: Math.round(y1 - y0), ox: 0, oy: y0, loop: P }, o || {})); }
  /* paint fn three times, one period apart, so whatever crosses an end comes back in at the other (fn must be
     deterministic). Opaque ground washes go in `base`, which is laid for all three copies BEFORE any strokes, so
     no copy's wash can paint over the strokes another copy carried across the seam. */
  function tile(L, fn, base) {
    const run = f => { for (let k = -1; k <= 1; k++) { L.x.save(); L.x.translate(k * L.loop, 0); f(L.x, k); L.x.restore(); } };
    if (base) run(base); run(fn);
  }
  const wrap = (x, P) => ((x % P) + P) % P;
  // periodic 1-D noise (-1..1) with `cells` features per period P, and a periodic line built from it
  const pn = (x, P, cells, seed) => n2p(x / P * cells, .5, seed, cells, 4);
  const pline = (P, base, amp, seed, cells) => x => base + amp * (.72 * pn(x, P, cells, seed) + .28 * pn(x, P, cells * 5, seed + 7));
  const linePts = (fn, x0, x1, step) => { const o = []; for (let x = x0; x <= x1 + .1; x += step) o.push([x, fn(x)]); return o; };
  // defocus a whole layer (rack focus / near-lens objects). Tracking layers are blurred across their seam.
  function blurL(L, amt) {
    let src = L.cv, m = 0;
    if (L.loop) { m = Math.ceil(amt * 8); const T = K.canvas(L.w + 2 * m, L.h), t = T.getContext('2d'); t.drawImage(L.cv, m - L.loop, 0); t.drawImage(L.cv, m + L.loop, 0); t.drawImage(L.cv, m, 0); src = T; }
    const sc = K.softCopy(src, amt), k = sc.width / src.width;
    L.x.save(); L.x.setTransform(1, 0, 0, 1, 0, 0); L.x.clearRect(0, 0, L.w, L.h); L.x.imageSmoothingQuality = 'high'; L.x.drawImage(sc, m * k, 0, L.w * k, sc.height, 0, 0, L.w, L.h); L.x.restore();
  }
  // a soft cast shadow (drawn small and enlarged so its edge is out of focus)
  function softShadow(c, pts, col, a, blur) {
    const b = PEL.bbox(pts), pad = blur * 4, w = b[2] - b[0] + pad * 2, h = b[3] - b[1] + pad * 2, s = 1 / Math.max(1, blur / 1.5);
    const T = K.canvas(w * s, h * s), t = T.getContext('2d'); t.scale(s, s); t.translate(pad - b[0], pad - b[1]); K.trace(t, pts); t.fillStyle = css(col); t.fill();
    const sc = K.softCopy(T, Math.max(1.2, blur * s * .6));
    c.save(); c.globalAlpha = a; c.imageSmoothingQuality = 'high'; c.drawImage(sc, b[0] - pad, b[1] - pad, w, h); c.restore();
  }
  // where the camera of a tracking shot is expected to be at the middle of the shot (it follows the bicycle)
  function trackCx(id, d) { const st = PEL.STAGE[id], sh = PEL.SHOTS.find(s => s.id === id), tm = (sh.t0 + sh.t1) / 2, camX = st.bikeX(tm) + 960 - st.bikeScreenX; return 960 + (camX - 960) * d; }
  const bleachF = (sat, lift, to) => c => { c = rgb(c); const l = .3 * c[0] + .59 * c[1] + .11 * c[2]; return mix([l + (c[0] - l) * sat, l + (c[1] - l) * sat, l + (c[2] - l) * sat], to || [242, 234, 216], lift); };
  const ID = c => rgb(c);

  /* ======================= the wall drawings (pencil pelicans on paper) =======================
     Each sheet is a different way of coming out wrong. 62 is his and is right. */
  const SKETCH = { feather: '#efe9dc', featherSh: '#d6d0c3', featherDk: '#c0b9ac', bill: '#eadfc8', billSh: '#d6c7aa', pouch: '#ede2cb', pouchSh: '#dacbae', nail: '#c9b696', skin: '#e8dacd', skinSh: '#d4c4b6', iris: '#bba57e', irisDk: '#8b7b62', pupil: '#48443f', eyeWhite: '#f3efe6', leg: '#dfcdae', legSh: '#cbb595', scarf: '#e6dfd2', scarfSh: '#d2cabd', frame: '#cdd3d0', frameSh: '#b8bfbc', tyre: '#8f8d92', rim: '#cbcbcb', metal: '#ababaf', metalSh: '#9a9aa0', leather: '#d0c3ac', leatherSh: '#bcae96', bag: '#d9d0bc', bagSh: '#c7bca6', tag: '#efe9dc' };
  const WRONG = {
    47: { bp: { rearShape: { n: 6 } } },                                   // a square back wheel
    48: { p: { neck: { a: -1.4, s: .5, c: .3, len: 1.1, k: 2.8, ku: .45 } } }, // a knot in the neck
    49: { twoBeaks: 1 },                                                   // two beaks
    50: { p: { legN: { tx: 27, ty: 12, foot: .5 }, legF: { tx: 31, ty: 6, foot: .3 } } },   // legs through the frame
    51: { bp: { frontShape: { ax: .55 } } },                               // a flattened front wheel
    52: { p: { neck: { a: -1.2, s: .3, c: .1, len: 1.95 }, head: .9 } },   // a neck far too long
    53: { p: { body: .75, head: -.5 } },                                   // pitched over the bars
    54: { bp: { rearShape: { n: 4 }, frontShape: { n: 4 } } },             // both wheels squarish
    55: { p: { head: 3.05 } },                                             // head on backwards
    56: { bp: { frontShape: { ax: 1.45 } } },                              // a tall egg of a front wheel
    57: { p: { neck: { a: -1.5, s: 1.7, c: .2, len: 1.25 } } },            // a neck like a spring
    58: { twoBeaks: 1, bp: { rearShape: { ax: .62 } } },                   // two beaks and an oval wheel
    59: { p: { legN: { tx: 2, ty: 92, foot: .1 }, legF: { tx: -5, ty: 96, foot: .1 } } },  // legs through the ground
    60: { p: { neck: { a: -1.2, s: .55, c: .25, k: -2.4, ku: .55 } }, bp: { frontShape: { n: 5 } } },
    61: { p: { neck: { a: -1.55, s: .45, c: .2, k: 2.1, ku: .58 }, head: -.35 }, bp: { frontShape: { n: 3.4 } } },
    62: {}
  };
  function sketchRider(c, SM, n, sc, gx, gy, o) {
    const R = PEL.rig; if (!R || !R.rider) return;
    const v = WRONG[n] || {}, p = R.ridePose(), bp = Object.assign({ wheel: n * .7, crank: n * 1.3 }, v.bp || {});
    p.scarf = 0; p.eye.open = .72; p.brow = n === 62 ? -.2 : 0; p.neck = { a: -1.38, s: .6, c: .25, len: 1 }; p.head = .1;
    if (v.p) for (const k in v.p) p[k] = v.p[k];
    const view = { M: M.mul(SM, M.trs(M.id(), gx, gy, 0, sc)), light: o.light || [.6, -.8], rough: o.rough, blue: o.blue || 0, pal: SKETCH, lw: o.lw || 1 };
    K.setGrade('neutral');
    R.rider(c, view, p, bp);
    if (v.twoBeaks && R.P) { const P = R.P, V = P.begin(c, view); V.M = P.bikeM(bp); const sk = P.solve(p); P.drawBill(M.trs(sk.H, 0, 0, -.62, 1), .05, 0); P.end(); }
  }
  /* one pinned sheet. s = { n, x, y, w, h, tilt, crossed } with x,y the top-left corner; u = detail scale (1 on the
     wide wall, ~3 in the close-up). The light comes from upper right, so shadows fall down and to the left. */
  function sheet(c, s, u, o) {
    o = o || {}; const R = rng(s.n * 31 + 7), w = s.w, h = s.h, SM = M.trs(M.id(), s.x + w / 2, s.y + h / 2, s.tilt || 0, 1), loc = P => M.pts(SM, P);
    const curl = (8 + R() * 14) * u, cornerL = R() < .55, jit = () => (R() - .5) * 2 * u;
    const out = cornerL
      ? [[-w / 2 + jit(), -h / 2 + jit()], [w / 2 + jit(), -h / 2 + jit()], [w / 2 + jit(), h / 2 + jit()], [-w / 2 + curl, h / 2], [-w / 2, h / 2 - curl]]
      : [[-w / 2 + jit(), -h / 2 + jit()], [w / 2 + jit(), -h / 2 + jit()], [w / 2, h / 2 - curl], [w / 2 - curl, h / 2], [-w / 2 + jit(), h / 2 + jit()]];
    softShadow(c, loc(out.map(p => [p[0] - 5 * u, p[1] + 7 * u + (p[1] > 0 ? 3 * u : 0)])), [28, 32, 52], .42, 5 * u);
    const paper = o.paper || [222, 219, 208];
    K.wash(c, loc(out), paper, { seed: s.n, mottle: 14, vary: .035, pool: .1, poolW: 2.2 * u, edge: .6 * u });
    c.save(); K.trace(c, loc(out)); c.clip();
    K.softBlob(c, ...M.ap(SM, w * .55, -h * .55), Math.max(w, h) * 1.05, o.warm || [246, 214, 180], o.warmA == null ? .42 : o.warmA);    // first light grazing the paper
    K.softBlob(c, ...M.ap(SM, -w * .6, h * .6), Math.max(w, h) * .9, [120, 128, 160], .16);
    // the drawing
    const sc = Math.min((w - 26 * u) / 118, (h - 46 * u) / 132);
    sketchRider(c, SM, s.n, sc, -2 * sc, h / 2 - 34 * u, { rough: o.rough == null ? (s.n === 62 ? .08 : .3 + R() * .3) : o.rough, blue: o.blue, light: o.light });
    c.restore();
    // the curled corner: the back of the paper, lifted, with its own small shadow under it
    const cc = cornerL ? [[-w / 2 + curl, h / 2], [-w / 2, h / 2 - curl], [-w / 2 + curl * .78, h / 2 - curl * .78]] : [[w / 2, h / 2 - curl], [w / 2 - curl, h / 2], [w / 2 - curl * .78, h / 2 - curl * .78]];
    K.wash(c, loc(cc), tone(paper, -.16), { seed: s.n + 3, mottle: 2, pool: .3, poolW: 1.2 * u });
    // lettered number
    K.text(c, 'no. ' + (s.n - 10), -w / 2 + 10 * u, h / 2 - 10 * u, 15 * u, { M: SM, col: [64, 62, 74], seed: s.n, w: 1.25 * u, still: true, a: .85 });
    // crossed out, by hand: graphite or blue pencil, never red
    if (s.crossed) {
      const col = R() < .5 ? [62, 60, 72] : [80, 102, 162], st = s.n % 4, a = -w / 2 + 12 * u, b = w / 2 - 12 * u, tt = -h / 2 + 12 * u, bb = h / 2 - 26 * u, j = () => (R() - .5) * 10 * u;
      const strokes = st === 0 ? [[[a + j(), tt + j()], [b + j(), bb + j()]], [[b + j(), tt + j()], [a + j(), bb + j()]]]
        : st === 1 ? [[[a + j(), bb + j()], [lerp(a, b, .5) + j(), lerp(bb, tt, .52)], [b + j(), tt + j()]]]
          : st === 2 ? [[[a + j(), bb - 20 * u], [b + j(), tt + 10 * u]], [[a + 14 * u, bb + j()], [b + j(), tt + 34 * u]]]
            : [[[a + j(), lerp(tt, bb, .3)], [b + j(), lerp(tt, bb, .25) + j()]], [[a + j(), lerp(tt, bb, .62)], [b + j(), lerp(tt, bb, .55) + j()]]];   // two lines struck through
      strokes.forEach((P, i) => K.line(c, loc(crom(P, 3)), { w: (2.6 + R()) * u, col, seed: s.n * 7 + i, wob: 1.2 * u, over: 7 * u, a: .82, still: true, t0: .08, t1: .12 }));
    }
    // pin or tape
    if (R() < .7) { const px = (R() - .5) * w * .2, py = -h / 2 + 9 * u, P = M.ap(SM, px, py), pc = R() < .4 ? [184, 160, 106] : R() < .6 ? [140, 147, 168] : [214, 208, 194];
      softShadow(c, M.pts(M.trs(M.id(), P[0] - 3 * u, P[1] + 4 * u, 0, 1), PEL.arc(0, 0, 4.4 * u, 4 * u, 0, TAU, 12)), [20, 22, 40], .5, 1.6 * u);
      K.dab(c, P[0], P[1], 9 * u, 4.4 * u, .3, pc, 1); K.dab(c, P[0] + 1.6 * u, P[1] - 1.6 * u, 3.4 * u, 1.3 * u, .3, tone(pc, .6), .9); }
    else for (const sx of [-1, 1]) { const P = M.ap(SM, sx * w * .42, -h / 2 + 2 * u); K.dab(c, P[0], P[1], 34 * u, 7 * u, (s.tilt || 0) + sx * .65, [226, 218, 186], .6); }
  }

  /* ================= SET: eye (s02) : a dim room before dawn, out of focus behind his head ================= */
  BG.painters.eye = function () {
    const L = layer(.3, 'back', { name: 'room' }), x = L.x, R = rng(202);
    paintSky(L, [[0, rgb('#262d49')], [.45, rgb('#323c5c')], [1, rgb('#3e4867')]], 21, PEL.H + 40);
    // the window, upper right, where the bell came from: cold light in four panes, a curtain falling past it
    const wx0 = 1360, wx1 = 1880, wy0 = -40, wy1 = 470;
    K.wash(x, [[wx0 - 40, wy0 - 30], [wx1 + 40, wy0 - 30], [wx1 + 40, wy1 + 40], [wx0 - 40, wy1 + 40]], rgb('#2b3150'), { seed: 203, mottle: 8, pool: 0 });
    K.wash(x, [[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]], rgb('#8ea4c8'), { seed: 204, mottle: 20, vary: .1, pool: .2, poolW: 20 });
    for (let i = 0; i < 26; i++) { const py = wy0 + R() * (wy1 - wy0); K.brush(x, [[wx0 + 10, py], [wx1 - 10, py + (R() - .5) * 20]], 30 + R() * 30, R() < .5 ? rgb('#b4c4dc') : rgb('#7d93ba'), { seed: 210 + i, a: .4, dry: .3 }); }
    K.brush(x, [[1610, wy0 - 20], [1616, wy1 + 20]], 26, rgb('#2c3352'), { seed: 230, a: .95 }); K.brush(x, [[wx0 - 10, 220], [wx1 + 10, 214]], 22, rgb('#2c3352'), { seed: 231, a: .95 });
    K.brush(x, [[wx0 - 20, wy1 + 30], [wx1 + 40, wy1 + 26]], 40, rgb('#56627f'), { seed: 232, a: .9 });                 // the sill catches a little light
    for (let i = 0; i < 7; i++) { const px = 1240 + i * 26 + R() * 10; K.brush(x, [[px, -60], [px + 8 + R() * 10, 500], [px - 6, 1140]], 30 + R() * 22, i % 2 ? rgb('#4c5677') : rgb('#38405e'), { seed: 240 + i, a: .8, dry: .2 }); }   // curtain folds
    for (let i = 0; i < 10; i++) K.softBlob(x, 1500 + R() * 400, 120 + R() * 360, 200 + R() * 260, rgb('#9fb4d4'), .12);
    // across the room: a dark wardrobe edge at left, the bed's pillow low in front
    K.wash(x, [[-200, -80], [260, -80], [300, 1140], [-200, 1140]], rgb('#1f2540'), { seed: 250, mottle: 14, vary: .1, pool: 0 });
    for (let i = 0; i < 30; i++) { const px = -PAD + R() * LW, py = 840 + R() * 280; K.brush(x, [[px, py], [px + 180 + R() * 260, py - 30 + R() * 40]], 50 + R() * 50, R() < .5 ? rgb('#7a86a6') : rgb('#5b6687'), { seed: 260 + i, a: .5, dry: .2 }); }
    for (let i = 0; i < 40; i++) { const px = -PAD + R() * LW, py = R() * PEL.H; K.brush(x, [[px, py], [px + 80 + R() * 160, py + (R() - .5) * 30]], 20 + R() * 40, R() < .5 ? rgb('#27304c') : rgb('#46557a'), { seed: 220 + i, a: .18, dry: .4 }); }
    blurL(L, 9);
    grainFlat(L, .5);
    // nearer: the pillow under his head, softer but not so far gone
    const N = layer(.6, 'back', { name: 'pillow' }), nx = N.x;
    const pil = crom([[-200, 900], [200, 860], [700, 905], [1200, 880], [1700, 930], [2100, 900], [2100, 1160], [-200, 1160]], 6, true);
    K.wash(nx, pil, rgb('#6d7898'), { seed: 270, mottle: 40, vary: .14, pool: .15, poolW: 16 });
    for (let i = 0; i < 40; i++) { const px = -PAD + R() * LW, py = 920 + R() * 200; K.brush(nx, [[px, py], [px + 120 + R() * 200, py + (R() - .5) * 50]], 18 + R() * 30, R() < .4 ? rgb('#94a0bd') : rgb('#56607f'), { seed: 280 + i, a: .45, dry: .3 }); }
    blurL(N, 5);
    grainAtop(N, .45);
    return { layers: [L, N], marks: { window: [wx0, wy0, wx1 - wx0, wy1 - wy0] } };
  };

  /* ================= SET: town (s01) : the seaside town before dawn, wide ================= */
  BG.painters.town = function () {
    const st = PEL.STAGE.s01, HZ = st.horizon, TW = st.tower, BL = st.bell, WIN = st.hisWindow, R = rng(101), layers = [];
    // --- sky: deep indigo, a thin pale band at the horizon, a few stars
    const sky = layer(0, 'back', { name: 'sky' });
    paintSky(sky, [[0, rgb('#151a33')], [.34, rgb('#20284a')], [.62, rgb('#333d66')], [.8, rgb('#58628c')], [.92, rgb('#9097b2')], [.975, rgb('#c3bfc4')], [1, rgb('#b0b3c4')]], 11, HZ + 6);
    for (let i = 0; i < 70; i++) { const px = -PAD + R() * LW, py = -VP + Math.pow(R(), 1.5) * 420, r = .8 + R() * 1.8; K.dab(sky.x, px, py, r * 2.2, r, R() * 3, [222, 226, 240], .25 + R() * .5); }
    for (let i = 0; i < 6; i++) { const y = HZ - 70 + R() * 50, x0 = -PAD + R() * 1600, len = 300 + R() * 700; K.brush(sky.x, [[x0, y], [x0 + len * .5, y - 3 + R() * 6], [x0 + len, y + (R() - .5) * 6]], 4 + R() * 8, rgb('#4a5279'), { seed: 120 + i, a: .55, dry: .5 }); }
    layers.push(sky);
    // --- sea and the headlands
    const sea = layer(.1, 'back', { name: 'sea', oy: HZ - 120, h: 600 }), sx = sea.x;
    const seaS = [[0, rgb('#6d7697')], [.08, rgb('#4f5879')], [.4, rgb('#3a4264')], [1, rgb('#2a3050')]];
    sx.fillStyle = css(ramp(seaS, .3)); sx.fillRect(-PAD, HZ, LW, 420);
    for (let y = HZ; y < HZ + 320; y += 4) { const u = (y - HZ) / 320; for (let k = 0; k < 2; k++) { const x0 = -PAD - 300 + R() * 600, len = 900 + R() * 1500; K.brush(sx, [[x0, y + R() * 3], [x0 + len * .5, y + R() * 3 - 1], [x0 + len, y + R() * 3]], 5 + u * 12, tone(ramp(seaS, u), (R() - .5) * .08), { seed: 140 + y * 3 + k, a: .8, dry: .15 + R() * .2 }); } }
    for (let i = 0; i < 200; i++) { const u = Math.pow(R(), 2), y = HZ + 3 + u * 160, px = -PAD + R() * LW; K.dab(sx, px, y, 10 + R() * 40 * (1 - u * .5), 1 + u, 0, [170, 176, 198], .25 + (1 - u) * .35); }   // the pale band repeated in the water
    const hl = ridge([[-PAD, 520], [40, 500], [190, 520], [330, 566], [470, 612], [560, HZ + 2]], 150, 5), hp = hl.concat([[560, HZ + 30], [-PAD, HZ + 30]]);
    K.wash(sx, hp, rgb('#2c3254'), { seed: 151, mottle: 20, vary: .1, pool: .15, edge: 1.4 });
    sx.save(); K.trace(sx, hp); sx.clip(); for (let i = 0; i < 60; i++) { const px = -PAD + R() * 720, py = yAt(hl, px) + R() * 90; K.brush(sx, [[px, py], [px + 40 + R() * 70, py + 8 + R() * 10]], 5 + R() * 8, R() < .4 ? rgb('#4a5277') : rgb('#232842'), { seed: 160 + i, a: .5, dry: .4 }); } sx.restore();
    const cape = ridge([[1480, HZ + 2], [1600, 622], [1760, 614], [1920, 612], [2100, 616]], 152, 3), cpp = cape.concat([[2100, HZ + 20], [1480, HZ + 20]]);
    K.wash(sx, cpp, rgb('#4d5579'), { seed: 153, mottle: 10, vary: .06, pool: .1, edge: 1 });
    layers.push(sea);
    // --- the far town, stepping down the hill behind the tower
    const far = layer(.45, 'back', { name: 'farTown', oy: 520, h: 520 }), fx = far.x;
    const roofC = [rgb('#3d4262'), rgb('#4a4660'), rgb('#4c4a58')], wallC = rgb('#56607f'), wallL = rgb('#6c7593');
    function house(c, x0, x1, base, top, rh, seed, o) {
      o = o || {}; const Rr = rng(seed), wl = o.wall || wallC, wlL = o.lit || wallL, rf = o.roof || roofC[seed % 3];
      K.wash(c, [[x0, top + Rr() * 3], [x1, top + Rr() * 3], [x1 + 1, base], [x0 - 1, base]], wl, { seed, mottle: 6, vary: .08, pool: .16, poolW: 3, edge: .8 });
      K.brush(c, [[x1 - (x1 - x0) * .22, top + 4], [x1 - (x1 - x0) * .2, base - 4]], (x1 - x0) * .32, wlL, { seed: seed + 1, a: .35, dry: .5 });   // the side the light finds
      const roof = Rr() < .5 ? [[x0 - 5, top + 2], [x0 + (x1 - x0) * .5, top - rh], [x1 + 5, top + 2]] : [[x0 - 5, top + 2], [x0 + (x1 - x0) * .2, top - rh], [x1 - (x1 - x0) * .2, top - rh], [x1 + 5, top + 2]];
      K.wash(c, roof, rf, { seed: seed + 2, mottle: 5, vary: .1, pool: .22, poolW: 3, edge: .8 });
      c.save(); K.trace(c, roof); c.clip(); for (let y = top - rh; y < top; y += 4 + Rr() * 3) K.brush(c, [[x0 - 6, y], [x1 + 6, y + (Rr() - .5) * 2]], 2.2, tone(rf, (Rr() - .3) * .3), { seed: seed + 9 + Math.round(y), a: .45, dry: .5 }); c.restore();
      if (o.chim !== 0 && Rr() < .7) { const cx = lerp(x0, x1, .25 + Rr() * .5), cy = top - rh * .55; K.wash(c, [[cx, cy + 6], [cx, cy - 22 - Rr() * 10], [cx + 12, cy - 24], [cx + 12, cy + 6]], tone(wl, -.1), { seed: seed + 5, mottle: 2, pool: .3, poolW: 2 }); (o.chims || []).push([cx + 6, cy - 26]); }
      // windows in the rows and bays a builder would set them, some shuttered, some missing
      const ws = o.ws || 1, cols = Math.max(1, Math.floor((x1 - x0) / (34 * ws))), rows = Math.max(1, Math.min(3, Math.floor((base - top - 16) / (44 * ws))));
      if (o.win !== 0) for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { if (Rr() < .28) continue; const wx = lerp(x0 + 8 * ws, x1 - 8 * ws, (i + .5) / cols) - 4.5 * ws + (Rr() - .5) * 2, wy = top + 14 * ws + r * 44 * ws; if (wy + 16 * ws > base) continue; const sh = Rr() < .3; K.wash(c, [[wx, wy], [wx + 9 * ws, wy], [wx + 9 * ws, wy + 13 * ws], [wx, wy + 13 * ws]], sh ? tone(wl, -.18) : rgb('#252a45'), { seed: seed + 20 + r * 9 + i, mottle: 0, pool: sh ? .3 : 0, poolW: 1, edge: .4 * ws }); }
    }
    const chims = [];
    for (let i = 0; i < 26; i++) { const x0 = -PAD + i * 92 + (R() - .5) * 30, w = 60 + R() * 60, top = 604 + Math.max(0, x0 - 300) * .1 + R() * 30, base = top + 70 + R() * 50; if (x0 > 1150 && x0 < 1330) continue; house(fx, x0, x0 + w, base, top, 16 + R() * 18, 300 + i, { chims, ws: .7, wall: rgb('#465071'), lit: rgb('#56607f'), roof: rgb('#333855') }); }   // the town steps down toward the water on the right
    grainAtop(far, .45);
    layers.push(far);
    // --- the town proper (character plane): his house, the roofs, and the bell tower
    const T = layer(1, 'back', { name: 'town' }), tx = T.x;
    // back row of houses behind the tower's foot
    for (let i = 0, x0 = 560; x0 < 2000; i++) { const w = 50 + R() * 110, top = 680 + Math.max(0, x0 - 1380) * .16 + (w < 80 ? -30 : 0) + R() * 50; if (!(x0 + w > 1120 && x0 < 1360)) house(tx, x0, x0 + w, top + 160, top, 18 + R() * 30, 400 + i, { chims }); x0 += w + (R() < .25 ? 20 + R() * 30 : -4); }
    // the tower: shaft, belfry with its open arch (the bell is not painted: effects swing it), cornices, pyramid roof
    const tl = TW.x - 92, tr = TW.x + 92, ar = 58, aTop = BL.y - 76, aSpring = aTop + ar, aSill = BL.y + 76;
    K.wash(tx, [[tl, TW.base], [tl + 4, aSill + 24], [tr - 4, aSill + 24], [tr, TW.base]], rgb('#59628a'), { seed: 500, mottle: 30, vary: .1, pool: .2, poolW: 6, edge: 1.2 });
    K.wash(tx, [[tl + 4, aSill + 24], [tl + 8, aTop - 40], [tr - 8, aTop - 40], [tr - 4, aSill + 24]], rgb('#606a90'), { seed: 501, mottle: 20, vary: .1, pool: .2, poolW: 6, edge: 1 });
    for (const [x0, x1, a] of [[tl, tl + 26, .55], [tr - 40, tr, .3]]) K.wash(tx, [[x0, aTop - 40], [x1, aTop - 40], [x1, TW.base], [x0, TW.base]], x0 === tl ? rgb('#3e4569') : rgb('#7c86a8'), { seed: 502 + x0, mottle: 6, pool: 0, a });   // shade side, lit side
    for (let i = 0; i < 160; i++) { const px = tl + 6 + R() * (tr - tl - 12), py = aTop - 30 + R() * (TW.base - aTop); K.brush(tx, [[px, py], [px + 14 + R() * 26, py + (R() - .5) * 3]], 3 + R() * 4, R() < .5 ? rgb('#6f79a0') : rgb('#4d567c'), { seed: 520 + i, a: .4, dry: .45 }); }   // stone courses
    for (const yy of [aSill + 18, aTop - 46]) { K.brush(tx, [[tl - 12, yy], [tr + 12, yy - 1]], 14, rgb('#8790b0'), { seed: 540 + yy, a: .95 }); K.brush(tx, [[tl - 10, yy + 9], [tr + 10, yy + 8]], 6, rgb('#30364f'), { seed: 541 + yy, a: .6, dry: .3 }); }
    const arch = [[BL.x - ar, aSill], [BL.x - ar, aSpring]].concat(PEL.arc(BL.x, aSpring, ar, ar, Math.PI, TAU, 16)).concat([[BL.x + ar, aSpring], [BL.x + ar, aSill]]);
    K.wash(tx, arch, rgb('#1b1f36'), { seed: 550, mottle: 6, vary: .1, pool: .3, poolW: 5, edge: .8 });
    const back = [[BL.x - ar * .62, aSill - 6], [BL.x - ar * .62, aSpring + 4]].concat(PEL.arc(BL.x, aSpring + 4, ar * .62, ar * .62, Math.PI, TAU, 12)).concat([[BL.x + ar * .62, aSill - 6]]);
    K.wash(tx, back, rgb('#3e4870'), { seed: 551, mottle: 6, vary: .12, pool: .2, poolW: 3 });                // sky through the far opening
    K.softBlob(tx, BL.x, aSill - 30, 60, rgb('#68729a'), .35);
    K.brush(tx, [[BL.x - ar - 4, aTop + 14], [BL.x + ar + 4, aTop + 12]], 7, rgb('#2c2a38'), { seed: 552, a: .9 });  // the beam the bell hangs from
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI, r0 = ar + 2, r1 = ar + 16; K.brush(tx, [[BL.x + Math.cos(a) * r0, aSpring + Math.sin(a) * r0], [BL.x + Math.cos(a) * r1, aSpring + Math.sin(a) * r1]], 9, i % 2 ? rgb('#7983a8') : rgb('#6a7499'), { seed: 560 + i, a: .9 }); }   // voussoirs
    K.brush(tx, [[BL.x - ar - 8, aSill + 2], [BL.x + ar + 8, aSill]], 10, rgb('#8a93b2'), { seed: 570, a: .95 });
    const roofP = [[tl - 14, aTop - 50], [TW.x - 6, TW.top], [TW.x + 6, TW.top], [tr + 14, aTop - 50]];
    K.wash(tx, roofP, rgb('#4b4a64'), { seed: 580, mottle: 10, vary: .1, pool: .25, poolW: 4, edge: 1 });
    K.wash(tx, [[TW.x + 4, TW.top + 2], [tr + 14, aTop - 50], [TW.x + 30, aTop - 50]], rgb('#625f78'), { seed: 581, mottle: 4, pool: 0, a: .8 });   // the lit face of the roof
    K.brush(tx, [[TW.x, TW.top + 4], [TW.x + 1, TW.top - 22]], 3, rgb('#3a3a50'), { seed: 582, a: .95 });               // a plain iron finial
    for (let k = 0; k < 3; k++) { const yy = aSill + 90 + k * 120; K.wash(tx, [[TW.x - 6, yy], [TW.x + 6, yy], [TW.x + 6, yy + 34], [TW.x - 6, yy + 34]], rgb('#262b46'), { seed: 590 + k, mottle: 0, pool: 0, edge: .6 }); }
    // his house: taller, nearer, left; the one lit window
    const hx0 = WIN[0] - 80, hx1 = WIN[0] + 92, htop = WIN[1] - 62;
    house(tx, hx0, hx1, 1000, htop, 48, 610, { chims, win: 0, wall: rgb('#5d6687'), lit: rgb('#717a9a') });
    K.softBlob(tx, WIN[0], WIN[1], 110, rgb('#e2a868'), .16); K.softBlob(tx, WIN[0], WIN[1] + 40, 60, rgb('#d49a62'), .12);
    const ww = 32, wh = 42, wq = [[WIN[0] - ww / 2, WIN[1] - wh / 2], [WIN[0] + ww / 2, WIN[1] - wh / 2 - 1], [WIN[0] + ww / 2 + 1, WIN[1] + wh / 2], [WIN[0] - ww / 2, WIN[1] + wh / 2 + 1]];
    K.wash(tx, wq, rgb('#f3c27e'), { seed: 620, mottle: 8, vary: .12, pool: .25, poolW: 4, edge: .6 });
    K.softBlob(tx, WIN[0] + 4, WIN[1] + 6, 16, rgb('#fff0c8'), .7);
    K.brush(tx, [[WIN[0], WIN[1] - wh / 2], [WIN[0] + 1, WIN[1] + wh / 2]], 3.2, rgb('#3a3442'), { seed: 621, a: .9 }); K.brush(tx, [[WIN[0] - ww / 2, WIN[1] - 2], [WIN[0] + ww / 2, WIN[1] - 3]], 3, rgb('#3a3442'), { seed: 622, a: .9 });
    K.brush(tx, [[WIN[0] - ww / 2 - 6, WIN[1] + wh / 2 + 5], [WIN[0] + ww / 2 + 6, WIN[1] + wh / 2 + 4]], 6, rgb('#8a8296'), { seed: 623, a: .9 });   // sill, warmed
    // front rows, stepping down to the bottom of frame. Not a pattern: tall narrow houses beside low wide ones, some
    // gable ends, dark alleys with steps going down, a tree, a washing line strung across a gap.
    const lines = [];
    const tree = (c, cx, gy, h, seed) => { const Rr = rng(seed); K.brush(c, [[cx, gy], [cx - 4, gy - h * .45], [cx + 6, gy - h * .7]], 9, rgb('#22263a'), { seed, a: .95 });
      for (let k = 0; k < 6; k++) { const px = cx + (Rr() - .5) * h * .7, py = gy - h * (.62 + Rr() * .35), r = h * (.16 + Rr() * .12); K.wash(c, K.wobbly(PEL.arc(px, py, r * 1.2, r, 0, TAU, 14), r * .22, seed + k), rgb('#262b45'), { seed: seed + k, mottle: 3, pool: .2, poolW: 3 }); }
      for (let k = 0; k < 90; k++) { const a = Rr() * TAU, rr = Math.sqrt(Rr()) * h * .38; K.dab(c, cx + Math.cos(a) * rr * 1.1, gy - h * .75 + Math.sin(a) * rr * .8, 10 + Rr() * 8, 3 + Rr() * 3, -.4 + Rr(), Rr() < .3 ? rgb('#3d4566') : rgb('#2c324f'), .85); } };
    function frontRow(top0, base, seed, wall, roofs, skip) {
      const Rr = rng(seed); let x0 = -PAD - Rr() * 60, i = 0;
      while (x0 < PEL.W + PAD) {
        const kind = Rr(), w = kind < .25 ? 70 + Rr() * 40 : kind < .8 ? 120 + Rr() * 90 : 200 + Rr() * 70, top = top0 + (kind < .25 ? -50 - Rr() * 40 : kind > .8 ? 30 + Rr() * 20 : (Rr() - .5) * 50);
        if (skip && x0 < skip[1] && x0 + w > skip[0]) { x0 = skip[1] + 6; continue; }
        if (Rr() < .16) {   // a gap: dark alley, steps going down it
          const gw = 34 + Rr() * 30; K.wash(tx, [[x0, top0 - 10], [x0 + gw, top0 - 10], [x0 + gw, Math.min(base, top0 + 170)], [x0, Math.min(base, top0 + 170)]], rgb('#2a2f4c'), { seed: seed + i * 7, mottle: 3, pool: 0, edge: 1 });
          for (let s = 0; s < 8; s++) K.brush(tx, [[x0 + 3, top0 + 20 + s * 18], [x0 + gw - 3, top0 + 22 + s * 18]], 3, rgb('#4a5272'), { seed: seed + i * 7 + s, a: .7, dry: .3 });
          if (Rr() < .6) { const ly = top0 + 14 + Rr() * 20; lines.push([x0 - 2, ly, x0 + gw + 2, ly]); K.brush(tx, crom([[x0 - 2, ly], [x0 + gw / 2, ly + 7], [x0 + gw + 2, ly]], 6), 1.5, rgb('#7b80a0'), { seed: seed + i * 7 + 20, a: .8 }); }   // a washing line across the alley
          x0 += gw; i++; continue;
        }
        if (Rr() < .1) { tree(tx, x0 + 50, top0 + 40, 150 + Rr() * 60, seed + i * 11); x0 += 70; i++; continue; }
        house(tx, x0, x0 + w, base, top, kind < .25 ? 40 + Rr() * 20 : 26 + Rr() * 30, seed + i, { chims, wall: tone(wall, (Rr() - .5) * .16), lit: tone(wall, .18), roof: roofs[i % roofs.length], ws: kind > .8 ? 1.1 : 1 });
        x0 += w + (Rr() < .3 ? 4 + Rr() * 10 : -6); i++;
      }
    }
    frontRow(830, 1100, 700, rgb('#56607f'), roofC, [hx0 - 10, hx1 + 10]);
    frontRow(950, 1160, 760, rgb('#4b5475'), [rgb('#33374f'), rgb('#3b3b55'), rgb('#41405a')]);
    grainAtop(T, .5);
    layers.push(T);
    // --- near the lens: roof ridges and a chimney stack, dark and soft
    const fg = layer(1.6, 'front', { name: 'fg' }), gx = fg.x;
    K.wash(gx, crom([[-PAD, 960], [120, 990], [330, 1050], [520, 1140], [-PAD, 1140]], 6, true), rgb('#13152a'), { seed: 640, mottle: 6, pool: 0 });
    K.wash(gx, [[1700, 1140], [1712, 905], [1800, 900], [1806, 1140]], rgb('#15172b'), { seed: 641, mottle: 4, pool: 0, edge: 2 });
    for (const px of [1722, 1768]) K.wash(gx, [[px, 905], [px + 2, 868], [px + 22, 866], [px + 24, 905]], rgb('#191b30'), { seed: 642 + px, mottle: 2, pool: 0, edge: 1 });
    K.wash(gx, crom([[1560, 1140], [1700, 1060], [2000, 1010], [2100, 1140]], 5, true), rgb('#13152a'), { seed: 643, mottle: 4, pool: 0 });
    blurL(fg, 7);
    layers.push(fg);
    grainFlat(sky, .5); grainAtop(sea, .45); grainAtop(fg, .3);
    return { layers, marks: {
      bellArch: { x: BL.x, y: aSpring, r: ar, top: aTop, sill: aSill, depth: 1 },   // the empty arch the bell swings in (layer 'town', d = 1)
      bellPivot: [BL.x, aTop + 14],                                                 // the beam: hang the bell from here
      hisWindow: { x: WIN[0], y: WIN[1], w: ww, h: wh, depth: 1 },                  // the one warm window (effects may flicker it)
      chimneys: chims.filter(c => c[1] > 560).slice(0, 12),                         // chimney tops for smoke (mixed depths: .45 and 1)
      washingLines: lines                                                           // [x0, y0, x1, y1] lines strung across alleys (layer 'town', d = 1): hang moving washing here
    } };
  };

  /* ================= SET: room (s03) : his room, medium. Quiet and bare ================= */
  BG.painters.room = function () {
    const st = PEL.STAGE.s03, Wn = st.window, wx0 = Wn[0], wy0 = Wn[1], wx1 = Wn[0] + Wn[2], wy1 = Wn[1] + Wn[3], FL = 985, R = rng(303), layers = [];
    // --- outside, through the window: cold dawn sky, roofs, and the bell tower, small
    const out = layer(.3, 'back', { name: 'outside', ox: wx0 - 300, w: Wn[2] + 600, oy: wy0 - 100, h: Wn[3] + 200 }), ox = out.x;
    paintSky(out, [[0, rgb('#7489b6')], [.45, rgb('#a3b5d6')], [.8, rgb('#d3dbe8')], [1, rgb('#e6e6ea')]], 31, wy1 - 50);
    K.brush(ox, [[wx0 + 230, wy1 - 70], [wx0 + 232, wy0 + 160]], 26, rgb('#4b5578'), { seed: 32, a: .95 });
    K.wash(ox, [[wx0 + 214, wy0 + 168], [wx0 + 231, wy0 + 128], [wx0 + 248, wy0 + 168]], rgb('#434b6a'), { seed: 33, mottle: 2, pool: 0 });
    K.wash(ox, [[wx0 + 223, wy0 + 196], [wx0 + 239, wy0 + 196], [wx0 + 239, wy0 + 214], [wx0 + 223, wy0 + 214]], rgb('#2c3150'), { seed: 34, mottle: 0, pool: 0 });   // the bell's arch, far off
    for (let i = 0; i < 13; i++) { const x0 = wx0 - 300 + i * 80 + R() * 40, w = 50 + R() * 70, top = wy1 - 80 - R() * 60, rh = 8 + R() * 18, hip = R() < .5, col = i % 3 === 0 ? rgb('#4a5374') : i % 3 === 1 ? rgb('#565f80') : rgb('#5e6686');
      K.wash(ox, hip ? [[x0, top + 10], [x0 + w * .25, top - rh], [x0 + w * .75, top - rh], [x0 + w, top + 10], [x0 + w, wy1 + 100], [x0, wy1 + 100]] : [[x0, top + 10], [x0 + w * .5, top - rh], [x0 + w, top + 10], [x0 + w, wy1 + 100], [x0, wy1 + 100]], col, { seed: 40 + i, mottle: 3, pool: .2, poolW: 2, edge: 1 });
      if (R() < .5) K.brush(ox, [[x0 + w * .7, top], [x0 + w * .7, top - rh - 14]], 7, tone(col, -.1), { seed: 60 + i, a: .95 });
      for (let k = 0; k < 3; k++) if (R() < .5) K.dab(ox, x0 + 10 + R() * (w - 20), top + 24 + R() * 30, 7, 4, 0, rgb('#363d5c'), .9); }
    layers.push(out);
    // --- the room: wall with the window cut out of it, floor, bed
    const L = layer(1, 'back', { name: 'room' }), x = L.x;
    K.wash(x, [[-PAD, -VP], [PEL.W + PAD, -VP], [PEL.W + PAD, FL], [-PAD, FL]], rgb('#434c69'), { seed: 301, mottle: 60, vary: .1, pool: 0 });
    for (let i = 0; i < 700; i++) { const px = -PAD + R() * LW, py = -VP + R() * (FL + VP), lit = (px - 300) / 1600 + (R() - .5) * .8; K.brush(x, [[px, py], [px + (R() - .5) * 20, py + 40 + R() * 90]], 16 + R() * 30, lit > .6 ? rgb('#56607e') : lit > .1 ? rgb('#48516e') : rgb('#353c57'), { seed: 310 + i, a: .3, dry: .45 }); }
    K.softBlob(x, -100, 500, 900, rgb('#20243a'), .5);                                  // the corner far from the window stays dark
    K.softBlob(x, wx0 - 200, wy0 + 260, 500, rgb('#7182a8'), .18);                      // cold light on the wall beside the window
    // window: deep reveal, sill, glass, cross bars, then the hole
    K.wash(x, [[wx0 - 30, wy0 - 30], [wx1 + 30, wy0 - 30], [wx1 + 30, wy1 + 20], [wx0 - 30, wy1 + 20]], rgb('#5f6c90'), { seed: 330, mottle: 10, vary: .1, pool: .3, poolW: 8, edge: 1.5 });
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.globalAlpha = 1; K.trace(x, K.wobbly([[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]], 1.2, 331)); x.fill(); x.restore();
    for (let i = 0; i < 4; i++) { const px = wx0 + 40 + R() * (Wn[2] - 120); K.brush(x, [[px, wy1 - 20], [px + 90 + R() * 60, wy0 + 30]], 50 + R() * 40, rgb('#eef2f8'), { seed: 340 + i, a: .07, dry: .2 }); }   // a faint sheen on the glass
    const bar = (a, b, w, s) => { K.brush(x, [a, b], w, rgb('#2e3450'), { seed: s, a: .97, vary: .05 }); K.brush(x, [[a[0] + w * .25, a[1]], [b[0] + w * .25, b[1]]], w * .35, rgb('#6c7aa0'), { seed: s + 1, a: .6, dry: .4 }); };
    bar([wx0 - 2, wy0 - 4], [wx0 - 1, wy1 + 4], 22, 350); bar([wx1, wy0 - 4], [wx1 + 1, wy1 + 4], 22, 352); bar([(wx0 + wx1) / 2, wy0 - 4], [(wx0 + wx1) / 2 + 2, wy1 + 2], 14, 354);
    bar([wx0 - 4, wy0 - 2], [wx1 + 4, wy0 - 1], 20, 356); bar([wx0, (wy0 + wy1) / 2 - 10], [wx1, (wy0 + wy1) / 2 - 12], 12, 358);
    K.wash(x, [[wx0 - 40, wy1 + 2], [wx1 + 40, wy1], [wx1 + 52, wy1 + 26], [wx0 - 52, wy1 + 28]], rgb('#8592b4'), { seed: 360, mottle: 6, pool: .3, poolW: 4, edge: 1 });   // sill, lit
    K.brush(x, [[wx0 - 50, wy1 + 34], [wx1 + 50, wy1 + 32]], 12, rgb('#262b43'), { seed: 361, a: .6, dry: .3 });
    // a cup on the sill
    const cupX = wx0 + 70; K.wash(x, [[cupX, wy1 - 34], [cupX + 30, wy1 - 34], [cupX + 27, wy1 + 2], [cupX + 3, wy1 + 2]], rgb('#c4c8d4'), { seed: 362, mottle: 4, pool: .3, poolW: 2, edge: .6 }); K.brush(x, [[cupX + 30, wy1 - 26], [cupX + 40, wy1 - 18], [cupX + 29, wy1 - 9]], 4, rgb('#9aa0b6'), { seed: 363, a: .9 });
    // the curtain on its rod
    K.brush(x, [[wx0 - 60, wy0 - 46], [wx1 + 110, wy0 - 50]], 7, rgb('#2a2e44'), { seed: 370, a: .95 });
    for (let i = 0; i < 9; i++) { const px = wx1 - 30 + i * 15 + R() * 6, sw = Math.sin(i * 1.9) * 10; K.brush(x, [[px, wy0 - 46], [px + sw, wy0 + 200], [px - sw * .5 + 6, wy1 + 70]], 22 + R() * 10, i % 3 === 0 ? rgb('#a7b3cc') : i % 3 === 1 ? rgb('#7f8cac') : rgb('#5d6888'), { seed: 371 + i, a: .85, dry: .15, vary: .05 }); }
    // skirting and floorboards
    K.wash(x, [[-PAD, FL - 14], [PEL.W + PAD, FL - 16], [PEL.W + PAD, FL + 4], [-PAD, FL + 4]], rgb('#2e3349'), { seed: 380, mottle: 6, pool: 0, edge: 1 });
    K.wash(x, [[-PAD, FL], [PEL.W + PAD, FL], [PEL.W + PAD, PEL.H + VP], [-PAD, PEL.H + VP]], rgb('#3a3a4e'), { seed: 381, mottle: 30, vary: .12, pool: 0 });
    for (let y = FL + 8, k = 0; y < PEL.H + VP; y += 16 + k * 5, k++) { K.brush(x, [[-PAD, y], [PEL.W + PAD, y + (R() - .5) * 6]], 2.2 + k * .5, rgb('#25263a'), { seed: 382 + k, a: .7, dry: .35 }); for (let i = 0; i < 26; i++) { const px = -PAD + R() * LW; K.brush(x, [[px, y + 5 + k * 2], [px + 80 + R() * 200, y + 5 + k * 2 + (R() - .5) * 2]], 5 + k * 2, R() < .5 ? rgb('#474659') : rgb('#323246'), { seed: 400 + k * 40 + i, a: .4, dry: .5 }); } }
    // window light lying on the floor and climbing the bed's foot
    const pool = [[760, FL + 6], [1290, FL + 6], [1420, PEL.H + 40], [820, PEL.H + 40]];
    for (let i = 0; i < 46; i++) { const u = R(), py = FL + 6 + u * 150, xa = lerp(pool[0][0], pool[3][0], u) + R() * 60, xb = lerp(pool[1][0], pool[2][0], u) - R() * 90; K.brush(x, [[xa, py], [lerp(xa, xb, .5), py + (R() - .5) * 4], [xb, py + (R() - .5) * 6]], 10 + R() * 14, R() < .6 ? rgb('#7f8db0') : rgb('#9aa7c6'), { seed: 450 + i, a: .2 + R() * .14, dry: .45 }); }   // laid in along the boards, edges left ragged
    K.softBlob(x, wx0 - 40, FL + 70, 300, rgb('#8e9cc0'), .14);
    // the bed: low, a rumpled blanket, one pillow; he sits on its foot end
    const SY = st.seatY, b0 = 130, b1 = 935;
    K.wash(x, [[b0 + 16, SY + 60], [b1 - 6, SY + 60], [b1 - 4, SY + 80], [b0 + 16, SY + 82]], rgb('#3b2f35'), { seed: 470, mottle: 4, pool: .2, poolW: 3, edge: 1 });     // side rail
    for (const lx of [b0 + 30, b1 - 30]) K.wash(x, [[lx - 9, SY + 76], [lx + 9, SY + 76], [lx + 8, FL + 2], [lx - 8, FL + 2]], rgb('#33282e'), { seed: 471 + lx, mottle: 2, pool: 0, edge: .8 });
    K.wash(x, [[b0 - 20, SY - 170], [b0 + 12, SY - 176], [b0 + 16, FL + 2], [b0 - 16, FL + 2]], rgb('#3b2f35'), { seed: 473, mottle: 6, pool: .2, poolW: 3, edge: 1.2 });       // headboard post
    K.brush(x, [[b0 - 4, SY - 160], [b0 - 2, FL - 10]], 8, rgb('#5e4e52'), { seed: 474, a: .5, dry: .3 });
    const mat = crom([[b0 + 14, SY + 2], [400, SY - 4], [700, SY], [b1 - 20, SY + 2], [b1, SY + 20], [b1 - 2, SY + 58], [b0 + 14, SY + 62]], 6, true);
    K.wash(x, mat, rgb('#8790ad'), { seed: 475, mottle: 20, vary: .1, pool: .2, poolW: 5, edge: 1 });
    const blanket = crom([[b0 + 120, SY - 22], [330, SY - 30], [520, SY - 12], [690, SY - 18], [780, SY - 8], [800, SY + 30], [770, SY + 96], [640, SY + 110], [470, SY + 92], [300, SY + 106], [b0 + 110, SY + 90]], 6, true);
    K.wash(x, blanket, rgb('#5e6a8e'), { seed: 476, mottle: 26, vary: .12, pool: .25, poolW: 6, edge: 1.5 });
    x.save(); K.trace(x, blanket); x.clip(); for (let i = 0; i < 12; i++) { const px = b0 + 140 + R() * 620, sw = (R() - .5) * 60; K.brush(x, [[px, SY - 30], [px + sw * .4, SY + 30], [px + sw, SY + 110]], 8 + R() * 14, R() < .5 ? rgb('#7884a8') : rgb('#465072'), { seed: 480 + i, a: .32, dry: .4 }); } for (let i = 0; i < 10; i++) { const px = b0 + 120 + R() * 600, py = SY - 20 + R() * 40; K.brush(x, [[px, py], [px + 80 + R() * 140, py + (R() - .5) * 20]], 10 + R() * 12, rgb('#8592b4'), { seed: 495 + i, a: .3, dry: .5 }); } x.restore();
    K.wash(x, crom([[b0 + 18, SY - 6], [b0 + 40, SY - 52], [210, SY - 62], [330, SY - 50], [360, SY - 10], [300, SY + 2], [b0 + 30, SY + 2]], 6, true), rgb('#a5aec6'), { seed: 490, mottle: 10, vary: .08, pool: .2, poolW: 4, edge: 1 });   // pillow
    K.brush(x, [[b0 + 60, SY - 26], [300, SY - 34]], 10, rgb('#7c86a4'), { seed: 491, a: .4, dry: .4 });
    // a few belongings: a shelf with books, a hook with his cap, one drawing pinned over the bed
    K.brush(x, [[260, 520], [560, 516]], 12, rgb('#3e3238'), { seed: 500, a: .95 });
    const bookC = [rgb('#5c6380'), rgb('#6d6a62'), rgb('#4e5a6e'), rgb('#757a8e')];
    for (let i = 0, bx = 280; i < 5; i++) { const bw = 16 + R() * 12, bh = 52 + R() * 26, lean = i === 4 ? .3 : 0; K.wash(x, M.pts(M.trs(M.id(), bx, 512, lean, 1), [[0, 0], [bw, 0], [bw, -bh], [0, -bh]]), bookC[i % 4], { seed: 501 + i, mottle: 2, pool: .3, poolW: 2, edge: .5 }); bx += bw + 2 + (i === 3 ? 14 : 0); }
    sheet(x, { n: 62, x: 610, y: 400, w: 96, h: 118, tilt: .04, crossed: false }, .62, { paper: [150, 158, 182], warm: [190, 204, 232], warmA: .25, rough: .1 });
    // his canvas satchel, set down against the wall under the window, its strap slack on the boards
    { const bx = 1236, by = FL + 2; K.softBlob(x, bx - 20, by, 90, rgb('#1c2034'), .35);
      K.wash(x, crom([[bx - 46, by - 74], [bx + 40, by - 78], [bx + 46, by - 10], [bx + 38, by + 2], [bx - 44, by + 2], [bx - 50, by - 12]], 3, true), rgb('#6f6a72'), { seed: 521, mottle: 6, pool: .3, poolW: 3, edge: 1 });
      K.wash(x, crom([[bx - 48, by - 76], [bx + 42, by - 80], [bx + 38, by - 44], [bx - 2, by - 38], [bx - 44, by - 44]], 3, true), rgb('#5b5560'), { seed: 525, mottle: 3, pool: .3, poolW: 2, edge: .8 });
      K.brush(x, [[bx + 22, by - 72], [bx + 28, by - 20]], 6, rgb('#9aa2bd'), { seed: 522, a: .45, dry: .4 });        // window light on its flap
      K.brush(x, crom([[bx - 44, by - 50], [bx - 66, by - 12], [bx - 110, by + 7], [bx - 190, by + 10]], 6), 4, rgb('#4d4650'), { seed: 523, a: .9 }); }
    // THE LIGHT: one cold shaft from the window, down across the foot of the bed where he sits and onto the boards;
    // the corner behind him, away from the window, sinks into shadow. A lit side and a dark side.
    const shaft = [[wx0 + 10, wy0 + 30], [wx1 - 60, wy0 + 10], [pool[2][0], PEL.H + 40], [pool[3][0] - 160, PEL.H + 40]];
    x.save(); x.globalCompositeOperation = 'multiply';
    K.softBlob(x, 120, 640, 760, rgb('#5a5f80'), .9); K.softBlob(x, 260, 980, 520, rgb('#4c5070'), .7); K.softBlob(x, -100, 200, 700, rgb('#5d6284'), .8);
    x.restore();
    x.save(); x.globalCompositeOperation = 'screen'; K.trace(x, shaft); x.clip();
    for (let i = 0; i < 34; i++) { const u = R(), a = [lerp(wx0 + 20, wx1 - 70, u), wy0 + 20], b = [lerp(pool[3][0] - 140, pool[2][0], u) + (R() - .5) * 60, PEL.H + 40]; K.brush(x, [a, [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5)], b], 30 + R() * 50, rgb('#5d6c96'), { seed: 610 + i, a: .07 + R() * .06, dry: .5 }); }   // the light hanging in the air
    x.restore();
    x.save(); x.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) { const u = R(), py = FL + 6 + u * 150, xa = lerp(pool[0][0], pool[3][0], u) + R() * 40, xb = lerp(pool[1][0], pool[2][0], u) - R() * 60; K.brush(x, [[xa, py], [xb, py + (R() - .5) * 5]], 10 + R() * 12, rgb('#7f90bd'), { seed: 660 + i, a: .25 + R() * .2, dry: .4 }); }   // where it lands on the floor
    for (let i = 0; i < 22; i++) { const px = 640 + R() * 300, py = SY - 26 + R() * 130; K.brush(x, [[px, py], [px + 60 + R() * 90, py + (R() - .5) * 14]], 10 + R() * 14, rgb('#7a8cbc'), { seed: 700 + i, a: .25 + R() * .2, dry: .45 }); }   // and on the foot of the bed
    K.softBlob(x, 1040, FL + 50, 260, rgb('#6676a6'), .35); K.softBlob(x, 820, SY + 20, 180, rgb('#6676a6'), .3);
    x.restore();
    grainAtop(L, .5);
    layers.push(L);
    // the same shaft, seen in the air in front of him: a faint cold veil over everything it crosses (front pass)
    const veil = layer(1, 'front', { name: 'shaft' }), vx = veil.x;
    x.save(); vx.save(); K.trace(vx, shaft); vx.clip(); for (let i = 0; i < 18; i++) { const u = R(), a = [lerp(wx0 + 20, wx1 - 70, u), wy0 + 20], b = [lerp(pool[3][0] - 140, pool[2][0], u), PEL.H + 40]; K.brush(vx, [a, b], 50 + R() * 60, rgb('#b8c8ec'), { seed: 740 + i, a: .05 + R() * .04, dry: .3 }); } vx.restore(); x.restore();
    blurL(veil, 8);
    layers.push(veil);
    // --- near the lens: the soft corner of a chair at the right edge
    const fg = layer(1.4, 'front', { name: 'chair' }), cx = fg.x;
    K.wash(cx, [[1790, 1160], [1800, 760], [1838, 752], [1846, 1160]], rgb('#1d1b28'), { seed: 540, mottle: 4, pool: 0, edge: 2 });
    K.wash(cx, [[1790, 900], [2100, 880], [2100, 936], [1790, 950]], rgb('#211f2c'), { seed: 541, mottle: 4, pool: 0, edge: 2 });
    K.brush(cx, [[1828, 770], [1832, 1100]], 6, rgb('#4a4660'), { seed: 542, a: .5 });
    blurL(fg, 10);
    layers.push(fg);
    grainFlat(out, .45);
    return { layers, marks: {
      window: [wx0, wy0, Wn[2], Wn[3]],              // glass area (light shafts and dust from here)
      floorLight: pool,                              // the cold patch of window light on the floor (polygon, d = 1)
      shaft,                                         // the light shaft polygon from the window to the floor (dust motes belong in it)
      curtain: [wx1 - 30, wy0 - 46, 140, Wn[3] + 116] // where the curtain hangs (a breath of air can stir its edge)
    } };
  };

  /* ================= SET: wall (s04) : the long wall of pinned drawings, pre-dawn to first light ================= */
  BG.painters.wall = function () {
    const st = PEL.STAGE.s04, WT = st.wallTop, G = st.ground, R = rng(404), layers = [];
    const X0 = -320, X1 = 3000;
    // --- sky above the wall: pre-dawn, lighter to the east (right)
    const sky = layer(.08, 'back', { name: 'sky', oy: -VP, h: 380 }), kx = sky.x;
    paintSky(sky, [[0, rgb('#29314f')], [.35, rgb('#424c74')], [.7, rgb('#7880a3')], [1, rgb('#b6aeb6')]], 41, 300);
    for (let i = 0; i < 8; i++) K.softBlob(kx, 1700 + R() * 600, 180 + R() * 100, 260 + R() * 200, rgb('#e2c3b0'), .14);
    for (let i = 0; i < 5; i++) { const y = 40 + R() * 120, x0 = -100 + R() * 1800, len = 300 + R() * 600; K.brush(kx, [[x0, y], [x0 + len, y + (R() - .5) * 10]], 5 + R() * 8, rgb('#5d6488'), { seed: 420 + i, a: .5, dry: .5 }); }
    layers.push(sky);
    // --- far roofs peeking over the wall
    const far = layer(.35, 'back', { name: 'farRoofs', ox: -260, w: 2600, oy: -VP, h: 300 }), fx = far.x;
    for (let i = 0; i < 24; i++) { const x0 = -260 + i * 110 + R() * 40, w = 80 + R() * 70, top = 60 + R() * 60, rh = 20 + R() * 26; K.wash(fx, [[x0, 240], [x0, top], [x0 + w * .5, top - rh], [x0 + w, top], [x0 + w, 240]], i % 2 ? rgb('#3c4365') : rgb('#454c6e'), { seed: 430 + i, mottle: 4, vary: .08, pool: .2, poolW: 3, edge: 1 }); if (R() < .5) K.wash(fx, [[x0 + w * .7, top - rh * .4], [x0 + w * .7, top - rh - 20], [x0 + w * .7 + 12, top - rh - 22], [x0 + w * .7 + 12, top - rh * .3]], rgb('#353b5a'), { seed: 460 + i, mottle: 0, pool: .2, poolW: 2 }); }
    grainAtop(far, .4);
    layers.push(far);
    // --- nearer: a tree leaning over the wall in two places, a gable
    const near = layer(.6, 'back', { name: 'tree', ox: -300, w: 3000, oy: -VP, h: 320 }), nx = near.x, leaves = [];
    for (const tx of [820, 2150]) {
      // the crown as a few dark masses first, then leaves dabbed over them, lighter where the east sky catches them
      for (let k = 0; k < 7; k++) { const cx = tx + (R() - .5) * 420, cy = 30 + (R() - .5) * 120, r = 70 + R() * 70; K.wash(nx, K.wobbly(PEL.arc(cx, cy, r * 1.3, r * .7, 0, TAU, 18), r * .2, k + tx), rgb('#2a3049'), { seed: tx + k, mottle: 4, vary: .1, pool: .2, poolW: 4 }); }
      K.brush(nx, [[tx + 30, 230], [tx + 10, 120], [tx - 40, 40]], 18, rgb('#262a3e'), { seed: tx + 9, a: .95 });
      for (let i = 0; i < 260; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * 210, px = tx + Math.cos(a) * rr * 1.3, py = 40 + Math.sin(a) * rr * .55; if (py > 200) continue; K.dab(nx, px, py, 18 + R() * 22, 6 + R() * 5, -.3 + (R() - .5) * 1.2, R() < .35 ? rgb('#3c4762') : R() < .7 ? rgb('#2c3450') : rgb('#4f5a72'), .9); if (R() < .08) leaves.push([px, py]); } }
    K.wash(nx, [[1350, 220], [1350, 60], [1480, -10], [1610, 60], [1610, 220]], rgb('#4a5172'), { seed: 470, mottle: 6, vary: .08, pool: .2, poolW: 4, edge: 1 });
    K.wash(nx, [[1340, 64], [1480, -16], [1620, 64], [1612, 74], [1480, 2], [1348, 74]], rgb('#3b3a52'), { seed: 471, mottle: 2, pool: .2, poolW: 2 });
    grainAtop(near, .45);
    layers.push(near);
    // --- the wall itself, the doorway, the yard, and the drawings
    const L = layer(1, 'back', { name: 'wall', ox: X0, w: X1 - X0 }), x = L.x;
    const warm = px => smooth(600, 2900, px);                  // first light grows along the wall
    K.wash(x, [[X0, WT], [X1, WT], [X1, G], [X0, G]], rgb('#747c95'), { seed: 480, mottle: 160, vary: .12, pool: 0 });
    for (let i = 0; i < 1500; i++) { const px = X0 + R() * (X1 - X0), py = WT + R() * (G - WT), len = 40 + R() * 140, a = (R() - .5) * .25; const c = tone(R() < .4 ? rgb('#6b738c') : R() < .7 ? rgb('#828aa2') : rgb('#8f93a8'), (R() - .5) * .1); K.brush(x, [[px, py], [px + Math.cos(a) * len, py + Math.sin(a) * len]], 14 + R() * 34, c, { seed: 500 + i, a: .22 + R() * .2, dry: .3 + R() * .4 }); }
    // fallen plaster: rough stone showing through in a few places
    for (const [px, py, r] of [[60, 640, 90], [1180, 760, 110], [1560, 200, 70], [2420, 780, 120], [2760, 300, 80]]) {
      const pts = K.wobbly(PEL.arc(px, py, r * 1.4, r, 0, TAU, 20), r * .25, px);
      K.wash(x, pts, rgb('#7d7686'), { seed: px, mottle: 10, vary: .1, pool: .35, poolW: 5, edge: 2 });
      x.save(); K.trace(x, pts); x.clip(); for (let yy = py - r; yy < py + r; yy += 18) for (let xx = px - r * 1.5 + (yy % 36 ? 0 : 20); xx < px + r * 1.5; xx += 40) { K.dab(x, xx + R() * 6, yy + R() * 4, 34, 7, (R() - .5) * .1, R() < .5 ? rgb('#968c90') : rgb('#6c6676'), .85); K.dab(x, xx + 6, yy - 3, 20, 2, 0, rgb('#b2a8a8'), .45); } x.restore();
    }
    // water stains running from the coping, a few cracks
    for (let i = 0; i < 30; i++) { const px = X0 + R() * (X1 - X0), l = 80 + R() * 300; K.brush(x, [[px, WT + 20], [px + (R() - .5) * 10, WT + 20 + l]], 20 + R() * 60, rgb('#5b6179'), { seed: 600 + i, a: .14, dry: .55 }); }
    for (let i = 0; i < 9; i++) { let px = X0 + R() * (X1 - X0), py = WT + 30 + R() * 500; const pts = [[px, py]]; for (let k = 0; k < 6; k++) { px += (R() - .4) * 30; py += 14 + R() * 26; pts.push([px, py]); } K.brush(x, pts, 2.2, rgb('#454a62'), { seed: 640 + i, a: .7, dry: .2 }); }
    // the warm edge of the first light, raking from the right, strongest high on the wall
    for (let i = 0; i < 420; i++) { const px = X0 + R() * (X1 - X0), py = WT + Math.pow(R(), 1.6) * (G - WT), k = warm(px) * (1 - (py - WT) / (G - WT) * .6); if (R() > k + .1) continue; K.brush(x, [[px, py], [px + 60 + R() * 140, py + (R() - .5) * 10]], 16 + R() * 30, rgb('#cfae9c'), { seed: 700 + i, a: .1 + k * .2, dry: .5 }); }
    // coping along the top, plinth at the foot
    K.wash(x, [[X0, WT - 16], [X1, WT - 16], [X1, WT + 22], [X0, WT + 22]], rgb('#8b91a8'), { seed: 760, mottle: 30, vary: .1, pool: .15, poolW: 4, edge: 2 });
    for (let px = X0; px < X1; px += 70 + R() * 30) K.brush(x, [[px, WT - 14], [px + 1, WT + 20]], 2.4, rgb('#5d637c'), { seed: 761 + Math.round(px), a: .6 });
    for (let i = 0; i < 60; i++) { const px = X0 + R() * (X1 - X0); K.brush(x, [[px, WT - 14], [px + 90 + R() * 160, WT - 13]], 5, rgb('#c9bfc0'), { seed: 830 + i, a: .25 + warm(px) * .5, dry: .4 }); }
    K.brush(x, [[X0, WT + 30], [X1, WT + 28]], 18, rgb('#4b5169'), { seed: 900, a: .45, dry: .4 });
    K.wash(x, [[X0, G - 58], [X1, G - 60], [X1, G], [X0, G]], rgb('#5c637c'), { seed: 901, mottle: 40, vary: .12, pool: .15, poolW: 3, edge: 2 });
    // the doorway he has just come out of (STAGE.s04.door = [left x, right x]); a warm crack of lamplight inside
    const d0 = st.door[0], d1 = st.door[1], dc = (d0 + d1) / 2, dr = (d1 - d0) / 2, dSpring = 380 + dr;
    const door = [[d0, G], [d0, dSpring]].concat(PEL.arc(dc, dSpring, dr, dr, Math.PI, TAU, 16)).concat([[d1, dSpring], [d1, G]]);
    const surround = [[d0 - 26, G], [d0 - 26, dSpring]].concat(PEL.arc(dc, dSpring, dr + 26, dr + 26, Math.PI, TAU, 18)).concat([[d1 + 26, dSpring], [d1 + 26, G]]);
    K.wash(x, surround, rgb('#8e93a8'), { seed: 910, mottle: 12, vary: .1, pool: .25, poolW: 4, edge: 1.5 });
    for (let i = 0; i < 11; i++) { const a = Math.PI + (i + .5) / 11 * Math.PI; K.brush(x, [[dc + Math.cos(a) * (dr + 2), dSpring + Math.sin(a) * (dr + 2)], [dc + Math.cos(a) * (dr + 24), dSpring + Math.sin(a) * (dr + 24)]], 2, rgb('#5b6079'), { seed: 911 + i, a: .7 }); }
    K.wash(x, door, rgb('#23263b'), { seed: 920, mottle: 12, vary: .1, pool: .3, poolW: 6, edge: 1 });
    K.softBlob(x, dc + 40, G - 120, 150, rgb('#a07a5c'), .22); K.softBlob(x, dc + 50, G - 40, 80, rgb('#c19468'), .16);
    K.wash(x, [[d0 + 2, G], [d0 + 2, dSpring + 10], [d0 + 30, dSpring + 16], [d0 + 30, G]], rgb('#3a3036'), { seed: 921, mottle: 4, pool: .2, poolW: 2, edge: 1 });   // the door, open inward
    K.wash(x, [[d0 - 30, G - 12], [d1 + 30, G - 14], [d1 + 36, G + 8], [d0 - 36, G + 8]], rgb('#8d90a2'), { seed: 922, mottle: 6, pool: .25, poolW: 3, edge: 1 });   // threshold slab
    // a downpipe beside the door, iron, with its brackets and a shoe spilling into the gutter
    { const px = 432; K.brush(x, [[px - 30, WT + 18], [px - 8, WT + 30], [px, WT + 60]], 16, rgb('#3f4560'), { seed: 945, a: .95 });
      K.brush(x, [[px, WT + 50], [px + 1, G - 12]], 18, rgb('#434a64'), { seed: 946, a: .97, vary: .05 }); K.brush(x, [[px + 5, WT + 60], [px + 6, G - 16]], 5, rgb('#9aa0b8'), { seed: 947, a: .55, dry: .3 });
      for (const by of [WT + 140, 420, 640, 820]) K.brush(x, [[px - 13, by], [px + 13, by - 1]], 6, rgb('#2e3349'), { seed: 948 + by, a: .9 });
      K.brush(x, [[px, G - 20], [px + 6, G - 4], [px + 26, G + 2]], 18, rgb('#3d435c'), { seed: 949, a: .95 });
      K.brush(x, [[px + 4, G - 120], [px + 2, G - 20]], 30, rgb('#4d5068'), { seed: 950, a: .25, dry: .5 }); }   // the damp it leaves on the plaster
    // the yard: a stone gutter along the wall, then cobbles set in rows that open out toward the lens, each one lit on
    // its upper right by the first light; moss in the joints, a puddle holding the dawn sky, straw, a drain grate
    K.wash(x, [[X0, G], [X1, G], [X1, PEL.H + VP], [X0, PEL.H + VP]], rgb('#3e3c4c'), { seed: 930, mottle: 60, vary: .12, pool: 0 });
    K.wash(x, [[X0, G - 2], [X1, G - 2], [X1, G + 22], [X0, G + 24]], rgb('#77768a'), { seed: 931, mottle: 30, vary: .1, pool: .2, poolW: 3, edge: 1.5 });   // gutter kerb
    for (let px = X0; px < X1; px += 60 + R() * 40) K.brush(x, [[px, G], [px + 1, G + 20]], 2, rgb('#48475a'), { seed: 932 + Math.round(px), a: .7 });
    K.brush(x, [[X0, G + 30], [X1, G + 28]], 12, rgb('#2c2b3a'), { seed: 933, a: .8, dry: .2 });
    const stoneC = [rgb('#6a6778'), rgb('#5e5b6c'), rgb('#747080'), rgb('#6b6470'), rgb('#7a7486'), rgb('#625f6e')];
    for (let y = G + 40, k = 0; y < PEL.H + VP + 20; k++) {
      const s = 1 + k * .42, cw = 34 * s, ch = 13 * s;
      for (let px = X0 + (k % 2) * cw * .5 + R() * 10; px < X1; px += cw * (.9 + R() * .25)) {
        const c = tone(stoneC[Math.floor(R() * stoneC.length)], (R() - .5) * .12 + warm(px) * .05), w = cw * (.78 + R() * .18), h = ch * (.75 + R() * .3), cy = y + (R() - .5) * 2 * s;
        K.dab(x, px - 2 * s, cy + 2 * s, w * 1.04, h * .55, (R() - .5) * .1, rgb('#2a2836'), .55);                       // its shadow, down and left
        K.dab(x, px, cy, w, h * .5, (R() - .5) * .08, c, .97);                                                              // the stone
        K.dab(x, px + w * .14, cy - h * .22, w * .55, h * .16, (R() - .4) * .1, tone(c, .38 + warm(px) * .25), .6);           // lit top
        if (R() < .12) for (let m = 0; m < 4; m++) K.dab(x, px + w * .5 + (R() - .5) * 6, cy + (R() - .5) * h * .6, 5 * s, 1.4 * s, -1.3 + R() * .6, R() < .5 ? rgb('#5c6650') : rgb('#4b5544'), .9);   // moss in the joint
      }
      y += ch * 1.02;
    }
    // a worn track down the middle where carts and wheels have polished the stones
    x.save(); x.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const yy = 990 + i * 4; K.brush(x, [[X0, yy + (R() - .5) * 6], [X1, yy + (R() - .5) * 6]], 10, rgb('#3a3a4c'), { seed: 934 + i, a: .25, dry: .6 }); } x.restore();
    // puddles holding the dawn sky, each with a pale streak of reflected light
    for (const [px, py, w] of [[760, 1040, 220], [1620, 990, 150], [2480, 1060, 260]]) {
      const pts = K.wobbly(PEL.arc(px, py, w, w * .16, 0, TAU, 22), w * .04, px);
      K.wash(x, pts, rgb('#7a84a6'), { seed: px + 1, mottle: 8, vary: .1, pool: .35, poolW: 3, edge: 1 });
      x.save(); K.trace(x, pts); x.clip(); K.brush(x, [[px - w * .6, py - w * .03], [px + w * .5, py - w * .05]], w * .08, rgb('#c9c3cc'), { seed: px + 2, a: .7, dry: .4 }); K.brush(x, [[px + w * .2, py + w * .05], [px + w * .7, py + w * .04]], w * .05, warm(px) > .4 ? rgb('#e2c3ae') : rgb('#a9b0c8'), { seed: px + 3, a: .7, dry: .4 }); x.restore();
    }
    // a drain grate, straw and a few leaves blown into the gutter
    { const gx0 = 1980, gy0 = G + 4; K.wash(x, [[gx0, gy0], [gx0 + 64, gy0 - 1], [gx0 + 66, gy0 + 22], [gx0 - 2, gy0 + 23]], rgb('#2a2a38'), { seed: 935, mottle: 0, pool: .3, poolW: 2, edge: .6 }); for (let k = 0; k < 6; k++) K.brush(x, [[gx0 + 6 + k * 10, gy0 + 3], [gx0 + 7 + k * 10, gy0 + 20]], 3, rgb('#5a5a6c'), { seed: 936 + k, a: .9 }); }
    for (let i = 0; i < 70; i++) { const px = X0 + R() * (X1 - X0), py = G + 30 + Math.pow(R(), .7) * 220; K.dab(x, px, py, 14 + R() * 26, 1.4, (R() - .5) * 1.4, R() < .6 ? rgb('#a39a7e') : rgb('#857a64'), .7); }
    x.save(); x.globalCompositeOperation = 'multiply'; K.brush(x, [[X0, G + 36], [X1, G + 34]], 26, rgb('#9a98ae'), { seed: 940, a: .5, dry: .3 }); x.restore();
    // the drawings
    const sheets = st.sheets.filter(s => s.x < X1 + 20);
    for (const s of sheets) sheet(x, s, 1, { warm: mix([206, 196, 214], [248, 212, 176], warm(s.x)), warmA: .3 + warm(s.x) * .25, light: st.light });
    grainAtop(L, .5);
    layers.push(L);
    // --- near the lens: weeds at the bottom edge, out of focus (no tall posts: nothing may wipe across him)
    const fg = layer(1.5, 'front', { name: 'fg', ox: -300, w: 3200 }), gx = fg.x;
    for (const [wx, n] of [[20, 70], [1160, 50], [2700, 60]]) for (let i = 0; i < n; i++) { const px = wx + (R() - .5) * 220, py = 1140, len = 80 + R() * 160, a = -Math.PI / 2 + (R() - .5) * .9; K.dab(gx, px + Math.cos(a) * len * .5, py + Math.sin(a) * len * .5, len, 5 + R() * 4, a, R() < .5 ? rgb('#24283a') : rgb('#34394d'), .9); }
    blurL(fg, 14);
    layers.push(fg);
    grainFlat(sky, .5);
    return { layers, marks: {
      sheets: sheets.map(s => ({ n: s.n, x: s.x, y: s.y, w: s.w, h: s.h, tilt: s.tilt })),   // where each sheet hangs (x,y = top-left; rotated by tilt about its centre). A breath of air may lift a corner
      door: { x0: st.door[0], x1: st.door[1], top: 380, ground: G },                      // the doorway (arched)
      downpipe: { x: 432, top: WT + 20, ground: G },                                       // the iron downpipe beside the door (a drip from its shoe)
      puddles: [[760, 1040, 220], [1620, 990, 150], [2480, 1060, 260]],                    // [x, y, half-width] puddles in the yard (a ripple when a wheel passes)
      leaves: leaves.slice(0, 24).map(p => [p[0], p[1], .6])                              // [x, y, depth] where the tree over the wall can shiver
    } };
  };

  /* ================= SET: wallCU (s05) : sheet no. 61, close; 60 at the left edge, his 62 at the right ================= */
  BG.painters.wallCU = function () {
    const st = PEL.STAGE.s05, S = st.sheet, R = rng(505);
    const L = layer(1, 'back', { name: 'wall' }), x = L.x;
    K.wash(x, [[-PAD, -VP], [PEL.W + PAD, -VP], [PEL.W + PAD, PEL.H + VP], [-PAD, PEL.H + VP]], rgb('#757d96'), { seed: 510, mottle: 80, vary: .12, pool: 0 });
    for (let i = 0; i < 900; i++) { const px = -PAD + R() * LW, py = -VP + R() * LH, len = 60 + R() * 200, a = (R() - .5) * .3; K.brush(x, [[px, py], [px + Math.cos(a) * len, py + Math.sin(a) * len]], 24 + R() * 50, tone(R() < .4 ? rgb('#6a728b') : R() < .7 ? rgb('#838ba2') : rgb('#8f94aa'), (R() - .5) * .1), { seed: 520 + i, a: .22 + R() * .2, dry: .3 + R() * .4 }); }
    // plaster bumps, each lit on its upper right and shadowed lower left (the raking light finds them)
    for (let i = 0; i < 260; i++) { const px = -PAD + R() * LW, py = -VP + R() * LH, r = 3 + R() * 9; K.dab(x, px - r * .5, py + r * .5, r * 2.2, r * .5, -.6, rgb('#4f5670'), .35); K.dab(x, px + r * .4, py - r * .4, r * 1.8, r * .4, -.6, rgb('#d6bfb0'), .3 + px / PEL.W * .3); }
    // a crack and a patch of stone in the lower left
    { let px = 300, py = 860; const pts = [[px, py]]; for (let k = 0; k < 10; k++) { px += (R() - .3) * 40; py += 20 + R() * 20; pts.push([px, py]); } K.brush(x, pts, 4, rgb('#43485f'), { seed: 560, a: .8, dry: .2 }); }
    // first light: a warm raking wash, strongest to the right and high
    for (let i = 0; i < 160; i++) { const px = 400 + R() * 1700, py = -VP + Math.pow(R(), 1.3) * 1000, k = smooth(300, 1900, px); K.brush(x, [[px, py], [px + 120 + R() * 200, py - 30 + (R() - .5) * 20]], 30 + R() * 50, rgb('#d2ae96'), { seed: 600 + i, a: .06 + k * .16, dry: .5 }); }
    K.softBlob(x, 1900, 100, 700, rgb('#e4bea2'), .18);
    K.softBlob(x, 0, 1000, 700, rgb('#3a4060'), .3);
    // the three sheets: 60 at the left edge, 61 filling the middle, his own 62 at the right edge
    sheet(x, { n: 60, x: -230, y: 150, w: 470, h: 610, tilt: -.05, crossed: true }, 2.9, { light: st.light, warmA: .2 });
    sheet(x, { n: 62, x: 1640, y: 300, w: 470, h: 610, tilt: .04, crossed: false }, 2.9, { light: st.light, warmA: .55, rough: .06 });
    sheet(x, { n: 61, x: S[0], y: S[1], w: S[2], h: S[3], tilt: .015, crossed: true }, 3, { light: st.light, warmA: .45, rough: .2, blue: .7 });
    grainAtop(L, .6);
    // near the lens: a soft hint of the wall's raking light as a veil at the right edge
    const fg = layer(1.25, 'front', { name: 'veil' }), fx = fg.x;
    K.softBlob(fx, 2080, -40, 520, rgb('#f2d2b2'), .22);
    for (let i = 0; i < 6; i++) K.brush(fx, [[1500 + i * 70, -80], [1200 + i * 90, 700]], 60, rgb('#f0d0b0'), { seed: 680 + i, a: .035, dry: .2 });
    blurL(fg, 6);
    return { layers: [L, fg], marks: {
      sheet61: { x: S[0], y: S[1], w: S[2], h: S[3], tilt: .015 },   // the sheet his wingtip touches (top-left, size, tilt about centre)
      sheet62: { x: 1640, y: 300, w: 470, h: 610, tilt: .04 },      // his own, at the right edge
      pin61: [S[0] + S[2] / 2, S[1] + 26]                           // roughly where 61 is pinned (it may lift a little from below when touched)
    } };
  };

  /* ================= the tracking sets (s07, s08, s11): everything repeats, every layer at its own depth ================= */
  const GOLD_SKY = [[0, '#6f9cc4'], [.3, '#9fbfcc'], [.56, '#dcd5b0'], [.8, '#f5d09a'], [1, '#f3b783']];
  const GOLD_CLOUD = { lit: '#fff2d2', mid: '#f4d9ae', sh: '#c0aab4', deep: '#9c9ab8' };
  const cpal = (F, p) => ({ lit: F(p.lit), mid: F(p.mid), sh: F(p.sh), deep: F(p.deep) });

  function trackSky(o, F) {
    const P = SKYP, HZ = o.hz, y1 = HZ + 70, L = loopL(.03, 'back', 'sky', -VP, y1, P), stops = GOLD_SKY.map(s => [s[0], F(s[1])]), sun = wrap(o.sunX(.03), P);
    tile(L, x => {
      const R = rng(o.seed);
      for (let y = -VP - 10; y < y1; y += 10) for (let k = 0; k < 3; k++) {
        const x0 = R() * P, len = 700 + R() * 900, u = (y + VP) / (HZ + VP), c = tone(ramp(stops, u + (R() - .5) * .04), (R() - .5) * .05), tl = (R() - .5) * 10, pts = [];
        for (let px = 0; px <= len; px += 120) pts.push([x0 + px, y + tl * px / len + n1((x0 + px) * .004, o.seed + y) * 5]);
        K.brush(x, pts, 30 + R() * 26, c, { seed: o.seed + y * 7 + k, a: .55, vary: .03, bristle: 4.4 });
      }
    }, x => { x.fillStyle = css(ramp(stops, .6)); x.fillRect(0, -VP, P, y1 + VP); });
    melt(L, .6, 7);
    tile(L, x => {
      const R = rng(o.seed + 1);
      for (let i = 0; i < 8; i++) K.softBlob(x, sun + (R() - .5) * 360, HZ - 40 - R() * 110, 200 + R() * 240, F([255, 240, 200]), .18);
      for (let i = 0; i < 14; i++) { const y = HZ - 10 - R() * 90, x0 = sun - 900 + R() * 1200, len = 300 + R() * 700; K.brush(x, [[x0, y], [x0 + len, y + (R() - .5) * 6]], 6 + R() * 10, F(R() < .5 ? '#fbe2b4' : '#f7c99a'), { seed: o.seed + 50 + i, a: .4, dry: .5 }); }
      for (let y = -VP; y < HZ; y += 40 + R() * 40) { const x0 = R() * P; K.brush(x, [[x0, y], [x0 + 600 + R() * 600, y + (R() - .5) * 8]], 14 + R() * 24, tone(ramp(stops, (y + VP) / (HZ + VP)), (R() - .5) * .08), { seed: o.seed + 90 + Math.round(y), a: .2, dry: .3 }); }
    });
    grainFlat(L, .5);
    return L;
  }
  function trackClouds(o, F) {
    const P = SKYP, L = loopL(.06, 'back', 'clouds', -VP, o.hz + 10, P, { drift: 4 }), cp = cpal(F, GOLD_CLOUD), light = [.85, -.5];
    tile(L, x => {
      for (const c of o.clouds) cumulus(x, c[0], c[1], c[2], c[3], c[4], cp, light);
      const R = rng(o.seed + 3);
      for (let i = 0; i < 10; i++) { const y = 40 + R() * (o.hz * .42), x0 = R() * P, len = 300 + R() * 600; K.brush(x, [[x0, y], [x0 + len * .5, y - 6 + R() * 12], [x0 + len, y - 12 + R() * 10]], 5 + R() * 10, F(R() < .5 ? '#ffe9c4' : '#d9c3c4'), { seed: o.seed + 200 + i, a: .45, dry: .5 }); }
    });
    grainAtop(L, .45);
    return L;
  }
  function trackSea(o, F) {
    const P = LOOP, HZ = o.hz, d = .1, L = loopL(d, 'back', 'sea', HZ - 110, HZ + 150, P), sun = wrap(o.sunX(d), P);
    const seaS = [[0, F('#c2d3c0')], [.12, F('#8cb8b6')], [.45, F('#5d9aa1')], [1, F('#40798a')]];
    tile(L, x => {
      const R = rng(o.seed + 20);
      for (let y = HZ; y < HZ + 150; y += 4) { const u = (y - HZ) / 150; for (let k = 0; k < 2; k++) { const x0 = R() * P, len = 600 + R() * 1200; K.brush(x, [[x0, y + R() * 3], [x0 + len * .5, y + R() * 3 - 1], [x0 + len, y + R() * 3]], 5 + u * 10, tone(ramp(seaS, u), (R() - .5) * .08), { seed: o.seed + 300 + y * 3 + k, a: .8, dry: .1 + R() * .2, vary: .06 }); } }
      for (let i = 0; i < 240; i++) { const u = Math.pow(R(), 1.6), y = HZ + 3 + u * 120, px = sun + (R() - .5) * (100 + u * 500); K.dab(x, px, y, 8 + R() * 24 * (.4 + u), 1.1 + u * 2, (R() - .5) * .1, F([255, 238, 190]), .5 + R() * .4); }   // the sun's road on the water
      for (let i = 0; i < 120; i++) { const y = HZ + 12 + R() * 130, px = R() * P; K.dab(x, px, y, 10 + R() * 30, 1.2, 0, F(R() < .5 ? [226, 236, 224] : [48, 104, 122]), .35); }
      for (const cp of o.capes) {   // [x0, x1, height]: far capes lying on the sea, lit on their sunward ends
        const rg = ridge(linePts(px => HZ - cp[2] * Math.pow(Math.sin(Math.PI * clamp((px - cp[0]) / (cp[1] - cp[0]), 0, 1)), .5), cp[0], cp[1], 40), cp[0] + 5, 4).map(p => [p[0], Math.min(HZ + 2, p[1])]);
        const poly = rg.concat([[cp[1], HZ + 6], [cp[0], HZ + 6]]);
        K.wash(x, poly, F('#a4a3b8'), { seed: cp[0], mottle: 14, vary: .08, pool: .12, edge: 1.2 });
        x.save(); K.trace(x, poly); x.clip(); for (let i = 0; i < 40; i++) { const px = lerp(cp[0], cp[1], R()), py = yAt(rg, px) + R() * cp[2]; K.brush(x, [[px, py], [px + 30 + R() * 60, py + 4 + R() * 8]], 4 + R() * 7, F(px > lerp(cp[0], cp[1], .6) ? '#e3cdb4' : '#8b8daa'), { seed: cp[0] + i, a: .45, dry: .4 }); } x.restore();
      }
    }, x => { x.fillStyle = css(seaS[2][1]); x.fillRect(0, HZ, P, 160); });
    grainAtop(L, .45);
    return L;
  }
  function trackHills(o, F) {
    const P = LOOP, HZ = o.hz, L = loopL(.2, 'back', 'hills', HZ - 140, o.flatTop + 60, P), gp = { lit: F('#d6c592'), mid: F('#aaa98a'), sh: F('#8d8c94'), straw: F('#e6d6a4') };
    tile(L, x => {
      const R = rng(o.seed + 40);
      for (const h of o.hills) {   // [x0, x1, height]
        const top = linePts(px => HZ - h[2] * Math.pow(Math.sin(Math.PI * clamp((px - h[0]) / (h[1] - h[0]), 0, 1)), .7) * (1 + .12 * n1(px * .006, h[0])), h[0], h[1], 30), poly = top.concat([[h[1], o.flatTop + 60], [h[0], o.flatTop + 60]]);
        K.wash(x, poly, gp.mid, { seed: h[0] + 1, mottle: 30, vary: .1, pool: .14, poolW: 6, edge: 1.5 });
        x.save(); K.trace(x, poly); x.clip();
        for (let i = 0; i < (h[1] - h[0]) / 5; i++) { const px = lerp(h[0], h[1], R()), py = yAt(top, px) + Math.pow(R(), 1.2) * (o.flatTop + 60 - yAt(top, px)), sl = slopeAt(top, px), lit = sl < 0 ? .4 : -.3; K.brush(x, [[px - 30, py - Math.tan(sl) * 30], [px + 30, py + Math.tan(sl) * 30]], 6 + R() * 10, tone(lit + (R() - .5) * .8 > .2 ? gp.lit : lit + (R() - .5) * .8 > -.3 ? gp.mid : gp.sh, (R() - .5) * .1), { seed: h[0] + 50 + i, a: .5, dry: .4 }); }
        for (let i = 0; i < (h[1] - h[0]) / 40; i++) { const px = lerp(h[0], h[1], R()), py = yAt(top, px) + 6 + R() * 40; K.dab(x, px, py, 10 + R() * 12, 4 + R() * 3, 0, F(R() < .5 ? '#7f8a6e' : '#6e7468'), .8); K.brush(x, [[px - 4, py + 3], [px - 40 - R() * 40, py + 6]], 4, F('#9d8fa6'), { seed: h[0] + 900 + i, a: .35, dry: .3 }); }   // scrub, each with its long evening shadow
        x.restore();
      }
    });
    grainAtop(L, .45);
    return L;
  }
  // the flat open ground beyond the road where the circler rides: wide, plain, readable
  function trackFlat(o, F) {
    const P = LOOP, L = loopL(.45, 'back', 'flat', o.flatTop - 30, o.flatBot, P), top = pline(P, o.flatTop, 3, o.seed + 60, 9);
    const gp = { lit: F('#e3cf8c'), mid: F('#c5b979'), sh: F('#a0a171'), straw: F('#eddca0'), far: F('#b9b493') };
    const poly = linePts(top, -700, P + 700, 30).concat([[P + 700, o.flatBot], [-700, o.flatBot]]);   // wide, so strokes wrapped from the other end are not clipped
    /* It is GROUND, seen from a few feet up: everything on it shrinks toward the horizon. ps(y) is the size of a
       thing lying at screen y relative to one lying where the figures stand (o.refY); rows of strokes get thinner,
       shorter and closer together toward the far edge, tufts and stones shrink, colour hazes warm and pale. */
    const hz = o.flatTop, ps = y => clamp((y - hz) / (o.refY - hz), .03, 3), haze = F('#e4d3ac'), near = F('#7c8a4c');
    const colAt = (y, c) => mix(c, haze, clamp(1 - ps(y) * .85, 0, .75));
    const yOf = p => hz + p * (o.refY - hz);
    // fields: strips of different ground (stubble, grass, scrub) whose depths shrink toward the horizon like real fields
    const strips = [[.06, '#d9c98f'], [.16, '#b8b77c'], [.3, '#cfc085'], [.5, '#a9ad70'], [.78, '#c3b67c'], [1.35, '#9aa266'], [2.1, '#8d9a5c'], [9, '#7f8f52']];
    tile(L, x => {
      const R = rng(o.seed + 61);
      x.save(); K.trace(x, poly); x.clip();
      for (let i = 0; i < strips.length - 1; i++) { const ya = pline(P, yOf(strips[i][0]), 2 + 6 * strips[i][0], o.seed + 400 + i, 5), yb = yOf(strips[i + 1][0]); if (ya(0) > o.flatBot + 20) break; K.wash(x, linePts(ya, 0, P, 32).concat([[P, Math.min(yb + 40, o.flatBot + 40)], [0, Math.min(yb + 40, o.flatBot + 40)]]), colAt(ya(0) + 2, F(strips[i][1])), { seed: o.seed + 410 + i, mottle: 0, pool: .16, poolW: 2 + 3 * strips[i][0], a: .55 }); }
      for (let i = 0; i < 40; i++) { const px = R() * P, py = lerp(o.flatTop, o.flatBot, R()); K.softBlob(x, px, py, (60 + R() * 160) * ps(py) + 40, colAt(py, pn(px, P, 6, o.seed + 63) > 0 ? gp.lit : gp.sh), .2); }
      // rows of strokes in perspective: spacing, length and width all follow ps(y)
      let row = 0;
      for (let y = o.flatTop + 1.5; y < o.flatBot + 12; y += Math.max(1.6, 11 * ps(y)), row++) {
        const p = ps(y), n = Math.ceil(P / (180 * p + 70));
        for (let k = 0; k < n; k++) {
          const px = R() * P, len = (40 + R() * 130) * p + 8, w = (2.5 + R() * 6) * p + .9, l = pn(px, P, 12, o.seed + 64) * .6 + (R() - .5) * .9;
          const c = colAt(y, mix(l > .3 ? gp.lit : l > -.25 ? gp.mid : gp.sh, near, clamp((p - 1) * .5, 0, .5)));
          K.brush(x, [[px - len / 2, y + (R() - .5) * 2 * p], [px + len / 2, y + (R() - .5) * 3 * p]], w, tone(c, (R() - .5) * .1), { seed: o.seed + 70 + row * 131 + k, a: .45 + R() * .3, dry: R() * .5, vary: .08 });
        }
      }
      // tufts and small stones, sized by distance (far ones are specks)
      for (let i = 0; i < 1300; i++) { const px = R() * P, py = lerp(o.flatTop + 2, o.flatBot + 10, Math.pow(R(), 1.5)), p = ps(py); if (R() < .7) { for (let b = 0; b < 4; b++) K.dab(x, px + (R() - .5) * 8 * p, py - 5 * p, (9 + R() * 12) * p + 1, 1.4 * p + .3, -Math.PI / 2 + (R() - .5) * 1 + .2, colAt(py, R() < .3 ? gp.straw : R() < .6 ? gp.sh : F('#7c8556')), .85); } else { K.dab(x, px - 2 * p, py + 1 * p, 9 * p + 1, 1.4 * p + .3, 0, F('#7a6e64'), .4); K.dab(x, px, py, 6 * p + 1, 2.2 * p + .4, 0, colAt(py, F('#d9cdb0')), .9); } }
      // the worn path along the plain where the misfits ride and walk: pale earth, two ruts, its own tufts down the middle
      if (o.path) { const [p0, p1] = o.path, pc = (p0 + p1) / 2, pw = p1 - p0;
        for (let i = 0; i < 160; i++) { const px = R() * P, py = lerp(p0, p1, R()), p = ps(py); K.brush(x, [[px, py], [px + (80 + R() * 200) * p, py + (R() - .5) * 2]], (3 + R() * 6) * p, R() < .5 ? F('#dcc79c') : F('#cbb38a'), { seed: o.seed + 3000 + i, a: .6, dry: .35 }); }
        for (const ry of [p0 + pw * .3, p0 + pw * .75]) for (let i = 0; i < 22; i++) { const x0 = R() * P, len = 120 + R() * 360; K.brush(x, [[x0, ry + (R() - .5) * 3], [x0 + len * .5, ry + (R() - .5) * 3], [x0 + len, ry + (R() - .5) * 3]], (2 + R() * 3) * ps(ry), F('#a48d6c'), { seed: o.seed + 3200 + Math.round(ry) + i, a: .5, dry: .65 }); } }
      // the faint warm band of distance along the far edge
      for (let i = 0; i < 60; i++) { const px = R() * P; K.brush(x, [[px, top(px) + 3], [px + 200 + R() * 300, top(px) + 4]], 6 + R() * 6, gp.far, { seed: o.seed + 1900 + i, a: .4, dry: .4 }); }
      x.restore();
      // a dark line of distant hedges and trees ON the horizon: the plain ends here, the sky begins above it
      for (let px = 0; px < P; px += 3 + R() * 9) { const py = top(px), hgt = R() < .08 ? 6 + R() * 10 : 2 + R() * 4; K.dab(x, px, py - hgt * .4, 6 + R() * 10, hgt * .5, (R() - .5) * .2, R() < .5 ? F('#7d8268') : F('#6d735c'), .85); }
      for (let i = 0; i < 14; i++) { const px = R() * P, py = top(px) + 2; for (let k = 0; k < 10; k++) K.dab(x, px + (R() - .5) * 26, py - R() * 9, 7 + R() * 6, 3 + R() * 2, (R() - .5) * .6, F(R() < .5 ? '#6c7556' : '#5c6450'), .9); }
    }, x => K.wash(x, poly, gp.mid, { seed: o.seed + 62, mottle: 0, pool: 0 }));
    // cloud shadows lying ON the plain: long flattened soft patches, thinner toward the horizon
    tile(L, x => {
      const R = rng(o.seed + 90); x.save(); x.globalCompositeOperation = 'multiply'; K.trace(x, poly); x.clip();
      for (let i = 0; i < 6; i++) { const px = R() * P, py = lerp(o.flatTop + 10, o.flatBot, .15 + R() * .8), p = ps(py), rx = 380 + R() * 480, ry = 34 * p + 5; softShadow(x, K.wobbly(PEL.arc(px, py, rx, ry, 0, TAU, 24), ry * .3, i + o.seed), F('#cfc4d6'), .5, 10 + 18 * p); }
      x.restore();
    });
    grainAtop(L, .45);
    return L;
  }
  // tall grass on the verge right behind the wheels (low angle)
  function trackVerge(o, F, d, name) {
    const P = LOOP, top = pline(P, o.vergeTop, o.vergeAmp || 34, o.seed + 80, 13), y0 = o.vergeTop - 110, y1 = o.vergeBot, L = loopL(d, 'back', name || 'verge', y0, y1, P);
    const gp = { lit: F('#c9bc5e'), mid: F('#879048'), sh: F('#56653a'), dk: F('#3e4a30'), straw: F('#e6d28a') }, flowers = [F('#f7f0de'), F('#efd681'), F('#b9a9d2')], marks = [];
    const poly = linePts(px => top(px) + 22, -700, P + 700, 30).concat([[P + 700, y1], [-700, y1]]);
    tile(L, (x, k) => {
      const R = rng(o.seed + 81);
      x.save(); K.trace(x, poly); x.clip(); for (let i = 0; i < 50; i++) { const px = R() * P; K.softBlob(x, px, lerp(top(px), y1, R()), 80 + R() * 160, R() < .5 ? gp.dk : gp.mid, .3); } x.restore();
      for (let i = 0; i < (o.blades || 5200); i++) {
        const px = R() * P, tp = top(px), u = Math.pow(R(), .8), py = lerp(tp + 30, y1 + 10, u), len = (40 + R() * 110) * (o.bladeS || 1), lean = .22 + (R() - .5) * .6, l = pn(px, P, 20, o.seed + 83) * .4 + (R() - .5) * 1.1 - u * .7;
        const c = l > .45 ? gp.lit : l > 0 ? gp.mid : l > -.6 ? gp.sh : gp.dk;
        K.dab(x, px + Math.sin(lean) * len * .5, py - len * .5, len, (2.2 + R() * 2.4) * (o.bladeS || 1), -Math.PI / 2 + lean, tone(c, (R() - .5) * .12), .92);
      }
      for (let i = 0; i < 700; i++) { const px = R() * P, tp = top(px), py = tp + R() * 40, len = 30 + R() * 70, lean = .25 + (R() - .5) * .5; K.dab(x, px + Math.sin(lean) * len * .5, py - len * .5, len, 1.6 + R() * 1.6, -Math.PI / 2 + lean, R() < .4 ? gp.straw : R() < .7 ? gp.lit : gp.mid, .9); if (R() < .25) K.dab(x, px + Math.sin(lean) * len + 2, py - len, 12, 3, -Math.PI / 2 + lean, gp.straw, .9); }   // seed heads against the light
      for (let i = 0; i < 80; i++) { const px = R() * P, py = top(px) + 20 + R() * 120, c = flowers[Math.floor(R() * 3)]; for (let p = 0; p < 5; p++) K.dab(x, px + Math.cos(p * 1.26) * 4, py + Math.sin(p * 1.26) * 3, 7, 2.4, p * 1.26, c, .95); K.dab(x, px, py, 3, 1.6, 0, F('#c79a48'), 1); }
      // clumps that stand up past the line: fans of long blades with seed heads, so the top is ragged, not a hedge
      for (let i = 0; i < 70; i++) { const px = R() * P, py = top(px) + 34, n = 7 + Math.floor(R() * 9), hgt = (60 + R() * 110) * (o.bladeS || 1); for (let b = 0; b < n; b++) { const len = hgt * (.6 + R() * .5), ln = .2 + (b / n - .5) * .9 + (R() - .5) * .2; K.dab(x, px + Math.sin(ln) * len * .5, py - Math.cos(ln) * len * .5, len, (1.8 + R() * 1.8) * (o.bladeS || 1), -Math.PI / 2 + ln, R() < .35 ? gp.lit : R() < .6 ? gp.mid : R() < .85 ? gp.straw : gp.sh, .92); if (R() < .3) K.dab(x, px + Math.sin(ln) * len + 2, py - Math.cos(ln) * len, 14, 3, -Math.PI / 2 + ln, gp.straw, .9); } }
      if (k === 0) for (let px = 60; px < P; px += 160) marks.push([px, Math.round(top(px))]);
    }, x => K.wash(x, poly, gp.sh, { seed: o.seed + 82, mottle: 0, pool: 0 }));
    grainAtop(L, .45);
    L.topLine = marks;
    return L;
  }
  // the gravel road in the low shots: far edge, ruts, stones in perspective; tyres touch at G
  function trackRoad(o, F) {
    const P = LOOP, G = o.G, ft = pline(P, G - 30, 4, o.seed + 100, 11), L = loopL(1, 'back', 'road', G - 80, PEL.H + VP, P);
    const c = { base: F('#d8c49a'), lt: F('#efe1bb'), dk: F('#b29e7c'), rut: F('#a38e6f'), sh: F('#8a7a68'), grass: F('#7d8a46'), straw: F('#e2cf86') };
    const poly = linePts(ft, -700, P + 700, 30).concat([[P + 700, PEL.H + VP], [-700, PEL.H + VP]]);
    tile(L, x => {
      const R = rng(o.seed + 101);
      x.save(); K.trace(x, poly); x.clip();
      for (let i = 0; i < 40; i++) { const px = R() * P; K.softBlob(x, px, lerp(G - 20, PEL.H + VP, R()), 120 + R() * 200, R() < .5 ? c.lt : c.dk, .22); }
      for (let i = 0; i < 1300; i++) { const px = R() * P, u = R(), py = lerp(G - 30, PEL.H + VP, u), len = (60 + R() * 200) * (.5 + u), w = (4 + R() * 9) * (.5 + u); K.brush(x, [[px, py], [px + len, py + (R() - .5) * 3]], w, tone(R() < .4 ? c.lt : R() < .7 ? c.base : c.dk, (R() - .5) * .1), { seed: o.seed + 110 + i, a: .45, dry: .3 + R() * .5 }); }
      const rs = o.rs || 1;
      // the wheel ruts in perspective: the far one narrow at the tyre line, the near one wide; each a dark trough with a pale crown beside it
      for (const [yy, ww] of [[G + 2, 14 * rs], [G + 60 + 50 * rs, 34 * rs]]) for (let i = 0; i < 16; i++) { const x0 = R() * P, len = 500 + R() * 700; K.brush(x, [[x0, yy + (R() - .5) * 6], [x0 + len, yy + (R() - .5) * 6]], ww * (.7 + R() * .6), c.rut, { seed: o.seed + 1500 + Math.round(yy) + i, a: .4, dry: .4 }); K.brush(x, [[x0 + 40, yy - ww * .7], [x0 + len - 60, yy - ww * .7 + (R() - .5) * 4]], ww * .35, c.lt, { seed: o.seed + 1700 + Math.round(yy) + i, a: .45, dry: .5 }); }
      for (let i = 0; i < 2400; i++) {   // stones: small near the far edge, bigger toward the lens; lit on the sun side, a shadow thrown left
        const px = R() * P, u = Math.pow(R(), 1.4), py = lerp(G - 26, PEL.H + VP, u), s = (1.5 + u * 9 + R() * u * 6) * (1 + (rs - 1) * u), col = R() < .35 ? F('#cbb894') : R() < .6 ? F('#b9a684') : R() < .8 ? F('#a59ab0') : F('#988a74');
        K.dab(x, px - s * .7, py + s * .25, s * 2.6, s * .3, 0, c.sh, .4); K.dab(x, px, py, s * 1.6, s * (.4 + R() * .3), (R() - .5) * .5, col, .95); K.dab(x, px + s * .25, py - s * .2, s * .8, s * .2, 0, F('#fbf0d4'), .7);
      }
      // a few big flat stones and broken flints near the lens, cut, not round
      for (let i = 0; i < 70; i++) {
        const px = R() * P, u = .45 + R() * .55, py = lerp(G, PEL.H + VP, u), s = (14 + R() * 22) * rs * u, n = 5 + Math.floor(R() * 3), a0 = R() * TAU, pts = [];
        for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + (R() - .5) * .5, r = s * (.7 + R() * .5); pts.push([px + Math.cos(a) * r * 1.5, py + Math.sin(a) * r * .5]); }
        K.dab(x, px - s * .8, py + s * .3, s * 3.4, s * .35, 0, c.sh, .45);
        K.wash(x, pts, R() < .5 ? F('#c2ae8a') : F('#a69cae'), { seed: o.seed + 2600 + i, mottle: 2, vary: .1, pool: .35, poolW: 1.6 * rs, edge: .6 });
        K.brush(x, [[px - s * .6, py - s * .25], [px + s * .9, py - s * .3]], s * .25, F('#f4e6c4'), { seed: o.seed + 2700 + i, a: .6, dry: .4 });
      }
      x.restore();
      for (let px = 0; px < P; px += 3 + R() * 6) { const py = ft(px); for (let b = 0; b < 2; b++) K.dab(x, px + (R() - .5) * 8, py + 2, 10 + R() * 26, 1.8, -Math.PI / 2 + (R() - .5) * 1 + .2, R() < .3 ? c.straw : c.grass, .9); }   // grass creeping over the far edge
    }, x => K.wash(x, poly, c.base, { seed: o.seed + 102, mottle: 0, pool: 0 }));
    grainAtop(L, .5);
    return L;
  }
  // big gravel right at the lens, streaming past, out of focus
  function trackNear(o, F) {
    const rs = o.rs || 1, P = LOOP, L = loopL(1.4, 'front', 'nearGravel', PEL.H - 70 * rs, PEL.H + VP + 30, P);
    tile(L, x => {
      const R = rng(o.seed + 120);
      for (let i = 0; i < 300; i++) { const px = R() * P, py = PEL.H - 30 * rs + R() * 130 * rs, s = (10 + R() * 30) * rs; K.dab(x, px - s * .5, py + s * .2, s * 2.6, s * .5, 0, F('#5d5245'), .5); K.dab(x, px, py, s * 2.2, s * .7, (R() - .5) * .5, F(R() < .4 ? '#8f806c' : R() < .5 ? '#b5a283' : R() < .5 ? '#a49ab0' : '#6f6455'), .95); K.dab(x, px + s * .3, py - s * .3, s, s * .25, 0, F('#efdcb4'), .6); }
      for (let i = 0; i < 60; i++) { const px = R() * P, len = (60 + R() * 120) * rs, a = -Math.PI / 2 + .3 + (R() - .5) * .6; K.dab(x, px + Math.cos(a) * len * .5, PEL.H + 30 + Math.sin(a) * len * .5, len, 4 * rs, a, F(R() < .5 ? '#c9b46a' : '#7d8a46'), .9); }   // a few blades leaning in at the lens
    });
    blurL(L, 5 * rs);
    return L;
  }

  function trackLow(id, F, seed) {
    const st = PEL.STAGE[id], G = st.ground, hz = G - 315, rs = clamp(st.scale / 9.5, 1, 2.2), o = {
      // rs: how much closer than the original staging the lens is (s07 at scale 16 is 1.7x): stones, ruts and grass grow with it.
      // The verge grass stands tall enough to be seen through the spokes; clumps rise higher still.
      id, G, hz, seed, rs, flatTop: hz + 24, flatBot: G - 70, refY: st.circler ? st.circler.ground : hz + 58, path: st.circler ? [st.circler.ground - 12, st.circler.ground + 10] : null, vergeTop: G - 120 - 70 * rs, vergeBot: G - 10, vergeAmp: 40, bladeS: .75 + .35 * rs, clumpS: rs,
      sunX: d => trackCx(id, d) + 560,
      clouds: [[300, hz - 70, 760, 110, seed + 1], [1180, hz - 150, 520, 80, seed + 2], [1900, hz - 60, 900, 90, seed + 3], [2380, hz - 220, 380, 70, seed + 4]],
      capes: [[200, 1400, 34], [2400, 3300, 22]],
      hills: [[1500, 2300, 60], [3350, 4000, 46]]
    };
    const sky = trackSky(o, F), cl = trackClouds(o, F), sea = trackSea(o, F), hills = trackHills(o, F), flat = trackFlat(o, F), verge = trackVerge(o, F, .78), road = trackRoad(o, F), near = trackNear(o, F);
    return { layers: [sky, cl, sea, hills, flat, verge, road, near], marks: {
      loop: LOOP, horizon: hz,
      flat: { d: .45, top: o.flatTop, y: st.circler ? st.circler.ground : o.flatTop + 34 },   // the plain where the circler rides (kept clear)
      verge: { d: .78, top: verge.topLine },        // [x, y] along the top of the verge grass, world x 0..loop at depth .78 (repeats): plant moving blades here
      road: { d: 1, farEdge: G - 30, contact: G },  // the road's far edge and the line the tyres touch
      seaGlints: { d: .1, y: [hz + 3, hz + 120], x: wrap(o.sunX(.1), LOOP) }   // the sun's road on the water (x repeats every loop)
    } };
  }
  BG.painters.trackLow = () => trackLow('s07', ID, 7000);
  BG.painters.trackBrake = () => trackLow('s11', bleachF(.94, .02, [246, 236, 214]), 7100);   // later; the shot's grade does the bleaching

  BG.painters.trackMed = function () {
    const id = 's08', st = PEL.STAGE[id], F = ID, seed = 8000, hz = 640, cx3 = trackCx(id, .03), cx6 = trackCx(id, .06);
    const o = {
      id, hz, seed, flatTop: hz + 1, flatBot: 1090, refY: (st.circler.ground + st.carrier.ground) / 2, path: [st.circler.ground - 12, st.carrier.ground + 12], vergeTop: 1000, vergeAmp: 12, vergeBot: PEL.H + VP, blades: 4200, bladeS: 1.3,
      sunX: d => trackCx(id, d) + 600,
      // big sky: the cloud bank sits in the left third while he rides; the right two thirds stay calm behind his face
      clouds: [[wrap(cx6 - 560, SKYP), 420, 640, 180, seed + 1], [wrap(cx6 - 120, SKYP), 230, 380, 90, seed + 2], [wrap(cx6 + 1300, SKYP), 470, 520, 80, seed + 3]],
      capes: [[300, 1500, 40], [2500, 3600, 28]],
      hills: [[1600, 2500, 70], [3500, 4050, 50]]
    };
    const sky = trackSky(o, F), cl = trackClouds(o, F), sea = trackSea(o, F), hills = trackHills(o, F), flat = trackFlat(o, F);
    // the far verge, just beyond the road: grass bank with fence posts and wire (the carrier walks along it)
    const verge = trackVerge(o, F, .8, 'farVerge'), vx = verge.x, posts = [];
    for (let i = 0; i < 4; i++) posts.push(260 + i * 1024 + (h2(i, 81) - .5) * 160);
    tile(verge, x => {
      const R = rng(seed + 300), pg = 1052, ptop = 735;
      for (let i = 0; i < posts.length; i++) {   // wire first, behind the posts: two strands sagging from post to post
        const a = posts[i], b = i + 1 < posts.length ? posts[i + 1] : posts[0] + LOOP;
        for (const hy of [ptop + 50, ptop + 150]) K.brush(x, crom([[a, hy], [(a + b) / 2, hy + 26 + R() * 8], [b, hy]], 10), 2.4, F('#5b524b'), { seed: seed + 310 + i * 3 + hy, a: .75, vary: .1 });
      }
      for (let i = 0; i < posts.length; i++) {
        const px = posts[i], lean = (R() - .5) * .05, top = [px + lean * 300, ptop + (R() - .5) * 16];
        K.brush(x, [[px - 46, pg + 6], [px - 240 - R() * 80, pg + 30]], 18, F('#a495a8'), { seed: seed + 330 + i, a: .4, dry: .3 });   // its long evening shadow
        K.brush(x, [[px, pg + 4], top], 30, F('#77634f'), { seed: seed + 340 + i, a: .97, vary: .1, bristle: 2.6 });
        K.brush(x, [[px + 9, pg - 6], [top[0] + 9, top[1] + 10]], 9, F('#cda97e'), { seed: seed + 350 + i, a: .7, dry: .35 });            // the sun on its right side
        K.brush(x, [[px - 10, pg - 6], [top[0] - 10, top[1] + 10]], 7, F('#4b3e36'), { seed: seed + 360 + i, a: .5, dry: .4 });
        K.dab(x, top[0], top[1] - 2, 30, 4, -.2, F('#a88f72'), .9);
        for (let k = 0; k < 30; k++) { const len = 30 + R() * 60, ln = (R() - .5) * .7; K.dab(x, px + (R() - .5) * 60 + Math.sin(ln) * len * .5, pg + 8 - len * .5, len, 2.6, -Math.PI / 2 + ln, F(R() < .5 ? '#879048' : '#c9bc5e'), .92); }   // grass round its foot
      }
    });
    grainAtop(verge, .3);
    return { layers: [sky, cl, sea, hills, flat, verge], marks: {
      loop: LOOP, horizon: hz,
      flat: { d: .45, top: o.flatTop, y: st.circler.ground },       // the plain where the circler rides
      verge: { d: .8, top: verge.topLine, walk: st.carrier.ground }, // [x, y] along the top of the far verge grass (repeats every loop); the carrier walks at walk
      fencePosts: { d: .8, x: posts.map(Math.round), ground: 1052, top: 735 },
      seaGlints: { d: .1, y: [hz + 3, hz + 120], x: wrap(o.sunX(.1), LOOP) }
    } };
  };

  /* ================= SET: roadWide (s06) : the coast road at golden hour ================= */
  BG.painters.roadWide = function () {
    const st = PEL.STAGE.s06, light = st.light, HZ = st.horizon, W = PEL.W, R = rng(606), layers = [];
    // --- sky
    const sky = layer(.04, 'back', { name: 'sky' });
    paintSky(sky, [[0, rgb('#6c9bc2')], [.28, rgb('#98bccb')], [.52, rgb('#d6d6b6')], [.74, rgb('#f3d19a')], [1, rgb('#f2b67f')]], 61, HZ + 30);
    for (let i = 0; i < 9; i++) K.softBlob(sky.x, 1700 + (R() - .5) * 500, HZ - 30 - R() * 120, 220 + R() * 260, [255, 240, 196], .2);   // where the sun is, off to the right
    layers.push(sky);
    // --- clouds (their own layer: they drift)
    const cl = layer(.08, 'back', { name: 'clouds', drift: 5 }), cp = { lit: rgb('#fff2d2'), mid: rgb('#f4d9ae'), sh: rgb('#c0aab4'), deep: rgb('#9c9ab8') };
    cumulus(cl.x, 420, 330, 620, 190, 71, cp, light); cumulus(cl.x, 1320, 250, 760, 230, 76, cp, light); cumulus(cl.x, 940, 430, 380, 90, 73, cp, light); cumulus(cl.x, 1820, 420, 420, 110, 74, cp, light); cumulus(cl.x, 40, 440, 360, 100, 75, cp, light);
    for (let i = 0; i < 9; i++) { const y = 70 + R() * 330, x0 = -100 + R() * 1700, len = 260 + R() * 500; K.brush(cl.x, [[x0, y], [x0 + len * .5, y - 8 + R() * 16], [x0 + len, y - 14 + R() * 10]], 6 + R() * 12, R() < .5 ? rgb('#ffe9c4') : rgb('#d9c3c4'), { seed: 700 + i, a: .5, dry: .5 }); }
    layers.push(cl);
    // --- sea, far headland with the town and its bell tower, the far cape with the gate
    const sea = layer(.16, 'back', { name: 'sea' }), sx = sea.x;
    const seaStops = [[0, rgb('#b5cdbd')], [.12, rgb('#86b4b4')], [.45, rgb('#5a98a0')], [1, rgb('#3d7a8b')]];
    for (let y = HZ; y < HZ + 240; y += 5) { const u = (y - HZ) / 240, c = tone(ramp(seaStops, u), (R() - .5) * .08); for (let k = 0; k < 2; k++) { const x0 = -PAD + R() * 500 - 300, len = 900 + R() * 1600; K.brush(sx, [[x0, y + R() * 4], [x0 + len * .5, y + R() * 4 - 2], [x0 + len, y + R() * 4]], 7 + u * 12, c, { seed: 800 + y * 3 + k, a: .8, dry: .1 + R() * .2, vary: .06 }); } }
    sx.fillStyle = css(ramp(seaStops, 0)); sx.globalAlpha = .7; sx.fillRect(-PAD, HZ - 2, LW, 5); sx.globalAlpha = 1;
    for (let i = 0; i < 420; i++) { const u = Math.pow(R(), 1.6), y = HZ + 4 + u * 200, spread = 90 + u * 420, px = 1560 + (R() - .5) * spread; K.dab(sx, px, y, 8 + R() * 26 * (0.4 + u), 1.2 + u * 2.2, (R() - .5) * .1, [255, 238, 190], .55 + R() * .4); }   // the sun's road on the water
    for (let i = 0; i < 160; i++) { const y = HZ + 20 + R() * 200, px = -PAD + R() * LW; K.dab(sx, px, y, 10 + R() * 30, 1.2, 0, R() < .5 ? [226, 236, 224] : [48, 104, 122], .35); }
    // headland, left
    const hl = ridge([[-PAD, 492], [60, 452], [200, 438], [360, 462], [520, 508], [660, 546], [740, HZ + 3]], 81, 6), hp = hl.concat([[740, HZ + 14], [-PAD, HZ + 14]]);
    K.wash(sx, hp, rgb('#93a0bf'), { seed: 82, mottle: 30, vary: .08, pool: .12, edge: 1.5 });
    sx.save(); K.trace(sx, hp); sx.clip(); for (let i = 0; i < 90; i++) { const px = -PAD + R() * 880, py = yAt(hl, px) + R() * 80; K.brush(sx, [[px, py], [px + 40 + R() * 60, py + 6 + R() * 10]], 5 + R() * 9, R() < .45 ? rgb('#c7b9ac') : rgb('#7f8eb2'), { seed: 830 + i, a: .5, dry: .4 }); } sx.restore();
    // the town: a handful of pale blocks, and the bell tower that started all this (hand-cut edges, no ruler)
    for (let i = 0; i < 15; i++) { const px = 150 + i * 23 + (R() - .5) * 10, py = yAt(hl, px) + 4, w = 12 + R() * 12, h = 9 + R() * 12; K.wash(sx, [[px, py - h], [px + w, py - h - .6], [px + w + .5, py + 5], [px, py + 5]], tone(rgb('#e9d9c0'), (R() - .5) * .16), { seed: 840 + i, mottle: 0, pool: .3, poolW: 1, edge: .4 }); K.wash(sx, [[px - 2, py - h], [px + w * .5, py - h - 5 - R() * 3], [px + w + 2, py - h]], R() < .5 ? rgb('#b9966a') : rgb('#8c8fa6'), { seed: 860 + i, mottle: 0, pool: 0, edge: .3 }); }
    { const px = 318, py = yAt(hl, 318); K.wash(sx, [[px, py - 46], [px + 11, py - 46.5], [px + 11.5, py + 4], [px, py + 4]], rgb('#e3d2bb'), { seed: 880, mottle: 0, pool: .3, poolW: 1, edge: .4 }); K.wash(sx, [[px + 2, py - 40], [px + 9, py - 40], [px + 9, py - 32], [px + 2, py - 32]], rgb('#7f86a6'), { seed: 881, mottle: 0, pool: 0, edge: .3 }); K.wash(sx, [[px - 3, py - 46], [px + 5.5, py - 60], [px + 14, py - 46]], rgb('#a98a66'), { seed: 882, mottle: 0, pool: 0, edge: .3 }); }
    // far cape, right, and at its end something small and square: the gate
    const cape = ridge([[1380, HZ + 3], [1500, 548], [1640, 536], [1790, 528], [W + PAD, 520]], 84, 4), cpp = cape.concat([[W + PAD, HZ + 16], [1380, HZ + 16]]);
    K.wash(sx, cpp, rgb('#a9a6b4'), { seed: 85, mottle: 18, vary: .08, pool: .1, edge: 1.2 });
    K.brush(sx, [[1702, 533], [1702.5, 519], [1716, 518.5], [1716.5, 533]], 1.8, rgb('#6d6a80'), { seed: 86, a: .95, vary: .05 });
    layers.push(sea);
    // --- middle hills: cliff tops, a cottage, the poles of a washing line
    const mid = layer(.42, 'back', { name: 'mid' }), mx = mid.x, gp = { lit: rgb('#cdc47a'), mid: rgb('#a9b06a'), sh: rgb('#869a6a'), straw: rgb('#e6d79a') };   // paler and cooler: it is further away
    // pale cliff faces first, where the land drops to the water
    const cliff = (pts, seed) => { K.wash(mx, pts, rgb('#e2d0a8'), { seed, mottle: 22, vary: .1, pool: .2, edge: 2.4 }); mx.save(); K.trace(mx, pts); mx.clip(); const b = PEL.bbox(pts); for (let i = 0; i < 40; i++) { const px = lerp(b[0], b[2], R()), py = lerp(b[1], b[3], R()); K.brush(mx, [[px, py], [px + (R() - .5) * 14, py + 30 + R() * 50]], 6 + R() * 12, R() < .5 ? rgb('#a898a8') : rgb('#f1e2bc'), { seed: seed + i, a: .5, dry: .45 }); } mx.restore(); };
    cliff([[700, 648], [800, 640], [900, 668], [960, 700], [960, 760], [700, 760]], 90); cliff([[1180, 660], [1300, 640], [1420, 646], [1440, 760], [1180, 760]], 91);
    const r1 = ridge([[-PAD, 622], [120, 604], [330, 616], [520, 640], [700, 636], [830, 662], [960, 706], [1080, 690], [1200, 652], [1420, 630], [1640, 640], [1860, 612], [W + PAD, 600]], 92, 7);
    land(mx, r1, 840, gp, 93, { dens: .8, len: .7, tuft: .6, sun: .5 });
    // cottage
    { const cx0 = 470, cy0 = yAt(r1, 500) + 6; K.wash(mx, [[cx0, cy0 - 44], [cx0 + 96, cy0 - 46], [cx0 + 98, cy0 + 6], [cx0 - 2, cy0 + 8]], rgb('#f2e4c6'), { seed: 94, mottle: 10, vary: .07, pool: .18, edge: 1.2 });
      K.wash(mx, [[cx0 + 62, cy0 - 45], [cx0 + 98, cy0 - 46], [cx0 + 98, cy0 + 6], [cx0 + 62, cy0 + 7]], rgb('#fff3d0'), { seed: 95, mottle: 4, vary: .04, pool: .05 });
      K.wash(mx, [[cx0 - 8, cy0 - 42], [cx0 + 30, cy0 - 74], [cx0 + 70, cy0 - 76], [cx0 + 106, cy0 - 44]], rgb('#b18a5c'), { seed: 96, mottle: 12, vary: .12, pool: .25, edge: 1.5 });
      for (let i = 0; i < 26; i++) K.dab(mx, cx0 + 4 + R() * 90, cy0 - 48 - R() * 22, 9, 1.6, .05, R() < .5 ? rgb('#8f6c48') : rgb('#cba678'), .6);
      for (const [wx, ww, wh, c] of [[16, 13, 16, '#5f6a86'], [42, 12, 16, '#5f6a86']]) K.wash(mx, [[cx0 + wx, cy0 - 30], [cx0 + wx + ww, cy0 - 30.5], [cx0 + wx + ww + .5, cy0 - 30 + wh], [cx0 + wx, cy0 - 30 + wh]], rgb(c), { seed: 97 + wx, mottle: 0, pool: .25, poolW: 1.5, edge: .5 });
      K.wash(mx, [[cx0 + 72, cy0 - 26], [cx0 + 85, cy0 - 26.5], [cx0 + 85.5, cy0 + 6], [cx0 + 72, cy0 + 6]], rgb('#7b5f48'), { seed: 99, mottle: 0, pool: .25, poolW: 1.5, edge: .5 });
      K.brush(mx, [[cx0 + 82, cy0 - 78], [cx0 + 83, cy0 - 92]], 9, rgb('#d9c8ac'), { seed: 97, a: .95 });
      K.softBlob(mx, cx0 - 30, cy0 + 12, 70, rgb('#5d6a58'), .35); }
    // washing-line poles (the washing itself moves: effects draw it)
    for (const px of [610, 742]) { const py = yAt(r1, px) + 4; K.brush(mx, [[px, py + 2], [px + 1, py - 46]], 3.4, rgb('#7b6650'), { seed: 98 + px, a: .95 }); }
    // a wind-leaned tree by the cottage
    { const tx = 410, ty = yAt(r1, 410) + 6; K.brush(mx, [[tx, ty], [tx - 4, ty - 30], [tx - 14, ty - 58]], 7, rgb('#5f5146'), { seed: 99, a: .95 }); for (let i = 0; i < 70; i++) { const a = R() * TAU, rr = R() * 44; K.dab(mx, tx - 30 + Math.cos(a) * rr * 1.25, ty - 78 + Math.sin(a) * rr * .7, 12 + R() * 12, 4 + R() * 3, -.4 + (R() - .5), R() < .4 ? rgb('#c2b15c') : R() < .6 ? rgb('#8a9a52') : rgb('#5c7449'), .8); } }
    layers.push(mid);
    // --- the hill the road runs over (character plane)
    const hill = layer(1, 'back', { name: 'hill' }), hx = hill.x, rp = { lit: rgb('#d2bf5a'), mid: rgb('#a3a24c'), sh: rgb('#6c7f42'), straw: rgb('#ecd684') };
    const top = st.road.map(p => [p[0], p[1] - st.half(p[0]) - 34 - 26 * Math.sin(p[0] * .0042 + 1)]), rg2 = ridge(top.filter((p, i) => i % 6 === 0), 101, 8);
    land(hx, rg2, 1160, rp, 102, { dens: 1.5, tuft: 1, sun: .35 });
    // road: a pale gravel ribbon with two wheel ruts
    const up = st.road.map(p => [p[0], p[1] - st.half(p[0])]), dn = st.road.map(p => [p[0], p[1] + st.half(p[0])]), rpoly = up.concat(dn.slice().reverse());
    K.wash(hx, rpoly, rgb('#e6d3a6'), { seed: 103, mottle: 60, vary: .09, pool: .22, poolW: 8, edge: 3, efreq: .03 });
    hx.save(); K.trace(hx, rpoly); hx.clip();
    for (const off of [-.42, .42]) K.brush(hx, st.road.map(p => [p[0], p[1] + st.half(p[0]) * off]), 13, rgb('#c9b48a'), { seed: 104 + off * 10, a: .55, dry: .3 });
    K.brush(hx, st.road.map(p => [p[0], p[1] + n1(p[0] * .01, 5) * 3]), 9, rgb('#c2bb72'), { seed: 106, a: .35, dry: .7 });
    for (let i = 0; i < 700; i++) { const q = st.road[Math.floor(R() * (st.road.length - 1))], h = st.half(q[0]); K.dab(hx, q[0] + R() * 30, q[1] + (R() - .5) * 2 * h, 2 + R() * 5, 1 + R() * 1.4, R() * 3, R() < .5 ? rgb('#b49e7c') : rgb('#f5e8c6'), .5); }
    hx.restore();
    // grass creeping over both edges of the road; long shadows thrown left by the low sun
    for (let i = 0; i < 900; i++) { const q = st.road[Math.floor(R() * (st.road.length - 1))], h = st.half(q[0]), side = R() < .5 ? -1 : 1, s = lerp(1.25, .6, clamp(q[0] / 1900, 0, 1)); for (let b = 0; b < 3; b++) K.dab(hx, q[0] + R() * 30, q[1] + side * (h + 1 + R() * 5), (9 + R() * 12) * s, 1.8 * s, -Math.PI / 2 + (R() - .5) * .8 + .2, R() < .3 ? rp.straw : R() < .6 ? rp.lit : rp.sh, .9); }
    hx.save(); hx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 16; i++) { const px = R() * W, py = yAt(rg2, px) + 30 + R() * 240; K.brush(hx, [[px, py], [px - 80 - R() * 120, py + 12 + R() * 14]], 10 + R() * 14, rgb('#b6a9b8'), { seed: 900 + i, a: .32, dry: .35 }); }
    hx.restore();
    // fence posts along the far verge
    for (let i = 0; i < 9; i++) { const px = 180 + i * 205 + (R() - .5) * 30, py = st.roadY(px) - st.half(px) - 6, s = st.scale(px) / .62; K.brush(hx, [[px, py + 3], [px + (R() - .5) * 5, py - 30 * s]], 4.4 * s, rgb('#6f5d4c'), { seed: 910 + i, a: .95 }); K.dab(hx, px + 2 * s, py - 14 * s, 26 * s, 1.5, (R() - .5) * .3, rgb('#f0deb0'), .5); hx.save(); hx.globalCompositeOperation = 'multiply'; K.brush(hx, [[px, py + 3], [px - 70 * s, py + 16 * s]], 5 * s, rgb('#b3a6b6'), { seed: 930 + i, a: .4, dry: .2 }); hx.restore(); }
    layers.push(hill);
    // --- foreground: dark grass and a few flowers, close to the lens
    const fg = layer(1.6, 'front', { name: 'fg' }), fx = fg.x;
    const fr = ridge([[-PAD, 1010], [200, 1036], [520, 1052], [900, 1066], [1300, 1048], [1600, 1016], [W + PAD, 968]], 111, 9);
    K.wash(fx, fr.concat([[W + PAD, 1160], [-PAD, 1160]]), rgb('#55633a'), { seed: 112, mottle: 40, vary: .12, pool: 0 });
    for (let i = 0; i < 2600; i++) { const px = -PAD + R() * LW, py = yAt(fr, px) + 8 + R() * 90, len = 30 + R() * 90, lean = .18 + (R() - .5) * .7; const c = R() < .16 ? rgb('#dcca6e') : R() < .45 ? rgb('#7b8744') : R() < .7 ? rgb('#5a6a3c') : rgb('#3f4e33'); K.dab(fx, px + Math.sin(lean) * len * .5, py - len * .5, len, 2.4 + R() * 2.2, -Math.PI / 2 + lean, c, .92); }
    for (let i = 0; i < 70; i++) { const px = -PAD + R() * LW, py = yAt(fr, px) - 10 - R() * 50, c = R() < .5 ? rgb('#f7f0de') : R() < .75 ? rgb('#efd681') : rgb('#b9a9d2'); for (let p = 0; p < 5; p++) K.dab(fx, px + Math.cos(p * 1.26) * 4, py + Math.sin(p * 1.26) * 3, 6, 2.2, p * 1.26, c, .95); K.dab(fx, px, py, 3, 1.5, 0, rgb('#c79a48'), 1); }
    layers.push(fg);
    grainFlat(sky, .55);
    for (const L of layers) if (L !== sky) grainAtop(L, .5);
    return { layers, marks: {
      washing: st.washing[0].map(px => [px, Math.round(yAt(r1, px) + 4 - 46)]),   // tops of the two washing-line poles (layer 'mid', d = .42)
      washingDepth: .42
    } };
  };

})();
