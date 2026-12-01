/* 35-fx.js : effects and atmosphere. Everything that moves and is not a character (wind in the grass,
   washing, water, dust, light through leaves, the bell, the stopwatch hand, gulls, pencil dust, seed
   fluff), the bleach of the fall, and the last pass over every frame (paper grain, exposure flicker,
   a painted vignette). Effects-owned.
   Pure function of time: seeded noise only. Natural things move on twos (f.tq); things locked to the
   camera's travel use the camera they are given (on ones). Marks come from PEL.STAGE, overridden by
   PEL.bg.sets[set].marks when a painter exports them. */
'use strict';
(function () {
  const { K, M, clamp, lerp, smooth, key, h2, n1, rng, css, rgb, mix, tone, crom, arc, TAU } = PEL;
  const T = PEL.T, ST = PEL.STAGE, W = PEL.W, H = PEL.H;
  const FX = PEL.fx = {};
  const SH = {};                       // SH[shotId] = { back(ctx,f,cam), mid(...), front(...) }

  /* ---------------- small helpers ---------------- */
  const setOf = id => PEL.bg && PEL.bg.sets ? PEL.bg.sets[(ST[id] || {}).set] : null;
  const marks = id => { const s = setOf(id); return (s && s.marks) || {}; };
  function layerD(id, re, d) { const s = setOf(id); if (s && s.layers) for (const L of s.layers) if (L.name && re.test(L.name)) return L.d; return d; }
  function inM(ctx, m, fn) { ctx.save(); ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]); try { fn(); } finally { ctx.restore(); } }
  const gust = (t, x) => PEL.gust(t, x);
  const frac = x => x - Math.floor(x);
  // tracking shots: if the camera owner gave no camera, track the bicycle the same way the hero does
  function camOf(id, f, cam) {
    if (PEL.cam && PEL.cam[id]) return cam || { x: 960, y: 540, z: 1 };
    const st = ST[id]; if (st && st.bikeX && st.bikeScreenX != null) return { x: st.bikeX(f.t) - st.bikeScreenX + 960, y: 540, z: 1 };
    return cam || { x: 960, y: 540, z: 1 };
  }
  // world x range seen by a layer at depth d
  function viewX(cam, d, pad) { const m = PEL.camM(cam, d); return [(-(pad || 0) - m[4]) / m[0], (W + (pad || 0) - m[4]) / m[0]]; }
  // colour drained toward bone (a 0..1)
  function drained(c, a) { c = rgb(c); const L = .3 * c[0] + .59 * c[1] + .11 * c[2]; return mix(mix(c, [L, L, L], .82 * a), [242, 237, 226], .3 * a); }
  const pal4 = (p, a) => p.map(c => drained(c, a));

  /* ---------------- grass ----------------
     A blade is a tapered quad: the base stays put, the middle follows the wind a little late, the tip
     later still and with a whip (the velocity term makes it overshoot as a gust lets go and spring back).
     Blades are sorted into four tones (dark, mid, light, sheen) and each tone is one path: one fill. */
  const PALS = {
    gold: ['#6c7f42', '#a3a24c', '#d2bf5a', '#f3e6a6'],
    goldFar: ['#869a6a', '#a9b06a', '#cdc47a', '#efe8b8'],
    goldFg: ['#3f4e33', '#5a6a3c', '#7b8744', '#dccb72'],
    bleach: ['#a8a596', '#c3bead', '#dcd6c4', '#f4efe3'],
    dusk: ['#6d6852', '#938866', '#bdab7c', '#ead4b6'],
    rose: ['#3e3944', '#5b5048', '#83735a', '#d9b6a2'],
    roseFar: ['#5a4f5a', '#76665e', '#9a8670', '#dcbcae']
  };
  const BUCK = [[], [], [], []];
  function blade(b, t, o) {
    const x = b.x + (o.dx || 0), gx = o.gx == null ? x : x + o.gx, k = (o.k || .85) * b.st, dyn = o.dyn == null ? 1 : o.dyn;
    const gA = gust(t - .1 - b.lag, gx), gB = gust(t - .36 - b.lag, gx), g0 = gust(t - .03, gx);
    let tip = k * (gA + .85 * (gA - gB) - .22) + .07 * n1(t * 6 + b.ph, 3) * gA, mid = k * .42 * (g0 - .22);
    let h = b.h, sheen = 0;
    if (o.sheen) { const tb = t - b.r * .16; sheen = o.sheen(x, b.y, tb); const back = o.sheen(x, b.y, tb - .38); const wk = o.waveK || .55; tip += wk * b.st * (sheen + .7 * (sheen - back)); mid += wk * .45 * (sheen + .4 * (sheen - back)); }
    if (o.push) { const p = o.push(b); tip += p[0]; mid += p[0] * .6; h *= p[1]; }
    tip *= dyn; mid *= dyn;
    let tn = b.tone; if (sheen > .28 + .5 * b.r) tn = 3;
    BUCK[tn].push(x, b.y, h, b.w, b.l0 + mid, b.l0 + tip);
  }
  function flushBlades(ctx, cols, alpha) {
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    for (let k = 0; k < 4; k++) {
      const a = BUCK[k]; if (!a.length) continue;
      ctx.beginPath();
      for (let i = 0; i < a.length; i += 6) {
        const x = a[i], y = a[i + 1], h = a[i + 2], w = a[i + 3], a1 = a[i + 4], a2 = a[i + 5];
        const s1 = Math.sin(a1), c1 = Math.cos(a1), cx = x + s1 * h * .5, cy = y - c1 * h * .5, tx = x + Math.sin(a2) * h, ty = y - Math.cos(a2) * h;
        ctx.moveTo(x - w * .5, y);
        ctx.quadraticCurveTo(cx - c1 * w * .36, cy - s1 * w * .36, tx, ty);
        ctx.quadraticCurveTo(cx + c1 * w * .3, cy + s1 * w * .3, x + w * .5, y);
        ctx.closePath();
      }
      ctx.fillStyle = css(cols[k]); ctx.fill(); a.length = 0;
    }
    ctx.globalAlpha = 1;
  }
  function mkBlade(R, x, y, s, o) {
    const r = R(), w3 = o.tw || [.3, .45, .25];
    return { x, y, h: (o.h0 + R() * o.h1) * s, w: (o.w0 + R() * o.w1) * s, l0: (o.lean || .06) + (R() - .5) * (o.lv || .35), st: .6 + R() * .7, lag: R() * .06, ph: R() * 50, r: R(), tone: r < w3[0] ? 0 : r < w3[0] + w3[1] ? 1 : 2 };
  }
  // static field along a polyline: pts world px, s(x) scale, o: blade options + { step, jit, off:[a,b] y offsets }
  function vergeAlong(pts, sOf, o, seed) {
    const R = rng(seed), out = [], P = PEL.resample(pts, 2);
    let acc = 0;
    for (let i = 1; i < P.length; i++) {
      const sx = sOf(P[i][0]); acc += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      while (acc > o.step * sx) {
        acc -= o.step * sx * (.5 + R());
        const n = 1 + Math.floor(R() * (o.tuft || 3));
        const by = P[i][1] + lerp(o.off[0], o.off[1], R()) * sx;
        for (let j = 0; j < n; j++) out.push(mkBlade(R, P[i][0] + (R() - .5) * 6 * sx, by + (R() - .5) * 2 * sx, sx, o));
      }
    }
    out.sort((a, b) => a.y - b.y);
    return out;
  }
  // a clump: a fan of blades from one root (marks give s = 1 for a clump about 40 px tall)
  function clump(R, x, y, s, out, extra) {
    const n = 3 + Math.floor(R() * 4);
    for (let j = 0; j < n; j++) {
      const u = n > 1 ? j / (n - 1) - .5 : 0, r = R();
      out.push(Object.assign({ x: x + u * 9 * s + (R() - .5) * 3 * s, y: y + (R() - .5) * 2 * s, h: 40 * s * (.42 + .58 * R()) * (1 - .35 * Math.abs(u)), w: 3.3 * s * (.6 + .5 * R()), l0: .06 + u * .75 + (R() - .5) * .2, st: .6 + R() * .7, lag: R() * .06, ph: R() * 50, r: R(), tone: r < .3 ? 0 : r < .72 ? 1 : 2 }, extra || {}));
    }
  }
  /* grass from the painters' marks: marks.grass on marks.grassLayer, marks.grassFg on 'fg', marks.grassFar on 'land'.
     Each list keeps its layer's depth and pass, so the blades sit in the painting they grow out of. */
  const MF = new Map();
  function marksField(id) {
    const set = setOf(id); if (!set || !set.marks) return null;
    if (MF.has(set)) return MF.get(set);
    const mk = set.marks, lists = [], R = rng(31337 + (PEL.SHOTS.findIndex(s => s.id === id) || 0) * 101);
    const lay = name => (set.layers || []).find(L => L.name === name);
    for (const [k, ln] of [['grass', mk.grassLayer], ['grassFg', 'fg'], ['grassFar', 'land']]) {
      const pts = mk[k]; if (!pts || !pts.length) continue;
      const L = lay(ln) || { d: 1, pass: 'back' }, blades = [];
      const rb = Array.isArray(mk.road) && typeof mk.road[0] === 'number' ? mk.road : null;
      for (const p of pts) { if (rb && p[1] > rb[0] && p[1] < rb[1]) continue; if (id === 's18' && F18OK && k !== 'grassFg' && k !== 'grass' && !F18OK(p[0], p[1] + 14)) continue; clump(R, p[0], p[1], p[2] || 1, blades); }
      blades.sort((a, b) => a.y - b.y);
      lists.push({ key: k, d: L.d, pass: L.pass || 'back', blades });
    }
    MF.set(set, lists); return lists;
  }
  function drawMarks(ctx, cam, id, pass, t, palOf, o) {
    const lists = marksField(id); if (!lists) return;
    for (const l of lists) {
      if (l.pass !== pass) continue;
      inM(ctx, PEL.camM(cam, l.d), () => { for (const b of l.blades) blade(b, t, o || {}); flushBlades(ctx, palOf(l.key)); });
    }
  }
  function markGlints(ctx, cam, id, t, col, n, a, big) {
    const g = marks(id).glint; if (!g) return;
    inM(ctx, PEL.camM(cam, layerD(id, /^sea$/, .15)), () => glints(ctx, { x0: g.x0, x1: g.x1, y0: g.y0, y1: g.y1, cx: g.cx, spread: Math.min(900, (g.x1 - g.x0) * .8), n: n || 50, seed: 300 + id.charCodeAt(2), col, len: big ? 30 : 12, w: big ? 1.6 : 1, pf: big ? .6 : 1, a: a || .8 }, t));
  }
  const MPAL = {
    s10: ['#a9a593', '#c3bea8', '#dcd5b6', '#f4eedb'], s13: ['#606c5c', '#788570', '#a2a985', '#e2d4b0'], s15: ['#45444a', '#595b53', '#7d7b66', '#d4bc9c'],
    s17: ['#3a3546', '#524c5c', '#6a6064', '#c4a690'], s18fg: ['#3d3849', '#55505c', '#6e6462', '#c9ab92'], s18land: ['#544e5c', '#787060', '#a5957a', '#dcb2a2']
  };

  // tracking rows: blades hashed by world cell so the verge streams past for any camera x
  function trackRow(ctx, f, cam, row, cols, t, extra) {
    const m = PEL.camM(cam, row.d), xr = viewX(cam, row.d, 140), st = row.step;
    const R0 = { v: 0 }, list = [];
    for (let i = Math.floor(xr[0] / st); i <= Math.ceil(xr[1] / st); i++) {
      if (h2(i, row.seed) > row.dens) continue;
      const R = rng(i * 7919 + row.seed), n = 1 + Math.floor(R() * (row.tuft || 3)), x0 = i * st + R() * st, y0 = row.y + R() * row.yj;
      for (let j = 0; j < n; j++) list.push(mkBlade(R, x0 + (R() - .5) * 7 * row.s, y0 + (R() - .5) * 3, row.s, row));
    }
    const o = Object.assign({ k: row.k || .8 }, extra);
    if (o.wakeX != null) o.push = b => { const d = o.wakeX - (m[0] * b.x + m[4]); return d > -60 && d < 700 ? [(o.wakeK || .9) * Math.exp(-Math.max(0, d) / 260) * (1 - Math.exp(-(d + 60) / 40)), 1] : [0, 1]; };
    inM(ctx, m, () => { for (const b of list) blade(b, t, o); flushBlades(ctx, cols, row.a); });
    return R0;
  }

  /* ---------------- dust: dry-brush puffs prepainted in five stages (dense -> thin -> broken) ---------------- */
  const PUFF = {};
  const PUFFPAL = { gold: ['#e9d6a8', '#c7af86'], bleach: ['#f1ebde', '#d3cabb'], dusk: ['#e8d1bc', '#c4aa9a'], rose: ['#d9c0b4', '#b29a9a'], ash: ['#d3c9b8', '#a89d8c'], grit: ['#d2c7b2', '#a89c88'], dirt: ['#b8a590', '#8a786a'] };
  function paintPuff(pal, v, s) {
    const cv = K.canvas(200, 140), x = cv.getContext('2d'), R = rng(5000 + v * 31), RB = rng(9100 + v * 31 + s * 7);
    x.translate(100, 126);
    const n = 6 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) {
      const cx = (R() - .5) * 92, cy = -10 - R() * 46 * (1 - Math.abs(cx) / 80), r = 15 + R() * 20, a0 = Math.PI * (.85 + R() * .5), sw = 2.0 + R() * 1.2, ww = 13 + R() * 9;
      K.brush(x, arc(cx, cy, r, r * .7, a0, a0 + sw, 12), ww * (1 - s * .13), rgb(i % 3 === 0 ? pal[1] : pal[0]), { seed: v * 100 + i, a: .62 - s * .07, dry: .22 + s * .16, vary: .08, bristle: 2.6 });
    }
    K.brush(x, [[-60, -3], [-20, -6], [25, -5], [62, -2]], 12 * (1 - s * .1), rgb(pal[1]), { seed: v * 100 + 50, a: .5 - s * .06, dry: .3 + s * .14, bristle: 2.4 });
    if (s) { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < s * 26; i++) K.dab(x, (RB() - .5) * 180, -RB() * 115, 6 + RB() * 20, 2 + RB() * 6, RB() * TAU, [0, 0, 0], .55 + RB() * .45); }
    return cv;
  }
  // a puff at (x, y) = where it sits on the ground; size = its width in px when grown; age 0..1
  function puff(ctx, pal, v, age, x, y, size, alpha, flip, rot) {
    if (age <= 0 || age >= 1) return; const sp = PUFF[pal]; if (!sp) return;
    const stage = Math.min(4, Math.floor(age * 5)), spr = sp[v % sp.length][stage], sc = size / 150 * (.42 + .85 * Math.sqrt(age));
    const a = alpha * Math.pow(1 - age, 1.25) * Math.min(1, age * 9 + .15); if (a < .01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(flip ? -sc : sc, sc * (.85 + .3 * age)); ctx.drawImage(spr, -100, -126); ctx.restore();
  }

  /* ---------------- leaf shadows and warm light (prepainted, slid and flickered by the wind) ---------------- */
  let LEAF = null, WARM = null, VIG = null;
  function paintLeaves() {
    const cv = K.canvas(1400, 760), x = cv.getContext('2d'), R = rng(4040);
    for (let c = 0; c < 46; c++) {
      const cx = 60 + R() * 1280, cy = 60 + R() * 640, rr = 40 + R() * 90, nl = 18 + Math.floor(R() * 26);
      for (let i = 0; i < nl; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rr; K.dab(x, cx + Math.cos(a) * d * 1.2, cy + Math.sin(a) * d * .8, 16 + R() * 26, 5 + R() * 9, R() * TAU, [92, 86, 120], .85); }
    }
    // a few twigs
    for (let i = 0; i < 14; i++) { const x0 = R() * 1400, y0 = R() * 760, a = R() * TAU, l = 60 + R() * 140; K.brush(x, [[x0, y0], [x0 + Math.cos(a) * l * .5 + (R() - .5) * 20, y0 + Math.sin(a) * l * .5], [x0 + Math.cos(a) * l, y0 + Math.sin(a) * l]], 4 + R() * 3, [92, 86, 120], { seed: 4100 + i, a: .7, dry: .2 }); }
    // soft edges where the shadow is far from its leaf
    const s = K.softCopy(cv, 3), o = K.canvas(1400, 760), ox = o.getContext('2d'); ox.globalAlpha = .55; ox.drawImage(s, 0, 0, 1400, 760); ox.globalAlpha = .6; ox.drawImage(cv, 0, 0); return o;
  }
  function paintWarm() {
    const cv = K.canvas(1600, 900), x = cv.getContext('2d'), R = rng(4141);
    for (let i = 0; i < 70; i++) { const y = 40 + R() * 820, x0 = 80 + R() * 300 + (y * .35), len = 500 + R() * 900; K.brush(x, [[x0, y], [x0 + len * .5, y - 30 + R() * 20], [x0 + len, y - 60 + R() * 20]], 40 + R() * 60, R() < .5 ? [255, 214, 158] : [255, 230, 186], { seed: 4200 + i, a: .35, dry: .35, bristle: 5 }); }
    return cv;
  }
  function paintVignette() {
    const w = 480, h = 270, cv = K.canvas(w, h), x = cv.getContext('2d'), R = rng(777);
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    const g = x.createRadialGradient(w / 2, h * .48, h * .42, w / 2, h * .48, w * .62); g.addColorStop(0, 'rgba(160,140,130,0)'); g.addColorStop(1, 'rgba(150,128,122,1)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const side = Math.floor(R() * 4), u = R(); let p0, p1; if (side === 0) { p0 = [u * w - 40, -4 + R() * 10]; p1 = [p0[0] + 120, p0[1] + (R() - .5) * 10]; } else if (side === 1) { p0 = [u * w - 40, h + 4 - R() * 12]; p1 = [p0[0] + 120, p0[1] + (R() - .5) * 10]; } else { const xx = side === 2 ? -2 + R() * 10 : w + 2 - R() * 10; p0 = [xx, u * h - 30]; p1 = [xx + (R() - .5) * 8, p0[1] + 90]; } K.brush(x, [p0, p1], 14 + R() * 18, [168, 146, 138], { seed: 780 + i, a: .35, dry: .5 }); }
    return K.softCopy(K.softCopy(cv, 1.5), 1);
  }

  /* ---------------- water glints: short dabs on the sun's road that come and go ----------------
     r: { x0, x1, y0, y1, cx, spread, n, seed, col, len, clipY(x) -> lowest visible y } */
  function glints(ctx, r, t) {
    for (let i = 0; i < r.n; i++) {
      const P = (.55 + h2(i, r.seed) * .9) * (r.pf || 1), ph = h2(i, r.seed + 1) * P, k = Math.floor((t + ph) / P), u = (t + ph) / P - k;
      const hy = h2(i * 31 + k, r.seed + 2), hx = h2(i * 31 + k, r.seed + 3);
      const v = Math.pow(hy, 1.4), y = lerp(r.y0, r.y1, v);
      const x = r.cx != null ? r.cx + (hx - .5) * r.spread * (.25 + v) : lerp(r.x0, r.x1, hx);
      if (r.clipY && y > r.clipY(x) - 2) continue;
      const a = Math.pow(Math.sin(Math.PI * u), 2) * (r.a || .8); if (a < .03) continue;
      K.dab(ctx, x + (u - .5) * 3, y, (r.len || 10) * (.4 + hx * .9) * (.5 + v), (1 + v * 1.6) * (r.w || 1), (hy - .5) * .08, r.col, a);
    }
  }

  /* ---------------- gulls: a few drawings of wingbeat, then a glide ---------------- */
  const WINGS = [[.95, .55], [.25, -.05], [-.5, -.55], [.15, -.12]];
  function gull(ctx, x, y, s, t, seed, col, dir) {
    const cyc = 2.4 + h2(seed, 1) * 1.2, u = frac(t / cyc + h2(seed, 2)), flapping = u < .55;
    const P = flapping ? WINGS[Math.floor(t * 12 + seed) % 4] : [.12 + .04 * n1(t * 2, seed), -.18];
    const span = 9 * s, bob = flapping ? -P[0] * 1.2 * s : 0;
    for (const side of [-1, 1]) {
      const pts = [[x, y + bob], [x + side * span * .42, y + bob - P[0] * span * .45], [x + side * span, y + bob - P[1] * span * .55 + span * .06]];
      K.line(ctx, crom(pts, 5), { w: 1.5 * s, col, seed: seed * 3 + side, over: 0, t0: .3, t1: .4, wob: .3 });
    }
    K.dab(ctx, x + dir * 1.5 * s, y + bob + .4 * s, 5 * s, 1.3 * s, 0, col, .9);
  }

  /* ---------------- seed fluff: a few filaments round a dark seed, drifting on threes ---------------- */
  function fluff(ctx, x, y, L, rot, a, col) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = css(col); ctx.lineWidth = Math.max(.6, L * .06); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 9; i++) { const an = rot + i / 9 * TAU + Math.sin(i * 7.1) * .2, l = L * (.75 + .25 * Math.sin(i * 3.3)); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(an) * l * .5 + Math.sin(an) * l * .08, y + Math.sin(an) * l * .5, x + Math.cos(an) * l, y + Math.sin(an) * l); }
    ctx.stroke(); ctx.globalAlpha = a * .9; ctx.fillStyle = css(tone(col, -.6)); ctx.beginPath(); ctx.ellipse(x, y, L * .09, L * .055, rot, 0, TAU); ctx.fill(); ctx.restore();
  }
  function fluffs(ctx, f, list) {
    const t3 = Math.floor(f.t * 8) / 8;     // on threes
    for (const q of list) {
      const t = t3 - f.sh.t0, x = q.x + q.vx * t + 14 * n1(t * .7, q.s), y = q.y + q.vy * t + 9 * n1(t * .9, q.s + 1);
      fluff(ctx, x, y, q.L, t * q.rot + q.s, q.a, q.col);
    }
  }

  /* ---------------- the bleach of the fall: drain the background (the cels are graded separately) ---------------- */
  function drain(ctx, a) {
    if (a <= .002) return;
    ctx.save();
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = clamp(a * .85, 0, 1); ctx.fillStyle = 'rgb(128,128,128)'; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * .3; ctx.fillStyle = 'rgb(244,239,228)'; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.restore();
  }

  /* =========================================================================================
     s01  the bell. Pencil outline and one shadow tone, like the characters. It swings with an
     anticipation; the clapper meets the lip exactly at T.bell[0] and T.bell[1]; it shivers after.
     Drawn on ones (the strike has to land on its frame). Also the dark sea with a faint sheen.
     ========================================================================================= */
  const BELL_L = .5;   // clapper angle (relative to the bell) at which the ball meets the lip
  function bellAngles(t) {
    const s0 = T.bell[0], s1 = T.bell[1];
    const th = key(t, [[0, .03], [.16, -.12, 'io'], [s0 + .06, .42, 'io'], [(s0 + s1) / 2 + .02, 0, 'io'], [s1 + .06, -.42, 'io'], [2.1, .14, 'io'], [2.6, .3, 'io']]);
    const ph = key(t, [[0, 0], [.16, .06], [s0, -BELL_L, 'in'], [s0 + .1, -BELL_L * .45, 'out'], [s0 + .32, -BELL_L * .12, 'io'], [(s0 + s1) / 2 + .1, .12, 'io'], [s1, BELL_L, 'in'], [s1 + .1, BELL_L * .45, 'out'], [s1 + .34, BELL_L * .1, 'io'], [2.3, -.1, 'io'], [2.6, -.18]]);
    // the hit: the body of the bell is knocked back sharply on the strike drawing, then shivers
    let shiver = 0, kick = 0;
    for (const s of [s0, s1]) if (t >= s) { const d = t - s, sg = s === s0 ? -1 : 1; kick += sg * .13 * Math.exp(-d * 9) * (1 - Math.exp(-d * 120 - 2)); shiver += .022 * Math.exp(-d * 5.5) * Math.cos(d * TAU * 17); }
    return { th: th + kick + shiver, ph: ph - kick, shiver: shiver + kick * .25 };
  }
  function bellShape(r) {
    const half = [[0, -.98], [.3, -.95], [.46, -.82], [.5, -.45], [.58, .1], [.74, .48], [.98, .7], [1.02, .8], [.86, .84]];
    const L = half.map(p => [-p[0] * r, p[1] * r]).reverse(), Rr = half.map(p => [p[0] * r, p[1] * r]);
    return crom(L.concat(Rr.slice(1)), 4, true);
  }
  SH.s01 = {
    back(ctx, f, cam) {
      const st = ST.s01, mk = marks('s01'), r = st.bell.r, d = (mk.bellArch && mk.bellArch.depth) || layerD('s01', /^town$/i, 1);
      const b = mk.bellPivot ? { x: mk.bellPivot[0], y: mk.bellPivot[1] + r * 1.02 } : st.bell;
      // the sea before dawn: a faint moving sheen (only where the set says the sea is)
      const sea = mk.sea;
      if (sea && sea.length >= 4) inM(ctx, PEL.camM(cam, mk.seaD || layerD('s01', /sea/i, .3)), () => {
        const t = f.tq; for (let i = 0; i < 26; i++) { const P = 2.2 + h2(i, 11) * 2, k = Math.floor((t + h2(i, 12) * P) / P), u = (t + h2(i, 12) * P) / P - k, y = sea[1] + Math.pow(h2(i * 9 + k, 13), 1.3) * sea[3], x = sea[0] + h2(i * 9 + k, 14) * sea[2] + u * 30; K.dab(ctx, x, y, 30 + h2(i, 15) * 70, 1.1, 0, [150, 170, 205], .14 * Math.sin(Math.PI * u)); }
      });
      inM(ctx, PEL.camM(cam, d), () => {
        const A = bellAngles(f.t), pv = [b.x, b.y - r * 1.02], sh = bellShape(r);
        const Mb = M.trs(M.tr(pv[0], pv[1]), 0, 0, A.th), Bm = M.mul(Mb, M.tr(0, r * 1.02));
        // headstock (turns with the bell) and its fixed bearing
        const hs = M.pts(Mb, [[-r * .95, -r * .05], [r * .95, -r * .05], [r * .95, r * .14], [-r * .95, r * .14]]);
        K.cel(ctx, hs, K.graded('#6e5a48'), K.graded('#46393a'), { dx: -2, dy: -3 }); K.line(ctx, hs.concat([hs[0]]), { w: 2, seed: 11, a: .85 });
        // the bell itself
        const P = M.pts(Bm, sh);
        K.cel(ctx, P, K.graded('#a78a5c'), K.graded('#6b5850'), { dx: -r * .16, dy: -r * .08, seed: 13 });
        // the mouth, seen from below, and the clapper hanging in it: the ball meets the lip on the strike
        const mouth = M.pts(Bm, crom([[-r * .9, r * .8], [-r * .3, r * .66], [r * .3, r * .66], [r * .9, r * .8], [r * .3, r * .99], [-r * .3, r * .99]], 5, true));
        ctx.fillStyle = css(K.graded('#2a2630')); ctx.beginPath(); K.trace(ctx, mouth); ctx.fill();
        const cp = M.ap(Bm, 0, -r * .7), ca = A.th + A.ph, cl = r * 1.42, ball = [cp[0] - Math.sin(ca) * cl, cp[1] + Math.cos(ca) * cl];
        ctx.save(); ctx.beginPath(); K.trace(ctx, mouth); ctx.clip();
        K.line(ctx, [cp, ball], { w: 2.4, col: K.graded('#6a5844'), seed: 12, over: 0 });
        K.cel(ctx, arc(ball[0], ball[1], r * .15, r * .17, 0, TAU, 12), K.graded('#7a6650'), K.graded('#3a3036'), { dx: -1.5, dy: -1.5 });
        ctx.restore();
        // a cold rim of light along the lit side, and the lip band
        K.line(ctx, M.pts(Bm, [[r * .5, -r * .5], [r * .58, .08 * r], [r * .76, r * .46]]), { w: 2.2, col: K.graded('#e9d8b6'), a: .55, seed: 14, over: 0 });
        K.line(ctx, M.pts(Bm, crom([[-r * .9, r * .64], [0, r * .58], [r * .9, r * .64]], 6)), { w: 1.6, seed: 15, a: .5, over: 0 });
        K.line(ctx, P.concat([P[0]]), { w: 2.6, seed: 16, a: .92 });
        // the shiver: a second, fainter outline that has not caught up yet
        if (Math.abs(A.shiver) > .002) { const P2 = M.pts(M.mul(M.trs(M.tr(pv[0], pv[1]), 0, 0, A.th - A.shiver * 2.2), M.tr(0, r * 1.02)), sh); K.line(ctx, P2.concat([P2[0]]), { w: 1.6, seed: 17, a: clamp(Math.abs(A.shiver) * 22, 0, .45), over: 0 }); }
        // the axle (fixed)
        ctx.fillStyle = css(K.graded('#2f2a33')); ctx.beginPath(); ctx.ellipse(pv[0], pv[1] + r * .04, r * .07, r * .06, 0, 0, TAU); ctx.fill();
        // grit shaken off the arch after each strike, falling on twos
        for (const s of [T.bell[0], T.bell[1]]) {
          const d0 = f.tq - s; if (d0 < 0 || d0 > 1.2) continue;
          for (let i = 0; i < 9; i++) { const x0 = b.x + (h2(i, s * 100) - .5) * r * 2.4, y0 = b.y - r * 1.35 + h2(i, 7) * 6, dt = d0 - h2(i, 8) * .2; if (dt < 0) continue; const y = y0 + 260 * dt * dt + 10 * dt, x = x0 + 6 * Math.sin(dt * 5 + i); K.dab(ctx, x, y, 2.2 + h2(i, 9) * 2, 1, h2(i, 10) * 3, K.graded('#cbbfa8'), .7 * (1 - d0 / 1.2)); }
        }
      });
    }
  };

  /* =========================================================================================
     s04 / s05  the first warm light on the wall, and leaf shadows dappling it.
     ========================================================================================= */
  function dapple(ctx, t, x, y, sx, sy, a, seed) {
    if (!LEAF) return;
    const g = gust(t, x), dx = 16 * g + 7 * n1(t * 1.7, seed), dy = 5 * n1(t * 1.3, seed + 1);
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = a; ctx.drawImage(LEAF, x + dx, y + dy, 1400 * sx, 760 * sy);
    ctx.globalAlpha = a * .55; ctx.drawImage(LEAF, 0, 0, 700, 760, x - dx * .7 + 160 * sx, y - dy + 40 * sy, 700 * sx * 1.1, 760 * sy * 1.05);
    ctx.restore();
  }
  SH.s04 = {
    back(ctx, f, cam) {
      const d = marks('s04').wallD || layerD('s04', /wall/i, 1), t = f.tq, grow = smooth(6.4, 10.6, f.tq);
      inM(ctx, PEL.camM(cam, d), () => {
        if (WARM) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .1 + .3 * grow; ctx.drawImage(WARM, 1350 - 260 * grow, 110, 1600, 700); ctx.restore(); }
        dapple(ctx, t, 1460 - 200 * grow, 140, 1, .78, .16 + .14 * grow, 41);
      });
    }
  };
  SH.s05 = {
    mid(ctx, f, cam) {
      const m61 = marks('s05').sheet61, s = m61 ? [m61.x, m61.y, m61.w, m61.h] : ST.s05.sheet, t = f.tq, g = gust(t, s[0]);
      inM(ctx, PEL.camM(cam, 1), () => {
        if (WARM) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .1 + .025 * n1(t * 1.3, 52) + .02 * g; ctx.drawImage(WARM, s[0] - 300 + 6 * g, s[1] - 260, 2000, 1200); ctx.restore(); }
        dapple(ctx, t * .4, s[0] - 260, s[1] - 120, 1.4, 1.4, .05, 51);
      });
    }
  };

  /* =========================================================================================
     s06  coast road, extreme wide: verge grass and the foreground bending in the gust at 16.2 (it
     travels left to right as a wave of pale undersides), washing on the line, cloud shadows, glints
     on the sun's road, gulls.
     ========================================================================================= */
  const S06 = {};
  function initS06() {
    const st = ST.s06, BG = PEL.bg, mk = marks('s06');
    const sOf = x => st.scale(x) / .62;
    const far = st.road.map(p => [p[0], p[1] - st.half(p[0])]), near = st.road.map(p => [p[0], p[1] + st.half(p[0])]);
    S06.far = vergeAlong(far, sOf, { step: 7, off: [-1, 2.5], h0: 7, h1: 12, w0: 1.5, w1: 1.2, tuft: 3 }, 6061);
    S06.near = vergeAlong(near, sOf, { step: 6, off: [1.5, 6], h0: 8, h1: 14, w0: 1.6, w1: 1.3, tuft: 3 }, 6062);
    // the foreground ridge, as the painter laid it
    const fr = BG.ridge([[-BG.PAD, 1010], [200, 1036], [520, 1052], [900, 1066], [1300, 1048], [1600, 1016], [W + BG.PAD, 968]], 111, 9);
    S06.fg = vergeAlong(fr.filter((p, i) => i % 2 === 0), () => 1, { step: 16, off: [10, 70], h0: 40, h1: 70, w0: 3.2, w1: 2.6, tuft: 2, lean: .16, lv: .5, tw: [.25, .4, .3] }, 6063);
    // the middle hills ridge: where the sea stops showing, and the washing-line poles
    const r1 = BG.ridge([[-BG.PAD, 622], [120, 604], [330, 616], [520, 640], [700, 636], [830, 662], [960, 706], [1080, 690], [1200, 652], [1420, 630], [1640, 640], [1860, 612], [W + BG.PAD, 600]], 92, 7);
    S06.r1 = r1;
    const wl = mk.washing && mk.washing.length >= 2 ? mk.washing.map(p => [p[0] + 1, p[1]]) : st.washing[0].map(px => [px + 1, BG.yAt(r1, px) + 4 - 46]);
    S06.poles = wl;
  }
  // the washing: a sheet and a few clothes that billow and snap with the gusts
  const CLOTHES = [
    { u0: .1, u1: .44, h: 27, c: '#f7efdb', s: '#d6c6b6' },
    { u0: .52, u1: .64, h: 15, c: '#a9bccd', s: '#8193ab', shirt: 1 },
    { u0: .7, u1: .8, h: 19, c: '#e8cb92', s: '#c2a273' },
    { u0: .86, u1: .93, h: 10, c: '#d3dbc0', s: '#aab49a' }
  ];
  function washing(ctx, f) {
    const [a, b] = S06.poles, t = f.tq, g = gust(t - .12, (a[0] + b[0]) / 2), gp = gust(t - .4, (a[0] + b[0]) / 2), sag = 8 - 2.5 * g;
    const lineAt = u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u) + 1.2 * n1(t * 3, 9) * g * Math.sin(Math.PI * u)];
    const ln = []; for (let i = 0; i <= 16; i++) ln.push(lineAt(i / 16));
    K.line(ctx, ln, { w: 1.1, col: [96, 82, 72], a: .75, seed: 601, over: 0, wob: .3 });
    CLOTHES.forEach((c, i) => {
      const wind = clamp(g + .7 * (g - gp), 0, 1.3), snap = n1(t * 7.3 + i * 5, 610 + i) * g * g, belly = .35 + .65 * wind;
      const p0 = lineAt(c.u0), p1 = lineAt(c.u1), wdt = (p1[0] - p0[0]) * (1 - .18 * wind), h = c.h * (1 - .22 * wind);
      const off = h * (.25 + .85 * wind) + snap * 6, lift = -h * .15 * wind;
      const pts = [p0, lineAt((c.u0 + c.u1) / 2), [p0[0] + wdt, p1[1]]];
      const br = [p0[0] + wdt + off, p1[1] + h + lift - snap * 2], bl = [p0[0] + off * .8, p0[1] + h + lift + snap * 2];
      const bottom = []; for (let k = 0; k <= 5; k++) { const u = k / 5; bottom.push([lerp(br[0], bl[0], u), lerp(br[1], bl[1], u) + 2.2 * Math.sin(u * 7 + t * 9 + i) * wind + (c.shirt && (k === 2 || k === 3) ? -h * .25 : 0)]); }
      const side = [[pts[2][0] + off * .5 + belly * 4, (pts[2][1] + br[1]) / 2]];
      const sideL = [[p0[0] + off * .35 + belly * 3, (p0[1] + bl[1]) / 2]];
      const shape = crom([pts[0], pts[1], pts[2]].concat(side, bottom, sideL), 4, true);
      K.cel(ctx, shape, rgb(c.c), rgb(c.s), { dx: -2.5 - wind * 2, dy: -2, seed: 620 + i });
      K.line(ctx, shape.concat([shape[0]]), { w: 1, col: [110, 96, 88], a: .55, seed: 630 + i, over: .3, wob: .4 });
      if (c.shirt) { K.line(ctx, [[p0[0] - 3 + off * .2, p0[1] + 4], [p0[0] - 6 + off * .45, p0[1] + h * .5]], { w: 3, col: rgb(c.s), a: .8, seed: 640, over: 0 }); K.line(ctx, [[p1[0] + 2 + off * .2, p1[1] + 4], [p1[0] + 4 + off * .6, p1[1] + h * .5]], { w: 3, col: rgb(c.s), a: .8, seed: 641, over: 0 }); }
      K.dab(ctx, p0[0] + 1, p0[1], 3, 1.2, 1.5, [90, 76, 66], .9); K.dab(ctx, p0[0] + wdt - 1, p1[1], 3, 1.2, 1.5, [90, 76, 66], .9);
    });
  }
  // the wave of pale undersides that runs ahead of a gust peak
  const wave = (t0, rate, sig) => (x, y, t) => { const xp = (t - t0) / rate; return Math.exp(-Math.pow((x - xp) / sig, 2)); };
  const sheen06 = wave(15.55, .00105, 240), sheen18w = wave(56.35, .00105, 230), sheen18e = wave(54.7, .0011, 200), sheen18 = (x, y, t) => Math.max(sheen18w(x, y, t), .6 * sheen18e(x, y, t));
  SH.s06 = {
    back(ctx, f, cam) {
      const t = f.tq, st = ST.s06;
      // glints on the sun's road (sea layer), only where the sea shows above the middle hills
      inM(ctx, PEL.camM(cam, layerD('s06', /^sea$/, .16)), () => glints(ctx, { cx: 1560, spread: 520, y0: st.horizon + 4, y1: st.horizon + 140, n: 150, seed: 66, col: [255, 246, 212], len: 30, w: 1.5, pf: .55, a: 1, clipY: x => PEL.bg.yAt(S06.r1, x) }, t));
      // gulls over the sea, far
      inM(ctx, PEL.camM(cam, .1), () => {
        const gc = [96, 92, 112];
        gull(ctx, 260 + 34 * (f.t - 14), 236 - 6 * Math.sin((f.t - 14) * .9), 1.0, t, 1, gc, 1);
        gull(ctx, 330 + 30 * (f.t - 14), 275 - 4 * Math.sin((f.t - 14) * .7 + 1), .85, t + .37, 2, gc, 1);
        gull(ctx, 1180 - 24 * (f.t - 14), 168 + 5 * Math.sin((f.t - 14) * .8), .75, t + .71, 3, gc, -1);
      });
      inM(ctx, PEL.camM(cam, marks('s06').washingDepth || layerD('s06', /^mid$/, .42)), () => washing(ctx, f));
      // the far verge (behind him) and cloud shadows sliding over the hill
      inM(ctx, PEL.camM(cam, 1), () => {
        cloudShadow(ctx, f);
        const wake = wake06(f); for (const b of S06.far) blade(b, t, { sheen: sheen06, push: wake });
        flushBlades(ctx, PALS.gold, .95);
      });
    },
    mid(ctx, f, cam) {
      const t = f.tq;
      const wake = wake06(f); inM(ctx, PEL.camM(cam, 1), () => { for (const b of S06.near) blade(b, t, { sheen: sheen06, push: wake }); flushBlades(ctx, PALS.gold, .95); });
    },
    front(ctx, f, cam) {
      const t = f.tq;
      inM(ctx, PEL.camM(cam, 1.6), () => { for (const b of S06.fg) blade(b, t, { sheen: sheen06, k: .7, waveK: 1.3 }); flushBlades(ctx, PALS.goldFg, 1); });
    }
  };
  function wake06(f) { const bx = ST.s06.bikeX(f.t); return b => { const d = bx - b.x; return d > -8 && d < 160 ? [1.1 * Math.exp(-Math.max(0, d) / 55) * (1 - Math.exp(-(d + 8) / 6)), 1 - .25 * Math.exp(-Math.abs(d) / 30)] : [0, 1]; }; }
  let CLOUDSH = null;
  function cloudShadow(ctx, f) {
    if (!CLOUDSH) return;
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const x = -1400 + (f.t - 14) * 190;
    ctx.globalAlpha = .75; ctx.drawImage(CLOUDSH, x, 740, 1500, 320);
    ctx.globalAlpha = .4; ctx.drawImage(CLOUDSH, x + 1700, 690, 900, 150);
    ctx.restore();
  }
  function paintCloudShadow() {
    const cv = K.canvas(1300, 260), x = cv.getContext('2d'), R = rng(6060);
    for (let i = 0; i < 26; i++) { const cx = 120 + R() * 1060, cy = 60 + R() * 140, l = 200 + R() * 360; K.brush(x, [[cx - l / 2, cy + (R() - .5) * 20], [cx, cy + (R() - .5) * 30], [cx + l / 2, cy + (R() - .5) * 20]], 50 + R() * 60, [178, 166, 196], { seed: 6070 + i, a: .4, dry: .3, bristle: 6 }); }
    return cv;
  }

  /* =========================================================================================
     Tracking shots s07, s08, s11: verge grass streaming past, dust from the tyres, tree shadows
     sliding over him and the road; s11 the brake: kicked gravel, a skid mark, a long plume.
     ========================================================================================= */
  // near-lens grass along the bottom of the low shots (the sets' own verge grass is planted from marks)
  const ROWS = {
    s07: [{ d: 1.35, y: 1052, yj: 40, step: 34, s: 1, dens: .6, h0: 60, h1: 90, w0: 4.4, w1: 3, tuft: 2, lean: .14, lv: .5, seed: 702, pass: 'front', pal: 'goldFg', k: .7 }],
    s11: [{ d: 1.35, y: 1060, yj: 36, step: 36, s: 1, dens: .55, h0: 55, h1: 85, w0: 4.2, w1: 3, tuft: 2, lean: .14, lv: .5, seed: 1102, pass: 'front', pal: 'bleach', k: .7 }]
  };
  function rows(ctx, f, cam, id, pass) {
    const c = camOf(id, f, cam);
    const st = ST[id], wk = clamp(PEL.ride.speed(f.t) / 3, 0, 1.2);
    for (const r of ROWS[id] || []) if (r.pass === pass) trackRow(ctx, f, c, r, PALS[r.pal], f.tq, { k: r.k, wakeX: st.bikeScreenX, wakeK: .9 * wk });
  }
  /* the verge of a looping tracking set: marks.verge.top is the grass top, world x 0..loop at depth d.
     Clumps are planted along it once; each frame draws the copies the camera can see. */
  const VC = new Map();
  function vergeTrack(ctx, f, cam, id, cols, size) {
    const set = setOf(id), mk = set && set.marks; if (!mk || !mk.verge || !mk.verge.top) return;
    const v = mk.verge, loop = mk.loop || 4096;
    let cl = VC.get(set);
    if (!cl) {
      cl = []; const R = rng(4242 + loop), top = v.top.slice().sort((a, b) => a[0] - b[0]), P = top.concat([[top[0][0] + loop, top[0][1]]]);
      const D = PEL.resample(P, 2);
      for (let i = 0, acc = 0; i < D.length - 1; i++) { acc += Math.hypot(D[i + 1][0] - D[i][0], D[i + 1][1] - D[i][1]); if (acc > 16 + R() * 18) { acc = 0; clump(R, ((D[i][0] % loop) + loop) % loop, D[i][1] + 2 + R() * 4, size * (.6 + .7 * R()), cl); } }
      cl.sort((a, b) => a.y - b.y); VC.set(set, cl);
    }
    const c = camOf(id, f, cam), xr = viewX(c, v.d, 80);
    inM(ctx, PEL.camM(c, v.d), () => {
      for (let k = Math.floor(xr[0] / loop) - 1; k * loop < xr[1]; k++) { const dx = k * loop; for (const b of cl) { const x = b.x + dx; if (x > xr[0] && x < xr[1]) blade(b, f.tq, { dx }); } }
      flushBlades(ctx, cols);
    });
  }
  // the sun's road on the water of a looping set
  function seaTrack(ctx, f, cam, id, col) {
    const mk = marks(id), g = mk.seaGlints; if (!g) return;
    const c = camOf(id, f, cam), loop = mk.loop || 4096, xr = viewX(c, g.d, 0), mid = (xr[0] + xr[1]) / 2, cx = g.x + Math.round((mid - g.x) / loop) * loop;
    inM(ctx, PEL.camM(c, g.d), () => glints(ctx, { cx, spread: 700, y0: g.y[0], y1: g.y[1], n: 55, seed: 77 + id.charCodeAt(2), col, len: 14, a: .9 }, f.tq));
  }
  /* a roadside tree passing: two or three big soft blotches of shade sliding along the ROAD only
     (clipped below the road's far edge), light, their edges stirring with the wind */
  function treeShadow(ctx, f, cam, id, a) {
    if (!BLOT) return;
    const mk = marks(id), st = ST[id], y0 = mk.road ? mk.road.farEdge : st.ground - 30, c = camOf(id, f, cam), xr = viewX(c, 1, 0), P = 5200;
    inM(ctx, PEL.camM(c, 1), () => {
      ctx.save(); ctx.beginPath(); ctx.rect(xr[0] - 10, y0, xr[1] - xr[0] + 20, 600); ctx.clip(); ctx.globalCompositeOperation = 'multiply';
      for (let k = Math.floor((xr[0] - 2400) / P); k <= Math.ceil(xr[1] / P); k++) {
        if (h2(k, 77) < .3) continue;
        const x = k * P + h2(k, 78) * 1600, g = gust(f.tq, x), dx = 14 * g + 6 * n1(f.tq * 1.4, k), w = 2000 + h2(k, 80) * 600;
        ctx.globalAlpha = a; ctx.drawImage(BLOT, x + dx, y0 - 20, w, 260);
      }
      ctx.restore();
    });
  }
  let BLOT = null;
  function paintBlotches() {
    const cv = K.canvas(1200, 300), x = cv.getContext('2d'), R = rng(5151);
    for (let c = 0; c < 3; c++) {
      const cx = 200 + c * 380 + (R() - .5) * 80, cy = 150 + (R() - .5) * 40, rx = 150 + R() * 90, ry = 70 + R() * 30;
      K.wash(x, arc(cx, cy, rx, ry, 0, TAU, 28), [150, 140, 172], { seed: 5160 + c, mottle: 6, vary: .05, pool: 0, edge: 14, efreq: .05 });
      for (let i = 0; i < 40; i++) { const an = R() * TAU; K.dab(x, cx + Math.cos(an) * rx * (.9 + R() * .3), cy + Math.sin(an) * ry * (.9 + R() * .3), 18 + R() * 26, 8 + R() * 10, R() * TAU, [150, 140, 172], .8); }
      for (let i = 0; i < 10; i++) { const an = R() * TAU, d = R() * .6; x.save(); x.globalCompositeOperation = 'destination-out'; K.dab(x, cx + Math.cos(an) * rx * d, cy + Math.sin(an) * ry * d, 14 + R() * 20, 6 + R() * 8, R() * TAU, [0, 0, 0], .7); x.restore(); }
    }
    const s1 = K.softCopy(cv, 6), o = K.canvas(1200, 300), ox = o.getContext('2d'); ox.drawImage(s1, 0, 0, 1200, 300); return o;
  }
  // tyre dust: puffs left where the tyre touched the ground, at the time it touched
  const BK = () => (PEL.rig && PEL.rig.BK) || { rear: [-30, -22], front: [36, -22] };
  function tyreDust(ctx, f, cam, id, pal, life, gain) {
    const st = ST[id], mk = marks(id), gy = mk.road && mk.road.contact != null ? mk.road.contact : st.ground, c = camOf(id, f, cam), t = f.tq, bk = BK();
    inM(ctx, PEL.camM(c, 1), () => {
      for (let k = Math.floor((t - life) * 12); k <= Math.floor(t * 12 + 1e-6); k++) {
        const te = k / 12, sp = PEL.ride.speed(te), age = (t - te) / life; if (sp < .4 || age < 0 || age >= 1) continue;
        for (let w = 0; w < 2; w++) {
          if (h2(k, 90 + w) > .2 + sp * .12) continue;
          const wx = w ? bk.front[0] : bk.rear[0], x0 = st.bikeX(te) + wx * st.scale, size = st.scale * (4 + sp * 1.6) * (.7 + .6 * h2(k, 92 + w)) * gain;
          const x = x0 - st.scale * 3 * age * sp + 22 * gust(t, x0) * age, y = gy + 2 - st.scale * 2 * age;
          puff(ctx, pal, k * 2 + w, age, x, y, size, .5, h2(k, 94) < .5);
        }
      }
    });
  }
  SH.s07 = {
    back(ctx, f, cam) { seaTrack(ctx, f, cam, 's07', [255, 244, 206]); vergeTrack(ctx, f, cam, 's07', PALS.gold, .9); treeShadow(ctx, f, cam, 's07', .16); },
    mid(ctx, f, cam) { tyreDust(ctx, f, cam, 's07', 'gold', .9, 1); },
    front(ctx, f, cam) { rows(ctx, f, cam, 's07', 'front'); }
  };
  SH.s08 = {
    back(ctx, f, cam) { seaTrack(ctx, f, cam, 's08', [255, 244, 206]); vergeTrack(ctx, f, cam, 's08', PALS.gold, 1.1); }
  };
  // s11 the brake
  const B0 = T.brake[0], B1 = T.brake[1];
  function frontX(te) { const st = ST.s11; return st.bikeX(te) + BK().front[0] * st.scale; }
  const gy11 = () => { const m = marks('s11'); return m.road && m.road.contact != null ? m.road.contact : ST.s11.ground; };
  // a pebble: an irregular stone, one shadow tone and a pencil edge, turning as it flies
  function pebble(ctx, x, y, r, rot, seed) {
    const P = []; for (let i = 0; i < 7; i++) { const a = rot + i / 7 * TAU, rr = r * (.7 + .45 * h2(seed, i)); P.push([x + Math.cos(a) * rr * 1.2, y + Math.sin(a) * rr * .85]); }
    const Q = crom(P, 3, true), lightish = h2(seed, 9) < .55;
    K.cel(ctx, Q, lightish ? [212, 204, 188] : [160, 150, 138], lightish ? [168, 158, 144] : [118, 110, 102], { dx: -r * .3, dy: -r * .35, edge: 0 });
    K.line(ctx, Q.concat([Q[0]]), { w: 1.3, a: .75, seed, over: .4, wob: .3 });
  }
  SH.s11 = {
    back(ctx, f, cam) {
      drain(ctx, 1);
      seaTrack(ctx, f, cam, 's11', [250, 248, 240]); vergeTrack(ctx, f, cam, 's11', PALS.bleach, .9);
      const st = ST.s11, c = camOf('s11', f, cam), t = f.t, gy = gy11(), sc = st.scale;
      // the skid: a dry-brush streak where the locked tyre dragged, scuffed at its edges
      if (t > B0 + .25) inM(ctx, PEL.camM(c, 1), () => {
        const xa = frontX(B0 + .25), xb = frontX(Math.min(t, B1)); if (xb - xa < 4) return;
        const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push([lerp(xa, xb, u), gy + 2 + 2 * n1(u * 5, 3)]); }
        K.brush(ctx, pts, sc * 1.3, [138, 128, 116], { seed: 1150, a: .55, dry: .5, bristle: 2.2 });
        K.brush(ctx, pts.map(p => [p[0], p[1] + sc * .9]), sc * .5, [200, 190, 172], { seed: 1151, a: .45, dry: .65, bristle: 2 });
        for (let i = 0; i < 10; i++) { const u = h2(i, 1155); if (lerp(xa, xb, u) > xb - 4) continue; K.dab(ctx, lerp(xa, xb, u), gy + 2 + (h2(i, 1156) - .5) * sc * 1.6, sc * (1 + h2(i, 1157) * 2), sc * .3, (h2(i, 1158) - .5) * .3, [120, 112, 104], .5); }
      });
    },
    mid(ctx, f, cam) {
      const st = ST.s11, c = camOf('s11', f, cam), t = f.tq, sc = st.scale, gy = gy11();
      tyreDust(ctx, f, cam, 's11', 'ash', .9, .8);
      inM(ctx, PEL.camM(c, 1), () => {
        // the long plume: low puffs thrown off the locked tyre as it skids; they roll back, hang and thin
        const life = 1.9;
        for (let k = Math.floor(B0 * 12); k <= Math.floor(Math.min(t, B1 + .1) * 12 + 1e-6); k++) {
          const te = k / 12, age = (t - te) / life, br = PEL.ride.braking(te); if (age < 0 || age >= 1 || br < .05 || h2(k, 7) > .8) continue;
          const v = k * 3, x0 = frontX(te), size = sc * (11 + 8 * h2(v, 1)) * (.55 + br), dir = h2(v, 2) < .75 ? 1 : -1;
          const x = x0 + dir * sc * (3 + 8 * h2(v, 3)) * Math.sqrt(age) + 30 * gust(t, x0) * age, y = gy + 3 - sc * (5 + 9 * h2(v, 4)) * Math.sqrt(age);
          puff(ctx, 'ash', v, age, x, y, size, .78, dir < 0);
        }
        // the stop: one last puff that rolls forward off the tyre and settles
        { const age = (t - B1 + .05) / 1.5; if (age > 0 && age < 1) { puff(ctx, 'ash', 7, age, frontX(B1) + sc * 9 * Math.sqrt(age), gy + 3 - sc * 6 * Math.sqrt(age), sc * 19, .8, false); puff(ctx, 'ash', 8, Math.min(.99, age * 1.2), frontX(B1) - sc * 4 * Math.sqrt(age), gy + 3, sc * 10, .6, true); } }
        // kicked gravel: stones thrown forward and up, turning, landing and staying
        for (let i = 0; i < 22; i++) {
          const te = B0 + .12 + h2(i, 30) * (B1 - B0 - .2); if (t < te) continue;
          const x0 = frontX(te) + (h2(i, 31) - .5) * sc * 4, vx = sc * (12 + 26 * h2(i, 32)), vy = -sc * (30 + 32 * h2(i, 33)), gr = sc * 130;
          let dt = t - te; const land = -2 * vy / gr, flying = dt < land; if (!flying) dt = land;
          const x = x0 + vx * dt + (flying ? 0 : sc * .6 * Math.min(.3, t - te - land)), y = gy - 1 + vy * dt + .5 * gr * dt * dt, r = sc * (.3 + .45 * h2(i, 34));
          pebble(ctx, x, y, r, h2(i, 35) * 6 + (flying ? dt * 14 : land * 14), 1170 + i);
        }
      });
    },
    front(ctx, f, cam) { rows(ctx, f, cam, 's11', 'front'); }
  };

  /* =========================================================================================
     s09  the bell again, wide: the background drains; pencil dust where the newborn is sketched.
     s10  drained (the set is painted drained); the puff where the newborn falls, hanging and drifting.
     ========================================================================================= */
  SH.s09 = {
    back(ctx, f, cam) {
      const a = .85 * smooth(.12, .98, f.u);
      drain(ctx, a);
      markGlints(ctx, cam, 's09', f.tq, drained([255, 240, 200], a), 50, .85);
      drawMarks(ctx, cam, 's09', 'back', f.tq, () => pal4(PALS.gold, a));
    },
    front(ctx, f, cam) { const a = .85 * smooth(.12, .98, f.u); drawMarks(ctx, cam, 's09', 'front', f.tq, k => pal4(k === 'grassFg' ? PALS.goldFg : PALS.gold, a), { k: .7 }); },
    mid(ctx, f, cam) {
      const a = .85 * smooth(.12, .98, f.u), nb = (marks('s09').newborn) || ST.s09.newborn, t = f.tq;
      // pencil dust: graphite and blue-pencil specks falling away from the drawing as it is made
      inM(ctx, PEL.camM(cam, 1), () => {
        for (let i = 0; i < 46; i++) {
          const te = T.sketch[0] + (i / 46) * (T.sketch[1] - T.sketch[0]) + h2(i, 1) * .2, life = .8 + h2(i, 2) * .7, age = (t - te) / life; if (age < 0 || age >= 1) continue;
          const x0 = nb[0] + (h2(i, 3) - .5) * 70, y0 = nb[1] - 8 - h2(i, 4) * 64;
          const x = x0 + 16 * gust(t, x0) * age * life + (h2(i, 5) - .5) * 14 * age, y = y0 + (10 + 18 * h2(i, 6)) * age * life - 6 * Math.sin(age * 3);
          const blue = h2(i, 7) < .3, a = Math.sin(Math.PI * Math.min(1, age * 1.4)) * .85;
          K.dab(ctx, x, y, 1.4 + h2(i, 8) * 2.4, .7 + h2(i, 9) * .6, h2(i, 10) * 3, blue ? K.blueC() : K.inkC(), a);
        }
      });
    }
  };
  /* s10 the fall: separate puffs burst low and sideways from the impact, roll out, thin and break.
     Most sit behind the small one (pass 'back') so it stays visible; the two that roll furthest pass in front. */
  function fall10(ctx, f, cam, front) {
    const st = ST.s10, mk = marks('s10'), ft = st.fallTo, nb = st.newborn, sc = st.scale, t = f.tq, gy = mk.ground || st.ground;
    inM(ctx, PEL.camM(cam, 1), () => {
      if (!front) { const age = (t - T.wobble - .15) / .9; if (age > 0 && age < 1) puff(ctx, 'ash', 3, age, nb[0] + sc * 6, gy + 2, sc * 7, .55, false); }
      for (let i = 0; i < 8; i++) {
        const outer = i >= 6; if (outer !== front) continue;
        const dir = i % 2 ? 1 : -1, te = T.fall + h2(i, 40) * .1, life = 1.3 + h2(i, 41) * .7, age = (t - te) / life; if (age <= 0 || age >= 1) continue;
        const go = 1 - Math.pow(1 - Math.min(1, age * 1.6), 3), reach = sc * (outer ? 30 : 12 + 14 * h2(i, 42));
        const x = ft[0] + sc * 16 + dir * (sc * (34 + 8 * h2(i, 43)) + reach * go) + 18 * gust(t, ft[0]) * age, y = gy + 3 - sc * (1 + 3 * h2(i, 44)) * go;
        puff(ctx, 'grit', i + 20, age, x, y, sc * (outer ? 20 : 22 + 10 * h2(i, 45)), .95, dir < 0, dir * .25 * go);
      }
      if (front) return;
      // grit bouncing out from the impact
      for (let i = 0; i < 14; i++) {
        const dt0 = t - T.fall; if (dt0 < 0) break;
        const vx = (h2(i, 50) - .5) * sc * 60, vy = -sc * (8 + 18 * h2(i, 51)), gr = sc * 160, land = -2 * vy / gr, dt = Math.min(dt0, land);
        K.dab(ctx, ft[0] + vx * dt, gy - 1 + vy * dt + .5 * gr * dt * dt, sc * .55, sc * .32, h2(i, 52) * 3, [128, 122, 114], .9);
      }
    });
  }
  SH.s10 = {
    back(ctx, f, cam) {
      if (setOf('s10') && marks('s10').look !== 'bleached') drain(ctx, 1);
      markGlints(ctx, cam, 's10', f.tq, [255, 252, 244], 40, .9);
      drawMarks(ctx, cam, 's10', 'back', f.tq, () => MPAL.s10);
      fall10(ctx, f, cam, false);
    },
    mid(ctx, f, cam) {
      // the outermost two puffs roll out past its ends, in front
      fall10(ctx, f, cam, true);
    },
    front(ctx, f, cam) { drawMarks(ctx, cam, 's10', 'front', f.tq, () => MPAL.s10, { k: .7 }); }
  };

  /* s12: the decision. The set is painted drained; a little warmth creeps back in. */
  SH.s12 = {
    back(ctx, f) {
      const a = .22 * smooth(.25, 1, f.u); if (a < .005) return;
      ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = a; ctx.fillStyle = 'rgb(246,196,170)'; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore();
    }
  };

  /* s13: dust settling where it fell; a small puff at the kickstand and at his knee. */
  SH.s13 = {
    back(ctx, f, cam) { markGlints(ctx, cam, 's13', f.tq, [255, 236, 214], 40, .8); drawMarks(ctx, cam, 's13', 'back', f.tq, () => MPAL.s13); },
    mid(ctx, f, cam) {
      const st = ST.s13, mk = marks('s13'), nb = mk.newborn || st.newborn, bk = mk.bike || st.bike, kn = mk.kneel || st.kneel, sc = st.scale, t = f.tq;
      inM(ctx, PEL.camM(cam, 1), () => {
        // the last of the fall's dust: low, broken, sinking and thinning
        for (let i = 0; i < 6; i++) { const age = .55 + .45 * clamp((t - 38.0) / (1.6 + h2(i, 60) * .9), 0, 1); if (age >= 1) continue; puff(ctx, 'dusk', 30 + i, age, nb[0] + (h2(i, 61) - .5) * sc * 70 + 12 * (t - 38), st.ground + 4 + 4 * (age - .55), sc * (26 + 10 * h2(i, 62)), .55, i % 2 === 0); }
        { const age = (t - T.kick) / .9; if (age > 0 && age < 1) puff(ctx, 'dusk', 5, age, bk[0] - 7 * sc, st.ground + 1, sc * 9, .5, true); }
        { const age = (t - T.kneel[1] + .35) / 1.1; if (age > 0 && age < 1) puff(ctx, 'dusk', 6, age, kn[0] + 4 * sc, st.ground + 2, sc * 14, .45, false); }
      });
    },
    front(ctx, f, cam) { drawMarks(ctx, cam, 's13', 'front', f.tq, () => MPAL.s13, { k: .7 }); }
  };

  /* s14 to s16: the air holds its breath. A few seed fluffs drift, almost nothing. */
  SH.s14 = { front(ctx, f) { fluffs(ctx, f, [{ x: 1500, y: 300, vx: -9, vy: -4, L: 13, rot: .3, s: 141, a: .55, col: [250, 238, 222] }, { x: 330, y: 220, vx: 6, vy: -3, L: 9, rot: -.2, s: 142, a: .4, col: [250, 238, 222] }]); } };
  SH.s15 = { back(ctx, f, cam) { markGlints(ctx, cam, 's15', f.tq, [252, 222, 200], 40, .7); drawMarks(ctx, cam, 's15', 'back', f.tq, () => MPAL.s15, { k: .5 }); },
    front(ctx, f, cam) { drawMarks(ctx, cam, 's15', 'front', f.tq, () => MPAL.s15, { k: .45 }); },
    mid(ctx, f, cam) { inM(ctx, PEL.camM(cam, 1), () => fluffs(ctx, f, [{ x: 1500, y: 520, vx: -14, vy: -6, L: 6, rot: .4, s: 151, a: .55, col: [248, 232, 222] }, { x: 760, y: 380, vx: 9, vy: -5, L: 5, rot: -.3, s: 152, a: .45, col: [248, 232, 222] }, { x: 1080, y: 250, vx: -6, vy: 3, L: 4, rot: .1, s: 153, a: .35, col: [248, 232, 222] }])); } };
  SH.s16 = { front(ctx, f) { fluffs(ctx, f, [{ x: 1700, y: 180, vx: -16, vy: 4, L: 22, rot: .2, s: 161, a: .28, col: [246, 226, 226] }]); } };

  /* =========================================================================================
     The stopwatch hand: steps once per tick from T.tick0 (first tick AT tick0), with a small recoil.
     ========================================================================================= */
  const STEP = TAU / 60;   // the dial has sixty marks: one mark per tick
  function handAngle(t) {
    if (t < T.tick0) return -Math.PI / 2;
    const x = (t - T.tick0) * T.tickHz, n = Math.floor(x + 1e-6) + 1, ph = (x - (n - 1)) / T.tickHz;
    const rec = STEP * (.45 * Math.exp(-ph * 34) * Math.cos(ph * 90));
    return -Math.PI / 2 + n * STEP + rec;
  }
  function stopwatchHand(ctx, w, t, face, light) {
    const a = handAngle(t), r = w.r, c = Math.cos(a), s = Math.sin(a), wt = Math.max(1.6, r * .06);
    if (face) {   // only when no painter gave us a face
      const P = arc(w.x, w.y, r, r * .98, 0, TAU, 30); K.cel(ctx, P, K.graded('#efe6d2'), K.graded('#c9bfae'), { dx: -r * .06, dy: -r * .06 });
      K.line(ctx, P, { w: wt * .8, seed: 181 });
      for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; K.line(ctx, [[w.x + Math.cos(q) * r * .78, w.y + Math.sin(q) * r * .78], [w.x + Math.cos(q) * r * .9, w.y + Math.sin(q) * r * .9]], { w: wt * .5, seed: 190 + i, over: 0 }); }
    }
    const tip = [w.x + c * r * .84, w.y + s * r * .84], tail = [w.x - c * r * .24, w.y - s * r * .24];
    // its shadow on the dial, away from the light
    const lx = light ? -light[0] : .3, ly = light ? -light[1] : .9, so = r * .045;
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    K.line(ctx, [[tail[0] + lx * so, tail[1] + ly * so], [tip[0] + lx * so, tip[1] + ly * so]], { w: wt * 1.2, col: [150, 130, 140], a: .45, seed: 182, over: 0, t0: .05, t1: .5, still: true });
    ctx.restore();
    // a solid tapered core so it reads from across a room, then the pencil over it
    ctx.fillStyle = css(K.inkC()); ctx.beginPath(); ctx.moveTo(tail[0] - s * wt * .9, tail[1] + c * wt * .9); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(tail[0] + s * wt * .9, tail[1] - c * wt * .9); ctx.closePath(); ctx.fill();
    K.line(ctx, [tail, [w.x, w.y], tip], { w: wt * 1.15, seed: 183, over: 0, t0: .04, t1: .55, wob: .3, still: true });
    K.line(ctx, [[tail[0] - c * r * .01, tail[1] - s * r * .01], [w.x - c * r * .1, w.y - s * r * .1]], { w: wt * 2.2, seed: 184, over: 0, t0: .3, t1: .3, wob: .2, still: true });
    ctx.fillStyle = css(K.inkC()); ctx.beginPath(); ctx.ellipse(w.x, w.y, r * .07, r * .065, a, 0, TAU); ctx.fill();
    ctx.fillStyle = css(K.graded('#d9cdb4')); ctx.beginPath(); ctx.ellipse(w.x - r * .015, w.y - r * .02, r * .025, r * .022, 0, 0, TAU); ctx.fill();
  }

  /* s17 over the shoulder: verge grass down the road; the small far stopwatch hand (racks with the gate). */
  SH.s17 = {
    back(ctx, f, cam) {
      const st = ST.s17, mk = marks('s17'), w = mk.watch || st.watch, d = mk.gateD || layerD('s17', /gate/i, 1);
      markGlints(ctx, cam, 's17', f.tq, [248, 214, 196], 40, .7);
      drawMarks(ctx, cam, 's17', 'back', f.tq, () => MPAL.s17);
      inM(ctx, PEL.camM(cam, d), () => stopwatchHand(ctx, w, f.t, !setOf('s17'), st.light));
    }
  };

  /* =========================================================================================
     s18 the long final wide: the slope of grass the gust runs across at 56.6 like a wave; bent
     grass and pollen where the procession passes; glints on the sea; two gulls; the stopwatch,
     big and readable, the last thing moving. Near the very end the grass settles.
     ========================================================================================= */
  let F18 = null, S18POLY = null, SWEEP = null, F18OK = null;
  /* the gust made visible: a pale sheen of turned-over grass that runs across the slope with the gust's
     peak (x = (t - t0) / rate, the same travel PEL.gust uses), clipped to the grass */
  function sweep(ctx, poly, t, t0, rate, y0, y1, col, amp) {
    if (!SWEEP || !poly) return; const xp = (t - t0) / rate; if (xp < -900 || xp > W + 900) return;
    ctx.save(); ctx.beginPath(); K.trace(ctx, poly); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = (amp || .8) * smooth(-560, -200, xp) * (1 - smooth(W + 100, W + 500, xp));
    ctx.drawImage(SWEEP, xp - 340, y0, 680, y1 - y0); ctx.restore();
  }
  const FOLLOW = [0].concat(ST.s18.follow || [.09, .17, .25, .33, .41]);
  function riders18(t) {
    const st = ST.s18, u0 = st.heroU(t), out = [];
    for (let k = 0; k < FOLLOW.length; k++) { const u = u0 - FOLLOW[k]; if (u <= 0 && k) continue; const p = st.path(u); out.push({ x: p[0], y: p[1], s: p[2] * (k ? .9 : 1), u }); }
    return out;
  }
  const sc18 = y => clamp(lerp(.46, 1.55, (y - 622) / 283), .3, 2.2);
  function push18(rs) {
    return b => {
      let bend = 0, hm = 1;
      for (const r of rs) { const wgt = r.w || 1; const dx = b.x - r.x, dy = (b.y - r.y) * 2.2, rad = 64 * r.s, d = Math.hypot(dx, dy); if (d < rad) { const k = 1 - d / rad; bend += Math.sign(dx || 1) * 1.3 * k * wgt; hm *= 1 - .55 * k * wgt; } }
      return [bend, hm];
    };
  }
  const gatePass = id => { const s = setOf(id); const L = s && (s.layers || []).find(L => L.name === 'gate'); return L ? (L.pass || 'back') : 'back'; };
  function watch18(ctx, f, cam) { const st = ST.s18, mk = marks('s18'); inM(ctx, PEL.camM(cam, layerD('s18', /^gate$/, 1)), () => stopwatchHand(ctx, mk.watch || st.watch, f.t, !setOf('s18'), st.light)); }
  SH.s18 = {
    back(ctx, f, cam) {
      const t = f.tq, dyn = 1 - smooth(59.0, 59.7, t);
      markGlints(ctx, cam, 's18', t, [250, 218, 200], 60, .55 + .3 * dyn);
      // gulls: two, out over the sea, gone before the end
      inM(ctx, PEL.camM(cam, .2), () => {
        const gc = [84, 70, 92], u = f.t - 54.8;
        if (u < 4.6) gull(ctx, 760 - 70 * u, 470 - 10 * u + 4 * Math.sin(u), .9, t, 11, gc, -1);
        if (u < 3.4) gull(ctx, 520 - 90 * u, 505 - 6 * u, .75, t + .4, 12, gc, -1);
      });
      const rs = riders18(f.t).concat(riders18(f.t - .45).map(r => Object.assign(r, { w: .45 }))), o = { sheen: sheen18, push: push18(rs), dyn, waveK: 1.5 };
      if (F18) inM(ctx, PEL.camM(cam, 1), () => { for (const b of F18) blade(b, t, o); flushBlades(ctx, MPAL.s18land); });
      if (F18OK) bandBlades(ctx, cam, t, { t0: 56.35, rate: .00105, cw: 40, ch: 28, y0: 610, y1: 1080, dens: .7, seed: 1818, ok: F18OK, size: y => .85 * sc18(y), sheen: sheen18w, waveK: 2.0, k: 1.2, cols: ['#544e5c', '#787060', '#a5957a', '#f0cfc0'] });
      drawMarks(ctx, cam, 's18', 'back', t, k => k === 'grassFg' || k === 'grass' ? MPAL.s18fg : MPAL.s18land, o);
      // pollen lifted where they pass
      inM(ctx, PEL.camM(cam, 1), () => {
        for (let k = Math.floor((t - 1.4) * 12); k <= Math.floor(t * 12 + 1e-6); k++) {
          const te = k / 12, age = (t - te) / 1.4; if (age < 0 || age >= 1 || te < 54.8) continue;
          riders18(te).forEach((r, j) => { for (let q = 0; q < 2; q++) { const v = k * 13 + j * 3 + q; if (h2(v, 1) > .6) continue; const x = r.x + (h2(v, 2) - .5) * 50 * r.s + 30 * gust(t, r.x) * age, y = r.y - 4 * r.s - (8 + 24 * h2(v, 3)) * r.s * age; K.dab(ctx, x, y, 2.4 * r.s, 1.2 * r.s, h2(v, 4) * 3, [246, 222, 176], .85 * Math.sin(Math.PI * age)); } });
        }
      });
      if (gatePass('s18') === 'back') watch18(ctx, f, cam);
    },
    mid(ctx, f, cam) {
      // blades just in front of each rider's wheels, so they ride IN the grass
      const t = f.tq, rs = riders18(f.t), dyn = 1 - smooth(59.0, 59.7, t), near = [];
      const pool = (F18 || []).concat(...((marksField('s18') || []).filter(l => l.key === 'grassFar').map(l => l.blades)));
      for (const b of pool) for (const r of rs) if (b.y > r.y - 1 && b.y < r.y + 12 * r.s && Math.abs(b.x - r.x) < 50 * r.s) { near.push(b); break; }
      inM(ctx, PEL.camM(cam, 1), () => { for (const b of near) blade(b, t, { sheen: sheen18, push: push18(rs), dyn, waveK: 1.15 }); flushBlades(ctx, MPAL.s18land); });
    },
    front(ctx, f, cam) {
      const t = f.tq, dyn = 1 - smooth(59.0, 59.7, t);
      drawMarks(ctx, cam, 's18', 'front', t, () => MPAL.s18fg, { sheen: sheen18, dyn, k: .7, waveK: 1.0 });
      if (gatePass('s18') === 'front') watch18(ctx, f, cam);
    }
  };

  /* =========================================================================================
     init: prepaint what is static. finish: the last pass over every frame.
     ========================================================================================= */
  /* =========================================================================================
     ROUND 2: the world made visibly alive (judged on 420 px strips: everything here is sized to
     survive that). Each block wraps the shot's earlier hooks.
     ========================================================================================= */
  const wrap = (id, pass, fn, after) => { const S = SH[id] = SH[id] || {}, prev = S[pass]; S[pass] = (ctx, f, cam) => { if (after && prev) prev(ctx, f, cam); fn(ctx, f, cam); if (!after && prev) prev(ctx, f, cam); }; };
  let SMOKE = null, WISP = null, SEAMASK01 = null, SEAM01 = null, SHEETS04 = null, SHEET05 = null, TMP = null;
  function paintSmoke() { const cv = K.canvas(120, 120), x = cv.getContext('2d'), R = rng(3131); for (let i = 0; i < 7; i++) { const a0 = R() * TAU; K.brush(x, arc(60 + (R() - .5) * 20, 60 + (R() - .5) * 20, 26 + R() * 14, 22 + R() * 10, a0, a0 + 2.6, 10), 16 + R() * 10, [196, 204, 226], { seed: 3140 + i, a: .55, dry: .35, bristle: 2.4 }); } return K.softCopy(cv, 1.6); }
  function paintWisps() { const out = []; for (let k = 0; k < 3; k++) { const cv = K.canvas(700, 90), x = cv.getContext('2d'), R = rng(3200 + k); for (let i = 0; i < 9; i++) { const y = 25 + R() * 40, x0 = 20 + R() * 200, l = 300 + R() * 360; K.brush(x, [[x0, y], [x0 + l * .5, y - 6 + R() * 12], [x0 + l, y - 10 + R() * 8]], 6 + R() * 12, [255, 246, 232], { seed: 3210 + k * 20 + i, a: .55, dry: .55, bristle: 2.6 }); } out.push(cv); } return out; }
  function wisps(ctx, f, cam, d, list, a) { if (!WISP) return; inM(ctx, PEL.camM(cam, d), () => { ctx.save(); for (const w of list) { ctx.globalAlpha = a * (w.a || 1); ctx.drawImage(WISP[w.k % 3], w.x + w.v * (f.t - f.sh.t0), w.y, 700 * w.s, 90 * w.s); } ctx.restore(); }); }
  function flock(ctx, f, cam, d, list, col) { inM(ctx, PEL.camM(cam, d), () => { const u = f.t - f.sh.t0; for (const g of list) gull(ctx, g.x + g.vx * u, g.y + g.vy * u + 6 * Math.sin(u * 1.3 + g.seed), g.s, f.tq + g.seed * .13, g.seed, col, Math.sign(g.vx) || 1); }); }
  // a pixel from a painted layer (world coords): for exposing the wall behind a lifted paper corner
  function sample(set, name, x, y) { const L = set && set.layers.find(l => l.name === name); if (!L) return [120, 128, 150]; try { const d = L.x.getImageData(Math.round(x - L.ox), Math.round(y - L.oy), 1, 1).data; return [d[0], d[1], d[2]]; } catch (e) { return [120, 128, 150]; } }
  // a pinned sheet's free corner lifting off the wall: the wall shows in shadow beneath, the paper's back curls up
  function sheetGeo(sh, set, layer, dir) {
    const c = [sh.x + sh.w / 2, sh.y + sh.h / 2], ct = Math.cos(sh.tilt || 0), st = Math.sin(sh.tilt || 0), P = (u, v) => [c[0] + u * ct - v * st, c[1] + u * st + v * ct];
    const f = .3, k = P(dir * sh.w / 2, sh.h / 2), a = P(dir * sh.w / 2 - dir * sh.w * f, sh.h / 2), b = P(dir * sh.w / 2, sh.h / 2 - sh.h * f * 1.15);
    const wall = sample(set, layer, k[0] + dir * 14, k[1] + 12), paper = sample(set, layer, (a[0] + b[0]) / 2 - dir * 8, (a[1] + b[1]) / 2 - 8);
    return { k, a, b, wall, paper, n: sh.n || 0, cx: c[0] };
  }
  function flap(ctx, g, L, seed) {
    if (L < .02) return;
    const { k, a, b } = g, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, rf = [2 * mx - k[0], 2 * my - k[1]], lift = Math.min(1.1, L);
    const c2 = [lerp(k[0], rf[0], lift * .8) - (b[1] - a[1]) * .12 * lift, lerp(k[1], rf[1], lift * .8) - 14 * lift];
    K.fill(ctx, [a, k, b], tone(g.wall, -.18 * Math.min(1, L * 2)));
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; K.fill(ctx, [a, [c2[0] + 7, c2[1] + 10], b], [150, 146, 170], { a: .35 * Math.min(1, L * 2) }); ctx.restore();
    const ctl = [lerp(mx, c2[0], .55) + 6, lerp(my, c2[1], .55) - 4], fl = crom([a, ctl, c2, b], 4).concat([[mx, my]]);
    K.cel(ctx, crom([a, ctl, c2], 4).concat([b]), tone(g.paper, -.05), tone(g.paper, -.2), { dx: 3, dy: 3, edge: 0 });
    K.line(ctx, crom([a, ctl, c2], 4).concat([b]), { w: 1.6, a: .7, seed, over: .5, wob: .5 });
  }
  // s04: the draught of his passing lifts the free corners; gusts flutter them
  function s04Sheets(ctx, f, cam) {
    if (!SHEETS04) return;
    const t = f.tq, bx = ST.s04.bikeX(f.t);
    inM(ctx, PEL.camM(cam, layerD('s04', /^wall$/, 1)), () => {
      for (const g of SHEETS04) {
        const near = Math.exp(-Math.pow((g.cx - bx) / 280, 2)), after = clamp((bx - g.cx) / 500 + .3, 0, 1) * Math.exp(-Math.max(0, bx - g.cx) / 900);
        const L = .12 + .9 * near + .3 * after + .22 * Math.max(0, gust(t, g.cx) - .2) + .26 * n1(t * 8 + g.n * 3, g.n) * (near + .3);
        flap(ctx, g, L, 4400 + g.n * 3 + (g.dir > 0 ? 1 : 0));
      }
    });
  }
  // leaves blown along the yard
  function yardLeaves(ctx, f, cam) {
    const gy = ST.s04.ground, t = f.tq, u = t - 6.4;
    inM(ctx, PEL.camM(cam, 1), () => {
      for (let i = 0; i < 8; i++) {
        const v = 170 + 140 * h2(i, 1), x = -200 + h2(i, 2) * 1400 + v * u + 30 * n1(u * 1.3, i), hop = Math.abs(Math.sin(u * (5 + 3 * h2(i, 3)) + i)) * (16 + 22 * h2(i, 4)), y = gy - 6 - hop - 40 * h2(i, 5), rot = u * (6 + 6 * h2(i, 6)) * (i % 2 ? 1 : -1);
        const col = i % 3 === 0 ? [176, 140, 84] : i % 3 === 1 ? [122, 120, 78] : [196, 168, 108];
        K.dab(ctx, x, y, 22, 8 * (.5 + .5 * Math.abs(Math.cos(rot))), rot, col, .95);
        K.line(ctx, [[x - Math.cos(rot) * 11, y - Math.sin(rot) * 11], [x + Math.cos(rot) * 11, y + Math.sin(rot) * 11]], { w: 1.1, a: .6, seed: 4500 + i, over: 0 });
      }
    });
  }
  wrap('s04', 'back', (ctx, f, cam) => s04Sheets(ctx, f, cam), true);
  wrap('s04', 'mid', (ctx, f, cam) => yardLeaves(ctx, f, cam), true);
  // s05: once his hand lets go, the corner of 61 lifts and settles
  wrap('s05', 'back', (ctx, f, cam) => {
    if (!SHEET05) return; const t = f.tq, r = T.brush[2];
    const L = key(t, [[r - .05, 0], [r + .25, .7, 'out'], [r + .55, .42, 'io'], [r + .85, .56, 'io'], [14, .5]]) + (t > r ? .07 * n1(t * 6, 55) : 0);
    inM(ctx, PEL.camM(cam, layerD('s05', /^wall$/, 1)), () => flap(ctx, SHEET05, L, 4600));
  }, true);

  /* s01: chimney smoke rising and bending, the last stars going out, a sheen on the sea, one gull */
  wrap('s01', 'back', (ctx, f, cam) => {
    const mk = marks('s01'), t = f.tq;
    // stars, going out one by one as the sky pales
    inM(ctx, PEL.camM(cam, 0), () => {
      for (let i = 0; i < 46; i++) { const x = h2(i, 1) * W, y = 20 + Math.pow(h2(i, 2), 1.4) * 330, off = .2 + h2(i, 3) * 2.6, a = (1 - smooth(off - .25, off + .1, t)) * (.6 + .4 * Math.sin(t * (6 + 5 * h2(i, 4)) + i)); if (a < .05) continue; const r = 1.6 + 2.4 * h2(i, 5); K.dab(ctx, x, y, r * 2.6, r * .5, 0, [236, 236, 250], a); K.dab(ctx, x, y, r * 2.2, r * .45, Math.PI / 2, [236, 236, 250], a * .8); }
    });
    // the sea: long pale strokes sliding slowly, only where the sea shows between the roofs
    if (SEAMASK01 && SEAM01) {
      const m = SEAM01, tc = TMP.getContext('2d');
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, TMP.width, TMP.height);
      for (let i = 0; i < 30; i++) { const P = 2.6 + h2(i, 11) * 2.2, ph = h2(i, 12) * P, k = Math.floor((t + ph) / P), u = (t + ph) / P - k, y = 4 + Math.pow(h2(i * 9 + k, 13), 1.2) * (m.h - 8), x = h2(i * 9 + k, 14) * TMP.width + u * 60; K.dab(tc, x, y, 60 + h2(i, 15) * 120, 1.6 + y / m.h * 2, 0, [178, 196, 232], .55 * Math.sin(Math.PI * u)); }
      tc.globalCompositeOperation = 'destination-in'; tc.drawImage(SEAMASK01, 0, 0);
      inM(ctx, PEL.camM(cam, m.d), () => ctx.drawImage(TMP, m.ox, m.oy));
    }
    // chimney smoke: soft puffs rising, leaning and stretching with the dawn air
    if (SMOKE && mk.chimneys) {
      for (const [cx, cy] of mk.chimneys) {
        const d = cy < 640 ? layerD('s01', /^farTown$/, .45) : 1, sz = d < 1 ? .7 : 1;
        inM(ctx, PEL.camM(cam, d), () => {
          for (let j = 0; j < 22; j++) { const age = frac(t * .22 + j / 22 + h2(Math.round(cx), 1)), rise = age * 210 * sz, x = cx + (Math.pow(age, 1.7) * 150 + 14 * n1(t * .6 + age * 3, Math.round(cx))) * sz, y = cy - 6 - rise, w = (34 + 110 * age) * sz; ctx.globalAlpha = .26 * Math.min(1, age * 6) * Math.pow(1 - age, 1.3); ctx.drawImage(SMOKE, x - w / 2, y - w * .45, w, w * .9); }
          ctx.globalAlpha = 1;
        });
      }
    }
    // one gull, pale against the dark, crossing
    inM(ctx, PEL.camM(cam, .1), () => gull(ctx, 200 + 160 * f.t, 210 - 18 * f.t, 1.6, t, 21, [214, 220, 236], 1));
  }, true);

  /* s06: the hillside wave (pale undersides running across it), high wisps, a flock of gulls */
  let S06HILL = null;
  wrap('s06', 'back', (ctx, f, cam) => {
    const t = f.tq;
    wisps(ctx, f, cam, .06, [{ k: 0, x: 100, y: 110, v: 38, s: 1.1 }, { k: 1, x: 900, y: 190, v: 30, s: .9, a: .8 }, { k: 2, x: -500, y: 60, v: 44, s: 1.3, a: .7 }], .7);
    flock(ctx, f, cam, .1, [{ x: -120, y: 250, vx: 120, vy: -6, s: 2.3, seed: 31 }, { x: -60, y: 225, vx: 118, vy: -8, s: 2.1, seed: 32 }, { x: -180, y: 280, vx: 124, vy: -4, s: 2.0, seed: 33 }, { x: -20, y: 268, vx: 115, vy: -5, s: 2.2, seed: 34 }, { x: -240, y: 238, vx: 121, vy: -7, s: 1.9, seed: 35 }], [92, 86, 108]);
    if (S06HILL) bandBlades(ctx, cam, t, { t0: 15.55, rate: .00105, cw: 34, ch: 26, y0: 690, y1: 1080, dens: .85, seed: 606, ok: (x, y) => y > PEL.bg.yAt(S06HILL, x) + 10, size: y => 1.0 + 1.6 * clamp((y - 700) / 380, 0, 1), sheen: sheen06, waveK: 2.0, k: 1.2, cols: ['#6c7f42', '#a3a24c', '#d2bf5a', '#fbf2c8'] });
  }, false);

  /* s09: the colour drains FROM the drawing: bare paper spreads out from where the newborn is being
     drawn, with a soft, ragged, paper-like edge, and has taken the whole frame by the cut */
  function spreadDrain(ctx, f, cam) {
    const nb = ST.s09.newborn, t = f.t, u = smooth(T.sketch[0] - .1, PEL.CUTS[9] - .05, t), r = 3000 * Math.pow(u, 1.25);
    if (r < 2) return;
    if (u > .995) { drain(ctx, .85); return; }
    inM(ctx, PEL.camM(cam, 1), () => {
      const ring = (rr, q) => { const P = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, w = 1 + .2 * n1(a * 2.2, 901 + q) + .09 * n1(a * 9, 902 + q) + .04 * n1(a * 23 + f.d * .0, 903); P.push([nb[0] + Math.cos(a) * rr * w, nb[1] - 40 + Math.sin(a) * rr * w * .82]); } return P; };
      for (let q = 0; q < 3; q++) {
        const rr = r - q * (40 + r * .05); if (rr <= 0) continue; const P = ring(rr, q);
        ctx.save(); ctx.beginPath(); K.trace(ctx, P); ctx.clip();
        const bb = PEL.bbox(P), xr = viewX(cam, 1, 0), x0 = Math.max(bb[0], xr[0] - 20), x1 = Math.min(bb[2], xr[1] + 20), y0 = Math.max(bb[1], -100), y1 = Math.min(bb[3], H + 100);
        if (x1 > x0 && y1 > y0) { ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .47; ctx.fillStyle = 'rgb(128,128,128)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .11; ctx.fillStyle = 'rgb(244,239,228)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
        ctx.restore();
      }
      if (u < .97) { const P = ring(r + 6, 0); K.line(ctx, P.concat([P[0]]), { w: 1.4, col: [150, 140, 128], a: .22, seed: 909, wob: 2, over: 0 }); }
    });
  }
  SH.s09.back = (ctx, f, cam) => {
    const a = .5 * smooth(.3, 1, f.u);
    spreadDrain(ctx, f, cam);
    markGlints(ctx, cam, 's09', f.tq, drained([255, 240, 200], a), 70, .9);
    drawMarks(ctx, cam, 's09', 'back', f.tq, () => pal4(PALS.gold, a), { k: 1.6 });
  };

  /* s14 and s16: the out-of-focus world breathes: big soft grass-heads nodding, slow light */
  function grassHeads(ctx, f, list, cols, light, amt) {
    const t = Math.floor(f.t * 8) / 8;
    K.soft(ctx, amt || 5, c => {
      if (light) { const lx = light.x + 160 * n1(t * .25, 71), a = light.a * (.65 + .35 * n1(t * .4, 72)); c.save(); c.globalCompositeOperation = 'screen'; K.softBlob(c, lx, light.y, light.r, light.col, a); c.restore(); }
      for (const g of list) {
        const nod = g.a + .2 * n1(t * .45, g.seed) + .09 * Math.sin(t * 1.15 + g.seed), L = g.L, pts = [];
        for (let i = 0; i <= 10; i++) { const v = i / 10, an = nod * v * v; pts.push([g.x + Math.sin(an) * L * v, g.y - Math.cos(an) * L * v]); }
        c.strokeStyle = css(cols[0]); c.lineWidth = g.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.stroke();
        const R = rng(g.seed);
        for (let i = 0; i < 26; i++) { const v = .62 + .4 * R(), an = nod * v * v + (R() - .5) * .5, px = g.x + Math.sin(nod * v * v) * L * v + Math.cos(an) * (R() - .5) * 30, py = g.y - Math.cos(nod * v * v) * L * v + (R() - .5) * 18; K.dab(c, px, py, (22 + R() * 18) * (amt > 12 ? 2 : 1), (7 + R() * 5) * (amt > 12 ? 2.2 : 1), an - Math.PI / 2 + (R() - .5) * .6, R() < .5 ? cols[1] : cols[2], .9); }
      }
    });
  }
  const BIGFLUFF = (list) => (ctx, f) => K.soft(ctx, 1.8, c => fluffs(c, f, list));
  wrap('s14', 'back', (ctx, f) => { ctx.save(); ctx.globalAlpha = .45; grassHeads(ctx, f, [{ x: 1800, y: 1250, L: 900, a: -.1, w: 18, seed: 1401 }, { x: 1905, y: 1260, L: 1000, a: -.05, w: 20, seed: 1403 }], [[178, 182, 150], [168, 172, 140], [232, 222, 190]], { x: 1500, y: 300, r: 700, col: [255, 226, 180], a: .5 }, 16); ctx.restore(); }, true);
  SH.s14.front = BIGFLUFF([{ x: 1700, y: 260, vx: -38, vy: -10, L: 34, rot: .4, s: 141, a: .8, col: [252, 242, 226] }, { x: 1300, y: 140, vx: 26, vy: 8, L: 26, rot: -.3, s: 142, a: .7, col: [252, 242, 226] }, { x: 1100, y: 120, vx: -24, vy: 12, L: 22, rot: .1, s: 143, a: .6, col: [252, 242, 226] }]);
  wrap('s16', 'back', (ctx, f) => grassHeads(ctx, f, [{ x: 120, y: 1200, L: 900, a: .2, w: 9, seed: 1601 }, { x: 380, y: 1220, L: 760, a: -.1, w: 8, seed: 1602 }, { x: 1720, y: 1200, L: 880, a: -.16, w: 9, seed: 1603 }, { x: 1900, y: 1180, L: 760, a: .12, w: 8, seed: 1604 }], [[112, 84, 104], [92, 70, 92], [236, 200, 192]], { x: 500, y: 300, r: 650, col: [255, 214, 200], a: .3 }), true);
  SH.s16.front = BIGFLUFF([{ x: 1750, y: 200, vx: -46, vy: 10, L: 40, rot: .2, s: 161, a: .6, col: [250, 230, 228] }, { x: 300, y: 820, vx: 34, vy: -14, L: 30, rot: -.2, s: 162, a: .5, col: [250, 230, 228] }]);

  /* s18: the grass moves all through, wisps drift, gulls cross, the sea glitters */
  wrap('s18', 'back', (ctx, f, cam) => {
    wisps(ctx, f, cam, .04, [{ k: 0, x: 900, y: 70, v: 26, s: 1.2 }, { k: 2, x: 1500, y: 150, v: 20, s: 1, a: .8 }], .55);
    markGlints(ctx, cam, 's18', f.tq, [252, 226, 210], 110, .95, true);
    flock(ctx, f, cam, .2, [{ x: 900, y: 380, vx: -110, vy: -8, s: 1.9, seed: 41 }, { x: 980, y: 410, vx: -104, vy: -6, s: 1.7, seed: 42 }, { x: 1060, y: 395, vx: -112, vy: -9, s: 1.6, seed: 43 }].filter(() => f.t < 58.6), [74, 62, 84]);
  }, false);

  /* =========================================================================================
     ROUND 3: the world reacts to them, and the finish tape nobody broke.
     ========================================================================================= */
  // the finish tape: pale cloth, bellying and fluttering in the wind, tied to both posts, intact
  function tape(ctx, t, xa, xb, y, sc, seed) {
    const g = gust(t, xa), n = 28, span = xb - xa, sag = sc * (9 + 7 * g), up = [], dn = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, env = 4 * u * (1 - u), ph = TAU * (2.2 * u - t * 1.9) + seed;
      const yy = y + sag * env + sc * (2.2 + 4 * g) * env * Math.sin(ph) + sc * 1.2 * env * n1(u * 3 + t * 2.3, seed);
      const tw = Math.abs(Math.cos(ph * .5 + 1.3 * n1(u * 2 + t, seed + 1))), w = sc * (1.2 + 2.4 * tw);
      up.push([xa + span * u, yy - w / 2]); dn.push([xa + span * u, yy + w / 2]);
    }
    const P = up.concat(dn.slice().reverse());
    K.cel(ctx, P, [244, 236, 220], [204, 194, 184], { dx: 0, dy: -sc * 1.1, edge: 0 });
    K.line(ctx, up, { w: Math.max(1, sc * .45), a: .55, seed, over: 0, wob: .3 }); K.line(ctx, dn, { w: Math.max(1, sc * .45), a: .55, seed: seed + 1, over: 0, wob: .3 });
    // the knots and their tails
    for (const [x, s0] of [[xa, -1], [xb, 1]]) {
      const yk = y; K.dab(ctx, x, yk, sc * 3.2, sc * 2.2, .3, [236, 226, 210], 1);
      const tl = [[x, yk], [x + s0 * sc * 4 + sc * 6 * g, yk + sc * 6 + sc * 2 * n1(t * 4, seed + 7)], [x + s0 * sc * 3 + sc * 11 * g, yk + sc * 12 + sc * 3 * n1(t * 5, seed + 8)]];
      K.line(ctx, crom(tl, 4), { w: sc * 1.6, col: [236, 226, 210], a: .95, seed: seed + 9, over: 0, wob: .2 });
    }
  }
  // bunting: small pennants on a sagging string, each swinging and flicking in the wind
  const BUNT = [[206, 176, 112], [138, 156, 182], [238, 230, 210], [150, 168, 132], [190, 160, 176]];
  function bunting(ctx, t, a, b, sag, n, sz, seed) {
    const pt = u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u)];
    const line = []; for (let i = 0; i <= 12; i++) line.push(pt(i / 12));
    K.line(ctx, line, { w: Math.max(.8, sz * .08), a: .6, seed, over: 0, wob: .3 });
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, p = pt(u), g = gust(t - u * .2, p[0]), sw = .55 * g + .3 * n1(t * 6 + i * 1.7, seed + i), fl = .5 + .5 * Math.abs(Math.cos(t * 9 + i * 2.1));
      const tip = [p[0] + Math.sin(sw) * sz, p[1] + Math.cos(sw) * sz], half = sz * .32 * fl;
      K.cel(ctx, [[p[0] - half, p[1]], [p[0] + half, p[1]], tip], BUNT[i % BUNT.length], tone(BUNT[i % BUNT.length], -.2), { dx: half * .5, dy: 0, edge: 0 });
    }
  }
  // s17: tape and bunting on the far gate (in the 'back' pass, so they rack with it); dust drifting over the road
  wrap('s17', 'back', (ctx, f, cam) => {
    const g = ST.s17.gate, t = f.tq, d = layerD('s17', /^gate$/, .3);
    inM(ctx, PEL.camM(cam, layerD('s17', /^road$/, .35)), () => {
      for (let i = 0; i < 5; i++) { const age = frac(t * .16 + i / 5), x = 900 + 900 * age + 60 * h2(i, 3), y = 600 + 70 * h2(i, 4) + 20 * age; puff(ctx, 'rose', i + 40, .25 + .7 * age, x, y, 120 + 80 * h2(i, 5), .5, false); }
    });
    inM(ctx, PEL.camM(cam, d), () => {
      bunting(ctx, t, [g.x - g.w / 2 + 2, 292], [g.x - 40, 300], 26, 6, 13, 1701); bunting(ctx, t, [g.x + 40, 300], [g.x + g.w / 2 - 2, 292], 26, 6, 13, 1702);
      tape(ctx, t, g.x - g.w / 2 + 3, g.x + g.w / 2 - 3, g.y + 38, 2.2, 1703);
    });
  }, true);
  // s18: the tape across the gate, chest high, and its bunting, both over the painted gate (front)
  wrap('s18', 'front', (ctx, f, cam) => {
    const g = ST.s18.gate, t = f.tq;
    inM(ctx, PEL.camM(cam, layerD('s18', /^gate$/, 1.02)), () => {
      bunting(ctx, t, [g.x0 + 8, 214], [g.x0 + 132, 236], 34, 7, 22, 1801); bunting(ctx, t, [g.x1 - 136, 222], [g.x1 + 2, 206], 34, 7, 22, 1802);
      tape(ctx, t, g.x0 + 6, g.x1 + 4, g.ground - 150, 2.8, 1803);
    });
  }, true);

  /* s04: the yard answers him: puddles ripple as he passes, the downpipe drips into its puddle, the door
     stirs on its hinge, and loose leaves and straw are swept up in his wake */
  let PASS04 = null;
  function passTime(x) { if (!PASS04) return 1e9; for (let i = 1; i < PASS04.length; i++) if (PASS04[i][1] >= x) { const a = PASS04[i - 1], b = PASS04[i]; return lerp(a[0], b[0], (x - a[1]) / ((b[1] - a[1]) || 1)); } return 1e9; }
  function ripple(ctx, x, y, rx, age, a, col) { if (age < 0 || age > 1) return; for (let k = 0; k < 3; k++) { const q = age - k * .14; if (q <= 0) continue; const r = rx * (.12 + .9 * q), al = a * (1 - q) * (k ? .7 : 1); ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = css(col); ctx.lineWidth = 1.6 + 1.6 * (1 - q); ctx.beginPath(); ctx.ellipse(x, y, r, r * .2, 0, 0, TAU); ctx.stroke(); ctx.restore(); } }
  wrap('s04', 'mid', (ctx, f, cam) => {
    const mk = marks('s04'), t = f.tq, st = ST.s04, bx = st.bikeX(f.t), sp = PEL.ride.speed(f.t);
    inM(ctx, PEL.camM(cam, 1), () => {
      // puddles: rings sent out as he passes each one, a few droplets kicked up
      for (const p of mk.puddles || []) {
        const tp = passTime(p[0]), age = (t - tp) / 1.6;
        ripple(ctx, p[0] + 20, p[1], p[2] * .55, age, .55, [214, 222, 240]); ripple(ctx, p[0] - p[2] * .25, p[1] + 4, p[2] * .4, age - .12, .45, [214, 222, 240]);
        for (let i = 0; i < 6; i++) { const dt = t - tp - h2(i, 5) * .1; if (dt < 0 || dt > .5) continue; const vx = (h2(i, 6) - .3) * 160, vy = -120 - 140 * h2(i, 7); K.dab(ctx, p[0] + vx * dt, p[1] + vy * dt + 700 * dt * dt, 4, 2, 0, [220, 228, 244], .8 * (1 - dt / .5)); }
        ripple(ctx, p[0] + p[2] * .3 * n1(Math.floor(t / 1.3), 9), p[1] + 2, p[2] * .3, frac(t / 1.3), .3, [200, 210, 232]);
      }
      // the downpipe drips into its puddle
      const dp = mk.downpipe; if (dp) { const P = .75, k = Math.floor(t / P), u = t / P - k, y0 = dp.ground - 26; if (u < .35) K.dab(ctx, dp.x + 4, y0 + (u / .35) * (u / .35) * 26, 5, 2.4, Math.PI / 2, [200, 214, 240], .9); else ripple(ctx, dp.x + 4, dp.ground + 2, 46, (u - .35) / .65, .6, [210, 220, 242]); }
      // straw and leaves lying in the yard, picked up by his wake and dropped behind him
      for (let i = 0; i < 16; i++) {
        const x0 = 300 + i * 150 + 60 * h2(i, 21), y0 = st.ground + 8 + 50 * h2(i, 22), tp = passTime(x0 - 60), dt = t - tp, straw = i % 2 === 0;
        let x = x0, y = y0, rot = h2(i, 23) * 3;
        if (dt > 0) { const fly = Math.min(dt, 1.4), e = 1 - Math.exp(-fly * 2.4); x += (90 + 80 * h2(i, 24)) * e; y -= Math.max(0, Math.sin(Math.min(1, fly / .9) * Math.PI)) * (30 + 30 * h2(i, 25)); rot += fly * (5 + 4 * h2(i, 26)); }
        else x += 3 * n1(t * 2, i);
        if (straw) K.line(ctx, [[x - Math.cos(rot) * 12, y - Math.sin(rot) * 5], [x + Math.cos(rot) * 12, y + Math.sin(rot) * 5]], { w: 2.2, col: [214, 190, 126], a: .95, seed: 4700 + i, over: 0 });
        else K.dab(ctx, x, y, 18, 7 * (.5 + .5 * Math.abs(Math.cos(rot))), rot, i % 4 === 1 ? [168, 132, 82] : [130, 128, 82], .95);
      }
    });
  }, true);
  // the door, ajar, stirring on its hinge in the draught
  wrap('s04', 'back', (ctx, f, cam) => {
    const dr = marks('s04').door; if (!dr) return; const t = f.tq, bx = ST.s04.bikeX(f.t);
    const open = .3 + .1 * gust(t, dr.x0) + .14 * Math.exp(-Math.pow((bx - dr.x1 - 120) / 220, 2)) + .03 * n1(t * 1.5, 77), w = (dr.x1 - dr.x0) * .5 * Math.cos(open * 2.2);
    inM(ctx, PEL.camM(cam, layerD('s04', /^wall$/, 1)), () => {
      const top = dr.top + 30, P = [[dr.x0 + 6, top + 14], [dr.x0 + 6 + w, top - 4 + 10 * (1 - Math.cos(open * 2.2))], [dr.x0 + 6 + w, dr.ground - 6], [dr.x0 + 6, dr.ground - 2]];
      K.cel(ctx, P, [92, 88, 108], [66, 62, 82], { dx: 4, dy: 0, edge: 0 });
      for (let k = 1; k < 4; k++) K.line(ctx, [[dr.x0 + 6 + w * k / 4, P[0][1] + (P[1][1] - P[0][1]) * k / 4 + 4], [dr.x0 + 6 + w * k / 4, dr.ground - 8]], { w: 1.2, a: .45, seed: 4800 + k, over: 0 });
      K.line(ctx, P.concat([P[0]]), { w: 1.8, a: .8, seed: 4805, over: .4 });
    });
  }, true);

  /* s13: dust from each of his steps; the grass pressed down where he kneels, springing back a little */
  function press13(t) { const tk = T.kneel[1] - .35; return t < tk ? 0 : key(t, [[tk, 0], [tk + .1, .85, 'snap'], [tk + .4, .45, 'out'], [tk + .7, .58, 'io'], [42, .55]]); }
  wrap('s13', 'mid', (ctx, f, cam) => {
    const st = ST.s13, t = f.tq, sc = st.scale, bk = st.bike, kn = st.kneel;
    inM(ctx, PEL.camM(cam, 1), () => {
      for (let j = 0; j < 4; j++) { const ts = T.kick + .45 + j * .34, age = (t - ts) / 1.0, x = bk[0] + sc * (44 + 20 * j); if (age > 0 && age < 1) { puff(ctx, 'dirt', 10 + j, age, x - 8 * sc * Math.sqrt(age), st.ground + 6, sc * 30, 1, j % 2 === 0); puff(ctx, 'dirt', 14 + j, Math.min(.99, age * 1.2), x + 10 * sc * Math.sqrt(age), st.ground + 6, sc * 22, .9, j % 2 === 1); } }
    });
  }, true);
  const pressPush = (t, x0, r) => { const p = press13(t); return b => { const dx = b.x - x0, d = Math.abs(dx); if (!p || d > r) return [0, 1]; const k = 1 - d / r; return [Math.sign(dx || 1) * 1.1 * p * k, 1 - .6 * p * k]; }; };
  SH.s13.back = (ctx, f, cam) => { markGlints(ctx, cam, 's13', f.tq, [255, 236, 214], 40, .8); drawMarks(ctx, cam, 's13', 'back', f.tq, () => MPAL.s13, { push: pressPush(f.tq, ST.s13.kneel[0], 70 * ST.s13.scale) }); };
  SH.s13.front = (ctx, f, cam) => { drawMarks(ctx, cam, 's13', 'front', f.tq, () => MPAL.s13, { k: .7, push: pressPush(f.tq, ST.s13.kneel[0], 70 * ST.s13.scale) }); };

  /* =========================================================================================
     ROUND 4. (1) s09: the colour leaves the way paint leaves paper. An advancing front of dry-brush
     strokes of bare paper and loose pencil hatching, lying along the road and the grass, each stroke
     laid down when the front reaches it (world-fixed, drawn on along its length); behind the front the
     ground is drained to paper, grain showing. Slow at first, complete by the cut.
     (2) The gust is made of grass: inside the travelling band extra blades rise out of the painting,
     lean over hard and turn their pale undersides, a beat apart, and spring back behind it.
     ========================================================================================= */
  let PAPERST = null;
  function paintPaperStrokes() {
    const out = [];
    for (let k = 0; k < 10; k++) {
      const cv = K.canvas(460, 70), x = cv.getContext('2d'), R = rng(7700 + k);
      if (k < 7) {   // dry-brush strokes of bare paper
        for (let j = 0; j < 3; j++) { const y = 20 + j * 13 + (R() - .5) * 8, x0 = 10 + R() * 60 + j * 20, l = 220 + R() * 160; K.brush(x, [[x0, y], [x0 + l * .5, y + (R() - .5) * 8], [x0 + l, y + (R() - .5) * 6]], 9 + R() * 9, [243, 238, 228], { seed: 7710 + k * 5 + j, a: .85, dry: .45 + R() * .25, bristle: 2, vary: .03 }); }
      } else {       // loose pencil hatching, lying with the road
        for (let j = 0; j < 9; j++) { const x0 = 20 + R() * 120 + j * 30, y = 14 + R() * 42, l = 90 + R() * 160; K.line(x, [[x0, y], [x0 + l * .5, y - 3 + R() * 6], [x0 + l, y - 6 + R() * 6]], { w: 1.8, col: [120, 112, 108], a: .55 + R() * .3, seed: 7790 + k * 13 + j, over: 2, wob: .8, still: true }); }
        K.brush(x, [[10, 40], [440, 36]], 12, [243, 238, 228], { seed: 7799 + k, a: .4, dry: .7, bristle: 2 });
      }
      out.push(cv);
    }
    return out;
  }
  let DRAINST = null;   // world-fixed stroke placements around the newborn
  function buildDrainStrokes() {
    const nb = ST.s09.newborn, R = rng(7800), out = [];
    for (let i = 0; i < 900; i++) {
      const x = nb[0] + (R() - .5) * 3400, y = nb[1] - 40 + (R() - .5) * 1500, d = Math.hypot((x - nb[0]) / 1.8, (y - nb[1] + 40) * 1.1);
      out.push({ x, y, d: d * (.85 + .3 * R()), k: R() < .72 ? Math.floor(R() * 7) : 7 + Math.floor(R() * 3), s: (.55 + .5 * R()) * (1 + Math.max(0, y - nb[1]) / 700), tilt: (R() - .5) * .08 + (y > nb[1] - 60 ? -.02 : 0), flip: R() < .5 });
    }
    out.sort((a, b) => a.d - b.d); DRAINST = out;
  }
  function frontR(t) { const s0 = T.sketch[0] - .05, s1 = PEL.CUTS[9] - .12, u = clamp((t - s0) / (s1 - s0), 0, 1); return 1250 * Math.pow(u, 1.7); }
  function strokeDrain(ctx, f, cam) {
    if (!PAPERST || !DRAINST) return;
    const nb = ST.s09.newborn, t = f.tq, R = frontR(t), band = 260, rin = R - band;
    if (R < 1) return;
    if (rin > 1180) { drain(ctx, .85); K.grain(ctx, W, H, .12); return; }
    inM(ctx, PEL.camM(cam, 1), () => {
      // behind the front: drained to paper, a ragged, stroke-shaped edge (long in x, along the road)
      if (rin > 0) {
        const P0 = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, w = 1 + .16 * n1(a * 3, 911) + .07 * n1(a * 9, 912); P0.push([nb[0] + Math.cos(a) * rin * 1.8 * w, nb[1] - 40 + Math.sin(a) * rin / 1.1 * w]); } const P = crom(P0, 4, true);
        const bb = PEL.bbox(P), xr = viewX(cam, 1, 0), x0 = Math.max(bb[0], xr[0] - 20), x1 = Math.min(bb[2], xr[1] + 20), y0 = Math.max(bb[1], -100), y1 = Math.min(bb[3], H + 100);
        if (x1 > x0 && y1 > y0) { ctx.save(); ctx.beginPath(); K.trace(ctx, P); ctx.clip(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .85; ctx.fillStyle = 'rgb(128,128,128)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .3; ctx.fillStyle = 'rgb(244,239,228)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .35; ctx.fillStyle = ctx.createPattern(K.grainTile(), 'repeat'); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); }
      }
      // the front: strokes laid down as it reaches them, each drawn on along its length
      const xr = viewX(cam, 1, 300);
      for (const s of DRAINST) {
        if (s.d > R) break; if (s.d < rin - 90) continue; if (s.x < xr[0] - 500 || s.x > xr[1]) continue;
        const age = (R - s.d) / 160, on = clamp(age, 0, 1), fade = 1 - clamp((rin - s.d + 90) / 180, 0, 1);
        const spr = PAPERST[s.k], w = 460 * s.s * on, h = 70 * s.s;
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.tilt); if (s.flip) ctx.scale(-1, 1); ctx.globalAlpha = .9 * Math.min(1, fade + .2) * Math.min(1, on * 1.5);
        ctx.drawImage(spr, -230 * s.s, -h / 2, w, h); ctx.restore();
      }
    });
  }
  SH.s09.back = (ctx, f, cam) => {
    const a = .5 * smooth(.3, 1, f.u);
    strokeDrain(ctx, f, cam);
    markGlints(ctx, cam, 's09', f.tq, drained([255, 240, 200], a), 70, .9);
    drawMarks(ctx, cam, 's09', 'back', f.tq, () => pal4(PALS.gold, a), { k: 1.6 });
  };

  // extra blades inside the travelling band only: they rise out of the painting as the gust takes them
  function bandBlades(ctx, cam, t, o) {
    const xp = (t - o.t0) / o.rate; if (xp < -500 || xp > W + 500) return;
    const cw = o.cw, ch = o.ch, list = [];
    for (let ix = Math.floor((xp - 420) / cw); ix <= Math.ceil((xp + 420) / cw); ix++) for (let iy = 0; iy * ch < o.y1 - o.y0; iy++) {
      const R = rng(ix * 7349 + iy * 131 + o.seed); if (R() > o.dens) continue;
      const x = ix * cw + R() * cw, y = o.y0 + iy * ch + R() * ch; if (!o.ok(x, y)) continue;
      const sz = o.size(y) * (.7 + .6 * R()); clump(R, x, y, sz, list);
    }
    inM(ctx, PEL.camM(cam, 1), () => {
      for (const b of list) { const w = o.sheen(b.x, b.y, t - b.r * .16); if (w < .04) continue; b.h *= smooth(.04, .45, w); blade(b, t, { sheen: o.sheen, waveK: o.waveK, k: o.k }); }
      flushBlades(ctx, o.cols);
    });
  }

  async function initAlive() {
    SMOKE = paintSmoke(); WISP = paintWisps(); PAPERST = paintPaperStrokes(); buildDrainStrokes();
    PASS04 = []; for (let t = 6.4; t <= 10.61; t += 1 / 60) PASS04.push([t, ST.s04.bikeX(t)]);
    // s01 sea mask: the sea band minus everything painted in front of it
    const town = PEL.bg.sets.town;
    if (town) { const sea = town.layers.find(l => l.name === 'sea'); if (sea) { const y0 = Math.max(sea.oy, ST.s01.horizon - 4), h = Math.min(sea.oy + sea.h - y0, 140), m = K.canvas(sea.w, h), mx = m.getContext('2d'); mx.drawImage(sea.cv, 0, sea.oy - y0); mx.globalCompositeOperation = 'destination-out'; for (const L of town.layers) if (L.d > sea.d && (L.pass || 'back') === 'back') mx.drawImage(L.cv, L.ox - sea.ox, L.oy - y0); for (const L of town.layers) if ((L.pass || 'back') === 'front') mx.drawImage(L.cv, L.ox - sea.ox, L.oy - y0); SEAMASK01 = m; SEAM01 = { d: sea.d, ox: sea.ox, oy: y0, h }; TMP = K.canvas(sea.w, h); } }
    const wall = PEL.bg.sets.wall;
    if (wall && wall.marks && wall.marks.sheets) { SHEETS04 = []; wall.marks.sheets.forEach((sh, i) => { const g = sheetGeo(sh, wall, 'wall', 1); g.dir = 1; SHEETS04.push(g); if (i % 3 === 1) { const g2 = sheetGeo(sh, wall, 'wall', -1); g2.dir = -1; g2.n = sh.n + 100; SHEETS04.push(g2); } }); }
    const cu = PEL.bg.sets.wallCU;
    if (cu && cu.marks && cu.marks.sheet61) SHEET05 = sheetGeo(cu.marks.sheet61, cu, 'wall', 1);
    // s06: livelier grass, a bigger washing
    for (const l of [S06.far || [], S06.near || []]) for (const b of l) b.st *= 2.6;
    for (const b of S06.fg || []) b.st *= 2.2;
    CLOTHES.forEach(c => { c.h *= 1.45; });
    try { const st = ST.s06, BG = PEL.bg, top = st.road.map(p => [p[0], p[1] - st.half(p[0]) - 34 - 26 * Math.sin(p[0] * .0042 + 1)]), rg2 = BG.ridge(top.filter((p, i) => i % 6 === 0), 101, 8); S06HILL = rg2.filter((p, i) => i % 3 === 0).concat([[W + 200, 1160], [-200, 1160]]); } catch (e) { console.error('fx s06 hill: ' + e); }
    if (F18) for (const b of F18) b.st *= 1.7;
  }

  FX.init = async function () {
    for (const p in PUFFPAL) { PUFF[p] = []; for (let v = 0; v < 6; v++) { const st = []; for (let s = 0; s < 5; s++) st.push(paintPuff(PUFFPAL[p], v, s)); PUFF[p].push(st); } await new Promise(r => setTimeout(r, 0)); }
    LEAF = paintLeaves(); BLOT = paintBlotches(); WARM = paintWarm(); VIG = paintVignette(); CLOUDSH = paintCloudShadow();
    try { initS06(); } catch (e) { console.error('fx s06: ' + e); }
    // s18: the open slope between the far rim and the road (the painter's own ridge and road, rebuilt)
    try {
      const BG = PEL.bg, R = rng(1818), rg = BG.ridge([[-BG.PAD, 602], [60, 604], [180, 612], [330, 632], [520, 662], [760, 690], [1000, 702], [1250, 694], [1500, 684], [1750, 676], [W + BG.PAD, 668]], 1850, 4);
      const rc = crom([[-BG.PAD - 40, 1110], [200, 1062], [600, 1010], [1000, 968], [1300, 956], [1605, 958], [W + BG.PAD + 40, 948]], 12), rh = x => lerp(96, 46, clamp((x + BG.PAD) / 1700, 0, 1)), up = rc.map(p => [p[0], p[1] - rh(p[0]) * .9]);
      const out = [];
      const fm = (PEL.bg.sets.final || {}).marks || {}, ridgeP = fm.ridge || rg, road = fm.road && fm.road.length === 2 ? fm.road : null;
      const onRoad = (x, y) => road ? (y > BG.yAt(road[0], x) - 8 && y < BG.yAt(road[1], x) + 8) : y > BG.yAt(up, x) - 8;
      F18OK = (x, y) => y > BG.yAt(ridgeP, x) + 12 && !onRoad(x, y);
      for (let y = 600; y < 1090;) { const s = sc18(y); for (let x = -30 + R() * 60 * s; x < W + 30; x += 64 * s * (.5 + R())) { if (!F18OK(x, y) || R() > .75) continue; clump(R, x, y + (R() - .5) * 6 * s, .48 * s * (.7 + .6 * R()), out); } y += 16 * s * (.7 + R() * .6); }
      out.sort((a, b) => a.y - b.y); F18 = out;
      S18POLY = ridgeP.filter((p, i) => i % 2 === 0).concat([[W + 200, ridgeP[ridgeP.length - 1][1]], [W + 200, H + 100], [-200, H + 100]]);
      SWEEP = (() => { const cv = K.canvas(1040, 400), x = cv.getContext('2d'), Rr = rng(5656); for (let i = 0; i < 60; i++) { const cx = 520 + (Rr() - .5) * 600 * (1 - Math.abs(Rr() - .5)), cy = 20 + Rr() * 360, l = 120 + Rr() * 260, a = -.25 + (Rr() - .5) * .2; K.brush(x, [[cx - Math.cos(a) * l / 2, cy - Math.sin(a) * l / 2], [cx, cy + (Rr() - .5) * 8], [cx + Math.cos(a) * l / 2, cy + Math.sin(a) * l / 2]], 8 + Rr() * 18, [214, 176, 160], { seed: 5660 + i, a: .5, dry: .55, bristle: 2.5 }); } const g = x.createLinearGradient(0, 0, 1040, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 0, 1040, 400); return cv; })();
    } catch (e) { console.error('fx s18: ' + e); }
    try { await initAlive(); } catch (e) { console.error('fx alive: ' + (e && e.stack || e)); }
  };

  FX.shot = function (ctx, id, f, cam, pass) {
    const s = SH[id]; if (!s || !s[pass]) return;
    ctx.save(); try { s[pass](ctx, f, cam || f.cam || { x: 960, y: 540, z: 1 }); } finally { ctx.restore(); }
  };

  // the last pass: paper grain that lives with the drawings, a barely visible exposure flicker on twos,
  // and a soft painted vignette
  FX.finish = function (ctx, f) {
    const d = f.sh.i * 1000 + f.d;
    ctx.save();
    if (VIG) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .55; ctx.imageSmoothingEnabled = true; ctx.drawImage(VIG, 0, 0, W, H); }
    ctx.restore();
    K.grain(ctx, W, H, .13, Math.floor(h2(d, 1) * 512), Math.floor(h2(d, 2) * 512));
    const e = (h2(d, 3) - .5) * 2;
    ctx.save();
    if (e > 0) { ctx.globalAlpha = e * .012; ctx.fillStyle = 'rgb(255,250,238)'; } else { ctx.globalAlpha = -e * .014; ctx.fillStyle = 'rgb(40,34,48)'; }
    ctx.fillRect(0, 0, W, H); ctx.restore();
  };
})();
