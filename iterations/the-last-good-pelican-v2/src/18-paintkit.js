/* 18-paintkit.js : how the backgrounds get painted and shown. Director-owned; set painters live in
   20-bg-a.js and 22-bg-b.js and register themselves in PEL.bg.painters[setName].
   A set = { layers: [...] }. A layer is a canvas painted ONCE before playback, at a depth:
     d = 0 infinitely far (never moves) .. 1 the plane the characters stand on .. >1 nearer the lens.
   Layers are drawn in array order; pass 'back' layers go behind the characters, 'front' layers over them.
   Painting coordinates are film px of the shot at camera rest, with overscan all round. */
'use strict';
(function () {
  const { K, clamp, lerp, rng, n1, n2, crom, tone, mix, css, TAU } = PEL;
  const BG = PEL.bg = { sets: {}, painters: {} };
  const PAD = 160, VP = 60, LW = PEL.W + PAD * 2, LH = PEL.H + VP * 2;

  function ramp(stops, u) { u = clamp(u, 0, 1); let i = 1; while (i < stops.length - 1 && stops[i][0] < u) i++; const a = stops[i - 1], b = stops[i]; return mix(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0]), 0, 1)); }
  /* layer(d, pass, o): o = { name, w, h, ox, oy (world position of the canvas corner; default is the film frame
     plus overscan), drift (px per second, for clouds), loop (px: the layer repeats sideways with this period,
     for tracking shots; paint it so the two ends meet) } */
  function layer(d, pass, o) {
    o = o || {}; const w = o.w || LW, h = o.h || LH, ox = o.ox == null ? -PAD : o.ox, oy = o.oy == null ? -VP : o.oy;
    const cv = K.canvas(w, h), x = cv.getContext('2d'); x.translate(-ox, -oy);
    return Object.assign({ cv, x, d, pass: pass || 'back' }, o, { w, h, ox, oy });
  }
  // paper grain: plain for an opaque layer, `atop` so that transparent parts stay clear
  function grainFlat(L, a) { K.grain(L.x, L.w, L.h, a == null ? .55 : a, L.ox, L.oy); }
  function grainAtop(L, a) {
    const tmp = K.canvas(L.w, L.h), t = tmp.getContext('2d');
    t.drawImage(L.cv, 0, 0); K.grain(t, L.w, L.h, a == null ? .5 : a);
    t.globalCompositeOperation = 'destination-in'; t.drawImage(L.cv, 0, 0);
    L.x.save(); L.x.setTransform(1, 0, 0, 1, 0, 0); L.x.clearRect(0, 0, L.w, L.h); L.x.drawImage(tmp, 0, 0); L.x.restore();
  }
  // blend what is already on the layer with a blurred copy of itself (amount 0..1), e.g. to merge sky strokes
  function melt(L, amount, radius) { const sc = K.softCopy(L.cv, radius || 7); L.x.save(); L.x.setTransform(1, 0, 0, 1, 0, 0); L.x.globalAlpha = amount; L.x.imageSmoothingQuality = 'high'; L.x.drawImage(sc, 0, 0, L.w, L.h); L.x.restore(); }

  /* sky: laid in with long horizontal strokes, partly melted together, then streaked again.
     stops: [[0..1, [r,g,b]], ...] from the top of the layer down to y = hBottom */
  function paintSky(L, stops, seed, hBottom) {
    const x = L.x, R = rng(seed), x0 = L.ox, x1 = L.ox + L.w, top = L.oy, W = L.w;
    x.fillStyle = css(ramp(stops, .5)); x.fillRect(x0, top, L.w, L.h);
    const stroke = (y, a, w) => { const u = (y - top) / (hBottom - top), c = tone(ramp(stops, u + (R() - .5) * .05), (R() - .5) * .05), yy = y + (R() - .5) * 8, tilt = (R() - .5) * 16, pts = []; for (let px = x0 - 40; px <= x1 + 40; px += 120) pts.push([px, yy + tilt * ((px - x0) / W - .5) + n1(px * .004, seed + Math.round(y)) * 7]); K.brush(x, pts, w, c, { seed: seed + Math.round(y) * 3, a, vary: .03, bristle: 4.4 }); };
    for (let y = top - 20; y < hBottom + 30; y += 11) stroke(y, .6, 36 + R() * 28);
    melt(L, .62, 7);
    for (let y = top; y < hBottom; y += 34 + R() * 30) stroke(y, .2, 18 + R() * 30);
  }
  /* a cumulus cloud, built the way gouache builds one: a cool shadow mass first, then warmer and
     lighter puffs laid over it toward the light, crisp on top, the flat base scumbled away. */
  function cumulus(x, cx, cy, w, h, seed, pal, light) {
    const R = rng(seed), puffs = [], lx = light[0], ly = light[1];
    const env = u => Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), .55) * (.62 + .38 * (.5 + .5 * n1(u * 3.1, seed + 2)));   // skyline of the cloud
    // a few big domes and many small breaks, each puff its own lopsided shape (no row of equal scallops)
    for (let i = 0; i < 130; i++) { const u = R(), top = env(u) * h, v = Math.pow(R(), .8), big = R() < .2, r = h * (big ? .2 + R() * .2 : .06 + R() * .11) * (.55 + .6 * env(u)); puffs.push({ x: cx + (u - .5) * w, y: cy - v * Math.max(0, top - r * .7) - r * .3, r, v: v * env(u), u, ax: .85 + R() * .75, rot: (R() - .5) * .9, k: R() * 9 }); }
    const puff = (p, k, dx, dy) => { const cr = Math.cos(p.rot), sr = Math.sin(p.rot); x.beginPath(); for (let a = 0; a <= TAU + .01; a += TAU / 24) { const rr = p.r * k * (1 + .17 * n1(a * 1.3 + p.k, seed + Math.round(p.x)) + .05 * n1(a * 5.3, seed + 9)), ex = Math.cos(a) * rr * p.ax, ey = Math.sin(a) * rr * .86, px = p.x + dx + ex * cr - ey * sr, py = p.y + dy + ex * sr + ey * cr; a === 0 ? x.moveTo(px, py) : x.lineTo(px, py); } x.closePath(); x.fill(); };
    x.save(); x.beginPath(); x.rect(cx - w, cy - h * 2.2, w * 2, h * 2.2 + 3 + 0); x.clip();
    x.fillStyle = css(pal.sh); for (const p of puffs) puff(p, 1.05, 0, 0);
    x.fillStyle = css(pal.deep); x.globalAlpha = .45; for (const p of puffs) if (p.v < .16) puff(p, .7, -lx * p.r * .2, p.r * .28); x.globalAlpha = 1;
    const lit = p => p.v * 1.25 + (p.u - .5) * lx * .7 + (R() - .5) * .25;
    x.fillStyle = css(pal.mid); for (const p of puffs) if (lit(p) > .2) puff(p, .92, lx * p.r * .16, ly * p.r * .22);
    x.fillStyle = css(pal.lit); for (const p of puffs) if (lit(p) > .42) puff(p, .78, lx * p.r * .3, ly * p.r * .36);
    x.fillStyle = css(tone(pal.lit, .5)); for (const p of puffs) if (lit(p) > .78) puff(p, .46, lx * p.r * .45, ly * p.r * .5);
    for (let i = 0; i < 40; i++) { const p = puffs[Math.floor(R() * puffs.length)]; K.dab(x, p.x + (R() - .5) * p.r, p.y + (R() - .2) * p.r, p.r * (.5 + R() * .8), p.r * .12, (R() - .5) * .5, R() < .5 ? pal.mid : pal.sh, .3); }
    x.restore();
    // the base: a nearly dry brush dragged along it so it breaks into sky
    x.save(); x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 6; i++) { const y = cy + 6 - i * h * .028 + (R() - .5) * 4; K.brush(x, [[cx - w * .62, y + (R() - .5) * 6], [cx - w * .2, y + (R() - .5) * 5], [cx + w * .2, y + (R() - .5) * 5], [cx + w * .62, y + (R() - .5) * 6]], h * (.13 - i * .014), '#000', { seed: seed + i, a: .9 - i * .12, dry: .08 + i * .12, bristle: 2.6 }); }
    x.restore();
  }
  function ridge(pts, seed, amp) { return crom(pts, 14).map(p => [p[0], p[1] + n1(p[0] * .011, seed) * amp + n1(p[0] * .05, seed + 3) * amp * .3]); }
  function yAt(rg, px) { let i = 0; while (i < rg.length - 2 && rg[i + 1][0] < px) i++; const a = rg[i], b = rg[i + 1]; return lerp(a[1], b[1], clamp((px - a[0]) / ((b[0] - a[0]) || 1), 0, 1)); }
  function slopeAt(rg, px) { return Math.atan2(yAt(rg, px + 20) - yAt(rg, px - 20), 40); }
  /* land: a ridge line down to `bottom`, painted as grass. pal: { lit, mid, sh, straw } */
  function land(x, rg, bottom, pal, seed, o) {
    o = o || {}; const R = rng(seed), poly = rg.concat([[rg[rg.length - 1][0], bottom], [rg[0][0], bottom]]), x0 = rg[0][0], x1 = rg[rg.length - 1][0];
    K.wash(x, poly, pal.mid, { seed, mottle: 70, vary: .12, pool: .16, poolW: 9 });
    x.save(); K.trace(x, poly); x.clip();
    const dens = o.dens || 1, sLen = o.len || 1;
    // big light and shade masses first
    for (let i = 0; i < 26 * dens; i++) { const px = lerp(x0, x1, R()), top = yAt(rg, px), py = top + R() * R() * (bottom - top), lit = n2(px * .0035, py * .006, seed) + (o.sun || 0) * ((px - x0) / (x1 - x0) - .5); K.softBlob(x, px, py, 90 + R() * 200, lit > 0 ? pal.lit : pal.sh, .22); }
    // then the brush: strokes that follow the slope
    for (let i = 0; i < 520 * dens; i++) {
      const px = lerp(x0, x1, R()), top = yAt(rg, px), py = top + Math.pow(R(), 1.3) * (bottom - top), a = slopeAt(rg, px) + (R() - .5) * .3, len = (30 + R() * 90) * sLen, w = (5 + R() * 13) * sLen;
      const lit = n2(px * .0035, py * .006, seed) + (R() - .5) * .9 + (o.sun || 0) * ((px - x0) / (x1 - x0) - .5), c = lit > .35 ? pal.lit : lit > -.25 ? pal.mid : pal.sh;
      K.brush(x, [[px - Math.cos(a) * len * .5, py - Math.sin(a) * len * .5], [px, py + (R() - .5) * 5], [px + Math.cos(a) * len * .5, py + Math.sin(a) * len * .5]], w, tone(c, (R() - .5) * .12), { seed: seed + i, a: .5 + R() * .3, dry: R() * .5, vary: .1 });
    }
    // straw-coloured dry grass dragged across
    for (let i = 0; i < 90 * dens; i++) { const px = lerp(x0, x1, R()), top = yAt(rg, px), py = top + 6 + R() * (bottom - top) * .8, a = slopeAt(rg, px) - .1 + (R() - .5) * .2, len = 50 + R() * 120; K.brush(x, [[px, py], [px + Math.cos(a) * len, py + Math.sin(a) * len]], 4 + R() * 7, pal.straw, { seed: seed + 2000 + i, a: .5, dry: .5 + R() * .3 }); }
    x.restore();
    // grass that stands up past the ridge so the edge is not a cut line
    const tuft = (px, py, s, c) => { for (let b = 0; b < 4; b++) K.dab(x, px + (R() - .5) * 9 * s, py - 4 * s, (9 + R() * 14) * s, 1.7 * s, -Math.PI / 2 + (R() - .5) * .9 + .25, c, .85); };
    for (let px = x0; px < x1; px += 5 + R() * 9) { const py = yAt(rg, px), l = n2(px * .0035, py * .006, seed); tuft(px, py + 2, (o.tuft || 1) * (.6 + R() * .7), R() < .3 ? pal.straw : l > .2 ? pal.lit : pal.sh); }
    for (let i = 0; i < 300 * dens; i++) { const px = lerp(x0, x1, R()), top = yAt(rg, px), py = top + 8 + R() * (bottom - top); tuft(px, py, (o.tuft || 1) * (.7 + R() * 1.1), R() < .35 ? pal.straw : R() < .5 ? pal.lit : pal.sh); }
  }

  /* draw a set: slide each layer by its depth. opt.soft = { layerName: 0..1 } cross-fades a layer toward
     its out-of-focus copy (rack focus); opt.only = [names] / opt.skip = [names] choose layers. */
  BG.draw = function (ctx, name, cam, f, pass, opt) {
    const set = BG.sets[name]; if (!set) return;
    for (const L of set.layers) {
      if ((L.pass || 'back') !== pass) continue;
      if (opt && opt.only && opt.only.indexOf(L.name) < 0) continue;
      if (opt && opt.skip && opt.skip.indexOf(L.name) >= 0) continue;
      const m = PEL.camM(cam, L.d), dx = (L.drift || 0) * (f ? f.ts : 0), sf = opt && opt.soft && opt.soft[L.name] || 0;
      ctx.save(); ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
      const put = (ox) => {
        if (sf > 0) { if (!L.softCv) L.softCv = K.softCopy(L.cv, 8); ctx.drawImage(L.softCv, ox, L.oy, L.w, L.h); if (sf < 1) { ctx.globalAlpha = 1 - sf; ctx.drawImage(L.cv, ox, L.oy); ctx.globalAlpha = 1; } }
        else ctx.drawImage(L.cv, ox, L.oy);
      };
      if (L.loop) { const wx0 = (0 - m[4]) / m[0], wx1 = (PEL.W - m[4]) / m[0]; for (let k = Math.floor((wx0 - L.ox - dx - L.w) / L.loop) + 1; L.ox + dx + k * L.loop < wx1; k++) put(Math.round(L.ox + dx) + k * L.loop); }
      else put(L.ox + dx);
      ctx.restore();
    }
  };
  // which set a shot uses comes from the staging marks (PEL.STAGE[shotId].set)
  BG.setOf = id => (PEL.STAGE[id] || {}).set;
  BG.has = id => !!BG.sets[BG.setOf(id)];
  BG.shot = function (ctx, id, cam, f, pass, opt) { BG.draw(ctx, BG.setOf(id), cam, f, pass, opt); };
  BG.init = async function () { for (const name in BG.painters) if (!BG.sets[name]) { try { BG.sets[name] = BG.painters[name](); } catch (e) { console.error('painting ' + name + ': ' + (e && e.stack || e)); } await new Promise(r => setTimeout(r, 0)); } };

  Object.assign(BG, { PAD, VP, LW, LH, ramp, layer, grainFlat, grainAtop, melt, paintSky, cumulus, ridge, yAt, slopeAt, land });
})();
