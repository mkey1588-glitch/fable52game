/* 22-bg-b.js : painted sets for the second half of the film (s09 to s18): the fall, the touch, the gate, the sea.
   Each painter returns { layers: [...], marks: {...} } and is registered in PEL.bg.painters[setName]; the set a shot
   uses is named in PEL.STAGE[shotId].set. Paint once, before playback. See 18-paintkit.js.
   Everything here is still. What moves (grass blades, the stopwatch hand, glints, dust) belongs to the effects
   owner; the places they need are returned as `marks` on each set:
     marks.grass  [[x, y, s], ...]  roots of grass clumps that should bend in the wind (s = size, 1 = a clump
                                     about 40 px tall at camera rest), on the layer named in marks.grassLayer
     marks.glint  { x0, x1, y0, y1, cx } water where glints may sparkle (cx = where the light on the water is brightest)
     marks.watch  { x, y, r }       centre and dial radius of the stopwatch; the hand and the hub are not painted
     marks.ground                   y of the ground line where dust lifts
   All coordinates are film px at camera rest, in the space of the named layer. */
'use strict';
(function () {
  const { K, clamp, lerp, smooth, rng, n1, n2, crom, tone, mix, css, rgb, TAU } = PEL, BG = PEL.bg;
  const { PAD, VP, LW, LH, ramp, layer, grainFlat, grainAtop, melt, paintSky, cumulus, ridge, yAt, slopeAt, land } = BG;
  const W = PEL.W, H = PEL.H;

  /* ---------------- shared hand ---------------- */
  // a horizontal strip layer: only as tall as it needs to be
  function band(name, d, pass, y0, y1, o) { return layer(d, pass, Object.assign({ name, oy: y0, h: Math.round(y1 - y0) }, o || {})); }

  // sea: long horizontal loaded strokes, darker and wider toward us, the sky's colours caught in it
  function paintSea(x, y0, y1, stops, seed, o) {
    o = o || {}; const R = rng(seed), x0 = (o.x0 == null ? -PAD : o.x0) - 40, x1 = (o.x1 == null ? W + PAD : o.x1) + 40;
    x.fillStyle = css(ramp(stops, .35)); x.fillRect(x0, y0 - 2, x1 - x0, y1 - y0 + 2);
    for (let y = y0; y < y1; y += 2.6 + 5 * (y - y0) / (y1 - y0)) {
      const u = (y - y0) / (y1 - y0);
      for (let k = 0; k < 2; k++) {
        const s0 = x0 - 300 + R() * 700, len = 700 + R() * 1500, c = tone(ramp(stops, clamp(u + (R() - .5) * .1, 0, 1)), (R() - .5) * .07), yy = y + R() * 3;
        K.brush(x, [[s0, yy], [s0 + len * .5, yy + (R() - .5) * 2], [s0 + len, yy + (R() - .5) * 2]], (3 + u * 11) * (o.s || 1), c, { seed: seed + Math.round(y) * 5 + k, a: .82, dry: .08 + R() * .3, vary: .06, bristle: 3 });
      }
    }
    // the horizon: where the water stops, one firm lighter line
    K.brush(x, [[x0, y0 + 1], [(x0 + x1) / 2, y0 + .4], [x1, y0 + 1.2]], 2.6 * (o.s || 1), tone(ramp(stops, 0), .3), { seed: seed + 9, a: .75, dry: .15 });
    // sky caught in the water
    for (const rf of (o.refl || [])) for (let i = 0; i < rf.n; i++) {
      const u = Math.pow(R(), rf.pow || 1.4), y = y0 + 3 + u * (y1 - y0 - 6), sp = rf.w * (.3 + u * .9), px = rf.x + (R() - .5) * sp;
      K.dab(x, px, y, (6 + R() * 26) * (.4 + u) * (o.s || 1), (1 + u * 2) * (o.s || 1), (R() - .5) * .06, tone(rf.col, (R() - .5) * .08), rf.a * (.45 + R() * .55));
    }
  }

  // a gravel road between two edge lines (far edge `up`, near edge `dn`, same x samples)
  function paintRoad(x, up, dn, P, seed, o) {
    o = o || {}; const R = rng(seed), s = o.s || 1, poly = up.concat(dn.slice().reverse());
    const mid = up.map((p, i) => [(p[0] + dn[i][0]) / 2, (p[1] + dn[i][1]) / 2]), hw = i => Math.max(2, (dn[i][1] - up[i][1]) / 2), N = mid.length;
    K.wash(x, poly, P.base, { seed, mottle: 50, vary: .08, pool: .2, poolW: 8 * s, edge: 3 * s, efreq: .03 });
    x.save(); K.trace(x, poly); x.clip();
    for (let k = 0; k < (o.streaks || 26); k++) { const off = (R() - .5) * 1.9, ww = (5 + R() * 14) * s; K.brush(x, mid.filter((p, i) => i % 3 === 0).map((p, j) => { const i = Math.min(N - 1, j * 3); return [p[0], p[1] + off * hw(i) + n1(p[0] * .008, seed + k) * 3 * s]; }), ww, R() < .5 ? P.dark : P.light, { seed: seed + 10 + k, a: .25 + R() * .25, dry: .35 + R() * .45 }); }
    for (const off of [-.42, .4]) K.brush(x, mid.filter((p, i) => i % 3 === 0).map((p, j) => [p[0], p[1] + hw(Math.min(N - 1, j * 3)) * off]), 13 * s * (o.rut || 1), P.rut, { seed: seed + 40 + Math.round(off * 10), a: .5, dry: .3 });
    K.brush(x, mid.filter((p, i) => i % 3 === 0).map(p => [p[0], p[1] + n1(p[0] * .01, seed + 5) * 3 * s]), 9 * s, P.crown, { seed: seed + 50, a: .3, dry: .7 });
    for (let i = 0; i < (o.peb || 700); i++) { const j = Math.floor(R() * (N - 1)), p = mid[j], h = hw(j), v = (R() - .5) * 2, ss = s * (o.near ? lerp(.8, 1.3, (v + 1) / 2) : 1); K.dab(x, p[0] + (R() - .5) * 24, p[1] + v * h, (2 + R() * 5) * ss, (1 + R() * 1.4) * ss, R() * 3, R() < .5 ? P.dark : P.light, .5); }
    x.restore();
  }

  // grass leaning over a line (an edge of the road, the foot of a post)
  function edgeGrass(x, pts, n, s, cols, seed, side) {
    const R = rng(seed);
    for (let i = 0; i < n; i++) { const p = pts[Math.floor(R() * (pts.length - 1))], ss = s * (.6 + R() * .8), c = cols[Math.floor(R() * cols.length)]; for (let b = 0; b < 3; b++) K.dab(x, p[0] + (R() - .5) * 18 * ss, p[1] + side * (1 + R() * 5) * ss, (9 + R() * 13) * ss, 1.8 * ss, -Math.PI / 2 + (R() - .5) * .8 + .15, c, .9); }
  }

  // a grass clump list for the effects owner: roots along a polyline (or ridge) every ~step px
  function grassMarks(pts, step, s, seed, dy) {
    const R = rng(seed), out = []; let acc = 0;
    for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc > step * (.6 + R() * .8)) { acc = 0; out.push([Math.round(pts[i][0]), Math.round(pts[i][1] + (dy || 0) + R() * 6), +(s * (.7 + R() * .6)).toFixed(2)]); } }
    return out;
  }

  // a weathered fence post, painted in two strokes and a lit side
  function post(x, px, py, h, w, P, seed, lx) {
    K.brush(x, [[px, py + 3], [px + (n1(seed, 3)) * w * .3, py - h]], w, P.post, { seed, a: .95 });
    K.brush(x, [[px + lx * w * .25, py], [px + lx * w * .25, py - h * .95]], w * .35, P.postLit, { seed: seed + 1, a: .6, dry: .4 });
  }

  // cloud streaks: thin long brush strokes across the sky
  function streaks(x, n, y0, y1, x0, x1, cols, seed) {
    const R = rng(seed);
    for (let i = 0; i < n; i++) { const y = lerp(y0, y1, R()), a0 = lerp(x0, x1, R()) - 200, len = 220 + R() * 520; K.brush(x, [[a0, y], [a0 + len * .5, y - 6 + R() * 12], [a0 + len, y - 12 + R() * 10]], 5 + R() * 12, cols[Math.floor(R() * cols.length)], { seed: seed + i, a: .45, dry: .45 + R() * .3 }); }
  }

  // wet-into-wet: everything on the layer runs together, then a few strokes are laid back in, half soft
  function wetSoft(L, rad, strokes) { melt(L, 1, rad); if (strokes) { strokes(); melt(L, .75, Math.max(3, rad * .5)); } }

  /* a low flat cloud bank laid in with stacked horizontal strokes: shadow below, lit crest above, dry ends */
  function stratus(x, cx, cy, w, h, pal, seed, lx) {
    const R = rng(seed), n = Math.max(4, Math.round(h / 7));
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), y = cy - u * h, len = w * (1 - u * .55) * (.8 + R() * .3), x0 = cx - len / 2 + (R() - .5) * w * .15 + (lx || 0) * u * w * .08;
      const c = u < .3 ? pal.sh : u < .65 ? pal.mid : pal.lit;
      K.brush(x, [[x0, y + R() * 3], [x0 + len * .35, y - 2 - R() * 4], [x0 + len * .7, y - R() * 3], [x0 + len, y + 1 + R() * 3]], h * (.32 - u * .12), tone(c, (R() - .5) * .06), { seed: seed + i, a: .85, dry: .2 + R() * .3, vary: .06 });
    }
    for (let i = 0; i < 6; i++) { const y = cy - h * (.55 + R() * .45), x0 = cx - w * .3 + R() * w * .4, len = w * (.1 + R() * .25); K.brush(x, [[x0, y], [x0 + len, y - 2 + R() * 3]], 3 + R() * 4, tone(pal.lit, .3), { seed: seed + 50 + i, a: .7, dry: .4 }); }
  }
  /* work into painted clouds with the brush, inside their own silhouettes only (source-atop): loose strokes of
     shadow in the bellies, lit strokes on the crowns, so the puffs stop reading as stamps */
  function cloudWork(L, list, pal, seed, lx) {
    const x = L.x, R = rng(seed); x.save(); x.globalCompositeOperation = 'source-atop';
    for (const c of list) {
      const [cx, cy, w, h] = c;
      for (let i = 0; i < 26; i++) { const y = cy - h * R() * .45, a0 = cx - w * .55 + R() * w * .8, len = w * (.12 + R() * .3); K.brush(x, [[a0, y], [a0 + len * .5, y - 4 - R() * 6], [a0 + len, y + R() * 4]], h * (.05 + R() * .07), R() < .6 ? pal.sh : pal.deep, { seed: seed + i, a: .22 + R() * .2, dry: .35 + R() * .3 }); }
      for (let i = 0; i < 30; i++) { const ang = -Math.PI / 2 + lx * .7 + (R() - .5) * 1.6, px = cx + (R() - .5) * w * .8, py = cy - h * (.35 + R() * .7), len = h * (.15 + R() * .3); K.brush(x, PEL.arc(px - Math.cos(ang) * len * .3, py - Math.sin(ang) * len * .3, len, len * .8, ang - 1.1, ang + 1.1, 8), h * (.03 + R() * .05), R() < .5 ? pal.lit : tone(pal.lit, .35), { seed: seed + 100 + i, a: .35 + R() * .3, dry: .3 + R() * .4 }); }
      for (let i = 0; i < 10; i++) { const px = cx + (R() - .5) * w * .7, py = cy - h * (.2 + R() * .5); K.brush(x, [[px, py], [px + (R() - .5) * 30, py + h * .25]], h * .06, pal.mid, { seed: seed + 200 + i, a: .3, dry: .5 }); }
    }
    x.restore();
  }
  /* clouds onto an opaque sky: paint them on a clear sheet the size of the sky, then lay it down */
  function cloudsOnto(sky, paint) { const tmp = layer(sky.d, 'back', { ox: sky.ox, oy: sky.oy, w: sky.w, h: sky.h }); paint(tmp); sky.x.save(); sky.x.setTransform(1, 0, 0, 1, 0, 0); sky.x.drawImage(tmp.cv, 0, 0); sky.x.restore(); }

  /* a glaze of shadow along a line: soft underpainting multiplied in, then a few thin dry strokes on top
     (a fat brush stroke would leave a blunt end) */
  function glaze(x, pts, w, col, a, seed) {
    const R = rng(seed), P = PEL.resample(pts, w * .45);
    x.save(); x.globalCompositeOperation = 'multiply';
    for (let i = 0; i < P.length; i++) { const e = Math.sin(Math.PI * (i + .5) / P.length); K.softBlob(x, P[i][0], P[i][1] + (R() - .5) * w * .2, w * (.7 + R() * .4) * (.5 + .5 * e), col, a * e * .28); }
    for (let k = 0; k < 3; k++) K.brush(x, pts.map(p => [p[0], p[1] + (R() - .5) * w * .5]), w * (.12 + R() * .1), col, { seed: seed + k, a: a * .8, dry: .55 });
    x.restore();
  }

  // a hand-made ring (never a perfect circle)
  function ring(cx, cy, r, seed, n) { const o = []; n = n || 56; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (1 + .012 * n1(a * 2.3, seed) + .006 * n1(a * 7, seed + 3)); o.push([cx + Math.cos(a) * rr * 1.004, cy + Math.sin(a) * rr]); } return o; }

  /* ---------------- the finish gate (s17 and s18) ----------------
     g: { x0, x1, top, ground, cross, watch:{x,y,r}, banner:[y0,y1], board:[x,y,w,h], boardLegs, s, lx (-1 light from
     left, +1 from right), bunting } */
  function paintGate(x, g, P, seed) {
    const R = rng(seed), s = g.s, lx = g.lx, pw = 21 * s;
    // posts
    for (const px of [g.x0, g.x1]) {
      const pts = [[px + (R() - .5) * 2 * s, g.ground + 5 * s], [px + (R() - .5) * 3 * s, lerp(g.ground, g.top, .5)], [px + (R() - .5) * 2 * s, g.top]];
      K.brush(x, pts, pw, P.post, { seed: seed + px, a: .98, vary: .05, bristle: 3 });
      K.brush(x, pts.map(p => [p[0] + lx * pw * .3, p[1]]).slice(0, 3), pw * .3, P.postLit, { seed: seed + px + 1, a: .75, dry: .25 });
      K.brush(x, pts.map(p => [p[0] - lx * pw * .33, p[1]]), pw * .26, P.postSh, { seed: seed + px + 2, a: .6, dry: .2 });
      for (let k = 0; k < 4; k++) { const o = (R() - .5) * pw * .6; K.brush(x, [[px + o, g.ground - R() * 80 * s], [px + o + (R() - .5) * 2, g.top + R() * 120 * s]], 1.6 * s + R() * 1.5 * s, R() < .5 ? P.postSh : P.postLit, { seed: seed + px + 10 + k, a: .45, dry: .6 }); }   // grain of the wood
      K.dab(x, px, g.top - 2 * s, pw * 1.3, 4.5 * s, 0, P.postSh, .9);
      x.save(); x.globalCompositeOperation = 'multiply'; K.softBlob(x, px, g.ground, pw * 2.2, P.shadow, .35); x.restore();   // where it stands in the ground
    }
    // crossbar
    const cb = [[g.x0 - 16 * s, g.cross + 2 * s], [(g.x0 + g.x1) / 2, g.cross + (R() - .5) * 2 * s], [g.x1 + 16 * s, g.cross - 1 * s]];
    K.brush(x, cb, 14 * s, P.post, { seed: seed + 3, a: .98 });
    K.brush(x, cb.map(p => [p[0], p[1] - 4.5 * s]), 4 * s, P.postLit, { seed: seed + 4, a: .7, dry: .3 });
    const wt = g.watch, wx = wt.x, wy = wt.y, r = wt.r, cx = (g.x0 + g.x1) / 2;
    // bunting: two sagging strings from the posts to the watch's bow, little flags (no red)
    if (g.bunting) {
      const bow = [wx, wy - r * 1.28], cols = [P.flagA, P.flagB, P.flagC, P.flagD];
      for (const side of [-1, 1]) {
        const a = [side < 0 ? g.x0 + pw * .4 : g.x1 - pw * .4, g.cross + 9 * s], b = [bow[0] + side * r * .2, bow[1] + 4 * s], sag = 34 * s, str = [];
        for (let i = 0; i <= 16; i++) { const u = i / 16; str.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * sag]); }
        K.line(x, str, { w: 1.6 * s, col: P.ink, still: true, seed: seed + 60 + side, wob: .3, a: .8, over: 0 });
        for (let i = 1; i < 16; i += 2) { const p = str[i], q = str[i + 1], fw = Math.hypot(q[0] - p[0], q[1] - p[1]) * .5, fl = 22 * s * (.85 + R() * .3), c = cols[(i + (side > 0 ? 1 : 0)) % 4]; const tri = [[p[0] - fw, p[1]], [p[0] + fw, p[1] + (q[1] - p[1]) * .5], [p[0] + (R() - .5) * 3 * s, p[1] + fl]]; K.wash(x, tri, c, { seed: seed + 70 + i * 3 + side, mottle: 2, vary: .08, pool: .3, poolW: 2 * s }); K.dab(x, p[0] - lx * fw * .3, p[1] + fl * .35, fl * .5, 1.4 * s, Math.PI / 2, tone(c, .25), .5); }
      }
    }
    // the stopwatch: cord, bow, crown, case, pale dial, ticks, numerals. The hand is left to effects.
    K.line(x, [[wx - r * .1, g.cross + 6 * s], [wx - r * .06, wy - r * 1.3]], { w: 2 * s, col: P.ink, still: true, seed: seed + 80, wob: .3, over: 0 });
    K.line(x, [[wx + r * .1, g.cross + 6 * s], [wx + r * .06, wy - r * 1.3]], { w: 2 * s, col: P.ink, still: true, seed: seed + 81, wob: .3, over: 0 });
    K.brush(x, PEL.arc(wx, wy - r * 1.24, r * .17, r * .14, 0, TAU, 20), r * .07, P.case, { seed: seed + 82, a: .95 });
    K.wash(x, [[wx - r * .1, wy - r * 1.12], [wx + r * .1, wy - r * 1.12], [wx + r * .11, wy - r * .98], [wx - r * .11, wy - r * .98]], P.case, { seed: seed + 83, mottle: 2, pool: .4, poolW: 2 * s });
    K.wash(x, ring(wx, wy, r * 1.12, seed + 84), P.case, { seed: seed + 85, mottle: 10, vary: .1, pool: .35, poolW: 4 * s });
    K.brush(x, PEL.arc(wx, wy, r * 1.05, r * 1.05, lx < 0 ? 2.5 : -2.2, lx < 0 ? 4.4 : -.4, 24), r * .07, P.caseLit, { seed: seed + 86, a: .8, dry: .2 });
    K.brush(x, PEL.arc(wx, wy, r * 1.06, r * 1.06, lx < 0 ? -.6 : 2.2, lx < 0 ? 1.4 : 3.6, 20), r * .06, P.postSh, { seed: seed + 87, a: .55, dry: .3 });
    K.wash(x, ring(wx, wy, r * .94, seed + 88), P.dial, { seed: seed + 89, mottle: 12, vary: .04, pool: .16, poolW: 3 * s });
    x.save(); K.trace(x, ring(wx, wy, r * .94, seed + 88)); x.clip(); K.softBlob(x, wx - lx * r * .4, wy - r * .45, r * .9, tone(P.dial, .5), .5); K.softBlob(x, wx + lx * r * .5, wy + r * .6, r * .8, P.dialSh, .35); x.restore();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU - Math.PI / 2, big = i % 5 === 0, r0 = r * (big ? .7 : .8), r1 = r * .87, c = Math.cos(a), sn = Math.sin(a);
      K.line(x, [[wx + c * r0, wy + sn * r0], [wx + c * r1, wy + sn * r1]], { w: (big ? 3.4 : 1.5) * r / 104, col: P.ink, still: true, seed: seed + 100 + i, wob: .15, over: 0, t0: .3, t1: .3, a: big ? .95 : .75 });
    }
    const num = (str, a) => { const sz = r * .2, rr = r * .5; K.text(x, str, wx + Math.cos(a) * rr, wy + Math.sin(a) * rr + sz * .43, sz, { align: 'c', col: P.ink, still: true, seed: seed + 200 + str.length, w: Math.max(1, sz * .12), slant: .04 }); };
    num('60', -Math.PI / 2); num('15', 0); num('30', Math.PI / 2); num('45', Math.PI);
    K.brush(x, PEL.arc(wx, wy, r * .8, r * .8, lx < 0 ? -2.75 : -1.35, lx < 0 ? -1.85 : -.45, 14), r * .06, '#fffaf0', { seed: seed + 90, a: .45, dry: .45 });   // light on the glass
    // banner
    if (g.banner) {
      const [b0, b1] = g.banner, xa = g.x0 + pw * .45, xb = g.x1 - pw * .45, sg = 5 * s, ban = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; ban.push([lerp(xa, xb, u), b0 + Math.sin(Math.PI * u) * sg]); }
      for (let i = 12; i >= 0; i--) { const u = i / 12; ban.push([lerp(xa, xb, u), b1 + Math.sin(Math.PI * u) * sg * 1.6 + n1(u * 9, seed) * 1.5 * s]); }
      K.wash(x, ban, P.banner, { seed: seed + 300, mottle: 14, vary: .08, pool: .3, poolW: 4 * s, edge: 1.2 * s });
      x.save(); K.trace(x, ban); x.clip();
      for (let k = 0; k < 7; k++) { const fx = lerp(xa, xb, (k + .5 + (R() - .5) * .6) / 7); K.brush(x, [[fx, b0], [fx + (R() - .5) * 10 * s, b1 + 8 * s]], (6 + R() * 8) * s, P.bannerSh, { seed: seed + 310 + k, a: .28, dry: .5 }); }
      K.brush(x, [[xa, b1 + sg * 1.6 - 3 * s], [cx, b1 + sg * 1.6 + 2 * s], [xb, b1 + sg * 1.6 - 3 * s]], 7 * s, P.bannerSh, { seed: seed + 320, a: .35, dry: .3 });
      x.restore();
      for (const ex of [xa, xb]) { K.dab(x, ex, b0 + 4 * s, 12 * s, 3 * s, .4, P.ink, .8); K.dab(x, ex, b1 - 4 * s, 12 * s, 3 * s, -.4, P.ink, .8); }   // ties
      const sz = (b1 - b0) * .58; K.text(x, 'finish', cx, (b0 + b1) / 2 + sz * .38 + sg, sz, { align: 'c', col: P.ink, still: true, seed: seed + 330, w: sz * .12, slant: .06 });
    }
    // scoreboard: a chalkboard in a wooden frame, hand-lettered, most rows struck out
    if (g.board) {
      const [bx, by, bw, bh] = g.board, k = bh / 300;
      if (g.boardLegs) for (const lgx of [bx + bw * .18, bx + bw * .82]) K.brush(x, [[lgx, by + bh], [lgx + (R() - .5) * 3, g.ground]], 7 * k, P.post, { seed: seed + 400 + lgx, a: .95 });
      else for (const hx of [bx + bw * .2, bx + bw * .8]) K.line(x, [[hx, g.banner ? g.banner[1] + 4 * s : by - 30 * k], [hx + 1, by + 4 * k]], { w: 2.2 * s, col: P.ink, still: true, seed: seed + 401 + hx, over: 0, wob: .2 });
      K.wash(x, [[bx, by], [bx + bw, by + 2 * k], [bx + bw + 1, by + bh], [bx - 1, by + bh - 2 * k]], P.frame, { seed: seed + 410, mottle: 8, vary: .1, pool: .35, poolW: 4 * k, edge: 1.4 * k });
      const m = 12 * k, inner = [[bx + m, by + m], [bx + bw - m, by + m + 1], [bx + bw - m, by + bh - m], [bx + m, by + bh - m - 1]];
      K.wash(x, inner, P.board, { seed: seed + 411, mottle: 20, vary: .1, pool: .3, poolW: 5 * k, edge: .8 * k });
      x.save(); K.trace(x, inner); x.clip();
      for (let j = 0; j < 9; j++) { const yy = by + m + R() * (bh - m * 2); K.brush(x, [[bx, yy], [bx + bw, yy + (R() - .5) * 20 * k]], (10 + R() * 30) * k, P.chalk, { seed: seed + 420 + j, a: .07, dry: .6 }); }   // old chalk wiped
      x.restore();
      K.brush(x, [[bx + 3 * k, by + 4 * k], [bx + bw * .5, by + 3 * k], [bx + bw - 3 * k, by + 5 * k]], 4 * k, P.postLit, { seed: seed + 412, a: .6, dry: .4 });
      // only the numbers: 47 to 51 struck through by hand with a cross beside each, 52 with a tick (the clearest
      // marks on the board), 53 with nothing after it yet
      const rows = [['47', 1], ['48', 1], ['49', 1], ['50', 1], ['51', 1], ['52', 2], ['53', 0]];
      const lh = (bh - m * 2 - 40 * k) / rows.length, sz = lh * .58, tx = bx + m + 22 * k, ch = { col: P.chalk, still: true, w: Math.max(.9, sz * .1), slant: .08, a: .72 };
      K.text(x, 'test', bx + bw / 2, by + m + 28 * k, 24 * k, Object.assign({}, ch, { align: 'c', seed: seed + 430, w: Math.max(1, 2.4 * k), a: .8 }));
      K.line(x, [[bx + bw * .32, by + m + 34 * k], [bx + bw * .68, by + m + 35 * k]], { w: 1.6 * k, col: P.chalk, still: true, seed: seed + 431, wob: .6, a: .6 });
      rows.forEach((row, i) => {
        const yb = by + m + 40 * k + lh * (i + .8), his = row[1] === 2, tsz = his ? sz * 1.22 : sz;
        K.text(x, row[0], tx, yb, tsz, Object.assign({}, ch, { seed: seed + 440 + i * 7 }, his ? { w: Math.max(1.4, tsz * .15), a: 1, col: P.chalkHi || P.chalk } : {}));
        const ex = tx + K.textWidth(row[0], tsz);
        if (row[1] === 1) {   // struck through by hand, and a cross beside it
          K.line(x, [[tx - 8 * k, yb - sz * .38 + (R() - .5) * 4 * k], [ex + 10 * k, yb - sz * .5 + (R() - .5) * 5 * k]], { w: 1.7 * k, col: P.chalk, still: true, seed: seed + 450 + i, wob: .8, a: .7 });
          const cx0 = tx + bw * .48, cy0 = yb - sz * .45, cr = sz * .38;
          K.line(x, [[cx0 - cr, cy0 - cr], [cx0 + cr, cy0 + cr * 1.05]], { w: 1.6 * k, col: P.chalk, still: true, seed: seed + 460 + i, wob: .5, a: .7 });
          K.line(x, [[cx0 + cr * 1.05, cy0 - cr], [cx0 - cr, cy0 + cr]], { w: 1.6 * k, col: P.chalk, still: true, seed: seed + 465 + i, wob: .5, a: .7 });
        } else if (his) {   // his row: a big, firm tick
          const t0 = tx + bw * .42, ty = yb - tsz * .2;
          K.line(x, [[t0, ty - tsz * .35], [t0 + tsz * .35, ty + tsz * .12], [t0 + tsz * 1.15, ty - tsz * 1.0]], { w: 3.4 * k, col: P.chalkHi || P.chalk, still: true, seed: seed + 470, wob: .4, a: 1, over: 1.5 });
          K.line(x, [[t0 - 2 * k, ty - tsz * .33], [t0 + tsz * .33, ty + tsz * .1], [t0 + tsz * 1.12, ty - tsz * .97]], { w: 1.8 * k, col: P.chalkHi || P.chalk, still: true, seed: seed + 471, wob: .6, a: .7 });
        }
      });
      for (const hx of [bx + bw * .2, bx + bw * .8]) K.dab(x, hx, by + 6 * k, 6 * k, 3 * k, 0, P.ink, .9);
    }
  }

  /* ================= SET: final (s18) : the last image. Rose and violet evening, the long slope to the sea,
     the empty road, the gate in the right foreground ================= */
  BG.painters.final = function () {
    const st = PEL.STAGE.s18, HZ = st.horizon, G = st.gate, R = rng(1818), layers = [], light = st.light;
    // --- sky: deep violet down to dusty rose and a peach glow on the horizon
    const sky = band('sky', .02, 'back', -VP, HZ + 40);
    paintSky(sky, [[0, '#3f3b69'], [.22, '#5b5084'], [.45, '#8a6c97'], [.66, '#b88aa3'], [.84, '#d7a5a4'], [1, '#e9bfa7']], 181, HZ + 30);
    for (let i = 0; i < 7; i++) K.softBlob(sky.x, 260 + (R() - .5) * 700, HZ - 20 - R() * 80, 260 + R() * 220, '#f0caa8', .14);   // where the sun went, low and left
    streaks(sky.x, 10, HZ - 150, HZ - 30, -PAD, W + PAD, ['#e7b8a6', '#c99aa8', '#f1cdb3'], 1820);
    layers.push(sky);
    // --- clouds: great lit cumulus, lit from upper left; clear sky kept round the title
    const cl = band('clouds', .04, 'back', -VP, HZ + 20, { drift: 2.4 }), cx = cl.x;
    const cp = { lit: '#f6dcc8', mid: '#dfb9b6', sh: '#8f7598', deep: '#5f5283' }, cpf = { lit: '#e9c3b4', mid: '#c49cac', sh: '#7d6891', deep: '#5a4f7e' };
    cumulus(cx, 1350, 420, 860, 300, 1831, cp, light);
    cumulus(cx, 1820, 330, 560, 200, 1832, cp, light);
    cumulus(cx, 260, 120, 640, 120, 1833, cpf, light);
    cloudWork(cl, [[1350, 420, 860, 300], [1820, 330, 560, 200], [260, 120, 640, 120]], cp, 1837, -.3);
    stratus(cx, 880, 566, 760, 34, cpf, 1834, -1);
    stratus(cx, 150, 574, 560, 24, cpf, 1835, -1);
    stratus(cx, 1500, 548, 420, 20, cpf, 1838, -1);
    streaks(cx, 12, 40, 200, 700, 1900, ['#e8c0b2', '#a88aa6', '#f4d6c2'], 1836);
    layers.push(cl);
    // --- sea: plum, catching the sky; a violet cape far off on the right
    const sea = band('sea', .08, 'back', HZ - 30, 760), sx = sea.x;
    const cape = ridge([[1380, HZ + 2], [1520, HZ - 16], [1700, HZ - 24], [1900, HZ - 20], [W + PAD, HZ - 22]], 1841, 3);
    paintSea(sx, HZ, 760, [[0, '#d8aaa6'], [.15, '#b0899f'], [.5, '#86708f'], [1, '#5f5079']], 1840, { refl: [{ x: 1240, w: 900, col: '#f1cdb9', a: .6, n: 260 }, { x: 300, w: 700, col: '#e7bba7', a: .5, n: 160 }, { x: 900, w: 1400, col: '#5a4a78', a: .4, n: 120, pow: 1 }] });
    K.wash(sx, cape.concat([[W + PAD, HZ + 3], [1380, HZ + 3]]), '#77688f', { seed: 1842, mottle: 14, vary: .06, pool: .15, edge: 1 });
    sx.save(); K.trace(sx, cape.concat([[W + PAD, HZ + 3], [1380, HZ + 3]])); sx.clip(); for (let i = 0; i < 40; i++) { const px = 1400 + R() * 700, py = yAt(cape, px) + R() * 20; K.brush(sx, [[px, py], [px + 40 + R() * 70, py + 4 + R() * 6]], 4 + R() * 6, R() < .5 ? '#a0859f' : '#665b85', { seed: 1843 + i, a: .5, dry: .4 }); } sx.restore();
    layers.push(sea);
    // --- the land: a long slope of grass falling away left toward the sea, with the road along the bottom
    const land1 = layer(1, 'back', { name: 'land', oy: HZ - 40, h: H + VP - HZ + 40 }), lx = land1.x;
    const rg = ridge([[-PAD, 602], [60, 604], [180, 612], [330, 632], [520, 662], [760, 690], [1000, 702], [1250, 694], [1500, 684], [1750, 676], [W + PAD, 668]], 1850, 4);
    const gp = { lit: '#a5957a', mid: '#787060', sh: '#544e5c', straw: '#c0a48c' };
    // the road: from the far left, coming down and nearer to the gate in the right foreground. They leave it.
    const rc = crom([[-PAD - 40, 786], [200, 818], [600, 856], [1000, 902], [1300, 938], [1605, 960], [W + PAD + 40, 966]], 12), rh = x => lerp(16, 50, clamp((x + PAD) / 1800, 0, 1));
    const up = rc.map(p => [p[0], p[1] - rh(p[0]) * .9]), dn = rc.map(p => [p[0], p[1] + rh(p[0]) * 1.1]);
    // the slope between the shore and the road, laid in big masses that follow the fall of the land:
    // a rose-lit rim, warm light, a long fold of shadow, then the lower slope; strokes run with the contours
    const slope = rg.concat(up.slice().reverse());
    K.wash(lx, slope, '#7a6f66', { seed: 1851, mottle: 30, vary: .06, pool: 0 });
    const massCol = (v, x) => { const vv = v + .12 * n1(x * .0028, 1853) + .03 * n1(x * .02, 1854); return vv < .17 ? (R() < .5 ? '#c4a393' : '#b89886') : vv < .42 ? (R() < .5 ? '#a08d78' : '#ab9780') : vv < .72 ? (R() < .55 ? '#524b5d' : '#5c5365') : (R() < .5 ? '#786d64' : '#82755f'); };
    lx.save(); K.trace(lx, slope); lx.clip();
    for (let pass = 0; pass < 1; pass++) for (let i = 0; i < 1500; i++) {
      const px = -PAD + R() * LW, t0 = yAt(rg, px), t1 = yAt(up, px); if (t1 <= t0 + 4) continue;
      const v = Math.pow(R(), .8), py = lerp(t0, t1, v), sc = lerp(.35, 1.15, v), a = lerp(slopeAt(rg, px), slopeAt(up, px), v) + (R() - .5) * .08, len = (50 + R() * 110) * sc, w = (5 + R() * 9) * sc;
      K.brush(lx, [[px - Math.cos(a) * len * .5, py - Math.sin(a) * len * .5], [px, py + (R() - .5) * 2 * sc], [px + Math.cos(a) * len * .5, py + Math.sin(a) * len * .5]], w, tone(massCol(v, px), (R() - .5) * .05), { seed: 1855 + i, a: .85, dry: .08 + R() * .2, vary: .05 });
    }
    lx.restore();
    // crisp tufts: small and pale on the far rim, fuller lower down
    const tuft = (px, py, sz, c, lean) => { for (let b = 0; b < 4; b++) K.dab(lx, px + (R() - .5) * 8 * sz, py - 4 * sz, (8 + R() * 13) * sz, 1.6 * sz, -Math.PI / 2 + (R() - .5) * .7 + (lean || .2), c, .9); };
    for (let px = -PAD; px < W + PAD; px += 6 + R() * 10) tuft(px, yAt(rg, px) + 2, .5 + R() * .4, R() < .5 ? '#c4a594' : '#9c8b77');
    for (let i = 0; i < 520; i++) { const px = -PAD + R() * LW, t0 = yAt(rg, px), t1 = yAt(up, px), v = R(); if (t1 <= t0) continue; const py = lerp(t0, t1, v); tuft(px, py, lerp(.4, 1.2, v) * (.7 + R() * .5), v < .4 ? (R() < .5 ? '#c0a191' : '#a8957f') : (R() < .5 ? '#4f4858' : '#8c7d68')); }
    // the rim of rose light along the far edge of the slope
    for (let i = 0; i < 70; i++) { const px = -PAD + R() * LW, py = yAt(rg, px) + 4 + R() * 22; K.brush(lx, [[px, py], [px + 30 + R() * 70, py + (R() - .5) * 4]], 3 + R() * 4, R() < .6 ? '#d6aa9e' : '#e6c0a8', { seed: 1852 + i, a: .5, dry: .45 }); }
    // the shore: where the slope meets the water, a pale broken line of surf and wet sand
    { const sh = rg.filter((p, i) => i % 4 === 0 && p[0] < 1500).map(p => [p[0], p[1] - 1]); K.brush(lx, sh, 5, '#e8c6b4', { seed: 1858, a: .7, dry: .55 }); K.brush(lx, sh.map(p => [p[0] + 30, p[1] + 3]), 3, '#f3dcc8', { seed: 1859, a: .6, dry: .7 }); }
    // the near verge between the road and the lens: dark grass, the ground the riders start on
    const verge = dn.concat([[W + PAD + 40, H + VP], [-PAD - 40, H + VP]]);
    K.wash(lx, verge, '#4f4857', { seed: 1870, mottle: 24, vary: .06, pool: 0 });
    lx.save(); K.trace(lx, verge); lx.clip();
    for (let i = 0; i < 900; i++) { const px = -PAD + R() * LW, t0 = yAt(dn, px), v = R(), py = lerp(t0, H + VP, v), sc = lerp(1, 1.6, v), a = slopeAt(dn, px) * (1 - v) + (R() - .5) * .1, len = (60 + R() * 120) * sc; K.brush(lx, [[px - Math.cos(a) * len * .5, py - Math.sin(a) * len * .5], [px + Math.cos(a) * len * .5, py + Math.sin(a) * len * .5]], (6 + R() * 9) * sc, R() < .35 ? '#665c66' : R() < .7 ? '#564e5c' : '#7a6c62', { seed: 1871 + i, a: .75, dry: .15 + R() * .2 }); }
    lx.restore();
    for (let i = 0; i < 700; i++) { const px = -PAD + R() * LW, t0 = yAt(dn, px), v = Math.pow(R(), .8), py = lerp(t0 + 8, H + VP, v); tuft(px, py, lerp(.9, 2.1, v) * (.7 + R() * .5), R() < .15 ? '#c2a58e' : R() < .5 ? '#3f3a4a' : R() < .8 ? '#6a6064' : '#8c7d68', .1); }
    // the road
    paintRoad(lx, up, dn, { base: '#c9b2a4', light: '#dcc8b7', dark: '#9e8a8c', rut: '#ac9792', crown: '#7c7462' }, 1890, { s: 1, peb: 800 });
    edgeGrass(lx, up, 240, 1, ['#a8957f', '#80745f', '#c0a48c'], 1891, 1);
    edgeGrass(lx, dn, 280, 1.4, ['#564e5c', '#7a6c62', '#c0a48c'], 1892, -1);
    // the faintest track of bent grass along the way they will go (not on the road itself)
    for (const off of [-1, 1]) for (let k = 0; k < 2; k++) {
      let seg = [];
      const flush = () => { if (seg.length > 2) K.brush(lx, seg, 4 * seg[Math.floor(seg.length / 2)][2], k ? '#b29a86' : '#3f3949', { seed: 1880 + k + (off > 0 ? 9 : 0) + seg.length, a: k ? .3 : .22, dry: .55 }); seg = []; };
      for (let u = 0; u <= 1.0001; u += .015) { const p = st.path(u), x = p[0] + off * 9 * p[2], y = p[1] + 2 * p[2] + (k ? -2 : 1) * p[2]; if (y > yAt(up, x) - 4 && y < yAt(dn, x) + 6) { flush(); continue; } seg.push([x, y, p[2]]); }
      flush();
    }
    // shadows of the gate posts laid across the road toward lower right (the light is behind and left)
    lx.save(); lx.globalCompositeOperation = 'multiply'; for (const px of [G.x0, G.x1]) K.brush(lx, [[px, G.ground], [px + 120, G.ground + 40]], 18, '#a493a8', { seed: 1893 + px, a: .5, dry: .3 }); lx.restore();
    layers.push(land1);
    // --- the gate: posts, crossbar, bunting, the stopwatch, the banner, the scoreboard (front pass)
    const gate = layer(1.02, 'front', { name: 'gate', ox: 1240, w: W + PAD - 1240, oy: 100, h: 900 });
    paintGate(gate.x, { x0: G.x0, x1: G.x1, top: G.top, ground: G.ground, cross: G.top + 14, watch: st.watch, banner: [404, 458], board: st.board, s: 1, lx: -1, bunting: true },
      { post: '#5a4858', postLit: '#a88c93', postSh: '#382f45', shadow: '#8e7c98', banner: '#e4cfbb', bannerSh: '#b8999b', ink: '#43343f', case: '#7c6f88', caseLit: '#d2c0c6', dial: '#f2e7d6', dialSh: '#c7b4b6', board: '#3e4850', chalk: '#d9d2c8', chalkHi: '#fbf6ec', frame: '#6c5649', flagA: '#c9a25e', flagB: '#7e8aa6', flagC: '#e9dcc0', flagD: '#8fa080' }, 1900);
    edgeGrass(gate.x, [[G.x0 - 30, G.ground], [G.x0 + 30, G.ground]], 26, 1.2, [gp.mid, gp.sh, gp.straw], 1901, 1);
    edgeGrass(gate.x, [[G.x1 - 30, G.ground], [G.x1 + 30, G.ground]], 26, 1.2, [gp.mid, gp.sh, gp.straw], 1902, 1);
    layers.push(gate);
    // --- the near verge, close to the lens
    const fg = layer(1.2, 'front', { name: 'fg', ox: 1380, w: W + PAD - 1380, oy: 990, h: H + VP - 990 }), fx = fg.x;   // only right of where the riders start
    const fr = ridge([[1380, 1150], [1460, 1070], [1600, 1040], [1750, 1030], [W + PAD, 1026]], 1910, 7);
    K.wash(fx, fr.concat([[W + PAD, H + VP], [1380, H + VP]]), '#4a4352', { seed: 1911, mottle: 20, vary: .1, pool: 0, edge: 6 });
    for (let i = 0; i < 500; i++) { const px = lerp(1380, W + PAD, Math.sqrt(R())), py = yAt(fr, px) + 6 + R() * 70, len = 24 + R() * 70, lean = .1 + (R() - .5) * .6, c = R() < .14 ? '#c2a58e' : R() < .45 ? '#6e6462' : R() < .75 ? '#55505c' : '#3d3849'; K.dab(fx, px + Math.sin(lean) * len * .5, py - len * .5, len, 2.2 + R() * 2, -Math.PI / 2 + lean, c, .92); }
    layers.push(fg);
    grainFlat(sky, .5); for (const L of layers) if (L !== sky) grainAtop(L, .45);
    return { layers, marks: {
      watch: { x: st.watch.x, y: st.watch.y, r: st.watch.r },        // stopwatch dial (layer 'gate'): the hand and hub are effects'
      title: st.title,                                               // clear sky kept here for the end title
      glint: { x0: 700, x1: 1800, y0: HZ + 2, y1: 690, cx: 1240 },   // water under the big lit cloud
      sea: [700, HZ + 2, 1100, 80],                                  // the same, as [x, y, w, h] (layer 'sea')
      ridge: rg.filter((p, i) => i % 6 === 0).map(p => [Math.round(p[0]), Math.round(p[1])]),   // where the grass ends and the sea begins: no blades above this line
      grassTop: 602,                                                 // highest point of that line (far left)
      grassLayer: 'fg', grass: grassMarks(fr.filter(p => p[0] > 1460), 70, 1.3, 1920),   // near verge right of the riders (layer 'fg')
      grassFar: grassMarks(up.filter(p => p[0] > 0 && p[0] < 1400), 90, .9, 1921),        // far edge of the road (layer 'land')
      road: [up.filter((p, i) => i % 8 === 0).map(p => [Math.round(p[0]), Math.round(p[1])]), dn.filter((p, i) => i % 8 === 0).map(p => [Math.round(p[0]), Math.round(p[1])])],   // far and near edge of the road: no blades between them
      start: st.path(0),                                             // the riders start on the near verge grass, below the road
      ground: 960
    } };
  };

  /* ================= SET: gate (s17) : over his shoulder, the road to the gate ================= */
  BG.painters.gate = function () {
    const st = PEL.STAGE.s17, V = st.vanish, HZ = V[1], g = st.gate, R = rng(1717), layers = [], light = st.light;
    const sky = band('sky', .03, 'back', -VP, HZ + 30), kx = sky.x;
    paintSky(sky, [[0, '#4a4374'], [.3, '#6f5d8e'], [.55, '#a17f9f'], [.8, '#cf9ea2'], [1, '#e6bba6']], 171, HZ + 20);
    const cp = { lit: '#f3d6c4', mid: '#d9b3b2', sh: '#8c7398', deep: '#5e5183' };
    cloudsOnto(sky, T => {
      cumulus(T.x, 600, 360, 760, 210, 1731, cp, light);
      cumulus(T.x, 1720, 300, 640, 190, 1741, cp, light);
      cloudWork(T, [[600, 360, 760, 210], [1720, 300, 640, 190]], cp, 1735, .3);
      stratus(T.x, 1100, 536, 820, 30, { lit: '#ebc6b4', mid: '#c89fac', sh: '#7e6992' }, 1733, 1);
      stratus(T.x, 200, 546, 500, 22, { lit: '#ebc6b4', mid: '#c89fac', sh: '#7e6992' }, 1736, 1);
    });
    streaks(kx, 12, 60, 220, -PAD, W + PAD, ['#e5bfb2', '#a58aa8', '#f2d3c0'], 1734);
    layers.push(sky);
    const sea = band('sea', .08, 'back', HZ - 20, HZ + 80), sx = sea.x;
    paintSea(sx, HZ, HZ + 80, [[0, '#d5a8a4'], [.4, '#a8869e'], [1, '#7d6b90']], 1740, { s: .7, refl: [{ x: 1700, w: 700, col: '#f0cdb9', a: .55, n: 120 }, { x: 600, w: 800, col: '#e4b9a8', a: .45, n: 100 }] });
    K.brush(sx, [[-PAD, HZ + 1], [V[0], HZ + .5], [W + PAD, HZ + 1.2]], 3.2, '#f6dcc8', { seed: 1742, a: .9, dry: .1 });   // the far sea line, clear
    for (let i = 0; i < 70; i++) { const px = V[0] + (R() - .5) * 700 * Math.pow(R(), .6); K.dab(sx, px, HZ + 4 + R() * 14, 10 + R() * 30, 1.4, 0, '#f8e2cf', .55 + R() * .4); }   // last light on the water right behind the gate
    layers.push(sea);
    // the land and the road converging on the vanishing point
    const rd = layer(.35, 'back', { name: 'road', oy: HZ, h: H + VP - HZ }), rx = rd.x;
    const rg = ridge([[-PAD, HZ + 34], [400, HZ + 30], [900, HZ + 24], [1290, HZ + 22], [1700, HZ + 26], [W + PAD, HZ + 32]], 1750, 2.5);
    land(rx, rg, H + VP, { lit: '#9b8c76', mid: '#736b5e', sh: '#4f4a5a', straw: '#bba08a' }, 1751, { dens: 1.1, len: .9, tuft: .8, sun: .3 });
    for (let i = 0; i < 50; i++) { const px = -PAD + R() * LW, py = yAt(rg, px) + 3 + R() * 14; K.brush(rx, [[px, py], [px + 30 + R() * 60, py + (R() - .5) * 3]], 2 + R() * 4, '#dcb0a0', { seed: 1752 + i, a: .45, dry: .5 }); }
    const gb = g.y + g.h / 2, edge = (xb, y) => V[0] + (xb - V[0]) * (y - V[1]) / (H + VP - V[1]);
    const ys = []; for (let y = gb; y <= H + VP + .1; y += (H + VP - gb) / 40) ys.push(y);
    const up = ys.map(y => [edge(380, y), y]), dn = ys.map(y => [edge(2260, y), y]);
    // road as a quad: paint with a wash then streaks running toward the vanishing point
    const rpoly = up.concat(dn.slice().reverse());
    K.wash(rx, rpoly, '#c8b0a4', { seed: 1760, mottle: 50, vary: .08, pool: .2, poolW: 6, edge: 2, efreq: .04 });
    rx.save(); K.trace(rx, rpoly); rx.clip();
    for (let k = 0; k < 60; k++) { const xb = lerp(380, 2260, R()), c = R() < .5 ? '#a08b8c' : '#dbc6b6'; K.brush(rx, ys.filter((y, i) => i % 4 === 0).map(y => [edge(xb, y) + n1(y * .02, 1761 + k) * 3 * (y - gb) / 500, y]), 4 + R() * 22 * (.4 + R()), c, { seed: 1762 + k, a: .28, dry: .5 }); }
    // a stroke laid along a line to the vanishing point, thin far away and fat near the lens
    const taper = (xb, w0, w1, col, a, seed, dry, y0) => { const n = 14; for (let i = 0; i < n; i++) { const ya = lerp(y0 || gb, H + VP, Math.pow(i / n, 1.6)), yb = lerp(y0 || gb, H + VP, Math.pow((i + 1.15) / n, 1.6)), kk = ((ya + yb) / 2 - V[1]) / (H + VP - V[1]); K.brush(rx, [[edge(xb, ya), ya], [edge(xb, yb), yb]], lerp(w0, w1, kk), col, { seed: seed + i, a, dry: dry == null ? .3 : dry }); } };
    for (const xb of [880, 1720]) { taper(xb, 1.5, 120, '#a8918f', .5, 1763 + xb, .3); taper(xb + (xb < 1290 ? 30 : -30), 1, 40, '#8f7b80', .45, 1790 + xb, .5); }   // the two wheel ruts
    taper(1290, 1, 50, '#8c8670', .35, 1795, .65);   // grass down the crown
    for (let i = 0; i < 900; i++) { const y = lerp(gb, H + VP, Math.pow(R(), .7)), k = (y - gb) / (H + VP - gb), xx = lerp(edge(380, y), edge(2260, y), R()); K.dab(rx, xx, y, (1.5 + R() * 6) * (.3 + k), (.8 + R() * 1.6) * (.3 + k), R() * 3, R() < .5 ? '#9b8788' : '#e6d4c2', .5); }
    rx.restore();
    // the road darkens toward us, out of the last light
    for (let i = 0; i < 4; i++) { const y = 860 + i * 90; glaze(rx, [[-PAD - 300, y], [W / 2, y + 6], [W + PAD + 300, y]], 120, '#c2afbf', .25 + i * .08, 1764 + i * 5); }
    // the verges: a dark edge line each side converging on the gate, and tufts that shrink with distance
    for (const xb of [380, 2260]) { taper(xb, 1.2, 46, '#4f4757', .7, 1796 + xb, .25); taper(xb + (xb < 1290 ? -60 : 60), 1, 30, '#bfa58e', .45, 1797 + xb, .55); }
    for (let i = 0; i < 520; i++) { const y = lerp(gb + 1, H + VP, Math.pow(R(), 1.5)), kk = (y - V[1]) / (H + VP - V[1]), side = R() < .5 ? 380 : 2260, xx = edge(side, y) + (R() - .3) * 70 * kk * (side < 1290 ? -1 : 1), sz = .12 + kk * 2.6, c = R() < .3 ? '#bba08a' : R() < .65 ? '#736b5e' : '#4f4a5a'; for (let b = 0; b < 4; b++) K.dab(rx, xx + (R() - .5) * 10 * sz, y - 4 * sz, (9 + R() * 14) * sz, 1.7 * sz, -Math.PI / 2 + (R() - .5) * .8, c, .9); }
    // stones on the road, shrinking toward the gate: each with its own small shadow toward us
    rx.save(); K.trace(rx, rpoly); rx.clip();
    for (let i = 0; i < 160; i++) { const y = lerp(gb + 2, H + VP, Math.pow(R(), 1.3)), kk = (y - V[1]) / (H + VP - V[1]), xx = lerp(edge(380, y), edge(2260, y), .05 + R() * .9), r = (2 + R() * 6) * kk * 2.2 + .6; K.dab(rx, xx, y + r * .6, r * 2.4, r * .5, 0, '#8e7a84', .55); K.dab(rx, xx, y, r * 2, r * .9, (R() - .5) * .4, R() < .5 ? '#e9d8c6' : '#cdb8a8', .9); }
    rx.restore();
    // the gate's shadow lies down the road toward us: two post shadows on the lines to the vanishing point, the crossbar's across them
    { const gx0 = g.x - g.w / 2, gx1 = g.x + g.w / 2, ye = gb + 62, pe = xb => V[0] + (xb - V[0]) * (ye - V[1]) / (gb - V[1]);
      rx.save(); K.trace(rx, rpoly); rx.clip(); rx.globalCompositeOperation = 'multiply';   // only where it falls on the pale road
      for (const xb of [gx0, gx1]) K.brush(rx, [[xb, gb], [lerp(xb, pe(xb), .5), (gb + ye) / 2], [pe(xb), ye]], 16, '#a28fa8', { seed: 1798 + xb, a: .42, dry: .35 });
      K.brush(rx, [[pe(gx0), ye], [lerp(pe(gx0), pe(gx1), .5), ye + 3], [pe(gx1), ye]], 18, '#a28fa8', { seed: 1799, a: .38, dry: .4 });
      K.dab(rx, V[0], ye - 18, 46, 9, 0, '#a28fa8', .55);   // the stopwatch's round shadow
      rx.restore(); }
    layers.push(rd);
    // the gate down the road
    const gate = layer(.3, 'back', { name: 'gate', ox: g.x - g.w, w: g.w * 2.4, oy: 180, h: gb - 180 + 40 });
    const s = g.w / 370;
    paintGate(gate.x, { x0: g.x - g.w / 2, x1: g.x + g.w / 2, top: st.watch.y - st.watch.r * 1.7, ground: gb, cross: st.watch.y - st.watch.r * 1.7 + 8 * s, watch: st.watch, banner: [st.watch.y + st.watch.r * 1.25, st.watch.y + st.watch.r * 1.25 + 34 * s], board: [g.x + g.w / 2 + 22, gb - 132, 82, 100], boardLegs: true, s, lx: 1, bunting: true },
      { post: '#584758', postLit: '#b0939a', postSh: '#3a3147', shadow: '#8e7c98', banner: '#e3cdb9', bannerSh: '#b6979a', ink: '#45363f', case: '#7c6f88', caseLit: '#d6c4c8', dial: '#f1e6d4', dialSh: '#c5b2b4', board: '#3f4950', chalk: '#d9d2c8', chalkHi: '#fbf6ec', frame: '#6c5649', flagA: '#c9a25e', flagB: '#7e8aa6', flagC: '#e9dcc0', flagD: '#8fa080' }, 1770);
    edgeGrass(gate.x, [[g.x - g.w / 2 - 14, gb], [g.x + g.w / 2 + 14, gb]], 30, .6, ['#736b5e', '#bba08a', '#4f4a5a'], 1771, 1);
    layers.push(gate);
    // near verge on the right: tall dark grass close to the lens (the left third belongs to him)
    const nr = layer(1.1, 'back', { name: 'near', ox: 1300, w: W + PAD - 1300, oy: 760, h: H + VP - 760 }), nx = nr.x;
    const nrg = ridge([[1300, 1150], [1560, 1030], [1760, 960], [W + PAD, 930]], 1780, 10);
    K.wash(nx, nrg.concat([[W + PAD, H + VP], [1300, H + VP]]), '#463f4f', { seed: 1781, mottle: 20, vary: .1, pool: 0, edge: 6 });
    for (let i = 0; i < 700; i++) { const px = lerp(1300, W + PAD, Math.sqrt(R())), py = yAt(nrg, px) + 8 + R() * 90, len = 40 + R() * 110, lean = -.1 + (R() - .5) * .6, c = R() < .15 ? '#c4a690' : R() < .5 ? '#6a6064' : R() < .8 ? '#524c5c' : '#3a3546'; K.dab(nx, px + Math.sin(lean) * len * .5, py - len * .5, len, 2.4 + R() * 2.5, -Math.PI / 2 + lean, c, .92); }
    layers.push(nr);
    grainFlat(sky, .5); for (const L of layers) if (L !== sky) grainAtop(L, .45);
    return { layers, marks: {
      watch: { x: st.watch.x, y: st.watch.y, r: st.watch.r },   // stopwatch dial (layer 'gate'): the hand is effects'
      glint: { x0: 0, x1: 1920, y0: HZ + 2, y1: HZ + 26, cx: 1700 },
      grassLayer: 'near', grass: grassMarks(nrg.filter(p => p[0] > 1500), 60, 1.6, 1790),
      ground: gb
    } };
  };

  /* ================= the fall: one stretch of road, three lights ================= */
  const FALL = {
    bleach: {   // s10: the bleached moment, painted overexposed: bone, straw, pale warm grey
      sky: [[0, '#e3ddd0'], [.45, '#ece6d9'], [.85, '#f4efe3'], [1, '#f7f2e6']], cloud: { lit: '#fbf8f0', mid: '#f0ebdf', sh: '#dbd5c9', deep: '#cfcabf' }, streak: ['#f8f4ea', '#dcd6cb'],
      sea: [[0, '#eeebe0'], [.5, '#dedcd2'], [1, '#d3d3ca']], refl: '#fbf8ef', far: '#d7d4cb',
      bank: { lit: '#ece2c2', mid: '#dcd4b4', sh: '#c4c0aa', straw: '#f2e9cc' },
      road: { base: '#f1e9d8', light: '#fbf6eb', dark: '#d8cfba', rut: '#e0d6c0', crown: '#ddd7ba' },
      near: { lit: '#e2d9b9', mid: '#cfc8a8', sh: '#b5b19c', straw: '#efe5c6' }, nearDk: '#a9a593',
      post: { post: '#b9b1a5', postLit: '#ece5d8' }, shade: '#d8d2cc', calm: '#c9bfab'
    },
    returns: {   // s13: colour coming back: peach and dusty pink in the sky, soft green in the grass
      sky: [[0, '#c3b9cc'], [.4, '#e1cbc3'], [.78, '#f0d4bf'], [1, '#f5dfc8']], cloud: { lit: '#fbe8d6', mid: '#efd0c3', sh: '#c6b3bf', deep: '#a99db5' }, streak: ['#f7e0cc', '#cdb5bf'],
      sea: [[0, '#ead2c6'], [.4, '#c4b8bc'], [1, '#a2a2b2']], refl: '#f6dccb', far: '#b3a9b9',
      bank: { lit: '#c8c79c', mid: '#a7af8a', sh: '#899679', straw: '#ded0a6' },
      road: { base: '#ebdbc5', light: '#f6ecda', dark: '#ccb8a3', rut: '#d5c2ad', crown: '#b8b48f' },
      near: { lit: '#b6ba8d', mid: '#969f7c', sh: '#788570', straw: '#d6c69d' }, nearDk: '#606c5c',
      post: { post: '#8e8079', postLit: '#e2cbbb' }, shade: '#c4b4c0'
    },
    warm: {   // s15: dusk warming toward rose
      sky: [[0, '#897aa4'], [.38, '#b896ae'], [.72, '#dcaea8'], [1, '#eec5ad']], cloud: { lit: '#f7dbc8', mid: '#ddbab6', sh: '#a68ea7', deep: '#83749b' }, streak: ['#f1cdb9', '#a98fa9'],
      sea: [[0, '#dcb8ae'], [.35, '#a88ea4'], [1, '#7c6d90']], refl: '#f2cfbb', far: '#8e7f9f',
      bank: { lit: '#a9a17f', mid: '#868567', sh: '#65675b', straw: '#c5ae8d' },
      road: { base: '#dcc7b6', light: '#ecdccc', dark: '#b39f96', rut: '#c3ad9f', crown: '#8f8b70' },
      near: { lit: '#959171', mid: '#77775f', sh: '#595b53', straw: '#bba587' }, nearDk: '#45444a',
      post: { post: '#6f5f68', postLit: '#cfb0a8' }, shade: '#a796ac'
    }
  };
  /* v: { hz, ground, half, seed, pal, k (size of things: 1 = s10), near (paint near corner grass), sunX } */
  function paintFall(v) {
    // v.extL: extra room on the left (px at depth 1) for a camera that sits further left than rest
    const XL = -PAD - (v.extL || 0), XW = LW + (v.extL || 0);
    const bandF = (name, d, pass, y0, y1, o) => layer(d, pass, Object.assign({ name, ox: XL, w: XW, oy: y0, h: Math.round(y1 - y0) }, o || {}));
    const P = v.pal, R = rng(v.seed), layers = [], k = v.k, HZ = v.hz, gy = v.ground;
    const roadUp = gy - v.half * .85, roadDn = gy + v.half * 1.15;
    // sky and its clouds
    const sky = bandF('sky', .05, 'back', -VP, HZ + 40);
    paintSky(sky, P.sky, v.seed + 1, HZ + 30);
    K.softBlob(sky.x, v.sunX, HZ - 60, 420, tone(P.sky[3][1], .4), .3);
    layers.push(sky);
    const cl = bandF('clouds', .08, 'back', -VP, HZ + 10, { drift: 3 }), cx = cl.x, light = [.5, -.86];
    cumulus(cx, 380, HZ - 200 * k, 640 * k, 170 * k, v.seed + 2, P.cloud, light);
    cumulus(cx, 1500, HZ - 290 * k, 820 * k, 220 * k, v.seed + 3, P.cloud, light);
    cloudWork(cl, [[380, HZ - 200 * k, 640 * k, 170 * k], [1500, HZ - 290 * k, 820 * k, 220 * k]], P.cloud, v.seed + 6, .5);
    stratus(cx, 1000, HZ - 8, 900, 30 * k, P.cloud, v.seed + 4, .5);
    streaks(cx, 9, 40, HZ - 320 * k, XL, W + PAD, P.streak, v.seed + 5);
    layers.push(cl);
    // the sliver of sea, and a far headland at left
    const bankTop = HZ + 46 * k;
    const sea = bandF('sea', .15, 'back', HZ - 30, bankTop + 60), sx = sea.x;
    paintSea(sx, HZ, bankTop + 60, P.sea, v.seed + 10, { x0: XL, s: k, refl: [{ x: v.sunX, w: 700, col: P.refl, a: .55, n: 140 }] });
    const hd = ridge([[XL, HZ - 30 * k], [140, HZ - 38 * k], [330, HZ - 22 * k], [520, HZ - 6 * k], [640, HZ + 2]], v.seed + 11, 3 * k);
    K.wash(sx, hd.concat([[640, HZ + 4], [XL, HZ + 4]]), P.far, { seed: v.seed + 12, mottle: 10, vary: .06, pool: .12, edge: 1 });
    layers.push(sea);
    // the grassy bank between the sea and the road
    const bank = bandF('bank', .5, 'back', bankTop - 260 * k, roadUp + 60), bx = bank.x;
    const brg = ridge([[XL, bankTop - 58 * k], [120, bankTop - 66 * k], [380, bankTop - 30 * k], [640, bankTop + 10 * k], [1040, bankTop + 26 * k], [1420, bankTop + 14 * k], [1760, bankTop - 12 * k], [W + PAD, bankTop - 22 * k]], v.seed + 20, 6 * k);
    land(bx, brg, roadUp + 60, P.bank, v.seed + 21, { dens: .8, len: .8 * k, tuft: .7 * k, sun: .3 });
    // its big shapes: a pale lip where it catches the sky, a fold of shadow lower down, darker toward the road
    for (let i = 0; i < 60; i++) { const px = XL + R() * XW, py = yAt(brg, px) + 4 + R() * 18 * k; K.brush(bx, [[px, py], [px + (40 + R() * 90) * k, py + (R() - .5) * 4]], (3 + R() * 6) * k, tone(P.bank.lit, .25), { seed: v.seed + 22 + i, a: .45, dry: .5 }); }
    for (let i = 0; i < 5; i++) { const px = XL + R() * XW, py = lerp(yAt(brg, px) + 30 * k, roadUp, .4 + R() * .5); glaze(bx, [[px - 340, py + 10], [px, py - 6], [px + 380, py + 8]], (50 + R() * 40) * k, P.shade, .35, v.seed + 90 + i * 5); }
    // shrubs on the bank: low rounded clumps, shadow first, then lit dabs on the light side
    for (const sx0 of [210, 560, 1330, 1880]) {
      const sy = yAt(brg, sx0) + 26 * k, sr = (30 + R() * 22) * k;
      for (let i = 0; i < 46; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * sr; K.dab(bx, sx0 + Math.cos(a) * rr * 1.5, sy + Math.sin(a) * rr * .7 - sr * .3, (10 + R() * 12) * k, (4 + R() * 3) * k, (R() - .5) * 1.2, R() < .55 ? P.bank.sh : P.nearDk, .85); }
      for (let i = 0; i < 26; i++) { const a = -Math.PI * (.2 + R() * .6), rr = sr * (.4 + R() * .6); K.dab(bx, sx0 + Math.cos(a) * rr * 1.3 + 6 * k, sy + Math.sin(a) * rr * .8 - sr * .3, (8 + R() * 10) * k, (3 + R() * 2) * k, (R() - .5) * 1.2, R() < .5 ? P.bank.lit : P.bank.mid, .85); }
    }
    // one wind-bent tree on the rise at the left, leaning away from the sea
    { const tx = 120, ty = yAt(brg, 120) + 30 * k, th = 150 * k;
      K.brush(bx, [[tx, ty], [tx + 6 * k, ty - th * .45], [tx + 30 * k, ty - th * .8], [tx + 54 * k, ty - th]], 9 * k, P.post.post, { seed: v.seed + 95, a: .95 });
      K.brush(bx, [[tx + 8 * k, ty - th * .55], [tx + 40 * k, ty - th * .66], [tx + 70 * k, ty - th * .7]], 4 * k, P.post.post, { seed: v.seed + 96, a: .9 });
      for (let i = 0; i < 90; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * 52 * k; K.dab(bx, tx + 50 * k + Math.cos(a) * rr * 1.5, ty - th - 6 * k + Math.sin(a) * rr * .55, (12 + R() * 12) * k, (4 + R() * 3) * k, -.3 + (R() - .5) * 1.2, R() < .35 ? P.bank.lit : R() < .7 ? P.bank.sh : P.nearDk, .85); } }
    layers.push(bank);
    // the road plane: far verge with posts, the road, the near verge
    const rd = layer(1, 'back', { name: 'road', ox: XL, w: XW, oy: roadUp - 90 * k, h: H + VP - (roadUp - 90 * k) }), rx = rd.x;
    const fv = ridge([[XL, roadUp - 24 * k], [500, roadUp - 30 * k], [1000, roadUp - 22 * k], [1500, roadUp - 32 * k], [W + PAD, roadUp - 26 * k]], v.seed + 30, 4 * k);
    land(rx, fv, roadUp + 20, P.bank, v.seed + 31, { dens: .45, len: .7 * k, tuft: .9 * k });
    for (let i = 0; i < 6; i++) { const px = -60 + i * 400 + (R() - .5) * 90; post(rx, px, roadUp - 4 * k, 60 * k * (.85 + R() * .3), 7 * k, P.post, v.seed + 40 + i, .9); }
    const xs = []; for (let x = XL - 40; x <= W + PAD + 40; x += 30) xs.push(x);
    const up = xs.map(x => [x, roadUp + n1(x * .004, v.seed + 50) * 4 * k]), dn = xs.map(x => [x, roadDn + n1(x * .004, v.seed + 51) * 5 * k]);
    paintRoad(rx, up, dn, P.road, v.seed + 52, { s: k, peb: 1100, near: true });
    if (v.calm) {   // a calm, slightly darker stretch of road where something pale must read: smooth damp gravel, no pebbles
      const [c0, c1] = v.calm, ccx = (c0 + c1) / 2, cw = c1 - c0;
      rx.save(); K.trace(rx, up.concat(dn.slice().reverse())); rx.clip();
      for (let i = 0; i < 6; i++) K.softBlob(rx, lerp(c0, c1, (i + .5) / 6), gy + 10, cw * .32, P.calm, .5);
      for (let kk = 0; kk < 16; kk++) { const y = lerp(roadUp + 10 * k, roadDn - 6 * k, kk / 15), e = .5 + .5 * Math.sin(Math.PI * kk / 15); K.brush(rx, [[ccx - cw * .62 * e - R() * 60, y + (R() - .5) * 4], [ccx, y + (R() - .5) * 4], [ccx + cw * .62 * e + R() * 60, y + (R() - .5) * 4]], (8 + R() * 6) * k, tone(P.calm, (R() - .5) * .05), { seed: v.seed + 56 + kk, a: .45, dry: .3 }); }
      rx.restore();
    }
    edgeGrass(rx, up, 200, k, [P.bank.lit, P.bank.mid, P.bank.straw], v.seed + 53, 1);
    // the shade the bank throws on the road's far side, cool
    rx.save(); rx.globalCompositeOperation = 'multiply'; for (let i = 0; i < 12; i++) { const px = XL + R() * XW; K.brush(rx, [[px, roadUp + 6 * k], [px + 200 + R() * 200, roadUp + 8 * k + R() * 6]], 14 * k, P.shade, { seed: v.seed + 54 + i, a: .35, dry: .4 }); } rx.restore();
    const nrg = dn.map(p => [p[0], p[1] + 2]);
    land(rx, nrg, H + VP, P.near, v.seed + 60, { dens: .9, len: k, tuft: k, sun: .2 });
    layers.push(rd);
    // near corners: a few tall stems close to the lens (kept below the action)
    if (v.near) {
      const nr = layer(1.35, 'front', { name: 'near', ox: XL - (v.extNear || 0), w: XW + (v.extNear || 0), oy: 960, h: H + VP - 960 }), nx = nr.x;
      for (const side of [-1, 1]) for (let i = 0; i < 260; i++) { const px = side < 0 ? -PAD + Math.pow(R(), 1.6) * 420 : W + PAD - Math.pow(R(), 1.6) * 460, py = H + VP - R() * R() * 120, len = 60 + R() * 130, lean = side * -.15 + (R() - .5) * .5, c = R() < .2 ? P.near.straw : R() < .6 ? P.near.sh : P.nearDk; K.dab(nx, px + Math.sin(lean) * len * .5, py - len * .5, len, 3 + R() * 3, -Math.PI / 2 + lean, c, .9); }
      layers.push(nr);
    }
    grainFlat(sky, .5); for (const L of layers) if (L !== sky) grainAtop(L, .45);
    return { layers, marks: {
      ground: gy, road: [roadUp, roadDn],                            // dust lifts from the road between these; verge grass only outside it
      look: v.look,                                                  // 'bleached' = painted drained already (s10)
      sea: [XL, HZ + 2, XW, bankTop - HZ],
      glint: { x0: XL, x1: W + PAD, y0: HZ + 2, y1: bankTop, cx: v.sunX },
      grassLayer: 'road', grass: grassMarks(nrg, 80 * k, k, v.seed + 70, 4).concat(grassMarks(fv, 110 * k, .8 * k, v.seed + 71, 2))
    } };
  }
  BG.painters.fallMed = () => paintFall({ hz: 560, ground: PEL.STAGE.s10.ground, half: 95, seed: 1000, pal: FALL.bleach, k: 1, near: true, sunX: 1500, look: 'bleached', extL: 310, extNear: 200, calm: [PEL.STAGE.s10.newborn[0] - 40, PEL.STAGE.s10.fallTo[0] + 120] });
  BG.painters.fallMed13 = () => paintFall({ hz: 572, ground: PEL.STAGE.s13.ground, half: 80, seed: 1000, pal: FALL.returns, k: .88, near: true, sunX: 1500, look: 'returning' });
  BG.painters.fallMed15 = () => paintFall({ hz: 520, ground: PEL.STAGE.s15.ground, half: 104, seed: 1000, pal: FALL.warm, k: 1.06, near: false, sunX: 1500, look: 'warming' });

  /* ================= SET: fallWide (s09) : the road seen wide and side-on, golden hour. The camera travels
     right from x 960 to about 1900, so every layer is as wide as its depth needs (world x -200..2900 at d 1). ======== */
  BG.painters.fallWide = function () {
    const st = PEL.STAGE.s09, GY = st.ground, HZ = 705, R = rng(909), layers = [], light = st.light, sun = [1820, 630], NB = st.newborn;
    const CAM0 = 860, CAM1 = (st.camEnd || 1900) + 60;
    // a layer at depth d wide enough for every camera position of the shot
    const wide = (name, d, pass, y0, y1, o) => { const x0 = Math.floor(960 + (CAM0 - 960) * d - 1040), x1 = Math.ceil(960 + (CAM1 - 960) * d + 1040); return layer(d, pass, Object.assign({ name, ox: x0, w: x1 - x0, oy: y0, h: Math.round(y1 - y0) }, o || {})); };
    const span = L => [L.ox, L.ox + L.w];
    const sky = wide('sky', .03, 'back', -VP, HZ + 40);
    paintSky(sky, [[0, '#6f9cc0'], [.3, '#9cbdca'], [.55, '#d8d5b4'], [.78, '#f2cf98'], [1, '#f4bb84']], 91, HZ + 30);
    for (let i = 0; i < 9; i++) K.softBlob(sky.x, sun[0] + (R() - .5) * 300, sun[1] + (R() - .5) * 120, 200 + R() * 260, '#fff0c8', .2);
    K.wash(sky.x, ring(sun[0], sun[1], 30, 92, 36), '#fff6dc', { seed: 93, mottle: 3, vary: .03, pool: 0, edge: 1.2 });
    layers.push(sky);
    const cl = wide('clouds', .07, 'back', -VP, HZ + 10, { drift: 4 }), cx = cl.x, cp = { lit: '#fff2d2', mid: '#f4d9ae', sh: '#c0aab4', deep: '#9c9ab8' };
    const cls = [[420, 330, 700, 200, 931], [1180, 200, 600, 160, 932], [1980, 300, 520, 150, 934], [-120, 180, 420, 110, 937]];
    for (const c of cls) cumulus(cx, c[0], c[1], c[2], c[3], c[4], cp, light);
    cloudWork(cl, cls, cp, 936, .8);
    stratus(cx, 820, 664, 620, 26, cp, 933, .8); stratus(cx, 2080, 652, 300, 16, cp, 938, .8);
    streaks(cx, 14, 60, 440, span(cl)[0], 1500, ['#ffe9c4', '#d9c3c4'], 935);
    layers.push(cl);
    // the sea: calm and plain behind the place where the newborn is drawn, the sun's road further right
    const sea = wide('sea', .15, 'back', HZ - 20, GY + 10), sx = sea.x, sxr = span(sea);
    paintSea(sx, HZ, GY + 10, [[0, '#c8d6c0'], [.15, '#8fb8b4'], [.5, '#5d9aa1'], [1, '#447f8e']], 940, { x0: sxr[0], x1: sxr[1], s: .8, refl: [{ x: 1960, w: 300, col: '#fff0c4', a: .85, n: 380, pow: 1.3 }, { x: 700, w: 1100, col: '#e3ecdc', a: .35, n: 70, pow: 1 }] });
    layers.push(sea);
    // the hill on the left, falling to the right so the sea opens up ahead
    const mid = wide('hill', .45, 'back', 440, GY + 40), mx = mid.x, mxr = span(mid);
    const hr = ridge([[mxr[0], 520], [120, 540], [380, 584], [640, 640], [880, 702], [1060, 756], [1240, 794], [1400, 816]], 950, 7);
    land(mx, hr, GY + 40, { lit: '#cdc47a', mid: '#a9b06a', sh: '#869a6a', straw: '#e6d79a' }, 951, { dens: .9, len: .7, tuft: .6, sun: .6 });
    { const cx0 = 300, cy0 = yAt(hr, 330) + 10;   // a far cottage on the hill, the road's last house
      K.wash(mx, [[cx0, cy0 - 30], [cx0 + 62, cy0 - 32], [cx0 + 64, cy0 + 4], [cx0 - 1, cy0 + 6]], '#f2e4c6', { seed: 952, mottle: 6, vary: .06, pool: .18, edge: 1 });
      K.wash(mx, [[cx0 - 6, cy0 - 29], [cx0 + 20, cy0 - 50], [cx0 + 46, cy0 - 51], [cx0 + 70, cy0 - 30]], '#b18a5c', { seed: 953, mottle: 6, vary: .1, pool: .25, edge: 1 });
      K.wash(mx, [[cx0 + 40, cy0 - 31], [cx0 + 63, cy0 - 32], [cx0 + 64, cy0 + 4], [cx0 + 40, cy0 + 5]], '#fff3d0', { seed: 954, mottle: 2, pool: .05 });
      mx.fillStyle = css('#6a6f86'); mx.fillRect(cx0 + 12, cy0 - 20, 9, 11); }
    layers.push(mid);
    // the road plane: thin far verge on the cliff edge, the road, the near slope
    const rd = wide('road', 1, 'back', GY - 70, H + VP), rx = rd.x, rxr = span(rd), gp = { lit: '#d2bf5a', mid: '#a3a24c', sh: '#6c7f42', straw: '#ecd684' };
    const roadUp = GY - 22, roadDn = GY + 28, wk = rd.w / LW;
    const fv = ridge([[rxr[0], roadUp - 14], [600, roadUp - 18], [1400, roadUp - 12], [2200, roadUp - 16], [rxr[1], roadUp - 14]], 960, 3);
    land(rx, fv, roadUp + 10, gp, 961, { dens: .35 * wk, len: .55, tuft: .7, sun: .4 });
    for (let px = rxr[0] + 120; px < rxr[1]; px += 300 + R() * 80) { if (Math.abs(px - NB[0]) < 320) continue; post(rx, px, roadUp - 2, 40, 5.2, { post: '#6f5d4c', postLit: '#f0deb0' }, 962 + Math.round(px), .9); }
    const xs = []; for (let x = rxr[0] - 40; x <= rxr[1] + 40; x += 30) xs.push(x);
    const up = xs.map(x => [x, roadUp + n1(x * .005, 963) * 2]), dn = xs.map(x => [x, roadDn + n1(x * .005, 964) * 2.5]);
    paintRoad(rx, up, dn, { base: '#e6d3a6', light: '#f5e8c6', dark: '#b49e7c', rut: '#c9b48a', crown: '#c2bb72' }, 965, { s: .7, peb: 1600, rut: .8, streaks: 40 });
    edgeGrass(rx, up, Math.round(300 * wk), .7, [gp.lit, gp.mid, gp.straw], 966, 1);
    const nrg = ridge(dn.map(p => [p[0], p[1] + 2]).filter((p, i) => i % 3 === 0), 967, 2);
    land(rx, nrg, H + VP, gp, 968, { dens: 1.2 * wk, len: .9, tuft: .8, sun: .5 });
    rx.save(); rx.globalCompositeOperation = 'multiply';   // long mauve shadows thrown left by the low sun
    for (let i = 0; i < 24; i++) { const px = lerp(rxr[0], rxr[1], R()), py = roadDn + 40 + R() * 260; if (Math.abs(px - NB[0]) < 200 && py < 900) continue; K.brush(rx, [[px, py], [px - 100 - R() * 140, py + 10 + R() * 12]], 10 + R() * 14, '#b6a9b8', { seed: 970 + i, a: .3, dry: .35 }); }
    rx.restore();
    // the newborn's stretch of road: plain gravel, no pebbles or ruts to fight its pencil lines
    rx.save(); K.trace(rx, up.concat(dn.slice().reverse())); rx.clip();
    for (let k = 0; k < 8; k++) { const y = lerp(roadUp + 4, roadDn - 4, k / 7); K.brush(rx, [[NB[0] - 300, y + (R() - .5) * 3], [NB[0], y + (R() - .5) * 3], [NB[0] + 300, y + (R() - .5) * 3]], 9, k % 2 ? '#ead8ad' : '#e2cea2', { seed: 975 + k, a: .7, dry: .25 }); }
    rx.restore();
    layers.push(rd);
    const fg = wide('fg', 1.5, 'front', 990, H + VP), fx = fg.x, fxr = span(fg);
    const fr = ridge([[fxr[0], 1030], [300, 1050], [700, 1064], [1100, 1060], [1500, 1040], [2100, 1050], [2700, 1062], [fxr[1], 1036]], 980, 8);
    K.wash(fx, fr.concat([[fxr[1], H + VP], [fxr[0], H + VP]]), '#55633a', { seed: 981, mottle: 40, vary: .12, pool: 0 });
    for (let i = 0; i < 2700; i++) { const px = lerp(fxr[0], fxr[1], R()), py = yAt(fr, px) + 8 + R() * 70, len = 30 + R() * 80, lean = .18 + (R() - .5) * .7, c = R() < .16 ? '#dcca6e' : R() < .45 ? '#7b8744' : R() < .7 ? '#5a6a3c' : '#3f4e33'; K.dab(fx, px + Math.sin(lean) * len * .5, py - len * .5, len, 2.4 + R() * 2, -Math.PI / 2 + lean, c, .92); }
    layers.push(fg);
    grainFlat(sky, .5); for (const L of layers) if (L !== sky) grainAtop(L, .45);
    return { layers, marks: {
      newborn: NB, sun,                                              // where the pencil lines appear (layer 'road'); the low sun (layer 'sky')
      ground: GY, road: [roadUp, roadDn],
      glint: { x0: 1700, x1: 2250, y0: HZ + 2, y1: GY - 30, cx: 1960 },   // the sun's road on the water (layer 'sea')
      grassLayer: 'road', grass: grassMarks(nrg.filter(p => p[0] > rxr[0] && p[0] < rxr[1] && Math.abs(p[0] - NB[0]) > 120), 70, .8, 990, 3),
      grassFg: grassMarks(fr, 90, 1.4, 991)                          // on layer 'fg'
    } };
  };

  /* ================= SET: face (s12) : behind his head, sky, sea and grass melted together ================= */
  BG.painters.face = function () {
    const L = layer(.2, 'back', { name: 'soft' }), x = L.x, R = rng(1212);
    const HZ = 455, stops = [[0, '#ddd9d0'], [.28, '#e8e2d6'], [.4, '#f1e3d0'], [.415, '#dcd9cf'], [.47, '#cfd1c8'], [.5, '#ddd5b9'], [.7, '#cbc6a4'], [1, '#b9b89a']];
    paintSky(L, stops, 121, PEL.H + VP);
    // broad wet strokes, each band laid with a loaded brush
    for (let i = 0; i < 40; i++) { const y = -VP + R() * (HZ + VP), a0 = -PAD - 100 + R() * LW * .6; K.brush(x, [[a0, y], [a0 + 500 + R() * 600, y + (R() - .5) * 30]], 60 + R() * 90, R() < .5 ? '#ece6da' : R() < .7 ? '#f1dccb' : '#d6d3cc', { seed: 1220 + i, a: .4, dry: .2 }); }
    for (let i = 0; i < 10; i++) { const y = HZ + 10 + R() * 50; K.brush(x, [[-PAD + R() * 400, y], [W + PAD - R() * 400, y + (R() - .5) * 10]], 14 + R() * 20, R() < .5 ? '#c7cbc6' : '#ebe5d8', { seed: 1260 + i, a: .5, dry: .25 }); }
    for (let i = 0; i < 46; i++) { const y = HZ + 70 + R() * (H + VP - HZ - 70), a0 = -PAD - 100 + R() * LW * .7; K.brush(x, [[a0, y], [a0 + 300 + R() * 500, y - 10 - R() * 40]], 50 + R() * 90, R() < .4 ? '#c9c59f' : R() < .7 ? '#d9d0b0' : '#aeb293', { seed: 1280 + i, a: .4, dry: .25 }); }
    for (let i = 0; i < 6; i++) K.softBlob(x, 1300 + R() * 700, HZ - 60 - R() * 200, 260 + R() * 240, '#f5dcc4', .22);   // warmth just starting, off to the right
    wetSoft(L, 16, () => {
      for (let i = 0; i < 18; i++) { const y = -VP + R() * (H + VP), a0 = -PAD + R() * LW * .8; K.brush(x, [[a0, y], [a0 + 200 + R() * 400, y + (R() - .5) * 20]], 30 + R() * 50, y < HZ ? (R() < .5 ? '#f3e2cf' : '#e2ddd3') : (R() < .5 ? '#d3cca8' : '#b8ba9b'), { seed: 1340 + i, a: .3, dry: .4, bristle: 5 }); }
    });
    grainFlat(L, .5);
    return { layers: [L], marks: { horizon: HZ } };
  };

  /* soft but distinct shapes for the out-of-focus plates: a sea line, a far tree, grass heads near the lens.
     Painted over the wet plate, then melted a little so they sit out of focus without dissolving. */
  function seaLine(x, y, x0, x1, col, lite, seed) { const R = rng(seed); K.brush(x, [[x0, y + 6], [(x0 + x1) / 2, y + 5], [x1, y + 7]], 16, col, { seed, a: .75, dry: .1 }); K.brush(x, [[x0, y], [(x0 + x1) / 2, y - 1], [x1, y + 1]], 4, lite, { seed: seed + 1, a: .85, dry: .2 }); for (let i = 0; i < 30; i++) { const px = lerp(x0, x1, R()); K.dab(x, px, y + 3 + R() * 10, 20 + R() * 50, 1.6, 0, lite, .5); } }
  function farTree(x, tx, ty, h, trunk, cols, seed) {
    const R = rng(seed);
    K.brush(x, [[tx, ty], [tx + h * .03, ty - h * .45], [tx + h * .12, ty - h * .7]], h * .05, trunk, { seed, a: .9 });
    for (let i = 0; i < 70; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * h * .34; K.dab(x, tx + h * .1 + Math.cos(a) * rr * 1.35, ty - h * .78 + Math.sin(a) * rr * .65, h * (.1 + R() * .1), h * (.04 + R() * .03), -.3 + (R() - .5), cols[Math.floor(R() * cols.length)], .85); }
  }
  function grassHeads(x, pts, h, stem, head, seed) {
    const R = rng(seed);
    for (const p of pts) { const lean = (R() - .5) * .5 + .12, hh = h * (.7 + R() * .6), tip = [p[0] + Math.sin(lean) * hh, p[1] - Math.cos(lean) * hh];
      K.brush(x, [[p[0], p[1]], [lerp(p[0], tip[0], .5) + (R() - .5) * 10, lerp(p[1], tip[1], .5)], tip], h * .025, stem, { seed: seed + Math.round(p[0]), a: .8, dry: .2 });
      for (let k = 0; k < 9; k++) { const u = k / 9, bx = lerp(tip[0], p[0], u * .3), by = lerp(tip[1], p[1], u * .3); K.dab(x, bx + (k % 2 ? 1 : -1) * h * .03, by, h * .09, h * .025, -Math.PI / 2 + lean + (k % 2 ? .5 : -.5), head, .85); } }
  }

  /* ================= SET: touch (s14) : the ground and the dusk air, close and soft ================= */
  BG.painters.touch = function () {
    const R = rng(1414), layers = [];
    const air = layer(.2, 'back', { name: 'air' }), ax = air.x;
    paintSky(air, [[0, '#d2bcc0'], [.2, '#e7cbbd'], [.34, '#efd5bf'], [.42, '#c0bd9c'], [.55, '#a8ad8b'], [.68, '#c2b895'], [1, '#d8c5aa']], 141, PEL.H + VP);
    for (let i = 0; i < 30; i++) { const y = -VP + R() * 360, a0 = -PAD - 100 + R() * LW * .6; K.brush(ax, [[a0, y], [a0 + 500 + R() * 700, y + (R() - .5) * 26]], 50 + R() * 80, R() < .5 ? '#f1d7c2' : R() < .75 ? '#dcbfbf' : '#e9d2c6', { seed: 1420 + i, a: .38, dry: .2 }); }
    for (let i = 0; i < 34; i++) { const y = 350 + R() * 260, a0 = -PAD - 100 + R() * LW * .7; K.brush(ax, [[a0, y], [a0 + 300 + R() * 500, y + (R() - .5) * 30]], 40 + R() * 70, R() < .4 ? '#a5ac87' : R() < .7 ? '#bfbb92' : '#8f9a7c', { seed: 1460 + i, a: .42, dry: .25 }); }
    for (let i = 0; i < 5; i++) K.softBlob(ax, 1250 + R() * 800, 120 + R() * 200, 240 + R() * 200, '#f7dcc4', .25);
    wetSoft(air, 14, () => { for (let i = 0; i < 14; i++) { const y = 380 + R() * 220, a0 = -PAD + R() * LW * .8; K.brush(ax, [[a0, y], [a0 + 160 + R() * 300, y - 4 - R() * 16]], 20 + R() * 30, R() < .5 ? '#c9c79c' : '#94a07f', { seed: 1500 + i, a: .35, dry: .45, bristle: 5 }); } });
    // s14 is a close two-shot: his bowed head upper left (x 150..520, y 120..420), the contact at [1170, 634], the small
    // one's head lower right. The soft shapes keep away from both heads and from the contact.
    seaLine(ax, 318, 640, W + PAD, '#c9bcc6', '#f6e3d2', 1530);
    farTree(ax, 1800, 450, 260, '#6b6458', ['#8a9474', '#727f66', '#a3a682'], 1531);
    farTree(ax, 1660, 456, 120, '#6b6458', ['#8a9474', '#727f66'], 1532);
    melt(air, .55, 4);
    layers.push(air);
    // the ground he kneels on: a gravel road seen close, softer as it goes away
    const gr = layer(.5, 'back', { name: 'ground', oy: 690, h: H + VP - 560 }), gx = gr.x;
    const top = ridge([[-PAD, 770], [500, 782], [1000, 768], [1500, 778], [W + PAD, 770]], 1510, 6);
    K.wash(gx, top.concat([[W + PAD, H + VP], [-PAD, H + VP]]), '#e2cfb8', { seed: 1511, mottle: 40, vary: .08, pool: 0, edge: 4 });
    for (let i = 0; i < 70; i++) { const y = lerp(780, H + VP, Math.pow(R(), .8)), u = (y - 780) / (H + VP - 780), a0 = -PAD + R() * LW; K.brush(gx, [[a0, y], [a0 + 120 + R() * 380, y + (R() - .5) * 18]], (14 + R() * 30) * (.5 + u), R() < .4 ? '#cfb8a2' : R() < .75 ? '#f0e2cc' : '#b9a8a2', { seed: 1520 + i, a: .3, dry: .35 }); }
    for (let i = 0; i < 260; i++) { const y = lerp(790, H + VP, Math.pow(R(), .7)), u = (y - 780) / (H + VP - 780), px = -PAD + R() * LW; K.dab(gx, px, y, (5 + R() * 14) * (.4 + u * 1.4), (2.5 + R() * 5) * (.4 + u * 1.4), (R() - .5) * .6, R() < .5 ? '#bba795' : '#f3e6d2', .55); }
    for (let i = 0; i < 90; i++) { const px = -PAD + R() * LW, py = yAt(top, px) + R() * 14; for (let b = 0; b < 3; b++) K.dab(gx, px + (R() - .5) * 16, py, 14 + R() * 26, 2.6, -Math.PI / 2 + (R() - .5) * .8, R() < .4 ? '#a2a982' : R() < .7 ? '#c6b98e' : '#7f8c70', .7); }
    gx.save(); gx.globalCompositeOperation = 'multiply'; K.softBlob(gx, 700, 960, 520, '#c8b6bc', .35); gx.restore();   // their shadow pooled on the ground
    wetSoft(gr, 10, () => { for (let i = 0; i < 40; i++) { const y = lerp(860, H + VP, R()), px = -PAD + R() * LW; K.brush(gx, [[px, y], [px + 60 + R() * 140, y + (R() - .5) * 6]], 6 + R() * 10, R() < .5 ? '#c6b19d' : '#f4e7d4', { seed: 1600 + i, a: .4, dry: .5 }); } });
    grassHeads(gx, [[620, 1140], [700, 1130], [770, 1150], [1960, 1130], [2030, 1140]], 300, '#a99a7e', '#e8d6b4', 1620);
    melt(gr, .6, 5);
    layers.push(gr);
    grainFlat(air, .5); grainAtop(gr, .45);
    return { layers, marks: { ground: 780 } };
  };

  /* ================= SET: eyeDusk (s16) : rose air behind the wet eye ================= */
  BG.painters.eyeDusk = function () {
    const L = layer(.2, 'back', { name: 'soft' }), x = L.x, R = rng(1616), HZ = 640;
    paintSky(L, [[0, '#7c6e98'], [.3, '#a68aa6'], [.5, '#cfa2a8'], [.56, '#e3b8a6'], [.585, '#a88ea4'], [.64, '#8a7a92'], [.66, '#6f6762'], [1, '#55504f']], 161, PEL.H + VP);
    for (let i = 0; i < 36; i++) { const y = -VP + R() * (HZ + VP), a0 = -PAD - 100 + R() * LW * .6; K.brush(x, [[a0, y], [a0 + 500 + R() * 600, y + (R() - .5) * 26]], 60 + R() * 80, R() < .4 ? '#b495ab' : R() < .7 ? '#d8aba8' : '#8f7da0', { seed: 1620 + i, a: .35, dry: .2 }); }
    for (let i = 0; i < 20; i++) { const y = HZ + 60 + R() * 380, a0 = -PAD + R() * LW * .7; K.brush(x, [[a0, y], [a0 + 300 + R() * 500, y - 10 - R() * 30]], 50 + R() * 80, R() < .5 ? '#6c6560' : '#4d4950', { seed: 1660 + i, a: .4, dry: .25 }); }
    for (let i = 0; i < 4; i++) K.softBlob(x, 200 + R() * 600, HZ - 90 - R() * 120, 220 + R() * 200, '#f0c9b0', .25);
    wetSoft(L, 18, () => { for (let i = 0; i < 14; i++) { const y = -VP + R() * (HZ + VP), a0 = -PAD + R() * LW * .8; K.brush(x, [[a0, y], [a0 + 200 + R() * 400, y + (R() - .5) * 20]], 30 + R() * 50, R() < .5 ? '#dcb6ab' : '#9a86a6', { seed: 1700 + i, a: .3, dry: .4, bristle: 5 }); } });
    seaLine(x, HZ - 6, -PAD, W + PAD, '#a88ea4', '#f1cbb6', 1710);
    farTree(x, 210, HZ + 30, 300, '#4c4650', ['#5f5862', '#6d6370', '#80707a'], 1711);
    grassHeads(x, [[40, 1130], [140, 1120], [250, 1140], [360, 1130], [1830, 1130]], 420, '#7c6c70', '#d9b8ae', 1712);
    melt(L, .55, 5);
    grainFlat(L, .5);
    return { layers: [L], marks: { horizon: HZ } };
  };

})();
