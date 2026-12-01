import { SETTINGS, FX, rnd, damp } from './core.js';
import { G, Svc } from './bus.js';
import { locCaption } from './i18n.js';

/* =====================================================================
   AUDIO — fully synthesized. Spatial (HRTF) with wall occlusion,
   procedural ambience per zone, adaptive dread/chase/boss music.
   ===================================================================== */
const Sfx = {
  ctx: null, ok: false, voices: 0, lx: 0, lz: 0,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC({ latencyHint: 'interactive' });
    this.master = c.createGain(); this.limiter = c.createDynamicsCompressor();
    this.limiter.threshold.value = -10; this.limiter.knee.value = 8; this.limiter.ratio.value = 6; this.limiter.attack.value = 0.003; this.limiter.release.value = 0.2;
    this.master.connect(this.limiter); this.limiter.connect(c.destination);
    this.bus = {}; for (const k of ['music', 'sfx', 'amb', 'ui']) { this.bus[k] = c.createGain(); this.bus[k].connect(this.master); }
    // reverb
    this.verb = c.createConvolver(); this.verb.buffer = this.impulse(3.2, 2.6); this.verbOut = c.createGain(); this.verbOut.gain.value = 0.55; this.verb.connect(this.verbOut); this.verbOut.connect(this.master);
    this.verbIn = c.createGain(); this.verbIn.connect(this.verb);
    // noise buffers
    const len = c.sampleRate * 2;
    const mk = (fn) => { const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0); fn(d); return b; };
    this.white = mk(d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    this.pink = mk(d => { let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926; } });
    this.brown = mk(d => { let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } });
    this.curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; this.curve[i] = Math.tanh(x * 3.2); }
    this.ok = true; this.setVolumes();
    Music.init(); Amb.init();
  },
  impulse(sec, decay) {
    const c = this.ctx, n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < 400 ? i / 400 : 1); } }
    return b;
  },
  setVolumes() {
    if (!this.ok) return; const S = SETTINGS, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(S.master, t, 0.05); this.bus.music.gain.setTargetAtTime(S.music * 0.55, t, 0.05); this.bus.sfx.gain.setTargetAtTime(S.sfx, t, 0.05); this.bus.amb.gain.setTargetAtTime(S.amb * 0.8, t, 0.05); this.bus.ui.gain.setTargetAtTime(S.ui * 0.6, t, 0.05);
  },
  listener(x, y, z, fx, fy, fz) {
    if (!this.ok) return; const L = this.ctx.listener; this.lx = x; this.lz = z;
    if (L.positionX) { const t = this.ctx.currentTime; L.positionX.setValueAtTime(x, t); L.positionY.setValueAtTime(y, t); L.positionZ.setValueAtTime(z, t); L.forwardX.setValueAtTime(fx, t); L.forwardY.setValueAtTime(fy, t); L.forwardZ.setValueAtTime(fz, t); L.upX.setValueAtTime(0, t); L.upY.setValueAtTime(1, t); L.upZ.setValueAtTime(0, t); }
    else { L.setPosition(x, y, z); L.setOrientation(fx, fy, fz, 0, 1, 0); }
  },
  /* -- primitives -- */
  osc(type, f) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; },
  noise(buf = this.white, rate = 1) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.loopStart = Math.random() * 1.5; return s; },
  filt(type, f, q = 1) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; },
  gain(v = 0) { const g = this.ctx.createGain(); g.gain.value = v; return g; },
  shaper() { const w = this.ctx.createWaveShaper(); w.curve = this.curve; return w; },
  env(g, t, a, peak, dec, end = 0.0001) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(Math.max(end, 0.0001), t + a + dec); },
  // output chain: returns input node for a voice
  gainMul: 1,
  out(o = {}) {
    const c = this.ctx; const v = this.gain((o.vol != null ? o.vol : 1) * this.gainMul);
    let head = v;
    if (o.pos) {
      const dx = o.pos.x - this.lx, dz = o.pos.z - this.lz; const dist = Math.hypot(dx, dz);
      if (dist > (o.maxD || 38)) return null;
      const p = c.createPanner(); p.panningModel = SETTINGS.quality === 'low' ? 'equalpower' : 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.6; p.rolloffFactor = o.roll || 1.25; p.maxDistance = 60;
      if (p.positionX) { p.positionX.value = o.pos.x; p.positionY.value = o.pos.y != null ? o.pos.y : 1.2; p.positionZ.value = o.pos.z; } else p.setPosition(o.pos.x, o.pos.y || 1.2, o.pos.z);
      const occluded = G.L && dist > 1.5 && !G.L.los(this.lx, this.lz, o.pos.x, o.pos.z);
      if (occluded) { const lp = this.filt('lowpass', o.penetrate ? 760 : 480, 0.75); v.connect(lp); lp.connect(p); v.gain.value *= o.penetrate ? 0.84 : 0.7; } else v.connect(p);
      head = p;
      p.connect(this.bus[o.bus || 'sfx']);
      if (o.verb !== 0) { const s = this.gain((o.verb || 0.35) * (occluded ? 1.4 : 1)); p.connect(s); s.connect(this.verbIn); }
      return v;
    }
    if (o.pan) { const sp = c.createStereoPanner(); sp.pan.value = o.pan; v.connect(sp); head = sp; }
    head.connect(this.bus[o.bus || 'sfx']);
    if (o.verb) { const s = this.gain(o.verb); head.connect(s); s.connect(this.verbIn); }
    return v;
  },
  play(name, o = {}) {
    // V2.1: Dispatch accessibility captions & directional sonar waves BEFORE audio-context guard
    // so muted / audio-blocked players still receive full spatial feedback.
    if (SETTINGS.subtitles && CAPTIONS[name] && o.pos && G.P && !G.P.dead) {
      Svc.UI?.caption(locCaption(name, CAPTIONS[name]), o.pos);
    }
    if (o.pos && G.P && !G.P.dead) {
      if (name === 'stepEater' || name === 'eater' || name === 'eaterPulse') Svc.UI?.pushSonar(o.pos, 'eater', name === 'stepEater' ? 1.0 : 0.75);
      else if (name === 'stairDraft') Svc.UI?.pushSonar(o.pos, 'stair', 0.6);
      else if (name === 'growl' || name === 'shriek' || name === 'hymn' || name === 'wretch') Svc.UI?.pushSonar(o.pos, 'foe', 0.45);
    }
    if (!this.ok || !SFX[name]) return;
    if ((this.voices > 48 && !o.force) || (o.low && this.voices > 30)) return;   // footfalls etc. yield to what matters
    const t = this.ctx.currentTime + 0.005;
    this.gainMul = SFX_GAIN[name] || 1;
    try { const dur = SFX[name](this, t, o) || 1; this.voices++; setTimeout(() => this.voices--, dur * 1000 + 100); } catch (e) { console.warn('sfx', name, e); }
    this.gainMul = 1;
  },
  stopAll() { }
};
// loudness balance measured by offline rendering (peak-normalised toward a common range)
const SFX_GAIN = { pant: 4, crackle: 0.7, stepEater: 0.68, eaterPulse: 0.72, stairDraft: 0.52, stepE: 1.6, creakFar: 3.5, bossSlam: 0.4, explode: 0.45, bossDeath: 0.5, shot: 0.55, blunder: 0.55, slam: 0.65, hitCrit: 0.8, bossHurt: 0.8, bossRoar: 0.8, doorOpen: 3.5, doorClose: 1.3, whisper: 2.2, lanternOn: 1.8, lanternOff: 1.8, click: 1.8, dodge: 3, throw: 3, merchant: 3, skitter: 2.2, chains: 1.6, oil: 1.8, reload: 2, reloadDone: 2, equip: 2, locked: 2.5, snuff: 2, whiff: 2, rattle: 2.5, drip: 1.3, shriek: 1.5, groan: 1.4, moan: 1.4 };
const CAPTIONS = { growl: 'Growling', shriek: 'Shrieking', skitter: 'Skittering', moan: 'Soft weeping', hymn: 'A choir of bones sings', eater: 'Heavy breathing', doorOpen: 'A door creaks', slam: 'A door slams', scream: 'A scream', wretch: 'Wet bubbling', bell: 'A bell tolls', gate: 'Grinding stone', whisper: 'Whispers', mimic: 'Something snarls', footBehind: 'Footsteps behind you', bossRoar: 'The Mother roars', stepEater: 'Heavy footsteps', stairDraft: 'Cold draft from the stair' };

/* ---------------------------------------------------------------------
   Sound recipes: (S, t, o) => duration
--------------------------------------------------------------------- */
const SFX = {
  step(S, t, o) {
    const surf = o.surf || 'stone', v = (o.vol || 0.6) * rnd(0.75, 1.05);
    const out = S.out({ vol: v * 0.55, pan: rnd(-0.15, 0.15), verb: 0.12 }); if (!out) return;
    const n = S.noise(S.white, rnd(0.8, 1.2)); const g = S.gain();
    const F = { stone: ['bandpass', 1700, 0.8, 0.07], wood: ['bandpass', 700, 1.4, 0.09], dirt: ['lowpass', 500, 0.7, 0.1], wet: ['bandpass', 1100, 0.6, 0.14], wax: ['lowpass', 380, 1.5, 0.12], tile: ['bandpass', 2600, 1.2, 0.05] }[surf] || ['bandpass', 1500, 1, 0.07];
    const f = S.filt(F[0], F[1] * rnd(0.85, 1.15), F[2]); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.004, 0.9, F[3] * (o.run ? 0.8 : 1)); n.start(t); n.stop(t + 0.25);
    const th = S.osc('sine', surf === 'wood' ? 95 : 70); const tg = S.gain(); th.connect(tg); tg.connect(out); th.frequency.exponentialRampToValueAtTime(40, t + 0.08); S.env(tg, t, 0.003, surf === 'wood' ? 0.6 : 0.4, 0.08); th.start(t); th.stop(t + 0.12);
    if (surf === 'wet' || surf === 'wax') { const n2 = S.noise(S.white); const f2 = S.filt('bandpass', surf === 'wet' ? 3200 : 700, 2); const g2 = S.gain(); n2.connect(f2); f2.connect(g2); g2.connect(out); S.env(g2, t + 0.02, 0.01, 0.3, 0.15); n2.start(t); n2.stop(t + 0.3); }
    return 0.3;
  },
  swing(S, t, o) {
    const out = S.out({ vol: o.heavy ? 0.7 : 0.5, verb: 0.08 }); const n = S.noise(S.pink); const f = S.filt('bandpass', 500, 1.6); const g = S.gain();
    n.connect(f); f.connect(g); g.connect(out); const d = o.heavy ? 0.3 : 0.2;
    f.frequency.setValueAtTime(o.heavy ? 280 : 500, t); f.frequency.exponentialRampToValueAtTime(o.heavy ? 1500 : 2600, t + d * 0.6); f.frequency.exponentialRampToValueAtTime(700, t + d);
    S.env(g, t, d * 0.45, 1.4, d * 0.55); n.start(t); n.stop(t + d + 0.05); return d;
  },
  swingE(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.9 }); if (!out) return; const n = S.noise(S.pink); const f = S.filt('bandpass', 300, 1.2); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.2); S.env(g, t, 0.1, 1.2, 0.2); n.start(t); n.stop(t + 0.35); return 0.35; },
  whiff(S, t) { const out = S.out({ vol: 0.4 }); const n = S.noise(S.pink); const f = S.filt('highpass', 1200); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.05, 0.8, 0.15); n.start(t); n.stop(t + 0.25); return 0.25; },
  hit(S, t, o) {
    const out = S.out({ pos: o.pos, vol: 1.1, verb: 0.2 }); if (!out) return;
    const th = S.osc('sine', o.bone ? 300 : 120); const tg = S.gain(); th.connect(tg); tg.connect(out); th.frequency.exponentialRampToValueAtTime(o.bone ? 120 : 42, t + 0.13); S.env(tg, t, 0.003, 1.0, 0.16); th.start(t); th.stop(t + 0.2);
    const n = S.noise(); const f = S.filt('lowpass', o.bone ? 4000 : o.wax ? 900 : 1500); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.002, 0.8, o.bone ? 0.05 : 0.09); n.start(t); n.stop(t + 0.15);
    const n2 = S.noise(); const f2 = S.filt('bandpass', o.wax ? 500 : 800, 4); const g2 = S.gain(); n2.connect(f2); f2.connect(g2); g2.connect(out); f2.frequency.setValueAtTime(o.wax ? 400 : 900, t + 0.02); f2.frequency.exponentialRampToValueAtTime(o.wax ? 200 : 300, t + 0.2); S.env(g2, t + 0.01, 0.01, o.bone ? 0.1 : 0.7, 0.2); n2.start(t); n2.stop(t + 0.3);
    return 0.3;
  },
  hitCrit(S, t, o) { SFX.hit(S, t, o); const out = S.out({ pos: o.pos, vol: 0.8, verb: 0.4 }); if (!out) return; const d = S.shaper(); const th = S.osc('sawtooth', 90); const g = S.gain(); th.connect(d); d.connect(g); g.connect(out); th.frequency.exponentialRampToValueAtTime(35, t + 0.25); S.env(g, t, 0.003, 0.5, 0.25); th.start(t); th.stop(t + 0.3); return 0.35; },
  hitWall(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.7, verb: 0.25 }); if (!out) return; const n = S.noise(); const f = S.filt('highpass', 1800); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.001, 0.9, 0.06); n.start(t); n.stop(t + 0.1); for (const fr of [620, 1480]) { const o2 = S.osc('sine', fr * rnd(0.95, 1.05)); const g2 = S.gain(); o2.connect(g2); g2.connect(out); S.env(g2, t, 0.001, 0.15, 0.25); o2.start(t); o2.stop(t + 0.3); } return 0.3; },
  clang(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.6, verb: 0.5 }); if (!out) return; for (const [fr, a] of [[523, 0.3], [1177, 0.2], [1871, 0.15], [2633, 0.1]]) { const o2 = S.osc('sine', fr * rnd(0.97, 1.03)); const g2 = S.gain(); o2.connect(g2); g2.connect(out); S.env(g2, t, 0.002, a, 0.7); o2.start(t); o2.stop(t + 0.8); } return 0.8; },
  shot(S, t, o, big = false) {
    const out = S.out({ vol: 1.2, verb: 0.9 }); const n = S.noise(); const f = S.filt('lowpass', 8000, 0.8); const d = S.shaper(); const g = S.gain();
    n.connect(f); f.connect(d); d.connect(g); g.connect(out); f.frequency.setValueAtTime(big ? 5000 : 9000, t); f.frequency.exponentialRampToValueAtTime(300, t + (big ? 0.6 : 0.4)); S.env(g, t, 0.001, 1.0, big ? 0.6 : 0.45); n.start(t); n.stop(t + 0.7);
    const b = S.osc('sine', big ? 45 : 60); const bg = S.gain(); b.connect(bg); bg.connect(out); b.frequency.exponentialRampToValueAtTime(28, t + 0.4); S.env(bg, t, 0.002, 1.2, 0.5); b.start(t); b.stop(t + 0.6);
    return 0.8;
  },
  blunder(S, t, o) { return SFX.shot(S, t, o, true); },
  reload(S, t) { const out = S.out({ vol: 0.5 }); for (const dt of [0.05, 0.35, 0.8, 1.1]) { const n = S.noise(); const f = S.filt('bandpass', 2500 + Math.random() * 1500, 3); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t + dt, 0.001, 0.5, 0.04); n.start(t + dt); n.stop(t + dt + 0.06); } const n = S.noise(S.pink); const f = S.filt('bandpass', 1500, 2); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t + 0.45, 0.05, 0.15, 0.3); n.start(t + 0.4); n.stop(t + 0.8); return 1.2; },
  reloadDone(S, t) { const out = S.out({ vol: 0.6 }); for (const dt of [0, 0.08]) { const n = S.noise(); const f = S.filt('bandpass', 3000, 2); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t + dt, 0.001, 0.8, 0.03); n.start(t + dt); n.stop(t + dt + 0.05); } return 0.2; },
  click(S, t) { const out = S.out({ vol: 0.4 }); const n = S.noise(); const f = S.filt('bandpass', 3500, 3); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.001, 0.6, 0.02); n.start(t); n.stop(t + 0.04); return 0.05; },
  creak(S, t, o, dur = 0.9, base = 95) {
    const out = S.out({ pos: o.pos, vol: 0.55, verb: 0.35 }); if (!out) return;
    const s = S.osc('sawtooth', base); const f = S.filt('bandpass', 1200, 7); const g = S.gain(); s.connect(f); f.connect(g); g.connect(out);
    const steps = 14; for (let i = 0; i <= steps; i++) { s.frequency.setValueAtTime(base * rnd(0.7, 1.4), t + i * dur / steps); } f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1500, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.08); g.gain.setValueAtTime(0.5, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.start(t); s.stop(t + dur + 0.05);
    return dur;
  },
  doorOpen(S, t, o) { SFX.creak(S, t, o, o.slow ? 1.6 : 0.9, o.slow ? 70 : 95); return 1.6; },
  creakFar(S, t, o) { SFX.creak(S, t, o, 1.2, 60); return 1.3; },
  doorClose(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.8, verb: 0.4 }); if (!out) return; const b = S.osc('sine', 80); const g = S.gain(); b.connect(g); g.connect(out); b.frequency.exponentialRampToValueAtTime(40, t + 0.15); S.env(g, t, 0.003, 0.8, 0.2); b.start(t); b.stop(t + 0.3); SFX.click(S, t + 0.1, o); return 0.4; },
  slam(S, t, o) { const out = S.out({ pos: o.pos, vol: 1.3, verb: 0.9, roll: 0.8 }); if (!out) return; const b = S.osc('sine', 70); const g = S.gain(); b.connect(g); g.connect(out); b.frequency.exponentialRampToValueAtTime(30, t + 0.25); S.env(g, t, 0.002, 1.2, 0.35); b.start(t); b.stop(t + 0.5); const n = S.noise(S.brown); const f = S.filt('lowpass', 400); const g2 = S.gain(); n.connect(f); f.connect(g2); g2.connect(out); S.env(g2, t, 0.002, 1.0, 0.3); n.start(t); n.stop(t + 0.4); return 0.6; },
  locked(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.6, verb: 0.2 }); if (!out) return; for (const dt of [0, 0.09, 0.2]) { const n = S.noise(); const f = S.filt('bandpass', 1800, 4); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t + dt, 0.001, 0.7, 0.05); n.start(t + dt); n.stop(t + dt + 0.07); } return 0.35; },
  unlock(S, t, o) { SFX.locked(S, t, o); SFX.key(S, t + 0.25, o); return 0.8; },
  gate(S, t, o) { const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.9, verb: 0.7, roll: 0.7 }); if (!out) return; const n = S.noise(S.brown); const f = S.filt('bandpass', 180, 2); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.setValueAtTime(120, t); f.frequency.linearRampToValueAtTime(320, t + 2.0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1.2, t + 0.2); g.gain.setValueAtTime(1.2, t + 1.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2); n.start(t); n.stop(t + 2.3); for (let i = 0; i < 6; i++) SFX.clang(S, t + 0.2 + i * 0.3, { pos: o.pos }); return 2.3; },
  pickup(S, t) { const out = S.out({ bus: 'ui', vol: 0.5 }); for (const [fr, dt] of [[660, 0], [990, 0.07]]) { const o2 = S.osc('sine', fr); const g = S.gain(); o2.connect(g); g.connect(out); S.env(g, t + dt, 0.005, 0.3, 0.25); o2.start(t + dt); o2.stop(t + dt + 0.3); } return 0.4; },
  coin(S, t) { const out = S.out({ bus: 'ui', vol: 0.45 }); for (let i = 0; i < 3; i++) { const dt = i * 0.06 + rnd(0, 0.02); for (const fr of [2400, 3560]) { const o2 = S.osc('sine', fr * rnd(0.97, 1.03)); const g = S.gain(); o2.connect(g); g.connect(out); S.env(g, t + dt, 0.001, 0.2, 0.2); o2.start(t + dt); o2.stop(t + dt + 0.25); } } return 0.5; },
  key(S, t) { const out = S.out({ bus: 'ui', vol: 0.5, verb: 0.3 }); for (let i = 0; i < 3; i++) { const o2 = S.osc('sine', [1800, 2200, 2700][i]); const g = S.gain(); o2.connect(g); g.connect(out); S.env(g, t + i * 0.07, 0.001, 0.25, 0.3); o2.start(t + i * 0.07); o2.stop(t + i * 0.07 + 0.35); } return 0.6; },
  relic(S, t) { const out = S.out({ bus: 'ui', vol: 0.55, verb: 0.8 }); [440, 554.4, 698.5, 880].forEach((fr, i) => { const o2 = S.osc('sine', fr); const g = S.gain(); o2.connect(g); g.connect(out); S.env(g, t + i * 0.12, 0.08, 0.2, 2.2); o2.start(t + i * 0.12); o2.stop(t + 2.6); }); return 2.6; },
  equip(S, t) { const out = S.out({ vol: 0.5 }); const n = S.noise(); const f = S.filt('bandpass', 1400, 1.5); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.01, 0.6, 0.12); n.start(t); n.stop(t + 0.15); SFX.click(S, t + 0.12, {}); return 0.3; },
  drink(S, t) { const out = S.out({ vol: 0.6 }); for (let i = 0; i < 3; i++) { const dt = i * 0.22; const o2 = S.osc('sine', 190); const f = S.filt('lowpass', 500); const g = S.gain(); o2.connect(f); f.connect(g); g.connect(out); o2.frequency.setValueAtTime(260, t + dt); o2.frequency.exponentialRampToValueAtTime(120, t + dt + 0.12); S.env(g, t + dt, 0.01, 0.6, 0.12); o2.start(t + dt); o2.stop(t + dt + 0.16); } return 0.8; },
  oil(S, t) { const out = S.out({ vol: 0.5 }); const n = S.noise(S.pink); const f = S.filt('bandpass', 900, 2); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); const lfo = S.osc('sine', 9); const lg = S.gain(0.25); lfo.connect(lg); lg.connect(g.gain); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.4, t + 0.1); g.gain.linearRampToValueAtTime(0.0001, t + 0.7); n.start(t); n.stop(t + 0.75); lfo.start(t); lfo.stop(t + 0.75); return 0.8; },
  bandage(S, t) { const out = S.out({ vol: 0.5 }); const n = S.noise(); const f = S.filt('highpass', 1800); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); for (let i = 0; i < 12; i++) g.gain.setValueAtTime(Math.random() * 0.5, t + i * 0.04); g.gain.setValueAtTime(0.0001, t + 0.5); n.start(t); n.stop(t + 0.55); return 0.6; },
  page(S, t) { const out = S.out({ bus: 'ui', vol: 0.55 }); const n = S.noise(); const f = S.filt('bandpass', 3200, 0.7); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); for (let i = 0; i < 10; i++) g.gain.setValueAtTime(Math.random() * 0.45, t + i * 0.035); g.gain.setValueAtTime(0.0001, t + 0.4); n.start(t); n.stop(t + 0.45); return 0.5; },
  search(S, t, o) { SFX.page(S, t, o); SFX.doorClose(S, t + 0.2, o); return 0.6; },
  chest(S, t, o) { SFX.creak(S, t, o, 0.5, 130); SFX.doorClose(S, t + 0.45, o); return 0.8; },
  levelup(S, t) { SFX.bell(S, t, { near: true, pitch: 2, vol: 0.5 }); const out = S.out({ bus: 'ui', vol: 0.3, verb: 0.9 }); [523, 659, 784, 1046].forEach((fr, i) => { const o2 = S.osc('triangle', fr); const g = S.gain(); o2.connect(g); g.connect(out); S.env(g, t + i * 0.09, 0.02, 0.15, 1.5); o2.start(t + i * 0.09); o2.stop(t + 2); }); return 2.5; },
  lanternOn(S, t) { SFX.click(S, t, {}); const out = S.out({ vol: 0.45 }); const n = S.noise(S.pink); const f = S.filt('bandpass', 600, 1); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.exponentialRampToValueAtTime(2000, t + 0.3); S.env(g, t + 0.03, 0.1, 0.6, 0.3); n.start(t); n.stop(t + 0.45); return 0.5; },
  lanternOff(S, t) { SFX.click(S, t, {}); SFX.snuff(S, t + 0.02, { vol: 0.6 }); return 0.3; },
  snuff(S, t, o) { const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.5, verb: 0.2 }); if (!out) return; const n = S.noise(S.pink); const f = S.filt('lowpass', 1100); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.exponentialRampToValueAtTime(200, t + 0.18); S.env(g, t, 0.005, 0.7, 0.2); n.start(t); n.stop(t + 0.25); return 0.3; },
  ignite(S, t, o) { const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.8, verb: 0.3 }); if (!out) return; const n = S.noise(S.pink); const f = S.filt('bandpass', 400, 0.8); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.setValueAtTime(250, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.35); S.env(g, t, 0.08, 1.0, 0.5); n.start(t); n.stop(t + 0.7); const c = S.noise(); const cf = S.filt('highpass', 3000); const cg = S.gain(); c.connect(cf); cf.connect(cg); cg.connect(out); for (let i = 0; i < 16; i++) cg.gain.setValueAtTime(Math.random() < 0.3 ? 0.4 : 0, t + 0.1 + i * 0.04); cg.gain.setValueAtTime(0, t + 0.8); c.start(t); c.stop(t + 0.85); return 0.9; },
  flare(S, t) { const out = S.out({ vol: 0.9, verb: 0.6 }); const n = S.noise(S.pink); const f = S.filt('bandpass', 300, 1); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.exponentialRampToValueAtTime(4000, t + 0.35); S.env(g, t, 0.2, 1.1, 0.5); n.start(t); n.stop(t + 0.8); const s = S.noise(); const sf = S.filt('highpass', 5000); const sg = S.gain(); s.connect(sf); sf.connect(sg); sg.connect(out); S.env(sg, t + 0.2, 0.02, 0.4, 0.8); s.start(t); s.stop(t + 1.1); const b = S.osc('sine', 90); const bg = S.gain(); b.connect(bg); bg.connect(out); b.frequency.exponentialRampToValueAtTime(40, t + 0.5); S.env(bg, t + 0.2, 0.01, 0.8, 0.5); b.start(t); b.stop(t + 0.8); return 1.1; },
  hurt(S, t) {
    const out = S.out({ vol: 0.75, verb: 0.1 }); const s = S.osc('sawtooth', rnd(130, 160)); const f1 = S.filt('bandpass', 650, 5), f2 = S.filt('bandpass', 1150, 6); const g = S.gain(); s.connect(f1); s.connect(f2); f1.connect(g); f2.connect(g); g.connect(out);
    s.frequency.exponentialRampToValueAtTime(95, t + 0.25); S.env(g, t, 0.01, 1.2, 0.26); s.start(t); s.stop(t + 0.3);
    const n = S.noise(S.pink); const nf = S.filt('bandpass', 1200, 1); const ng = S.gain(); n.connect(nf); nf.connect(ng); ng.connect(out); S.env(ng, t, 0.01, 0.3, 0.2); n.start(t); n.stop(t + 0.25); return 0.35;
  },
  death(S, t) { const out = S.out({ vol: 0.9, verb: 1 }); const s = S.osc('sawtooth', 150); const f = S.filt('bandpass', 600, 4); const g = S.gain(); s.connect(f); f.connect(g); g.connect(out); s.frequency.exponentialRampToValueAtTime(60, t + 1.6); S.env(g, t, 0.05, 1, 1.6); s.start(t); s.stop(t + 1.8); const b = S.osc('sine', 50); const bg = S.gain(); b.connect(bg); bg.connect(out); b.frequency.exponentialRampToValueAtTime(20, t + 3); S.env(bg, t + 0.3, 0.1, 1.2, 3); b.start(t); b.stop(t + 3.5); return 3.5; },
  dodge(S, t) { const out = S.out({ vol: 0.45 }); const n = S.noise(S.pink); const f = S.filt('bandpass', 700, 1); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.exponentialRampToValueAtTime(1600, t + 0.2); S.env(g, t, 0.03, 0.8, 0.18); n.start(t); n.stop(t + 0.25); return 0.25; },
  throw(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.5 }) || S.out({ vol: 0.5 }); const n = S.noise(S.pink); const f = S.filt('bandpass', 900, 1.5); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.05, 0.6, 0.15); n.start(t); n.stop(t + 0.22); return 0.25; },
  glass(S, t, o) { const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.8, verb: 0.4 }); if (!out) return; for (let i = 0; i < 9; i++) { const dt = rnd(0, 0.15); const o2 = S.osc('sine', rnd(2500, 6000)); const g = S.gain(); o2.connect(g); g.connect(out); S.env(g, t + dt, 0.001, 0.12, rnd(0.05, 0.2)); o2.start(t + dt); o2.stop(t + dt + 0.25); } const n = S.noise(); const f = S.filt('highpass', 2500); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.001, 0.8, 0.12); n.start(t); n.stop(t + 0.15); return 0.4; },
  rattle(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.9, verb: 0.4 }); if (!out) return; for (let i = 0; i < 12; i++) { const dt = i * rnd(0.03, 0.07); const n = S.noise(); const f = S.filt('bandpass', rnd(1500, 3500), 5); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t + dt, 0.001, 0.6, 0.03); n.start(t + dt); n.stop(t + dt + 0.05); } return 0.8; },
  trap(S, t, o) { const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 1.1, verb: 0.4 }); if (!out) return; const n = S.noise(); const f = S.filt('highpass', 1000); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.001, 1, 0.08); n.start(t); n.stop(t + 0.1); SFX.clang(S, t, o); return 0.8; },
  ward(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.5, verb: 0.9 }) || S.out({ vol: 0.5, verb: 0.9 }); [880, 1320, 1760].forEach((fr, i) => { const o2 = S.osc('sine', fr); const g = S.gain(); o2.connect(g); g.connect(out); const l = S.osc('sine', 6 + i); const lg = S.gain(fr * 0.01); l.connect(lg); lg.connect(o2.frequency); S.env(g, t, 0.05, 0.2, 1.6); o2.start(t); o2.stop(t + 1.8); l.start(t); l.stop(t + 1.8); }); return 1.8; },
  merchant(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.5, verb: 0.5 }); if (!out) return; const n = S.noise(S.pink); const f1 = S.filt('bandpass', 500, 8), f2 = S.filt('bandpass', 1400, 8); const g = S.gain(); n.connect(f1); n.connect(f2); f1.connect(g); f2.connect(g); g.connect(out); for (let i = 0; i < 8; i++) g.gain.setValueAtTime(0.2 + Math.random() * 0.8, t + i * 0.1); g.gain.setValueAtTime(0.0001, t + 0.85); n.start(t); n.stop(t + 0.9); return 0.9; },
  shard(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.5 }); if (!out) return; const s = S.osc('sine', 1400); const g = S.gain(); s.connect(g); g.connect(out); s.frequency.exponentialRampToValueAtTime(500, t + 0.3); S.env(g, t, 0.01, 0.3, 0.3); s.start(t); s.stop(t + 0.35); return 0.4; },
  splat(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.7 }); if (!out) return; const n = S.noise(); const f = S.filt('lowpass', 900); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.002, 1, 0.15); n.start(t); n.stop(t + 0.2); return 0.25; },
  explode(S, t, o) { const out = S.out({ pos: o.pos, vol: 1.4, verb: 0.9, roll: 0.8 }); if (!out) return; const n = S.noise(S.brown); const f = S.filt('lowpass', 3000); const d = S.shaper(); const g = S.gain(); n.connect(f); f.connect(d); d.connect(g); g.connect(out); f.frequency.exponentialRampToValueAtTime(150, t + 1.0); S.env(g, t, 0.005, 1.3, 1.0); n.start(t); n.stop(t + 1.2); const b = S.osc('sine', 50); const bg = S.gain(); b.connect(bg); bg.connect(out); b.frequency.exponentialRampToValueAtTime(22, t + 0.8); S.env(bg, t, 0.005, 1.3, 0.9); b.start(t); b.stop(t + 1.1); return 1.2; },
  bell(S, t, o = {}) {
    const near = o.near; const out = S.out({ bus: near ? 'ui' : 'amb', vol: (o.vol || 1) * (near ? 0.6 : 0.8), verb: near ? 0.6 : 1.2 }); const base = 110 * (o.pitch || 1);
    const lp = S.filt('lowpass', near ? 6000 : 1400); lp.connect(out);
    [[1, 0.5], [2.0, 0.3], [2.4, 0.25], [3.0, 0.15], [4.2, 0.12], [5.4, 0.08], [6.8, 0.05]].forEach(([m, a]) => { const o2 = S.osc('sine', base * m * rnd(0.998, 1.002)); const g = S.gain(); o2.connect(g); g.connect(lp); S.env(g, t, 0.004, a, near ? 2.5 : 5); o2.start(t); o2.stop(t + (near ? 2.6 : 5.2)); });
    return near ? 2.6 : 5.2;
  },
  stinger(S, t, o = {}) {
    const out = S.out({ bus: 'music', vol: (o.vol || 1) * 1.1, verb: 0.9 }); const lp = S.filt('lowpass', 300, 1.5); lp.connect(out);
    [110, 116.54, 155.56, 233.08, 246.94].forEach(fr => { const s = S.osc('sawtooth', fr * (FX.chance(0.5) ? 1 : 2)); const g = S.gain(); s.connect(g); g.connect(lp); S.env(g, t, 0.25, 0.22, 1.8); s.start(t); s.stop(t + 2.2); });
    lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(3500, t + 0.3); lp.frequency.exponentialRampToValueAtTime(500, t + 2);
    const h = S.osc('sine', 2200); const hg = S.gain(); const v = S.osc('sine', 7); const vg = S.gain(40); v.connect(vg); vg.connect(h.frequency); h.connect(hg); hg.connect(out); S.env(hg, t + 0.05, 0.1, 0.06, 1.2); h.start(t); h.stop(t + 1.5); v.start(t); v.stop(t + 1.5);
    return 2.2;
  },
  whisper(S, t, o = {}) {
    const pan = o.pos ? null : (o.pan != null ? o.pan : rnd(-0.9, 0.9));
    const out = o.pos ? S.out({ pos: o.pos, vol: (o.vol || 1) * 0.7, verb: 0.6 }) : S.out({ vol: (o.vol || 1) * 0.35, pan, verb: 0.5, bus: 'amb' }); if (!out) return;
    const n = S.noise(); const g = S.gain(); const dur = rnd(1.0, 2.2);
    const vowels = [[300, 870, 2240], [530, 1840, 2480], [660, 1720, 2410], [400, 1100, 2600], [350, 700, 2500]];
    const fs = [0, 1, 2].map(i => { const f = S.filt('bandpass', 1000, 12); n.connect(f); f.connect(g); return f; });
    for (let k = 0, tt = t; tt < t + dur; k++, tt += rnd(0.12, 0.22)) { const v = FX.pick(vowels); fs.forEach((f, i) => f.frequency.setValueAtTime(v[i] * rnd(0.9, 1.1), tt)); g.gain.setValueAtTime(rnd(0.3, 1.2), tt); g.gain.setValueAtTime(0.05, tt + rnd(0.06, 0.1)); }
    g.gain.setValueAtTime(0.0001, t + dur); g.connect(out); n.start(t); n.stop(t + dur + 0.05); return dur;
  },
  scream(S, t, o = {}) {
    const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 1.0, verb: 1, roll: 0.9, maxD: 80 }); if (!out) return;
    const s = S.osc('sawtooth', rnd(650, 850)); const v = S.osc('sine', 7); const vg = S.gain(30); v.connect(vg); vg.connect(s.frequency);
    const f = S.filt('bandpass', 1500, 2); const d = S.shaper(); const g = S.gain(); s.connect(f); f.connect(d); d.connect(g); g.connect(out);
    s.frequency.setValueAtTime(s.frequency.value * 0.8, t); s.frequency.linearRampToValueAtTime(s.frequency.value * 1.2, t + 0.3); s.frequency.linearRampToValueAtTime(s.frequency.value * 0.6, t + 1.3);
    S.env(g, t, 0.08, 0.5, 1.3); s.start(t); s.stop(t + 1.5); v.start(t); v.stop(t + 1.5); return 1.5;
  },
  voice(S, t, o, base, dur, form, vol, dist) {
    const out = S.out({ pos: o.pos, vol: vol * (o.vol || 1), verb: 0.4 }); if (!out) return;
    const s = S.osc('sawtooth', base * (o.pitch || 1) * rnd(0.9, 1.1)); const g = S.gain();
    const d = dist ? S.shaper() : null; let head = s; if (d) { s.connect(d); head = d; }
    for (const [ff, q] of form) { const f = S.filt('bandpass', ff, q); head.connect(f); f.connect(g); }
    g.connect(out); for (let i = 0; i < 8; i++) s.frequency.setValueAtTime(base * (o.pitch || 1) * rnd(0.8, 1.2), t + i * dur / 8);
    S.env(g, t, dur * 0.25, 1, dur * 0.75); s.start(t); s.stop(t + dur + 0.05);
    const n = S.noise(S.pink); const nf = S.filt('bandpass', form[0][0], 2); const ng = S.gain(); n.connect(nf); nf.connect(ng); ng.connect(out); S.env(ng, t, dur * 0.3, 0.25, dur * 0.7); n.start(t); n.stop(t + dur + 0.05);
    return dur;
  },
  groan(S, t, o) { return SFX.voice(S, t, o, 78, rnd(1.1, 1.8), [[420, 5], [880, 6]], 0.7, false); },
  growl(S, t, o) { return SFX.voice(S, t, o, 70, 0.9, [[500, 3], [1200, 4]], 1.0, true); },
  attack(S, t, o) { return SFX.voice(S, t, o, 95, 0.55, [[600, 3], [1400, 4]], 0.9, true); },
  skitter(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.9, verb: 0.2 }); if (!out) return; let tt = t; for (let i = 0; i < 14; i++) { tt += rnd(0.025, 0.06); const n = S.noise(); const f = S.filt('bandpass', rnd(2500, 4500), 6); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, tt, 0.001, 0.7, 0.02); n.start(tt); n.stop(tt + 0.03); } return tt - t + 0.1; },
  shriek(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.9, verb: 0.5 }); if (!out) return; const s = S.osc('sawtooth', 1400); const v = S.osc('sine', 26); const vg = S.gain(120); v.connect(vg); vg.connect(s.frequency); const f = S.filt('bandpass', 2600, 3); const d = S.shaper(); const g = S.gain(); s.connect(d); d.connect(f); f.connect(g); g.connect(out); s.frequency.linearRampToValueAtTime(1900, t + 0.5); S.env(g, t, 0.02, 0.6, 0.55); s.start(t); s.stop(t + 0.65); v.start(t); v.stop(t + 0.65); return 0.7; },
  moan(S, t, o) { const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.8, verb: 0.9 }); if (!out) return; const g = S.gain(); const f1 = S.filt('bandpass', 420, 6), f2 = S.filt('bandpass', 820, 7); f1.connect(g); f2.connect(g); g.connect(out); [220, 221.8, 330.5].forEach(fr => { const s = S.osc('sawtooth', fr); s.connect(f1); s.connect(f2); s.frequency.linearRampToValueAtTime(fr * 0.94, t + 2); s.start(t); s.stop(t + 2.1); }); S.env(g, t, 0.6, 0.5, 1.5); return 2.1; },
  choir(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.5, verb: 0.9 }); if (!out) return; const g = S.gain(); g.connect(out); [392, 415.3, 587.3, 622.3].forEach(fr => { const s = S.osc('sine', fr); const v = S.osc('sine', rnd(4, 6)); const vg = S.gain(fr * 0.012); v.connect(vg); vg.connect(s.frequency); s.connect(g); s.start(t); s.stop(t + 2.2); v.start(t); v.stop(t + 2.2); }); S.env(g, t, 0.5, 0.18, 1.6); return 2.2; },
  hymn(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.9, verb: 1 }); if (!out) return; const g = S.gain(); const d = S.shaper(); d.connect(g); g.connect(out); const p = o.pitch || 1; [261.6, 277.2, 392, 415.3, 523.2].forEach(fr => { const s = S.osc('sawtooth', fr * p); const f = S.filt('bandpass', fr * p * 2, 4); s.connect(f); f.connect(d); s.frequency.exponentialRampToValueAtTime(fr * p * 1.5, t + 1.6); s.start(t); s.stop(t + 1.9); }); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9); return 1.9; },
  wretch(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.8, verb: 0.3 }); if (!out) return; const s = S.osc('sawtooth', 55); const f = S.filt('lowpass', 500, 4); const g = S.gain(); const am = S.osc('square', rnd(8, 13)); const ag = S.gain(0.5); am.connect(ag); ag.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.1, 0.6, 1.1); s.start(t); s.stop(t + 1.3); am.start(t); am.stop(t + 1.3); return 1.3; },
  wretchBurst(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.9 }); if (!out) return; const n = S.noise(); const f = S.filt('highpass', 800); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.exponentialRampToValueAtTime(6000, t + 1.1); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.8, t + 1.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15); n.start(t); n.stop(t + 1.2); return 1.2; },
  eater(S, t, o) { const out = S.out({ pos: o.pos, vol: 1.35, verb: 0.6, roll: 0.85, maxD: 52, penetrate: true }); if (!out) return; const n = S.noise(S.brown); const f = S.filt('lowpass', 450, 2); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1.0, t + 0.9); g.gain.linearRampToValueAtTime(0.1, t + 1.3); g.gain.linearRampToValueAtTime(0.8, t + 2.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8); n.start(t); n.stop(t + 2.9); const sub = S.osc('sine', 34); const sg = S.gain(); sub.connect(sg); sg.connect(out); S.env(sg, t, 0.5, 0.7, 2.2); sub.start(t); sub.stop(t + 2.9); return 2.9; },
  eaterHurt(S, t, o) { SFX.shriek(S, t, o); SFX.voice(S, t, o, 45, 1.2, [[300, 3], [700, 3]], 1.2, true); return 1.3; },
  mimic(S, t, o) { SFX.creak(S, t, o, 0.4, 140); return SFX.voice(S, t + 0.1, o, 110, 0.6, [[700, 3], [1600, 4]], 1.0, true); },
  death_generic(S, t, o) { SFX.voice(S, t, o, 90, 0.9, [[500, 4], [900, 5]], 0.7, false); SFX.doorClose(S, t + 0.5, o); return 1.2; },
  death_crawler(S, t, o) { SFX.shriek(S, t, o); return 0.8; },
  death_choir(S, t, o) { SFX.rattle(S, t, o); SFX.glass(S, t, o); return 0.9; },
  bossWind(S, t, o) { const out = S.out({ pos: o.pos, vol: 1, verb: 0.7, roll: 0.5 }); if (!out) return; const n = S.noise(S.brown); const f = S.filt('lowpass', 200, 3); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); f.frequency.exponentialRampToValueAtTime(900, t + 1.1); S.env(g, t, 1.0, 1.2, 0.3); n.start(t); n.stop(t + 1.4); return 1.4; },
  bossSlam(S, t, o) { SFX.explode(S, t, o); SFX.slam(S, t, o); return 1.2; },
  bossRoar(S, t, o) { const out = S.out({ pos: o.pos, vol: 1.4, verb: 1.2, roll: 0.4, maxD: 90 }); if (!out) return; const d = S.shaper(); const g = S.gain(); d.connect(g); g.connect(out); [48, 51, 72, 97, 145].forEach(fr => { const s = S.osc('sawtooth', fr); const f = S.filt('bandpass', fr * 4, 2); s.connect(f); f.connect(d); s.frequency.linearRampToValueAtTime(fr * 0.7, t + 2.4); s.start(t); s.stop(t + 2.6); }); S.env(g, t, 0.3, 1.0, 2.2); SFX.hymn(S, t, { pos: o.pos, pitch: 0.5 }); return 2.6; },
  bossHurt(S, t, o) { SFX.scream(S, t, { pos: o.pos, vol: 1.2 }); SFX.bossRoar(S, t + 0.2, o); return 2.8; },
  bossDeath(S, t, o) { const out = S.out({ vol: 1.2, verb: 1.3 }); const d = S.shaper(); const g = S.gain(); d.connect(g); g.connect(out); [60, 64, 90, 121, 180, 240].forEach(fr => { const s = S.osc('sawtooth', fr); s.connect(d); s.frequency.exponentialRampToValueAtTime(fr * 0.3, t + 5); s.start(t); s.stop(t + 5.5); }); S.env(g, t, 0.3, 0.8, 5); SFX.explode(S, t + 0.5, { pos: o.pos }); return 5.5; },
  heartbeat(S, t, o = {}) { const out = S.out({ bus: 'ui', vol: (o.vol || 1) * 0.9 }); for (const [dt, f] of [[0, 62], [0.17, 50]]) { const s = S.osc('sine', f); const g = S.gain(); s.connect(g); g.connect(out); s.frequency.exponentialRampToValueAtTime(f * 0.6, t + dt + 0.12); S.env(g, t + dt, 0.008, dt ? 0.6 : 0.9, 0.14); s.start(t + dt); s.stop(t + dt + 0.2); } return 0.45; },
  drip(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.35, verb: 1.2 }); if (!out) return; const s = S.osc('sine', rnd(900, 1500)); const g = S.gain(); s.connect(g); g.connect(out); s.frequency.exponentialRampToValueAtTime(s.frequency.value * 0.5, t + 0.08); S.env(g, t, 0.001, 0.5, 0.1); s.start(t); s.stop(t + 0.12); return 0.2; },
  chains(S, t, o) { const out = S.out({ pos: o.pos, vol: 0.4, verb: 1 }); if (!out) return; for (let i = 0; i < 9; i++) { const dt = i * rnd(0.05, 0.15); for (const fr of [rnd(1800, 2600), rnd(3500, 4500)]) { const s = S.osc('sine', fr); const g = S.gain(); s.connect(g); g.connect(out); S.env(g, t + dt, 0.001, 0.08, 0.2); s.start(t + dt); s.stop(t + dt + 0.25); } } return 1.3; },
  // enemy footfalls: positional and muffled by walls, so the dead can be heard before they are seen
  stepE(S, t, o) {
    const k = o.kind || 'hollow', out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.8, verb: 0.25, ref: 1.4 }); if (!out) return;
    if (k === 'crawler') { let tt = t; for (let i = 0; i < 3; i++) { tt += rnd(0.03, 0.07); const n = S.noise(); const f = S.filt('bandpass', rnd(2500, 4200), 6); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, tt, 0.001, 0.5, 0.025); n.start(tt); n.stop(tt + 0.05); } return 0.3; }
    if (k === 'mimic') { const th = S.osc('sine', 110); const g = S.gain(); th.connect(g); g.connect(out); th.frequency.exponentialRampToValueAtTime(50, t + 0.12); S.env(g, t, 0.003, 0.9, 0.15); th.start(t); th.stop(t + 0.2); const n = S.noise(); const f = S.filt('bandpass', 650, 2); const g2 = S.gain(); n.connect(f); f.connect(g2); g2.connect(out); S.env(g2, t, 0.002, 0.5, 0.08); n.start(t); n.stop(t + 0.12); return 0.25; }
    const wet = k === 'wretch';
    const n = S.noise(S.pink); const f = S.filt(wet ? 'lowpass' : 'bandpass', wet ? 520 : rnd(700, 1000), wet ? 1.2 : 1.1); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); S.env(g, t, 0.01, 0.8, wet ? 0.16 : 0.09); n.start(t); n.stop(t + 0.3);
    const th = S.osc('sine', wet ? 55 : 75); const tg = S.gain(); th.connect(tg); tg.connect(out); th.frequency.exponentialRampToValueAtTime(35, t + 0.1); S.env(tg, t, 0.004, wet ? 0.7 : 0.35, 0.1); th.start(t); th.stop(t + 0.15);
    if (o.drag) { const d = S.noise(S.pink); const df = S.filt('bandpass', 380, 0.9); const dg = S.gain(); d.connect(df); df.connect(dg); dg.connect(out); dg.gain.setValueAtTime(0.0001, t + 0.08); dg.gain.linearRampToValueAtTime(0.35, t + 0.2); dg.gain.linearRampToValueAtTime(0.0001, t + 0.5); df.frequency.setValueAtTime(300, t + 0.08); df.frequency.linearRampToValueAtTime(520, t + 0.5); d.start(t + 0.08); d.stop(t + 0.55); }
    if (wet) { const n2 = S.noise(); const f2 = S.filt('bandpass', 1400, 3); const g2 = S.gain(); n2.connect(f2); f2.connect(g2); g2.connect(out); S.env(g2, t + 0.03, 0.01, 0.25, 0.12); n2.start(t); n2.stop(t + 0.2); }
    return 0.6;
  },
  stepEater(S, t, o) {
    const out = S.out({ pos: o.pos, vol: 1.22, verb: 0.55, ref: 3.4, roll: 0.85, maxD: 48, penetrate: true }); if (!out) return;
    const th = S.osc('sine', 56); const g = S.gain(); th.connect(g); g.connect(out); th.frequency.exponentialRampToValueAtTime(26, t + 0.32); S.env(g, t, 0.006, 1.25, 0.36); th.start(t); th.stop(t + 0.46);
    const n = S.noise(S.brown); const f = S.filt('lowpass', 320, 1.1); const g2 = S.gain(); n.connect(f); f.connect(g2); g2.connect(out); S.env(g2, t, 0.01, 0.95, 0.3); n.start(t); n.stop(t + 0.4);
    // Crisp high-mid grit for unmistakable HRTF left/right/rear localization
    const c = S.noise(); const cf = S.filt('bandpass', 2100, 3.2); const cg = S.gain(); c.connect(cf); cf.connect(cg); cg.connect(out); S.env(cg, t + 0.015, 0.004, 0.28, 0.09); c.start(t); c.stop(t + 0.14);
    return 0.5;
  },
  eaterPulse(S, t, o) {
    const out = S.out({ pos: o.pos, vol: (o.vol || 0.85), verb: 0.45, ref: 2.8, roll: 0.85, maxD: 42, penetrate: true }); if (!out) return;
    const n = S.noise(S.pink); const bp = S.filt('bandpass', 950, 2.8); const g = S.gain();
    n.connect(bp); bp.connect(g); g.connect(out);
    bp.frequency.setValueAtTime(620, t); bp.frequency.exponentialRampToValueAtTime(1450, t + 0.42); bp.frequency.exponentialRampToValueAtTime(520, t + 0.9);
    S.env(g, t, 0.18, 0.55, 0.72); n.start(t); n.stop(t + 0.96);
    const sub = S.osc('sine', 42); const sg = S.gain(); sub.connect(sg); sg.connect(out);
    S.env(sg, t, 0.12, 0.65, 0.75); sub.start(t); sub.stop(t + 0.92);
    return 1.0;
  },
  stairDraft(S, t, o) {
    const out = S.out({ pos: o.pos, vol: (o.vol || 0.55), verb: 0.9, ref: 2.5, roll: 0.8, maxD: 28, penetrate: true, bus: 'amb' }); if (!out) return;
    // Hollow cold draft sigh + faint silver harmonic chime rising from the lower stairs
    const n = S.noise(S.pink); const f = S.filt('bandpass', 580, 4.5); const g = S.gain();
    n.connect(f); f.connect(g); g.connect(out);
    f.frequency.setValueAtTime(460, t); f.frequency.linearRampToValueAtTime(740, t + 1.0); f.frequency.linearRampToValueAtTime(500, t + 2.2);
    S.env(g, t, 0.55, 0.38, 1.75); n.start(t); n.stop(t + 2.4);
    for (const [fr, a] of [[523.25, 0.09], [783.99, 0.06], [1174.66, 0.035]]) {
      const osc = S.osc('sine', fr * rnd(0.994, 1.006)); const og = S.gain();
      osc.connect(og); og.connect(out); S.env(og, t + 0.15, 0.35, a, 1.8); osc.start(t + 0.15); osc.stop(t + 2.4);
    }
    return 2.4;
  },
  // fire and vat ambience, played as short one-shots from nearby sources
  crackle(S, t, o) {
    const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.7, verb: 0.15, ref: 1.2 }); if (!out) return;
    let tt = t; const n = 3 + Math.floor(rnd(0, 5));
    for (let i = 0; i < n; i++) { tt += rnd(0.02, 0.12); const s = S.noise(); const f = S.filt('highpass', rnd(1800, 5000), 0.7); const g = S.gain(); s.connect(f); f.connect(g); g.connect(out); S.env(g, tt, 0.0008, rnd(0.2, 0.9), rnd(0.008, 0.03)); s.start(tt); s.stop(tt + 0.05); }
    const b = S.noise(S.brown); const bf = S.filt('lowpass', 500, 0.7); const bg = S.gain(); b.connect(bf); bf.connect(bg); bg.connect(out); bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(0.12, t + 0.1); bg.gain.linearRampToValueAtTime(0.0001, tt + 0.1); b.start(t); b.stop(tt + 0.15);
    return tt - t + 0.2;
  },
  bubble(S, t, o) {
    const out = S.out({ pos: o.pos, vol: (o.vol || 1) * 0.6, verb: 0.3, ref: 1.5 }); if (!out) return;
    const n = 1 + Math.floor(rnd(0, 3)); let tt = t;
    for (let i = 0; i < n; i++) { tt += rnd(0.05, 0.25); const f0 = rnd(90, 180); const o2 = S.osc('sine', f0); const g = S.gain(); o2.connect(g); g.connect(out); o2.frequency.exponentialRampToValueAtTime(f0 * 2.6, tt + 0.07); S.env(g, tt, 0.004, 0.5, 0.07); o2.start(tt); o2.stop(tt + 0.1); }
    return tt - t + 0.15;
  },
  pant(S, t, o) {
    const out = S.out({ vol: (o.vol || 1) * 0.35 });
    for (const [dt, dur, f, a] of [[0, 0.28, 1500, 0.55], [0.34, 0.36, 1100, 0.8]]) { const n = S.noise(S.pink); const bp = S.filt('bandpass', f, 0.9); const g = S.gain(); n.connect(bp); bp.connect(g); g.connect(out); g.gain.setValueAtTime(0.0001, t + dt); g.gain.linearRampToValueAtTime(a, t + dt + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dt + dur); bp.frequency.setValueAtTime(f, t + dt); bp.frequency.linearRampToValueAtTime(f * 0.8, t + dt + dur); n.start(t + dt); n.stop(t + dt + dur + 0.02); }
    return 0.75;
  },
  footBehind(S, t, o) { for (let i = 0; i < 5; i++) { const k = i / 4; SFX.step(S, t + i * 0.55, { surf: 'stone', vol: 0.5 + k * 0.4 }); } return 3; },
  rumble(S, t) { const out = S.out({ bus: 'amb', vol: 0.8, verb: 0.5 }); const n = S.noise(S.brown); const f = S.filt('lowpass', 120); const g = S.gain(); n.connect(f); f.connect(g); g.connect(out); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.9, t + 2); g.gain.linearRampToValueAtTime(0.0001, t + 5); n.start(t); n.stop(t + 5.1); return 5; },
  uiHover(S, t) { const out = S.out({ bus: 'ui', vol: 0.12 }); const s = S.osc('sine', 1900); const g = S.gain(); s.connect(g); g.connect(out); S.env(g, t, 0.002, 0.5, 0.04); s.start(t); s.stop(t + 0.06); return 0.06; },
  uiClick(S, t) { const out = S.out({ bus: 'ui', vol: 0.3, verb: 0.3 }); const s = S.osc('triangle', 330); const g = S.gain(); s.connect(g); g.connect(out); s.frequency.exponentialRampToValueAtTime(220, t + 0.15); S.env(g, t, 0.003, 0.6, 0.18); s.start(t); s.stop(t + 0.2); SFX.click(S, t, {}); return 0.25; },
  uiBack(S, t) { const out = S.out({ bus: 'ui', vol: 0.25 }); const s = S.osc('triangle', 260); const g = S.gain(); s.connect(g); g.connect(out); s.frequency.exponentialRampToValueAtTime(140, t + 0.18); S.env(g, t, 0.003, 0.6, 0.2); s.start(t); s.stop(t + 0.22); return 0.25; },
  descend(S, t) { for (let i = 0; i < 6; i++) SFX.step(S, t + i * 0.42, { surf: 'stone', vol: 0.8 - i * 0.12 }); SFX.rumble(S, t + 0.5); return 5; },
};

/* ---------------------------------------------------------------------
   Ambience — per-zone drones and room tone
--------------------------------------------------------------------- */
const Amb = {
  nodes: null, zone: -1,
  init() { },
  setZone(z) {
    if (!Sfx.ok || z === this.zone) return; this.zone = z;
    const S = Sfx, c = S.ctx, t = c.currentTime;
    if (this.nodes) { const old = this.nodes; old.g.gain.setTargetAtTime(0.0001, t, 1.2); setTimeout(() => old.stop.forEach(n => { try { n.stop(); } catch (e) { } }), 5000); }
    if (z < 0) { this.nodes = null; return; }
    const g = S.gain(0.0001); g.connect(S.bus.amb); g.gain.setTargetAtTime(1, t, 2);
    const stop = [];
    const chords = [[55, 82.41, 110.6], [43.65, 65.4, 92.5], [36.7, 55, 77.8], [32.7, 49, 69.3]][z] || [55, 82.4];
    const lp = S.filt('lowpass', 420, 0.8); const dg = S.gain(0.2); lp.connect(dg); dg.connect(g);
    chords.forEach((f, i) => { const o = S.osc(i ? 'triangle' : 'sine', f); const det = S.osc('sine', 0.05 + i * 0.03); const dgn = S.gain(f * 0.008); det.connect(dgn); dgn.connect(o.frequency); o.connect(lp); o.start(); det.start(); stop.push(o, det); });
    const lfo = S.osc('sine', 0.07); const lg = S.gain(180); lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); stop.push(lfo);
    const room = S.noise(S.brown); const rf = S.filt('lowpass', 220); const rg = S.gain(0.16); room.connect(rf); rf.connect(rg); rg.connect(g); room.start(); stop.push(room);
    const wind = S.noise(S.pink); const wf = S.filt('bandpass', 500, 1.2); const wg = S.gain(0.04); wind.connect(wf); wf.connect(wg); wg.connect(g); const wl = S.osc('sine', 0.05); const wlg = S.gain(250); wl.connect(wlg); wlg.connect(wf.frequency); wind.start(); wl.start(); stop.push(wind, wl);
    if (z === 2 || z === 3) { const b = S.noise(S.brown); const bf = S.filt('lowpass', 90, 6); const bg = S.gain(0.25); const am = S.osc('square', 2.3); const ag = S.gain(0.2); am.connect(ag); ag.connect(bg.gain); b.connect(bf); bf.connect(bg); bg.connect(g); b.start(); am.start(); stop.push(b, am); }
    this.nodes = { g, stop };
  },
  duck(v, time = 0.5) { if (this.nodes) this.nodes.g.gain.setTargetAtTime(v, Sfx.ctx.currentTime, time); }
};

/* ---------------------------------------------------------------------
   Music — step sequencer with adaptive layers
--------------------------------------------------------------------- */
const Music = {
  mode: 'none', next: 0, step: 0, chase: 0, chaseT: 0, boss: false, pad: null, mbT: 0,
  init() { },
  setMode(m) {
    if (!Sfx.ok || this.mode === m) return; this.mode = m; this.step = 0; this.next = Sfx.ctx.currentTime + 0.1;
    if (this.pad) { const p = this.pad; p.g.gain.setTargetAtTime(0.0001, Sfx.ctx.currentTime, 0.8); setTimeout(() => p.stop.forEach(n => { try { n.stop(); } catch (e) { } }), 4000); this.pad = null; }
    if (m === 'game' || m === 'boss') this.makePad();
  },
  makePad() {
    const S = Sfx; const g = S.gain(0.0001); g.connect(S.bus.music); const stop = [];
    const lp = S.filt('lowpass', 1200, 1); lp.connect(g);
    const trem = S.osc('sine', 11); const tg = S.gain(0.5); trem.connect(tg); const tremG = S.gain(0.5); tg.connect(tremG.gain); tremG.connect(lp); trem.start(); stop.push(trem);
    for (const f of [440, 466.2, 659.3, 698.5]) { const o = S.osc('sawtooth', f); const og = S.gain(0.05); o.connect(og); og.connect(tremG); o.start(); stop.push(o); }
    this.pad = { g, stop, lp };
  },
  tick(dt) {
    if (!Sfx.ok) return; const S = Sfx, c = S.ctx;
    // after a stall (hidden tab, long frame) don't fire the backlog of notes all at once
    if (this.next < c.currentTime - 0.2) this.next = c.currentTime + 0.05;
    if (this.mode === 'title') { while (this.next < c.currentTime + 0.3) { this.musicBox(this.next); } return; }
    if (this.mode === 'ending') { while (this.next < c.currentTime + 0.3) { this.musicBox(this.next, true); } return; }
    if (this.mode !== 'game' && this.mode !== 'boss') return;
    const target = this.mode === 'boss' ? 1 : this.chase; this.chaseT = damp(this.chaseT, target, target > this.chaseT ? 3 : 0.4, dt);
    if (this.pad) { this.pad.g.gain.setTargetAtTime(this.chaseT * 0.5 + 0.0001, c.currentTime, 0.3); this.pad.lp.frequency.setTargetAtTime(600 + this.chaseT * 1600, c.currentTime, 0.3); }
    const spb = 60 / (this.mode === 'boss' ? 150 : 138) / 2;
    while (this.next < c.currentTime + 0.25) {
      const t = this.next, s = this.step % 16, k = this.chaseT;
      if (k > 0.05) {
        const bassNotes = [55, 55, 58.27, 55, 55, 55, 51.91, 55];
        this.bass(t, bassNotes[(this.step >> 1) % 8], k * 0.5, spb * 0.9);
        if (s % 4 === 0) this.drum(t, k * (s % 8 === 0 ? 1 : 0.7));
        if (this.mode === 'boss' && (s === 3 || s === 11 || s === 14)) this.drum(t, k * 0.6, 120);
        if (s === 6 || s === 14) this.hat(t, k * 0.25);
      }
      this.next += spb; this.step++;
    }
  },
  bass(t, f, v, d) { const S = Sfx; const o = S.osc('sawtooth', f); const lp = S.filt('lowpass', 300, 4); const g = S.gain(); o.connect(lp); lp.connect(g); g.connect(S.bus.music); lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(140, t + d); S.env(g, t, 0.01, v, d); o.start(t); o.stop(t + d + 0.05); },
  drum(t, v, f = 70) { const S = Sfx; const o = S.osc('sine', f * 1.6); const g = S.gain(); o.connect(g); g.connect(S.bus.music); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.25); S.env(g, t, 0.003, v * 0.9, 0.3); o.start(t); o.stop(t + 0.35); const n = S.noise(S.brown); const f2 = S.filt('lowpass', 600); const g2 = S.gain(); n.connect(f2); f2.connect(g2); g2.connect(S.bus.music); S.env(g2, t, 0.002, v * 0.4, 0.12); n.start(t); n.stop(t + 0.15); const s2 = S.gain(v * 0.3); g.connect(s2); s2.connect(S.verbIn); },
  hat(t, v) { const S = Sfx; const n = S.noise(); const f = S.filt('highpass', 6000); const g = S.gain(); n.connect(f); f.connect(g); g.connect(S.bus.music); S.env(g, t, 0.001, v, 0.05); n.start(t); n.stop(t + 0.07); },
  // a winding-down music box (A minor with a flattened, wrong-sounding 2nd)
  MB: [[69, 1], [72, 1], [76, 1], [75, 1], [74, 2], [71, 1], [69, 1], [68, 2], [64, 2], [69, 1], [72, 1], [76, 1], [81, 2], [79, 1], [77, 1], [76, 3], [0, 1], [74, 1], [72, 1], [71, 1], [72, 1], [69, 3], [0, 2]],
  musicBox(t, warm = false) {
    const S = Sfx; const [n, len] = this.MB[this.step % this.MB.length]; this.step++;
    const slow = 1 + 0.12 * Math.sin(this.step * 0.13); const beat = (warm ? 0.5 : 0.42) * slow;
    if (n) {
      const f = 440 * Math.pow(2, (n - 69) / 12) * (1 + rnd(-0.004, 0.004));
      const out = S.gain(0.22); out.connect(S.bus.music); const snd = S.gain(0.5); out.connect(snd); snd.connect(S.verbIn);
      for (const [m, a, dcy] of [[1, 1, 1.6], [2.01, 0.35, 0.8], [4.03, 0.18, 0.4], [5.98, 0.06, 0.25]]) { const o = S.osc('sine', f * m); const g = S.gain(); o.connect(g); g.connect(out); S.env(g, t, 0.002, a, dcy); o.start(t); o.stop(t + dcy + 0.1); }
      if (this.step % 8 === 1) { const o = S.osc('triangle', f / 4); const g = S.gain(); o.connect(g); g.connect(out); S.env(g, t, 0.05, 0.4, 3); o.start(t); o.stop(t + 3.1); }
    }
    this.next = t + beat * len;
  }
};


export { Sfx, SFX_GAIN, CAPTIONS, SFX, Amb, Music };
