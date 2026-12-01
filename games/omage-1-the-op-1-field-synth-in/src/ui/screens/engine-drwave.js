// Dr Wave screen: the wave itself, five cycles wide, computed from the parameters (wave type and
// length, the low-pass rounding it, the shifted copy) and drawn in the colour of the encoder touched
// last. Chorus adds drifting ghost copies. A note sets the trace going: it scrolls (faster for higher
// notes), swells and trembles with the level, and glides back to the still shape in silence. A changed
// parameter morphs the trace into its new shape. Turning or tapping an encoder slides in a pop-up
// with the parameter name, its value and the encoder.
import { paramForEnc, norm } from '../../shared/defs/util.js';
import { WAVE_TYPES, waveType, waveRatio, waveLength, windowBlend } from '../../shared/defs/engine-drwave.js';

const TN = 128, CYCLES = 5;
const table = new Float32Array(TN), work = new Float32Array(TN), shown = new Float32Array(TN);
const HK = ['h0', 'h1', 'h2', 'h3'], PK = ['k0', 'k1', 'k2', 'k3'];
const lastVal = [null, null, null, null];
const pop = { enc: -1, until: 0, since: 0, pending: -1 };
let touched = 3, scroll = 0, wob = 0, tremble = 0, ready = false;
let kWave = NaN, kFilter = NaN, kPhase = NaN;

function shortWave(type, x) {
  if (type === 0) return Math.sin(x * 2 * Math.PI);
  if (type === 1) return x < 0.25 ? 4 * x : x < 0.75 ? 2 - 4 * x : 4 * x - 4;
  if (type === 2) return x < 0.5 ? 2 * x : 2 * x - 2;
  return x < 0.5 ? 1 : -1;
}

function tone(type, ph, R, m) {
  const sp = ph * R, u = (1 - ph) * (1 - ph), wc = 0.5 + 0.5 * Math.cos(Math.PI * ph);
  return shortWave(type, sp - Math.floor(sp)) * (wc + m * (u * u - wc));
}

// one cycle of the sound: both copies, then a low-pass that follows the filter value
function build(p) {
  const type = waveType(p.wave), R = waveRatio(p.wave), m = windowBlend(R);
  const phi = (Math.max(0, Math.min(99, p.phase)) / 99) * 0.5, f = Math.max(0, Math.min(99, p.filter)) / 99;
  for (let i = 0; i < TN; i++) {
    const ph = i / TN, pb = ph + phi;
    work[i] = tone(type, ph, R, m) + tone(type, pb - Math.floor(pb), R, m);
  }
  const a = 0.035 + 0.965 * f * f * f;
  let z = 0, z2 = 0;
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < TN; i++) { z += a * (work[i] - z); z2 += a * (z - z2); if (pass === 2) table[i] = z2; }
  let mean = 0, peak = 1e-6;
  for (let i = 0; i < TN; i++) mean += table[i];
  mean /= TN;
  for (let i = 0; i < TN; i++) { table[i] -= mean; const v = Math.abs(table[i]); if (v > peak) peak = v; }
  for (let i = 0; i < TN; i++) table[i] /= peak;
}

function trace(g, x, y, w, h, shift, gain, color, lw) {
  const c = g.ctx, steps = 280;
  c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * CYCLES + shift, f = (t - Math.floor(t)) * TN, k = f | 0;
    const v = shown[k] + (shown[(k + 1) % TN] - shown[k]) * (f - k);
    const px = x + (i / steps) * w, py = y - v * gain * h;
    if (i) c.lineTo(px, py); else c.moveTo(px, py);
  }
  c.stroke();
}

function popup(g, sc, enc, slide) {
  const P = g.pal, c = g.ctx, def = sc.def, p = sc.p, d = paramForEnc(def, enc, false);
  const w = 50, h = 136, x = 262 + (1 - slide) * 62, y = 12, cx = x + w / 2;
  g.rect(x, y, w, h, P.white, { fill: true, r: 5 });
  // name plate
  const plate = enc === 2 ? g.enc(2) : g.enc(enc);
  g.rect(x + 4, y + 4, w - 8, 40, plate, { fill: true, r: 3 });
  const lines = enc === 0 ? ['WAVE', WAVE_TYPES[waveType(p.wave)]] : [d.label];
  let size = 7.5;
  for (const s of lines) size = Math.min(size, (7.5 * (w - 16)) / g.textWidth(s, 7.5));
  for (let i = 0; i < lines.length; i++) {
    g.text(lines[i], cx, y + 24 + (i - (lines.length - 1) / 2) * 12, { size, color: g.ink(plate), align: 'center', w: 1.3 });
  }
  // value
  g.rect(x + 4, y + 48, w - 8, 26, '#000', { fill: true, r: 3 });
  g.bigNumber(String(enc === 0 ? waveLength(p.wave) : Math.round(p[d.id])), cx, y + 61, 14, P.white);
  // the encoder: collar, shaft and a coloured cap whose mark follows the value
  const by = y + 122;
  c.fillStyle = P.slate; c.beginPath(); c.ellipse(cx, by, 19, 6.5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = P.white; c.beginPath(); c.ellipse(cx, by - 2, 19, 6.5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = P.light;
  c.fillRect(cx - 11, by - 24, 22, 20);
  c.beginPath(); c.ellipse(cx, by - 4, 11, 4, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = g.enc(enc, 'encDim'); c.beginPath(); c.ellipse(cx, by - 24, 11, 4, 0, 0, Math.PI * 2); c.fill();
  c.fillRect(cx - 11, by - 28, 22, 4);
  c.fillStyle = g.enc(enc, enc === 2 ? 'encBright' : 'enc'); c.beginPath(); c.ellipse(cx, by - 28, 11, 4, 0, 0, Math.PI * 2); c.fill();
  const a = g.knobAngle(sc.ease(PK[enc], norm(d, p[d.id]), 0.07));
  g.line(cx, by - 28, cx + Math.cos(a) * 8.5, by - 28 + Math.sin(a) * 3, enc === 2 ? '#000' : P.white, 1.3);
}

export default {
  draw(g, c) {
    const P = g.pal, def = c.def, p = c.p;
    // a tap or a change of value calls the pop-up
    if (pop.pending >= 0) {
      if (pop.enc !== pop.pending || c.t > pop.until) pop.since = c.t;
      pop.enc = pop.pending; pop.until = c.t + 1.8; touched = pop.pending; pop.pending = -1;
    }
    for (let e = 0; e < 4; e++) {
      const v = p[paramForEnc(def, e, false).id];
      if (lastVal[e] !== null && lastVal[e] !== v) {
        if (pop.enc !== e || c.t > pop.until) pop.since = c.t;
        pop.enc = e; pop.until = c.t + 1.5; touched = e;
      }
      lastVal[e] = v;
    }
    if (p.wave !== kWave || p.filter !== kFilter || p.phase !== kPhase) { build(p); kWave = p.wave; kFilter = p.filter; kPhase = p.phase; }
    // the drawn wave glides to the computed one, so a turned parameter reshapes it
    const a = c.a, km = ready ? 1 - Math.exp(-a.dt / 0.07) : 1;
    ready = true;
    for (let i = 0; i < TN; i++) shown[i] += (table[i] - shown[i]) * km;

    // the sound, with a floor so the trace comes to rest
    let lvl = (a.level - 0.01) * 2.1; lvl = lvl < 0 ? 0 : lvl > 1 ? 1 : lvl;
    let pitch = (a.hitNote - 36) / 48; pitch = pitch < 0 ? 0 : pitch > 1 ? 1 : pitch;
    if (lvl > 0) scroll = (scroll + a.dt * (0.45 + 1.1 * pitch) * (0.35 + 0.65 * lvl)) % 1;
    else if (scroll !== 0) {
      // silence: glide to the nearest whole cycle, the still picture
      const to = scroll < 0.5 ? 0 : 1;
      scroll += (to - scroll) * (1 - Math.exp(-a.dt / 0.11));
      if (Math.abs(to - scroll) < 0.002) scroll = 0;
    }
    wob += a.dt * (0.12 + lvl); tremble = (tremble + a.dt * 9 * (lvl > 0 ? 1 : 0)) % 1;
    // swell like a struck string: the height overshoots and rings, and trembles while it sounds
    const gain = c.spring('gn', 0.8 + 0.3 * lvl, 5, 0.3) * (1 + 0.05 * lvl * Math.sin(tremble * 2 * Math.PI)) + 0.22 * a.kick;
    const ch = c.ease('ch', Math.max(0, Math.min(99, p.chorus)) / 99, 0.09);
    const X = 14, W = 292, Y = 76, H = 26;
    if (ch > 0.004) {
      for (let j = 0; j < 2; j++) {
        const dir = j ? -1 : 1;
        const off = dir * ch * (0.045 + 0.03 * Math.sin(wob * (0.9 + 0.5 * j) + j * 2));
        trace(g, X, Y + dir * ch * 3.5, W, H, scroll + off, gain * (1 - 0.12 * ch), g.enc(touched, 'encDim'), 1.1);
      }
    }
    trace(g, X, Y, W, H, scroll, gain, g.enc(touched, 'encBright'), 1.6 + 0.5 * a.kick);

    // all four values, small, under the wave; a turned one grows for a moment
    for (let e = 0; e < 4; e++) {
      const x = 16 + e * 62, h = c.ease(HK[e], c.hl[e], 0.05);
      const name = e === 0 ? WAVE_TYPES[waveType(p.wave)] : e === 1 ? 'FILTER' : e === 2 ? 'PHASE' : 'CHORUS';
      const val = e === 0 ? waveLength(p.wave) : Math.round(e === 1 ? p.filter : e === 2 ? p.phase : p.chorus);
      g.text(name, x, 146, { size: 5.5, color: g.enc(e, 'encBright') });
      g.text(String(val), x + g.textWidth(name, 5.5) + 4, 146 - 1.2 * h, { size: 5.5 + 2.6 * h, color: P.white });
    }

    if (pop.enc >= 0 && c.t <= pop.until + 0.15) {
      const slide = Math.min(1, (c.t - pop.since) / 0.12, Math.max(0, (pop.until + 0.15 - c.t) / 0.15));
      popup(g, c, pop.enc, slide < 0 ? 0 : slide);
    }
  },
  encTap(i) { pop.pending = i; return true; },
};
