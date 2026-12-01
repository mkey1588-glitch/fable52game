// Render the film's score in headless Chrome and analyse it (you cannot listen, so measure).
//   node tools/audio_probe.mjs [--html dist/thousand-peaks.html] [--wav dist/score.wav] [--nowav]
// Prints: render timings, per-second RMS L/R + momentary loudness, peak / DC / NaN,
// integrated LUFS, spectral balance per section, stereo width, and event-onset accuracy.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes('--' + k);
const html = path.resolve(root, opt('html', 'dist/thousand-peaks.html'));
const wavOut = path.resolve(root, opt('wav', 'dist/score.wav'));
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--mute-audio', '--allow-file-access-from-files', '--window-size=640,360'] });
let code = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 640, height: 360 });
  const logs = [];
  page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warning' || t === 'warn') logs.push(`[${t}] ${m.text()}`.slice(0, 800)); });
  page.on('pageerror', e => logs.push('[pageerror] ' + String(e.stack || e).slice(0, 800)));
  const tNav = Date.now();
  await page.goto(pathToFileURL(html).href + '?shot=1&audio=1&scale=.25', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.K && window.K.ready === true', { timeout: 120000 });
  const tBoot = Date.now() - tNav;
  const ok = await page.evaluate(async () => { if (!K.audio || !K.audio.ready) return 'no K.audio.ready'; try { await K.audio.ready; return 'ok'; } catch (e) { return 'render failed: ' + e; } });
  const tAll = Date.now() - tNav;
  if (ok !== 'ok') { console.log(ok); code = 1; }
  else {
    const R = await page.evaluate(() => {
      const { L, R: Rr, sr, buses, events } = K.audio.mix, n = L.length, TAU = Math.PI * 2;
      const db = x => 20 * Math.log10(Math.max(1e-9, x));
      // K-weighting
      const mk = (fc, G, Q, hs) => { const A = Math.pow(10, G / 40), w0 = TAU * fc / sr, c = Math.cos(w0), al = Math.sin(w0) / (2 * Q); if (hs) { const sA = Math.sqrt(A), a0 = (A + 1) - (A - 1) * c + 2 * sA * al; return [A * ((A + 1) + (A - 1) * c + 2 * sA * al) / a0, -2 * A * ((A - 1) + (A + 1) * c) / a0, A * ((A + 1) + (A - 1) * c - 2 * sA * al) / a0, 2 * ((A - 1) - (A + 1) * c) / a0, ((A + 1) - (A - 1) * c - 2 * sA * al) / a0]; } const a0 = 1 + al; return [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, -2 * c / a0, (1 - al) / a0]; };
      const kw = X => { const out = new Float32Array(X.length); for (const f of [mk(1681.974450955533, 3.999843853973347, .7071752369554196, true), mk(38.13547087602444, 0, .5003270373238773, false)]) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const src = f === undefined ? X : (out.__done ? out : X); for (let i = 0; i < X.length; i++) { const x = src[i], y = f[0] * x + f[1] * x1 + f[2] * x2 - f[3] * y1 - f[4] * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] = y; } out.__done = true; } return out; };
      const KL = kw(L), KR = kw(Rr);
      const blk = sr / 10, nb = Math.floor(n / blk), e = new Float64Array(nb);
      for (let b = 0; b < nb; b++) { let s = 0; for (let i = b * blk; i < (b + 1) * blk; i++) s += KL[i] * KL[i] + KR[i] * KR[i]; e[b] = s / blk; }
      const loud = z => -0.691 + 10 * Math.log10(z + 1e-20);
      const win = (b0, w) => { let s = 0, c = 0; for (let b = b0; b < b0 + w; b++) { s += e[(b + nb) % nb]; c++; } return s / c; };
      // integrated
      const gates = []; for (let i = 0; i + 4 <= nb; i++) gates.push(win(i, 4));
      const g1 = gates.filter(z => loud(z) > -70), m1 = g1.reduce((a, b) => a + b, 0) / g1.length, g2 = g1.filter(z => loud(z) > loud(m1) - 10), integ = loud(g2.reduce((a, b) => a + b, 0) / g2.length);
      // short-term (3 s) distribution -> LRA
      const st = []; for (let i = 0; i + 30 <= nb; i += 10) st.push(loud(win(i, 30)));
      const stg = st.filter(x => x > -70 && x > integ - 20).sort((a, b) => a - b), lra = stg.length ? stg[Math.floor(stg.length * .95)] - stg[Math.floor(stg.length * .1)] : 0;
      // per second
      const sec = []; let peak = 0, peakT = 0, nan = 0, dcL = 0, dcR = 0;
      for (let s = 0; s < 90; s++) { let sl = 0, srr = 0, pk = 0, cor = 0; for (let i = s * sr; i < (s + 1) * sr; i++) { const l = L[i], r = Rr[i]; if (!(l === l) || !(r === r)) { nan++; continue; } sl += l * l; srr += r * r; cor += l * r; const a = Math.max(Math.abs(l), Math.abs(r)); if (a > pk) pk = a; dcL += l; dcR += r; } if (pk > peak) { peak = pk; peakT = s; } sec.push({ s, l: db(Math.sqrt(sl / sr)), r: db(Math.sqrt(srr / sr)), pk: db(pk), mom: loud(win(s * 10, 10)), corr: cor / Math.sqrt(sl * srr + 1e-20) }); }
      // spectrum per section (Hann 4096 FFT averaged)
      const fft = (re, im) => { const N = re.length; for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= N; len <<= 1) { const ang = -TAU / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < N; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const ar = re[i + j], ai = im[i + j], br = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, bi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr; re[i + j] = ar + br; im[i + j] = ai + bi; re[i + j + len / 2] = ar - br; im[i + j + len / 2] = ai - bi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
      const bands = [[20, 60, 'sub'], [60, 250, 'low'], [250, 1000, 'lmid'], [1000, 4000, 'mid'], [4000, 10000, 'high'], [10000, 20000, 'air']];
      const TT = events.T, SH = events.shotT || {};
      const sections = events.shotT ? [[0, TT.rise, 'stillness'], [TT.rise, SH.portrait, 'climb'], [SH.portrait, TT.key, 'broad'], [TT.key, SH.chase, 'roar/flyover'], [SH.chase, TT.rival, 'flight'], [TT.rival, SH.faceoff, 'rival'], [SH.faceoff, SH.clash, 'face-off'],
        [SH.clash, TT.plunge, 'fight'], [TT.plunge, TT.burst, 'underwater'], [TT.burst, TT.impact, 'storm'], [TT.impact, SH.rain, 'ringing'], [SH.rain, SH.part, 'sun shower'], [SH.part, TT.lanterns, 'parting'], [TT.lanterns, 90, 'lanterns']].map(([a, b, n]) => [+a.toFixed(2), +b.toFixed(2), n])
        : [[0, 9, 'sunset'], [9, 17, 'blue hour'], [17, 19.5, 'horn'], [19.5, 26, 'dread'], [26, 40, 'dragon'], [40, 46.5, 'strafe'], [46.5, 52, 'portrait'], [52, 63.3, 'ice'], [63.3, 68.3, 'duel'], [68.3, 71.5, 'clash'], [71.5, 75.5, 'blast'], [75.5, 78.5, 'impact'], [78.5, 84, 'collapse'], [84, 90, 'sunrise']];
      const spec = sections.map(([a, b, name]) => { const F = 4096, acc = new Float64Array(F / 2); let cnt = 0; for (let i0 = Math.floor(a * sr); i0 + F < b * sr; i0 += F) { const re = new Float64Array(F), im = new Float64Array(F); for (let i = 0; i < F; i++) { const w = .5 - .5 * Math.cos(TAU * i / F); re[i] = (L[i0 + i] + Rr[i0 + i]) * .5 * w; } fft(re, im); for (let k = 0; k < F / 2; k++) acc[k] += re[k] * re[k] + im[k] * im[k]; cnt++; } let tot = 0; for (let k = 1; k < F / 2; k++) tot += acc[k]; const out = { name, a, b }; for (const [lo, hi, nm] of bands) { let s = 0; for (let k = Math.ceil(lo * F / sr); k < Math.min(F / 2, hi * F / sr); k++) s += acc[k]; out[nm] = 10 * Math.log10(s / tot + 1e-12); } let sl = 0, srr = 0, cor = 0; for (let i = Math.floor(a * sr); i < b * sr; i++) { sl += L[i] * L[i]; srr += Rr[i] * Rr[i]; cor += L[i] * Rr[i]; } out.corr = cor / Math.sqrt(sl * srr + 1e-20); out.loud = loud(win(Math.floor(a * 10), Math.max(1, Math.floor((b - a) * 10)))); return out; });
      // onsets: first 2 ms frame above (pre-event median + thr dB)
      const T = events.T;
      const onset = (X, te, thr, look, local) => { const fr = Math.round(sr * .002), envAt = t => { const i0 = Math.round(t * sr); let s = 0; for (let i = i0; i < i0 + fr; i++) s += X[(i + n) % n] ** 2; return 10 * Math.log10(s / fr + 1e-14); }; const pre = []; for (let t = local ? te - .03 : te - .35; t < (local ? te - .006 : te - .06); t += .002) pre.push(envAt(t)); pre.sort((a, b) => a - b); const base = local ? pre[pre.length - 1] : pre[Math.floor(pre.length / 2)]; for (let t = te - .06; t < te + look; t += .002) { const v = envAt(t); if (v > base + thr && v > -70) return { dt: Math.round((t - te) * 1000), jump: +(v - base).toFixed(1) }; } return { dt: null, base: +base.toFixed(1) }; };
      const ev = [], TG = K.audio.mix.tags || {};
      const M = buses.mus, S = buses.sfx, solo = (tag, fb) => TG[tag] || fb;
      const AU = K.audio.mix.aut, segOn = (lane) => { const a = AU[lane], o = []; for (let i = 1; i < a.length; i++) if (a[i] > .004 && a[i - 1] <= .004) o.push((i - 1) / 100 + .01 * (.004 - a[i - 1]) / (a[i] - a[i - 1])); return o; };
      const pkT = (X, a, b) => { const fr = Math.round(sr * .02); let best = -1, bt = 0; for (let t = a; t < b; t += .01) { const i0 = Math.round(t * sr); let s2 = 0; for (let i = i0; i < i0 + fr; i++) s2 += X[i] * X[i]; if (s2 > best) { best = s2; bt = t; } } return bt; };
      const hits = [T.rise, SH.spiral, SH.summit, SH.portrait, SH.key, T.key, SH.chase, SH.sea, T.rival, SH.gold, SH.faceoff, SH.clash, SH.pursuit, SH.helix, SH.plunge, T.plunge, T.burst, T.burst + .3, SH.storm, T.impact];
      for (const t of hits) ev.push(['hit ' + t.toFixed(2), 'hits', t, onset(solo('hits', M), t, 10, .08, Math.abs(t - T.burst - .3) < .01)]);
      for (const [nm, tag, t, thr, look, loc] of [['temple bell .4', 'gong', .4, 12, .05], ['eruption splash', 'events', T.rise, 12, .05], ['plunge splash', 'events', T.plunge, 10, .05, 1], ['burst red', 'events', T.burst, 6, .05, 1], ['burst gold', 'events', T.burst + .3, 4, .05, 1],
        ['impact blast', 'events', T.impact, 10, .03, 1], ['bell lanterns', 'gong', T.lanterns, 10, .05], ['bell coil', 'gong', T.coil, 6, .05, 1], ['final gong', 'gong', T.end - 1.5, 6, .05, 1]]) ev.push([nm, tag, t, onset(solo(tag, S), t, thr, look, loc)]);
      for (const t of segOn('rRoar')) ev.push(['roar red (curve)', 'roar', t, onset(solo('roar', S), t, 10, .4, false)]);
      for (const t of segOn('gRoar')) ev.push(['roar gold (curve)', 'roar', t, onset(solo('roar', S), t, 10, .4, false)]);
      for (const t of segOn('rBreath')) ev.push(['fire (curve)', 'breath', t, onset(solo('breath', S), t, 10, .4, false)]);
      for (const t of segOn('gBreath')) ev.push(['lightning (curve)', 'breath', t, onset(solo('breath', S), t, 10, .4, false)]);
      const pk = { fly: [T.fly, pkT(solo('whoosh', S), T.fly - 1, T.fly + 1)], window: [T.window, pkT(solo('whoosh', S), T.window - .8, T.window + .8)] };
      const rmsSeg = (X, a, b) => { let s = 0; for (let i = Math.floor(a * sr); i < b * sr; i++) s += X[i] * X[i]; return db(Math.sqrt(s / ((b - a) * sr))); };
      const hush = { before: rmsSeg(M, T.window - .9, T.window - .2), during: rmsSeg(M, T.window - .05, T.window + .45), mixBefore: rmsSeg(L, T.window - .9, T.window - .2), mixDuring: rmsSeg(L, T.window - .05, T.window + .45) };
      const under = { before: rmsSeg(L, T.plunge - 1.5, T.plunge - .3), during: rmsSeg(L, T.plunge + .8, T.burst - .2), after: rmsSeg(L, T.burst + .2, T.burst + 1.5) };
      // loudest 400 ms windows (momentary)
      const top = []; for (let b = 0; b + 4 <= nb; b++) top.push([b / 10, loud(win(b, 4))]); top.sort((x, y) => y[1] - x[1]);
      const tops = []; for (const t of top) { if (tops.every(u => Math.abs(u[0] - t[0]) > 1.5)) tops.push(t); if (tops.length >= 8) break; }
      const autDump = [26.5, 28, 33, 41, 45.5, 48.5, 53, 57, 61, 64, 68.5, 72, 77, 87.5].map(t => { const i = Math.round(t * 100); return [t, AU.rD[i] | 0, AU.gD[i] | 0, +AU.rPan[i].toFixed(2), AU.rBodyD[i] | 0, AU.rRel[i] | 0, AU.gBodyD[i] | 0, AU.gRel[i] | 0]; });
      const loop = { end: rmsSeg(L, 89.0, 89.95), start: rmsSeg(L, 0, .5), seamJump: db(Math.abs(L[n - 1] - L[0]) + 1e-9) };
      // per-layer console: RMS (dB, dry, pre-master) + band split per section
      const layer = {}; const secs2 = [[0, T.rise], [T.rise, T.key], [T.key, T.rival], [T.rival, SH.clash], [SH.clash, T.plunge], [T.plunge, T.burst], [T.burst, T.impact], [T.impact, T.lanterns], [T.lanterns, 90]];
      for (const [tag, X] of Object.entries(TG)) layer[tag] = secs2.map(([a, b]) => { let s0 = 0, slo = 0, smid = 0, shi = 0; let l1 = 0, l2 = 0, h1 = 0; const al = 1 - Math.exp(-TAU * 250 / sr), ah = 1 - Math.exp(-TAU * 2500 / sr); for (let i = Math.floor(a * sr); i < b * sr; i++) { const x = X[i]; l1 += al * (x - l1); l2 += ah * (x - l2); s0 += x * x; slo += l1 * l1; shi += (x - l2) * (x - l2); } const N2 = (b - a) * sr; return [db(Math.sqrt(s0 / N2)), 10 * Math.log10(slo / (s0 + 1e-20) + 1e-12), 10 * Math.log10(shi / (s0 + 1e-20) + 1e-12)]; });
      return { info: K.audio.info, layer, tops, autDump, integ, lra, peak: db(peak), peakT, nan, dcL: dcL / n, dcR: dcR / n, sec, spec, ev, pk, hush, under, loop, secs2: secs2.map(x => x.map(v => +v.toFixed(1))) };
    });
    const f1 = x => (x === null || x === undefined || !isFinite(x)) ? '  -  ' : x.toFixed(1).padStart(6);
    console.log(`boot ${tBoot} ms   ready ${tAll} ms after navigation   render info: ${JSON.stringify(R.info)}`);
    console.log(`integrated ${R.integ.toFixed(2)} LUFS   LRA ${R.lra.toFixed(1)} LU   peak ${R.peak.toFixed(2)} dBFS @${R.peakT}s   NaN ${R.nan}   DC L ${R.dcL.toExponential(2)} R ${R.dcR.toExponential(2)}`);
    console.log('\n  s   rmsL   rmsR  peak   mom  corr |   s   rmsL   rmsR  peak   mom  corr |   s   rmsL   rmsR  peak   mom  corr');
    for (let i = 0; i < 30; i++) console.log([i, i + 30, i + 60].map(s => { const r = R.sec[s]; return `${String(s).padStart(3)} ${f1(r.l)} ${f1(r.r)} ${f1(r.pk)} ${f1(r.mom)} ${r.corr.toFixed(2).padStart(5)}`; }).join(' |'));
    console.log('\nsection          loud   corr |  sub   low  lmid   mid  high   air   (dB of total energy)');
    for (const s of R.spec) console.log(`${(s.name + ' ' + s.a + '-' + s.b).padEnd(16)} ${f1(s.loud)} ${s.corr.toFixed(2).padStart(5)} | ${['sub', 'low', 'lmid', 'mid', 'high', 'air'].map(k => f1(s[k])).join('')}`);
    console.log('\nevent onsets (first 2 ms frame above pre-event median + thr):');
    for (const [nm, bus, t, o] of R.ev) console.log(`  ${nm.padEnd(22)} ${bus}  t=${t.toFixed(2).padStart(6)}  ${o.dt === null ? 'NOT FOUND (base ' + o.base + ' dB)' : (o.dt >= 0 ? '+' : '') + o.dt + ' ms  (+' + o.jump + ' dB)'}`);
    for (const [k, [t, p]] of Object.entries(R.pk)) console.log(`  whoosh peak ${k.padEnd(8)} target ${t.toFixed(2)}  peak ${p.toFixed(2)}  (${((p - t) * 1000).toFixed(0)} ms)`);
    console.log(`  hush @window: music ${R.hush.before.toFixed(1)} -> ${R.hush.during.toFixed(1)} dB, mix ${R.hush.mixBefore.toFixed(1)} -> ${R.hush.mixDuring.toFixed(1)} dB   underwater: mix ${R.under.before.toFixed(1)} -> ${R.under.during.toFixed(1)} -> ${R.under.after.toFixed(1)} dB`);
    console.log('\nlayer (dry RMS dB | %low<250 | %high>2.5k) sections: ' + R.secs2.map(x => x.join('-')).join('  '));
    for (const [tag, v] of Object.entries(R.layer)) console.log(tag.padEnd(10) + v.map(([r, lo, hi]) => r < -70 ? '      .      ' : `${r.toFixed(0).padStart(4)}|${lo.toFixed(0).padStart(3)}|${hi.toFixed(0).padStart(3)} `).join(''));
    console.log('\nloudest 400 ms windows: ' + R.tops.map(([t, l]) => `${t.toFixed(1)}s ${l.toFixed(1)}`).join(' | '));
    if (R.autDump.length) console.log('automation [t, rD, gD, rPan, rBodyD, rRel, gBodyD, gRel]: ' + R.autDump.map(x => JSON.stringify(x)).join(' '));
    console.log(`\nloop: end ${R.loop.end.toFixed(1)} dB, start ${R.loop.start.toFixed(1)} dB, seam jump ${R.loop.seamJump.toFixed(1)} dB`);
    for (const spec of (opt('spectro') ? opt('spectro').split(',') : [])) {
      const [spf, rr] = spec.split('@'); const rg = (rr || opt('range') || '0:90').split(':').map(Number);
      const png = await page.evaluate((ra, rb) => {
        const { L, R, sr, events } = K.audio.mix, W = 1800, H = 540, F = 2048, TAU = Math.PI * 2, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H);
        const fft = (re, im) => { const N = re.length; for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= N; len <<= 1) { const ang = -TAU / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < N; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const h = i + j + len / 2, br = re[h] * cr - im[h] * ci, bi = re[h] * ci + im[h] * cr; re[h] = re[i + j] - br; im[h] = im[i + j] - bi; re[i + j] += br; im[i + j] += bi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
        const f0 = 25, f1 = 18000;
        for (let x = 0; x < W; x++) { const i0 = Math.floor((ra + x / W * (rb - ra)) * sr) - F / 2, re = new Float64Array(F), im = new Float64Array(F); for (let i = 0; i < F; i++) { const k = (i0 + i + L.length) % L.length; re[i] = (L[k] + R[k]) * .5 * (.5 - .5 * Math.cos(TAU * i / F)); } fft(re, im);
          for (let y = 0; y < H; y++) { const f = f0 * Math.pow(f1 / f0, 1 - y / H), k = Math.min(F / 2 - 1, Math.round(f * F / sr)), d = 10 * Math.log10(re[k] * re[k] + im[k] * im[k] + 1e-12), v = Math.max(0, Math.min(1, (d + 30) / 75)); const o = (y * W + x) * 4; img.data[o] = 255 * Math.min(1, v * 1.6); img.data[o + 1] = 255 * Math.max(0, Math.min(1, v * 1.8 - .6)); img.data[o + 2] = 255 * Math.max(0, Math.min(1, (v < .4 ? v * 1.5 : 1.6 - v * 1.4))); img.data[o + 3] = 255; } }
        const X = t => (t - ra) / (rb - ra) * W; g.putImageData(img, 0, 0); g.fillStyle = 'rgba(255,255,255,.5)'; for (const t of events.cuts) g.fillRect(X(t), 0, 1, 14);
        g.fillStyle = 'rgba(0,255,0,.8)'; for (const k of Object.keys(events.T)) g.fillRect(X(events.T[k]), H - 14, 1, 14);
        g.fillStyle = '#fff'; g.font = '11px monospace'; const st = rb - ra > 30 ? 5 : rb - ra > 8 ? 1 : .25; for (let t = Math.ceil(ra / st) * st; t <= rb; t += st) g.fillText(String(+t.toFixed(2)), X(t) + 2, 26); for (const f of [50, 100, 250, 500, 1000, 2500, 5000, 10000]) g.fillText(f >= 1000 ? f / 1000 + 'k' : String(f), 2, (1 - Math.log(f / f0) / Math.log(f1 / f0)) * H);
        return c.toDataURL('image/png').split(',')[1];
      }, rg[0], rg[1]);
      const sp = path.resolve(root, spf); fs.mkdirSync(path.dirname(sp), { recursive: true }); fs.writeFileSync(sp, Buffer.from(png, 'base64')); console.log('wrote', path.relative(root, sp));
    }
    if (!has('nowav')) {
      const nB = await page.evaluate(() => { const { L, R } = K.audio.mix, n = L.length, b = new Int16Array(n * 2); for (let i = 0; i < n; i++) { b[2 * i] = Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))); b[2 * i + 1] = Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))); } window.__wav = new Uint8Array(b.buffer); return window.__wav.length; });
      const chunks = []; const CH = 3 << 20;
      for (let o = 0; o < nB; o += CH) { const b64 = await page.evaluate((o, CH) => { const u = window.__wav.subarray(o, o + CH); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }, o, CH); chunks.push(Buffer.from(b64, 'base64')); }
      const data = Buffer.concat(chunks), hdr = Buffer.alloc(44), sr = 44100;
      hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + data.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(sr, 24); hdr.writeUInt32LE(sr * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(data.length, 40);
      fs.mkdirSync(path.dirname(wavOut), { recursive: true }); fs.writeFileSync(wavOut, Buffer.concat([hdr, data])); console.log('wrote', path.relative(root, wavOut), (data.length / 1048576).toFixed(1), 'MB');
    }
    const errs = await page.evaluate(() => K.errors); if (errs.length) { console.log('--- K.errors ---'); errs.slice(0, 12).forEach(e => console.log(e)); }
  }
  if (logs.length) { console.log('--- console ---'); [...new Set(logs)].slice(0, 25).forEach(l => console.log(l)); }
} finally { await browser.close(); }
process.exit(code);
