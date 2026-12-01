// Dimension screen: waveform list on the left (blue), stereo amount as a small centred slider (ochre),
// the left - right filter frequencies as numbers (gray), a scope figure that opens sideways with the
// stereo amount, and the resonance as a red peak on the right. While a note sounds the figure is a
// live scope of it: one period of the waveform, as tall as the sound is loud, turning and swaying
// with the stereo sweep. In silence it settles on the plain shape of the chosen wave, which gains
// detail with the cutoff.
import { cutoffHz } from '../../shared/defs/engine-dimension.js';

const ROW_Y = [31.5, 51, 70.5, 89.5, 109, 128.5];
const ROW_WAVE = [0, 1, 2, 3, 4, 0];
const GRID_Y = [41.3, 60.7, 80, 99.3, 118.7, 138];
const AX = 70, TOP = 22, BOTTOM = 138, RIGHT = 308, MID = 168.5, HALF = 52.5;
const TAU = Math.PI * 2;
const DASH = [3, 2.6], SOLID = [];
const HK = ['h0', 'h1', 'h2', 'h3'];
const amp = new Float32Array(8), phs = new Float32Array(8);
const LN = 64, live = new Float32Array(LN), hi = [0, 0, 0, 0];
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// turn of the figure, stereo sway, clock of the noise shape: they only run while there is sound
let rot = 0, sway = 0, nt = 0, ready = false;

const hzText = (hz) => (hz >= 10000 ? (hz / 1000).toFixed(1) + 'K' : String(hz >= 1000 ? Math.round(hz / 10) * 10 : Math.round(hz)));

function icon(g, wave, y, color, lw) {
  const x = 14;
  if (wave === 0) {
    g.rect(x, y - 6.5, 36, 13, color, { r: 2.5, w: lw });
    g.text('NOISE', x + 18, y, { size: 5.5, color, align: 'center' });
  } else if (wave === 1) {
    g.poly([x, y + 5, x + 8, y + 5, x + 8, y - 5, x + 11.5, y - 5, x + 11.5, y + 5, x + 24, y + 5, x + 24, y - 5, x + 27.5, y - 5, x + 27.5, y + 5, x + 36, y + 5], color, { w: lw });
  } else if (wave === 2) {
    g.poly([x, y + 5, x + 8, y + 5, x + 8, y - 5, x + 17, y - 5, x + 17, y + 5, x + 26, y + 5, x + 26, y - 5, x + 36, y - 5], color, { w: lw });
  } else {
    g.poly([x, y + 5, x + 12, y - 5, x + 12, y + 5, x + 24, y - 5, x + 24, y + 5, x + 36, y - 5], color, { w: lw });
    if (wave === 4) {
      g.rect(x + 24, y - 2, 21, 9.5, '#000', { fill: true, r: 2.5 });
      g.rect(x + 24, y - 2, 21, 9.5, color, { r: 2.5, w: lw });
      g.text('SUB', x + 34.5, y + 2.8, { size: 4.6, color, align: 'center', w: 1.4 });
    }
  }
}

// harmonic recipe of the scope figure for the current sound; it glides when the sound is changed
function recipe(wave, cut, res, t, k) {
  const top = 1 + cut * 6, kr = Math.min(7, Math.round(top));
  let sum = 0;
  for (let h = 1; h <= 7; h++) {
    let a = 0, p = 0;
    if (wave === 0) { a = 0.55 * Math.sin(t * (0.9 * h + 0.6) + h * h); p = t * 0.7 * h; }
    else if (wave === 1) { a = (2.4 * Math.sin(Math.PI * h * 0.12)) / h; p = Math.PI / 2; }
    else if (wave === 2) a = h & 1 ? 1.2 / h : 0;
    else a = (wave === 4 ? 0.8 : 1) / h;
    const w = top - h + 1;
    a *= w <= 0 ? 0 : w >= 1 ? 1 : w;
    if (h === kr) a += res * 0.6;
    amp[h] += (a - amp[h]) * k; phs[h] += (p - phs[h]) * k;
    if (Math.abs(amp[h]) < 1e-4 && a === 0) amp[h] = 0;
    sum += Math.abs(amp[h]);
  }
  return sum < 1 ? 1 : 0.6 + sum * 0.55;
}

// Live waveform: one period (from a rising zero crossing to the next one that looks the same),
// resampled to LN points, scaled to peak 1 and low-passed so it changes smoothly.
function follow(sc, k) {
  const n = sc ? sc.length : 0;
  if (n < 32) { for (let i = 0; i < LN; i++) live[i] -= live[i] * k; return; }
  let z0 = -1, z1 = -1, best = 1e9;
  for (let i = 1; i < n >> 1; i++) if (sc[i - 1] < 0 && sc[i] >= 0) { z0 = i; break; }
  if (z0 >= 0) {
    for (let i = z0 + 6; i < n - 8; i++) {
      if (!(sc[i - 1] < 0 && sc[i] >= 0)) continue;
      let e = 0;
      for (let j = 0; j < 8; j++) { const d = sc[i + j] - sc[z0 + j]; e += d < 0 ? -d : d; }
      if (e < best * 0.7) { best = e; z1 = i; }   // the earliest good match wins
    }
  }
  if (z1 < 0) { z0 = 0; z1 = n - 1; }
  let pk = 1e-4;
  for (let i = z0; i <= z1; i++) { const v = sc[i] < 0 ? -sc[i] : sc[i]; if (v > pk) pk = v; }
  const span = z1 - z0, tilt = sc[z1] - sc[z0];
  for (let i = 0; i < LN; i++) {
    const f = (i / LN) * span, j = f | 0;
    const v = sc[z0 + j] + (sc[z0 + j + 1] - sc[z0 + j]) * (f - j) - tilt * (i / LN);
    live[i] += (v / pk - live[i]) * k;
  }
}

// mix: 0 = the plain shape of the recipe, 1 = the live waveform (two periods around the loop)
function figure(g, sub, w, h, turn, norm, mix, color, lw) {
  const c = g.ctx, steps = 112;
  c.strokeStyle = color; c.lineWidth = lw; c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * TAU, th = u * 2;
    let y = 0;
    if (mix < 1) {
      for (let k = 1; k <= 7; k++) if (amp[k] !== 0) y += amp[k] * Math.sin(k * th + phs[k]);
      if (sub > 0.001) y += sub * 0.55 * (Math.sin(u) + Math.sin(3 * u) / 3);
      y /= norm;
    }
    if (mix > 0) {
      const f = ((i * 2 * LN) / steps) % LN, j = f | 0, v = live[j] + (live[(j + 1) % LN] - live[j]) * (f - j);
      y += (v - y) * mix;
    }
    const px = MID + Math.sin(u + turn) * w, py = 80 - y * h;
    if (i) c.lineTo(px, py); else c.moveTo(px, py);
  }
  c.stroke();
}

export default {
  draw(g, c) {
    const p = c.p, pal = g.pal, ctx = g.ctx, a = c.a;
    const wave = ((Math.round(p.wave) % 5) + 5) % 5;
    const st = c.ease('st', p.stereo / 99, 0.09), cut = c.ease('cu', p.cutoff / 99, 0.09), res = c.spring('re', p.res / 99, 4.5, 0.55);
    for (let e = 0; e < 4; e++) hi[e] = c.ease(HK[e], c.hl[e], 0.05);
    // the sound, with a floor so the screen comes to rest
    let lvl = (a.level - 0.01) * 2.1; lvl = lvl < 0 ? 0 : lvl > 1 ? 1 : lvl;
    follow(a.scope, 1 - Math.exp(-a.dt / 0.045));
    rot = (rot + a.dt * 1.5 * lvl) % TAU; sway = (sway + a.dt * 5 * Math.min(1, lvl * 4)) % (TAU * 10); nt += a.dt * Math.min(1, lvl * 4);
    const swing = Math.sin(sway) * lvl;

    // header
    g.text('WAVEFORM', 10, 11, { size: 6.5, color: g.enc(0) });
    if (hi[0] > 0.02) { ctx.globalAlpha = hi[0]; g.text('WAVEFORM', 10, 11, { size: 6.5, color: g.enc(0, 'encBright') }); ctx.globalAlpha = 1; }
    g.text('STEREO', 76, 11, { size: 6.5, color: g.enc(1) });
    if (hi[1] > 0.02) { ctx.globalAlpha = hi[1]; g.text('STEREO', 76, 11, { size: 6.5, color: g.enc(1, 'encBright') }); ctx.globalAlpha = 1; }
    // stereo slider: opens with the amount, and opens further and sways with the signal
    g.line(119, 11, 153, 11, pal.dark, 1);
    const half = Math.min(17, st * 16 * (1 + 0.35 * lvl)), mid = 136 + swing * 3 * (0.25 + st);
    if (half > 0.08) g.line(Math.max(119, mid - half), 11, Math.min(153, mid + half), 11, g.enc(1, 'encBright'), 1.4 + 0.9 * hi[1]);
    g.line(136, 8.5 - hi[1], 136, 13.5 + hi[1], g.enc(1, 'encBright'), 1);
    g.text('FILTER FREQ', 160, 11, { size: 6.5, color: g.enc(2, 'encDim') });
    const lo = hzText(cutoffHz(p.cutoff, p.stereo, -1)), hx0 = hzText(cutoffHz(p.cutoff, p.stereo, 1));
    const bright = g.enc(2, 'encBright'), fs = 6.5 + 1.1 * hi[2];
    g.text(hx0, 284, 11, { size: fs, color: bright, align: 'right' });
    const hx = 284 - g.textWidth(hx0, fs);
    g.line(hx - 9, 11, hx - 3, 11, bright, 1);
    g.text(lo, hx - 12, 11, { size: fs, color: bright, align: 'right' });
    g.text('RES', RIGHT, 11, { size: 6.5, color: g.enc(3), align: 'right' });
    if (hi[3] > 0.02) { ctx.globalAlpha = hi[3]; g.text('RES', RIGHT, 11, { size: 6.5, color: g.enc(3, 'encBright'), align: 'right', w: 1.3 }); ctx.globalAlpha = 1; }

    // grid
    for (let i = 0; i < GRID_Y.length; i++) {
      g.line(AX, GRID_Y[i], RIGHT, GRID_Y[i], pal.darker, 1);
      g.line(AX - 6, GRID_Y[i], AX, GRID_Y[i], pal.light, 1);
      g.line(RIGHT - 5, GRID_Y[i], RIGHT, GRID_Y[i], pal.dark, 1);
    }
    g.line(AX - 6, TOP, AX, TOP, pal.light, 1);
    g.line(AX, TOP, AX, BOTTOM, pal.light, 1);
    g.line(RIGHT, TOP, RIGHT, BOTTOM, pal.darker, 1);
    ctx.setLineDash(DASH);
    g.line(MID - HALF, TOP, MID - HALF, BOTTOM, pal.dark, 1);
    g.line(MID + HALF, TOP, MID + HALF, BOTTOM, pal.dark, 1);
    g.line(287, TOP, 287, BOTTOM, pal.slate, 1);
    ctx.setLineDash(SOLID);
    g.text('-1', MID - HALF, 148, { size: 6, color: pal.slate, align: 'center' });
    g.text('0', MID, 148, { size: 6, color: pal.slate, align: 'center' });
    g.text('1', MID + HALF, 148, { size: 6, color: pal.slate, align: 'center' });

    // waveform list, wrapping at both ends; the frame glides to the chosen row
    let sel = 0;
    for (let r = 0; r < 5; r++) if (ROW_WAVE[r] === wave) sel = r;
    const sy = c.ease('sy', ROW_Y[sel], 0.055);
    g.rect(8, sy - 9.6, AX - 8, 19.2, pal.navy, { fill: true });
    g.rect(8, sy - 9.6, AX - 8, 19.2, g.enc(0, 'encBright'), { w: 1.1 + 0.9 * hi[0] });
    for (let r = 0; r < 6; r++) icon(g, ROW_WAVE[r], ROW_Y[r], r === sel ? g.enc(0, 'encBright') : g.enc(0, r === sel + 1 || r === sel - 1 ? 'enc' : 'encDim'), r === sel ? 1.3 : 1.1);

    // scope figure
    const norm = recipe(wave, cut, Math.max(0, res), nt, ready ? 1 - Math.exp(-a.dt / 0.07) : 1), sub = c.ease('sb', wave === 4 ? 1 : 0, 0.07);
    ready = true;
    const mix = smooth(lvl * 3);
    const w = (3 + 58 * st) * (1 + 0.1 * swing);
    const h = 21.6 + (30 * (0.45 + 0.75 * lvl) - 21.6) * mix + 4 * a.kick;
    figure(g, sub, w * 1.13, h * 1.08, rot + 0.45 + 0.3 * swing, norm, mix, g.enc(0, 'encDim'), 1.1);
    figure(g, sub, w, h, rot, norm, mix, g.enc(0, 'encBright'), 1.3);

    // resonance peak: follows the knob like a needle and rings a little with the sound
    const rr = res < 0 ? 0 : res > 1.06 ? 1.06 : res;
    const ph = 5 + 104 * rr + 3 * rr * lvl * Math.sin(sway * 1.7), x0 = 289, x1 = 307, xm = 298, top = BOTTOM - ph, sh = 2.2 + 3.5 * (1 - Math.min(1, rr));
    for (let pass = 0; pass < 2; pass++) {
      if (pass && hi[3] <= 0.02) break;
      ctx.fillStyle = g.enc(3, pass ? 'encBright' : 'enc'); ctx.globalAlpha = pass ? hi[3] : 1;
      ctx.beginPath();
      ctx.moveTo(x0, BOTTOM);
      ctx.lineTo(xm - sh, top + Math.min(3, ph * 0.5));
      ctx.quadraticCurveTo(xm, top - Math.min(3, ph * 0.5), xm + sh, top + Math.min(3, ph * 0.5));
      ctx.lineTo(x1, BOTTOM);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
};
