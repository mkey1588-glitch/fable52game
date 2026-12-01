'use strict';
// World renderer. The ground is one rotated, vertically squashed image; every
// object on it is a sprite stack drawn layer by layer, bottom to top.

const VIEW_W = 640, VIEW_H = 360;
const CAM_SQUASH = 0.62;      // ground foreshortening (camera pitch)
const CAM_HS = 0.8;           // screen pixels per layer of height, at zoom 1

// Draw a model's layers. rot is the on-screen rotation, k the scale.
// o: { z0, squash, hs, from, to, atlas, skx, sky }  (skx/sky lean the stack: voxels of shift per layer)
function drawStack(ctx, m, sx, sy, rot, k, o) {
  const s = (o && o.squash) || CAM_SQUASH, hs = (o && o.hs !== undefined) ? o.hs : CAM_HS;
  const z0 = (o && o.z0) || 0, from = (o && o.from) || 0, to = (o && o.to) || m.h;
  const atlas = (o && o.atlas) || m.atlas;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  ctx.setTransform(cr * k, sr * k * s, -sr * k, cr * k * s, sx, sy - z0 * hs * k);
  // a one-layer step straight up the screen, expressed in the layer's own rotated space
  const ox = -hs * sr / s + ((o && o.skx) || 0), oy = -hs * cr / s + ((o && o.sky) || 0);
  const step = k * hs, sub = step > 1.05 ? Math.ceil(step) : 1;
  const cw = m.cw, ch = m.ch, cols = m.cols, bx = -m.px - 1, by = -m.py - 1;
  for (let i = from; i < to; i++) {
    const cx = (i % cols) * cw, cy = ((i / cols) | 0) * ch;
    for (let j = 0; j < sub; j++) {
      const t = i + j / sub;
      ctx.drawImage(atlas, cx, cy, cw, ch, bx + ox * t, by + oy * t, cw, ch);
    }
  }
}

const View = {
  ctx: null,
  cam: { x: 0, y: 0, angle: 0, zoom: 1.2, px: VIEW_W / 2, py: 258 },
  a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, alpha: 0, zoom: 1,
  sx: 0, sy: 0, depth: 0,
  list: [], n: 0,
  ground: null, groundTrack: null, pattern: null, outline: true,
  lights: [], weather: [], sprites: {},
  time: 0,

  init(canvas) {
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < 90; i++) this.weather.push({ x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, s: Math.random(), v: 0.5 + Math.random() });
  },

  // Paint (or fetch) the ground for a track.
  loadTrack(track) {
    if (this.groundTrack === track) return;
    const g = paintGround(track);
    this.ground = g.canvas;
    this.groundTrack = track;
    this.pattern = this.ctx.createPattern(g.tile, 'repeat');
    this.theme = THEMES[track.theme];
  },

  setCam() {
    const cam = this.cam, z = cam.zoom;
    this.zoom = z;
    this.alpha = -cam.angle - Math.PI / 2;
    const ca = Math.cos(this.alpha) * z, sa = Math.sin(this.alpha) * z;
    this.a = ca; this.b = sa * CAM_SQUASH; this.c = -sa; this.d = ca * CAM_SQUASH;
    this.ox = cam.px + (cam.shx || 0); this.oy = cam.py + (cam.shy || 0);
    this.e = this.ox - (this.a * cam.x + this.c * cam.y);
    this.f = this.oy - (this.b * cam.x + this.d * cam.y);
  },

  project(wx, wy, wz) {
    this.sx = this.a * wx + this.c * wy + this.e;
    const gy = this.b * wx + this.d * wy + this.f;
    this.depth = gy;
    this.sy = gy - (wz || 0) * CAM_HS * this.zoom;
  },

  unproject(sx, sy) {
    const det = this.a * this.d - this.b * this.c;
    const dx = sx - this.e, dy = sy - this.f;
    return [(this.d * dx - this.c * dy) / det, (-this.b * dx + this.a * dy) / det];
  },

  push(depth, kind, obj) {
    let it = this.list[this.n];
    if (!it) it = this.list[this.n] = { d: 0, k: 0, o: null };
    it.d = depth; it.k = kind; it.o = obj;
    this.n++;
  },

  glow(color) {
    let g = this.sprites['glow' + color];
    if (g) return g;
    g = makeCanvas(64, 64);
    const c = g.getContext('2d'), im = c.createImageData(64, 64), d = im.data;
    const col = parseInt(color.slice(1), 16);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const r = Math.hypot(x - 31.5, y - 31.5) / 32;
      const band = Math.floor(Math.max(0, 1 - r) * 5) / 5;
      const i = (y * 64 + x) * 4;
      d[i] = (col >> 16) & 255; d[i + 1] = (col >> 8) & 255; d[i + 2] = col & 255;
      d[i + 3] = r >= 1 ? 0 : (BAYER4[(y & 3) * 4 + (x & 3)] < (((1 - r) * 5) % 1) ? band + 0.2 : band) * 150;
    }
    c.putImageData(im, 0, 0);
    this.sprites['glow' + color] = g;
    return g;
  },

  bubble() {
    let g = this.sprites.bubble;
    if (g) return g;
    g = makeCanvas(40, 40);
    const c = g.getContext('2d'), im = c.createImageData(40, 40), d = im.data;
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) {
      const r = Math.hypot(x - 19.5, y - 19.5);
      const i = (y * 40 + x) * 4;
      if (r > 19) continue;
      const rim = r > 16.5, hi = Math.hypot(x - 12, y - 11) < 4;
      d[i] = hi ? 255 : rim ? 154 : 71; d[i + 1] = hi ? 255 : rim ? 230 : 200; d[i + 2] = 255;
      d[i + 3] = hi ? 230 : rim ? 210 : ((x + y) & 1 ? 70 : 40);
    }
    c.putImageData(im, 0, 0);
    this.sprites.bubble = g;
    return g;
  },

  // ---------------------------------------------------------------- frame

  drawWorld(race, dt, opts = {}) {
    const ctx = this.ctx, t = race.track, th = this.theme, cam = this.cam;
    this.time += dt;
    const time = this.time;
    if (race.shake > 0.1) { cam.shx = (Math.random() - 0.5) * race.shake; cam.shy = (Math.random() - 0.5) * race.shake; } else { cam.shx = cam.shy = 0; }
    this.setCam();
    const z = this.zoom, al = this.alpha;

    // ground
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(this.a, this.b, this.c, this.d, this.e, this.f);
    const [ccx, ccy] = this.unproject(VIEW_W / 2, VIEW_H / 2);
    const R = Math.hypot(VIEW_W / 2 / z, VIEW_H / 2 / (z * CAM_SQUASH)) + 20;
    ctx.fillStyle = this.pattern;
    ctx.fillRect(ccx - R, ccy - R, R * 2, R * 2);
    ctx.drawImage(this.ground, 0, 0);

    // ---- flat things painted onto the ground
    this.drawDecals(race, time);

    // ---- collect everything that stands up
    this.n = 0;
    this.lights.length = 0;
    const vr = R + 110;
    const cx0 = Math.max(0, ((ccx - vr) / CELL) | 0), cx1 = Math.min(t.cols - 1, ((ccx + vr) / CELL) | 0);
    const cy0 = Math.max(0, ((ccy - vr) / CELL) | 0), cy1 = Math.min(t.rows - 1, ((ccy + vr) / CELL) | 0);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const cell = t.cells[cy * t.cols + cx];
      for (let i = 0; i < cell.length; i++) {
        const p = cell[i];
        if (!p.m) continue;
        this.project(p.x, p.y, 0);
        const ext = 36 * z;
        if (this.sx < -ext || this.sx > VIEW_W + ext || this.sy < -ext || this.sy - p.h * CAM_HS * z > VIEW_H + ext) continue;
        this.push(this.depth, 0, p);
      }
    }
    for (const c of race.dyn) { this.project(c.x, c.y, 0); if (this.onScreen(30)) this.push(this.depth, 1, c); }
    for (const b of race.boxes) { if (b.t > 0.25) continue; this.project(b.x, b.y, 0); if (this.onScreen(30)) this.push(this.depth, 2, b); }
    for (const k of race.karts) { this.project(k.x, k.y, 0); if (this.onScreen(60)) this.push(this.depth, 3, k); }
    for (const e of race.ents) {
      if (e.type === 'oil' || e.type === 'scorch') continue;
      this.project(e.x, e.y, 0);
      if (this.onScreen(40) || e.type === 'meteor') this.push(this.depth, 4, e);
    }
    const ps = race.ps.p;
    for (let i = 0; i < ps.length; i++) {
      const q = ps[i];
      if (q.shape === 1) continue;
      this.project(q.x, q.y, 0);
      if (this.sx < -8 || this.sx > VIEW_W + 8) continue;
      this.push(this.depth + 0.5, 5, q);
    }
    const list = this.list, n = this.n;
    // insertion-friendly sort on the live prefix only
    const live = list.slice(0, n).sort((p, q) => p.d - q.d);

    const player = opts.focus || race.player;
    let psx = -999, psy = -999, pdepth = 1e9;
    if (player) { this.project(player.x, player.y, 0); psx = this.sx; psy = this.sy; pdepth = this.depth; }

    // ---- draw back to front
    let add = false;
    for (let i = 0; i < n; i++) {
      const it = live[i], o = it.o;
      if (it.k === 5) {
        if (!!o.add !== add) { add = !!o.add; ctx.globalCompositeOperation = add ? 'lighter' : 'source-over'; }
        this.drawParticle(ctx, o);
        continue;
      }
      if (add) { add = false; ctx.globalCompositeOperation = 'source-over'; }
      switch (it.k) {
        case 0: {
          const m = getModel(o.m);
          this.project(o.x, o.y, 0);
          let fade = false;
          if (it.d > pdepth + 4 && Math.abs(this.sx - psx) < (m.w + m.d) * 0.3 * z + 6 && this.sy - o.h * CAM_HS * z < psy - 4) fade = true;
          if (fade) ctx.globalAlpha = 0.42;
          drawStack(ctx, m, this.sx, this.sy, o.a + al, z);
          if (fade) ctx.globalAlpha = 1;
          if (th.grade && (o.m === 'lamp' || o.m === 'lampPink')) this.lights.push(o);
          break;
        }
        case 1:
          this.project(o.x, o.y, 0);
          drawStack(ctx, getModel(o.m), this.sx, this.sy, o.a + al, z, { z0: o.z });
          break;
        case 2: this.drawBox(ctx, o, time); break;
        case 3: this.drawKart(ctx, o, time, race); break;
        case 4: this.drawEnt(ctx, o, time); break;
      }
    }
    if (add) ctx.globalCompositeOperation = 'source-over';

    // ---- things that hang over the road
    for (const o of t.overheads) {
      this.project(o.x, o.y, 0);
      if (!this.onScreen(140)) continue;
      drawStack(ctx, getModel(o.m), this.sx, this.sy, o.a + al, z, { z0: o.z });
    }

    this.drawPost(race, time, dt, player, opts);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },

  onScreen(m) { return this.sx > -m && this.sx < VIEW_W + m && this.sy > -m && this.sy < VIEW_H + m * 2; },

  drawDecals(race, time) {
    const ctx = this.ctx, t = race.track, z = this.zoom, al = this.alpha;
    // skid marks: little squares so they stay pixel-crisp
    const sk = race.skids;
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass ? 'rgba(20,18,30,0.42)' : 'rgba(20,18,30,0.2)';
      for (let i = 0; i < sk.length; i++) {
        const s = sk[i], age = race.clock - s.t;
        if (age > 14 || (age > 7) !== (pass === 0)) continue;
        ctx.fillRect(s.x1 - 1.2, s.y1 - 1.2, 2.4, 2.4);
        ctx.fillRect((s.x0 + s.x1) / 2 - 1.2, (s.y0 + s.y1) / 2 - 1.2, 2.4, 2.4);
      }
    }
    // boost pad chevrons marching forward
    for (const p of t.pads) {
      this.project(p.x, p.y, 0);
      if (!this.onScreen(50)) continue;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.ang);
      const ph = (time * 46) % 12;
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let u = -p.hl + ph; u < p.hl - 4; u += 12) {
        if (u < -p.hl + 2) continue;
        for (let v = 0; v < 9; v += 1.5) { ctx.fillRect(u - v * 0.8, v, 2.5, 1.6); ctx.fillRect(u - v * 0.8, -v - 1.6, 2.5, 1.6); }
      }
      ctx.restore();
    }
    for (const e of race.ents) {
      if (e.type === 'scorch') {
        ctx.fillStyle = 'rgba(15,12,22,' + (0.5 * clamp(e.life / 3, 0, 1)).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill();
      } else if (e.type === 'meteor') {
        const u = clamp(e.t / e.hitAt, 0, 1), r = lerp(46, 22, u), lock = e.t >= e.lockAt;
        ctx.strokeStyle = (lock && ((time * 14) | 0) % 2) ? '#ffffff' : '#ff3b30';
        ctx.lineWidth = 3;
        ctx.setLineDash([9, 6]); ctx.lineDashOffset = -time * 40;
        ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,60,40,0.22)';
        ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fillRect(e.x - 1.5, e.y - r - 7, 3, 14); ctx.fillRect(e.x - 1.5, e.y + r - 7, 3, 14);
        ctx.fillRect(e.x - r - 7, e.y - 1.5, 14, 3); ctx.fillRect(e.x + r - 7, e.y - 1.5, 14, 3);
      }
    }
    // shock rings and other ground-plane particles
    for (const q of race.ps.p) {
      if (q.shape !== 1) continue;
      const u = 1 - q.life / q.max;
      ctx.strokeStyle = q.cols[Math.min(q.cols.length - 1, (u * q.cols.length) | 0)];
      ctx.globalAlpha = 1 - u;
      ctx.lineWidth = 3 * (1 - u) + 1;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.size + q.grow * u, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // oil slicks
    for (const e of race.ents) {
      if (e.type !== 'oil') continue;
      this.project(e.x, e.y, 0);
      if (!this.onScreen(30)) continue;
      const pop = Math.min(1, e.age * 5);
      drawStack(ctx, getModel('oil'), this.sx, this.sy, e.rot + al, z * pop);
    }
    // contact shadows for everything that moves
    const sun = this.theme.sun;
    ctx.globalAlpha = 0.3;
    const shadow = (m, x, y, rot, k, lift) => {
      this.project(x + sun[0] * (2 + lift * 0.5), y + sun[1] * (2 + lift * 0.5), 0);
      if (!this.onScreen(40)) return;
      const cr = Math.cos(rot + al), sr = Math.sin(rot + al), s = CAM_SQUASH;
      ctx.setTransform(cr * k, sr * k * s, -sr * k, cr * k * s, this.sx, this.sy);
      ctx.drawImage(m.shadow, -m.px - 1, -m.py - 1);
    };
    for (const k of race.karts) {
      const lift = k.z + (k.racer.cls === 'pod' ? 3 : 0);
      shadow(getModel(k.model), k.x, k.y, k.face, z * k.scale * (1 - Math.min(0.35, lift / 160)), lift);
    }
    for (const b of race.boxes) if (b.t <= 0.25) shadow(getModel('crate'), b.x, b.y, time * 1.8 + b.phase, z * 0.8, 6);
    for (const c of race.dyn) shadow(getModel(c.m), c.x, c.y, c.a, z, c.z);
    for (const e of race.ents) {
      if (e.type === 'ball') shadow(getModel('ball'), e.x, e.y, 0, z, 4);
      else if (e.type === 'bomb') shadow(getModel('bomb'), e.x, e.y, 0, z, e.z);
      else if (e.type === 'rocket') shadow(getModel('rocket'), e.x, e.y, e.a, z, 8);
      else if (e.type === 'meteor') shadow(getModel('meteor'), e.x, e.y, 0, z * lerp(0.4, 1.3, clamp(e.t / e.hitAt, 0, 1)), 0);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(this.a, this.b, this.c, this.d, this.e, this.f);
  },

  drawParticle(ctx, q) {
    this.project(q.x, q.y, q.z);
    const u = 1 - q.life / q.max;
    let s = q.size * this.zoom;
    if (q.shrink) s *= (1 - u * 0.8);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = q.cols[Math.min(q.cols.length - 1, (u * q.cols.length) | 0)];
    const h = s / 2;
    ctx.fillRect(Math.round(this.sx - h), Math.round(this.sy - h), Math.max(1, Math.round(s)), Math.max(1, Math.round(s)));
  },

  drawBox(ctx, b, time) {
    const z = this.zoom;
    this.project(b.x, b.y, 0);
    const pop = b.t > 0 ? 1 - b.t / 0.25 : 1;
    const bob = 5 + Math.sin(time * 3 + b.phase) * 2;
    drawStack(ctx, getModel('crate'), this.sx, this.sy, time * 1.8 + b.phase, z * pop, { z0: bob });
  },

  drawKart(ctx, k, time, race) {
    if (k.rescue > 0 && !k.rescueDone) return;
    const z = this.zoom, m = getModel(k.model);
    let lift = k.z;
    if (k.racer.cls === 'pod') lift += 2.4 + Math.sin(k.bob * 5) * 0.8;
    this.project(k.x, k.y, 0);
    const sx = this.sx, sy = this.sy;
    const blink = k.invuln > 0 && k.spin <= 0 && k.rescue <= 0 && ((time * 18) | 0) % 2 === 0;
    const kk = z * k.scale * (1 + k.squash * 0.16);
    const o = { z0: lift, hs: CAM_HS * (1 - k.squash * 0.3), skx: -k.pitch * 0.06, sky: -k.roll * 0.075 };
    if (!blink) {
      if (this.outline) {
        // dark rim so karts read against any ground
        o.atlas = tintedAtlas(m, '#1a1626');
        const rot = k.face + this.alpha;
        drawStack(ctx, m, sx - 1, sy, rot, kk, o); drawStack(ctx, m, sx + 1, sy, rot, kk, o);
        drawStack(ctx, m, sx, sy - 1, rot, kk, o); drawStack(ctx, m, sx, sy + 1, rot, kk, o);
        o.atlas = null;
      }
      drawStack(ctx, m, sx, sy, k.face + this.alpha, kk, o);
      if (k.hitFlash > 0) {
        ctx.globalAlpha = Math.min(0.5, k.hitFlash * 2.4);
        o.atlas = tintedAtlas(m, '#ffffff');
        drawStack(ctx, m, sx, sy, k.face + this.alpha, kk, o);
        ctx.globalAlpha = 1;
      } else if (k.hyper > 0) {
        // layers overlap on screen, so a little alpha per layer adds up to a glow from within
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.085 + Math.sin(time * 22) * 0.03;
        o.atlas = tintedAtlas(m, cssCol(hslCol(((time * 7) | 0) / 9, 1, 0.55)));
        drawStack(ctx, m, sx, sy, k.face + this.alpha, kk, o);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      } else if (k.boost > 0 && k.boostMul > 1.36) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.04;
        o.atlas = tintedAtlas(m, '#ffb347');
        drawStack(ctx, m, sx, sy, k.face + this.alpha, kk, o);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (k.shield > 0) {
      const r = 19 * z * (1 + Math.sin(time * 8) * 0.04);
      const warn = k.shield < 2.5 && ((time * 10) | 0) % 2;
      if (!warn) ctx.drawImage(this.bubble(), sx - r, sy - r * 0.86 - (lift + 7) * CAM_HS * z, r * 2, r * 1.72);
    }
    if (k.isPlayer && (race.state === 'intro' || race.state === 'countdown')) {
      const by = sy - (26 + Math.sin(time * 6) * 2) * z;
      ctx.fillStyle = '#181425';
      ctx.fillRect(sx - 5, by - 1, 11, 4); ctx.fillRect(sx - 3, by + 3, 7, 2); ctx.fillRect(sx - 1, by + 5, 3, 2);
      ctx.fillStyle = '#fee761';
      ctx.fillRect(sx - 4, by, 9, 2); ctx.fillRect(sx - 2, by + 2, 5, 2); ctx.fillRect(sx, by + 4, 1, 2);
    }
  },

  drawEnt(ctx, e, time) {
    const z = this.zoom, al = this.alpha;
    this.project(e.x, e.y, 0);
    switch (e.type) {
      case 'ball': drawStack(ctx, getModel('ball'), this.sx, this.sy, e.rot, z * 0.95, { z0: 1 }); break;
      case 'rocket': drawStack(ctx, getModel('rocket'), this.sx, this.sy, e.a + al, z * 1.15, { z0: e.z - 3 }); break;
      case 'bomb': {
        const lit = e.landed && ((time * (e.fuse < 0.9 ? 16 : 7)) | 0) % 2;
        drawStack(ctx, getModel(lit ? 'bombLit' : 'bomb'), this.sx, this.sy, e.rot + al, z * (1 + (lit ? 0.08 : 0)), { z0: e.z });
        break;
      }
      case 'meteor': drawStack(ctx, getModel('meteor'), this.sx, this.sy, e.rot, z * 1.5, { z0: e.z }); break;
    }
  },

  drawPost(race, time, dt, player, opts) {
    const ctx = this.ctx, th = this.theme, z = this.zoom;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (th.grade) {
      // night: darken everything, then add the lights back
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = th.grade;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalCompositeOperation = 'lighter';
      const blob = (wx, wy, wz, r, color, a) => {
        this.project(wx, wy, wz);
        if (this.sx < -r || this.sx > VIEW_W + r || this.sy < -r || this.sy > VIEW_H + r) return;
        ctx.globalAlpha = a;
        ctx.drawImage(this.glow(color), this.sx - r, this.sy - r * CAM_SQUASH, r * 2, r * 2 * CAM_SQUASH);
      };
      for (const l of this.lights) {
        const col = l.m === 'lampPink' ? '#ff6ad5' : '#ffe9a0';
        const hx = l.x + Math.cos(l.a) * 6, hy = l.y + Math.sin(l.a) * 6;
        blob(hx, hy, 0, 60 * z, col, 0.55);
        blob(hx, hy, 21, 12 * z, col, 0.9);
      }
      for (const k of race.karts) {
        if (k.rescue > 0 && !k.rescueDone) continue;
        const fx = Math.cos(k.face), fy = Math.sin(k.face);
        blob(k.x + fx * 30, k.y + fy * 30, 0, 34 * z, '#fff3c4', 0.5);
        blob(k.x - fx * 12, k.y - fy * 12, k.z + 4, 9 * z, '#ff3b30', 0.8);
      }
      for (const b of race.boxes) if (b.t <= 0) blob(b.x, b.y, 8, 20 * z, '#ff9de0', 0.45);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    // weather
    const kind = race.track.theme;
    const w = this.weather;
    const drift = player ? player.speed * 0.004 : 0.3;
    if (kind === 'snow') {
      ctx.fillStyle = '#ffffff';
      for (const f of w) {
        f.y += (26 + f.v * 40) * dt + drift * f.v; f.x += Math.sin(time * 1.5 + f.s * 9) * 14 * dt;
        if (f.y > VIEW_H) { f.y = -2; f.x = Math.random() * VIEW_W; }
        ctx.fillRect(f.x | 0, f.y | 0, f.s > 0.6 ? 2 : 1, f.s > 0.6 ? 2 : 1);
      }
    } else if (kind === 'city') {
      ctx.fillStyle = 'rgba(150,190,255,0.5)';
      for (let i = 0; i < 60; i++) {
        const f = w[i];
        f.y += (420 + f.v * 160) * dt; f.x -= 60 * dt;
        if (f.y > VIEW_H) { f.y = -6; f.x = Math.random() * (VIEW_W + 60); }
        ctx.fillRect(f.x | 0, f.y | 0, 1, 5);
      }
    } else if (kind === 'meadow') {
      for (let i = 0; i < 14; i++) {
        const f = w[i];
        f.y += (12 + f.v * 14) * dt; f.x += (18 + Math.sin(time * 2 + f.s * 7) * 16) * dt;
        if (f.y > VIEW_H || f.x > VIEW_W) { f.y = Math.random() * VIEW_H * 0.6 - 10; f.x = -4; }
        ctx.fillStyle = f.s > 0.5 ? '#ffd0de' : '#fff7c2';
        ctx.fillRect(f.x | 0, f.y | 0, 2, 1);
      }
    } else if (kind === 'desert') {
      ctx.fillStyle = 'rgba(255,236,190,0.55)';
      for (let i = 0; i < 26; i++) {
        const f = w[i];
        f.x += (90 + f.v * 80) * dt; f.y += Math.sin(time * 3 + f.s * 6) * 10 * dt;
        if (f.x > VIEW_W) { f.x = -6; f.y = Math.random() * VIEW_H; }
        ctx.fillRect(f.x | 0, f.y | 0, f.s > 0.5 ? 4 : 2, 1);
      }
    }

    // speed lines while boosting
    if (player && player.boost > 0 && !opts.noLines) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      const cx = VIEW_W / 2, cy = VIEW_H * 0.5;
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * TAU, r0 = 165 + Math.random() * 70, len = 14 + Math.random() * 40;
        const ca = Math.cos(a) * 1.78, sa = Math.sin(a);
        for (let q = 0; q < len; q++) ctx.fillRect((cx + ca * (r0 + q)) | 0, (cy + sa * (r0 + q)) | 0, 2, 1);
      }
    }
    if (race.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + clamp(race.flash * 2.2, 0, 0.85).toFixed(3) + ')';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (player && player.isPlayer && player.rescue > 0) {
      const r = player.rescue, a = r > 0.95 ? clamp((1.35 - r) / 0.3, 0, 1) : clamp((r - 0.7) / 0.25, 0, 1);
      if (a > 0) { ctx.fillStyle = 'rgba(8,10,20,' + a.toFixed(3) + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
    }
  },
};
