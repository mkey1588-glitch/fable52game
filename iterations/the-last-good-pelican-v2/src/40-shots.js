/* 40-shots.js : camera and editing. PEL.render(ctx, t) finds the shot, sets the drawing index
   (characters on twos, camera on ones), moves the camera and stacks the layers:
     background (back) -> effects (back) -> cels (misfits back, hero, misfits front) -> effects (mid)
     -> background (front) -> effects (front) -> finish (grain, flicker)
   Every hook is optional, so the film plays at every stage of the build.
   The camera moves on ones (f.t, f.ts, f.u), never on the twos clock. Every move eases in and out. */
'use strict';
(function () {
  const { K, M, E, clamp, lerp, smooth, key } = PEL;
  const SH = PEL.shot = {}, CAM = PEL.cam = {}, ST = PEL.STAGE, T = PEL.T;

  // camera -> matrix for a layer at depth d (0 = infinitely far, 1 = the character plane, >1 = nearer the lens)
  PEL.camM = function (cam, d) { d = d == null ? 1 : d; const z = 1 + ((cam.z || 1) - 1) * d, cx = 960 + (cam.x - 960) * d, cy = 540 + (cam.y - 540) * d; return [z, 0, 0, z, 960 - cx * z, 540 - cy * z]; };

  PEL.init = async function () { if (PEL.bg && PEL.bg.init) await PEL.bg.init(); if (PEL.fx && PEL.fx.init) await PEL.fx.init(); };

  const warned = {};
  function hook(name, fn) { try { fn(); } catch (e) { if (!warned[name]) { warned[name] = 1; console.error(name + ': ' + (e && e.stack || e)); } } }

  /* ---- camera helpers ----
     push(px, py, z): zoom by z while the world point (px, py) stays where it sits at rest.
     ease(a, b, t): smooth 0..1 between a and b (zero velocity at both ends). */
  const ease = (a, b, t) => smooth(a, b, t);
  function push(px, py, z, dx, dy) { return { x: px - (px - 960) / z + (dx || 0), y: py - (py - 540) / z + (dy || 0), z }; }
  const rest = () => ({ x: 960, y: 540, z: 1 });
  // a tracking shot: the bicycle's world x sits at bikeScreenX (plus a few px of our own drift)
  function track(id, f, drift) { const st = ST[id]; return { x: st.bikeX(f.t) - st.bikeScreenX + 960 + (drift || 0), y: 540, z: 1 }; }

  /* ---- cameras: one function per shot. f.ts = seconds into the shot, f.u = 0..1 through it ---- */

  // s01 the town: a slow push toward the bell tower. Starts from rest (the film's first frame), still
  // creeping when we cut, so the cut to the eye lands on movement.
  CAM.s01 = f => { const st = ST.s01; return push(st.tower.x, st.bell.y + 60, 1 + .07 * ease(0, 3.6, f.ts)); };

  // s02 the eye (measured on screen at 1046,513; s16 bookends it at 1026,543): pushes in on the eye and leans a touch right, toward the window his eye goes to.
  CAM.s02 = f => { const h = [1046, 513]; return push(h[0], h[1], lerp(1, 1.05, ease(-.4, 2.3, f.ts)), 14 * ease(.9, 2.2, f.ts)); };

  // s03 the long breath: the first held pose. The camera all but holds; a settle of 1.5% over the breath.
  CAM.s03 = f => push(930, 470, 1 + .016 * ease(T.breath[0] - 4.6 - .3, 1.8, f.ts));

  // s04 along the wall: he starts left of centre; the camera is slow to follow, then eases after him
  // so the crossed-out sheets slide past and pile up behind him. Settles as he stops.
  CAM.s04 = f => { const st = ST.s04, bx = st.bikeX(f.t), k = .62 * ease(6.8, 9.3, f.t); return { x: 960 + (bx - 430) * k, y: 540, z: 1 }; };

  // s05 sheet no. 61: the faintest push toward where the wingtip rests.
  CAM.s05 = f => { const c = ST.s05.touch; return push(c[0], c[1], 1 + .028 * ease(0, 3.6, f.ts)); };

  // s06 extreme wide, held: a breath of drift in his direction of travel.
  CAM.s06 = f => ({ x: 960 + 8 * ease(0, 4.4, f.ts), y: 540, z: 1 });

  // s07 low tracking beside the wheels: locked to the bicycle, a few px of operator drift.
  CAM.s07 = f => track('s07', f, 6 * ease(0, 2.8, f.ts));

  // s08 medium tracking: locked to the bicycle, and a slow creep in (4%) about his head, so the eyes grow
  // as the guilt does. The bicycle's screen x is kept: the zoom is centred on his head, above it.
  const S08HEAD = [760, 400];
  CAM.s08 = f => { const c = track('s08', f, -5 * ease(0, 4.8, f.ts)), z = 1 + .04 * ease(-.6, 5.2, f.ts), k = 1 - 1 / z;
    return { x: c.x + (S08HEAD[0] - 960) * k, y: 540 + (S08HEAD[1] - 540) * k, z }; };

  // s09 the bell, wide. The frame holds while he rides in from the left (so we know whose eyes these are),
  // then travels right with a slow push and settles before the cut at camEnd, where the newborn being
  // drawn at world x 2420 stands in the right third (screen x about 1500) and he is small at the left
  // edge, still coming. Point of view by geography: he is behind us, it is ahead of him.
  const S09END = (() => { const z = 2.3, nb = [2420, 800]; return { x: nb[0] - (1280 - 960) / z, y: nb[1] - (820 - 540) / z, z }; })();   // newborn on the right-third line (x 1280), its ground at y 820
  CAM.s09 = f => { const u = ease(.25, 1.85, f.ts), uz = ease(.45, 1.85, f.ts); return { x: lerp(960, S09END.x, u), y: lerp(540, S09END.y, u), z: lerp(1, S09END.z, uz) }; };

  // s10 the newborn, closer: zoomed 1.3 so the camera can sit far enough left to keep the newborn in the
  // RIGHT THIRD, where s09 left it (same creature, same place on screen). Still, then it gives with the fall,
  // the way an operator flinches with it. (1.3 is the most the painted overscan allows at this x.)
  CAM.s10 = f => { const a = ease(T.wobble - 29.2 - .2, T.fall - 29.2 + .3, f.ts); return { x: 580 + 340 * a, y: 650 + 8 * ease(T.fall - 29.2 - .1, T.fall - 29.2 + .6, f.ts), z: 1.3 }; };

  // s11 brake, low and close: locked to the bicycle; as the wheel stops the operator overshoots by a few px
  // and settles back (the camera has weight, the bike has brakes).
  CAM.s11 = f => { const b = T.brake[1] - 32.0, c = track('s11', f, key(f.ts, [[0, 0], [b - .25, 0], [b + .12, 9, 'out'], [b + .55, 3, 'io'], [1.8, 2, 'io']]));
    c.y = 540 - 150 + key(f.ts, [[0, 0], [b - .2, 0], [b + .1, 5, 'out'], [b + .5, 1, 'io'], [1.8, 0, 'io']]); return c; };   // tilted up: lever and wingtip in the top third, ground at the bottom edge; the camera dips with the pitch

  // s12 the decision: a slow push from 1 to 1.24 around his head, slowest at the end, then held.
  // As the neck draws tall (T.decide) the frame tilts up 30 px with him, so the crest keeps its headroom.
  CAM.s12 = f => { const h = ST.s12.head, u = clamp(f.ts / 3.9, 0, 1), z = 1 + .24 * (1 - Math.pow(1 - u, 2.3)); return push(h[0], h[1], z, 0, -30 * ease(T.decide - 33.8 - .15, T.decide - 33.8 + 1.1, f.ts)); };

  // s13, s14, s18: locked. Nothing moves the camera; everything moves in front of it.
  // s13 locked, set 115 px left of rest so the kneel lands toward the right third (x about 1145, as far as the painted overscan allows), the
  // bicycle at left and the small one right: the same sides as s14 and s15.
  CAM.s13 = () => ({ x: 845, y: 540, z: 1 });
  // s14 THE TOUCH, close two-shot: locked (his eye upper left, the wing across, the small one lower right).
  // one fixed framing for the whole touch, zoomed out to .8 (the most the ground layer allows): his head, neck and scarf clear the left edge with
  // air, the wing's whole travel, the small one's head and bill, and its fallen bicycle down to the tyre.
  CAM.s14 = () => ({ x: 856, y: 540, z: .8 });
  CAM.s18 = rest;

  // s15 the scarf: a two-shot that leans in very slightly toward the small one as the scarf changes owner.
  CAM.s15 = f => { const nb = ST.s15.scarfAt; return push(lerp(965, nb[0], .35), 760, 1 + .03 * ease(.2, 2.2, f.ts)); };

  // s16 the eye, wet: barely a push. Framed 60 px low so the cut from the two-shot lands the eye on his head.
  CAM.s16 = f => { const h = [1028, 544]; return push(h[0], h[1], 1 + .02 * ease(0, 1.2, f.ts), 72, -100); };   // eye lands at about (960, 644): where his eye was at the end of s15

  // s17 over the shoulder: almost locked. The faintest settle toward the gate while focus racks to it.
  // Offset 80 px: he moves right onto the left-third line (his head about x 600) while the gate, far off at
  // layer depth .3, only shifts about 25 px and stays on the right-third line; the road leads into it.
  CAM.s17 = f => { const v = ST.s17.vanish; return push(v[0], v[1], 1 + .018 * ease(.2, 2.6, f.ts), -80); };

  function gradeOf(f) { const st = PEL.STAGE[f.sh.id], g = st && st.grade; if (!g) return 'neutral'; return typeof g === 'string' ? g : K.gradeMix(g[0], g[1], smooth(.1, .9, f.u)); }

  /* ---- focus ----
     Depth of field from the layer depths: layers well in front of the character plane (d > 1.15) are a
     little soft everywhere; in the close-ups the far layers go soft too. bgSoft(id, f) builds the
     opt.soft map PEL.bg.draw expects, from whatever layers the set actually has.
     Cost: a layer at soft 1 is ONE draw of a small cached copy (cheaper than sharp); anything between
     0 and 1 is two full draws. So the static depth of field uses 1 (far layers in the extreme close-ups)
     and the in-between values only for near-lens layers, which are usually small transparent strips. */
  const FAR = { s02: 1, s11: 1, s12: 1, s16: 1 };     // close-ups whose far layers go fully soft
  const NEAR = { s06: .35, s09: .35, s18: .3 };        // wides: near-lens layers just off focus (default .5)
  function bgSoft(id, f, extra) {
    const set = PEL.bg && PEL.bg.sets && PEL.bg.sets[PEL.bg.setOf(id)], o = {};
    if (set) for (const L of set.layers) {
      if (!L.name) continue;
      let s = 0;
      if (L.d > 1.15) s = NEAR[id] != null ? NEAR[id] : .5;
      else if (FAR[id] && L.d < .75) s = FAR[id];
      if (s > 0) o[L.name] = s;
    }
    if (extra) Object.assign(o, extra);
    return o;
  }

  /* the default way a shot is put together.
     o (optional): { cam, soft: map for PEL.bg.draw, celSoft: K.soft amount for the cel sheet,
                     backSoft: K.soft amount for the 'back' effects pass } */
  function compose(ctx, f, o) {
    o = o || {};
    const id = f.sh.id, cam = o.cam || (CAM[id] ? CAM[id](f) : rest()), cm = PEL.camM(cam, 1), bg = PEL.bg, fx = PEL.fx, cast = PEL.cast;
    const soft = o.soft || bgSoft(id, f), bopt = { soft };
    f.cam = cam; K.setGrade(gradeOf(f));
    if (bg && bg.shot) hook('bg.back ' + id, () => bg.shot(ctx, id, cam, f, 'back', bopt));
    if (fx && fx.shot) hook('fx.back ' + id, () => K.soft(ctx, o.backSoft || 1, c => fx.shot(c, id, f, cam, 'back')));
    const cels = c => K.cels(c, cc => {
      if (cast.mis[id]) hook('mis.back ' + id, () => cast.mis[id](cc, f, cm, 'back'));
      if (cast.hero[id]) hook('hero ' + id, () => cast.hero[id](cc, f, cm));
      if (cast.mis[id]) hook('mis.front ' + id, () => cast.mis[id](cc, f, cm, 'front'));
      K.lw = 1; K.wob = 1;
    });
    hook('cels ' + id, () => K.soft(ctx, o.celSoft || 1, cels));
    K.lw = 1; K.wob = 1;
    if (fx && fx.shot) hook('fx.mid ' + id, () => fx.shot(ctx, id, f, cam, 'mid'));
    if (bg && bg.shot) hook('bg.front ' + id, () => bg.shot(ctx, id, cam, f, 'front', bopt));
    if (fx && fx.shot) hook('fx.front ' + id, () => fx.shot(ctx, id, f, cam, 'front'));
    return cam;
  }

  /* ---- s17 the rack focus, made optical ----
     A focus distance F moves down the road: 0 = on him, 1 = on the gate. Each thing has its own place in
     depth, and its blur is how far it sits from F, so layers go soft and come sharp at different moments,
     near first, far last, and the road sharpens in passing as the focus travels along it. The frame
     breathes about 1.2% as focus goes long. He stays a recognisable soft shape (blur 6, not mush).
     F: sharp on him 50.6 to 50.9; racks to the gate by 51.8; holds while he looks (T.gateLook); racks back to
     him before the handlebars turn (T.bars), so the refusal is seen sharp. */
  const RACK = [50.9, 51.8], RACKB = [T.gateLook[1] + .05, T.bars[0] + .05];
  const DEPTH17 = { near: -.25, hero: 0, road: .6, gate: 1, sea: 1.08, sky: 1.1 };
  function focus17(t) { const e = (a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }; return e(RACK[0], RACK[1]) - e(RACKB[0], RACKB[1]); }
  SH.s17 = function (ctx, f) {
    const F = focus17(f.t), off = p => { const d = Math.abs(F - p); return d < .1 ? 0 : clamp((d - .05) / .85, 0, 1); };
    const soft = bgSoft('s17', f); for (const k of ['sky', 'sea', 'road', 'gate', 'near']) soft[k] = off(DEPTH17[k]);
    const c = CAM.s17(f), cam = { x: c.x, y: c.y, z: c.z * (1 - .012 * F) };          // lens breathing
    compose(ctx, f, { cam, soft, celSoft: 1 + 5 * off(DEPTH17.hero), backSoft: 1 + 8 * off(DEPTH17.gate) });
  };
  PEL.focus17 = focus17;

  /* ---- s18 the end title ----
     Lettered in the sky over the long final wide, written on stroke by stroke on the twos (as the film is
     drawn), in the pale apricot the last of the light leaves on the clouds. One hand, the film's pencil. */
  /* Two lines, so it stays in the clear sky left of the big cloud: "the last good" on the mark, "pelican"
     under it, set in a little, as a hand would letter it. The pen writes one line then the other and lifts
     off before T.title ends (on the twos, so finished by the last drawing before it). */
  const LINES = [['the last good', 0, 0], ['pelican', 1.7, 1.18]], TITLE_SIZE = 96;   // [text, indent and drop in ascender heights]
  function endTitle(ctx, f) {
    const tt = T.title, st = ST.s18, at = st.title || [300, 300], S = TITLE_SIZE;
    const p = clamp((f.tq - tt[0]) / (tt[1] - .1 - tt[0]), 0, 1); if (p <= 0) return;
    const prog = p < .08 ? p * p / .16 : p > .92 ? 1 - (1 - p) * (1 - p) / .16 : p;   // the pen settles in and lifts off
    const fade = 1 - .75 * smooth(59.2, 59.75, f.t);   // the last second belongs to the stopwatch: the title sinks into the sky
    const wsum = LINES.reduce((a, l) => a + K.textWidth(l[0], S), 0);
    let done = 0;
    for (let k = 0; k < LINES.length; k++) {
      const l = LINES[k], wl = K.textWidth(l[0], S) / wsum, lp = clamp((prog - done) / wl, 0, 1); done += wl; if (lp <= 0) break;
      const x = at[0] + l[1] * S, y = at[1] + l[2] * S, seed = 5718 + k * 31;
      // a soft under-stroke of dusk-coloured paint, then the pale line: lettering laid into the painting
      K.text(ctx, l[0], x + 2, y + 3, S, { prog: lp, seed, w: S * .2, col: [104, 66, 104], a: .34 * fade, wob: .35 });
      K.text(ctx, l[0], x, y, S, { prog: lp, seed, w: S * .105, col: [252, 230, 208], a: fade, wob: .35 });
    }
  }
  SH.s18 = function (ctx, f) { compose(ctx, f); hook('title', () => endTitle(ctx, f)); };

  PEL.render = function (ctx, t) {
    t = clamp(t, 0, PEL.DUR - 1e-4);
    const sh = PEL.shotAt(t), ts = t - sh.t0, d = Math.floor(ts * PEL.TWOS + 1e-6);
    // f.t / f.ts: true time (camera, wheels, travel).  f.tq / f.tsq: time on twos (poses, drawings).
    const f = { t, ts, d, tq: sh.t0 + d / PEL.TWOS, tsq: d / PEL.TWOS, sh, u: ts / (sh.t1 - sh.t0) };
    K.boilN = sh.i * 1000 + d; K.lw = 1; K.wob = 1; K.setGrade('neutral');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, PEL.W, PEL.H); ctx.clip();
    ctx.fillStyle = '#ece4d2'; ctx.fillRect(0, 0, PEL.W, PEL.H);
    if (SH[sh.id]) hook('shot ' + sh.id, () => SH[sh.id](ctx, f)); else compose(ctx, f);
    if (!(PEL.bg && PEL.bg.has && PEL.bg.has(sh.id))) slate(ctx, f);
    if (PEL.fx && PEL.fx.finish) hook('fx.finish', () => PEL.fx.finish(ctx, f)); else K.grain(ctx, PEL.W, PEL.H, .22);
    ctx.restore();
  };
  PEL.compose = compose;
  // a pencilled slate, drawn ONLY while a shot has no painted background yet (a build-stage marker)
  function slate(ctx, f) { K.text(ctx, f.sh.id + '  ' + f.sh.name, 960, 1010, 30, { align: 'c', seed: f.sh.i, w: 2.2, col: [120, 108, 100], still: true }); }

  /* ---- review aids (not called by the film) ----
     PEL.camCheck(step): for every shot and every painted layer, does the camera ever show past the edge of
     the layer's canvas? Returns a list of { shot, layer, t, side, px }. Transparent layers that do not
     reach their edge are harmless; report them anyway and judge by eye. */
  PEL.camCheck = function (step) {
    step = step || .1; const out = [];
    for (const sh of PEL.SHOTS) {
      const set = PEL.bg && PEL.bg.sets[PEL.bg.setOf(sh.id)]; if (!set) continue;
      const seen = {};
      for (let t = sh.t0; t < sh.t1 - 1e-6; t += step) {
        const ts = t - sh.t0, f = { t, ts, tq: t, tsq: ts, sh, u: ts / (sh.t1 - sh.t0) }, cam = CAM[sh.id] ? CAM[sh.id](f) : rest();
        for (const L of set.layers) {
          const m = PEL.camM(cam, L.d), dx = (L.drift || 0) * ts;
          const wx0 = -m[4] / m[0], wx1 = (PEL.W - m[4]) / m[0], wy0 = -m[5] / m[3], wy1 = (PEL.H - m[5]) / m[3];
          // only the edges a layer shares with the painted world count (a band of sea that stops at its
          // shoreline is meant to stop there; a sky that stops at the overscan line is not)
          const gaps = [], P = PEL.bg.PAD || 160, V = PEL.bg.VP || 60;
          if (!L.loop) { if (L.ox <= -P + 1 && wx0 < L.ox + dx) gaps.push(['left', L.ox + dx - wx0]); if (L.ox + L.w >= PEL.W + P - 1 && wx1 > L.ox + dx + L.w) gaps.push(['right', wx1 - L.ox - dx - L.w]); }
          if (L.oy <= -V + 1 && wy0 < L.oy) gaps.push(['top', L.oy - wy0]); if (L.oy + L.h >= PEL.H + V - 1 && wy1 > L.oy + L.h) gaps.push(['bottom', wy1 - L.oy - L.h]);
          for (const g of gaps) { const k = L.name + g[0]; if (!seen[k] || seen[k].px < g[1]) seen[k] = { shot: sh.id, layer: L.name, d: L.d, t: +t.toFixed(2), side: g[0], px: Math.round(g[1]) }; }
        }
      }
      for (const k in seen) out.push(seen[k]);
    }
    return out;
  };
})();
