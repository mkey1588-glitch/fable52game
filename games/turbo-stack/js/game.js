'use strict';
// Game flow: title (with a live demo race behind it), setup, race, results, grand prix.

const STEP = 1 / 120;
const GP_POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
const THEME_SONG = { meadow: 'meadow', desert: 'desert', snow: 'snow', city: 'city' };

const Game = {
  state: 'boot', t: 0, acc: 0, bootFrames: 0,
  race: null, track: null, demo: false,
  sel: { racer: 0, mode: 0, track: 0, diff: 1, laps: 3 },
  row: 0, gp: null, results: null, records: {}, newRecord: false,
  pauseSel: 0, pending: null, loadingText: '', demoFocus: 0, demoT: 0,
  previews: {},

  init(canvas) {
    View.init(canvas);
    this.ctx = View.ctx;
    try { this.records = JSON.parse(localStorage.getItem('turbostack.records') || '{}'); } catch (e) { this.records = {}; }
    try { Object.assign(this.sel, JSON.parse(localStorage.getItem('turbostack.sel') || '{}')); } catch (e) { /* keep defaults */ }
    this.sel.racer = clamp(this.sel.racer | 0, 0, RACERS.length - 1);
    this.sel.track = clamp(this.sel.track | 0, 0, TRACK_DEFS.length - 1);
    this.sel.diff = clamp(this.sel.diff | 0, 0, DIFFICULTY.length - 1);
  },

  save() {
    try {
      localStorage.setItem('turbostack.records', JSON.stringify(this.records));
      localStorage.setItem('turbostack.sel', JSON.stringify(this.sel));
    } catch (e) { /* storage unavailable */ }
  },

  // ---------------------------------------------------------------- flow

  later(text, fn) { this.loadingText = text; this.pending = fn; this.pendingFrames = 0; },

  loadTrack(def) {
    if (!this.track || this.track.def !== def) this.track = buildTrack(def);
    View.loadTrack(this.track);
    if (!this.baked) {
      // bake every sprite stack up front so nothing hitches mid-race
      this.baked = true;
      for (const name in MODEL_BUILDERS) getModel(name);
      for (const k of RACERS) getModel('kart:' + k.id);
      for (const name of ['text:num:3', 'text:num:2', 'text:num:1', 'text:go:GO!', 'text:fin:FINISH!', 'text:logo:TURBO', 'text:logo2:STACK']) getModel(name);
    }
    for (const o of this.track.overheads) getModel(o.m);
    return this.track;
  },

  startDemo(keepState) {
    const def = TRACK_DEFS[(Math.random() * TRACK_DEFS.length) | 0];
    const track = this.loadTrack(def);
    const grid = new RNG((Math.random() * 1e9) | 0).shuffle(RACERS.map(r => r.id));
    this.race = new Race(track, { demo: true, difficulty: 2, intro: 0, laps: 3, seed: (Math.random() * 1e9) | 0, grid });
    this.race.setState('countdown'); this.race.countdown = 0.6; this.race.beeps = 0;
    this.demo = true; this.demoT = 0; this.demoFocus = 3;
    const k = this.race.karts[3];
    Object.assign(View.cam, { x: k.x, y: k.y, angle: k.ma, zoom: 1.15, py: 236 });
    if (!keepState) this.state = 'title';
    Sfx.music('title');
  },

  startRace(defIndex, grid) {
    const def = TRACK_DEFS[defIndex], s = this.sel;
    const player = RACERS[s.racer].id;
    if (!grid) {
      grid = new RNG((Math.random() * 1e9) | 0).shuffle(RACERS.map(r => r.id).filter(id => id !== player));
      grid.push(player);
    }
    this.later('LOADING ' + def.name, () => {
      const track = this.loadTrack(def);
      this.race = new Race(track, { difficulty: s.diff, laps: s.laps, player, grid, seed: (Math.random() * 1e9) | 0 });
      this.demo = false; this.state = 'race'; this.results = null; this.newRecord = false;
      this.lastGrid = grid; this.lastDef = defIndex; this.finalTempo = false;
      const p = this.race.player;
      Object.assign(View.cam, { x: p.x, y: p.y, angle: p.ma + 2.6, zoom: 0.9, py: 258 });
      Sfx.music(THEME_SONG[track.theme]);
    });
  },

  beginFromSetup() {
    const s = this.sel;
    this.save();
    if (s.mode === 0) {
      this.gp = { i: 0, pts: {}, last: null };
      for (const r of RACERS) this.gp.pts[r.id] = 0;
      this.startRace(0);
    } else {
      this.gp = null;
      this.startRace(s.track);
    }
  },

  toResults() {
    const race = this.race, res = race.results();
    const p = race.player;
    this.results = res;
    this.state = 'results'; this.resT = 0;
    const id = race.track.id, rec = this.records[id] || {};
    this.newRecord = false;
    if (p.finished) {
      if (!rec.lap || p.bestLap < rec.lap) { rec.lap = p.bestLap; this.newRecord = true; }
      const key = 'race' + race.laps;
      if (!rec[key] || p.finishTime < rec[key]) rec[key] = p.finishTime;
      this.records[id] = rec;
    }
    if (this.gp) {
      res.forEach((r, i) => { r.pts = GP_POINTS[i] || 0; this.gp.pts[r.racer.id] += r.pts; r.total = this.gp.pts[r.racer.id]; });
      this.gp.last = res.map(r => r.racer.id);
    }
    this.save();
    Sfx.music('title');
  },

  afterResults() {
    if (this.gp) {
      this.gp.i++;
      if (this.gp.i >= TRACK_DEFS.length) {
        this.gp.final = RACERS.map(r => ({ racer: r, pts: this.gp.pts[r.id] })).sort((a, b) => b.pts - a.pts);
        this.state = 'podium'; this.resT = 0;
        const me = RACERS[this.sel.racer].id;
        Sfx.play(this.gp.final.findIndex(f => f.racer.id === me) < 3 ? 'finish' : 'lose');
      } else {
        this.startRace(this.gp.i, this.gp.last);
      }
    } else {
      this.state = 'setup';
      this.later('LOADING', () => this.startDemo(true));
    }
  },

  // ---------------------------------------------------------------- frame

  frame(dt) {
    this.t += dt;
    const ctx = this.ctx;
    if (Input.hit('mute')) Sfx.setMuted(!Sfx.muted);
    Sfx.tickMusic();

    if (this.state === 'boot') {
      this.drawLoading('LOADING');
      if (++this.bootFrames > 2) this.startDemo();
      return;
    }
    if (this.pending) {
      this.drawLoading(this.loadingText);
      if (++this.pendingFrames > 2) { const fn = this.pending; this.pending = null; fn(); }
      return;
    }

    const race = this.race;
    const paused = this.state === 'pause';
    if (!paused) {
      if (this.state === 'race') this.readPlayer(dt);
      this.acc = Math.min(this.acc + dt, STEP * 10);
      while (this.acc >= STEP) { race.update(STEP); this.acc -= STEP; }
      this.updateCam(dt);
    }
    const p = race.player;
    if (p) { Sfx.listener.x = p.x; Sfx.listener.y = p.y; } else { Sfx.listener.x = View.cam.x; Sfx.listener.y = View.cam.y; }
    const driving = this.state === 'race' && p && (race.state === 'racing' || race.state === 'countdown') && p.rescue <= 0;
    if (p) Sfx.updateEngine(driving, clamp(Math.abs(p.speed) / (p.stats.top * 1.3), 0, 1), race.state === 'countdown' ? (p.input.throttle ? 0.9 : 0) : p.input.throttle, !!p.driftDir && p.z <= 0, p.surf === SURF.ROUGH, p.boost > 0);
    else Sfx.updateEngine(false);

    View.drawWorld(race, paused ? 0 : dt, { focus: this.demo ? race.order[this.demoFocus] : null, noLines: this.state !== 'race' });

    switch (this.state) {
      case 'title': this.title(ctx, dt); break;
      case 'setup': this.setup(ctx, dt); break;
      case 'race': this.raceFrame(ctx, dt); break;
      case 'pause': this.pause(ctx, dt); break;
      case 'results': this.resultsFrame(ctx, dt); break;
      case 'podium': this.podium(ctx, dt); break;
    }
    if (Sfx.muted) Font.draw(ctx, 'MUTED', VIEW_W - 8, VIEW_H - 9, { align: 'right', color: '#8b9bb4' });
  },

  readPlayer(dt) {
    const p = this.race.player;
    if (!p || p.finished) return;
    const inp = p.input;
    inp.throttle = Input.throttle();
    inp.brake = Input.brake();
    inp.steer = Input.steer;
    inp.drift = Input.down('drift');
    inp.item = Input.down('item');
    inp.back = Input.down('brake') || Input.down('look');
    if (Input.hit('reset') && this.race.state === 'racing' && p.spin <= 0) p.startRescue();
  },

  updateCam(dt) {
    const race = this.race, cam = View.cam;
    if (this.demo) {
      this.demoT += dt;
      if (this.demoT > 9) { this.demoT = 0; this.demoFocus = (this.demoFocus + 3) % race.order.length; }
      if (race.state === 'finished' && race.stateT > 4) { this.startDemo(true); return; }
      const k = race.order[Math.min(this.demoFocus, race.order.length - 1)];
      cam.x = damp(cam.x, k.x, 5, dt); cam.y = damp(cam.y, k.y, 5, dt);
      cam.angle = dampAngle(cam.angle, k.ma + Math.sin(this.t * 0.23) * 1.5, 2.2, dt);
      cam.zoom = damp(cam.zoom, 1.12, 2, dt); cam.py = 236;
      return;
    }
    const k = race.player;
    if (!k) return;
    if (race.state === 'intro') {
      const u = smoothstep(0, 1, race.stateT / race.introLen);
      const t = race.track, j = mod(Math.round(lerp(60, 0, u)), t.n);
      cam.x = lerp(t.x[j], k.x, u * u); cam.y = lerp(t.y[j], k.y, u * u);
      cam.angle = k.ma + (1 - u) * 2.6;
      cam.zoom = lerp(0.86, 1.46, u); cam.py = lerp(220, 274, u);
    } else if (race.state === 'finished') {
      cam.x = damp(cam.x, k.x, 8, dt); cam.y = damp(cam.y, k.y, 8, dt);
      cam.angle += dt * 0.5;
      cam.zoom = damp(cam.zoom, 1.45, 1.5, dt); cam.py = damp(cam.py, 220, 2, dt);
    } else {
      const look = Input.down('look') && race.state === 'racing';
      cam.x = k.x; cam.y = k.y;
      if (k.rescue > 0 && !k.rescueDone) return;
      // follow the direction of travel, leaning a little toward where the nose points;
      // loose enough that you see the kart turn before the world does
      if (k.rescue > 0) cam.angle = k.ma;
      else cam.angle = dampAngle(cam.angle, k.ma + k.slip * 0.5 + (look ? Math.PI : 0), look || this.wasLook ? 30 : (k.driftDir ? 5.2 : 4.6), dt);
      this.wasLook = look;
      const ratio = clamp(Math.abs(k.speed) / k.stats.top, 0, 1.4);
      cam.zoom = damp(cam.zoom, lerp(1.46, 1.2, Math.min(1, ratio)) - Math.max(0, ratio - 1) * 0.28, 2.5, dt);
      cam.py = 274;
    }
  },

  // ---------------------------------------------------------------- screens

  drawLoading(text) {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#181425';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    Font.draw(ctx, text, VIEW_W / 2, VIEW_H / 2 - 8, { scale: 2, align: 'center', color: '#fee761' });
    Font.draw(ctx, 'STACKING SPRITES...', VIEW_W / 2, VIEW_H / 2 + 14, { align: 'center', color: '#8b9bb4' });
  },

  dim(ctx, a) { ctx.fillStyle = 'rgba(12,12,28,' + a + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); },

  title(ctx, dt) {
    const t = this.t;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, 'rgba(12,12,28,0.78)'); g.addColorStop(0.42, 'rgba(12,12,28,0.1)');
    g.addColorStop(0.72, 'rgba(12,12,28,0.1)'); g.addColorStop(1, 'rgba(12,12,28,0.82)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    HUD.stackText(ctx, 'logo', 'TURBO', 208 + Math.sin(t * 1.3) * 3, 66 + Math.sin(t * 2.1) * 3, 2, Math.sin(t * 1.1) * 0.05);
    HUD.stackText(ctx, 'logo2', 'STACK', 432 + Math.sin(t * 1.3 + 1) * 3, 66 + Math.sin(t * 2.1 + 1.3) * 3, 2, Math.sin(t * 1.1 + 2) * 0.05);
    Font.draw(ctx, 'SPRITE-STACKED KART RACING', VIEW_W / 2, 118, { align: 'center', color: '#ffffff', outline: '#181425' });
    if (((t * 2) | 0) % 2) Font.draw(ctx, 'PRESS ENTER', VIEW_W / 2, 284, { scale: 2, align: 'center', color: '#fee761', outline: '#181425' });
    Font.draw(ctx, 'ARROWS/WASD DRIVE - SPACE HOP+DRIFT - SHIFT OR X ITEM - C LOOK BACK - R RESET - P PAUSE - M MUTE', VIEW_W / 2, 322, { align: 'center', color: '#c0cbdc', outline: '#181425' });
    Font.draw(ctx, 'DRIFT: HOLD SPACE AND STEER. STEER IN TO TIGHTEN, OUT TO STRAIGHTEN. LET GO FOR A MINI-TURBO', VIEW_W / 2, 334, { align: 'center', color: '#8b9bb4', outline: '#181425' });
    if (Input.hit('ok')) { Sfx.play('uiSelect'); this.state = 'setup'; this.row = 0; }
  },

  preview(def) {
    let p = this.previews[def.id];
    if (p) return p;
    const pts = def.points.map(q => ({ x: q[0], y: q[1] }));
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    const path = [];
    for (let i = 0; i < pts.length; i++) {
      const n = pts.length, p0 = pts[mod(i - 1, n)], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let k = 0; k < 24; k++) {
        const x = crPoint(p0, p1, p2, p3, k / 24, 'x'), y = crPoint(p0, p1, p2, p3, k / 24, 'y');
        path.push([x, y]); minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
    }
    const size = 84, sc = (size - 8) / Math.max(maxX - minX, maxY - minY);
    const cv = makeCanvas(Math.ceil((maxX - minX) * sc) + 8, Math.ceil((maxY - minY) * sc) + 8), c = cv.getContext('2d');
    for (const [col, r] of [['#181425', 2], [cssCol(THEMES[def.theme].curbA), 1]]) {
      c.fillStyle = col;
      for (const [x, y] of path) c.fillRect(Math.round(4 + (x - minX) * sc - r), Math.round(4 + (y - minY) * sc - r), r * 2 + 1, r * 2 + 1);
    }
    c.fillStyle = '#ffffff';
    c.fillRect(Math.round(4 + (path[0][0] - minX) * sc) - 2, Math.round(4 + (path[0][1] - minY) * sc) - 2, 5, 5);
    this.previews[def.id] = cv;
    return cv;
  },

  setup(ctx, dt) {
    const s = this.sel, t = this.t;
    this.dim(ctx, 0.62);
    Font.draw(ctx, 'RACE SETUP', VIEW_W / 2, 14, { scale: 2, align: 'center', color: '#fee761', outline: '#181425' });

    const rows = ['RACER', 'MODE', 'TRACK', 'CPU LEVEL', 'LAPS', 'START'];
    if (Input.hit('up')) { this.row = mod(this.row - 1, rows.length); Sfx.play('uiMove'); }
    if (Input.hit('down')) { this.row = mod(this.row + 1, rows.length); Sfx.play('uiMove'); }
    const dir = (Input.hit('right') ? 1 : 0) - (Input.hit('left') ? 1 : 0);
    if (dir) {
      Sfx.play('uiMove');
      if (this.row === 0) s.racer = mod(s.racer + dir, RACERS.length);
      else if (this.row === 1) s.mode = mod(s.mode + dir, 2);
      else if (this.row === 2) { s.track = mod(s.track + dir, TRACK_DEFS.length); s.mode = 1; }
      else if (this.row === 3) s.diff = mod(s.diff + dir, DIFFICULTY.length);
      else if (this.row === 4) s.laps = [3, 5, 1][mod([3, 5, 1].indexOf(s.laps) + dir, 3)];
    }
    if (Input.hit('ok')) { Sfx.play('uiSelect'); this.beginFromSetup(); return; }
    if (Input.hit('back')) { Sfx.play('uiBack'); this.state = 'title'; return; }

    // racer showcase
    const r = RACERS[s.racer], cls = KART_CLASSES[r.cls];
    uiPanel(ctx, 24, 40, 250, 284);
    Font.draw(ctx, r.name, 149, 52, { scale: 3, align: 'center', color: r.ui, outline: '#181425' });
    Font.draw(ctx, cls.label, 149, 80, { align: 'center', color: '#c0cbdc' });
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(149, 196, 74, 30, 0, 0, TAU); ctx.fill();
    drawStack(ctx, getModel('kart:' + r.id), 149, 196, t * 0.9, 5, { z0: r.cls === 'pod' ? 2.5 + Math.sin(t * 4) * 0.6 : 0 });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const stats = [['SPEED', cls.speed], ['ACCEL', cls.accel], ['HANDLING', cls.handling], ['WEIGHT', cls.weight]];
    stats.forEach((st, i) => {
      const y = 250 + i * 16;
      Font.draw(ctx, st[0], 42, y, { color: '#8b9bb4' });
      for (let q = 0; q < 5; q++) { ctx.fillStyle = q < st[1] ? r.ui : '#262b44'; ctx.fillRect(108 + q * 30, y, 27, 7); }
    });

    // options
    uiPanel(ctx, 290, 40, 326, 284);
    const vals = [r.name, s.mode === 0 ? 'GRAND PRIX' : 'SINGLE RACE', s.mode === 0 ? 'ALL ' + TRACK_DEFS.length + ' TRACKS' : TRACK_DEFS[s.track].name, DIFFICULTY[s.diff].label, String(s.laps), 'START RACE'];
    rows.forEach((label, i) => {
      const y = 54 + i * 26, on = this.row === i;
      if (on) uiPanel(ctx, 298, y - 5, 310, 23, 'rgba(254,231,97,0.16)', 'rgba(254,231,97,0.7)');
      if (i < 5) {
        Font.draw(ctx, label, 308, y + 2, { color: on ? '#fee761' : '#8b9bb4' });
        Font.draw(ctx, vals[i], 488, y, { scale: vals[i].length > 13 ? 1 : 2, align: 'center', color: on ? '#ffffff' : '#c0cbdc' });
        if (on) {
          const b = ((t * 3) | 0) % 2;
          Font.draw(ctx, '<', 388 - b, y, { scale: 2, color: '#fee761' });
          Font.draw(ctx, '>', 580 + b, y, { scale: 2, color: '#fee761' });
        }
      } else {
        Font.draw(ctx, vals[i], 453, y, { scale: 2, align: 'center', color: on ? '#fee761' : '#c0cbdc' });
      }
    });
    const def = TRACK_DEFS[s.mode === 0 ? ((t / 2.5) | 0) % TRACK_DEFS.length : s.track];
    const pv = this.preview(def);
    ctx.drawImage(pv, 306 + ((84 - pv.width) >> 1), 216 + ((84 - pv.height) >> 1));
    Font.draw(ctx, def.name, 402, 226, { color: '#ffffff' });
    Font.draw(ctx, def.blurb, 402, 240, { color: '#8b9bb4' });
    const rec = this.records[def.id];
    Font.draw(ctx, 'BEST LAP  ' + (rec && rec.lap ? fmtTime(rec.lap) : "-'--\"---"), 402, 262, { color: '#fee761' });
    const rk = rec && rec['race' + s.laps];
    Font.draw(ctx, 'BEST RACE ' + (rk ? fmtTime(rk) : "-'--\"---"), 402, 274, { color: '#fee761' });
    Font.draw(ctx, DIFFICULTY[s.diff].id === 'brutal' ? 'BRUTAL CPUS NEVER LIFT. GOOD LUCK.' : s.mode === 0 ? 'FOUR RACES. MOST POINTS WINS.' : 'ONE RACE, WINNER TAKES IT.', 402, 296, { color: '#c0cbdc' });
    Font.draw(ctx, 'UP/DOWN PICK - LEFT/RIGHT CHANGE - ENTER START - ESC BACK', VIEW_W / 2, 336, { align: 'center', color: '#8b9bb4', outline: '#181425' });
  },

  raceFrame(ctx, dt) {
    const race = this.race;
    HUD.draw(ctx, race, this.t, dt);
    if (race.state === 'countdown' && Sfx.songName !== THEME_SONG[race.track.theme]) Sfx.music(THEME_SONG[race.track.theme]);
    if (race.finalLap && !this.finalTempo) { this.finalTempo = true; Sfx.tempoMul = 1.14; }
    if (race.state === 'intro' && Input.hit('ok')) race.stateT = race.introLen;
    else if (race.state === 'finished') {
      if (race.stateT < 0.1) Sfx.music(null);
      fxConfetti(race.ps, race.player.x, race.player.y);
      if ((race.stateT > 1.2 && Input.hit('ok')) || race.stateT > 9) this.toResults();
    } else if (Input.hit('pause') && race.state !== 'intro') { this.state = 'pause'; this.pauseSel = 0; Sfx.play('uiBack'); Sfx.updateEngine(false); }
  },

  pause(ctx, dt) {
    HUD.draw(ctx, this.race, this.t, 0);
    this.dim(ctx, 0.6);
    uiPanel(ctx, 220, 110, 200, 130, 'rgba(16,18,34,0.92)', 'rgba(255,255,255,0.5)');
    Font.draw(ctx, 'PAUSED', VIEW_W / 2, 122, { scale: 3, align: 'center', color: '#fee761' });
    const opts = ['RESUME', 'RESTART', 'QUIT'];
    if (Input.hit('up')) { this.pauseSel = mod(this.pauseSel - 1, 3); Sfx.play('uiMove'); }
    if (Input.hit('down')) { this.pauseSel = mod(this.pauseSel + 1, 3); Sfx.play('uiMove'); }
    opts.forEach((o, i) => Font.draw(ctx, (this.pauseSel === i ? '> ' : '  ') + o, VIEW_W / 2, 162 + i * 22, { scale: 2, align: 'center', color: this.pauseSel === i ? '#ffffff' : '#8b9bb4' }));
    if (Input.hit('pause') || Input.hit('back')) { this.state = 'race'; return; }
    if (Input.hit('ok')) {
      Sfx.play('uiSelect');
      if (this.pauseSel === 0) this.state = 'race';
      else if (this.pauseSel === 1) this.startRace(this.lastDef, this.lastGrid);
      else { this.gp = null; this.state = 'setup'; this.later('LOADING', () => this.startDemo(true)); }
    }
  },

  resultsFrame(ctx, dt) {
    this.resT += dt;
    const res = this.results, race = this.race;
    this.dim(ctx, 0.66);
    Font.draw(ctx, race.track.name, VIEW_W / 2, 16, { scale: 3, align: 'center', color: '#fee761', outline: '#181425' });
    Font.draw(ctx, this.gp ? 'GRAND PRIX - RACE ' + (this.gp.i + 1) + ' OF ' + TRACK_DEFS.length : 'RESULTS', VIEW_W / 2, 44, { align: 'center', color: '#c0cbdc' });
    const x0 = 120, w = 400;
    res.forEach((r, i) => {
      const y = 64 + i * 27, show = this.resT > i * 0.09;
      if (!show) return;
      const slide = Math.max(0, 1 - (this.resT - i * 0.09) * 6) * 60;
      uiPanel(ctx, x0 + slide, y, w, 23, r.isPlayer ? 'rgba(254,231,97,0.22)' : 'rgba(16,18,34,0.8)', r.isPlayer ? 'rgba(254,231,97,0.8)' : 'rgba(255,255,255,0.15)');
      Font.draw(ctx, ordinal(r.place), x0 + slide + 10, y + 5, { scale: 2, color: PLACE_COL[i] });
      ctx.fillStyle = r.racer.ui; ctx.fillRect(x0 + slide + 66, y + 6, 11, 11);
      Font.draw(ctx, r.racer.name, x0 + slide + 86, y + 5, { scale: 2, color: '#ffffff' });
      Font.draw(ctx, (r.finished ? '' : '~') + fmtTime(r.time), x0 + slide + (this.gp ? 286 : 390), y + 8, { align: 'right', color: r.finished ? '#ffffff' : '#8b9bb4' });
      if (this.gp) {
        Font.draw(ctx, '+' + r.pts, x0 + slide + 322, y + 8, { align: 'right', color: '#63c74d' });
        Font.draw(ctx, r.total + ' PTS', x0 + slide + 390, y + 8, { align: 'right', color: '#fee761' });
      }
    });
    const p = race.player;
    if (this.newRecord && ((this.t * 3) | 0) % 2) Font.draw(ctx, 'NEW BEST LAP ' + fmtTime(p.bestLap) + '!', VIEW_W / 2, 288, { scale: 2, align: 'center', color: '#63c74d', outline: '#181425' });
    else Font.draw(ctx, 'YOUR BEST LAP ' + fmtTime(p.bestLap) + '   HITS LANDED ' + p.hitsDealt + '   HITS TAKEN ' + p.hits, VIEW_W / 2, 292, { align: 'center', color: '#c0cbdc', outline: '#181425' });
    if (this.resT > 1 && ((this.t * 2) | 0) % 2) Font.draw(ctx, this.gp && this.gp.i < TRACK_DEFS.length - 1 ? 'ENTER: NEXT RACE' : 'ENTER: CONTINUE', VIEW_W / 2, 326, { scale: 2, align: 'center', color: '#fee761', outline: '#181425' });
    if (this.resT > 0.8 && Input.hit('ok')) { Sfx.play('uiSelect'); this.afterResults(); }
    else if (Input.hit('back') && !this.gp) { this.state = 'setup'; this.later('LOADING', () => this.startDemo(true)); }
  },

  podium(ctx, dt) {
    this.resT += dt;
    const t = this.t, f = this.gp.final;
    this.dim(ctx, 0.78);
    Font.draw(ctx, 'GRAND PRIX FINAL STANDINGS', VIEW_W / 2, 14, { scale: 2, align: 'center', color: '#fee761', outline: '#181425' });
    const spots = [[210, 176, 46, 'trophyGold'], [100, 190, 32, 'trophySilver'], [320, 198, 24, 'trophyBronze']];
    for (let i = 2; i >= 0; i--) {
      const [x, y, h, trophy] = spots[i], r = f[i].racer;
      uiPanel(ctx, x - 48, y, 96, h + 40, i === 0 ? '#a37b1f' : i === 1 ? '#5a6988' : '#8a5a3c', 'rgba(255,255,255,0.5)');
      Font.draw(ctx, String(i + 1), x, y + 22, { scale: 3, align: 'center', color: '#ffffff' });
      drawStack(ctx, getModel('kart:' + r.id), x - 8, y - 4, t * 0.8 + i * 2, 3);
      drawStack(ctx, getModel(trophy), x + 34, y - 2, t * 1.5, 1.5);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      Font.draw(ctx, r.name, x, y - 86 + i * 6, { scale: 2, align: 'center', color: r.ui, outline: '#181425' });
    }
    f.forEach((e, i) => {
      const y = 62 + i * 26, me = e.racer.id === RACERS[this.sel.racer].id;
      uiPanel(ctx, 400, y, 216, 22, me ? 'rgba(254,231,97,0.22)' : 'rgba(16,18,34,0.8)', me ? 'rgba(254,231,97,0.8)' : 'rgba(255,255,255,0.15)');
      Font.draw(ctx, ordinal(i + 1), 408, y + 4, { scale: 2, color: PLACE_COL[i] });
      ctx.fillStyle = e.racer.ui; ctx.fillRect(458, y + 6, 10, 10);
      Font.draw(ctx, e.racer.name, 474, y + 4, { scale: 2, color: '#ffffff' });
      Font.draw(ctx, e.pts + ' PTS', 608, y + 8, { align: 'right', color: '#fee761' });
    });
    const mine = f.findIndex(e => e.racer.id === RACERS[this.sel.racer].id);
    Font.draw(ctx, mine === 0 ? 'CHAMPION!' : mine < 3 ? 'ON THE PODIUM!' : 'BETTER LUCK NEXT TIME', 210, 292, { scale: 2, align: 'center', color: mine < 3 ? '#63c74d' : '#c0cbdc', outline: '#181425' });
    if (this.resT > 1 && ((t * 2) | 0) % 2) Font.draw(ctx, 'PRESS ENTER', 210, 326, { scale: 2, align: 'center', color: '#fee761', outline: '#181425' });
    if (this.resT > 1 && Input.hit('ok')) { Sfx.play('uiSelect'); this.gp = null; this.state = 'title'; this.later('LOADING', () => this.startDemo()); }
  },
};
