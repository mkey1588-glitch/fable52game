import { mulberry } from './config.js';
import { rr } from './engine.js';

function buildRig(ctx, initVol = 80) {
  const master = ctx.createGain(); master.gain.value = (initVol / 100) * 0.775;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 6; comp.ratio.value = 12; comp.attack.value = 0.001; comp.release.value = 0.14;
  const post = ctx.createGain(); post.gain.value = 1.15;
  const bus = ctx.createGain(), send = ctx.createGain(); send.gain.value = 0.24;
  const conv = ctx.createConvolver(), len = (ctx.sampleRate * 2.1) | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate), rn = mulberry(99);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let lp = 0;
    for (let i = 0; i < len; i++) { const x = (rn() * 2 - 1) * Math.pow(1 - i / len, 2.8) * Math.min(1, i / 300); lp += (x - lp) * 0.32; d[i] = lp * 1.6; }
  }
  conv.buffer = ir;
  bus.connect(master); bus.connect(send); send.connect(conv); conv.connect(master); master.connect(comp); comp.connect(post); post.connect(ctx.destination);
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = rn() * 2 - 1;
  return { ctx, bus, master, nb };
}

function nz(A, t, o, out) {
  const s = A.ctx.createBufferSource(); s.buffer = A.nb; s.loop = true;
  const f = A.ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f0, t);
  if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
  f.Q.value = o.q ?? 0.8;
  const g = A.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.peak, t + (o.att ?? 0.002)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, (o.off ?? Math.random()) * 1.5); s.stop(t + o.dur + 0.03);
}
function tn(A, t, o, out) {
  const s = A.ctx.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f0, t);
  if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
  const g = A.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.peak, t + (o.att ?? 0.002)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  s.connect(g); g.connect(out); s.start(t); s.stop(t + o.dur + 0.03);
}

export const SFX = {
  shot(A, t, o) { nz(A, t, { type: 'highpass', f0: 1400, dur: 0.07, peak: 0.8 }, o); nz(A, t, { f0: 420, f1: 180, q: 0.6, dur: 0.2, peak: 1.0 }, o); tn(A, t, { f0: 170, f1: 48, dur: 0.13, peak: 0.95 }, o);
    nz(A, t + 0.01, { type: 'lowpass', f0: 3200, f1: 600, dur: 0.42, peak: 0.13 }, o); tn(A, t, { type: 'square', f0: 2300, dur: 0.012, peak: 0.12 }, o); },
  shotSG(A, t, o) { nz(A, t, { type: 'lowpass', f0: 1800, f1: 110, dur: 0.34, peak: 1.35 }, o); tn(A, t, { f0: 135, f1: 36, dur: 0.22, peak: 1.2 }, o);
    nz(A, t, { type: 'highpass', f0: 2200, dur: 0.09, peak: 0.9 }, o); tn(A, t + 0.005, { type: 'sawtooth', f0: 1900, f1: 420, dur: 0.11, peak: 0.32 }, o);
    nz(A, t + 0.02, { type: 'bandpass', f0: 900, f1: 280, q: 0.7, dur: 0.48, peak: 0.25 }, o); },
  pump(A, t, o) { nz(A, t, { f0: 2100, f1: 1200, dur: 0.06, peak: 0.34 }, o); tn(A, t, { type: 'triangle', f0: 310, f1: 180, dur: 0.05, peak: 0.24 }, o);
    nz(A, t + 0.10, { f0: 1650, f1: 2600, dur: 0.065, peak: 0.38 }, o); tn(A, t + 0.10, { type: 'square', f0: 620, f1: 980, dur: 0.035, peak: 0.16 }, o); },
  shellLoad(A, t, o) { nz(A, t, { f0: 1800, dur: 0.04, peak: 0.28 }, o); tn(A, t + 0.015, { type: 'triangle', f0: 420, f1: 680, dur: 0.04, peak: 0.24 }, o); },
  swap(A, t, o) { nz(A, t, { f0: 900, f1: 1900, dur: 0.08, peak: 0.22 }, o); tn(A, t + 0.04, { type: 'triangle', f0: 540, f1: 820, dur: 0.04, peak: 0.15 }, o); },
  slide(A, t, o) { nz(A, t, { type: 'lowpass', f0: 780, f1: 220, dur: 0.28, peak: 0.42 }, o); nz(A, t + 0.02, { f0: 2200, f1: 900, dur: 0.22, peak: 0.16 }, o); },
  dry(A, t, o) { tn(A, t, { type: 'square', f0: 1800, f1: 900, dur: 0.02, peak: 0.16 }, o); nz(A, t, { f0: 3000, dur: 0.025, peak: 0.15 }, o); },
  magout(A, t, o) { nz(A, t, { f0: 1700, dur: 0.05, peak: 0.3 }, o); tn(A, t, { type: 'triangle', f0: 320, f1: 170, dur: 0.07, peak: 0.25 }, o); nz(A, t + 0.06, { f0: 700, dur: 0.09, peak: 0.12 }, o); },
  magin(A, t, o) { nz(A, t, { f0: 950, dur: 0.06, peak: 0.32 }, o); tn(A, t + 0.02, { type: 'triangle', f0: 240, f1: 420, dur: 0.05, peak: 0.3 }, o); tn(A, t + 0.05, { type: 'square', f0: 1500, dur: 0.012, peak: 0.14 }, o); },
  bolt(A, t, o) { nz(A, t, { f0: 2400, dur: 0.035, peak: 0.32 }, o); tn(A, t, { type: 'square', f0: 900, f1: 500, dur: 0.03, peak: 0.14 }, o); nz(A, t + 0.09, { f0: 1500, dur: 0.05, peak: 0.36 }, o); tn(A, t + 0.09, { type: 'triangle', f0: 380, f1: 200, dur: 0.05, peak: 0.3 }, o); },
  shell(A, t, o) { tn(A, t, { f0: 5200, f1: 4700, dur: 0.08, peak: 0.07 }, o); tn(A, t + 0.001, { f0: 7300, f1: 6900, dur: 0.05, peak: 0.04 }, o); tn(A, t + 0.11, { f0: 5600, f1: 5000, dur: 0.05, peak: 0.035 }, o); },
  step(A, t, o) { nz(A, t, { type: 'lowpass', f0: 520, f1: 160, dur: 0.1, peak: 0.34 }, o); nz(A, t + 0.005, { f0: 2400, q: 0.5, dur: 0.09, peak: 0.06 }, o); tn(A, t, { f0: 90, f1: 55, dur: 0.07, peak: 0.22 }, o); },
  land(A, t, o) { nz(A, t, { type: 'lowpass', f0: 600, f1: 120, dur: 0.2, peak: 0.6 }, o); tn(A, t, { f0: 100, f1: 42, dur: 0.16, peak: 0.55 }, o); },
  hit(A, t, o) { tn(A, t, { type: 'triangle', f0: 2100, f1: 1700, dur: 0.045, peak: 0.22 }, o); tn(A, t, { f0: 3150, dur: 0.03, peak: 0.1 }, o); },
  kill(A, t, o) { tn(A, t, { type: 'triangle', f0: 1300, dur: 0.07, peak: 0.2 }, o); tn(A, t + 0.07, { type: 'triangle', f0: 1950, dur: 0.14, peak: 0.22 }, o); },
  impact(A, t, o) { nz(A, t, { f0: 2800, q: 0.6, dur: 0.06, peak: 0.5 }, o); tn(A, t, { type: 'triangle', f0: 800, f1: 260, dur: 0.05, peak: 0.3 }, o); nz(A, t + 0.02, { type: 'lowpass', f0: 900, dur: 0.12, peak: 0.12 }, o); },
  clang(A, t, o) { tn(A, t, { type: 'square', f0: 1450, f1: 1380, dur: 0.11, peak: 0.18 }, o); tn(A, t, { type: 'triangle', f0: 2230, f1: 2100, dur: 0.16, peak: 0.16 }, o); nz(A, t, { f0: 3600, dur: 0.04, peak: 0.4 }, o); },
  shieldHit(A, t, o) { tn(A, t, { type: 'sine', f0: 1850, f1: 620, dur: 0.14, peak: 0.26 }, o); nz(A, t, { type: 'bandpass', f0: 3400, q: 2, dur: 0.08, peak: 0.22 }, o); },
  shieldBreak(A, t, o) { nz(A, t, { type: 'highpass', f0: 1200, dur: 0.45, peak: 0.85 }, o); tn(A, t, { type: 'sawtooth', f0: 1600, f1: 95, dur: 0.55, peak: 0.65 }, o); },
  emp(A, t, o) { tn(A, t, { type: 'sawtooth', f0: 2600, f1: 340, dur: 0.16, peak: 0.24 }, o); nz(A, t, { type: 'highpass', f0: 3200, dur: 0.09, peak: 0.3 }, o); },
  tankPop(A, t, o) { nz(A, t, { type: 'bandpass', f0: 1400, f1: 260, q: 0.6, dur: 0.85, peak: 1.0 }, o); tn(A, t, { f0: 190, f1: 38, dur: 0.5, peak: 0.9 }, o); tn(A, t + 0.04, { type: 'sawtooth', f0: 2200, f1: 420, dur: 0.32, peak: 0.35 }, o); },
  modPick(A, t, o) { [440, 660, 880].forEach((f, k) => tn(A, t + k * 0.07, { type: 'triangle', f0: f, dur: 0.28, peak: 0.2, att: 0.008 }, o)); },
  charge(A, t, o) { tn(A, t, { type: 'sawtooth', f0: 220, f1: 1500, dur: 0.7, peak: 0.1, att: 0.5 }, o); tn(A, t, { f0: 440, f1: 3000, dur: 0.7, peak: 0.08, att: 0.55 }, o); },
  bcharge(A, t, o) { tn(A, t, { type: 'sawtooth', f0: 150, f1: 780, dur: 0.36, peak: 0.26, att: 0.04 }, o); nz(A, t, { f0: 650, f1: 1800, dur: 0.3, peak: 0.22 }, o); },
  bprime(A, t, o) { for (let k = 0; k < 4; k++) tn(A, t + k * 0.13, { type: 'square', f0: 880 + k * 240, dur: 0.08, peak: 0.22, att: 0.005 }, o); },
  door(A, t, o) { nz(A, t, { type: 'lowpass', f0: 320, f1: 95, dur: 1.8, peak: 0.85, att: 0.08 }, o); nz(A, t, { type: 'highpass', f0: 2200, dur: 0.35, peak: 0.35 }, o);
    tn(A, t, { type: 'sawtooth', f0: 68, f1: 42, dur: 1.6, peak: 0.45, att: 0.1 }, o); tn(A, t + 0.15, { type: 'triangle', f0: 520, f1: 780, dur: 0.35, peak: 0.2 }, o); },
  plasma(A, t, o) { tn(A, t, { type: 'sawtooth', f0: 1100, f1: 150, dur: 0.26, peak: 0.34 }, o); nz(A, t, { f0: 1900, f1: 500, q: 1.5, dur: 0.22, peak: 0.4 }, o); tn(A, t, { f0: 200, f1: 70, dur: 0.18, peak: 0.4 }, o); },
  explode(A, t, o) { nz(A, t, { type: 'lowpass', f0: 1400, f1: 70, dur: 1.1, peak: 1.3 }, o); tn(A, t, { f0: 95, f1: 28, dur: 0.7, peak: 1.2 }, o); nz(A, t, { type: 'highpass', f0: 1800, dur: 0.16, peak: 0.5 }, o); nz(A, t + 0.08, { f0: 500, f1: 200, q: 0.5, dur: 0.8, peak: 0.35 }, o); },
  hurt(A, t, o) { nz(A, t, { type: 'lowpass', f0: 700, f1: 200, dur: 0.2, peak: 0.6 }, o); tn(A, t, { type: 'sawtooth', f0: 150, f1: 70, dur: 0.22, peak: 0.32 }, o); },
  alarm(A, t, o) { for (let k = 0; k < 3; k++) { tn(A, t + k * 0.3, { type: 'square', f0: 620, dur: 0.14, peak: 0.09, att: 0.01 }, o); tn(A, t + k * 0.3 + 0.14, { type: 'square', f0: 465, dur: 0.14, peak: 0.09, att: 0.01 }, o); } },
  clear(A, t, o) { [392, 523, 659, 784].forEach((f, k) => { tn(A, t + k * 0.11, { type: 'triangle', f0: f, dur: 0.5, peak: 0.16, att: 0.01 }, o); tn(A, t + k * 0.11, { f0: f * 2, dur: 0.4, peak: 0.05, att: 0.01 }, o); }); },
};

function startAmb(A, dur) {
  const c = A.ctx, t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55, t + (dur ? 0.3 : 2.5)); g.connect(A.bus);
  const mk = (type, f, q, gain) => {
    const s = c.createBufferSource(); s.buffer = A.nb; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const gg = c.createGain(); gg.gain.value = gain; s.connect(fl); fl.connect(gg); gg.connect(g); s.start(t); return gg;
  };
  mk('lowpass', 95, 0.7, 0.55); const fanG = mk('bandpass', 230, 1.1, 0.12); mk('highpass', 3500, 0.5, 0.008);
  const lfo = c.createOscillator(); lfo.frequency.value = 1.19; const lg = c.createGain(); lg.gain.value = 0.05; lfo.connect(lg); lg.connect(fanG.gain); lfo.start(t);
  for (const [f, v] of [[50, 0.05], [100, 0.022], [150, 0.008]]) { const o = c.createOscillator(); o.frequency.value = f; const gg = c.createGain(); gg.gain.value = v; o.connect(gg); gg.connect(g); o.start(t); }
  return g;
}

const VOL = { step: 1.9, dry: 2.2, shell: 1.7, hit: 1.9, impact: 1.4, clang: 1.5, magout: 1.7, magin: 1.4, hurt: 1.5, land: 1.3, alarm: 1.4, kill: 1.2, pump: 1.5, shellLoad: 1.5 };
export const audioState = { AU: null, muted: false, vol: 80 };

export function syncAudioGain(isPaused = false) {
  const { AU, muted, vol } = audioState;
  const gain = (muted || vol <= 0) ? 0 : (vol / 100) * 0.775;
  if (AU) {
    AU.master.gain.value = gain;
    AU.bus.gain.value = isPaused ? 0.14 : 1.0;
  }
}

export function initAudio(isPaused = false) {
  if (audioState.AU) {
    if (audioState.AU.ctx.state === 'suspended') audioState.AU.ctx.resume();
    syncAudioGain(isPaused);
    return;
  }
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    audioState.AU = buildRig(ctx, audioState.vol);
    audioState.AU.amb = startAmb(audioState.AU);
    syncAudioGain(isPaused);
  } catch (e) {
    audioState.AU = null;
  }
}

export function suspendAudio() {
  if (audioState.AU && audioState.AU.ctx.state === 'running') audioState.AU.ctx.suspend();
}
export function resumeAudio() {
  if (audioState.AU && !audioState.muted && audioState.vol > 0 && audioState.AU.ctx.state === 'suspended') audioState.AU.ctx.resume();
}

export function play(name, pos = null, vol = 1) {
  const { AU, muted } = audioState;
  if (!AU || muted || audioState.vol <= 0 || !SFX[name]) return;
  vol *= VOL[name] || 1;
  const c = AU.ctx, t = c.currentTime + 0.001;
  let out = AU.bus;
  if (pos || vol !== 1) {
    const g = c.createGain(); g.gain.value = vol;
    if (pos) {
      const p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 4; p.rolloffFactor = 1.1;
      p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z;
      g.connect(p); p.connect(AU.bus);
    } else g.connect(AU.bus);
    out = g;
  }
  SFX[name](AU, t, out);
}

// Phase 1.6 Fix: Always create continuous hum nodes if AU exists (master gain handles mute/unmute seamlessly)
export function createDroneHum() {
  const { AU } = audioState;
  if (!AU) return null;
  const c = AU.ctx, o1 = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), gg = c.createGain(), p = c.createPanner();
  o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = rr(88, 104); o2.frequency.value = o1.frequency.value * 2.02;
  f.type = 'lowpass'; f.frequency.value = 700; gg.gain.value = 0.0001; gg.gain.linearRampToValueAtTime(0.085, c.currentTime + 0.6);
  p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 2.5; p.rolloffFactor = 1.4;
  o1.connect(f); o2.connect(f); f.connect(gg); gg.connect(p); p.connect(AU.bus);
  o1.start(); o2.start();
  return { o1, o2, gg, p };
}

export function createGroundHum(baseFreq = 68) {
  const { AU } = audioState;
  if (!AU) return null;
  const c = AU.ctx, o1 = c.createOscillator(), f = c.createBiquadFilter(), gg = c.createGain(), p = c.createPanner();
  o1.type = 'sawtooth'; o1.frequency.value = baseFreq + rr(-4, 4);
  f.type = 'bandpass'; f.frequency.value = 340; gg.gain.value = 0.0001; gg.gain.linearRampToValueAtTime(0.075, c.currentTime + 0.4);
  p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 2.5; p.rolloffFactor = 1.3;
  o1.connect(f); f.connect(gg); gg.connect(p); p.connect(AU.bus);
  o1.start();
  return { o1, gg, p };
}

export function killHum(e) {
  if (e && e.hum) {
    try {
      e.hum.gg.gain.cancelScheduledValues(0); e.hum.gg.gain.value = 0;
      e.hum.o1.stop(); if (e.hum.o2) e.hum.o2.stop();
    } catch (err) {}
    e.hum = null;
  }
}

export function updateListener(camera, fwdVec) {
  const { AU } = audioState;
  if (!AU) return;
  const l = AU.ctx.listener, cp = camera.position;
  fwdVec.set(0, 0, -1).applyQuaternion(camera.quaternion);
  if (l.positionX) {
    l.positionX.value = cp.x; l.positionY.value = cp.y; l.positionZ.value = cp.z;
    l.forwardX.value = fwdVec.x; l.forwardY.value = fwdVec.y; l.forwardZ.value = fwdVec.z;
    l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0;
  } else {
    l.setPosition(cp.x, cp.y, cp.z); l.setOrientation(fwdVec.x, fwdVec.y, fwdVec.z, 0, 1, 0);
  }
}

export async function audioTest() {
  const res = {}, sr = 44100;
  const stat = (buf, name) => {
    let peak = 0, clip = 0, sq = 0, first = -1, lastS = 0, maxGap = 0, gap = 0;
    const n = buf.length;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) {
        const a = Math.abs(d[i]); if (a > peak) peak = a; if (a >= 0.999) clip++; sq += d[i] * d[i];
        if (c === 0) { if (a > 0.002) { if (first < 0) first = i; lastS = i; if (gap > maxGap && first >= 0) maxGap = gap; gap = 0; } else if (first >= 0) gap++; }
      }
    }
    res[name] = { peak: +peak.toFixed(3), clipped: clip, rms: +Math.sqrt(sq / (n * buf.numberOfChannels)).toFixed(4), onsetMs: first < 0 ? null : +(first / sr * 1000).toFixed(1), tailMs: +(lastS / sr * 1000).toFixed(0), maxInnerGapMs: +(maxGap / sr * 1000).toFixed(0) };
  };
  for (const k of Object.keys(SFX)) {
    const oc = new OfflineAudioContext(2, sr * 2.5, sr), A = buildRig(oc, 80), g = oc.createGain();
    g.gain.value = VOL[k] || 1; g.connect(A.bus); SFX[k](A, 0.02, g); stat(await oc.startRendering(), k);
  }
  return res;
}
