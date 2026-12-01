const AC = window.AudioContext || window.webkitAudioContext;
const MUSIC = 0.24, SFX = 0.5;
const K_MUSIC = 'sugarants.v2.music';
const K_SFX = 'sugarants.v2.sfx';
const K_MUTED = 'sugarants.v2.muted';
const S = { ctx: null, g: null, buf: {}, inst: {}, ready: false, musicOn: true, sfxOn: true, muted: false, unlocked: false, wasRunning: false, scene: 'none', intensity: 0, step: 0, nextT: 0, timer: null, last: {}, combo: 0, comboT: 0,
  rec: null, vt: 0, clock: () => (S.ctx ? S.ctx.currentTime : 0) };

function desk(c, musicGain, sfxGain, seed = 7) {
  const master = c.createGain(); master.gain.value = 0.9;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  master.connect(comp); comp.connect(c.destination);
  const m = c.createGain(); m.gain.value = musicGain; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.4; m.connect(lp); lp.connect(master);
  const s = c.createGain(); s.gain.value = sfxGain; s.connect(master);
  let a = seed; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  const len = Math.floor(c.sampleRate * 1.3), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const conv = c.createConvolver(); conv.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.22; wet.connect(conv); conv.connect(master);
  return { m, s, wet };
}
function play(c, g, e) {
  const b = S.buf[e.name]; if (!b) return;
  const src = c.createBufferSource(), gn = c.createGain(), bus = e.bus === 'm' ? g.m : g.s, when = Math.max(0, e.when);
  src.buffer = b; src.playbackRate.value = e.rate; gn.gain.value = e.vel;
  if (e.dur > 0) { gn.gain.setValueAtTime(e.vel, when + e.dur); gn.gain.exponentialRampToValueAtTime(0.001, when + e.dur + 0.12); }
  src.connect(gn);
  if (e.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, e.pan)); gn.connect(p); p.connect(bus); } else gn.connect(bus);
  if (e.wet > 0) { const w = c.createGain(); w.gain.value = e.wet; gn.connect(w); w.connect(g.wet); }
  src.start(when); if (e.dur > 0) src.stop(when + e.dur + 0.15);
}

export const audio = {
  get musicOn() { return S.musicOn && !S.muted; }, get sfxOn() { return S.sfxOn && !S.muted; }, get muted() { return S.muted || (!S.musicOn && !S.sfxOn); },
  async load(onProgress) {
    if (!AC) return;
    try {
      const mVal = localStorage.getItem(K_MUSIC) ?? localStorage.getItem('sva.music');
      const sVal = localStorage.getItem(K_SFX) ?? localStorage.getItem('sva.sfx');
      const muteVal = localStorage.getItem(K_MUTED);
      S.musicOn = mVal !== '0';
      S.sfxOn = sVal !== '0';
      S.muted = muteVal === '1';
    } catch (e) {  }
    S.ctx = new AC();
    S.g = desk(S.ctx, S.musicOn && !S.muted ? MUSIC : 0, S.sfxOn && !S.muted ? SFX : 0);
    const man = await (await fetch('audio/samples.json')).json();
    const names = [...man.perc]; for (const [inst, notes] of Object.entries(man.inst)) { S.inst[inst] = notes; for (const n of notes) names.push(`${inst}_${n}`); }
    let done = 0;
    await Promise.all(names.map(async (n) => {
      try { const ab = await (await fetch(`audio/${n}.m4a`)).arrayBuffer(); S.buf[n] = await new Promise((res, rej) => S.ctx.decodeAudioData(ab, res, rej)); } catch (e) {  }
      onProgress && onProgress(++done / names.length);
    }));
    S.ready = true;
  },
  unlock() {
    if (S.rec) return;
    S.unlocked = true;
    if (S.ctx && S.ctx.state !== 'running') S.ctx.resume().catch(() => {});
    if (S.ready && !S.timer && S.ctx) { S.nextT = S.ctx.currentTime + 0.1; S.timer = setInterval(tick, 40); }
  },
  suspend() {
    if (S.timer) { clearInterval(S.timer); S.timer = null; }
    if (S.ctx && S.ctx.state === 'running') { S.wasRunning = true; S.ctx.suspend().catch(() => {}); }
  },
  resume() {
    if (S.rec || !S.ctx) return;
    if (S.wasRunning || S.unlocked) {
      S.wasRunning = false;
      if (S.ctx.state === 'suspended') S.ctx.resume().catch(() => {});
      if (S.ready && !S.timer) { S.nextT = S.ctx.currentTime + 0.1; S.timer = setInterval(tick, 40); }
    }
  },
  toggleMusic() {
    S.musicOn = !S.musicOn;
    if (S.musicOn && S.muted) S.muted = false;
    if (S.g && S.ctx) S.g.m.gain.setTargetAtTime(S.musicOn && !S.muted ? MUSIC : 0, S.ctx.currentTime, 0.05);
    try { localStorage.setItem(K_MUSIC, S.musicOn ? '1' : '0'); localStorage.setItem(K_MUTED, S.muted ? '1' : '0'); } catch (e) {  }
  },
  toggleSfx() {
    S.sfxOn = !S.sfxOn;
    if (S.sfxOn && S.muted) S.muted = false;
    if (S.g && S.ctx) S.g.s.gain.setTargetAtTime(S.sfxOn && !S.muted ? SFX : 0, S.ctx.currentTime, 0.05);
    try { localStorage.setItem(K_SFX, S.sfxOn ? '1' : '0'); localStorage.setItem(K_MUTED, S.muted ? '1' : '0'); } catch (e) {  }
  },
  toggleMute() {
    if (this.muted) {
      S.muted = false;
      if (!S.musicOn && !S.sfxOn) { S.musicOn = true; S.sfxOn = true; }
    } else {
      S.muted = true;
    }
    if (S.g && S.ctx) {
      S.g.m.gain.setTargetAtTime(S.musicOn && !S.muted ? MUSIC : 0, S.ctx.currentTime, 0.05);
      S.g.s.gain.setTargetAtTime(S.sfxOn && !S.muted ? SFX : 0, S.ctx.currentTime, 0.05);
    }
    try {
      localStorage.setItem(K_MUTED, S.muted ? '1' : '0');
      localStorage.setItem(K_MUSIC, S.musicOn ? '1' : '0');
      localStorage.setItem(K_SFX, S.sfxOn ? '1' : '0');
    } catch (e) {  }
    return this.muted;
  },
  scene(name) { if (S.lock) return; if (S.scene !== name) { S.scene = name; S.step = 0; S.nextT = Math.max(S.nextT, S.clock() + 0.15); } },
  intensity(i) { if (!S.lock) S.intensity = i; },
  sfx,
  debug() { return { state: S.ctx && S.ctx.state, buffers: Object.keys(S.buf).length, ready: S.ready, scene: S.scene, step: S.step, rec: S.rec ? S.rec.length : null }; },
  recStart() { if (S.timer) { clearInterval(S.timer); S.timer = null; } S.rec = []; S.vt = 0; S.clock = () => S.vt; S.nextT = 0; S.step = 0; S.last = {}; S.scene = 'none'; S.lock = false; },
  recStep(t) { S.vt = t; tick(); },
  recMute(on) { S.mute = on; },
  recQuiet(on) { S.quiet = on; },
  recScene(name) { S.scene = name; S.step = 0; S.nextT = 0; S.intensity = 2; S.lock = true; },
  async recRender(seconds, rate = 48000, music = MUSIC, effects = SFX) {
    const c = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate), g = desk(c, music, effects);
    for (const e of S.rec) if (e.when < seconds) play(c, g, e);
    const buf = await c.startRendering(), n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1), out = new DataView(new ArrayBuffer(44 + n * 4));
    const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); str(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, rate, true); out.setUint32(28, rate * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, n * 4, true);
    let peak = 0; for (let i = 0; i < n; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    return { wav: out.buffer, peak, events: S.rec.length };
  },
};

function hit(name, when, vel = 1, rate = 1, bus = 's', pan = 0, wet = 0.25, dur = 0) {
  const e = { name, when, vel, rate, bus, pan, wet, dur };
  if (S.rec) { if (!S.mute && !(S.quiet && bus === 's')) S.rec.push(e); return; }
  if (S.ctx) play(S.ctx, S.g, e);
}
function note(inst, midi, when, vel = 1, bus = 'm', pan = 0, wet = 0.3, dur = 0) {
  const roots = S.inst[inst]; if (!roots) return;
  let best = roots[0]; for (const r of roots) if (Math.abs(r - midi) < Math.abs(best - midi)) best = r;
  hit(`${inst}_${best}`, when, vel, Math.pow(2, (midi - best) / 12), bus, pan, wet, dur);
}
const rnd = (a, b) => a + Math.random() * (b - a);
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];

function sfx(name, o = {}) {
  if (!S.ready || (!S.rec && (!S.ctx || S.ctx.state !== 'running'))) return;
  const now = S.clock(), gap = { shoot: 0.11, hit: 0.09, tink: 0.1, munch: 0.32, die: 0.08, impact: 0.05, zap: 0.03, sugar: 0.05 }[name] || 0;
  if (gap && now - (S.last[name] || 0) < gap) return; S.last[name] = now;
  const pan = o.pan ?? 0, t = now + 0.005, s = 's';
  switch (name) {
    case 'click': hit('wood', t, 0.35, 1.25, s, 0, 0.1); break;
    case 'pick': hit('wood2', t, 0.4, 1.1, s, 0, 0.1); note('marimba', 72, t, 0.25, s, 0, 0.2); break;
    case 'place': hit('drumMute', t, 0.5, 1.5, s, pan, 0.15); note('marimba', [57, 60, 64, 69][(Math.random() * 4) | 0], t + 0.02, 0.5, s, pan); break;
    case 'no': note('bass', 40, t, 0.6, s, 0, 0.1, 0.12); hit('clave', t, 0.18, 0.6, s, 0, 0.1); break;
    case 'shoot': note('pizz', 69 + [0, 3, 7][(Math.random() * 3) | 0], t, 0.09, s, pan, 0.15, 0.07); break;
    case 'mintshot': note('glock', 84, t, 0.05, s, pan, 0.3, 0.15); break;
    case 'hit': hit('wood', t, rnd(0.08, 0.12), rnd(0.56, 0.66), s, pan, 0.1); break;
    case 'tink': hit('clave', t, rnd(0.06, 0.09), rnd(1.0, 1.2), s, pan, 0.2); break;
    case 'munch': hit('shakerA', t, 0.2, rnd(0.5, 0.58), s, pan, 0.05); hit('wood2', t, 0.1, rnd(0.5, 0.56), s, pan, 0.05); break;
    case 'die': note('pizz', 45 + [0, 3, 5][(Math.random() * 3) | 0], t, 0.24, s, pan, 0.2); hit('drumS', t, 0.12, 1.4, s, pan, 0.1); break;
    case 'sugar': { if (now - S.comboT > 1.6) S.combo = 0; S.comboT = now; const n = PENTA[Math.min(PENTA.length - 1, S.combo++)]; note('glock', n - 12, t, 0.2, s, pan, 0.4); note('kalimba', n - 12, t, 0.26, s, pan, 0.3); break; }
    case 'crumb': note('kalimba', 76 + ((Math.random() * 3) | 0) * 2, t, 0.45, s, pan, 0.3); break;
    case 'grow': note('glock', 76, t, 0.12, s, pan, 0.4); break;
    case 'yoink': note('flute', 84, t, 0.3, s, pan, 0.3); note('flute', 79, t + 0.09, 0.3, s, pan, 0.3); break;
    case 'punch': hit('drum', t, 0.4, 1.3, s, pan, 0.15); hit('wood2', t, 0.26, 0.7, s, pan, 0.1); break;
    case 'spray': for (let i = 0; i < 4; i++) hit(i % 2 ? 'shakerA' : 'shakerB', t + i * 0.04, 0.16, rnd(1.2, 1.5), s, pan, 0.1); break;
    case 'fuse': for (let i = 0; i < 9; i++) hit('shakerB', t + i * 0.11, 0.12 + i * 0.03, 1.6 + i * 0.12, s, pan, 0.1); break;
    case 'boom': hit('boom', t, 1, 1, s, pan, 0.4); hit('cymb', t, 0.3, 0.8, s, pan, 0.4); for (let i = 0; i < 10; i++) hit('clave', t + 0.05 + i * 0.045 * rnd(0.7, 1.3), rnd(0.1, 0.25), rnd(1.5, 2.6), s, rnd(-0.5, 0.5), 0.2); break;
    case 'pin': for (let i = 0; i < 20; i++) hit(i % 2 ? 'shakerA' : 'shakerB', t + i * 0.04, 0.34 - i * 0.012, 1.9 - i * 0.02, s, -0.6 + i * 0.06, 0.2); hit('cymb', t, 0.22, 1.5, s, 0, 0.4); hit('drumMute', t, 0.5, 1.2, s, -0.5, 0.2); break;
    case 'stick': note('bass', 45, t, 0.3, s, pan, 0.1, 0.1); break;
    case 'armor': hit('clave', t, 0.4, 0.8, s, pan, 0.2); hit('tamb', t, 0.2, 1.4, s, pan, 0.2); break;
    case 'wave': hit('tamb', t, 0.5, 1, s, 0, 0.4); for (let i = 0; i < 6; i++) hit('drum', t + i * 0.09, 0.3 + i * 0.08, 1 + i * 0.02, s, 0, 0.3); hit('boom', t + 0.56, 0.7, 1, s, 0, 0.4); break;
    case 'win': [69, 72, 76, 81, 85, 88].forEach((n, i) => { note('glock', n, t + i * 0.11, 0.5, s, 0, 0.5); note('harp', n - 12, t + i * 0.11, 0.6, s, 0, 0.5); }); hit('chimes', t + 0.5, 0.3, 1, s, 0, 0.5); hit('triangle', t + 0.66, 0.3, 1, s, 0, 0.5); note('bass', 33, t + 0.66, 0.9, s, 0, 0.3); break;
    case 'lose': [57, 53, 50, 45].forEach((n, i) => { note('cello', n, t + i * 0.26, 0.7, s, 0, 0.5); note('bass', n - 12, t + i * 0.26, 0.6, s, 0, 0.4); }); hit('boom', t + 1.04, 0.6, 0.8, s, 0, 0.5); break;
    case 'star': note('glock', 84 + (o.n || 0) * 4, t, 0.5, s, 0, 0.5); hit('triangle', t, 0.2, 1.3, s, 0, 0.5); break;
    case 'unlock': [76, 81, 84].forEach((n, i) => note('kalimba', n, t + i * 0.08, 0.6, s, 0, 0.5)); hit('chimes', t, 0.25, 1.2, s, 0, 0.5); break;
    case 'hex': note('glock', 80, t, 0.16, s, pan, 0.6); note('glock', 75, t + 0.09, 0.14, s, pan, 0.6); note('vibes', 56, t, 0.3, s, pan, 0.6); break;
    case 'zap': hit('clave', t, o.n ? 0.2 : 0.5, o.n ? 2.2 + o.n * 0.12 : 1.9, s, pan, 0.4); if (!o.n) { hit('cymb', t, 0.34, 1.5, s, 0, 0.5); hit('boom', t + 0.02, 0.5, 1.5, s, 0, 0.4); } break;
    case 'geyser': hit('boom', t, 0.9, 0.9, s, pan, 0.4); for (let i = 0; i < 26; i++) hit(i % 2 ? 'shakerA' : 'shakerB', t + i * 0.042, 0.3 - i * 0.008, 1.7 - i * 0.02, s, pan + rnd(-0.2, 0.2), 0.2); hit('cymb', t + 0.03, 0.26, 1.1, s, pan, 0.5); break;
    case 'rain': hit('chimes', t, 0.22, 0.7, s, 0, 0.6); note('cello', 45, t, 0.5, s, 0, 0.5); break;
    case 'impact': hit('boom', t, rnd(0.5, 0.7), rnd(1.05, 1.3), s, pan, 0.4); hit('drum', t, 0.4, rnd(0.7, 0.9), s, pan, 0.3); hit('clave', t + 0.03, 0.12, rnd(1.6, 2.2), s, pan, 0.3); break;
    default: break;
  }
}

const CH = {
  C: [36, [60, 64, 67]], Am: [33, [57, 60, 64]], F: [29, [57, 60, 65]], G: [31, [59, 62, 67]], Em: [28, [59, 64, 67]], Dm: [38, [57, 62, 65]], E: [28, [56, 59, 64]],
};
const SCORES = {
  play: {
    bpm: 88, prog: ['Am', 'Am', 'Dm', 'E', 'Am', 'F', 'Dm', 'E'],
    tune: [
      [[0, 76], [6, 69], [8, 72]], [[0, 77], [8, 72]],
      [[0, 74], [6, 81], [8, 77]], [[0, 76], [8, 83], [12, 80]],
      [[0, 81], [4, 81], [8, 76]], [[0, 77], [8, 72], [12, 77]],
      [[0, 74], [8, 69]], [[0, 71], [8, 80], [12, 76]],
    ],
  },
  boss: {
    bpm: 104, prog: ['Am', 'F', 'Dm', 'E', 'Am', 'F', 'G', 'E'],
    tune: [
      [[0, 81], [6, 72], [8, 76], [12, 81]], [[0, 77], [8, 84], [12, 81]],
      [[0, 74], [6, 81], [8, 77], [12, 74]], [[0, 76], [4, 80], [8, 83], [12, 80]],
      [[0, 84], [4, 76], [8, 81], [12, 84]], [[0, 81], [6, 72], [8, 77], [12, 81]],
      [[0, 79], [8, 86], [12, 83]], [[0, 80], [6, 88], [8, 83], [12, 76]],
    ],
  },
  trailer: { bpm: 112, prog: ['Am'] },
  title: {
    bpm: 66, prog: ['Am', 'F', 'Dm', 'E'],
    tune: [[[0, 76], [8, 81]], [[0, 81], [12, 72]], [[0, 77], [8, 86]], [[0, 80], [12, 71]]],
  },
};

function tick() {
  const c = S.ctx; if (!S.rec && (!c || c.state !== 'running')) return;
  const nowT = S.clock(), sc = SCORES[S.scene]; if (!sc) { S.nextT = nowT + 0.1; return; }
  const sl = 60 / sc.bpm / 4;
  if (S.nextT < nowT - 0.3) S.nextT = nowT + 0.05;
  while (S.nextT < nowT + 0.18) { playStep(sc, S.step, S.nextT + (S.step % 2 ? sl * 0.14 : 0)); S.step++; S.nextT += sl; }
}

const TR_CHORDS = ['Am', 'Am', 'Am', 'Am', 'Dm', 'E', 'Am', 'F', 'Dm', 'E', 'Am', 'F', 'Dm', 'E', 'Am', 'E', 'Am', 'Am'];
const TR_TUNE = { 2: [[0, 76], [6, 69], [8, 72], [12, 76]], 3: [[0, 77], [4, 76], [8, 72], [12, 69]], 4: [[0, 74], [3, 77], [6, 81], [8, 77], [12, 74]], 5: [[0, 76], [4, 80], [8, 83], [12, 80]],
  6: [[0, 81], [2, 84], [4, 81], [8, 76], [12, 72]], 7: [[0, 77], [4, 81], [6, 77], [8, 72], [12, 77]], 8: [[0, 74], [2, 77], [4, 74], [8, 69], [12, 74]], 9: [[0, 71], [4, 76], [8, 80], [12, 83]],
  10: [[0, 81], [3, 76], [6, 72], [8, 76], [12, 81]], 11: [[0, 77], [4, 81], [8, 84], [12, 81]], 12: [[0, 74], [3, 77], [6, 81], [8, 77], [12, 74]], 13: [[0, 76], [4, 80], [8, 83], [12, 80], [14, 76]],
  15: [[0, 76], [2, 80], [4, 83], [6, 80], [8, 83], [10, 86], [12, 88], [14, 92]] };
function trailerStep(step, t) {
  const bar = Math.floor(step / 16), s = step % 16, M = 'm'; if (bar > 17) return;
  const [root, tones] = CH[TR_CHORDS[bar]], h = () => rnd(-0.004, 0.004);
  const bigHit = () => { hit('boom', t, 1, 0.8, M, 0, 0.5); hit('drum', t, 0.8, 0.8, M, 0, 0.4); hit('cymb', t, 0.5, 0.7, M, 0, 0.6); note('bass', 33, t, 1, M, 0, 0.3); [45, 52, 57].forEach((n) => note('cello', n, t, 0.7, M, 0, 0.5)); [57, 60, 64].forEach((n, i) => note('vibes', n, t + i * 0.012, 0.42, M, 0, 0.7)); note('glock', 93, t, 0.2, M, 0.2, 0.7); };
  const roll = (from) => { if (s >= from) hit('drumMute', t, 0.16 + (s - from) * 0.07, 1 + (s - from) * 0.03, M, 0, 0.2); };
  if (bar === 0) { if (s === 0) { note('cello', 45, t, 0.5, M, 0, 0.5); note('bass', 33, t, 0.7, M, 0, 0.3); } if (s % 4 === 0) hit('wood', t, 0.14, 0.84, M, 0.3, 0.3); roll(8); return; }
  if (bar === 1) { if (s === 0) bigHit(); if (s === 12) note('kalimba', 64, t, 0.36, M, 0.2, 0.5); if (s === 14) note('kalimba', 69, t, 0.4, M, 0.2, 0.5); return; }
  if (bar === 16) { if (s === 0) bigHit(); if (s === 8) { note('kalimba', 64, t, 0.4, M, 0.2, 0.6); note('glock', 76, t, 0.12, M, 0.2, 0.6); } if (s === 12) { note('kalimba', 60, t, 0.36, M, 0.2, 0.6); note('glock', 72, t, 0.1, M, 0.2, 0.6); } return; }
  if (bar === 17) { if (s === 0) { note('kalimba', 57, t, 0.4, M, 0.2, 0.7); note('glock', 69, t, 0.12, M, 0.2, 0.7); note('bass', 33, t, 0.5, M, 0, 0.3); } return; }
  if (bar === 14) {
    if (s === 0 || s === 8) hit('boom', t, 0.5, 0.7, M, 0, 0.4); if (s === 3 || s === 11) hit('boom', t, 0.3, 0.8, M, 0, 0.4);
    if (s === 0) note('cello', 45, t, 0.5, M, 0, 0.6); if (s % 4 === 2) hit('wood', t, 0.1, 0.84, M, 0.3, 0.3); return;
  }
  const level = bar < 6 ? 0 : bar < 10 ? 1 : 2;
  if (s === 0) note('bass', root, t, 0.85, M, 0, 0.15); if (s === 8) note('bass', root + 7, t + h(), 0.6, M, 0, 0.15); if (s === 14 && level > 0) note('bass', root + 5, t + h(), 0.5, M, 0, 0.15);
  if (s === 4 || s === 12) tones.forEach((n, i) => note('cello', n - 12, t + h() + i * 0.008, level ? 0.26 : 0.2, M, -0.35, 0.3));
  for (const [st, n] of TR_TUNE[bar] || []) if (st === s) { note('kalimba', n - 12, t + h(), 0.46, M, 0.25, 0.4); note('glock', n, t + h(), 0.14, M, 0.3, 0.5); if (level === 2) note('flute', n, t + h(), 0.24, M, 0.35, 0.45); }
  if (s === 0 || s === 8) hit('wood', t + h(), 0.14, 0.84, M, 0.3, 0.25); if (s === 4 || s === 12) hit('wood2', t + h(), 0.1, 1.1, M, 0.3, 0.25);
  if (level > 0) {
    const arp = [tones[0], tones[1], tones[2], tones[1], tones[0] + 12, tones[2], tones[1], tones[2]]; if (s % 2 === 0) note('marimba', arp[s / 2] - 12, t + h(), s % 4 === 0 ? 0.36 : 0.24, M, -0.3, 0.3);
    if (s === 0 || s === 10) hit('drumMute', t, 0.36, 0.9, M, 0, 0.2); if (s === 8) hit('drum', t, 0.28, 0.9, M, 0, 0.25);
  }
  if (level === 2) { if (s === 0) hit('boom', t, 0.42, 1, M, 0, 0.4); if (s === 4 || s === 12) hit('tamb', t + h(), 0.14, 1, M, 0.5, 0.3); if (s % 2 === 0) hit(s % 4 === 0 ? 'shakerA' : 'shakerB', t + h(), 0.1, 1, M, -0.4, 0.1); if ((s === 2 || s === 10)) tones.forEach((n) => note('pizz', n + 12, t + h(), 0.16, M, 0.4, 0.3)); }
  if (bar === 9 || bar === 13 || bar === 15) roll(bar === 15 ? 8 : 12);
}

function playStep(sc, step, t) {
  if (S.scene === 'trailer') return trailerStep(step, t);
  const bars = sc.prog.length, bar = Math.floor(step / 16) % bars, s = step % 16, pass = Math.floor(step / (16 * bars)) % 2;
  const [root, tones] = CH[sc.prog[bar]], I = S.intensity, h = () => rnd(-0.006, 0.006), M = 'm';
  if (S.scene === 'title') {
    const arp = [root + 24, tones[0] + 12, tones[1] + 12, tones[2] + 12];
    if (s % 4 === 0) note('harp', arp[s / 4] - 12, t + h(), 0.3, M, -0.2, 0.5);
    if (s === 0) { tones.forEach((n, i) => note('vibes', n - 12, t + i * 0.03, 0.2, M, 0.2, 0.6)); note('bass', root, t, 0.5, M, 0, 0.3); }
    for (const [st, n] of sc.tune[bar]) if (st === s) { note('glock', n, t + h(), 0.16, M, 0.1, 0.6); note('kalimba', n - 12, t + h(), 0.36, M, 0.1, 0.5); }
    return;
  }
  const boss = S.scene === 'boss';
  if (s === 0) note('bass', root, t, 0.8, M, 0, 0.15);
  if (s === 8) note('bass', root + 7, t + h(), 0.55, M, 0, 0.15);
  if (s === 14 && (I > 1 || boss)) note('bass', root + 5, t + h(), 0.45, M, 0, 0.15);
  if ((s === 4 || s === 12) && (I > 0 || boss)) tones.forEach((n, i) => note('cello', n - 12, t + h() + i * 0.008, 0.2, M, -0.35, 0.3));
  if (pass === 0 || I > 0 || boss) for (const [st, n] of sc.tune[bar]) if (st === s) { note('kalimba', n - 12, t + h(), 0.42, M, 0.25, 0.4); note('glock', n, t + h(), 0.12, M, 0.3, 0.5); }
  if (I > 1 || boss) { const arp = [tones[0], tones[1], tones[2], tones[1], tones[0] + 12, tones[2], tones[1], tones[2]]; if (s % 2 === 0) note('marimba', arp[s / 2] - 12, t + h(), s % 4 === 0 ? 0.34 : 0.22, M, -0.3, 0.3); if (s === 0 || s === 10) hit('drumMute', t, 0.32, 0.9, M, 0, 0.2); if (s === 8) hit('drum', t, 0.24, 0.9, M, 0, 0.25); }
  if (I > 0 || boss) { if (s === 0 || s === 8) hit('wood', t + h(), 0.14, 0.84, M, 0.3, 0.25); if (s === 4 || s === 12) hit('wood2', t + h(), 0.1, 1.1, M, 0.3, 0.25); }
  if (boss) { if (s === 0 && bar % 2 === 0) hit('boom', t, 0.4, 1, M, 0, 0.4); if (pass === 1) for (const [st, n] of sc.tune[bar]) if (st === s) note('flute', n, t + h(), 0.2, M, 0.35, 0.45); }
}
