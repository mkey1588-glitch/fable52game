// Output (the COM key): the mixdown recorder and file export.
//   blue             select the page: MIXDOWN (record the master to side A / B) or EXPORT (save files)
//   T1 / tap blue    play the side              export page: save the side as a WAV file
//   T2 / tap ochre   stop                       export page: 16 bit / 32 bit float (ochre also turns)
//   T3 / tap gray    side A / B
//   T4 / tap orange  record (starts the tape)   export page: backup of sounds and settings
// A recording runs until stop or six minutes, wherever the player goes meanwhile. Each side is kept in
// IndexedDB ('misc' store): 'mixdown.<side>' = Int16Array (interleaved L R), 'mixdown.<side>.meta' = {sr, frames}.
// State: state.output = { side: 'A' | 'B', page: 0 | 1, float: bool }
// API:   app.output = { mode, side, sides, seconds, open(), play(), stop(), record(), setSide(s), saveWav(), ready }
import { clamp } from '../../shared/constants.js';
import { storage } from '../storage.js';
import { encodeWav, wavFromInt16, download, stamp } from './files.js';

const MAX_SEC = 360;
const UNLIT = '#3f3933', GROUND = '#ad8959', PILL_GRAY = '#d0d3d4', RING = '#6d7a85', FAINT = '#23282c';
const PILL_X = [33.5, 118.5, 203, 286.5], PILL_Y = 144, PILL_W = 47, PILL_H = 12.6;
const RX = 107.5, RY = 70.5;                 // record centre
const RINGS = [19, 16.7, 14.4, 12.1, 9.8];
const PX = 132, PY = 57.5, ARM = 29.5;         // tonearm pivot and length
const ARM_REST = 0.03, ARM_IN = 0.4, ARM_SWEEP = 0.32;
const LABEL_Y = 104, EX = 208;

const key = (side) => 'mixdown.' + side;
const clock = (sec) => { const s = Math.max(0, Math.floor(sec || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const toInt16 = (x) => { const v = Math.round(x * 32767); return v > 32767 ? 32767 : v < -32768 ? -32768 : v; };

export function install(app) {
  let mode = 'idle';          // 'idle' | 'rec' | 'play'
  let rec = null;             // {side, sr, chunks, frames, max, stopping}
  let player = null;          // {node, gain, t0, dur}
  let spin = 0, armA = ARM_REST, lastT = 0, savedT = 0, lit = null;
  const sides = { A: { sr: 0, frames: 0, pcm: null }, B: { sr: 0, frames: 0, pcm: null } };

  const ready = Promise.all(['A', 'B'].map((side) => storage.get('misc', key(side) + '.meta').then((m) => {
    if (m && m.frames > 0 && m.sr > 0 && !sides[side].frames) { sides[side].sr = m.sr; sides[side].frames = m.frames; }
  }).catch(() => { /* no storage: sides live in memory only */ })));

  function st() {
    const o = app.state.output || (app.state.output = {});
    if (o.side !== 'A' && o.side !== 'B') o.side = 'A';
    o.page = o.page === 1 ? 1 : 0;
    o.float = !!o.float;
    return o;
  }

  async function audioReady() {
    const a = app.audio;
    if (!a.ready && a.starting) { try { await a.starting; } catch (e) { /* reported by the boot code */ } }
    if (!a.ready) app.flash('NO AUDIO YET', 1.2);
    return !!a.ready;
  }

  async function loadSide(side) {
    const s = sides[side];
    if (!s.pcm && s.frames) {
      const pcm = await storage.get('misc', key(side)).catch(() => null);
      if (pcm && pcm.length >= s.frames * 2) s.pcm = pcm; else { s.frames = 0; s.sr = 0; }
    }
    return s.pcm;
  }

  /** Seconds to show: recording time, play position, or the length of the side. */
  function seconds() {
    const o = st(), s = sides[o.side];
    if (mode === 'rec' && rec) { const md = app.tele && app.tele.mixdown; return Math.min(MAX_SEC, md && md.on ? +md.sec || 0 : rec.frames / rec.sr); }
    if (mode === 'play' && player) return clamp(app.audio.ctx.currentTime - player.t0, 0, player.dur);
    return s.sr ? s.frames / s.sr : 0;
  }

  // ───────────── transport ─────────────
  function stopPlay() {
    const p = player; player = null;
    if (mode === 'play') mode = 'idle';
    if (!p) return;
    p.node.onended = null;
    try { p.node.stop(); } catch (e) { /* not started */ }
    p.node.disconnect(); p.gain.disconnect();
  }

  async function play() {
    if (mode === 'rec') return false;
    stopPlay();
    const o = st(), side = o.side, s = sides[side];
    if (!s.frames) { app.flash(`SIDE ${side} IS EMPTY`, 1); return false; }
    if (!(await audioReady())) return false;
    const pcm = await loadSide(side);
    if (!pcm) { app.flash(`SIDE ${side} IS EMPTY`, 1); return false; }
    if (mode !== 'idle' || st().side !== side) return false;
    const ctx = app.audio.ctx, n = s.frames, buf = ctx.createBuffer(2, n, s.sr);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    for (let i = 0, k = 0; i < n; i++) { L[i] = pcm[k++] / 32767; R[i] = pcm[k++] / 32767; }
    const node = ctx.createBufferSource(), gain = ctx.createGain(), v = app.state.volume === undefined ? 0.8 : app.state.volume;
    node.buffer = buf; gain.gain.value = v * v;
    node.connect(gain); gain.connect(ctx.destination);
    node.onended = () => { if (player && player.node === node) stopPlay(); };
    node.start();
    player = { node, gain, t0: ctx.currentTime, dur: n / s.sr };
    mode = 'play';
    return true;
  }

  async function record() {
    if (mode === 'rec') return false;
    stopPlay();
    if (!(await audioReady()) || mode !== 'idle') return false;
    const sr = app.audio.sampleRate;
    rec = { side: st().side, sr, chunks: [], frames: 0, max: MAX_SEC * sr, stopping: false };
    mode = 'rec';
    app.send({ t: 'mixdown', cmd: 'start' });
    const tp = app.tele && app.tele.tape;
    if (!(tp && tp.playing)) app.send({ t: 'tape', cmd: 'play' });
    return true;
  }

  function finish() {
    const r = rec;
    if (!r) return;
    rec = null; mode = 'idle';
    const pcm = new Int16Array(r.frames * 2);
    let o = 0;
    for (const c of r.chunks) { pcm.set(c, o); o += c.length; }
    const s = sides[r.side];
    s.sr = r.sr; s.frames = r.frames; s.pcm = pcm;
    storage.putMany('misc', [[key(r.side), pcm], [key(r.side) + '.meta', { sr: r.sr, frames: r.frames }]])
      .catch((e) => { console.warn('mixdown not stored', e); app.flash('NOT STORED', 1.6); });
    app.flash(`SIDE ${r.side}  ${clock(r.frames / r.sr)}`, 1.2);
  }

  function stopRec() {
    const r = rec;
    if (!r || r.stopping) return;
    r.stopping = true;
    app.send({ t: 'mixdown', cmd: 'stop' });
    app.send({ t: 'tape', cmd: 'stop' });
    setTimeout(() => { if (rec === r) finish(); }, 1500);   // the last block normally arrives at once
  }

  function stop() { if (mode === 'rec') stopRec(); else stopPlay(); }

  function setSide(side) {
    if (mode === 'rec') { app.flash('RECORDING', 0.8); return; }
    const o = st();
    stopPlay();
    o.side = side === 'A' || side === 'B' ? side : o.side === 'A' ? 'B' : 'A';
    app.store.touch();
  }

  app.eventHooks.push((m) => {
    if (m.name !== 'mixdown' || !rec) return;
    const r = rec, n = m.L ? Math.min(m.L.length, r.max - r.frames) : 0;
    if (n > 0) {
      const d = new Int16Array(n * 2), L = m.L, R = m.R || m.L;
      for (let i = 0, o = 0; i < n; i++) { d[o++] = toInt16(L[i]); d[o++] = toInt16(R[i]); }
      r.chunks.push(d); r.frames += n;
    }
    if (m.last) finish();
    else if (r.frames >= r.max) stopRec();
  });

  // ───────────── export ─────────────
  async function saveWav() {
    const o = st(), side = o.side, s = sides[side];
    if (mode === 'rec') { app.flash('RECORDING', 0.8); return null; }
    const pcm = s.frames ? await loadSide(side) : null;
    if (!pcm) { app.flash(`SIDE ${side} IS EMPTY`, 1); return null; }
    const name = `mixdown-${side.toLowerCase()}-${stamp()}.wav`;
    let bytes;
    if (o.float) {
      const n = s.frames, L = new Float32Array(n), R = new Float32Array(n);
      for (let i = 0, k = 0; i < n; i++) { L[i] = pcm[k++] / 32767; R[i] = pcm[k++] / 32767; }
      bytes = encodeWav(L, R, s.sr, { float: true });
    } else bytes = wavFromInt16(pcm.subarray(0, s.frames * 2), s.sr);
    download(bytes, name, 'audio/wav');
    savedT = performance.now() / 1000 + 1.2;
    app.flash('WAV SAVED', 1);
    return name;
  }

  function setFloat(on) { const o = st(); if (o.float !== !!on) { o.float = !!on; app.store.touch(); } }
  function setPage(p) { const o = st(); if (o.page !== p) { o.page = p; app.store.touch(); } }

  function action(i) {
    if (st().page === 0) { if (i === 0) play(); else if (i === 1) stop(); else if (i === 2) setSide(); else record(); }
    else if (i === 0) saveWav();
    else if (i === 1) setFloat(!st().float);
    else if (i === 2) setSide();
    else if (app.files && app.files.exportState) app.files.exportState().catch((e) => { console.warn('backup failed', e); app.flash('BACKUP FAILED', 1.6); });
  }

  // ───────────── drawing ─────────────
  function turntable(g, t, cur, sec, dt) {
    const P = g.pal, o = st(), s = sides[o.side];
    const line = cur ? P.light : P.slate, part = cur ? P.slate : P.dark;
    const busy = mode !== 'idle', blink = Math.floor(t * 2) % 2 === 0;
    const total = mode === 'rec' ? sec : s.sr ? s.frames / s.sr : 0, used = total / MAX_SEC;

    // time, joined to the record
    const tc = mode === 'rec' ? P.red : mode === 'play' ? P.white : cur && s.frames ? P.slate : P.dark;
    g.rect(58, 64.5, 25, 12, tc);
    g.text(clock(sec), 70.5, 70.5, { size: 6, color: tc, align: 'center' });
    g.line(83, 70.5, RX - RINGS[0], 70.5, tc);

    g.rect(86, 48, 55, 45, line, { w: 1.2 });
    // grooves: lit from the rim inwards as the side fills up
    for (let k = 0; k < RINGS.length; k++) {
      const got = total > 0 && used > k / RINGS.length - 1e-9;
      g.circle(RX, RY, RINGS[k], got ? (cur ? RING : P.dark) : cur ? P.dark : FAINT, { w: 1.1 });
    }
    g.circle(RX, RY, 6.8, part);
    if (busy) spin = (spin + dt * 3.49) % (Math.PI * 2);   // 33 1/3 rpm
    if (total > 0) {
      g.arc(RX, RY, 17.85, spin, spin + 0.55, line, 1);
      g.arc(RX, RY, 13.25, spin + Math.PI, spin + Math.PI + 0.7, line, 1);
    }
    g.circle(RX + Math.cos(spin) * 4.9, RY + Math.sin(spin) * 4.9, 0.8, part, { fill: true });
    g.text(o.side, RX, RY, { size: 6.5, color: line, align: 'center' });

    // tonearm: on the groove that matches the time while the record turns
    const want = busy ? ARM_IN + ARM_SWEEP * clamp(sec / MAX_SEC, 0, 1) : ARM_REST;
    armA += (want - armA) * Math.min(1, dt * 7);
    const dx = -Math.sin(armA), dy = Math.cos(armA), tx = PX + dx * ARM, ty = PY + dy * ARM;
    g.line(PX - dx * 3.4, PY - dy * 3.4, PX - dx * 7, PY - dy * 7, line, 3.2);
    g.line(PX, PY, tx, ty, line, 1.3);
    g.line(tx - dx * 5.5, ty - dy * 5.5, tx, ty, line, 2.8);
    g.circle(PX, PY, 3.2, P.bg, { fill: true }); g.circle(PX, PY, 3.2, line, { w: 1.1 });
    g.circle(PX, PY, 1, line, { fill: true });

    // plinth details
    g.circle(91.5, 53.5, 2.4, part); g.circle(91.5, 53.5, 0.8, part, { fill: true });
    g.circle(90.6, 82.4, 1.7, part); g.rect(88.6, 86, 4, 3.4, part);
    g.rect(110.5, 88.4, 7, 2.4, part);
    g.rect(mode === 'rec' ? 114.9 : 110.9, 88.8, 2.2, 1.6, line, { fill: true });
    g.circle(129, 89.6, 0.9, mode === 'rec' && blink ? P.red : part, { fill: true });
    g.circle(132.6, 89.6, 0.9, mode === 'play' ? P.white : part, { fill: true });
    g.line(137.4, 66, 137.4, 85, part);
    g.rect(135.9, 73.6, 3, 3.4, P.enc[1]);

    const lw = g.textWidth('MIXDOWN', 6.5), x0 = 113.5 - (lw + 15) / 2;
    g.circle(x0 + 3, LABEL_Y, 3, line); g.circle(x0 + 7.2, LABEL_Y, 3, line);
    g.text('MIXDOWN', x0 + 15, LABEL_Y, { size: 6.5, color: line });
  }

  const wave = (u) => Math.sin(u * Math.PI * 6) * Math.sin(u * Math.PI) * 0.95;

  function exportIcon(g, t, cur) {
    const P = g.pal, line = cur ? P.light : P.slate, x = EX;
    const saved = performance.now() / 1000 < savedT;
    // a sheet with a folded corner, a wave on it, and an arrow down into the tray
    g.poly([x - 11, 46, x + 5, 46, x + 11, 52, x + 11, 76, x - 11, 76], line, { closed: true, w: 1.2 });
    g.poly([x + 5, 46, x + 5, 52, x + 11, 52], line, { w: 1 });
    g.plot(wave, x - 8, 54, 16, 9, cur ? P.encBright[1] : P.slate, 1, 36);
    g.text('WAV', x, 70, { size: 4.4, color: line, align: 'center' });
    const a = saved ? P.red : line, d = saved ? ((t * 3) % 1) * 2 : 0;
    g.line(x, 79 + d, x, 87 + d * 0.4, a, 1.5);
    g.poly([x - 3, 84.4 + d * 0.4, x, 88 + d * 0.4, x + 3, 84.4 + d * 0.4], a, { w: 1.5 });
    g.line(x - 19, 92, x + 19, 92, cur ? GROUND : UNLIT, 1.3);
    g.text('EXPORT', x, LABEL_Y, { size: 6.5, color: line, align: 'center' });
  }

  function pill(g, i, color) {
    g.rect(PILL_X[i] - PILL_W / 2, PILL_Y - PILL_H / 2, PILL_W, PILL_H, color, { fill: true, r: PILL_H / 2 });
    return PILL_X[i];
  }
  const word = (g, str, x, color) => g.text(str, x, PILL_Y, { size: 5.6, color, align: 'center', w: 1.1 });

  function draw(g, t) {
    const P = g.pal, o = st(), cur = o.page, y = PILL_Y;
    const dt = lastT ? clamp(t - lastT, 0, 0.1) : 0;
    lastT = t;
    const sec = seconds(), blink = Math.floor(t * 2) % 2 === 0;

    g.rect(122, 11, 73, 16, P.white, { fill: true, r: 3.5 });
    g.text('OUTPUT', 158.5, 19, { size: 9, color: P.bg, align: 'center', w: 1.2 });

    turntable(g, t, cur === 0, sec, dt);
    exportIcon(g, t, cur === 1);
    const sx = cur === 0 ? 113.5 : EX;
    g.line(sx - 9, LABEL_Y + 10.5, sx + 9, LABEL_Y + 10.5, P.encBright[0], 2);

    let x = pill(g, 0, cur === 0 && mode === 'play' ? P.enc[0] : P.encDim[0]);
    if (cur === 0) g.poly([x - 2.8, y - 3.5, x + 3.6, y, x - 2.8, y + 3.5], P.white, { fill: true }); else word(g, 'SAVE', x, P.white);
    x = pill(g, 1, P.enc[1]);
    if (cur === 0) g.rect(x - 2.7, y - 2.7, 5.4, 5.4, P.white, { fill: true }); else word(g, o.float ? 'FLOAT' : '16 BIT', x, P.white);
    x = pill(g, 2, PILL_GRAY);
    g.text(o.side, x, y, { size: 7, color: P.bg, align: 'center', w: 1.2 });
    if (cur === 0) { x = pill(g, 3, P.red); g.circle(x, y, 2.9, mode === 'rec' && !blink ? P.deepRed : P.white, { fill: true }); }
    else { x = pill(g, 3, P.deepPurple); word(g, 'BACKUP', x, P.light); }
  }

  const view = {
    output: true,
    draw,
    enc(i, ticks) {
      if (i === 0) setPage(ticks > 0 ? 1 : 0);
      else if (i === 1 && st().page === 1) setFloat(ticks > 0);
    },
    encTap(i) { action(i); },
    key(id, down) {
      if (id === 'com') { if (app.shift) return false; if (down) app.closeOverlay(); return true; }
      const m = /^t([1-4])$/.exec(id);
      if (m) { if (down) action(+m[1] - 1); return true; }
      return false;
    },
  };

  const open = () => { lastT = 0; app.openOverlay(view); };

  app.keyHooks.push((id, down) => {
    if (id !== 'com' || app.shift) return false;
    if (down) open();
    return true;
  });

  app.drawHooks.push((g, t) => {
    const on = app.overlay === view || (mode === 'rec' && Math.floor(t * 2) % 2 === 0);
    if (on !== lit) { lit = on; app.lights.setLit('com', 'lit', on); }
    if (player) { const v = app.state.volume === undefined ? 0.8 : app.state.volume; player.gain.gain.value = v * v; }
  });

  app.output = {
    get mode() { return mode; },
    get side() { return st().side; },
    get seconds() { return seconds(); },
    sides, ready,
    open, play, stop, record, setSide, saveWav, setPage, setFloat,
  };
}
