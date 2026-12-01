/* 50-sound.js : the whole soundtrack, synthesized live with the Web Audio API.
   No samples, no files: oscillators, noise buffers filled here, envelopes, filters, one convolver
   whose impulse is generated here. Every timing is read from PEL.T / PEL.CUTS / PEL.ride / PEL.gust.

   PEL.sound.create(ac, dest) -> { schedule(t0, t1, offset), stop() }
     continuous beds (sea, foam, wind, grass, room, tyres, chain) are built once and automated per window;
     one-shot voices are built only in the window they start in (or, after a seek, joined mid-sound).
   Debug: ?solo=music|amb|far|foley|bell|tick   ?mute=amb,foley   (shoot.mjs --query solo=music)

   The theme (D major, 3/4, quarter = 72):  | A4 - B4 | A4 F#4 - | E4 F#4 A4 | D4 - - | A4 - (B4) | D5 C#5 - | ... D5
   Dawn: three notes of it, unanswered. Road: stated once, cut by the bell after "A4 -". Contact: one held A4.
   Scarf: a fragment. Gate: an uneasy low pad that turns to G as he turns. Final: the interrupted phrase
   finished (A4 B4 D5 C#5 -> D5), full texture on the cut, out of the way for the last second. */
'use strict';
(function () {
  const { clamp, lerp, smooth, rng, h2, n1 } = PEL;
  const T = PEL.T, C = PEL.CUTS, R = PEL.ride, DUR = PEL.DUR, TAU = Math.PI * 2;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const shotI = t => PEL.shotAt(t).i;
  const S = id => (PEL.STAGE && PEL.STAGE[id]) || {};
  const panX = x => clamp((x - PEL.W / 2) / (PEL.W / 2), -1, 1) * .85;
  // the world settles to a low bed of sea and air under the last second (the ticks sit in it), and only
  // closes in the last few hundredths, with the final tick's tail
  // ...and closes to silence a little before the last sample, after the last tick has rung out
  const endFade = t => 1 - .6 * smooth(DUR - 2.6, DUR - 1.0, t) - .4 * smooth(DUR - .9, DUR - .12, t);
  const MUSIC_END = DUR - 1.0;
  const VMAX = R.speed(C[6]);                                       // cruising speed, for normalising
  function per(t, a) {
    const i = shotI(t), c = C[i];
    // the coast pre-laps under the end of s05 (from his hand letting go) and s06 opens at that same level, growing
    // to its own over its first two seconds: no step at the cut
    if (i === 4 && t > T.brush[2]) return lerp(a[4], lerp(a[4], a[5], COAST0), smooth(T.brush[2], C[5], t));
    if (i === 5 && t < c + COASTIN) return lerp(lerp(a[4], a[5], COAST0), a[5], smooth(c, c + COASTIN, t));
    return (i > 0 && t < c + .04) ? lerp(a[i - 1], a[i], (t - c) / .04) : a[i];
  }
  // the road, shaped: the wide breathes (music sparse, world forward), the wheels shot is mechanical detail,
  // and in s08 the music all but stops, and the world goes quiet round him, each time he looks at them
  function looks(t) {
    const s8 = (PEL.STAGE && PEL.STAGE.s08) || {}, w = [];
    if (s8.circler) w.push([s8.circler.passT - 1.0, s8.circler.passT + 1.0]);
    if (s8.carrier) w.push([s8.carrier.passT - 1.15, s8.carrier.passT + 1.0]);
    let v = 0; for (const [a, b] of w) v = Math.max(v, smooth(a - .25, a + .2, t) * (1 - smooth(b - .2, b + .3, t)));
    return v * (t >= C[7] && t < C[8] ? 1 : 0);
  }
  const COAST0 = .55, COASTIN = 2.0;
  const coastGrow = t => shotI(t) === 5 ? lerp(COAST0, 1, smooth(C[5], C[5] + COASTIN, t)) : 1;
  // the road: the theme stands clear over the world; the wheels shot ducks the world for the mechanics;
  // in s08 the music thins (but its line keeps going) and the world quietens each time he looks
  const musicRide = t => { const i = shotI(t); return i === 5 ? .9 : i === 6 ? .65 * lerp(1, .3, smooth(T.pedalOn[0][1], T.pedalOn[0][1] + .2, t) * (1 - smooth(T.pedalOn[1][0] - .1, T.pedalOn[1][0] + .2, t))) : i === 7 ? lerp(.8, .4, looks(t)) : 1; };   // s07: the coast is the mechanics' moment
  const worldRide = t => { const i = shotI(t); return i === 5 ? lerp(1, .6, smooth(C[5], C[5] + COASTIN, t)) : i === 6 ? .28 * lerp(1, .45, 1 - R.pedalling(t)) : i === 7 ? lerp(.6, .35, looks(t)) : 1; };
  const tyreRide = t => { const i = shotI(t); return i === 5 ? .5 : i === 6 ? .3 * lerp(1, .4, 1 - R.pedalling(t)) : i === 7 ? .5 : 1; };   // tyres under the tune on the road
  const roadI = t => { const i = shotI(t); return i >= 5 && i <= 7; };

  /* ---------- the sea: irregular washes, a rumble that builds and a hiss that retreats ---------- */
  function waves(seed) { const r = rng(seed), w = []; let x = -5 - r() * 3; while (x < DUR + 6) { x += 4.6 + r() * 4.2; w.push([x, .55 + .45 * r()]); } return w; }
  const WAVES = [waves(5101), waves(5207)];
  function swell(t, s) { let v = .32; for (const [w, h] of WAVES[s]) { const x = t - w; if (x < -5 || x > 10) continue; v += .68 * h * (x < 0 ? Math.exp(-(x * x) / 2.4) : Math.exp(-x / 2.6)); } return Math.min(v, 1.5); }
  function foam(t, s) { let v = 0; for (const [w, h] of WAVES[s]) { const x = t - w - .18; if (x <= 0 || x > 8) continue; v += h * (1 - Math.exp(-x / .14)) * Math.exp(-x / 1.5); } return Math.min(v, 1); }

  /* ---------- per-shot levels (index = shot number - 1) ---------- */
  const SEA   = [.30, .08, .10, .10, .14, .42, .40, .45, .36, .28, .24, .20, .12, .09, .15, .26, .40, .62];
  const SEALP = [420, 240, 230, 380, 360, 650, 600, 620, 560, 520, 520, 560, 560, 420, 600, 540, 600, 720];
  const WIND  = [.30, .06, .06, .25, .20, .65, .70, .55, .50, .45, .45, .40, .30, .30, .30, .30, .50, .60];
  const GRASS = [.08, 0, 0, .08, .04, .55, .75, .45, .40, .30, .35, .30, .30, .25, .28, .15, .40, .60];
  const ROOM  = [0, .55, .65, .25, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const PROX  = [0, 0, 0, .8, .3, 1.05, .7, .6, .6, .2, .8, .45, .75, .4, .4, .4, .75, 1.2];   // how close we are to his bicycle

  // where a world-x point is on screen at film time t, through the shot's own camera (falls back to world x)
  function screenX(id, t, wx) {
    const cf = PEL.cam && PEL.cam[id], sh = PEL.SHOTS.find(s => s.id === id);
    if (!cf || !sh) return wx;
    try { const ts = t - sh.t0, f = { t, ts, tq: t, tsq: ts, sh, u: ts / (sh.t1 - sh.t0) }, c = cf(f), z = c.z || 1; return (wx - c.x) * z + PEL.W / 2; } catch (e) { return wx; }
  }
  function heroX(t) {
    const i = shotI(t), id = PEL.SHOTS[i].id, st = S(id);
    switch (i) {
      case 3: case 5: case 8: return st.bikeX ? screenX(id, t, st.bikeX(t)) : 960;
      case 6: case 7: case 10: return st.bikeScreenX || 800;
      case 9: return -500;                                         // off screen left, still coming
      case 12: return st.bike ? st.bike[0] : 700;
      case 16: return 520;
      case 17: return st.path ? st.path(st.heroU(t))[0] : 600;
      default: return 820;
    }
  }
  function heroProx(t) { let p = per(t, PROX) * lerp(1, .6, looks(t)) * coastGrow(t); if (shotI(t) === 17) { const s = S('s18'); if (s.path) p *= Math.sqrt(s.path(s.heroU(t))[2] / 1.6); } return p * endFade(t); }
  const gustC = t => PEL.gust(t, PEL.W / 2);

  PEL.sound = { create };

  function create(ac, dest) {
    const SR = ac.sampleRate;
    const Q = (typeof location !== 'undefined' && location.search) ? new URLSearchParams(location.search) : null;
    const SOLO = Q && Q.get('solo'), MUTE = Q && Q.get('mute') ? Q.get('mute').split(',') : [];

    /* ---------- buffers, filled here ---------- */
    function buf(sec, ch, fill) { const n = Math.ceil(sec * SR), b = ac.createBuffer(ch, n, SR); for (let c = 0; c < ch; c++) fill(b.getChannelData(c), c); return b; }
    function norm(d, rms) { let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; const k = rms / Math.sqrt(s / d.length + 1e-12); for (let i = 0; i < d.length; i++) d[i] *= k; }
    function loopNoise(sec, seed, kind) {
      return buf(sec, 1, d => {
        const L = d.length, X = Math.floor(.15 * SR), r = rng(seed), a = new Float32Array(L + X);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, br = 0;
        for (let i = 0; i < L + X; i++) {
          const w = r() * 2 - 1;
          if (kind === 'white') a[i] = w;
          else if (kind === 'pink') { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; a[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362; b6 = w * .115926; }
          else { br = (br + .02 * w) / 1.02; a[i] = br; }
        }
        for (let i = 0; i < X; i++) { const u = i / X; a[i] = a[i] * u + a[L + i] * (1 - u); }     // seamless loop
        for (let i = 0; i < L; i++) d[i] = a[i];
        norm(d, .25);
      });
    }
    const WH = loopNoise(3.1, 11, 'white'), PK = loopNoise(4.3, 12, 'pink'), PK2 = loopNoise(3.7, 13, 'pink'), BR = loopNoise(4.1, 14, 'brown');
    const CRK = buf(3.3, 1, d => {                                  // gravel: sparse little grains
      const r = rng(733);
      for (let i = 0; i < d.length; i++) if (r() < 420 / SR) {
        const a = Math.pow(r(), 2.2) * (r() < .5 ? -1 : 1), len = Math.floor((.0006 + r() * .0028) * SR), tau = len * .35;
        for (let j = 0; j < len && i + j < d.length; j++) d[i + j] += a * (r() * 2 - 1) * Math.exp(-j / tau);
      }
      norm(d, .25);
      for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] / .65) * .65;   // cap the rare huge grain: crackle, not spikes
    });
    const MOD = buf(5, 1, d => {                                    // smooth random 0.15..1, for rustle flutter
      const r = rng(91), n = 65, p = []; for (let i = 0; i < n; i++) p.push(.15 + .85 * Math.pow(r(), .7)); p.push(p[0]);
      const st = d.length / n; for (let i = 0; i < d.length; i++) { const x = i / st, k = Math.floor(x), f = x - k, u = f * f * (3 - 2 * f); d[i] = lerp(p[k], p[k + 1], u); }
    });
    const CLICK = [0, 1, 2].map(v => buf(.014, 1, d => {            // freewheel pawl
      const r = rng(300 + v), f1 = 2300 + v * 260, f2 = 3700 - v * 200;
      for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = (r() * 2 - 1) * Math.exp(-t / .0007) * .7 + Math.sin(TAU * f1 * t) * Math.exp(-t / .0022) * .5 + Math.sin(TAU * f2 * t) * Math.exp(-t / .0011) * .25 + Math.sin(TAU * (5900 + v * 410) * t) * Math.exp(-t / .0007) * .05; }
    }));
    const LAST_RING = buf(.42, 1, d => {                            // the watch case, ringing after the last tick
      for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = (Math.sin(TAU * 1660 * t) * .5 * Math.exp(-t / .09) + Math.sin(TAU * 3372 * t) * .2 * Math.exp(-t / .05) + Math.sin(TAU * 5210 * t) * .07 * Math.exp(-t / .03)) * Math.min(1, t / .002); }
    });
    const TICK = [0, 1].map(v => buf(.05, 1, d => {                 // the stopwatch: dry escapement tick / tock
      const r = rng(500 + v), fb = v ? 1520 : 1660;
      for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = (r() * 2 - 1) * Math.exp(-t / .0005) * .45 + Math.sin(TAU * fb * 3.71 * t) * Math.exp(-t / .0012) * .14 + Math.sin(TAU * fb * t) * Math.exp(-t / .005) * .5 + Math.sin(TAU * fb * 2.03 * t) * Math.exp(-t / .0025) * .16 + Math.sin(TAU * 610 * t) * Math.exp(-t / .009) * .35; }
    }));
    const IR = buf(2.8, 2, (d, c) => {                              // soft room/air: darkening noise tail
      const r = rng(400 + c); let lp = 0;
      for (let i = 0; i < d.length; i++) { const t = i / SR; const a = 1 - Math.min(.975, .3 + t * .4); lp += a * ((r() * 2 - 1) - lp); d[i] = t < .014 ? 0 : lp * Math.exp(-t / .5) * Math.min(1, (t - .014) / .02); }
    });

    /* ---------- graph ---------- */
    function biq(type, f, q, g) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; if (g != null) b.gain.value = g; return b; }
    function gain(v) { const g = ac.createGain(); g.gain.value = v == null ? 0 : v; return g; }
    function panner(p, to) { const s = ac.createStereoPanner(); s.pan.value = clamp(p, -1, 1); s.connect(to); return s; }
    const sum = gain(1), master = gain(1);
    const hp = biq('highpass', 32, .7), shelf = biq('highshelf', 7000, null, -1.5), comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 2.5; comp.attack.value = .008; comp.release.value = .3;
    sum.connect(hp); hp.connect(shelf); shelf.connect(comp); comp.connect(master); master.connect(dest);
    const verbIn = gain(1), conv = ac.createConvolver(); conv.buffer = IR;
    const vhp = biq('highpass', 160, .5), vlp = biq('lowpass', 2400, .5), vout = gain(.9);
    verbIn.connect(conv); conv.connect(vhp); vhp.connect(vlp); vlp.connect(vout); vout.connect(sum);
    const G = {};
    // the score has its own reverb return, so the bell can cut it off clean (no tail under the fall)
    const mVerbIn = gain(1), mConv = ac.createConvolver(); mConv.buffer = IR;
    const mvhp = biq('highpass', 160, .5), mvlp = biq('lowpass', 2400, .5), mVerbOut = gain(.9);
    mVerbIn.connect(mConv); mConv.connect(mvhp); mvhp.connect(mvlp); mvlp.connect(mVerbOut); mVerbOut.connect(sum);
    function group(name, lvl, send) { const on = (!SOLO || SOLO === name) && MUTE.indexOf(name) < 0, g = gain(on ? lvl : 0), s = gain(send); g.connect(sum); g.connect(s); s.connect(name === 'music' ? mVerbIn : verbIn); G[name] = g; }
    group('amb', 1.4, .1); group('far', 1, .75); group('foley', 1.6, .1); group('bell', .34, .5); group('music', .4, .32); group('tick', .6, 0);
    const heroIn = gain(0), heroP = ac.createStereoPanner(); heroIn.connect(heroP); heroP.connect(G.foley);
    // shaping buses: the score and the world are ridden by the story (see musicRide / worldRide)
    const MUS = gain(1), AMB = gain(1); MUS.connect(G.music); AMB.connect(G.amb);

    /* ---------- one-shot plumbing ---------- */
    const live = new Set();
    function own(n) { live.add(n); n.onended = () => { live.delete(n); try { n.disconnect(); } catch (e) { /* gone */ } }; return n; }
    function noise(b, from, end, off, seed) { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.start(from + off, h2(seed | 0, 3) * (b.duration - .02)); s.stop(end + off); return own(s); }
    function osc(type, f, from, end, off) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.start(from + off); o.stop(end + off); return own(o); }
    function envAt(p, x) {
      if (x <= p[0][0]) return p[0][1];
      for (let i = 1; i < p.length; i++) { const b = p[i], a = p[i - 1]; if (x < b[0]) { const u = (x - a[0]) / (b[0] - a[0]); if (b[2] === 'h') return a[1]; if (b[2] === 'e' && a[1] > 0 && b[1] > 0) return a[1] * Math.pow(b[1] / a[1], u); return lerp(a[1], b[1], u); } }
      return p[p.length - 1][1];
    }
    function ramp(param, p, off) { if (p[2] === 'e') param.exponentialRampToValueAtTime(Math.max(p[1], 1e-5), p[0] + off); else if (p[2] === 'h') param.setValueAtTime(p[1], p[0] + off); else param.linearRampToValueAtTime(p[1], p[0] + off); }
    function env(param, p, from, off) {            // piecewise envelope in film time; joins mid-way after a seek
      if (from > p[0][0] + 1e-6) { param.setValueAtTime(Math.max(1e-5, envAt(p, from)), from + off); for (const q of p) if (q[0] > from + 1e-6) ramp(param, q, off); }
      else { param.setValueAtTime(p[0][1], p[0][0] + off); for (let i = 1; i < p.length; i++) ramp(param, p[i], off); }
    }
    function curve(param, f, s0, s1, from, off, rate) {   // param follows f(filmTime) over [s0, s1]
      const a = Math.max(s0, from); if (s1 - a < .02) return;
      const n = Math.max(2, Math.ceil((s1 - a) * (rate || 120)) + 1), arr = new Float32Array(n);
      for (let i = 0; i < n; i++) arr[i] = f(a + (s1 - a) * i / (n - 1));
      param.value = arr[0]; param.setValueCurveAtTime(arr, a + off, s1 - a);
    }
    function cutPts(p, cut, rel) { if (cut == null || cut >= p[p.length - 1][0]) return p; const o = p.filter(q => q[0] < cut); o.push([cut, Math.max(1e-4, envAt(p, cut))]); o.push([cut + (rel || .05), 1e-4, 'e']); return o; }
    const outTo = (o, def) => o.to || panner(o.pan || 0, def || G.foley);

    /* ---------- voice kit ---------- */
    function burst(s, from, off, o) {                // filtered noise hit
      const atk = o.atk || .002, end = s + atk + o.dur; if (from >= end) return;
      const n = noise(o.b || WH, from, end + .03, off, o.seed || s * 977); if (o.rate) n.playbackRate.value = o.rate;
      const f = biq(o.type || 'bandpass', o.f, o.q == null ? 1 : o.q), g = gain(0); n.connect(f);
      let last = f; if (o.lp) { const l = biq('lowpass', o.lp, .5); f.connect(l); last = l; }
      last.connect(g); g.connect(outTo(o));
      env(g.gain, [[s, 0], [s + atk, o.v], [end, 1e-4, 'e']], from, off);
    }
    function thud(s, from, off, o) {                 // pitched body thump
      const end = s + o.dur; if (from >= end) return;
      const os = osc('sine', o.f0, from, end + .02, off), g = gain(0); os.connect(g); g.connect(outTo(o));
      env(os.frequency, [[s, o.f0], [s + o.dur * .6, o.f1, 'e']], from, off);
      env(g.gain, [[s, 0], [s + .004, o.v * (o.raw ? 1 : .35)], [end, 1e-4, 'e']], from, off);   // a pure sine reads far hotter than noise at the same v
    }
    function ring(s, from, off, o) {                 // metal: a few inharmonic partials
      const dst = outTo(o);
      for (const [f, a, dec] of o.parts) { const end = s + dec * 1.5; if (from >= end) continue; const os = osc('sine', f, from, end + .02, off), g = gain(0); os.connect(g); g.connect(dst); env(g.gain, [[s, 0], [s + (o.atk || .002), a * o.v], [end, 1e-4, 'e']], from, off); }
    }
    function swish(s, s1, from, off, o) {            // shaped noise: breath, cloth, rustle, paper, skid, pencil
      if (from >= s1) return;
      const n = noise(o.b || WH, from, s1 + .02, off, o.seed || s * 613); if (o.rate) n.playbackRate.value = o.rate;
      const f = biq(o.type || 'bandpass', typeof o.f === 'function' ? o.f(s) : o.f, o.q == null ? 1 : o.q), g = gain(0);
      n.connect(f); let last = f; if (o.lp) { const l = biq('lowpass', o.lp, .5); f.connect(l); last = l; }
      last.connect(g);
      let dst = o.to; if (!dst) { const p = ac.createStereoPanner(); p.pan.value = typeof o.pan === 'function' ? o.pan(s) : (o.pan || 0); p.connect(G[o.group || 'foley']); dst = p; if (typeof o.pan === 'function') curve(p.pan, o.pan, s, s1, from, off, 30); }
      g.connect(dst);
      if (typeof o.f === 'function') curve(f.frequency, o.f, s, s1, from, off, 60);
      curve(g.gain, t => o.v * o.g((t - s) / (s1 - s), t), s, s1, from, off, o.rate2 || 160);
    }
    const bump = (a, b) => u => Math.pow(smooth(0, a, u), 1) * (1 - smooth(b, 1, u));   // simple swell envelope on 0..1
    function rustle(s, s1, from, off, v, pan, f, seed) {
      swish(s, s1, from, off, { f: f || 1700, q: .9, lp: 3000, v, pan, seed, g: (u, t) => bump(.3, .55)(u) * (.5 + .5 * n1(t * 23, seed || 7)) });
    }
    function click(s, from, off, b, v, rate, to) { if (from > s + .01) return; const x = ac.createBufferSource(); x.buffer = b; x.playbackRate.value = rate || 1; const g = gain(v); x.connect(g); g.connect(to); x.start(s + off); own(x); }

    /* ---------- the bell: cold, inharmonic, beating, from the tower's side ---------- */
    const BELL_F0 = 281.5;                                         // sits sour against the score's D on purpose
    const BELL_P = [[.5, .40, 7.5], [1, .52, 5.2], [1.183, .40, 4.3], [1.497, .20, 3.2], [2.013, .46, 3], [2.53, .18, 2.1], [2.66, .15, 1.8], [3.24, .10, 1.3], [4.17, .06, .9], [5.43, .035, .55]];
    function bell(s, from, off, far) {
      const tw = S('s01').tower, P = panner(panX(tw ? tw.x : 1240), G.bell), vol = far ? .62 : 1;
      BELL_P.forEach(([r, a, dec], k) => {
        for (let j = 0; j < 2; j++) {
          const end = s + dec * 1.6; if (from >= end) continue;
          const f = BELL_F0 * r + (j ? .3 + r * .42 + h2(k, 9) * .3 : 0);       // twin a hair away: slow beating
          const o = osc('sine', f, from, end + .02, off), g = gain(0); o.connect(g); g.connect(P);
          env(g.gain, [[s, 0], [s + .003, a * vol * (j ? .42 : .58)], [s + .12, a * vol * (j ? .38 : .5)], [end, 1e-4, 'e']], from, off);
        }
      });
      burst(s, from, off, { f: 2000, q: 1.1, lp: far ? 1500 : 3400, dur: .06, v: .26 * vol, to: P, seed: s * 31 });
      thud(s, from, off, { f0: 170, f1: 95, dur: .16, v: .2 * vol, to: P, raw: true });
    }

    /* ---------- score instruments ---------- */
    function piano(s, from, off, m, d, v, pan, cut, rel) {
      const f = mtof(m), dd = Math.max(d, .4);
      let p = [[s, 0], [s + .008, v], [s + .35, v * .5, 'e'], [s + dd, v * .5 * Math.exp(-(dd - .35) / 2.2), 'e'], [s + dd + .7, 1e-4, 'e']];
      p = cutPts(p, cut, rel); const end = p[p.length - 1][0]; if (from >= end) return;
      const P = panner(pan, MUS), lp = biq('lowpass', 2400, .3), g = gain(0); g.connect(lp); lp.connect(P);
      env(g.gain, p, from, off); env(lp.frequency, [[s, 2400 + v * 800], [s + .9, 650, 'e']], from, off);
      [[1, 1, 'triangle'], [2, .3, 'sine'], [3, .09, 'sine'], [4, .035, 'sine'], [1.0016, .42, 'sine']].forEach(([k, a, ty]) => {
        const kk = Math.round(k); const o = osc(ty, f * k * Math.sqrt(1 + .00032 * kk * kk), from, end + .02, off), og = gain(a); o.connect(og); og.connect(g);
      });
    }
    function box(s, from, off, m, v, pan, cut, rel) {
      const f = mtof(m + 12), dec = clamp(2.7 - (m - 62) * .06, 1.4, 3), P = panner(pan, MUS);
      [[1, 1, 1], [2, .07, .35], [3, .03, .14], [4.2, .012, .06]].forEach(([k, a, df]) => {
        const p = cutPts([[s, 0], [s + .003, v * a], [s + dec * df, 1e-4, 'e']], cut, rel), end = p[p.length - 1][0]; if (from >= end) return;
        const o = osc('sine', f * k, from, end + .02, off), g = gain(0); o.connect(g); g.connect(P); env(g.gain, p, from, off);
      });
    }
    function acc(s, from, off, ms, d, v, pan, cut, cents, rel) {   // accordion: paired detuned reeds, dark
      const att = Math.min(.7, d * .4), r = rel || .9;
      let p = [[s, 0], [s + att, v], [s + d * .6, v * 1.1], [s + d, v * .95], [s + d + r, 1e-4, 'e']];
      p = cutPts(p, cut); const end = p[p.length - 1][0]; if (from >= end) return;
      const P = panner(pan, MUS), l1 = biq('lowpass', 850, .5), l2 = biq('lowpass', 1300, .4), g = gain(0);
      g.connect(l1); l1.connect(l2); l2.connect(P); env(g.gain, p, from, off);
      for (const m of ms) for (const c of [-cents, cents]) { const o = osc('sawtooth', mtof(m) * Math.pow(2, c / 1200), from, end + .02, off), og = gain(.5 / ms.length); o.connect(og); og.connect(g); }
    }
    function held(s, from, off, m, s1, v, pan) {            // the one held note at contact
      const f = mtof(m), P = panner(pan, MUS), lp = biq('lowpass', 1800, .4), g = gain(0); g.connect(lp); lp.connect(P);
      const p = [[s, 0], [s + .7, v], [T.lean[0], v * 1.05], [T.lean[1], v * .8], [s1 - .15, 1e-4, 'e']]; if (from >= s1) return;
      env(g.gain, p, from, off);
      const lfo = osc('sine', 4.3, from, s1, off), lg = gain(0); lfo.connect(lg);
      env(lg.gain, [[s, 0], [s + 1.2, 0], [s + 2.2, f * .0022]], from, off);
      [[1, 1], [1.0021, .2], [2, .09], [3, .02]].forEach(([k, a]) => { const o = osc('sine', f * k, from, s1, off), og = gain(a); o.connect(og); og.connect(g); lg.connect(o.frequency); });
    }

    /* ---------- the event list (pure function of the stage data) ---------- */
    const EV = [];
    const ev = (s, d, fn) => EV.push({ s, d, fn });

    // bell
    T.bell.forEach(b => ev(b, 8, (e, from, off) => bell(b, from, off, b > C[1])));

    // freewheel clicks: one per pawl tooth of wheel rotation while coasting or wheeled
    (function () {
      const TEETH = 18, step = TAU / TEETH, dt = 1 / 1000, r = rng(808);
      let pa = R.wheel(0), k = Math.floor(pa / step);
      for (let t = dt; t < DUR; t += dt) {
        const a = R.wheel(t), kk = Math.floor(a / step);
        for (let j = k + 1; j <= kk; j++) {
          const tc = t - dt * (a - j * step) / Math.max(1e-9, a - pa);
          if (R.pedalling(tc) < .3 && R.speed(tc) > .03) { const b = CLICK[Math.floor(r() * 3)], v = .42 * (.75 + .25 * r()) * (R.speed(tc) < 1.6 ? 1.7 : (j % 5 === 0 ? 3.0 : .12)), rt = .94 + .12 * r(); ev(tc, .02, (e, from, off) => click(tc, from, off, b, v, rt, clickBus)); }
        }
        k = kk; pa = a;
      }
    })();
    // chain/pedal strokes: once per half crank turn while driving
    (function () {
      const step = Math.PI, dt = 1 / 500; let pa = R.crank(0), k = Math.floor(pa / step);
      for (let t = dt; t < DUR; t += dt) {
        const a = R.crank(t), kk = Math.floor(a / step);
        if (kk > k && R.pedalling(t) > .5) { const tc = t, v = (.26 + .06 * h2(kk, 2)) * (shotI(t) === 6 ? 1.8 : 1), cb = CLICK[kk % 3]; /* the wheels shot is close on the chain */ ev(tc, .1, (e, from, off) => { burst(tc, from, off, { f: 850, q: 2.2, dur: .05, v, to: heroIn }); click(tc + .006, from, off, cb, v * .7, .55, heroIn); click(tc + .03, from, off, cb, v * .3, .62, heroIn); }); }
        k = kk; pa = a;
      }
    })();
    // his feet while he wheels the bicycle out (s04)
    (function () {
      const step = .62, dt = 1 / 500; let k = Math.floor(R.dist(C[3]) / step);
      for (let t = C[3]; t < C[4]; t += dt) {
        const kk = Math.floor(R.dist(t) / step);
        if (kk > k && R.speed(t) > .2) { const tc = t; ev(tc, .15, (e, from, off) => { thud(tc, from, off, { f0: 100, f1: 70, dur: .08, v: .22, to: heroIn }); burst(tc, from, off, { type: 'lowpass', f: 420, q: .6, dur: .1, v: .9, to: heroIn }); burst(tc + .006, from, off, { b: CRK, f: 2200, q: .8, lp: 6000, dur: .08, v: .22, to: heroIn }); }); }
        k = kk;
      }
    })();

    // brake: not a squeal but a working brake. The pads grab and release (stick-slip chatter, a rate that slows
    // with the wheel), rubber dragging on the rim, a brief dry chirp only in the first bite with almost no pitch
    // travel, then the tyre gives up and skids on the gravel, and the bike settles.
    (function () {
      const b0 = T.brake[0], b1 = T.brake[1], v0 = Math.max(.1, R.speed(b0)), N = Math.ceil((b1 - b0 + .1) * 2000), ph = new Float32Array(N + 1);
      for (let i = 1; i <= N; i++) { const t = b0 + i / 2000; ph[i] = ph[i - 1] + TAU * (11 + 20 * R.speed(t) / v0) / 2000; }
      const phase = t => ph[clamp(Math.round((t - b0) * 2000), 0, N)];
      const sp = t => R.speed(t) / v0, uu = t => clamp((t - b0) / (b1 - b0), 0, 1);
      const grab = (t, k) => Math.pow(.5 + .5 * Math.sin(phase(t)), k);                 // stick-slip pulses
      const fq = t => 1260 + 70 * sp(t) + 18 * n1(t * 9, 5);                               // a chirp, barely moving
      ev(b0, b1 - b0 + .15, (e, from, off) => {
        const s1 = b1 + .05; if (from >= s1) return;
        const cEnd = lerp(b0, b1, .42);
        if (from < cEnd) {
          const g = gain(0), bp = biq('bandpass', fq(b0), 6), lp = biq('lowpass', 5500, .5); bp.connect(lp); lp.connect(g); g.connect(heroIn);
          const o1 = osc('sawtooth', fq(b0), from, cEnd, off), o2 = osc('sine', fq(b0) * 2.01, from, cEnd, off), g2 = gain(.15);
          o1.connect(bp); o2.connect(g2); g2.connect(lp);
          curve(o1.frequency, fq, b0, cEnd, from, off, 100); curve(o2.frequency, t => fq(t) * 2.01, b0, cEnd, from, off, 100); curve(bp.frequency, fq, b0, cEnd, from, off, 100);
          curve(g.gain, t => .07 * R.braking(t) * grab(t, 8) * (1 - smooth(.15, .42, uu(t))), b0, cEnd, from, off, 800);
        }
        burst(b0, from, off, { f: 2600, q: 1.5, lp: 6000, dur: .02, v: .3, to: heroIn });                                   // caliper bites
        swish(b0, s1, from, off, { b: PK, f: 520, q: 1.4, lp: 1800, v: .9, to: heroIn, rate2: 600, g: (u, t) => R.braking(t) * Math.pow(sp(t), .5) * (.25 + .75 * grab(t, 3)) });   // rubber dragging on the rim
        swish(b0, s1, from, off, { b: WH, f: 2400, q: 1.2, lp: 6000, v: .12, to: heroIn, rate2: 600, g: (u, t) => R.braking(t) * sp(t) * grab(t, 6) });                         // the pad's dry edge
        swish(b0, s1, from, off, { b: CRK, rate: 1.2, f: t => 1000 + 1400 * sp(t), q: .6, lp: 6000, v: .7, to: heroIn, g: (u, t) => R.braking(t) * Math.pow(sp(t), .4) * (.25 + .75 * smooth(.25, .7, u)) });   // the skid takes over
        swish(b0, s1, from, off, { b: PK, f: 380, q: .7, lp: 1200, v: .3, to: heroIn, g: (u, t) => R.braking(t) * sp(t) * smooth(.3, .7, u) });
      });
      ev(b1, .6, (e, from, off) => { thud(b1, from, off, { f0: 140, f1: 72, dur: .2, v: .3, to: heroIn }); burst(b1 + .02, from, off, { type: 'lowpass', f: 650, q: .5, dur: .4, v: .12, atk: .05, to: heroIn }); ring(b1 + .01, from, off, { parts: [[1180, .3, .06], [2040, .15, .04]], v: .12, to: heroIn }); });
    })();

    // the newborn: pencil scratching it into being, the oval wheel, the fall
    (function () {
      const nb9 = S('s09').newborn || [1570, 800], r = rng(2626);
      let t = T.sketch[0];
      while (t < T.sketch[1] - .1) {             // pencil on paper, where the newborn is on screen (the camera travels toward it)
        const len = Math.min(.12 + .36 * r(), T.sketch[1] - t), s = t, f = 2200 + 1200 * r(), jit = (r() - .5) * .08, sd = Math.floor(r() * 1000), v = .75 + .25 * r();
        const p = tt => clamp(panX(screenX('s09', tt, nb9[0] + 60 * n1(tt * 3, sd))) + jit, -.95, .95);
        ev(s, len, (e, from, off) => swish(s, s + len, from, off, { b: CRK, rate: 2.0, f, q: 1.1, lp: 4200, v, pan: p, seed: sd, g: (u, tt) => Math.pow(Math.sin(Math.PI * u), .5) * (.6 + .4 * n1(tt * 40, sd)) }));
        t += len + .04 + .22 * r();
      }
      const n10 = S('s10').newborn || [900, 880], to10 = S('s10').fallTo || [1040, 880];
      const pNb = t => panX(screenX('s10', t, lerp(n10[0], to10[0], smooth(C[9], T.fall, t))));
      for (let s = C[9] + .25; s < T.fall - .12; s += .31 + .06 * Math.sin(s * 7)) {            // the oval wheel thumps twice a turn
        const ss = s; ev(ss, .2, (e, from, off) => { thud(ss, from, off, { f0: 120, f1: 80, dur: .08, v: .1, pan: pNb(ss) }); burst(ss, from, off, { b: CRK, f: 1200, q: .9, dur: .07, v: .1, pan: pNb(ss) }); });
      }
      ev(T.wobble, .5, (e, from, off) => {
        swish(T.wobble, T.wobble + .35, from, off, { b: CRK, rate: .9, f: 900, q: .8, lp: 2400, v: .3, pan: pNb(T.wobble), g: bump(.2, .4) });
        swish(T.wobble + .05, T.wobble + .22, from, off, { b: PK, f: 600, q: 6, v: .2, pan: pNb(T.wobble), g: bump(.3, .5) });
      });
      const F = T.fall, pf = panX(screenX('s10', F, to10[0])) + .1;
      ev(F, 2.6, (e, from, off) => {
        thud(F, from, off, { f0: 95, f1: 46, dur: .24, v: .34, pan: pf });                          // soft body
        burst(F, from, off, { type: 'lowpass', f: 520, q: .5, dur: .18, v: .25, pan: pf });
        ring(F + .012, from, off, { parts: [[612, .5, .26], [1477, .35, .18], [2231, .18, .12], [3046, .08, .07]], v: .16, pan: pf + .05 });   // the frame
        thud(F + .19, from, off, { f0: 125, f1: 72, dur: .12, v: .18, pan: pf });                  // one small bounce
        ring(F + .2, from, off, { parts: [[612, .4, .15], [1477, .25, .1]], v: .06, pan: pf + .05 });
        burst(F + .19, from, off, { type: 'lowpass', f: 600, q: .5, dur: .1, v: .1, pan: pf });
        swish(F + .02, F + 1.1, from, off, { b: PK, type: 'lowpass', f: 700, q: .4, v: .12, pan: pf, g: u => (1 - u) * smooth(0, .08, u) });   // dust
        swish(F + .1, F + 2.4, from, off, { f: 1150, q: 3, lp: 2400, v: .05, pan: pf + .1, g: u => Math.pow(1 - u, 2) * smooth(0, .05, u) });   // wheel whirr
      });
      // the wheel spinning down: rub ticks at a decaying rate
      const w0 = 15, tc = .75, step = Math.PI / 3; let k = 1;
      for (let tt = 0; tt < 2.4; tt += .001) { const th = w0 * tc * (1 - Math.exp(-tt / tc)); if (th >= k * step) { const s = F + .08 + tt, v = .16 * Math.exp(-tt / 1.4); ev(s, .02, (e, from, off) => click(s, from, off, CLICK[k % 3], v, .7, nbTick)); k++; } }
    })();

    // kickstand, two steps, the kneel (s13)
    (function () {
      const st = S('s13'), bx = st.bike ? st.bike[0] : 700, kx = st.kneel ? st.kneel[0] : 1010, K = T.kick;
      const pb = panX(bx), gap = T.kneel[0] - K;
      ev(K, .4, (e, from, off) => {                 // kickstand down
        ring(K, from, off, { parts: [[1830, .5, .09], [2950, .22, .05], [1215, .35, .12], [645, .3, .15], [4410, .08, .03]], v: .26, pan: pb });
        thud(K, from, off, { f0: 190, f1: 100, dur: .09, v: .2, pan: pb });
        burst(K, from, off, { f: 3200, q: .9, lp: 7000, dur: .012, v: .2, pan: pb });
      });
      // the dismount: leg over the saddle (feathers on leather), the bike's weight settles back onto its stand
      const dm0 = K + .06, dm1 = K + gap * .3, settle = K + gap * .24;
      ev(dm0, dm1 - dm0 + .3, (e, from, off) => {
        rustle(dm0, dm1, from, off, .22, pb + .05, 1500, 33);
        swish(dm0 + .05, dm1 - .05, from, off, { b: PK, f: 700, q: 1.5, v: .3, pan: pb, g: u => bump(.3, .5)(u) });           // saddle leather
        thud(settle, from, off, { f0: 150, f1: 85, dur: .1, v: .17, pan: pb });
        ring(settle + .004, from, off, { parts: [[980, .4, .07], [1740, .25, .05], [2620, .12, .04]], v: .1, pan: pb });   // spring and stand take the weight
        burst(settle, from, off, { b: CRK, f: 2000, q: .9, lp: 6000, dur: .06, v: .2, pan: pb });
      });
      [.36, .62, .87].forEach((u, i) => {           // off the bike, two steps to the small one
        const s = K + gap * u, p = panX(lerp(bx, kx, (i + 1) / 3));
        ev(s, .2, (e, from, off) => { thud(s, from, off, { f0: 100, f1: 70, dur: .08, v: .2, pan: p }); burst(s, from, off, { type: 'lowpass', f: 450, q: .6, dur: .11, v: 1.0, pan: p }); burst(s + .006, from, off, { b: CRK, f: 2300, q: .8, lp: 6000, dur: .09, v: .45, pan: p }); });
      });
      const k0 = T.kneel[0], k1 = T.kneel[1], knee = lerp(k0, k1, .55), pk = panX(kx);
      ev(k0, k1 - k0 + .2, (e, from, off) => {
        rustle(k0, k1, from, off, .18, pk, 1500, 31);
        thud(knee, from, off, { f0: 110, f1: 68, dur: .14, v: .3, pan: pk });
        burst(knee + .004, from, off, { b: CRK, f: 1900, q: .8, lp: 6000, dur: .16, v: .45, pan: pk });
        burst(k1 - .12, from, off, { type: 'lowpass', f: 500, q: .5, dur: .2, v: .12, atk: .01, pan: pk });
      });
    })();

    // breath out (s03) and the breath in before he decides (s12)
    (function () {
      const p3 = panX(S('s03').root ? S('s03').root[0] : 820), b0 = T.breath[0], b1 = T.breath[1];
      ev(b0, b1 - b0, (e, from, off) => {
        swish(b0, b1, from, off, { b: PK, f: t => lerp(1100, 480, (t - b0) / (b1 - b0)), q: .9, lp: 4500, v: .55, pan: p3, g: (u, t) => smooth(0, .12, u) * Math.pow(1 - u, 1.1) * (.85 + .15 * n1(t * 9, 4)) });
        swish(b0, b1, from, off, { b: WH, f: 3800, q: .7, lp: 9000, v: .09, pan: p3, g: (u) => smooth(0, .1, u) * Math.pow(1 - u, 2) });   // air through the bill
        swish(b0, b1, from, off, { b: PK2, f: 260, q: 2, v: .18, pan: p3, g: (u) => smooth(0, .15, u) * Math.pow(1 - u, 1.4) });
      });
      const d1 = T.decide - .1, d0 = T.decide - .85, p12 = panX(S('s12').head ? S('s12').head[0] : 800);
      ev(d0, d1 - d0, (e, from, off) => swish(d0, d1, from, off, { b: PK, f: t => lerp(480, 900, (t - d0) / (d1 - d0)), q: 1.1, lp: 4000, v: .45, pan: p12, g: u => smooth(0, .7, u) * (1 - smooth(.85, 1, u)) }));
    })();

    // wingtip and paper (s05)
    (function () {
      const st = S('s05'), p = panX(st.touch ? st.touch[0] : 1170), [a, b, c] = T.brush;
      ev(a - .6, c + .7 - (a - .6), (e, from, off) => {
        rustle(a - .6, a + .05, from, off, .1, p - .1, 1700, 51);
        swish(a, b, from, off, { f: 2600, q: .9, lp: 7000, v: .16, pan: p, g: (u, t) => Math.pow(Math.sin(Math.PI * u), .7) * (.7 + .3 * n1(t * 30, 52)) });
        swish(c, c + .35, from, off, { f: 1100, q: 1.5, lp: 2600, v: .08, pan: p, g: (u, t) => (1 - u) * smooth(0, .1, u) * (.5 + .5 * n1(t * 18, 53)) });
        rustle(c, c + .65, from, off, .08, p - .15, 1600, 54);
      });
      // the four primaries land on the paper one after another, each a dry tap, and the sheet answers
      [0, .055, .1, .16].forEach((d, i) => {
        const s = a + d, v = .5 - i * .06;
        ev(s, .2, (e, from, off) => {
          burst(s, from, off, { f: 3000 + i * 350, q: 1.2, lp: 9000, dur: .025, atk: .0015, v, pan: p + i * .03 });
          burst(s + .002, from, off, { type: 'lowpass', f: 380, q: .5, dur: .04, v: v * .5, pan: p });
        });
      });
      ev(a + .2, .3, (e, from, off) => swish(a + .2, a + .45, from, off, { f: 950, q: 3, lp: 5000, v: .14, pan: p, g: (u, t) => (1 - u) * smooth(0, .06, u) * (.4 + .6 * n1(t * 45, 55)) }));   // the paper's dry answer
      // his breath while his hand rests on the drawing
      const r0 = b + .1, r1 = c - .1;
      ev(r0, r1 - r0, (e, from, off) => swish(r0, r1, from, off, { b: PK, f: t => lerp(900, 520, (t - r0) / (r1 - r0)), q: 1, lp: 5000, v: .3, pan: p - .25, g: u => smooth(0, .2, u) * Math.pow(1 - u, 1.2) }));
      // the corner of the sheet lifts as he lets go, and the pin ticks
      ev(c, .6, (e, from, off) => {
        burst(c + .03, from, off, { f: 3600, q: 1, lp: 9000, dur: .03, atk: .0015, v: .3, pan: p + .2 });
        swish(c + .02, c + .5, from, off, { f: 2800, q: .8, lp: 9000, v: .1, pan: p + .2, g: (u, t) => (1 - u) * smooth(0, .08, u) * (.3 + .7 * n1(t * 26, 56)) });
        ring(c + .04, from, off, { parts: [[3950, .3, .02], [6100, .12, .012]], v: .05, pan: p + .2 });
      });
    })();

    // the first birds of the morning, far off (from the end of s04 until the coast); small songbird phrases
    (function () {
      const r = rng(4747);
      let t = C[4] - 1.2;
      while (t < C[5] + 3) {
        const s = t, n = 2 + Math.floor(r() * 3), base = 3300 + 1300 * r(), pan = (r() - .5) * 1.4, v = .05 + .03 * r(), sd = Math.floor(r() * 99);
        ev(s, n * .12 + .3, (e, from, off) => {
          const P = panner(pan, G.far), hp = biq('highpass', 2200, .5); hp.connect(P);
          for (let j = 0; j < n; j++) {
            const a = s + j * (.085 + .05 * h2(sd, j)), f = base * (1 + .14 * (h2(sd, j + 9) - .5)), end = a + .09; if (from >= end) continue;
            const o = osc('sine', f, from, end, off), g = gain(0); o.connect(g); g.connect(hp);
            env(o.frequency, [[a, f * .85], [a + .03, f * 1.12], [a + .07, f * .95]], from, off);
            env(g.gain, [[a, 0], [a + .008, v], [a + .07, 1e-4, 'e']], from, off);
          }
        });
        t += .9 + 1.4 * r();
      }
    })();

    // the touch (s14): almost nothing
    (function () {
      // marks: he kneels at screen left (head upper left, wing from his shoulder lower left); the wingtip
      // travels across to the small one's nape (contact); the small one's head is right of the contact
      const st14 = S('s14'), ct = st14.contact || [1170, 634], pc = panX(ct[0]);
      const pShoulder = panX(st14.hero && st14.hero.shoulder ? st14.hero.shoulder[0] : 150), pHis = panX(st14.hero && st14.hero.head ? st14.hero.head[0] : 300);
      const pSmall = clamp(panX(ct[0] + 160), -.9, .9);
      const feather = (s, s1, v, pan, f, sd) => ev(s, s1 - s, (e, from, off) => swish(s, s1, from, off, { f, q: .8, lp: 6500, v, pan, seed: sd, g: (u, t) => bump(.25, .6)(u) * (.35 + .65 * Math.pow(.5 + .5 * n1(t * 19, sd), 2)) }));
      // the wing unfolds from his side (left) and travels across frame with it into the hover: dry, soft feathers
      const wv0 = Math.max(C[13] + .2, T.hover - .5), wv1 = T.hover + .6;
      feather(wv0, wv1, .05, t => clamp(lerp(pShoulder, pc, smooth(wv0, wv1, t)), -.9, .9), 2100, 61);
      feather(wv0, wv0 + .45, .03, pShoulder, 3200, 65);                                                   // the primaries opening
      // it hesitates and draws back a little toward him
      feather(T.hesitate[0], T.hesitate[1], .03, t => lerp(pc, lerp(pc, pShoulder, .35), smooth(T.hesitate[0], T.hesitate[1], t)), 1800, 62);
      // contact: the faintest feather on feather, barbs against down
      ev(T.contact, .3, (e, from, off) => {
        burst(T.contact, from, off, { f: 2600, q: .7, lp: 6500, dur: .07, atk: .006, v: .07, pan: pc });
        burst(T.contact + .004, from, off, { type: 'lowpass', f: 600, q: .4, dur: .15, atk: .01, v: .18, pan: pc });
      });
      // the small one's flinch starts when the picture's flinch curve leaves zero (a beat after contact): a caught breath
      let fl0 = T.flinch[0] + .02; const fk = st14.flinch;
      if (fk) for (let x = T.contact; x < T.contact + 1; x += .005) if (fk(x - C[13]) > .05) { fl0 = x - .02; break; }
      const fl1 = Math.max(T.flinch[1], fl0 + .35);
      ev(fl0, fl1 - fl0, (e, from, off) => {
        swish(fl0, fl0 + .2, from, off, { b: PK, f: t => lerp(1300, 2400, smooth(fl0, fl0 + .2, t)), q: 1.2, lp: 6000, v: .16, pan: pSmall, g: u => smooth(0, .25, u) * (1 - smooth(.7, 1, u)) });
        feather(fl0, fl1, .035, pSmall - .15, 2400, 63);
      });
      // he breathes out once, after the flinch, before it leans in
      const hb0 = fl1 + .1, hb1 = Math.min(T.lean[0] + .5, hb0 + 1.1);
      ev(hb0, hb1 - hb0, (e, from, off) => swish(hb0, hb1, from, off, { b: PK, f: t => lerp(1100, 600, (t - hb0) / (hb1 - hb0)), q: 1, lp: 5000, v: .12, pan: pHis, g: u => smooth(0, .2, u) * Math.pow(1 - u, 1.3) }));
      // the small one's long breath out as it leans into his hand
      ev(T.lean[0], T.lean[1] - T.lean[0], (e, from, off) => {
        swish(T.lean[0], T.lean[1], from, off, { b: PK2, f: t => lerp(1700, 900, smooth(T.lean[0], T.lean[1], t)), q: .9, lp: 6000, v: .12, pan: pSmall, g: u => smooth(0, .15, u) * Math.pow(1 - u, 1.1) });
        feather(T.lean[0], T.lean[1], .02, pc, 1500, 64);
      });
    })();

    // the scarf (s15)
    (function () {
      const st = S('s15'), xk = st.kneel ? st.kneel[0] : 740, xn = st.newborn ? st.newborn[0] : 1190;
      const cloth = (s, s1, p0, p1, v, sd) => ev(s, s1 - s, (e, from, off) => swish(s, s1, from, off, { b: PK, f: 1600, q: .6, lp: 6500, v, pan: t => clamp(1.9 * panX(lerp(p0, p1, smooth(s, s1, t))), -.85, .85), seed: sd, g: (u, t) => bump(.12, .75)(u) * (.3 + .7 * Math.pow(.5 + .5 * n1(t * 6.5, sd), 1.5)) }));
      cloth(T.scarfOff[0], T.scarfOff[1], xk, xk + 160, .3, 71);
      cloth(T.wrap[0], T.wrap[1], xk + 160, xn, .3, 72);
      const tug = (s, x, v, f) => ev(s, .3, (e, from, off) => { const p = clamp(1.9 * panX(x), -.85, .85); burst(s, from, off, { f, q: .8, lp: 6500, dur: .05, atk: .002, v, pan: p }); burst(s + .002, from, off, { type: 'lowpass', f: 600, q: .5, dur: .06, v: v * .6, pan: p }); });
      tug(T.scarfOff[0], xk, 1.3, 1900);                        // the first pull at his neck
      tug(T.wrap[0], lerp(xk, xn, .35), 1.1, 2400);              // it comes free and swings across
      tug(T.wrap[1], xn, 1.5, 1500);                           // snug round the small one's neck
      ev(T.wrap[1], .3, (e, from, off) => burst(T.wrap[1] + .05, from, off, { type: 'lowpass', f: 500, q: .5, dur: .15, v: .25, pan: panX(xn) }));   // and a pat
      ev(T.wrap[0], 1, (e, from, off) => rustle(T.wrap[0] - .1, T.wrap[0] + .5, from, off, .12, panX(xk), 1800, 73));
    })();

    // the handlebars turn away (s17): a headset creak, and the tyre starts on the gravel
    (function () {
      const s = T.bars[0] + .1, s1 = T.bars[0] + .75;
      ev(s, s1 - s, (e, from, off) => swish(s, s1, from, off, { b: CRK, rate: .5, f: 700, q: 5, v: .4, to: heroIn, g: (u, t) => bump(.2, .6)(u) * Math.pow(.5 + .5 * Math.sin(t * TAU * 11), 4) }));
    })();

    // the stopwatch: from tick0 to the very end, the last sound of the film
    (function () {
      const w17 = S('s17').watch, w18 = S('s18').watch;
      for (let k = 0; ; k++) {
        const s = T.tick0 + k / T.tickHz; if (s >= DUR - .03) break;
        const i = shotI(s), p = i === 17 ? panX(w18 ? w18.x : 1605) : panX(w17 ? w17.x : 1290);
        const v = i === 17 ? .85 : .32 + .38 * smooth(T.gateLook[0], T.gateLook[1], s);
        const last = s + 1 / T.tickHz >= DUR - .03;
        ev(s, last ? DUR - s : .06, (e, from, off) => {
          if (from > s + .01) return; const P = panner(p, G.tick);
          const x = ac.createBufferSource(); x.buffer = TICK[k % 2]; const g = gain(v); x.connect(g); g.connect(P); x.start(s + off); own(x);
          if (last) { const y = ac.createBufferSource(); y.buffer = LAST_RING; const gy = gain(v * .55); y.connect(gy); gy.connect(P); y.start(s + off); own(y); }   // rings to the last sample
        });
      }
    })();

    // gulls: sparse, far, never during the fall or the touch
    (function () {
      const calls = [[C[3] + 2.4, .45, .5, 2], [C[5] + 1.3, -.55, 1, 3], [C[5] + 3.3, .6, .8, 2], [C[6] + 1.5, .3, .7, 2], [C[7] + 2.4, -.45, .8, 3], [C[16] + 1.4, .55, .6, 2], [C[17] + 1.3, -.6, .8, 3], [C[17] + 2.7, -.8, .5, 2]];
      calls.forEach(([s, p, v, nsy], ci) => {
        ev(s, nsy * .3 + .4, (e, from, off) => {
          const P = panner(p, G.far), lp = biq('lowpass', 2300, .5), bp = biq('bandpass', 1350, 1.6); bp.connect(lp); lp.connect(P);
          for (let j = 0; j < nsy; j++) {
            const a = s + j * (.27 + .05 * h2(ci, j)), f = 1150 + 180 * h2(ci, j + 5), end = a + .3; if (from >= end) continue;
            const o = osc('sawtooth', f, from, end, off), g = gain(0); o.connect(g); g.connect(bp);
            env(o.frequency, [[a, f * .8], [a + .05, f * 1.08], [a + .25, f * .72, 'e']], from, off);
            env(g.gain, [[a, 0], [a + .025, .07 * v], [a + .12, .05 * v], [a + .27, 1e-4, 'e']], from, off);
          }
        });
      });
    })();

    // the misfits passing in s07/s08 (they move across as he overtakes them)
    (function () {
      const passPan = (st, o, t) => { const pxs = Math.max(0, R.speed(o.passT) - (o.walk || 0)) / R.UNIT * st.scale * o.d; return clamp(-(t - o.passT) * pxs / (PEL.W / 2), -1, 1) * .85; };
      [['s07', 'circler', C[6], C[7]], ['s08', 'circler', C[7], C[8]]].forEach(([id, who, a, b]) => {
        const st = S(id), o = st[who]; if (!o) return;
        for (let s = Math.max(a, o.passT - 1.1); s < Math.min(b, o.passT + 1.1); s += .48) {
          const ss = s, p = passPan(st, o, s);
          ev(ss, .12, (e, from, off) => { const P = panner(p, G.foley), bp = biq('bandpass', 1750, 7), g = gain(0); bp.connect(g); g.connect(P); const os = osc('triangle', 1800, from, ss + .1, off); os.connect(bp); env(os.frequency, [[ss, 1820], [ss + .08, 1640]], from, off); env(g.gain, [[ss, 0], [ss + .01, id === 's07' ? .12 : .3], [ss + .09, 1e-4, 'e']], from, off); });
        }
        // its tyres on the ground, sweeping across as we pass it
        const w0 = Math.max(a, o.passT - 1.2), w1 = Math.min(b, o.passT + 1.2);
        ev(w0, w1 - w0, (e, from, off) => swish(w0, w1, from, off, { b: CRK, rate: .8, f: 1300, q: .7, lp: 3600, v: .6, pan: t => passPan(st, o, t), g: u => Math.sin(Math.PI * u) }));
      });
      const st = S('s08'), o = st.carrier;
      if (o) {
        for (let s = o.passT - 1.15, j = 0; s < Math.min(C[8], o.passT + 1.15); s += .56, j++) {
          const ss = s, p = passPan(st, o, s), jj = j;
          ev(ss, .2, (e, from, off) => { burst(ss, from, off, { type: 'lowpass', f: 450, q: .6, dur: .1, v: .7, pan: p }); burst(ss + .005, from, off, { b: CRK, f: 2200, q: .8, lp: 5500, dur: .07, v: .35, pan: p }); if (jj % 2) { thud(ss + .02, from, off, { f0: 160, f1: 95, dur: .07, v: .16, pan: p }); ring(ss + .02, from, off, { parts: [[1310, .3, .05], [2120, .15, .04], [3380, .06, .03]], v: .14, pan: p }); } });
        }
      }
    })();

    // s18: the procession wobbling away to the left behind him (each misfit bike rattles in its own way)
    (function () {
      const st = S('s18'); if (!st.path || !st.follow) return;
      const r = rng(1818), t1 = DUR - 1.3;
      st.follow.forEach((fo, j) => {
        let s = C[17] + .2 + r() * .4;
        while (s < t1) {
          const u = st.heroU(s) - fo, q = st.path(u), p = clamp(1.35 * panX(q[0]) - .05, -.95, .95), v = .16 * Math.sqrt(q[2]) / 1.6 * endFade(s), ss = s, fr = 1100 + j * 270 + r() * 200;
          if (u > 0) ev(ss, .2, (e, from, off) => { ring(ss, from, off, { parts: [[fr, .4, .05], [fr * 1.71, .2, .035], [fr * 2.93, .08, .02]], v, pan: p }); burst(ss, from, off, { type: 'lowpass', f: 400, q: .6, dur: .06, v: v * 1.2, pan: p }); });
          s += .38 + .35 * r();
        }
      });
    })();

    /* ---------- the score ---------- */
    (function () {
      const B = 60 / 72, cut = T.bell[2];
      // dawn: three notes of the theme, far apart, unanswered
      [[T.eyeOpen[1], 69], [T.breath[1], 71]].forEach(([s, m], i) => ev(s, 3.2, (e, from, off) => box(s, from, off, m, .16 - i * .01, .15)));
      // the road: the theme once, until the bell. It arrives under the end of s05: as his hand lets go of the
      // drawing a soft pickup (D4 F#4) and a reed swelling up, so the cut to the coast lands on a phrase already coming
      const R0 = C[5] + .4, pu = T.brush[2], pu2 = lerp(pu, R0, .5);
      ev(pu, 2, (e, from, off) => { box(pu, from, off, 62, .07, .1); piano(pu, from, off, 62, pu2 - pu, .12, .05); });
      ev(pu2, 2, (e, from, off) => { box(pu2, from, off, 66, .08, .1); piano(pu2, from, off, 66, R0 - pu2, .15, .08); });
      ev(pu, R0 - pu + 1, (e, from, off) => acc(pu, from, off, [50, 57], R0 - pu + .6, .022, -.1, null, 4, .8));
      // one unbroken line of tones from 14.4 to the bell, sparse in texture: the phrase lands on D as he first sees
      // the circler; while he looks at them it keeps going softly, a note a bar (F#, E), and the answer
      // begins only to be cut by the bell. Every note is doubled by the music box an octave up, so it reads as a line.
      const mel = [[0, 69, 2], [2, 71, 1], [3, 69, 1], [4, 66, 2], [6, 64, 2], [8, 69, 1], [9, 62, 3], [12, 66, 1.5], [13.5, 64, 1.5], [15, 69, 2]];
      const chords = [[0, [50, 57]], [6, [43, 50]], [9, [50, 57]]];
      const bass = [[0, 50], [3, 47], [6, 43], [9, 50]];
      mel.forEach(([b, m, d]) => { const s = R0 + b * B; if (s >= cut) return; ev(s, d * B + 1, (e, from, off) => { piano(s, from, off, m, d * B, b >= 12 ? .17 : b >= 9 ? .2 : .25, .12, cut); box(s, from, off, m, b >= 12 ? .045 : .055, .2, cut); }); });
      chords.forEach(([b, ms]) => { const s = R0 + b * B; if (s >= cut) return; ev(s, 3 * B + 1, (e, from, off) => acc(s, from, off, ms, 3 * B, .028, -.1, cut, 4)); });
      bass.forEach(([b, m]) => { const s = R0 + b * B; if (s >= cut) return; ev(s, 3 * B, (e, from, off) => piano(s, from, off, m, 2 * B, .11, -.2, cut)); });
      // contact: one held note
      ev(T.contact, C[14] - T.contact, (e, from, off) => held(T.contact, from, off, 69, C[14], .09, .05));
      // the scarf is wrapped: a fragment
      const W0 = T.wrap[0], wd = T.wrap[1] - T.wrap[0];
      [[0, 69], [.36, 71], [.6, 69], [.92, 66]].forEach(([u, m]) => { const s = W0 + u * wd; ev(s, 3, (e, from, off) => box(s, from, off, m, .11, .1)); });
      ev(W0, 3, (e, from, off) => piano(W0, from, off, 50, wd, .12, -.1));
      // the gate: uneasy, low; it turns to G as he turns the handlebars away
      const g0 = C[16] + .15, g1 = T.bars[0] + .3, g2 = T.bars[0] + .1;
      ev(g0, g1 - g0 + 1, (e, from, off) => acc(g0, from, off, [40, 46, 50], g1 - g0, .07, -.15, null, 9, 1.2));
      ev(g2, C[17] + .5 - g2 + 1, (e, from, off) => acc(g2, from, off, [43, 50, 59], C[17] + .5 - g2, .055, -.05, null, 4, 1));
      // the final wide: the interrupted phrase finished, full texture on the cut, resolved to D, out by the last second
      const q = .6, F0 = T.bars[1], fc = MUSIC_END - .55, fr = .5;
      const fm = [[0, 69, 2], [2, 71, 1], [3, 74, 1], [4, 73, 1.35], [5.35, 74, 2]];
      fm.forEach(([b, m, d]) => { const s = F0 + b * q; ev(s, d * q + 1.2, (e, from, off) => { piano(s, from, off, m, d * q, .34, .1, fc, fr); if (s >= C[17] - .01 || b === 0) box(s, from, off, m, s >= C[17] ? .09 : .06, .25, fc, fr); }); });
      const fch = [[C[17], [50, 54, 57], F0 + 2 * q], [F0 + 2 * q, [43, 47, 50, 55], F0 + 4 * q], [F0 + 4 * q, [45, 49, 52, 57], F0 + 5.35 * q], [F0 + 5.35 * q, [38, 45, 50, 54], fc]];
      fch.forEach(([s, ms, s1]) => ev(s, s1 - s + 1, (e, from, off) => acc(s, from, off, ms, s1 - s, .065, -.05, fc, 4, .7)));
      const fb = [[C[17], 38], [F0 + 2 * q, 43], [F0 + 4 * q, 45], [F0 + 5.35 * q, 38]];
      fb.forEach(([s, m]) => ev(s, 2.5, (e, from, off) => piano(s, from, off, m, .9, .22, -.2, fc, fr)));
    })();

    EV.sort((a, b) => a.s - b.s);

    /* ---------- continuous beds (built once) ---------- */
    const autos = [];                                      // [param, f(filmTime)]
    const A = (param, f) => autos.push([param, f]);
    const t0a = ac.currentTime;
    function bedSrc(b, rate, seed) { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate || 1; s.start(t0a, h2(seed, 1) * (b.duration - .05)); return s; }
    // sea, two sides with their own washes. In s18 they ride toward it (screen left): the sea leans left as they go
    const seaTilt = (t, side) => { if (shotI(t) !== 17) return 1; const u = smooth(C[17], DUR - 1, t); return side ? 1 - .7 * u : 1 + .6 * u; };
    [[-.55, PK, 0], [.55, PK2, 1]].forEach(([p, b, side]) => {
      const s = bedSrc(b, 1, 20 + side), l1 = biq('lowpass', 500, .5), l2 = biq('lowpass', 900, .4), g = gain(0), P = panner(p, AMB);
      s.connect(l1); l1.connect(l2); l2.connect(g); g.connect(P);
      A(l1.frequency, t => per(t, SEALP) * (.8 + .25 * swell(t, side))); A(g.gain, t => .5 * per(t, SEA) * swell(t, side) * endFade(t) * seaTilt(t, side));
      const f = bedSrc(WH, 1, 30 + side), bp = biq('bandpass', 1700, .5), fl = biq('lowpass', 3000, .5), fg = gain(0);
      f.connect(bp); bp.connect(fl); fl.connect(fg); fg.connect(P);
      A(fg.gain, t => .16 * per(t, SEA) * Math.pow(per(t, SEALP) / 700, 2) * foam(t, side) * endFade(t));
    });
    // wind on the gusts, with the gusts
    { const s = bedSrc(PK, .9, 40), bp = biq('bandpass', 400, .6), lp = biq('lowpass', 1500, .5), g = gain(0), P = ac.createStereoPanner(); P.connect(AMB);
      s.connect(bp); bp.connect(lp); lp.connect(g); g.connect(P);
      A(bp.frequency, t => 240 + 650 * gustC(t)); A(g.gain, t => .55 * per(t, WIND) * Math.pow(gustC(t), roadI(t) ? 2.3 : 1.6) * endFade(t)); /* on the road the gusts stand out as events over a lower floor */ A(P.pan, t => .35 * n1(t * .15, 41)); }
    // grass rustle on the gusts
    { const s = bedSrc(WH, 1, 50), bp = biq('bandpass', 2600, .7), lp = biq('lowpass', 6500, .5), am = gain(0), m = bedSrc(MOD, 1, 51), g = gain(0), P = panner(.15, AMB);
      s.connect(bp); bp.connect(lp); lp.connect(am); m.connect(am.gain); am.connect(g); g.connect(P);
      A(g.gain, t => .5 * per(t, GRASS) * smooth(.3, .85, gustC(t)) * endFade(t)); A(m.playbackRate, t => .6 + 1.2 * gustC(t)); }
    // the air on top: grass-blade sheen and wind edge, only on the gusts, fluttering, never a steady hiss
    [[-.45, 52, 6200, 1.0], [.5, 53, 4800, .8]].forEach(([p, sd, fc, k]) => {
      const s = bedSrc(WH, 1, sd), hp1 = biq('highpass', fc, .6), lp = biq('lowpass', 10000, .5), am = gain(0), m = bedSrc(MOD, 1.3, sd + 7), g = gain(0);
      s.connect(hp1); hp1.connect(lp); lp.connect(am); m.connect(am.gain); am.connect(g); g.connect(panner(p, AMB));
      A(g.gain, t => k * .15 * (per(t, GRASS) + .4 * per(t, WIND)) * Math.pow(smooth(.25, .9, gustC(t)), 1.5) * endFade(t)); A(m.playbackRate, t => .9 + 1.6 * gustC(t));
    });
    // the finish tape and bunting at the gate (s17, s18): cloth flapping on the gusts, right of frame
    { const s = bedSrc(WH, 1, 57), bp = biq('bandpass', 1700, .6), lp = biq('lowpass', 8000, .5), am = gain(0), m = bedSrc(MOD, 2.2, 58), g = gain(0), P = ac.createStereoPanner(); P.connect(AMB);
      s.connect(bp); bp.connect(lp); lp.connect(am); m.connect(am.gain); am.connect(g); g.connect(P);
      const lvl = t => { const i = shotI(t); return i === 16 ? .45 : i === 17 ? .75 : 0; };
      const gx = t => shotI(t) === 17 ? (S('s18').gate ? (S('s18').gate.x0 + S('s18').gate.x1) / 2 : 1605) : (S('s17').gate ? S('s17').gate.x : 1290);
      A(g.gain, t => .22 * lvl(t) * Math.pow(gustC(t), 1.3) * endFade(t)); A(m.playbackRate, t => 1.6 + 2.2 * gustC(t)); A(P.pan, t => clamp(1.2 * panX(gx(t)), -.9, .9)); }
    // a breath of air that stays under everything, so the end sits in a world rather than a void
    { const s = bedSrc(PK2, .7, 56), bp = biq('bandpass', 900, .5), g = gain(0); s.connect(bp); bp.connect(g); g.connect(panner(-.2, AMB));
      A(g.gain, t => .05 * per(t, WIND) * (.6 + .4 * gustC(t)) * (1 - smooth(DUR - .9, DUR - .12, t))); }
    // room tone indoors at dawn
    { const s = bedSrc(BR, 1, 60), lp = biq('lowpass', 170, .5), hpR = biq('highpass', 38, .5), g = gain(0); s.connect(lp); lp.connect(hpR); hpR.connect(g); g.connect(panner(0, AMB));
      A(g.gain, t => .08 * per(t, ROOM) * (shotI(t) === 3 ? 1 - smooth(C[3], C[3] + 1.6, t) : 1)); }
    // his bicycle: tyres (gravel crackle, roll, grass swish), chain; pan and distance follow the picture
    const sn = t => R.speed(t) / VMAX;
    const surf = t => R.surface(t);
    { const s = bedSrc(CRK, 1, 70), bp = biq('bandpass', 1400, .6), lp = biq('lowpass', 2600, .5), g = gain(0); s.connect(bp); bp.connect(lp); lp.connect(g); g.connect(heroIn);
      A(s.playbackRate, t => .45 + .8 * sn(t)); A(bp.frequency, t => 900 + 1800 * sn(t)); A(lp.frequency, t => 2000 + 2000 * sn(t));
      A(g.gain, t => { const k = surf(t) === 'gravel' ? 1 : surf(t) === 'yard' ? .6 : .12; return .42 * k * Math.pow(sn(t), .8) * tyreRide(t); }); }
    { const s = bedSrc(BR, 1, 71), lp = biq('lowpass', 300, .5), g = gain(0); s.connect(lp); lp.connect(g); g.connect(heroIn); A(g.gain, t => .14 * sn(t) * tyreRide(t)); }
    { const s = bedSrc(WH, 1, 72), bp = biq('bandpass', 1000, .8), lp = biq('lowpass', 2200, .5), g = gain(0); s.connect(bp); bp.connect(lp); lp.connect(g); g.connect(heroIn);
      A(g.gain, t => surf(t) === 'grass' ? .3 * Math.pow(sn(t), .7) * (.7 + .3 * n1(t * 3, 73)) : 0); }
    { const s = bedSrc(WH, 1, 74), bp = biq('bandpass', 2100, 4), lp = biq('lowpass', 2900, .5), g = gain(0); s.connect(bp); bp.connect(lp); lp.connect(g); g.connect(heroIn);
      A(g.gain, t => .12 * R.pedalling(t) * sn(t)); }
    A(MUS.gain, musicRide); A(AMB.gain, worldRide);
    A(heroIn.gain, heroProx); A(heroP.pan, t => clamp(1.35 * panX(heroX(t)), -.95, .95));
    A(mVerbOut.gain, t => (t >= T.bell[2] && t < T.contact - .3) ? 0 : .9);
    var clickBus = gain(.4); { const l = biq('lowpass', 6000, .5); clickBus.connect(l); l.connect(heroIn); }
    var nbTick = panner(panX(screenX('s10', T.fall, (S('s10').fallTo || [1040])[0])) + .15, G.foley);

    /* ---------- the contract ---------- */
    let lastT1 = -1, dirty = true;
    const GRID = .05;
    function schedule(t0, t1, offset) {
      const off = offset || 0, seek = dirty || Math.abs(t0 - lastT1) > 1e-4;
      if (seek) {
        const now = ac.currentTime;
        for (const [p, f] of autos) { p.cancelScheduledValues(now); p.setValueAtTime(f(t0), Math.max(now, t0 + off)); }
        master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(1, Math.max(now + .02, t0 + off));
      }
      for (let k = Math.floor(t0 / GRID + 1e-6) + 1; k * GRID <= t1 + 1e-9; k++) { const t = k * GRID; for (const [p, f] of autos) p.linearRampToValueAtTime(f(t), t + off); }
      for (const e of EV) {
        if (e.s >= t1) break;
        if (e.s >= t0) e.fn(e, e.s, off);
        else if (seek && e.s + e.d > t0 + .03) e.fn(e, t0, off);
      }
      lastT1 = t1; dirty = false;
    }
    function stop() {
      const now = ac.currentTime;
      master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0, now + .03);
      for (const s of live) { try { s.stop(now + .04); } catch (e) { /* not started or already stopped */ } }
      live.clear(); dirty = true;
    }
    return { schedule, stop };
  }
})();
