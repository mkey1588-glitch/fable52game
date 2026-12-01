/* Harbour tug sound module. Pure Web Audio synthesis (V3: 3-bus mixer + water cannon). */
window.UTAudio = function createAudio() {
  'use strict';
  var NAMES = [
    'resume', 'suspend', 'setMaster', 'setEngineVol', 'setRadioVol', 'setPaused',
    'setEngine', 'setEngineProfile', 'setStorm', 'setTension', 'setStrain',
    'setWaterCannon', 'setKnock', 'ping', 'horn', 'ferryHorn', 'fogHorn',
    'relayTrip', 'splash', 'thud', 'hookFire', 'hookLatch', 'ropeSnap',
    'release', 'gust', 'shipGroan', 'radio', 'chime', 'success', 'fail'
  ];
  function noop() { var o = {}; NAMES.forEach(function (n) { o[n] = function () {}; }); return o; }

  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return noop();

  try {
    var ctx = new AC();
    var R = Math.random;
    function c(v, a, b) { v = +v; if (!isFinite(v)) v = a; return v < a ? a : v > b ? b : v; }
    function now() { return ctx.currentTime; }
    function gainN(v, dest) { var g = ctx.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g; }
    function filt(type, f, q, dest) {
      var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f;
      if (q != null) b.Q.value = q; if (dest) b.connect(dest); return b;
    }
    function sm(p, v, tc) { p.setTargetAtTime(v, now(), tc || 0.1); }
    function ramp(p, a, b, t, d) { p.setValueAtTime(a, t); p.exponentialRampToValueAtTime(Math.max(b, 0.001), t + d); }

    /* master & sub-buses */
    var master = gainN(0.8);
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5;
    comp.attack.value = 0.005; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ctx.destination);
    var sfx = gainN(1, master);          /* one-shots */
    var loops = gainN(1, master);        /* continuous beds, ducked on pause */
    var engBus = gainN(0.85, loops);     /* engine sub-bus */
    var radioBus = gainN(0.9, sfx);      /* radio & signal cues sub-bus */

    /* noise buffers */
    function mkBuf(kind) {
      var n = ctx.sampleRate * 3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), l = 0, i, w;
      for (i = 0; i < n; i++) {
        w = R() * 2 - 1;
        if (kind) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w;
      }
      return b;
    }
    var white = mkBuf(0), brown = mkBuf(1);
    function loopNoise(buf) {
      var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
      s.start(0, R() * 2); return s;
    }
    function shape(k) {
      var n = 256, cv = new Float32Array(n), i, x;
      for (i = 0; i < n; i++) { x = i / (n / 2) - 1; cv[i] = Math.tanh(x * k); }
      var w = ctx.createWaveShaper(); w.curve = cv; return w;
    }

    /* one-shot helpers */
    function burst(t, dur, type, f0, f1, q, peak, dest, att) {
      var s = ctx.createBufferSource(); s.buffer = white;
      var f = filt(type, f0, q), g = ctx.createGain();
      ramp(f.frequency, f0, f1, t, dur);
      att = att || 0.005;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(dest || sfx);
      s.start(t, R() * 2); s.stop(t + dur + 0.05);
    }
    function tone(type, f0, f1, t, dur, peak, dest, att, lp) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; ramp(o.frequency, f0, f1, t, dur);
      att = att || 0.005;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      if (lp) { g.connect(filt('lowpass', lp, 0.7, dest || sfx)); } else g.connect(dest || sfx);
      o.start(t); o.stop(t + dur + 0.05);
    }

    /* ---------- engine ---------- */
    var engPitch = 1.0;
    var eng = gainN(0, engBus);
    var pulse = gainN(0.6, eng);
    var lfo = ctx.createOscillator(); lfo.frequency.value = 6;
    var lfoD = gainN(0.4, pulse.gain); lfo.connect(lfoD); lfo.start();
    var eo1 = ctx.createOscillator(); eo1.type = 'sawtooth'; eo1.frequency.value = 40;
    var eo2 = ctx.createOscillator(); eo2.type = 'triangle'; eo2.frequency.value = 80;
    var eLP = filt('lowpass', 180, 0.8, pulse);
    var eSh = shape(2.5);
    var eo2g = gainN(0.5);
    eo1.connect(eSh); eSh.connect(eLP); eo2.connect(eo2g); eo2g.connect(eLP);
    var eoGain = gainN(0.9); eLP.disconnect(); eLP.connect(eoGain); eoGain.connect(pulse);
    eo1.start(); eo2.start();
    var eNoise = loopNoise(brown), eNF = filt('lowpass', 400, 0.7), eNG = gainN(0.05);
    eNoise.connect(eNF); eNF.connect(eNG); eNG.connect(pulse);
    /* grit + turbo */
    var gritSh = shape(12), gritG = gainN(0), gritF = filt('lowpass', 500, 0.7);
    eo1.connect(gritSh); gritSh.connect(gritF); gritF.connect(gritG); gritG.connect(pulse);
    var turbo = ctx.createOscillator(); turbo.type = 'sine'; turbo.frequency.value = 600;
    var turboG = gainN(0), turboF = filt('bandpass', 1200, 1.5);
    turbo.connect(turboF); turboF.connect(turboG); turboG.connect(engBus); turbo.start();

    function setEngineProfile(pitchScale) {
      engPitch = c(pitchScale, 0.65, 1.35);
    }

    function setEngine(throttle, speed01, boost) {
      var a = Math.abs(c(throttle, -1, 1)), s = c(speed01, 0, 1), b = boost ? 1 : 0;
      var p = c(0.6 * a + 0.5 * s, 0, 1);
      var f = (36 + 16 * p + 3 * b) * engPitch;
      sm(eo1.frequency, f, 0.15); sm(eo2.frequency, f * 2.01, 0.15);
      sm(lfo.frequency, (5 + 13 * p) * Math.sqrt(engPitch), 0.2);
      sm(lfoD.gain, 0.4 - 0.12 * p, 0.2);
      sm(eLP.frequency, (160 + 450 * p) * (0.85 + 0.15 * engPitch), 0.15);
      sm(eNF.frequency, 300 + 1500 * p, 0.2);
      sm(eNG.gain, 0.04 + 0.2 * p, 0.2);
      sm(eng.gain, 0.16 + 0.4 * p, 0.15);
      sm(gritG.gain, b ? 0.35 : 0, 0.25);
      sm(turboG.gain, b ? 0.035 + 0.03 * p : 0, b ? 0.6 : 0.2);
      sm(turbo.frequency, b ? (900 + 1800 * p) * engPitch : 500, 0.7);
      sm(turboF.frequency, b ? (1200 + 1800 * p) * engPitch : 800, 0.7);
    }

    /* ---------- water cannon (Aegis firefighting jet) ---------- */
    var wcGain = gainN(0, loops);
    var wcNoise = loopNoise(white), wcBP = filt('bandpass', 950, 0.9, wcGain);
    wcNoise.connect(wcBP);
    var wcPump = ctx.createOscillator(); wcPump.type = 'sawtooth'; wcPump.frequency.value = 110;
    var wcPumpLP = filt('lowpass', 240, 0.8, gainN(0.14, wcGain));
    wcPump.connect(wcPumpLP); wcPump.start();
    var wcOn = false;
    function setWaterCannon(on) {
      on = !!on; if (on === wcOn) return; wcOn = on;
      sm(wcGain.gain, on ? 0.34 : 0, on ? 0.05 : 0.1);
    }

    /* ---------- storm ---------- */
    var storm = 0;
    var wind = loopNoise(white), windF = filt('bandpass', 500, 0.9), windS = gainN(0.7), windG = gainN(0.05);
    wind.connect(windF); windF.connect(windS); windS.connect(windG); windG.connect(loops);
    var rain = loopNoise(white), rainF = filt('highpass', 3500, 0.5), rainG = gainN(0.05);
    rain.connect(rainF); rainF.connect(rainG); rainG.connect(loops);
    var sea = loopNoise(brown), seaF = filt('lowpass', 350, 0.6), seaS = gainN(0.7), seaG = gainN(0.08);
    sea.connect(seaF); seaF.connect(seaS); seaS.connect(seaG); seaG.connect(loops);
    function setStorm(level) {
      storm = c(level, 0, 1); var l = storm;
      sm(windG.gain, 0.02 + 0.3 * Math.pow(l, 1.4), 0.4);
      sm(rainG.gain, 0.04 + 0.1 * l, 0.4);
      sm(rainF.frequency, 3500 - 1500 * l, 0.4);
      sm(seaG.gain, 0.06 + 0.2 * l, 0.5);
      sm(seaF.frequency, 300 + 350 * l, 0.5);
    }
    setStorm(0);

    /* ---------- tension & critical metallic strain ---------- */
    var tension = 0, nextCreak = 0, strain = 0, nextStrainTick = 0;
    var tBus = gainN(1, loops);
    function creak(u) {
      var t = now() + 0.02, dur = 0.35 + R() * 0.6 + 0.3 * u, f = 90 + R() * 70 + 60 * u;
      var o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t);
      o.frequency.linearRampToValueAtTime(f * (0.7 + R() * 0.6), t + dur);
      var fm = ctx.createOscillator(); fm.frequency.value = 18 + R() * 25;
      var fmg = gainN(f * 0.25); fm.connect(fmg); fmg.connect(o.frequency);
      var bp = filt('bandpass', 220 + R() * 250, 6), g = ctx.createGain();
      var pk = 0.12 + 0.5 * u;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(pk, t + dur * 0.3);
      g.gain.linearRampToValueAtTime(pk * 0.6, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(bp); bp.connect(g); g.connect(tBus);
      o.start(t); fm.start(t); o.stop(t + dur + 0.05); fm.stop(t + dur + 0.05);
    }
    function setTension(t) { tension = c(t, 0, 1); }

    var stGain = gainN(0, tBus);
    var stPulse = gainN(0.68, stGain);
    var stLfo = ctx.createOscillator(); stLfo.type = 'sine'; stLfo.frequency.value = 7;
    var stLfoG = gainN(0.32, stPulse.gain); stLfo.connect(stLfoG); stLfo.start();
    var stBP = filt('bandpass', 190, 4.5, stPulse);
    var stSh = shape(4.5); stSh.connect(stBP);
    var stO1 = ctx.createOscillator(); stO1.type = 'sawtooth'; stO1.frequency.value = 56;
    var stO2 = ctx.createOscillator(); stO2.type = 'sawtooth'; stO2.frequency.value = 59.2;
    var stO3 = ctx.createOscillator(); stO3.type = 'triangle'; stO3.frequency.value = 162;
    var stFm = ctx.createOscillator(); stFm.type = 'sine'; stFm.frequency.value = 21;
    var stFmG = gainN(28); stFm.connect(stFmG); stFmG.connect(stO3.frequency);
    var stO1g = gainN(0.42, stSh), stO2g = gainN(0.40, stSh), stO3g = gainN(0.26, stSh);
    stO1.connect(stO1g); stO2.connect(stO2g); stO3.connect(stO3g);
    stO1.start(); stO2.start(); stO3.start(); stFm.start();

    function setStrain(level) {
      strain = c(level, 0, 1);
      if (strain > 0.01) {
        sm(stGain.gain, 0.08 + 0.34 * strain, 0.06);
        sm(stO1.frequency, 56 + 22 * strain, 0.08);
        sm(stO2.frequency, 59.2 + 24 * strain, 0.08);
        sm(stO3.frequency, 162 + 68 * strain, 0.08);
        sm(stBP.frequency, 190 + 180 * strain, 0.08);
        sm(stLfo.frequency, 6.5 + 5.5 * strain, 0.08);
      } else {
        sm(stGain.gain, 0, 0.08);
      }
    }

    function metalStrainPing(s) {
      var t = now() + 0.01;
      tone('sine', 74 + 14 * s, 52, t, 0.18, 0.16 + 0.22 * s, tBus, 0.004);
      [[390, 0.07], [685, 0.06], [1120, 0.045]].forEach(function (h) {
        var f = h[0] * (0.94 + R() * 0.14);
        tone('square', f, f * 0.96, t, 0.09 + 0.05 * R(), h[1] * (0.45 + 0.65 * s), tBus, 0.002, 2600);
      });
    }

    /* ---------- knock SOS ---------- */
    var K = [0, 0.2, 0.4, 1.0, 1.6, 2.2, 3.2, 3.4, 3.6], KLEN = 5.6;
    var knockVol = 0, knockStart = null, knockIdx = 0, paused = false;
    var kPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    var kBus = gainN(1);
    if (kPan) { kBus.connect(kPan); kPan.connect(loops); } else kBus.connect(loops);
    function knock(t, v) {
      burst(t, 0.05, 'bandpass', 1200, 500, 1.2, 0.5 * v, kBus, 0.002);
      tone('sine', 190, 170, t, 0.28, 0.55 * v, kBus, 0.002);
      tone('sine', 410, 380, t, 0.12, 0.15 * v, kBus, 0.002);
    }
    function setKnock(vol, pan) {
      knockVol = c(vol, 0, 1);
      if (kPan) sm(kPan.pan, c(pan, -1, 1), 0.05);
    }

    /* ---------- scheduler ---------- */
    var nextSweep = 0;
    function tick() {
      try {
        if (ctx.state !== 'running') return;
        var t = now();
        if (t >= nextSweep) {
          nextSweep = t + 1.5 + R() * 2.5;
          var l = storm;
          sm(windF.frequency, 250 + 500 * l + R() * (300 + 900 * l), 0.9);
          sm(windF.Q, 0.6 + R() * 1.5, 0.9);
          sm(windS.gain, 0.35 + R() * 0.65, 1.2);
          sm(seaS.gain, 0.3 + R() * 0.7, 1.6);
        }
        if (tension > 0.35 && t >= nextCreak && !paused) {
          var u = (tension - 0.35) / 0.65;
          creak(u);
          nextCreak = t + (2.8 - 2.2 * u) * (0.5 + R());
        }
        if (strain > 0.02 && t >= nextStrainTick && !paused) {
          metalStrainPing(strain);
          nextStrainTick = t + (0.42 - 0.26 * strain) * (0.7 + R() * 0.6);
        }
        if (knockVol < 0.003 || paused) { knockStart = null; return; }
        if (knockStart === null) { knockStart = t + 0.05; knockIdx = 0; }
        for (var n = 0; n < 12; n++) {
          var tt = knockStart + K[knockIdx];
          if (tt > t + 0.35) break;
          if (tt >= t - 0.05) knock(Math.max(tt, t), knockVol);
          if (++knockIdx >= K.length) { knockIdx = 0; knockStart += KLEN; }
        }
      } catch (e) {}
    }
    setInterval(tick, 100);

    /* ---------- one-shots & radio cues ---------- */
    var echo = ctx.createDelay(1), echoFb = gainN(0.4), echoLP = filt('lowpass', 2200, 0.5), echoIn = gainN(1);
    echo.delayTime.value = 0.29;
    echoIn.connect(echo); echo.connect(echoLP); echoLP.connect(echoFb); echoFb.connect(echo);
    echoLP.connect(gainN(0.6, radioBus));
    function ping(s) {
      s = c(s, 0, 1); var t = now() + 0.01, f = 620 + 900 * s, pk = 0.12 + 0.25 * s;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(radioBus); g.connect(echoIn); o.start(t); o.stop(t + 0.75);
    }

    var hornG = gainN(0, radioBus), hornLP = filt('lowpass', 1100, 0.8, hornG), hornOn = false;
    [220, 277.2].forEach(function (f) {
      var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      var og = gainN(0.35, hornLP); o.connect(og); o.start();
      var o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f * 1.004;
      var og2 = gainN(0.25, hornLP); o2.connect(og2); o2.start();
    });
    function horn(on) {
      on = !!on; if (on === hornOn) return; hornOn = on;
      var t = now(), p = hornG.gain;
      p.cancelScheduledValues(t); p.setValueAtTime(p.value, t);
      p.linearRampToValueAtTime(on ? 0.5 : 0, t + (on ? 0.06 : 0.25));
    }

    function ferryHorn(d) {
      d = c(d, 0, 1); var t = now() + 0.02, dur = 3, pk = 0.55 * (1 - 0.65 * d);
      var g = ctx.createGain(), lp = filt('lowpass', 1400 - 1000 * d, 0.8, g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + 0.35);
      g.gain.setValueAtTime(pk, t + 2.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(radioBus);
      [[90, 0.5], [90.7, 0.4], [180, 0.25], [270, 0.14], [135, 0.1]].forEach(function (h) {
        var o = ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(h[0] * 0.96, t); o.frequency.linearRampToValueAtTime(h[0], t + 0.3);
        var og = gainN(h[1], lp); o.connect(og); o.start(t); o.stop(t + dur + 0.05);
      });
    }

    function fogHorn() {
      var t = now() + 0.02, dur = 3.2;
      var g = ctx.createGain(), lp = filt('lowpass', 420, 0.7, g);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.42, t + 0.55);
      g.gain.setValueAtTime(0.38, t + 2.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(radioBus);
      [[72, 0.55], [72.6, 0.45], [144, 0.28]].forEach(function (h) {
        var o = ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(h[0] * 0.97, t);
        o.frequency.linearRampToValueAtTime(h[0], t + 0.45);
        var og = gainN(h[1], lp); o.connect(og);
        o.start(t); o.stop(t + dur + 0.06);
      });
    }

    function relayTrip(restored) {
      var t = now() + 0.005;
      burst(t, 0.06, 'bandpass', restored ? 1800 : 1200, restored ? 2600 : 400, 1.5, 0.35, radioBus, 0.002);
      tone('square', restored ? 160 : 320, restored ? 360 : 88, t + 0.02, restored ? 0.35 : 0.48, 0.16, radioBus, 0.005, 1600);
      tone('sine', restored ? 110 : 180, restored ? 220 : 62, t + 0.02, 0.42, 0.24, radioBus, 0.005);
    }

    function splash(i) {
      i = c(i, 0, 1); var t = now() + 0.005;
      burst(t, 0.35 + 0.4 * i, 'bandpass', 3500, 500, 0.8, 0.1 + 0.35 * i, sfx, 0.01);
      burst(t, 0.2 + 0.2 * i, 'highpass', 2500, 1500, 0.5, 0.05 + 0.15 * i, sfx, 0.005);
    }
    function thud(i) {
      i = c(i, 0, 1); var t = now() + 0.005;
      tone('sine', 90, 32, t, 0.6, 0.3 + 0.6 * i, sfx, 0.004);
      burst(t, 0.1, 'lowpass', 800, 200, 0.8, 0.2 + 0.4 * i, sfx, 0.002);
      [[310, 0.12], [517, 0.08], [843, 0.05]].forEach(function (h) {
        tone('square', h[0], h[0] * 0.98, t, 0.25 + 0.3 * i, h[1] * (0.3 + i), sfx, 0.002, 2500);
      });
      splash(i * 0.6);
    }
    function hookFire() {
      var t = now() + 0.005;
      burst(t, 0.4, 'bandpass', 400, 3200, 1.5, 0.3, sfx, 0.15);
    }
    function hookLatch() {
      var t = now() + 0.005;
      [0, 0.09].forEach(function (dt, k) {
        burst(t + dt, 0.03, 'highpass', 3000, 3000, 0.5, 0.3, sfx, 0.001);
        [[230, 0.3], [377, 0.22], [611, 0.16], [1010, 0.08]].forEach(function (h) {
          tone('square', h[0], h[0] * 0.99, t + dt, 0.5 - 0.2 * k, h[1] * (k ? 1 : 0.7), sfx, 0.001, 3000);
        });
      });
      tone('sine', 80, 50, t, 0.3, 0.4, sfx, 0.003);
    }
    function ropeSnap() {
      var t = now() + 0.005;
      burst(t, 0.06, 'highpass', 2500, 2500, 0.5, 0.7, sfx, 0.001);
      burst(t + 0.02, 0.3, 'bandpass', 6000, 800, 2, 0.35, sfx, 0.002);
      tone('sine', 140, 60, t, 0.2, 0.3, sfx, 0.002);
    }
    function release() {
      var t = now() + 0.005;
      tone('sine', 130, 65, t, 0.18, 0.4, sfx, 0.003);
      burst(t, 0.03, 'lowpass', 1500, 500, 0.8, 0.25, sfx, 0.001);
      burst(t + 0.08, 0.6, 'bandpass', 900, 250, 2.5, 0.18, sfx, 0.12);
    }
    function gust() {
      var t = now() + 0.01, s = ctx.createBufferSource(); s.buffer = white;
      var f = filt('bandpass', 300, 1.2), g = ctx.createGain();
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1100, t + 0.9);
      f.frequency.exponentialRampToValueAtTime(350, t + 2);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.9);
      g.gain.linearRampToValueAtTime(0.0001, t + 2.1);
      s.connect(f); f.connect(g); g.connect(sfx); s.start(t, R() * 2); s.stop(t + 2.2);
    }
    function shipGroan() {
      var t = now() + 0.01, dur = 2.5, g = ctx.createGain(), lp = filt('lowpass', 260, 4, g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.8);
      g.gain.linearRampToValueAtTime(0.35, t + 1.6); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      g.connect(sfx);
      [[46, 28], [62, 38]].forEach(function (h) {
        var o = ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(h[0], t); o.frequency.linearRampToValueAtTime(h[1], t + dur);
        var m = ctx.createOscillator(); m.frequency.value = 7 + R() * 4;
        var mg = gainN(3, o.frequency); m.connect(mg);
        o.connect(lp); o.start(t); m.start(t); o.stop(t + dur + 0.05); m.stop(t + dur + 0.05);
      });
      lp.frequency.setValueAtTime(180, t); lp.frequency.linearRampToValueAtTime(320, t + 1.2);
      lp.frequency.linearRampToValueAtTime(150, t + dur);
    }
    function radio() {
      var t = now() + 0.005;
      [0, 0.09].forEach(function (dt, k) {
        burst(t + dt, 0.05, 'bandpass', k ? 2200 : 1600, k ? 1800 : 1400, 2, 0.25, radioBus, 0.003);
      });
      tone('sine', 1100, 1100, t + 0.09, 0.04, 0.05, radioBus, 0.003);
    }
    function chime() {
      var t = now() + 0.005;
      tone('sine', 1320, 1320, t, 0.14, 0.18, radioBus, 0.003);
      tone('sine', 2640, 2640, t, 0.08, 0.04, radioBus, 0.003);
    }
    function success() {
      var t = now() + 0.01;
      [523.25, 659.25, 783.99].forEach(function (f, i) {
        var d = i === 2 ? 0.7 : 0.35;
        tone('triangle', f, f, t + i * 0.22, d, 0.25, radioBus, 0.02, 3000);
        tone('sine', f * 2, f * 2, t + i * 0.22, d * 0.8, 0.05, radioBus, 0.02);
      });
    }
    function fail() {
      var t = now() + 0.01;
      tone('triangle', 233, 228, t, 0.55, 0.3, radioBus, 0.02, 1200);
      tone('triangle', 155.6, 140, t + 0.4, 0.8, 0.32, radioBus, 0.02, 900);
      tone('sine', 77.8, 70, t + 0.4, 0.8, 0.2, radioBus, 0.02);
    }

    /* ---------- control ---------- */
    function resume() { if (ctx.state === 'suspended') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } }
    function suspend() { if (ctx.state === 'running' && ctx.suspend) { var p = ctx.suspend(); if (p && p.catch) p.catch(function () {}); } }
    function setMaster(v) { sm(master.gain, c(v, 0, 1), 0.05); }
    function setEngineVol(v) { sm(engBus.gain, c(v, 0, 1), 0.05); }
    function setRadioVol(v) { sm(radioBus.gain, c(v, 0, 1), 0.05); }
    function setPaused(p) { paused = !!p; sm(loops.gain, paused ? 0 : 1, 0.06); }

    var impl = {
      resume: resume, suspend: suspend, setMaster: setMaster, setEngineVol: setEngineVol,
      setRadioVol: setRadioVol, setPaused: setPaused, setEngine: setEngine,
      setEngineProfile: setEngineProfile, setStorm: setStorm, setTension: setTension,
      setStrain: setStrain, setWaterCannon: setWaterCannon, setKnock: setKnock,
      ping: ping, horn: horn, ferryHorn: ferryHorn, fogHorn: fogHorn, relayTrip: relayTrip,
      splash: splash, thud: thud, hookFire: hookFire, hookLatch: hookLatch,
      ropeSnap: ropeSnap, release: release, gust: gust, shipGroan: shipGroan,
      radio: radio, chime: chime, success: success, fail: fail
    };
    var api = {};
    NAMES.forEach(function (n) {
      api[n] = function () { try { return impl[n].apply(null, arguments); } catch (e) {} };
    });
    setEngine(0, 0, false);
    return api;
  } catch (e) {
    return noop();
  }
};
