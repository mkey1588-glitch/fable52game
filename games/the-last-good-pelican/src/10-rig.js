/* 10-rig.js : the model sheet in code. The pelican (profile, facing +x), his hands, his bicycle.
   Units: a standing pelican is about 100 units tall; wheel radius 22; 1 unit = 1.5 cm.
   Everything is emitted as pencil strokes and cel fills in film px through the kit, so line
   weight stays the weight of a pencil whatever the camera does. */
'use strict';
(function () {
  const { K, M, clamp, lerp, smooth, h2, crom, arc, TAU, tone, css } = PEL;
  const R = PEL.rig = {};
  let X = null, V = null;

  /* view: { M: rig units -> film px, light:[x,y] toward the light (screen space), rough:0..1 (unresolved
     pencil), miss:0..1 (paint that misses its lines), pal:{name:hex} overrides, lw: line weight multiplier } */
  function begin(ctx, view) {
    X = ctx; const s = M.scaleOf(view.M);
    V = { M: view.M, s, det: smooth(7, 20, s), light: view.light || [-.55, -.83], rough: view.rough || 0, miss: view.miss || 0, pal: view.pal || null, far: 0, blue: view.blue || 0 };
    K.lw = clamp(Math.pow(s / 3.4, .36), .5, 2.3) * (view.lw || 1);
    K.wob = (1 + V.rough * 1.4) * clamp(Math.pow(s / 3.4, .3), .6, 2);
    return V;
  }
  function end() { K.lw = 1; K.wob = 1; }
  function C(n) { const p = V.pal && V.pal[n]; let c = p ? K.graded(p, n === 'scarf' || n === 'scarfSh') : K.c(n); if (V.far) c = tone(c, -.14 * V.far); return c; }
  function ink() { return V.far ? tone(K.inkC(), .18) : K.inkC(); }
  // open stroke (screen px)
  function S(P, seed, o) {
    o = o || {};
    if (V.rough > .05) {
      if (V.blue > .05) K.line(X, P, { seed: seed + 900, w: (o.w || 2.4) * .8, col: K.blueC(), a: .5 * V.blue, wob: 3, over: 9, lift: .1 });
      K.rough(X, P, { seed, w: o.w || 2.4, n: 2 + Math.round(V.rough * 2), col: o.col || ink(), a: (o.a == null ? .9 : o.a) });
    } else {
      if (o.g) K.line(X, P, { seed: seed + 5000, col: ink(), w: (o.w || 2.4) * .55, a: .26, wob: 2.4, over: 8, t0: .3, t1: .3 });
      K.line(X, P, Object.assign({ seed, col: ink() }, o));
    }
  }
  /* outline of a closed polygon as overlapping strokes that overshoot where they meet. Each stroke's weight
     follows the form: heavy on the under and shadow side (where the weight sits), light where the light hits. */
  function O(P, seed, o) {
    o = o || {}; const n = P.length, parts = o.parts ? o.parts + 1 : (n > 60 ? 5 : n > 30 ? 4 : 3), off = Math.floor(h2(seed, 77) * n);
    let cx = 0, cy = 0; for (const q of P) { cx += q[0]; cy += q[1]; } cx /= n; cy /= n;
    const L = V.light, wb = (o.w || 2.4) * (o.light ? 1 : 1.12);
    for (let k = 0; k < parts; k++) {
      const i0 = off + Math.floor(k * n / parts), len = Math.ceil(n / parts) + 1, sub = []; for (let i = 0; i <= len; i++) sub.push(P[(i0 + i) % n]);
      const m = sub[sub.length >> 1]; let nx = m[0] - cx, ny = m[1] - cy; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const lit = (nx * L[0] + ny * L[1] + 1) / 2, f = lerp(1.5, .55, lit) * (1 + Math.max(0, ny) * .22);
      S(sub, seed * 3 + k, Object.assign({}, o, { w: wb * f, press: (o.press || 1) * lerp(1.08, .8, lit) }));
    }
  }
  /* paint for a closed screen polygon. Small parts (feathers, fingers, crest, tail, feet, depth < 1.25) are flat
     cel colour. The main masses carry ONE designed shadow shape: the lit area is the form grown a little about its
     middle and pushed toward the light, so the shadow is broad under the form and runs out to nothing on the
     flanks and toward the light, never a uniform rim. */
  function paint(P, base, shade, seed, depth) {
    const dp = depth == null ? 2.2 : depth, b = css(C(base)), sh = shade && dp >= 1.25 ? css(C(shade)) : null;
    X.save();
    let Q = P; if (V.miss > .02) { X.translate(V.miss * 5 * K.lw, V.miss * 4 * K.lw); X.globalAlpha = 1 - V.miss * .28; Q = K.wobbly(P, 1 + V.miss * 5, seed); } else X.translate(.7, .6);
    if (!sh) { K.trace(X, Q); X.fillStyle = b; X.fill(); X.restore(); return; }
    K.trace(X, Q); X.fillStyle = sh; X.fill(); X.clip();
    let cx = 0, cy = 0; for (const q of Q) { cx += q[0]; cy += q[1]; } cx /= Q.length; cy /= Q.length;
    const d = dp * V.s * 2.1, g = 1.045, lit = K.wobbly(Q.map(q => [cx + (q[0] - cx) * g + V.light[0] * d, cy + (q[1] - cy) * g + V.light[1] * d]), 1.4 * K.lw, seed + 400 + (K.boilN >> 1) * 7, .02);
    K.trace(X, lit); X.fillStyle = b; X.fill();
    X.restore();
  }
  function disc(m, cx, cy, r, col, a) { K.trace(X, M.pts(m, arc(cx, cy, r, r, 0, TAU, 22))); X.globalAlpha = a == null ? 1 : a; X.fillStyle = css(col); X.fill(); X.globalAlpha = 1; }   // through the kit, so it boils with everything else
  function rot(x, y, a) { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
  // a feather: base at the origin, pointing +x
  // blunt feathers (primaries, coverts, toes) end in a soft round tip, never a point: the last stretch is an elliptic cap
  function leaf(len, wid, bend, blunt) { const U = [], D = [], n = blunt ? 16 : 10, b = bend || 0, e = .68, q = .72, cap = Math.min(.42, wid * .34 / len); for (let i = 0; i <= n; i++) { const t = blunt ? 1 - Math.pow(1 - i / n, 1.5) : i / n; let hw; if (blunt) { const g = t > 1 - cap ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 1 + cap) / cap, 2))) : 1; hw = wid * .5 * Math.pow(Math.min(1, t / .2), .55) * (1 - .36 * Math.pow(t, 1.3)) * g; } else hw = wid * .5 * Math.pow(Math.sin(Math.PI * Math.pow(t, q)), e); const y = b * len * t * t; U.push([len * t, y - hw]); D.push([len * t, y + hw]); } D.reverse(); D.pop(); D.shift(); return U.concat(D); }
  // a limb: polygon round a centreline, width w0 -> w1
  function tube(Cn, w0, w1) { const n = Cn.length, A = [], B = []; for (let i = 0; i < n; i++) { const a = Cn[i > 0 ? i - 1 : 0], b = Cn[i < n - 1 ? i + 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const w = lerp(w0, w1, i / (n - 1)) * .5; A.push([Cn[i][0] - ty * w, Cn[i][1] + tx * w]); B.push([Cn[i][0] + ty * w, Cn[i][1] - tx * w]); } return A.concat(B.reverse()); }
  function ik(ax, ay, tx, ty, l1, l2, bend) { let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .001; const mx = l1 + l2 - .05; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } const mn = Math.abs(l1 - l2) + .05; if (d < mn) d = mn; const a = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), e = a + bend * k; return { ex: ax + Math.cos(e) * l1, ey: ay + Math.sin(e) * l1, tx: ax + dx, ty: ay + dy }; }

  /* ---------------- pose ---------------- */
  R.pose = function () {
    return {
      x: 0, y: 0,                         // body centre, in the parent's units
      body: -.30,                         // body tilt (negative: chest up)
      breath: 0,                          // 0..1 chest out
      neck: { a: -1.42, s: .55, c: .25, len: 1 },   // lean, S amount, curl forward at the top, stretch
      head: .08,                          // head angle (+ = bill down)
      beak: 0, pouch: 0, drag: 0,         // gape 0..1, extra pouch sag, drag of bill tip + pouch behind a head move
      squash: 0,                          // body egg: + squashes (wider, lower), - stretches; volume kept, belly stays on its seat
      eye: { open: .78, low: .08, lx: .15, ly: 0, pupil: 1, wet: 0, hl: [-.32, -.38] },
      brow: 0,                            // -1 worried (front end lifts) .. +1 set
      crest: 0, tail: 0,                  // lag angles for follow-through
      wingN: { mode: 'fold' }, wingF: { mode: 'fold' },   // or { mode:'reach', tx, ty, bend, hand, spread, curl, press, lag }
      legN: { tx: 2, ty: 50, foot: .1 }, legF: { tx: -5, ty: 50, foot: .1 },   // ankle targets, root space; optional bend: -1 (default, knee forward) .. +1 (knee back, for kneeling)
      turn: 0,                            // head turn about the vertical: 0 profile facing +x, .5 bill toward the camera, 1 profile facing -x (looking back)
      scarf: 1, scarfFlow: { wind: .15, phase: 0, lift: 0 }
    };
  };

  function solve(p) {
    const root = M.trs(V.M, p.x, p.y, 0, 1), sq = p.squash || 0, B = M.mul(M.trs(root, 0, 0, p.body, 1), [1 + sq, 0, 0, 1 / (1 + sq), 0, 18 - 18 / (1 + sq)]);
    const nb = rot(17 * (1 + sq), 18 - 30 / (1 + sq) - (p.breath || 0) * 1.2, p.body), N = 12, Ln = 40 * (p.neck.len || 1), sp = [[nb[0] - 3, nb[1] + 5], [nb[0], nb[1]]];
    let x = nb[0], y = nb[1];
    for (let k = 1; k <= N; k++) { const u = (k - .5) / N, th = p.neck.a - p.neck.s * Math.cos(Math.PI * u) + (p.neck.c || 0) * u + (p.neck.k || 0) * smooth((p.neck.ku || .5) - .09, (p.neck.ku || .5) + .09, u); x += Math.cos(th) * Ln / N; y += Math.sin(th) * Ln / N; sp.push([x, y]); }
    const ha = p.head, hc = [x - (Math.cos(ha) * -3 - Math.sin(ha) * 4), y - (Math.sin(ha) * -3 + Math.cos(ha) * 4)];
    return { root, B, sp, H: M.trs(root, hc[0], hc[1], ha, 1), hc, p };
  }
  // where things are, for staging and for other owners: head centre, eye, bill tip, wrist targets (root space)
  R.points = function (p) {
    const sq = p.squash || 0, nb = rot(17 * (1 + sq), 18 - 30 / (1 + sq) - (p.breath || 0) * 1.2, p.body), N = 12, Ln = 40 * (p.neck.len || 1); let x = nb[0], y = nb[1];
    for (let k = 1; k <= N; k++) { const u = (k - .5) / N, th = p.neck.a - p.neck.s * Math.cos(Math.PI * u) + (p.neck.c || 0) * u + (p.neck.k || 0) * smooth((p.neck.ku || .5) - .09, (p.neck.ku || .5) + .09, u); x += Math.cos(th) * Ln / N; y += Math.sin(th) * Ln / N; }
    const ha = p.head, hc = [x - (Math.cos(ha) * -3 - Math.sin(ha) * 4), y - (Math.sin(ha) * -3 + Math.cos(ha) * 4)];
    const th = clamp(p.turn || 0, 0, 1) * Math.PI, c = Math.cos(th), sb = (c < 0 ? -1 : 1) * Math.max(Math.abs(c), .2);
    const e = rot(8 * Math.cos(Math.acos(5.4 / 8) + th), -2.3, ha), b = rot(52 * sb, 4 + 1.4 * Math.sin(th), ha), sh = rot(11, -7, p.body), hip = rot(-1, 12, p.body);
    return { head: [p.x + hc[0], p.y + hc[1]], eye: [p.x + hc[0] + e[0], p.y + hc[1] + e[1]], bill: [p.x + hc[0] + b[0], p.y + hc[1] + b[1]], shoulder: [p.x + sh[0], p.y + sh[1]], hip: [p.x + hip[0], p.y + hip[1]] };
  };

  /* ---------------- parts ---------------- */
  function drawTail(sk) {
    const p = sk.p;
    for (let i = 0; i < 3; i++) { const m = M.trs(sk.B, -22, 3 - i * 2.2, Math.PI - .1 - i * .22 + (p.tail || 0), 1), P = M.pts(m, leaf(16 - i * 2.2, 5, .06)); paint(P, 'feather', 'featherSh', 40 + i, 1.2); O(P, 40 + i, { w: 2 }); }
  }
  function drawBody(sk) {
    const br = sk.p.breath || 0;
    const P = M.pts(sk.B, crom([[-26, 3], [-22, -7 - br * .6], [-12, -14.5 - br * 1.1], [1, -17.5 - br * 1.4], [13, -15.5 - br * 1.6], [21 + br * 2.2, -9 - br * 1.4], [25 + br * 3.4, 1 + br * .2], [21.5 + br * 2.4, 11 + br * .6], [10, 17.5 + (1 - br) * .7], [-5, 18 + (1 - br) * .3], [-17, 13.5], [-24, 8]], 6, true));   // breath: the chest fills forward and up; on the way out the belly hangs
    paint(P, 'feather', 'featherSh', 10, 3.4); O(P, 10, { w: 2.6, parts: 3, g: 1 });
    if (V.s > 2) for (let i = 0; i < 5; i++) { const bx = -14 + i * 6.5, by = 2 + (i % 2) * 5; S(M.pts(sk.B, crom([[bx, by], [bx + 2.4, by + 2.6], [bx + 5.4, by + 1.2]], 4)), 330 + i, { w: 1.4, a: .42, over: 0 }); }
    // breast feather breaks: short scalloped arcs where a hand would break the white of the breast
    if (V.s > 1.6) for (let i = 0; i < 4; i++) { const bx = 15 + br * 2.2 - i * 2.6, by = -6 + i * 4.6; S(M.pts(sk.B, crom([[bx - 1.6, by - 1.2], [bx + .4, by + .6], [bx + 2.6, by - .2]], 3)), 360 + i, { w: 1.3, a: .5, over: 0 }); }
    // chest feathers: a few soft ticks that open as he breathes in and settle as he breathes out
    const n = V.det > .3 ? 7 : 4;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), bx = lerp(17, 8, t) + br * 1.2, by = lerp(-3, 13, t), a = 1.1 + t * .5 - br * .35; S(M.pts(sk.B, [[bx, by], [bx + Math.cos(a) * 2.2, by + Math.sin(a) * 2.2], [bx + Math.cos(a + .5) * 4.4, by + Math.sin(a + .5) * 4.4]]), 300 + i, { w: 1.5, a: .55, over: 0 }); }
  }
  // the neck thickens where it bunches in a deep S and thins when it stretches (or neck.thick sets it)
  function neckSides(sk) {
    const sp = sk.sp, n = sp.length, F = [], Bk = [];
    for (let i = 0; i < n; i++) { const a = sp[i > 0 ? i - 1 : 0], b = sp[i < n - 1 ? i + 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const nk = sk.p.neck, bunch = nk.thick != null ? nk.thick : clamp(1 + ((nk.s || .55) - .7) * .45 + (1 - (nk.len || 1)) * 3, .86, 1.28), th = lerp(13, 7.4, Math.pow(i / (n - 1), .8)) * .5 * lerp(bunch, 1 + (bunch - 1) * .4, i / (n - 1)); F.push([sp[i][0] - ty * th, sp[i][1] + tx * th]); Bk.push([sp[i][0] + ty * th, sp[i][1] - tx * th]); }
    return { F, Bk };
  }
  function drawNeck(sk) {
    const { F, Bk } = neckSides(sk), f = crom(F, 3), b = crom(Bk, 3);
    paint(M.pts(sk.root, f.concat(b.slice().reverse())), 'feather', 'featherSh', 20, 1.9);
    const lf = V.light[0] > 0;   // the throat faces the light: lighter there, heavier down the back of the neck where it carries the head
    S(M.pts(sk.root, f.slice(5)), 21, { w: lf ? 2.1 : 3, t0: .3, g: 1, press: lf ? .85 : 1.1 }); S(M.pts(sk.root, b.slice(7)), 22, { w: lf ? 3.1 : 2.1, t0: .3, g: 1, press: lf ? 1.1 : .85 });
    // nape: the feathers break into small tufts where the neck meets the skull
    if (V.s > 1.6) for (let i = 0; i < 3; i++) { const k = b.length - 6 - i * 4, q = b[k], r = b[k - 2]; if (!q || !r) break; const nx = q[0] - r[0], ny = q[1] - r[1]; S(M.pts(sk.root, crom([[q[0], q[1]], [q[0] - ny * .5 - nx * .4, q[1] + nx * .5 - ny * .4], [r[0] - ny * .35, r[1] + nx * .35]], 3)), 372 + i, { w: 1.4, a: .6, over: 0 }); }
    if (V.s > 2.4) for (let i = 0; i < 4; i++) { const q = b[10 + i * 6], r = f[10 + i * 6]; if (!q || !r) break; const mx = lerp(q[0], r[0], .3), my = lerp(q[1], r[1], .3); S(M.pts(sk.root, crom([[q[0], q[1]], [lerp(q[0], mx, .6) + .8, lerp(q[1], my, .6) + 1.6], [mx, my + .6]], 4)), 340 + i, { w: 1.3, a: .4, over: 0 }); }
  }
  function drawScarf(sk) {
    const p = sk.p; if (!p.scarf) return;
    const { F, Bk } = neckSides(sk), fl = p.scarfFlow || {}, wind = fl.wind || 0, ph = fl.phase || 0;
    const grow = (a, b, k) => [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k];
    const band = [grow(F[2], Bk[2], .16), grow(F[3], Bk[3], .2), grow(F[4], Bk[4], .16), grow(Bk[4], F[4], .16), grow(Bk[3], F[3], .2), grow(Bk[2], F[2], .16)];
    const kx = grow(Bk[3], F[3], .22)[0], ky = grow(Bk[3], F[3], .22)[1];
    // tails first (they hang behind the knot)
    for (let j = 1; j >= 0; j--) {
      const len = j ? 17 : 25, NN = 8, Cn = [[kx, ky]]; let x = kx, y = ky;
      for (let k = 1; k <= NN; k++) { const s = k / NN, ang = lerp(1.9 - j * .28, 3.28 - j * .14, wind) + Math.sin(ph - s * 4.2 - j * 1.3) * (.16 + .5 * wind) * s + (fl.lift || 0); x += Math.cos(ang) * len / NN; y += Math.sin(ang) * len / NN; Cn.push([x, y]); }
      const P = M.pts(sk.root, tube(crom(Cn, 3), 3.6, 5.6 - j * .8));
      paint(P, 'scarf', 'scarfSh', 30 + j, 1.1); O(P, 30 + j, { w: 2 });
    }
    const Pb = M.pts(sk.root, crom(band, 4, true)); paint(Pb, 'scarf', 'scarfSh', 33, 1.4); O(Pb, 33, { w: 2.2 });
    const Pk = M.pts(sk.root, arc(kx - .6, ky + .4, 2.9, 2.5, 0, TAU, 14)); paint(Pk, 'scarf', 'scarfSh', 34, .8); O(Pk, 34, { w: 1.9 });
    if (V.det > .2) S(M.pts(sk.root, [grow(F[3], Bk[3], -.2), grow(Bk[3], F[3], -.25)]), 35, { w: 1.3, a: .5 });
  }
  /* the eye. e: { open 0..1, low 0..1 (lower lid rises), lx, ly (-1..1 look), pupil, wet 0..1, hl:[x,y] }
     Em maps "eye radius = 1" to film px. */
  // a reflection on the wet ball: a teardrop whose tail runs along the ball's curve; a soft halo then a bright core
  function catchlight(Em, hx, hy, r, a) {
    let rho = Math.hypot(hx, hy), th = Math.atan2(hy, hx); if (rho < .25) { rho = .25; }
    const L = .5 / Math.max(.4, rho), shape = k => { const P = [], Q = []; for (let i = 0; i <= 12; i++) { const t = i / 12, g = th + t * L, hw = r * k * (t < .28 ? Math.sqrt(Math.max(0, 1 - Math.pow((.28 - t) / .28, 2))) : Math.pow(1 - (t - .28) / .72, 1.3)) + .004;
        const c = [Math.cos(g) * rho, Math.sin(g) * rho]; P.push([c[0] + Math.cos(g) * hw, c[1] + Math.sin(g) * hw]); Q.push([c[0] - Math.cos(g) * hw, c[1] - Math.sin(g) * hw]); }
      const h0 = []; for (let i = 1; i < 6; i++) { const q = Math.PI * i / 6; h0.push([Math.cos(th) * rho + Math.cos(th + Math.PI / 2 + q) * r * k * .02 - Math.sin(th) * Math.sin(q) * 0, Math.sin(th) * rho]); }
      return M.pts(Em, P.concat(Q.reverse())); };
    K.trace(X, shape(1.45)); X.globalAlpha = a * .28; X.fillStyle = '#ffffff'; X.fill();
    K.trace(X, shape(1)); X.globalAlpha = a; X.fill(); X.globalAlpha = 1;
  }
  function drawEye(Em, e) {
    // the lids follow the look: looking down the upper lid drops, looking up it lifts (a closed eye stays closed)
    const ly0 = e.ly || 0, open = clamp(e.open * clamp(1 - ly0 * .32, .55, 1.3), 0, 1), low = clamp((e.low || 0) + Math.max(0, -ly0) * .1, 0, 1), wet = clamp(e.wet || 0, 0, 1), det = V.det;
    const yc = .12, yL = lerp(1.1, .3, low), yU = lerp(-1.1, Math.min(yL, .6), 1 - open), lidU = [], lidL = [];
    for (let i = 0; i <= 16; i++) { const x = -1.05 + 2.1 * i / 16, k = Math.max(0, 1 - Math.pow(x / 1.05, 2)); lidU.push([x, yc + (yU - yc) * Math.pow(k, .8)]); lidL.push([x, yc + (yL - yc) * Math.pow(k, .9)]); }
    const closed = open < .045 || (yL - yU) < .1;
    const ball = M.pts(Em, arc(0, 0, 1, .97, 0, TAU, 30));
    if (!closed) {
      K.trace(X, ball); X.fillStyle = css(C('eyeWhite')); X.fill();
      X.save(); K.trace(X, ball); X.clip();
      const ix = clamp(e.lx || 0, -1.4, 1.4) * .48, iy = clamp(ly0, -1, 1) * .36, pu = e.pupil == null ? 1 : e.pupil;   // wide travel: the white shows on the side away from the look
      disc(Em, ix, iy, .72, C('irisDk')); disc(Em, ix + .02, iy + .06, .58, C('iris'));
      if (det > .4) { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + h2(i, 4) * .2, r0 = .4, r1 = .55 + h2(i, 9) * .14; K.line(X, M.pts(Em, [[ix + Math.cos(a) * r0, iy + Math.sin(a) * r0], [ix + Math.cos(a) * r1, iy + Math.sin(a) * r1]]), { seed: 500 + i, w: 1.3, col: C('irisDk'), a: .5, over: 0, still: true }); }
        disc(Em, ix + .1, iy + .34, .3, tone(C('iris'), .3), .45); }
      disc(Em, ix * 1.12, iy * 1.1, .37 * pu, C('pupil'));   // the pupil leads the iris a hair: the look reads
      // the lid's shadow on the ball: the one shadow tone
      const band = lidU.concat(lidU.map(q => [q[0], q[1] + .3]).reverse());
      K.trace(X, M.pts(Em, band)); X.fillStyle = 'rgba(46,36,62,.34)'; X.fill();
      // the opening between the lids: the wet light lives only there, so a closing lid takes it under (never a crescent)
      const gap = smooth(.06, .32, open), opening = M.pts(Em, lidU.concat(lidL.slice().reverse()));
      X.save(); K.trace(X, opening); X.clip();
      // tear line: light pooled along the lower lid. It wells; it never falls.
      const wv = wet * gap;
      if (wv > .02) {
        const tl = []; for (let i = 2; i <= 14; i++) tl.push(lidL[i]); const up = tl.map((q, i) => [q[0], q[1] - wv * (.12 + .2 * Math.sin(i / 12 * Math.PI))]).reverse();
        K.trace(X, M.pts(Em, tl.concat(up))); X.fillStyle = css(tone(C('eyeWhite'), .7), .55 + .4 * wv); X.fill();
        K.line(X, M.pts(Em, tl.map(q => [q[0], q[1] - wv * .05])), { seed: 607, w: 1.6, col: [255, 255, 255], a: .8 * wv, over: 0, t0: .3, t1: .3 });
      }
      /* the highlights are reflections of the light: they sit toward the light in SCREEN space, so they slide across
         the eye when the head turns, and drift a little with the look. Wet: bigger, brighter, trembling, plus a soft
         second reflection low on the other side. */
      const rE = Math.atan2(Em[1], Em[0]) * (M.flip(Em) ? -1 : 1), Lx = V.light[0], Ly = V.light[1], lc = Math.cos(-rE), ls = Math.sin(-rE);
      const hx0 = (Lx * lc - Ly * ls) * .34 * (M.flip(Em) ? -1 : 1), hy0 = (Lx * ls + Ly * lc) * .3;
      const tr = wet > .15 ? wet * .06 : 0, j = (h2(K.boilN, 5) - .5) * tr * 2, j2 = (h2(K.boilN, 6) - .5) * tr * 2;
      // the main reflection: constant size for a given wetness, a position that moves only with the look and the head;
      // a lid coming down simply covers it (it is clipped to the opening). A soft-edged teardrop lying on the ball's curve.
      catchlight(Em, hx0 + ix * .3 + j, hy0 + iy * .3 + j2, .14 * (1 + wet * .6), .92 + .06 * wet);
      if (det > .25) catchlight(Em, -hx0 * .7 + ix * .5, -hy0 * .55 + iy * .5 + .1, .055 + wet * .03, .6 + .2 * wet);
      if (wv > .1) catchlight(Em, -hx0 * .45 + ix * .4, .42 + iy * .3, .1 + wv * .04, .32 * wv);
      X.restore();
      X.restore();
    }
    // lids: bare skin
    const upP = M.pts(Em, lidU.concat(arc(0, 0, 1.2, 1.2, .1, -Math.PI - .1, 14))), loP = M.pts(Em, lidL.concat(arc(0, 0, 1.2, 1.2, .1, Math.PI - .1, 14)).slice());
    K.trace(X, upP); X.fillStyle = css(C('skin')); X.fill();
    K.trace(X, M.pts(Em, lidL.slice().reverse().concat(arc(0, 0, 1.2, 1.2, Math.PI - .1, .1, 14)))); X.fillStyle = css(C('skin')); X.fill();
    if (closed) {
      K.line(X, M.pts(Em, lidU), { seed: 601, w: 3, col: ink(), t0: .12, t1: .12, over: 1 });
      if (det > .15) for (let i = 0; i < 3; i++) { const q = lidU[2 + i * 2]; K.line(X, M.pts(Em, [q, [q[0] - .1, q[1] + .26 + i * .03]]), { seed: 610 + i, w: 1.5, col: ink(), a: .8, over: 0 }); }
    } else {
      K.line(X, M.pts(Em, lidU.slice(1, 16).map(q => [q[0] * .96, q[1] + .13])), { seed: 605, w: 2, col: tone(C('skin'), .3), a: .85 * smooth(.1, .35, open), over: 0, t0: .2, t1: .2 });   // the lid has thickness: its wet rim catches light under the line
      K.line(X, M.pts(Em, lidU), { seed: 601, w: 3.1, col: ink(), t0: .1, t1: .1, over: 1 });
      K.line(X, M.pts(Em, lidL), { seed: 602, w: 1.5, col: ink(), a: .7, t0: .2, t1: .2, over: 0 });
      if (open < .9 && det > .15) K.line(X, M.pts(Em, lidU.slice(2, 15).map(q => [q[0] * .96, q[1] - .34 - (1 - open) * .16])), { seed: 603, w: 1.3, col: ink(), a: .5, over: 0 });   // crease of a heavy lid
    }
    if (det > .3) { // the fold under a tired eye
      K.line(X, M.pts(Em, arc(.05, .2, 1.36, 1.3, .35, 1.9, 10)), { seed: 604, w: 1.2, col: ink(), a: .4, over: 0 });
    }
  }
  // the bill: pouch and lower mandible hinged at the jaw, upper mandible with its hooked nail. H = head matrix.
  function drawBill(H, gape, sag, drag) {
    // drag: the long bill and its pouch lag behind a move of the head (+ = the tip trails downward); the pouch swings more
    drag = drag || 0; const dg = P => P.map(q => q[0] > 22 ? [q[0], q[1] + drag * Math.pow((q[0] - 22) / 31, 2) * 4.5] : q), ps = Math.abs(drag) * 2.2;
    // pouch + lower mandible (hinged at the jaw)
    const J = M.mul(H, M.mul(M.tr(8, 2), M.mul(M.rot(gape * .5), M.tr(-8, -2))));
    const low = M.pts(J, crom(dg([[8, 1.6], [22, 2.7], [38, 3.9], [50.5, 5.2], [49.4, 6.6], [40, 8.6 + sag * .5 + ps * .6], [28, 10.8 + sag + ps], [16, 8.8 + sag * .8 + ps * .5], [8.6, 5.2]]), 5, true));
    paint(low, 'pouch', 'pouchSh', 52, 1.5); O(low, 52, { w: 2.2, parts: 3 });
    // upper mandible with its hooked nail
    const up = M.pts(H, crom(dg([[9, -4.7], [22, -3.5], [38, -1.3], [49, 1.1], [52.6, 3.1], [53.1, 6.3], [50.6, 4.7], [38, 3.4], [22, 2.2], [9.4, 1.6]]), 5, true));
    paint(up, 'bill', 'billSh', 53, 1.3); O(up, 53, { w: 2.3, parts: 3, g: 1 });
    S(M.pts(H, [[14, -1.9], [16.4, -1.5]]), 54, { w: 1.4, a: .7, over: 0 });                 // nostril
    if (V.det > .2) S(M.pts(H, crom(dg([[12, .2], [26, 1], [40, 2], [49.6, 3.6]]), 4)), 55, { w: 1.1, a: .4, over: 0 });   // ridge of the bill
  }
  /* head turn (p.turn): the skull is a ball, the eyes sit on it at +-EAZ from the bill's direction, and the
     whole head turns about the vertical by th = turn*PI. The bill foreshortens (its x scale is cos th),
     each eye slides round the ball and narrows as it turns away, the far eye comes into view past
     th = EAZ. At turn 0 every matrix below is the plain profile drawing. */
  const EAZ = Math.acos(5.4 / 8);
  function headTurn(H, turn) {
    const th = clamp(turn || 0, 0, 1) * Math.PI, c = Math.cos(th), sg = c < 0 ? -1 : 1, ac = Math.abs(c);
    const sb = sg * Math.max(ac, .2), ss = sg * lerp(.87, 1, ac);
    const Hs = M.trs(H, -sg * 1.2 * (1 - ac), 0, 0, ss, 1), Hb = M.trs(H, 0, 1.4 * Math.sin(th), 0, sb, 1);
    const eyes = [];
    for (const az of [EAZ, -EAZ]) {
      const a = az + th, z = Math.sin(a); if (az < 0 ? z < .45 : z < .12) continue;
      const fs = clamp(z / Math.sin(EAZ), .32, 1.08), ex = 8 * Math.cos(a);
      eyes.push({ E: M.trs(H, ex - 5.4 * fs * sg, 0, 0, fs * sg, 1), far: az < 0, z });
    }
    return { Hs, Hb, eyes, th };
  }
  function drawHead(sk) {
    const p = sk.p, H = sk.H, e = p.eye, gape = p.beak || 0, sag = p.pouch || 0, tn = headTurn(H, p.turn), Hs = tn.Hs;
    // crest: three feathers trailing off the back of the skull (follow-through)
    for (let i = 0; i < 3; i++) { const m = M.trs(Hs, -5.5 + i * 1.2, -5.6 + i * 1.5, Math.PI + .5 - i * .26 + (p.crest || 0) * (1 + i * .25), 1), P = M.pts(m, leaf(8.5 - i * 1.3, 2.8, -.1)); paint(P, 'feather', 'featherSh', 50 + i, .7); O(P, 50 + i, { w: 1.8 }); }
    // nape tufts: the silhouette of a feathered head is never an egg
    for (let i = 0; i < 2; i++) { const m = M.trs(Hs, -6.9 + i * .6, -1.2 + i * 3, Math.PI - .2 + i * .34 + (p.crest || 0) * .5, 1), P = M.pts(m, leaf(3.3 - i * .4, 2.4, .12)); paint(P, 'feather', 'featherSh', 46 + i, .6); S(P.slice(1, 11), 46 + i, { w: 1.7, over: 1 }); }
    // skull
    const sk0 = M.pts(Hs, crom([[-8.6, 1], [-8, -4], [-4, -7.7], [2, -8.3], [7, -6.3], [10.6, -3], [11, .6], [8, 4.6], [2, 6.6], [-4, 6]], 6, true));
    paint(sk0, 'feather', 'featherSh', 51, 1.6);
    // the far eye (only once the head has turned far enough to show it) sits under the bill
    for (const ey of tn.eyes) if (ey.far && tn.th < Math.PI / 2) drawEyeSet(H, ey.E, p, e, true);
    drawBill(tn.Hb, gape, sag, p.drag);
    // skull outline (open where the bill joins)
    if (tn.th < .9) S(sk0.slice(52).concat(sk0.slice(0, 31)), 56, { w: 2.5, g: 1 }); else O(sk0, 56, { w: 2.5, g: 1 });
    if (V.s > 2.4) for (let i = 0; i < 4; i++) { const a = 2.2 + i * .42, r0 = 5.6 + (i % 2) * 1.2; S(M.pts(Hs, crom([[Math.cos(a) * r0, Math.sin(a) * r0 * .8], [Math.cos(a + .12) * (r0 + 1.1), Math.sin(a + .12) * (r0 + 1.1) * .8 + .5], [Math.cos(a + .34) * r0, Math.sin(a + .34) * r0 * .8 + .4]], 4)), 660 + i, { w: 1.3, a: .42, over: 0 }); }
    if (V.det > .3) { K.line(X, M.pts(Hs, arc(1.2, -.6, 9.2, 7.3, -2.9, -.5, 16)), { seed: 670, w: 1.5, col: K.blueC(), a: .22, wob: 2.5, over: 10, still: true }); K.line(X, M.pts(Hs, arc(1, -1, 5, 7.6, -1.9, 1.3, 14)), { seed: 671, w: 1.5, col: K.blueC(), a: .18, wob: 2.5, over: 10, still: true }); }
    for (const ey of tn.eyes) if (!ey.far || tn.th >= Math.PI / 2) drawEyeSet(H, ey.E, p, e, ey.far && tn.th < 2.2);
    if (V.det > .35 && tn.th < .3) S(M.pts(H, crom([[2, 3.2], [5, 4.4], [8.4, 3.6]], 4)), 650, { w: 1.2, a: .4, over: 0 });
  }
  // bare skin, eye, brow: everything that travels with one eye. E maps the profile drawing's eye region.
  function drawEyeSet(H, E, p, e, far) {
    const sv = V.far; if (far) V.far = Math.max(V.far, .6);
    const patch = M.pts(E, crom([[1.2, -2.5], [3.4, -5.8], [7, -5.6], [10.2, -3.5], [11.2, -.6], [8.2, 1.4], [4, 1.6], [1.6, -.2]], 6, true));
    paint(patch, 'skin', 'skinSh', 57, 1.3); O(patch, 57, { w: 1.3, a: .55, light: 1 });   // the bare skin wraps the skull: shaded on its far side
    drawEye(M.trs(E, 5.4, -2.3, 0, 2.9), e);
    // the socket. The brow ridge (feathered skull) comes down over the top of the eye-skin and the ball; under it a
    // small cast shadow lies across the lid. The brow's three feathers sit on the ridge. It is most of his face.
    const br = p.brow || 0, Bm = M.mul(E, M.mul(M.tr(5.4, -6.5 - Math.max(0, -br) * .5), M.mul(M.rot(br * .34), M.tr(-5.4, 6.5))));
    const edge = [[.4, -4.5], [2.6, -5.45], [5.4, -5.85], [8.4, -5.45], [10.9, -3.9]];
    X.save(); K.trace(X, patch); X.clip();
    K.trace(X, M.pts(Bm, crom(edge.concat([[10.7, -2.7], [8.3, -4.2], [5.4, -4.5], [2.6, -4.15], [.7, -3.4]]), 4, true))); X.fillStyle = 'rgba(48,36,62,.26)'; X.fill(); X.restore();
    const ridge = M.pts(Bm, crom(edge.concat([[11, -5.1], [8.6, -7.0], [5, -7.7], [1.8, -7.3], [-.2, -6.0]]), 5, true));   // stays inside the skull's silhouette
    paint(ridge, 'feather', 'featherSh', 63, 0);
    S(M.pts(Bm, crom(edge, 5)), 58, { w: 2.6, t0: .2, t1: .3 });
    for (let i = 0; i < 3; i++) { const m = M.trs(Bm, 3 + i * 2.5, -7 - (i === 1 ? .4 : 0), Math.PI + .78 - i * .12, 1), P = M.pts(m, leaf(3.4, 1.5, 0)); paint(P, 'feather', null, 59 + i, 0); S(P.slice(0, 10), 59 + i, { w: 1.4, a: .8, over: 0 }); }
    if (0) for (let i = 0; i < 9; i++) { const a = -2.9 + i * .34, r0 = 4.4 + h2(i, 3) * .8, l = 1 + h2(i, 8) * .9; S(M.pts(E, [[5.4 + Math.cos(a) * r0, -2.3 + Math.sin(a) * r0], [5.4 + Math.cos(a) * (r0 + l), -2.3 + Math.sin(a) * (r0 + l) + .2]]), 640 + i, { w: 1.2, a: .38, over: 0 }); }
    V.far = sv;
  }
  /* a hand: four primaries. o: { spread 0..1, curl (rad, + closes toward the palm), press 0..1 (flattening
     against something), det } wrist (wx,wy) and direction are in the space of matrix m. */
  /* one primary as a bending feather: base at the origin, pointing +x. Its centreline turns through `curve`
     radians along its length (more toward the tip, so curl reads as a feather bending, not a stick rotating).
     Slim at the base, broadest past the middle, a round tip. Returns { P: outline, C: centreline }. */
  function feather(len, w0, w1, curve) {
    const n = 12, C = [[0, 0]]; let x = 0, y = 0, a = 0;
    for (let k = 1; k <= n; k++) { const u = (k - .5) / n; a = curve * (u * u * .6 + u * .4) * 1.15; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; C.push([x, y]); }
    const A = [], B = [];
    for (let k = 0; k <= n; k++) {
      const u = k / n, q = C[Math.max(0, k - 1)], r = C[Math.min(n, k + 1)]; let tx = r[0] - q[0], ty = r[1] - q[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const hw = .5 * (u < .62 ? lerp(w0, w1, Math.pow(u / .62, .8)) : w1 * Math.sqrt(Math.max(0, 1 - Math.pow((u - .62) / .38, 2.2))));
      A.push([C[k][0] - ty * hw, C[k][1] + tx * hw]); B.push([C[k][0] + ty * hw, C[k][1] - tx * hw]);
    }
    return { P: A.concat(B.reverse()), C };
  }
  /* the wingtip as a hand: four long primaries overlapping like a spread fan, relaxed and open by default, and
     two or three short coverts lying over their bases, tapering back into the forearm (pencil arcs, no discs).
     o: { spread 0..1, curl (each feather bends along its length; + toward the palm side), press 0..1 (flattens
     the curve and fans the feathers), lift:[4] per feather leaving a surface, fbend/bend (rest curve), sil } */
  function drawHand(m, wx, wy, dir, o) {
    o = o || {}; const sp = o.spread == null ? .5 : o.spread, curl = o.curl || 0, press = o.press || 0, lens = [15, 17.5, 18, 16.2];
    const px = -Math.sin(dir), py = Math.cos(dir), cx = Math.cos(dir), cy = Math.sin(dir);
    const sil = o.sil, lift = o.lift || null, rest = o.bend == null ? .12 : o.bend;
    for (let k = 3; k >= 0; k--) {
      const i = k, lf = lift ? (lift[i] || 0) : 0, pr = press * (1 - lf);
      const a = dir + (i - 1.5) * (.13 + sp * .2 + pr * .13) + curl * (.04 + i * .03) + lf * .06 + (o.fa ? o.fa[i] || 0 : 0);   // o.fa / o.fl: one feather's own angle and length (a stroke, a reach)
      const len = lens[i] * (1 - lf * .07) * (o.fl ? o.fl[i] || 1 : 1), curve = (rest + curl * (1 + i * .12)) * (1 - pr * .75) - pr * (.16 + i * .03) + lf * .26;   // pressed feathers bow back against the surface; a lifting one curls up off it
      const bx = wx + px * (i - 1.5) * 1.5 - cx * Math.abs(i - 1.2) * .8, by = wy + py * (i - 1.5) * 1.5 - cy * Math.abs(i - 1.2) * .8;
      const h = sil ? sil.h + lf * (sil.lh || 3) : 0, fm = M.trs(sil ? M.mul(m, M.tr(sil.off[0] * h, sil.off[1] * h)) : m, bx, by, a, 1);
      const F = feather(len, 2.4, 4.5 * (1 + pr * .18), curve), P = M.pts(fm, F.P);
      if (sil) { K.trace(X, P); X.globalAlpha = sil.a; X.fillStyle = sil.col; X.fill(); X.globalAlpha = 1; continue; }
      paint(P, 'feather', 'featherSh', 60 + i, 1.1); O(P, 60 + i, { w: 2 });
      if (V.det > .12 || V.s > 6) {
        S(M.pts(fm, F.C.slice(1, 11)), 70 + i, { w: 1.15, a: .42, over: 0 });     // the shaft
        if (V.det > .45) for (let b = 0; b < 5; b++) { const c0 = F.C[3 + b * 2], c1 = F.C[4 + b * 2], sg = b % 2 ? 1 : -1; S(M.pts(fm, [[c0[0], c0[1]], [c1[0] + .4, c1[1] + sg * 1.6]]), 80 + i * 9 + b, { w: .9, a: .26, over: 0 }); }
      }
    }
    // coverts: short feathers lying over the primaries' bases, their roots running back up the forearm
    for (let j = 0; j < 3; j++) {
      const back = 4.2 + j * 2.6, cl = 8.4 - j * 1.6, a = dir + (j - 1) * .1 + curl * .05;
      let base = M.trs(m, wx - cx * back + px * (1 - j) * 1.1, wy - cy * back + py * (1 - j) * 1.1, a, 1);
      if (sil) base = M.trs(M.mul(m, M.tr(sil.off[0] * sil.h * 1.4, sil.off[1] * sil.h * 1.4)), wx - cx * back + px * (1 - j) * 1.1, wy - cy * back + py * (1 - j) * 1.1, a, 1);
      const F = feather(cl, 3.4, 4.6, .1 + curl * .3), P = M.pts(base, F.P);
      if (sil) { K.trace(X, P); X.globalAlpha = sil.a; X.fillStyle = sil.col; X.fill(); X.globalAlpha = 1; continue; }
      paint(P, 'feather', 'featherSh', 66 + j, .6);
      const half = F.P.length >> 1; S(M.pts(base, F.P.slice(half - 4, F.P.length - 1)), 66 + j, { w: 1.6, a: .8, over: 1 });   // only the free edge and tip: they melt into the arm
    }
  }
  R.hand = function (ctx, view, wx, wy, dir, o) { begin(ctx, view); drawHand(V.M, wx, wy, dir, o); end(); };
  /* the soft shadow a hand casts on a surface just under it. o as for R.hand plus h (height above the surface,
     units), lift (per feather). Shadow falls away from view.light; three passes give it a soft edge. */
  R.handShadow = function (ctx, view, wx, wy, dir, o) {
    begin(ctx, view); const L = V.light, off = o.off || [-L[0] * .9, -L[1] * .9], h = Math.max(.15, o.h || 0), col = css(tone(C('featherDk'), -.55)), sp = .5 + h * .09;
    for (let k = 0; k < 3; k++) { const s = (k - 1) * sp; drawHand(V.M, wx + s * .5, wy + s * .7, dir, Object.assign({}, o, { sil: { h, off, a: (o.a || .16) * (k === 1 ? 1 : .7) / (1 + h * .08), col, lh: 3 } })); }
    end();
  };
  // a whole wing-arm from an explicit shoulder: w = { sh:[x,y], tx, ty, bend (elbow side), hand, spread, curl, press, lag, lift:[4], fbend (feather curve) } in view units
  R.wing = function (ctx, view, w) { begin(ctx, view); drawArm({ root: V.M, p: { x: 0, y: 0, body: 0 } }, Object.assign({ mode: 'reach' }, w), false); end(); };
  function drawArm(sk, w, far) {
    const p = sk.p; V.far = far ? 1 : 0;
    if (!w || w.mode !== 'reach') {
      if (!far) { // folded wing lying along the body
        const P = M.pts(sk.B, crom([[12, -9], [2, -12.5], [-12, -9.5], [-26, -1], [-34, 7.5], [-22, 9.5], [-8, 10.5], [6, 6.5], [13, -1]], 6, true));
        paint(P, 'feather', 'featherSh', 90, 2.4); O(P, 90, { w: 2.4, parts: 3 });
        S(M.pts(sk.B, crom([[8, 2], [-6, 5.5], [-20, 5.5], [-30, 6.5]], 5)), 91, { w: 1.5, a: .6 }); S(M.pts(sk.B, crom([[4, -3], [-10, -1], [-22, 1.5]], 5)), 92, { w: 1.3, a: .5 });
      }
      V.far = 0; return;
    }
    const sh = w.sh ? [w.sh[0] - p.x, w.sh[1] - p.y] : rot(far ? 13 : 11, -7, p.body), k = ik(sh[0], sh[1], w.tx - p.x, w.ty - p.y, 19, 19, w.bend == null ? 1 : w.bend);
    const fa = Math.atan2(k.ty - k.ey, k.tx - k.ex), under = fa + (Math.cos(fa) >= 0 ? 1 : -1) * Math.PI / 2, lag = w.lag || 0;
    // coverts hanging under the forearm: they drag behind every move
    for (let i = 0; i < 4; i++) { const t = .12 + i * .25, bx = lerp(k.ex, k.tx, t), by = lerp(k.ey, k.ty, t), m = M.trs(sk.root, bx, by, under + (Math.cos(fa) >= 0 ? 1 : -1) * (.5 - i * .1) + lag, 1), P = M.pts(m, leaf(9.5 - i * 1.1, 4.4, .1)); paint(P, 'feather', 'featherSh', 100 + i, .9); O(P, 100 + i, { w: 1.7 }); }
    // the arm: a soft elbow (filleted, never a hinge), thick where it grows out of the body, tapering to the wrist.
    // The shoulder end is painted but not outlined, so the wing grows out of the body instead of being pinned on.
    const L = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], S0 = [sh[0], sh[1]], El = [k.ex, k.ey], Wr = [k.tx, k.ty];
    const Cn = crom([S0, L(S0, El, .5), L(S0, El, .84), L(El, Wr, .16), L(El, Wr, .55), Wr], 4), nC = Cn.length, A = [], B = [];
    for (let i = 0; i < nC; i++) { const a = Cn[i > 0 ? i - 1 : 0], b = Cn[i < nC - 1 ? i + 1 : nC - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const u = i / (nC - 1), wd = (u < .45 ? lerp(12.5, 8.6, Math.pow(u / .45, .7)) : lerp(8.6, 5.4, (u - .45) / .55)) * .5; A.push([Cn[i][0] - ty * wd, Cn[i][1] + tx * wd]); B.push([Cn[i][0] + ty * wd, Cn[i][1] - tx * wd]); }
    const cap = []; { const a0 = Math.atan2(A[0][1] - Cn[0][1], A[0][0] - Cn[0][0]); for (let i = 1; i < 8; i++) { const a = a0 + Math.PI * i / 8; cap.push([Cn[0][0] + Math.cos(a) * 6.25, Cn[0][1] + Math.sin(a) * 6.25]); } }
    const P = M.pts(sk.root, A.concat(B.slice().reverse(), cap.reverse()));
    paint(P, 'feather', 'featherSh', 95, 1.6);
    S(M.pts(sk.root, A.slice(3)), 95 * 3, { w: 2.4, g: 1 }); S(M.pts(sk.root, B.slice(5)), 95 * 3 + 1, { w: 2.2 });
    if (V.det > .1 || V.s > 3) S(M.pts(sk.root, crom([L(El, Wr, .1), L(El, Wr, .5), L(El, Wr, .85)], 3).map((q, i, a) => [q[0] + (B[0][0] - A[0][0]) * .06, q[1] + (B[0][1] - A[0][1]) * .06])), 96, { w: 1.3, a: .45, over: 0 });
    drawHand(sk.root, k.tx, k.ty, fa + (w.hand || 0), Object.assign({}, w, { bend: w.fbend }));   // w.bend is the elbow; the feathers' own curve is w.fbend
    V.far = 0;
  }
  /* a webbed foot, ankle at the origin, toes toward +x. Three long toes fan out with the web scalloped between
     them, a small hind toe behind; spread 0 (toes together, foot lifted) .. 1 (splayed, weight on it). */
  function drawFoot(fm, spread) {
    const sp = .6 + spread * .8, tips = [[12.4, -1.2 - 1.3 * sp], [14.2, .5], [12.2, 1.9 + 1.5 * sp]];
    const mid = (a, b) => [lerp(a[0], b[0], .5) - 2.6, lerp(a[1], b[1], .5)];
    const F = M.pts(fm, crom([[-1.8, -1.1], [2.4, -2.5], [7.5, -2.2 - .6 * sp], tips[0], mid(tips[0], tips[1]), tips[1], mid(tips[1], tips[2]), tips[2], [6.4, 3.1 + .5 * sp], [1, 2.8], [-2, 1.4]], 4, true));
    paint(F, 'leg', 'legSh', 111, .7); O(F, 111, { w: 2 });
    if (V.det > .08 || V.s > 3) for (let i = 0; i < 3; i++) { const t = tips[i]; S(M.pts(fm, crom([[2.2, .3], [t[0] * .55, t[1] * .45 + .3], [t[0] - .6, t[1]]], 3)), 112 + i * 7, { w: 1.15, a: .5, over: 0 }); }
    const hm = M.trs(fm, -1.2, 1.4, 2.5, 1), Hh = M.pts(hm, leaf(3.6, 2, .1, true)); paint(Hh, 'leg', 'legSh', 119, .4); S(Hh.slice(1, 14), 119, { w: 1.5, over: 0 });
    disc(fm, 0, 0, 2.1, C('legSh'), .55);
  }
  function drawLeg(sk, leg, far) {
    const p = sk.p; V.far = far ? 1 : 0;
    const hip = rot(far ? 1 : -1, 12, p.body), k = ik(hip[0], hip[1], leg.tx - p.x, leg.ty - p.y, 22, 24, leg.bend == null ? -1 : leg.bend);
    /* the leg changes shape, not just angle: leg.bunch 0..1 (knee up: the thigh shortens and thickens), leg.load 0..1
       (weight through it: the shank swells, the joint bulges) */
    const bu = leg.bunch || 0, ld = leg.load || 0, Cn = crom([[hip[0], hip[1]], [k.ex, k.ey], [k.tx, k.ty]], 5), nC = Cn.length, A = [], B = [];
    for (let i = 0; i < nC; i++) { const a = Cn[i > 0 ? i - 1 : 0], b = Cn[i < nC - 1 ? i + 1 : nC - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const u = i / (nC - 1), w = (u < .5 ? lerp(5.4 * (1 + .2 * bu), 3.9 + .5 * ld, u / .5) : lerp(3.9 + .5 * ld, 2.8, (u - .5) / .5) + Math.sin((u - .5) / .5 * Math.PI) * 1.1 * ld) * .5;
      A.push([Cn[i][0] - ty * w, Cn[i][1] + tx * w]); B.push([Cn[i][0] + ty * w, Cn[i][1] - tx * w]); }
    const P = M.pts(sk.root, A.concat(B.reverse()));
    paint(P, 'leg', 'legSh', 110, .8); O(P, 110, { w: 2 });
    drawFoot(M.trs(sk.root, k.tx, k.ty, leg.foot || 0, 1), leg.spread == null ? .5 : leg.spread);
    if (!far) { const th = Math.atan2(k.ey - hip[1], k.ex - hip[0]), m = M.trs(sk.root, hip[0] - Math.cos(th) * 3, hip[1] - Math.sin(th) * 3, th, 1), tl = 15 * (1 - .26 * bu), T = M.pts(m, leaf(tl, 11 * (1 + .3 * bu), 0)); paint(T, 'feather', 'featherSh', 113, 1.2); S(T.slice(2, 16), 113, { w: 2.4 }); if (V.s > 2) for (let j = 0; j < 3 + Math.round(bu); j++) { const g = tl / 15 * (1 - .12 * bu); S(M.pts(m, crom([[(4 + j * 3.4) * g, -2.6 + j * .8], [(6 + j * 3.4) * g, .2 + j * .6 + bu * .6], [(5.2 + j * 3.4) * g, 2.8 + bu * .4]], 3)), 116 + j, { w: 1.2, a: .5, over: 0 }); } }   // trouser feathers bunch as the knee comes up   // feather trouser
    V.far = 0;
  }

  /* ---------------- the pelican on foot ---------------- */
  R.pelican = function (ctx, view, p) {
    begin(ctx, view); const sk = solve(p);
    drawArm(sk, p.wingF, true); drawLeg(sk, p.legF, true);
    drawTail(sk); drawBody(sk); drawLeg(sk, p.legN, false);
    drawNeck(sk); drawScarf(sk); drawHead(sk); drawArm(sk, p.wingN, false);
    end();
  };
  // head alone (for the close-ups: same drawing, more paper)
  R.head = function (ctx, view, p) { begin(ctx, view); const sk = solve(p); drawNeck(sk); drawScarf(sk); drawHead(sk); end(); };

  /* ---------------- the bicycle ----------------
     origin: the ground under the bottom bracket. bp: { wheel, crank (rad), steer -1..1, kick 0..1,
     brake 0..1 (lever), pitch (rad, nose down), tag (rad, swing of the stitched tag), bag (rad, swing of the saddlebag) } */
  const BK = R.BK = { R: 22, rear: [-30, -22], front: [36, -22], bb: [0, -19], seat: [-8, -49], saddle: [-9, -55.5], headTop: [24, -52], headBot: [27, -42], stemTop: [23, -61], grip: [13.5, -63], crank: 8.5, ring: 6.5, cog: 2.8, kick: [-7, -17], seatPos: [-6, -72] };
  R.pedal = function (crank, far) { const a = crank + (far ? Math.PI : 0); return [BK.bb[0] + Math.cos(a) * BK.crank, BK.bb[1] + Math.sin(a) * BK.crank]; };
  /* the crank as a rider shows it: identical to PEL.ride.crank while he drives; when he coasts, he lets the
     freewheel take the cranks to level (nearest of 0 / PI) over a beat, and the offset is wound back in as he
     starts to pedal again. Pure function of t; the wheel and the drive are untouched. */
  R.crankShown = function (t) {
    const ride = PEL.ride, P = PEL.T.pedalOn, PI = Math.PI;
    const lev = c => Math.round(c / PI) * PI - c;
    let a = 0; // start of the coast that precedes / contains t
    for (let i = 0; i < P.length; i++) {
      if (t < P[i][0]) { const c0 = ride.crank(a); return ride.crank(t) + lev(c0) * (a === 0 ? 1 : smooth(a, a + .45, t)); }
      if (t < P[i][1]) { const c0 = ride.crank(a), b = P[i][0]; return ride.crank(t) + lev(c0) * (1 - smooth(b, b + .5, t)); }
      a = P[i][1];
    }
    const c0 = ride.crank(a); return ride.crank(t) + lev(c0) * smooth(a, a + .45, t);
  };
  function bikeM(bp) { const pm = M.mul(M.tr(BK.front[0], 0), M.mul(M.rot(bp.pitch || 0), M.tr(-BK.front[0], 0))); return M.mul(V.M, pm); }
  function ringPts(cx, cy, r, seed) { const o = [], n = 44; for (let i = 0; i <= n + 3; i++) { const a = i / n * TAU + h2(seed, 1) * 6, rr = r * (1 + .012 * Math.sin(a * 2 + seed) + .008 * Math.sin(a * 5 + seed * 3)); o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; }
  function tubeLine(m, a, b, w, col, seed) { const P = M.pts(m, tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], w, w)); paint(P, col, col + 'Sh', seed, w * .32); O(P, seed, { w: 1.9 }); }
  // a point on the wheel at absolute angle phi and radius rr. shape: { n: superellipse power (2 round, 5 nearly square), ax: squash }
  function wpt(shape, ang, phi, rr) { if (!shape) return [Math.cos(phi) * rr, Math.sin(phi) * rr]; const e = 2 / (shape.n || 2), c = Math.cos(phi - ang), s = Math.sin(phi - ang), x = Math.sign(c) * Math.pow(Math.abs(c), e) * rr, y = Math.sign(s) * Math.pow(Math.abs(s), e) * rr * (shape.ax || 1), ca = Math.cos(ang), sa = Math.sin(ang); return [x * ca - y * sa, x * sa + y * ca]; }
  function wring(shape, ang, rr, seed, extra) { const o = [], n = 48, a0 = h2(seed, 1) * 6; for (let i = 0; i <= n + (extra || 0); i++) { const a = i / n * TAU + a0, k = 1 + .012 * Math.sin(a * 2 + seed) + .008 * Math.sin(a * 5 + seed * 3); o.push(wpt(shape, ang, a, rr * k)); } return o; }
  function drawWheel(m, c, ang, seed, sx, shape) {
    const Wm = M.trs(m, c[0], c[1], 0, sx == null ? 1 : sx, 1), Rr = BK.R;
    const outer = M.pts(Wm, wring(shape, ang, Rr, 0, 0)), inner = M.pts(Wm, wring(shape, ang, Rr - 2.9, 0, 0));
    { const o2 = K.warpPts(outer), i2 = K.warpPts(inner); X.beginPath(); X.moveTo(o2[0][0], o2[0][1]); for (let i = 1; i < o2.length; i++) X.lineTo(o2[i][0], o2[i][1]); X.closePath();
    X.moveTo(i2[0][0], i2[0][1]); for (let i = 1; i < i2.length; i++) X.lineTo(i2[i][0], i2[i][1]); X.closePath(); }
    X.fillStyle = css(C('tyre')); X.fill('evenodd');
    const sn = V.s < 1.2 ? 6 : 12;
    // spokes: clearly drawn (darker and heavier as the wheel gets bigger) so a strip of drawings shows them turn
    const spc = PEL.mix(C('metalSh'), ink(), .45), spw = clamp(1.1 + V.s * .12, 1.1, 3.2);
    for (let i = 0; i < sn; i++) { const a = ang + i / sn * TAU + (i % 2 ? .1 : -.1); K.line(X, M.pts(Wm, [[Math.cos(a + .5) * 1.8, Math.sin(a + .5) * 1.8], wpt(shape, ang, a, Rr - 3.4)]), { seed: seed + i, w: spw, col: spc, a: .95, over: 0, t0: .05, t1: .05, wob: .3 }); }
    // a pale chalk scuff on the tyre: the one mark the eye can follow round
    K.line(X, M.pts(Wm, wring(shape, ang, Rr - 3.4, seed + 50, 3)), { seed: seed + 50, w: 1.5, col: C('rim'), a: .9, wob: .5, step: Math.max(4, V.s * .55) });
    const rg = wring(shape, ang, Rr, seed + 60, 3);
    K.line(X, M.pts(Wm, rg.slice(0, 29)), { seed: seed + 60, w: 2.3, col: ink(), wob: .6, step: Math.max(4, V.s * .55) });
    K.line(X, M.pts(Wm, rg.slice(25)), { seed: seed + 61, w: 2.3, col: ink(), wob: .6, step: Math.max(4, V.s * .55) });
    { const sc = []; for (let k = 0; k <= 8; k++) sc.push(wpt(shape, ang, ang + 2.5 + k * .07, Rr - 1.45)); K.line(X, M.pts(Wm, sc), { seed: seed + 90, w: 5, col: tone(C('tyre'), .78), a: .95, over: 0, t0: .25, t1: .25, wob: .4 }); }
    const va = ang + 1.3; K.line(X, M.pts(Wm, [wpt(shape, ang, va, Rr - 3.2), wpt(shape, ang, va, Rr - 6.4)]), { seed: seed + 70, w: 2.2, col: ink(), over: 0, t0: .05, t1: .05 });   // valve: lets the eye see the wheel roll
    disc(Wm, 0, 0, 2.1, C('metalSh')); K.line(X, M.pts(Wm, arc(0, 0, 2.1, 2.1, 0, TAU, 12)), { seed: seed + 80, w: 1.4, col: ink(), over: 0 });
  }
  function drawBikeFar(m, bp) {
    V.far = 1; const pd = R.pedal(bp.crank || 0, true);
    S(M.pts(m, [BK.bb, pd]), 200, { w: 2.6, over: 0, t0: .05, t1: .05 });
    S(M.pts(m, [[pd[0] - 3.4, pd[1]], [pd[0] + 3.4, pd[1]]]), 201, { w: 3.2, over: 0, t0: .05, t1: .05 });
    V.far = 0;
  }
  function drawBikeMain(m, bp) {
    const st = bp.steer || 0, fsx = Math.cos(st * 1.1);
    // fenders
    K.line(X, M.pts(m, arc(BK.rear[0], BK.rear[1], 24.6, 24.6, -3.0, -.35, 22)), { seed: 210, w: 3.2, col: C('frameSh'), a: 1, wob: .5 });
    K.line(X, M.pts(m, arc(BK.front[0], BK.front[1], 24.6 * fsx, 24.6, -2.5, -.55, 20)), { seed: 211, w: 3.2, col: C('frameSh'), a: 1, wob: .5 });
    drawWheel(m, BK.rear, bp.wheel || 0, 220, 1, bp.rearShape); drawWheel(m, BK.front, (bp.wheel2 == null ? (bp.wheel || 0) + .7 : bp.wheel2), 240, fsx, bp.frontShape);
    // kickstand
    const ka = lerp(Math.PI - .12, 1.8, bp.kick || 0), ke = [BK.kick[0] + Math.cos(ka) * 17.4, BK.kick[1] + Math.sin(ka) * 17.4];
    K.line(X, M.pts(m, [BK.kick, ke]), { seed: 262, w: 2.4, col: ink(), over: 0, t0: .05, t1: .08 });
    // rack
    S(M.pts(m, [[-39, -47], [-12, -48.5]]), 263, { w: 2.2 }); S(M.pts(m, [[-36, -47], BK.rear]), 264, { w: 1.7, a: .8 });
    // frame
    tubeLine(m, BK.bb, BK.rear, 2.2, 'frame', 270); tubeLine(m, BK.seat, BK.rear, 2, 'frame', 271);
    tubeLine(m, BK.bb, [BK.seat[0] - .6, BK.seat[1] - 4], 2.8, 'frame', 272); tubeLine(m, BK.seat, BK.headTop, 2.8, 'frame', 273);
    tubeLine(m, [BK.headBot[0] - .6, BK.headBot[1] - 2.5], BK.bb, 3, 'frame', 274);
    const fk = M.pts(m, tube(crom([BK.headBot, [30.2, -33], [33.4, -26], BK.front], 4), 2.6, 1.9)); paint(fk, 'frame', 'frameSh', 275, .8); O(fk, 275, { w: 1.9 });
    tubeLine(m, [BK.headTop[0] - .3, BK.headTop[1] - 1.5], [BK.headBot[0] + .2, BK.headBot[1] + 1], 3.6, 'frame', 276);
    // brake caliper on the fork crown
    S(M.pts(m, [[28.6, -44.6], [31.4, -45.6], [33, -43.4]]), 277, { w: 1.8 });
    // seat post + saddle
    S(M.pts(m, [[BK.seat[0] - .6, BK.seat[1] - 3], [BK.saddle[0], BK.saddle[1] + 1.4]]), 278, { w: 2.2, col: C('metalSh'), over: 0 });
    const sd = M.pts(m, crom([[-17.4, -55.6], [-10, -57.4], [-2, -55.8], [-1.2, -54.2], [-8.6, -53.2], [-16.6, -53]], 5, true)); paint(sd, 'leather', 'leatherSh', 279, .9); O(sd, 279, { w: 2 });
    // stem, bars, grip, brake lever (they turn with the front wheel)
    const hb = M.mul(m, M.mul(M.tr(BK.headTop[0], 0), M.mul(M.sc(lerp(1, .55, Math.abs(st))), M.tr(-BK.headTop[0], 0)))), sy = -st * 2.2;
    S(M.pts(hb, [BK.headTop, BK.stemTop]), 280, { w: 2.4, col: C('metalSh'), over: 0 });
    S(M.pts(hb, crom([BK.stemTop, [21, -64.6 + sy], [17, -64.2 + sy], [12, -62.4 + sy]], 5)), 281, { w: 2.5, col: C('metalSh') });
    const lv = bp.brake || 0; S(M.pts(hb, [[16.4, -62.2 + sy], [12.6 + lv * .6, -59.4 + sy - lv * 1.8], [9.4 + lv * .8, -58.6 + sy - lv * 2.4]]), 283, { w: 1.7 });
    S(M.pts(hb, [[17.4, -64 + sy], [11.4, -62.2 + sy]]), 282, { w: 4.6, col: ink(), over: 0, t0: .04, t1: .04 });
    // chainring, cog and chain: the dashes travel when the pedals drive
    const cr = bp.crank || 0;
    K.line(X, M.pts(m, ringPts(BK.bb[0], BK.bb[1], BK.ring, 290)), { seed: 290, w: 1.9, col: ink(), wob: .4 });
    for (let i = 0; i < 4; i++) { const a = cr + i * TAU / 4; K.line(X, M.pts(m, [[BK.bb[0] + Math.cos(a) * 1.4, BK.bb[1] + Math.sin(a) * 1.4], [BK.bb[0] + Math.cos(a) * (BK.ring - .8), BK.bb[1] + Math.sin(a) * (BK.ring - .8)]]), { seed: 291 + i, w: 1.5, col: ink(), a: .8, over: 0, t0: .05, t1: .05 }); }
    K.line(X, M.pts(m, ringPts(BK.rear[0], BK.rear[1], BK.cog, 296)), { seed: 296, w: 1.6, col: ink(), wob: .3 });
    const top0 = [BK.bb[0] - .4, BK.bb[1] - BK.ring], top1 = [BK.rear[0] + .2, BK.rear[1] - BK.cog], bot0 = [BK.bb[0] - .4, BK.bb[1] + BK.ring], bot1 = [BK.rear[0] + .2, BK.rear[1] + BK.cog];
    if (V.s > 4.5) {
      const ph = ((cr * BK.ring / 3.2) % 1 + 1) % 1, nL = 9;
      for (let i = 0; i < nL; i++) { const u0 = (i + ph) / nL, u1 = u0 + .55 / nL; if (u1 <= 1) K.line(X, M.pts(m, [[lerp(top1[0], top0[0], u0), lerp(top1[1], top0[1], u0)], [lerp(top1[0], top0[0], u1), lerp(top1[1], top0[1], u1)]]), { seed: 400 + i, w: 2, col: ink(), over: 0, t0: .1, t1: .1, wob: .2 });
        const v0 = (i + 1 - ph) / nL, v1 = v0 + .55 / nL; if (v1 <= 1) K.line(X, M.pts(m, [[lerp(bot1[0], bot0[0], v0), lerp(bot1[1], bot0[1], v0)], [lerp(bot1[0], bot0[0], v1), lerp(bot1[1], bot0[1], v1)]]), { seed: 420 + i, w: 2, col: ink(), over: 0, t0: .1, t1: .1, wob: .2 }); }
    } else { S(M.pts(m, [top0, top1]), 297, { w: 1.5, over: 0 }); S(M.pts(m, [bot0, bot1]), 298, { w: 1.5, over: 0 }); }
  }
  function drawBikeNear(m, bp) {
    const pd = R.pedal(bp.crank || 0, false);
    S(M.pts(m, [BK.bb, pd]), 300, { w: 2.8, over: 0, t0: .05, t1: .05 });
    S(M.pts(m, [[pd[0] - 3.6, pd[1]], [pd[0] + 3.6, pd[1]]]), 301, { w: 3.6, over: 0, t0: .05, t1: .05 });
  }
  function drawBag(m0, bp) {
    // bp.bag: swing of the saddlebag about the strap on the rack (rad, + = bottom swings back)
    const m = bp.bag ? M.mul(m0, M.mul(M.tr(-30, -47), M.mul(M.rot(bp.bag), M.tr(30, 47)))) : m0;
    if (bp.bag) S(M.pts(m0, [[-37, -47.6], [-23, -47.9]]), 309, { w: 2.2, over: 0 });
    const bag = M.pts(m, crom([[-40, -46], [-30, -46.6], [-21, -46.4], [-20.4, -37], [-21, -29], [-30, -27.6], [-39.4, -28.4], [-40.4, -37]], 4, true));
    paint(bag, 'bag', 'bagSh', 310, 1.6); O(bag, 310, { w: 2.2, parts: 3 });
    const flap = M.pts(m, crom([[-40.6, -46.6], [-30, -47.4], [-20.4, -47], [-20.8, -40], [-30, -37.4], [-40.2, -40]], 4, true));
    paint(flap, 'leather', 'leatherSh', 311, 1); O(flap, 311, { w: 2 });
    S(M.pts(m, [[-30, -38], [-30, -33.6]]), 312, { w: 2.4, over: 0 });
    // the stitched tag
    const tm = M.trs(m, -23.4, -38.6, .12 + (bp.tag || 0), 1);
    S(M.pts(tm, [[0, 0], [.6, 2.4]]), 313, { w: 1, a: .7, over: 0 });
    const tg = M.pts(tm, [[-4.6, 2.4], [5.4, 2.2], [5.6, 7.6], [-4.4, 7.8]]); paint(tg, 'tag', null, 314, 0); O(tg, 314, { w: 1.5 });
    if (V.s > 5) {
      K.text(X, 'fable 5.2', -3.7, 6.3, 2.5, { M: tm, col: ink(), w: Math.max(1.1, V.s * .13), seed: 5, wob: .25 });
      for (let i = 0; i < 9; i++) { const u = i / 9; K.line(X, M.pts(tm, [[-4 + u * 9, 2.9], [-3.5 + u * 9, 2.95]]), { seed: 320 + i, w: 1, col: C('scarfSh'), a: .6, over: 0, t0: .1, t1: .1 }); }
    } else if (V.s > 1.6) S(M.pts(tm, [[-3.4, 5.2], [-1, 4.8], [1, 5.4], [4.2, 5]]), 315, { w: 1, a: .7, over: 0 });
  }
  R.bike = function (ctx, view, bp, layer) { begin(ctx, view); const m = bikeM(bp); if (!layer || layer === 'far') drawBikeFar(m, bp); if (!layer || layer === 'main') drawBikeMain(m, bp); if (!layer || layer === 'near') { drawBikeNear(m, bp); drawBag(m, bp); } end(); };

  /* parts, for building other characters out of the same drawing (use between P.begin and P.end) */
  R.P = { begin, end, solve, C, ink, S, O, paint, disc, rot, leaf, tube, ik, wpt, drawFoot, headTurn, drawEyeSet, drawTail, drawBody, drawNeck, drawScarf, drawHead, drawBill, drawEye, drawHand, drawArm, drawLeg, drawWheel, drawBikeFar, drawBikeMain, drawBikeNear, drawBag, bikeM, view: () => V, ctx: () => X };

  /* ---------------- rider and bicycle together ----------------
     p.x/p.y are in bicycle space (default: seated). Hands default to the grips and feet to the pedals. */
  R.ridePose = function () { const p = R.pose(); p.x = BK.seatPos[0]; p.y = BK.seatPos[1]; p.wingN = { mode: 'grip' }; p.wingF = { mode: 'grip' }; p.legN = { mode: 'pedal' }; p.legF = { mode: 'pedal' }; p.scarfFlow = { wind: .7, phase: 0, lift: 0 }; return p; };
  R.rider = function (ctx, view, p, bp) {
    begin(ctx, view); const m = bikeM(bp); V.M = m; const sk = solve(p);
    const st = bp.steer || 0, sy = -st * 2.2, gx = BK.headTop[0] + (BK.grip[0] - BK.headTop[0]) * lerp(1, .55, Math.abs(st));
    const grip = (w, far) => (w && w.mode === 'grip') ? { mode: 'reach', tx: gx + (far ? 1.6 : 0), ty: BK.grip[1] + sy - (far ? 1 : 0), bend: 1, hand: .5, spread: .12, curl: .9, press: w.press || 0, lag: w.lag || 0 } : w;
    const foot = (l, far) => { if (l && l.mode === 'pedal') { const pd = R.pedal(bp.crank || 0, far); return { tx: pd[0] - 4, ty: pd[1] - 2.6, foot: .12 + Math.sin((bp.crank || 0) + (far ? Math.PI : 0)) * (l.ankleAmp == null ? .18 : l.ankleAmp) + (l.ankle || 0), spread: l.spread, bunch: l.bunch, load: l.load }; } return l; };   // l.ankle / l.ankleAmp: the rider's ankle through the stroke
    drawBikeFar(m, bp); drawLeg(sk, foot(p.legF, true), true); drawArm(sk, grip(p.wingF, true), true);
    drawBikeMain(m, bp);
    drawTail(sk); drawBody(sk); drawNeck(sk); drawScarf(sk); if (!p.noHead) drawHead(sk);   // p.noHead: the head is out of frame (saves the eye's detail)
    drawBag(m, bp); drawBikeNear(m, bp);
    drawLeg(sk, foot(p.legN, false), false); drawArm(sk, grip(p.wingN, false), false);
    V.M = view.M; end();
  };
})();
