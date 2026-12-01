// Dsynth screen: a small control panel. Left, two rows of three blocks: oscillator 1 on top
// (envelope crossfade, waveform fader, envelope knob with a level meter) and oscillator 2 below
// (frequency ratio, waveform, envelope). Right: a scope, the filter cutoff marker, and the big rotary
// switch for the cross modulation mode, which becomes the cutoff knob while shift is held.
// The row and the labels of the layer being edited are lit.
// The scope shows the live wave while a note sounds (and the computed shape of the two oscillators
// in silence), the meters run through the two oscillator envelopes on every note, and knobs, faders
// and the switch glide to their values. A turned control lights up and shows its value.
import { RATIOS, RATIO_LABELS, MODES, envLevel } from '../../shared/defs/engine-dsynth.js';

const ROW1 = 12, ROW2 = 81;
const DX = 246, DY = 106, DR = 24;
const A0 = 0.75 * Math.PI, SWEEP = 1.5 * Math.PI, TAU = Math.PI * 2;
const HK = ['h0', 'h1', 'h2', 'h3'];
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const LN = 64, live = new Float32Array(LN), hi = [0, 0, 0, 0];
// roll of the scope picture, periods across the scope, last pointer angle of the switch
let roll = 0, span = 48, pointer = Math.PI / 2;

function header(g, x, y, w, label, fill, ink, tag, value, h) {
  let x0 = x, ww = w;
  if (tag) {
    g.rect(x, y, 9, 9, fill, { fill: true, r: 1.5 });
    g.text(tag, x + 4.5, y + 4.6, { size: 6, color: ink, align: 'center' });
    x0 = x + 11; ww = w - 11;
  }
  g.rect(x0, y, ww, 9, fill, { fill: true, r: 1.5 });
  // a turned control shows its value in the header for a moment
  const c = g.ctx, show = value !== null && h > 0.02 ? h : 0;
  if (show < 0.98) { c.globalAlpha = 1 - show; g.text(label, x0 + ww / 2, y + 4.6, { size: 6.2, color: ink, align: 'center' }); }
  if (show > 0) { c.globalAlpha = show; g.text(value, x0 + ww / 2, y + 4.6, { size: 6.6, color: ink, align: 'center', w: 1.3 }); }
  c.globalAlpha = 1;
}

function waveIcons(g, x, y, h, v, on) {
  const P = g.pal, near = v > 74 ? 0 : v > 24 ? 1 : 2;
  const col = (k) => (k === near ? (on ? g.enc(1, 'encBright') : g.enc(1)) : P.dark);
  const y0 = y, y1 = y + h / 2, y2 = y + h, c = g.ctx;
  c.lineWidth = 1;
  c.strokeStyle = col(0); c.beginPath(); c.moveTo(x - 4, y0 + 3); c.lineTo(x + 3, y0 - 3); c.lineTo(x + 3, y0 + 3); c.stroke();
  c.strokeStyle = col(1); c.beginPath(); c.moveTo(x - 4, y1 + 3); c.lineTo(x - 4, y1 - 3); c.lineTo(x, y1 - 3); c.lineTo(x, y1 + 3); c.lineTo(x + 4, y1 + 3); c.lineTo(x + 4, y1 - 3); c.stroke();
  c.strokeStyle = col(2); c.beginPath();
  for (let i = 0; i <= 12; i++) { const px = x - 4 + (8 * i) / 12, py = y2 - 3 * Math.sin((i / 12) * TAU); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
  c.stroke();
}

// eight LEDs; the top one of the lit column fades in, so the level moves smoothly
function meter(g, x, y, level) {
  const P = g.pal, c = g.ctx, lit = clamp01(level) * 8, full = lit | 0;
  for (let k = 0; k < 8; k++) {
    g.rect(x, y + 26.6 - k * 3.8, 6, 2.6, k < full ? P.red : P.darker, { fill: true });
    if (k === full && lit - full > 0.02) { c.globalAlpha = lit - full; g.rect(x, y + 26.6 - k * 3.8, 6, 2.6, P.red, { fill: true }); c.globalAlpha = 1; }
  }
}

// ring that flashes around a turned knob
function halo(g, x, y, r, color, h) {
  if (h <= 0.02) return;
  g.ctx.globalAlpha = h; g.circle(x, y, r, color, { w: 1.2 }); g.ctx.globalAlpha = 1;
}

// one oscillator row: the first block differs (crossfade for 1, frequency for 2)
function row(g, c, y, on, osc, level, l1, l2) {
  const P = g.pal, p = c.p, second = osc === 2;
  const tone = (e) => (on ? g.enc(e) : g.enc(e, 'encDim'));
  const label = on ? P.light : P.slate;
  const h0 = on ? hi[0] : 0, h1 = on ? hi[1] : 0, h2 = on ? hi[2] : 0;

  // block A
  header(g, 14, y, 54, second ? 'FREQ' : 'XFADE', tone(0), on ? '#000' : P.bg, second ? '2' : '1', null, 0);
  halo(g, 41, y + 38, 13.2, g.enc(0, 'encBright'), h0);
  if (second) {
    const idx = Math.max(0, Math.min(RATIO_LABELS.length - 1, Math.round(num(p.freq2, 6)))), last = RATIO_LABELS.length - 1;
    for (let k = 0; k <= last; k++) {
      const a = A0 + (SWEEP * k) / last, r1 = k === 0 || k === last || k * 2 === last ? 17 : 15.5;
      g.line(41 + Math.cos(a) * 13, y + 38 + Math.sin(a) * 13, 41 + Math.cos(a) * r1, y + 38 + Math.sin(a) * r1, k === idx ? g.enc(0, 'encBright') : P.dark, 1);
    }
    g.dial(41, y + 38, 10, c.ease('fq', idx / last, 0.07), tone(0), { scale: false, ink: P.bg });
    g.text(RATIO_LABELS[idx], 41, y + 15.5 - 0.6 * h0, { size: 5.5 + 2 * h0, color: on ? P.white : P.light, align: 'center' });
    g.text(RATIO_LABELS[0], 25, y + 59, { size: 4.8, color: label, align: 'center' });
    g.text(RATIO_LABELS[last], 57, y + 59, { size: 4.8, color: label, align: 'center' });
  } else {
    const xf = clamp01(num(p.xfade, 50) / 99);
    g.dial(41, y + 38, 10, c.ease('xf', xf, 0.07), tone(0), { ink: P.white });
    g.text(String(Math.round(xf * 99)), 41, y + 15.5 - 0.6 * h0, { size: 5.5 + 2 * h0, color: on ? P.white : P.light, align: 'center' });
    // the two ends of the crossfade: the side that sounds more is lit
    // and each glows with its own envelope while a note sounds
    const x2 = g.ctx, mixA = Math.cos(xf * Math.PI / 2), mixB = Math.sin(xf * Math.PI / 2);
    g.rect(14, y + 54.5, 9, 9, xf <= 0.5 ? g.enc(0, 'encBright') : g.enc(0, 'encDim'), { fill: true, r: 1.5 });
    if (l1 * mixA > 0.02) { x2.globalAlpha = clamp01(l1 * mixA); g.rect(14, y + 54.5, 9, 9, P.white, { fill: true, r: 1.5 }); x2.globalAlpha = 1; }
    g.text('1', 18.5, y + 59.1, { size: 6, color: P.bg, align: 'center' });
    g.rect(59, y + 54.5, 9, 9, xf >= 0.5 ? g.enc(0, 'encBright') : g.enc(0, 'encDim'), { fill: true, r: 1.5 });
    if (l2 * mixB > 0.02) { x2.globalAlpha = clamp01(l2 * mixB); g.rect(59, y + 54.5, 9, 9, P.white, { fill: true, r: 1.5 }); x2.globalAlpha = 1; }
    g.text('2', 63.5, y + 59.1, { size: 6, color: P.bg, align: 'center' });
    g.text('ENVELOPE', 41, y + 59, { size: 4.1, color: label, align: 'center' });
  }

  // block B: waveform fader, saw on top, square in the middle, sine at the bottom
  const wv = num(second ? p.wave2 : p.wave1, 50), wg = c.ease(second ? 'w2' : 'w1', wv / 99, 0.07);
  header(g, 72, y, 46, second ? 'OSC 2' : 'OSC 1', tone(1), on ? P.white : P.bg, null, String(Math.round(wv)), h1);
  // a new note strikes both oscillators: their plates flash
  if (c.a.kick > 0.03) { g.ctx.globalAlpha = 0.55 * c.a.kick; g.rect(72, y, 46, 9, P.white, { fill: true, r: 1.5 }); g.ctx.globalAlpha = 1; }
  waveIcons(g, 82, y + 18, 40, wg * 99, on);
  g.line(103, y + 16, 103, y + 60, P.dark, 1);
  g.fader(103, y + 18, 40, wg, tone(1), { w: 18, capH: 6, ticks: 10 });
  if (h1 > 0.02) { g.ctx.globalAlpha = h1; g.rect(94, y + 18 + 40 * (1 - wg) - 3, 18, 6, g.enc(1, 'encBright'), { r: 1.5, w: 1.2 }); g.ctx.globalAlpha = 1; }

  // block C: envelope knob and level meter
  const ev = num(second ? p.env2 : p.env1, 50);
  header(g, 122, y, 54, 'ENV', on ? g.enc(2, 'encBright') : g.enc(2, 'encDim'), '#000', null, String(Math.round(ev)), h2);
  meter(g, 124, y + 14, level);
  halo(g, 153, y + 38, 13.2, g.enc(2, 'encBright'), h2);
  g.dial(153, y + 38, 10, c.ease(second ? 'e2' : 'e1', ev / 99, 0.07), on ? g.enc(2, 'encBright') : g.enc(2, 'encDim'), { ink: P.bg });
  g.text('LONG DECAY', 153, y + 15.5, { size: 4.4, color: label, align: 'center' });
  g.text('SHORT', 139, y + 59, { size: 4.4, color: label, align: 'center' });
  g.text('ATTACK', 166, y + 59, { size: 4.4, color: label, align: 'center' });
}

// naive oscillator shape for the scope picture in silence
function shape(v, ph) {
  const x = clamp01(v / 99), q = ph + 0.5 - Math.floor(ph + 0.5);
  const saw = 2 * ph - 1, saw2 = 2 * q - 1;
  if (x < 0.5) { const t = x * 2; return -(1 - t) * Math.sin(ph * 2 * Math.PI) + 0.72 * t * (saw - saw2); }
  const t = (x - 0.5) * 2;
  return (0.72 + 0.38 * t) * saw - 0.72 * (1 - t) * saw2;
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
  const len = z1 - z0, tilt = sc[z1] - sc[z0];
  for (let i = 0; i < LN; i++) {
    const f = (i / LN) * len, j = f | 0;
    const v = sc[z0 + j] + (sc[z0 + j + 1] - sc[z0 + j]) * (f - j) - tilt * (i / LN);
    live[i] += (v / pk - live[i]) * k;
  }
  span += (len - span) * k * 0.5;
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, shift = !!c.shift, a = c.a, ctx = g.ctx;
    const mode = Math.max(0, Math.min(7, Math.round(num(p.mode, 0))));
    const cut = clamp01(num(p.cutoff, 66) / 99), xf = clamp01(num(p.xfade, 50) / 99);
    for (let e = 0; e < 4; e++) hi[e] = c.ease(HK[e], c.hl[e], 0.05);

    // the sound, with a floor so the panel comes to rest
    let lvl = (a.level - 0.01) * 2.1; lvl = lvl < 0 ? 0 : lvl > 1 ? 1 : lvl;
    // envelope meters: both envelopes restart on every note and are gated by the amp envelope
    const gate = clamp01(a.env * 1.6);
    const l1 = envLevel(num(p.env1, 50), a.hit) * gate, l2 = envLevel(num(p.env2, 50), a.hit) * gate;

    row(g, c, ROW1, !shift, 1, l1, l1, l2);
    row(g, c, ROW2, shift, 2, l2, l1, l2);

    // scope: lamps for cross modulation (glows with envelope 2) and for sound
    g.rect(182, 10, 92, 32, P.navy, { fill: true, r: 3 });
    if (mode > 0 && l2 > 0.02) { ctx.globalAlpha = clamp01(l2); g.circle(193, 20, 2.6, g.enc(3), { fill: true }); ctx.globalAlpha = 1; }
    g.circle(193, 20, 2.6, mode > 0 ? g.enc(3) : P.dark, { w: 1.5 });
    if (lvl > 0.02) { ctx.globalAlpha = lvl; g.circle(193, 32, 2.6 + 1.2 * a.kick, P.white, { fill: true }); ctx.globalAlpha = 1; }
    g.circle(193, 32, 2.6, lvl > 0.02 ? P.white : P.dark, { w: 1.5 });
    const sx = 204, sy = 13, sw = 66, sh = 26;
    for (let k = 1; k < 6; k++) g.line(sx + k * 11, sy, sx + k * 11, sy + sh, k === 3 ? P.slate : P.darker, 1);
    for (let k = 1; k < 4; k++) g.line(sx, sy + k * 6.5, sx + sw, sy + k * 6.5, k === 2 ? P.slate : P.darker, 1);
    // trace: the live wave rolling slowly through the window, the plain oscillator shapes in silence
    follow(a.scope, 1 - Math.exp(-a.dt / 0.045));
    let pitch = (a.hitNote - 36) / 48; pitch = pitch < 0 ? 0 : pitch > 1 ? 1 : pitch;
    roll = (roll + a.dt * (1.1 + 0.9 * pitch) * lvl) % 1;
    const mix = smooth(lvl * 3), amp = 0.4 + 0.6 * lvl, cyc = Math.max(1, Math.min(6, 96 / Math.max(8, span)));
    const ratio = c.ease('rt', RATIOS[Math.max(0, Math.min(RATIOS.length - 1, Math.round(num(p.freq2, 6))))], 0.07);
    const xg = c.ease('xs', xf, 0.07), g1 = Math.cos(xg * Math.PI / 2), g2 = Math.sin(xg * Math.PI / 2);
    const w1 = c.ease('s1', num(p.wave1, 50), 0.07), w2 = c.ease('s2', num(p.wave2, 50), 0.07);
    ctx.strokeStyle = g.enc(0, 'encBright'); ctx.lineWidth = 1.3 + 0.7 * a.kick; ctx.beginPath();
    for (let i = 0; i <= 132; i++) {
      const t = i / 132;
      let v = 0;
      if (mix < 1) { const u = t * 4, b = u * ratio; v = 0.62 * (g1 * shape(w1, u - Math.floor(u)) + g2 * shape(w2, b - Math.floor(b))); }
      if (mix > 0) {
        const q = t * cyc + roll, f = (q - Math.floor(q)) * LN, j = f | 0;
        v += ((live[j % LN] + (live[(j + 1) % LN] - live[j % LN]) * (f - j)) * amp - v) * mix;
      }
      const py = sy + sh / 2 - (v < -1 ? -1 : v > 1 ? 1 : v) * (sh / 2);
      if (i) ctx.lineTo(sx + t * sw, py); else ctx.moveTo(sx + t * sw, py);
    }
    ctx.stroke();

    // filter cutoff marker
    const cg = c.ease('ct', cut, 0.08), h3 = hi[3];
    g.rect(277, 10, 31, 32, P.navy, { fill: true, r: 3 });
    const fx = 282 + 21 * cg;
    g.line(fx, 15, fx, 37, g.enc(3, shift ? 'encBright' : 'enc'), 1.6 + (shift ? 1.4 * h3 : 0));

    g.text('MODE', 186, 51, { size: 7.5, color: shift ? P.slate : P.white });
    g.text(MODES[mode], 186, 61 + (shift ? 0 : 0.6 * h3), { size: 5 + (shift ? 0 : 1.8 * h3), color: g.enc(3, shift ? 'encDim' : 'encBright') });
    g.text('FILTER', 307, 51, { size: 7.5, color: shift ? P.white : P.slate, align: 'right' });
    g.text(String(Math.round(cut * 99)), 307, 61 + (shift ? 0.6 * h3 : 0), { size: 5 + (shift ? 2.2 * h3 : 0), color: g.enc(3, shift ? 'encBright' : 'encDim'), align: 'right' });

    // rotary switch: eight numbered positions, 0 at the bottom, clockwise
    for (let m = 0; m < 8; m++) {
      const an = Math.PI / 2 + (m * Math.PI) / 4, bx = DX + Math.cos(an) * 40, by = DY + Math.sin(an) * 38;
      const col = g.enc(3, shift ? 'encDim' : 'enc');
      if (m === mode) {
        const s = 9 + (shift ? 0 : 3 * h3);
        g.rect(bx - s / 2, by - s / 2, s, s, col, { fill: true, r: 1.5 });
        g.text(String(m), bx, by + 0.1, { size: 6 + (shift ? 0 : 1.6 * h3), color: P.bg, align: 'center' });
      } else {
        g.rect(bx - 4.5, by - 4.5, 9, 9, col, { r: 1.5, w: 1 });
        g.text(String(m), bx, by + 0.1, { size: 6, color: col, align: 'center' });
      }
    }
    // scale ring: the cutoff sweep while shift is held, plain marks otherwise
    for (let k = 0; k <= 24; k++) {
      const an = A0 + (SWEEP * k) / 24, lit = shift && k / 24 <= cg + 1e-6;
      const r1 = k % 6 === 0 ? 32 : 30.5;
      g.line(DX + Math.cos(an) * 27, DY + Math.sin(an) * 27, DX + Math.cos(an) * r1, DY + Math.sin(an) * r1, lit ? g.enc(3, 'encBright') : P.dark, 1);
    }
    g.circle(DX, DY, DR, g.enc(3), { fill: true });
    // the pointer swings to its place the short way round and settles like a heavy knob
    const want = shift ? g.knobAngle(cut) : Math.PI / 2 + (mode * Math.PI) / 4;
    pointer = c.spring('pa', want + TAU * Math.round((pointer - want) / TAU), 4.2, 0.55);
    g.line(DX + Math.cos(pointer) * 9, DY + Math.sin(pointer) * 9, DX + Math.cos(pointer) * (DR - 1), DY + Math.sin(pointer) * (DR - 1), P.white, 2);
    g.circle(DX, DY, 9, P.darker, { fill: true });
  },
};
