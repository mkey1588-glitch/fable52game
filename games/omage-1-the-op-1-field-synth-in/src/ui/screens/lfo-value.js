// Value lfo screen: speed and shape, amount, destination module and the parameter it moves.
// Also holds the drawing parts the lfo screens share (tiles, value boxes, arrows, waves, trails) and
// what makes a signal path move: the live output, dots flowing along the connectors, tiles that answer.
import { DEFS } from '../../shared/defs/index.js';
import { paramForEnc } from '../../shared/defs/util.js';
import { DESTS, ENCS, MAIN_PARAMS, SHAPES, shapeAt, cyclesPerBeat, speedLabel } from '../../shared/defs/lfo-value.js';

const TAU = Math.PI * 2;
const TRI = [0, 0, 0, 0, 0, 0], BOX = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], PTS5 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], PTS4 = [0, 0, 0, 0, 0, 0, 0, 0];

export const num = (v, d = 0) => (typeof v === 'number' && v === v ? v : d);
export const signed = (v) => (v > 0 ? '+' + v : String(v));
export const unit = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
export const bound = (v) => (v > -1 ? (v < 1 ? v : 1) : -1);

let sndAt = -1, snd = 0;

/** Lfo output as it arrived (-1..1), not smoothed: for packed values that must not be blended. */
export function raw(c) {
  const t = c.tele;
  return t && typeof t.lfo === 'number' && t.lfo === t.lfo ? t.lfo : 0;
}

/** True when the lfo is switched on and telemetry is arriving. */
export function running(c) {
  const pt = c.patch;
  return !!(c.tele && pt && pt.lfo && pt.lfo.on);
}

/** Live lfo output of the instrument on screen (-1..1), smoothed for the display; 0 while the lfo is off. */
export function live(c) {
  return running(c) ? c.a.lfo : 0;
}

/** 0..1: the instrument is sounding. Rises at once and falls with the tail; a path only carries something then. */
export function sounding(c) {
  const a = c.a;
  if (a.t !== sndAt) {
    const on = a.env > 0.03 || a.level > 0.03;
    sndAt = a.t; snd = c.ease('lf.snd', on ? 1 : 0, on ? 0.04 : 0.2);
  }
  return snd;
}

/** 0..1: how hard the instrument is heard right now, with a punch at every key. Swells the tile of what sounds. */
export function throb(c) {
  const a = c.a;
  return unit(a.level * 0.7 + a.kick * 0.55);
}

/** 1 right after an option changed, back to 0 with a small bounce: for the tile that shows the option. */
export function pop(c, key, value) {
  const d = c.spring(key, value, 5, 0.5) - value;
  return d < 0 ? (d < -1 ? 1 : -d) : d > 1 ? 1 : d;
}

export function tempo(c) {
  const t = c.tele;
  if (t && t.bpm > 0) return t.bpm;
  const s = c.state && c.state.tempo;
  return s && s.bpm > 0 ? s.bpm : 120;
}

/** Name of the parameter that encoder `enc` edits on destination module `dest` of the current patch. */
export function destParamLabel(c, dest, enc) {
  if (dest === 3) return MAIN_PARAMS[enc];
  const drum = c.inst === 'drum';
  const patch = c.patch || (c.app && c.app.patch ? c.app.patch(c.inst) : null);
  let def = null;
  if (dest === 1) def = DEFS.env[drum ? 'drum' : 'synth'];
  else if (patch) {
    const m = dest === 0 ? patch.engine : patch.fx;
    def = m ? DEFS[dest === 0 ? (drum ? 'drum' : 'engine') : 'fx'][m.type] : null;
  }
  const p = def ? paramForEnc(def, enc, false) : null;
  return p ? p.label : ENCS[enc];
}

/** Step an option parameter of the module to its next choice (encoder tap). */
export function stepOption(c, id) {
  const p = c.def.params.find((q) => q.id === id);
  if (!p || !p.options || !c.app) return false;
  c.app.setParam(c.inst, c.mod, id, ((num(c.p[id], 0) | 0) + 1) % p.options.length);
  return true;
}

// ───────────── parts ─────────────

/** Centred text shrunk to maxW; h (1 falling to 0) lights it up while its encoder is turned. */
export function fit(g, txt, cx, y, size, color, maxW, h = 0) {
  size *= 1 + 0.1 * h;
  const tw = g.textWidth(txt, size);
  if (tw > maxW) size *= maxW / tw;
  const o = { size, color, align: 'center' };
  g.text(txt, cx, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h * 0.75; o.color = g.pal.white; g.text(txt, cx, y, o); g.ctx.globalAlpha = 1; }
}

/** Label in the colour of encoder `enc`; h (1 falling to 0) lights it up and grows it a little. */
export function lit(g, txt, x, y, size, enc, h = 0, align = 'center', bright = false) {
  const o = { size: size * (1 + 0.1 * h), color: g.enc(enc, bright ? 'encBright' : 'enc'), align };
  g.text(txt, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h * 0.75; o.color = g.pal.white; g.text(txt, x, y, o); g.ctx.globalAlpha = 1; }
}

/** Large numeral that grows and whitens while its encoder is turned. */
export function readout(g, str, x, y, size, color, h = 0) {
  size *= 1 + 0.12 * h;
  g.bigNumber(str, x, y, size, color);
  if (h > 0.01) { g.ctx.globalAlpha = h * 0.7; g.bigNumber(str, x, y, size, g.pal.white); g.ctx.globalAlpha = 1; }
}

/** Line with a filled head at (x2, y2). */
export function arrow(g, x1, y1, x2, y2, color, w = 1.2) {
  const a = Math.atan2(y2 - y1, x2 - x1), ca = Math.cos(a), sa = Math.sin(a), s = 4.6, h = 2.7;
  g.line(x1, y1, x2 - ca * s * 0.7, y2 - sa * s * 0.7, color, w);
  TRI[0] = x2; TRI[1] = y2;
  TRI[2] = x2 - ca * s - sa * h; TRI[3] = y2 - sa * s + ca * h;
  TRI[4] = x2 - ca * s + sa * h; TRI[5] = y2 - sa * s - ca * h;
  g.poly(TRI, color, { fill: true });
}

/** Small filled triangle pointing down, tip at (x, y). */
export function pointer(g, x, y, color) {
  TRI[0] = x; TRI[1] = y; TRI[2] = x - 3.4; TRI[3] = y - 5; TRI[4] = x + 3.4; TRI[5] = y - 5;
  g.poly(TRI, color, { fill: true });
}

// ───────────── signal on a connector ─────────────
// A connector is a flat list of points x0, y0, x1, y1, ... from the source end to the destination end.

let AX = 0, AY = 0;

function pathLength(pts) {
  let L = 0;
  for (let i = 2; i < pts.length; i += 2) { const dx = pts[i] - pts[i - 2], dy = pts[i + 1] - pts[i - 1]; L += Math.sqrt(dx * dx + dy * dy); }
  return L;
}

/** Point at distance d along the connector, left in AX, AY. */
function along(pts, d) {
  const n = pts.length;
  for (let i = 2; i < n; i += 2) {
    const dx = pts[i] - pts[i - 2], dy = pts[i + 1] - pts[i - 1], l = Math.sqrt(dx * dx + dy * dy);
    if (d <= l || i === n - 2) {
      const u = l > 0 ? (d < 0 ? 0 : d > l ? 1 : d / l) : 0;
      AX = pts[i - 2] + dx * u; AY = pts[i - 1] + dy * u;
      return;
    }
    d -= l;
  }
}

/**
 * Dots running along a connector towards its end, as large and bright as the signal it carries right
 * now (level 0..1). gain (0..1) fades the whole stream: 0 leaves the connector as it is at rest.
 */
export function flow(g, t, pts, level, color, gain = 1, speed = 64, gap = 9) {
  if (!(gain > 0.02)) return;
  const ctx = g.ctx, L = pathLength(pts), lv = unit(level), r = 0.7 + 1.2 * lv;
  let k = gain * (0.35 + 0.65 * lv), d = (t * speed) % gap;
  if (k > 1) k = 1;
  if (d < 0) d += gap;
  ctx.fillStyle = color;
  for (; d < L; d += gap) {
    along(pts, d);
    // dots fade in at the start and out at the end
    const e = d < 4 ? d / 4 : L - d < 4 ? (L - d) / 4 : 1;
    ctx.globalAlpha = k * e;
    ctx.beginPath(); ctx.arc(AX, AY, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** One pulse on its way along a connector: u (0..1) is how far it got, size (0..1) how strong it is. */
export function pulse(g, pts, u, size, color) {
  if (!(u > 0 && u < 1) || size < 0.02) return;
  const ctx = g.ctx, L = pathLength(pts), r = 1.1 + 1.9 * unit(size);
  ctx.fillStyle = color;
  for (let i = 2; i >= 0; i--) {
    const d = u * L - i * (r + 1.6);
    if (d < 0) continue;
    along(pts, d);
    ctx.globalAlpha = 1 - i * 0.33;
    ctx.beginPath(); ctx.arc(AX, AY, r * (1 - i * 0.27), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ───────────── tiles ─────────────

/**
 * Framed amount with clipped right corners and a large numeral in the encoder colour.
 * level (0..1): what leaves the box right now, shown as a filling behind the numeral, as visible as glow.
 * hot is 1 while the encoder is turned.
 */
export function valueBox(g, x, y, w, h, value, enc, level = 0, glow = 0, hot = 0) {
  const k = 6, c = g.ctx;
  BOX[0] = x; BOX[1] = y; BOX[2] = x + w - k; BOX[3] = y; BOX[4] = x + w; BOX[5] = y + k;
  BOX[6] = x + w; BOX[7] = y + h - k; BOX[8] = x + w - k; BOX[9] = y + h; BOX[10] = x; BOX[11] = y + h;
  if (glow > 0.02) {
    const top = y + h - unit(level) * (h - 1);
    c.save();
    c.beginPath(); c.moveTo(BOX[0], BOX[1]);
    for (let i = 2; i < 12; i += 2) c.lineTo(BOX[i], BOX[i + 1]);
    c.closePath(); c.clip();
    c.globalAlpha = 0.62 * (glow > 1 ? 1 : glow); c.fillStyle = g.enc(enc, 'encDim');
    c.fillRect(x, top, w, y + h - top);
    // the surface shows at the sides only, clear of the numeral
    c.globalAlpha = glow > 1 ? 1 : glow;
    g.line(x, top, x + 5, top, g.enc(enc), 1.2); g.line(x + w - 5, top, x + w, top, g.enc(enc), 1.2);
    c.restore();
  }
  g.poly(BOX, g.enc(enc, 'encDim'), { closed: true, w: 1.3 });
  if (hot > 0.01) { c.globalAlpha = hot; g.poly(BOX, g.enc(enc, 'encBright'), { closed: true, w: 1.3 + 0.5 * hot }); c.globalAlpha = 1; }
  const txt = String(value);
  let size = h * 0.46;
  const tw = g.textWidth(txt, size);
  if (tw > w - 13) size *= (w - 13) / tw;
  readout(g, txt, x + w / 2 - 1, y + h / 2, size, g.enc(enc, 'encBright'), hot);
}

/** Square tile in an encoder colour with a black disc for a numeral or a symbol; hot lights the tile. */
export function discTile(g, x, y, s, enc, hot = 0) {
  g.rect(x, y, s, s, g.enc(enc, 'encDim'), { fill: true, r: 3 });
  if (hot > 0.01) { g.ctx.globalAlpha = hot > 1 ? 1 : hot; g.rect(x, y, s, s, g.enc(enc), { fill: true, r: 3 }); g.ctx.globalAlpha = 1; }
  g.circle(x + s / 2, y + s / 2, s * 0.43, g.pal.bg, { fill: true });
}

function strokeStyle(g, color, w) {
  const c = g.ctx;
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  return c;
}

/** Engine symbol: a rounded meander. */
export function glyphEngine(g, cx, cy, s, color, w = 1.5) {
  const c = strokeStyle(g, color, w), r = s * 0.068, hh = s * 0.2, x0 = cx - 5 * r, yb = cy + hh - r, yt = cy - hh + r;
  c.beginPath();
  c.moveTo(x0, yb - r);
  for (let k = 0; k < 5; k++) {
    const ax = x0 + r + 2 * r * k;
    if (k & 1) c.arc(ax, yt, r, Math.PI, TAU, false); else c.arc(ax, yb, r, Math.PI, 0, true);
  }
  c.lineTo(x0 + 10 * r, yb - r);
  c.stroke();
}

/** Envelope symbol: attack, decay, sustain, release. */
export function glyphEnv(g, cx, cy, s, color, w = 1.5) {
  PTS5[0] = cx - s * 0.31; PTS5[1] = cy + s * 0.19; PTS5[2] = cx - s * 0.13; PTS5[3] = cy - s * 0.2;
  PTS5[4] = cx + s * 0.02; PTS5[5] = cy; PTS5[6] = cx + s * 0.17; PTS5[7] = cy; PTS5[8] = cx + s * 0.31; PTS5[9] = cy + s * 0.19;
  strokeStyle(g, color, w);
  g.poly(PTS5, color, { w });
}

export function glyphFx(g, cx, cy, s, color) {
  g.rect(cx - s * 0.29, cy - s * 0.17, s * 0.58, s * 0.34, color, { w: 1.3 });
  g.text('FX', cx, cy, { size: s * 0.18, color, align: 'center', w: 1.3 });
}

/** Quarter note; dy lifts or lowers it. */
export function glyphNote(g, cx, cy, s, color, dy = 0) {
  const c = g.ctx, hx = cx - s * 0.04, hy = cy + s * 0.15 + dy, r = s * 0.075;
  c.fillStyle = color; c.beginPath(); c.ellipse(hx, hy, r * 1.25, r, -0.35, 0, TAU); c.fill();
  g.line(hx + r * 1.1, hy - r * 0.3, hx + r * 1.1, hy - s * 0.38, color, 1.5);
}

/** Loudspeaker with three waves; `level` (0..1) lights them one by one. */
export function glyphSpeaker(g, cx, cy, s, color, dim, level = 1) {
  const x0 = cx - s * 0.3;
  g.rect(x0, cy - s * 0.07, s * 0.11, s * 0.14, color, { w: 1.3 });
  PTS4[0] = x0 + s * 0.11; PTS4[1] = cy - s * 0.07; PTS4[2] = x0 + s * 0.26; PTS4[3] = cy - s * 0.2;
  PTS4[4] = x0 + s * 0.26; PTS4[5] = cy + s * 0.2; PTS4[6] = x0 + s * 0.11; PTS4[7] = cy + s * 0.07;
  strokeStyle(g, color, 1.3);
  g.poly(PTS4, color, { w: 1.3 });
  for (let i = 0; i < 3; i++) {
    g.arc(x0 + s * 0.27, cy, s * (0.1 + i * 0.085), -0.75, 0.75, level > (i + 0.5) / 3 ? color : dim, 1.3);
  }
}

/** Four white keys and three black ones. Key `hit` (0..3) shows `accent` as strongly as k (a key just played). */
export function glyphKeys(g, cx, cy, s, color, ink, hit = -1, k = 0, accent = color) {
  const w = s * 0.56, h = s * 0.5, x0 = cx - w / 2, y0 = cy - h / 2, kw = w / 4;
  for (let i = 0; i < 4; i++) g.rect(x0 + i * kw + 0.5, y0, kw - 1, h, color, { fill: true });
  if (hit >= 0 && k > 0.01) {
    g.ctx.globalAlpha = k > 1 ? 1 : k;
    g.rect(x0 + (hit & 3) * kw + 0.5, y0, kw - 1, h, accent, { fill: true });
    g.ctx.globalAlpha = 1;
  }
  for (let i = 1; i < 4; i++) g.rect(x0 + i * kw - kw * 0.3, y0, kw * 0.6, h * 0.58, ink, { fill: true });
}

/**
 * Destination module tile (gray encoder): engine, envelope, effect, or the voice itself.
 * nudge (-1..1): what the lfo does to it right now: the symbol rides up and down, the speaker loses waves.
 * glow (0..1) lights the tile (a key was played); grow (0..1) swells the symbol (the destination changed,
 * or the module is heard).
 */
export function destTile(g, x, y, s, dest, enc, frame, nudge = 0, glow = 0, grow = 0) {
  const P = g.pal, c = g.ctx, cx = x + s / 2, cy = y + s / 2, dy = -bound(nudge) * s * 0.11;
  g.rect(x, y, s, s, P.slate, { fill: true, r: 6 });
  if (glow > 0.01) { c.globalAlpha = glow > 1 ? 1 : glow; g.rect(x, y, s, s, P.light, { fill: true, r: 6 }); c.globalAlpha = 1; }
  if (frame) g.rect(x, y, s, s, frame, { r: 6, w: 1.5 });
  const z = grow > 0.01;
  if (z) { c.save(); c.translate(cx, cy); c.scale(1 + 0.18 * grow, 1 + 0.18 * grow); c.translate(-cx, -cy); }
  if (dest === 0) glyphEngine(g, cx, cy + dy, s, P.white);
  else if (dest === 1) glyphEnv(g, cx, cy + dy, s, P.white);
  else if (dest === 2) glyphFx(g, cx, cy + dy, s, P.white);
  else if (enc === 3) glyphSpeaker(g, cx + s * 0.02, cy, s, P.white, P.dark, nudge < 0 ? 1 + nudge * 1.1 : 1);
  else glyphNote(g, cx, cy - s * 0.03, s, P.white, dy * 1.3);
  if (z) c.restore();
}

/** Dark tile for a fixed output (pitch or volume); glow lights it. */
export function outTile(g, x, y, s, glow = 0) {
  g.rect(x, y, s, s, g.pal.dark, { fill: true, r: 6 });
  if (glow > 0.01) { g.ctx.globalAlpha = glow > 1 ? 1 : glow; g.rect(x, y, s, s, g.pal.slate, { fill: true, r: 6 }); g.ctx.globalAlpha = 1; }
}

/**
 * Parameter tile: an encoder seen from the side, its cap in the colour of the encoder it stands for.
 * turn (-1..1): how far the lfo has it turned right now, shown by a notch on the cap as visible as `mark`.
 * hot is 1 while the encoder that picks the parameter is turned; grow lifts the cap (the parameter changed).
 */
export function knobTile(g, x, y, s, enc, frame, turn = 0, mark = 0, hot = 0, grow = 0) {
  const P = g.pal, c = g.ctx, cx = x + s / 2, cy = y + s / 2, by = cy + s * 0.21;
  g.rect(x, y, s, s, frame || P.purple, { r: 6, w: 1.3 });
  if (hot > 0.01) { c.globalAlpha = hot; g.rect(x, y, s, s, g.enc(enc, 'encBright'), { r: 6, w: 1.3 + 0.5 * hot }); c.globalAlpha = 1; }
  c.strokeStyle = P.light; c.lineWidth = 1.2;
  c.beginPath(); c.ellipse(cx, by, s * 0.27, s * 0.085, 0, 0, TAU); c.stroke();
  g.rect(cx - s * 0.14, cy - s * 0.1, s * 0.28, s * 0.31, P.bg, { fill: true });
  c.strokeStyle = P.light; c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(cx - s * 0.14, cy - s * 0.1); c.lineTo(cx - s * 0.14, by);
  c.ellipse(cx, by, s * 0.14, s * 0.045, 0, Math.PI, 0, true);
  c.lineTo(cx + s * 0.14, cy - s * 0.1);
  c.stroke();
  const up = s * 0.07 * grow, top = cy - s * 0.31 - up, ch = s * 0.23 + up;
  g.rect(cx - s * 0.17, top, s * 0.34, ch, g.enc(enc, 'encBright'), { fill: true, r: 2.5 });
  if (mark > 0.02) {
    const nx = cx + Math.sin(bound(turn) * 1.35) * s * 0.135;
    c.globalAlpha = mark > 1 ? 1 : mark;
    g.line(nx, top + 1.6, nx, top + ch - 1.6, P.bg, 1.5);
    c.globalAlpha = 1;
  }
}

/** Filled label tag centred on (cx, cy); h (0..1) swells it for a moment. */
export function tag(g, cx, cy, txt, fill, ink, maxW = 60, size = 6, h = 0) {
  size *= 1 + 0.14 * h;
  let tw = g.textWidth(txt, size);
  if (tw > maxW - 7) { size *= (maxW - 7) / tw; tw = maxW - 7; }
  const hh = 5.5 * (1 + 0.14 * h);
  g.rect(cx - tw / 2 - 3.5, cy - hh, tw + 7, hh * 2, fill, { fill: true, r: 1.5 });
  g.text(txt, cx, cy, { size, color: ink, align: 'center' });
}

/**
 * Several cycles of a waveform fn(shape, phase) with square corners at its jumps.
 * off (in cycles) is the phase at the left edge: raising it makes the wave run to the left.
 */
export function wave(g, fn, shape, x, y, w, h, cycles, color, lw = 1.2, flip = false, off = 0) {
  const c = strokeStyle(g, color, lw), r = (flip ? -h : h) / 2, cy = y + h / 2, N = 24;
  off -= Math.floor(off);
  const end = off + cycles;
  let prev = fn(shape, off);
  c.beginPath();
  c.moveTo(x, cy - prev * r);
  // sampled on the grid of the shape's own phase, so jumps keep their place while the wave runs
  for (let k = Math.floor(off * N) + 1; k / N < end; k++) {
    let ph = k / N;
    const px = x + ((ph - off) / cycles) * w;
    ph -= Math.floor(ph);
    const v = fn(shape, ph);
    if (v - prev > 0.9 || prev - v > 0.9) c.lineTo(px, cy - prev * r);
    c.lineTo(px, cy - v * r);
    prev = v;
  }
  const v = fn(shape, off > 1e-4 ? off - 1e-4 : 0.9999);
  if (v - prev > 0.9 || prev - v > 0.9) c.lineTo(x + w, cy - prev * r);
  c.lineTo(x + w, cy - v * r);
  c.stroke();
}

/**
 * Depth envelope tile (orange encoder): fade in for positive values, fade out for negative, flat at 0.
 * shown: the value the line is drawn for (glides behind env). u: time since the last key in fade lengths;
 * a marker as visible as `mark` runs along the line with it. hot is 1 while the encoder is turned.
 */
export function fadeTile(g, x, y, s, env, color, shown = env, u = -1, mark = 0, hot = 0) {
  const P = g.pal, c = g.ctx, m = s * 0.21, x0 = x + m, x1 = x + s - m, yt = y + m, yb = y + s - m;
  g.rect(x, y, s, s, P.purple, { r: 6, w: 1.3 });
  if (hot > 0.01) { c.globalAlpha = hot; g.rect(x, y, s, s, color, { r: 6, w: 1.3 + 0.5 * hot }); c.globalAlpha = 1; }
  const f = unit((shown < 0 ? -shown : shown) / 100), xk = x0 + (x1 - x0) * f, up = shown > 0, flat = f < 0.004;
  const ya = flat ? yt : up ? yb : yt, yz = flat ? yt : up ? yt : yb;
  if (flat) g.line(x0, yt, x1, yt, color, 1.5);
  else {
    g.line(x0, ya, xk, yz, color, 1.5);
    if (xk < x1 - 0.5) g.line(xk, yz, x1, yz, color, 1.5);
  }
  if (mark > 0.02 && u >= 0) {
    // along the slope while the fade lasts, then on along the level part
    const k = u < 1 ? u : 1, rest = u > 1 ? (u - 1 < 1 ? u - 1 : 1) : 0;
    c.globalAlpha = mark > 1 ? 1 : mark;
    g.circle(flat ? x0 + (x1 - x0) * (u < 1 ? u : 1) : x0 + (xk - x0) * k + (x1 - xk) * rest, ya + (yz - ya) * k, 2, P.white, { fill: true });
    c.globalAlpha = 1;
  }
  const o = { size: 4.6 * (1 + 0.25 * hot), color, align: 'right' };
  g.text(signed(env), x + s - 4, env < 0 ? y + 6.5 : y + s - 6.5, o);
}

/** Short history of a value, drawn as a strip. */
export class Trail {
  constructor(n, seed) {
    this.buf = new Float32Array(n); this.w = 0; this.tick = -1;
    if (seed) for (let i = 0; i < n; i++) this.buf[i] = seed[i % seed.length];
  }
  push(t, v, rate = 30) {
    const k = Math.floor(t * rate);
    if (k === this.tick) return;
    this.tick = k; this.buf[this.w] = v; this.w = (this.w + 1) % this.buf.length;
  }
  draw(g, x, y, w, h, color, stepped, lw = 1.2) {
    const c = strokeStyle(g, color, lw), b = this.buf, n = b.length, r = h / 2, cy = y + r;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      let v = b[(this.w + i) % n]; v = v < -1 ? -1 : v > 1 ? 1 : v;
      const py = cy - v * r;
      if (stepped) {
        const xa = x + (i / n) * w;
        if (i) c.lineTo(xa, py); else c.moveTo(xa, py);
        c.lineTo(x + ((i + 1) / n) * w, py);
      } else if (i) c.lineTo(x + (i / (n - 1)) * w, py); else c.moveTo(x, py);
    }
    c.stroke();
  }
}

// ───────────── the row: [source] -> [amount] -> [dest] <- [parameter] ─────────────

export const ROW = { y: 56, s: 38, mid: 75, src: 42, amt: 101, amtW: 51, dst: 168, par: 229, label: 106 };
const AMT_X = ROW.amt + ROW.amtW / 2, DST_X = ROW.dst + ROW.s / 2;
const TO_AMT = [ROW.src + ROW.s + 2, ROW.mid, ROW.amt - 3, ROW.mid];
const TO_DST = [AMT_X, ROW.y, AMT_X, ROW.y - 19, DST_X, ROW.y - 19, DST_X, ROW.y - 4];

/**
 * Everything to the right of the source tile, shared with the element lfo.
 * src: what the source puts out right now, -1..1 (bi) or 0..1. While the instrument sounds it runs
 * along the connectors, fills the amount box as far as the amount lets it and moves the destination.
 */
export function routeRow(g, c, amount, dest, enc, src, bi = true) {
  const P = g.pal, R = ROW, y = R.y, s = R.s, mid = R.mid, a = c.a, hl = c.hl;
  const on = running(c), snd = on ? sounding(c) : 0;
  const am = c.ease('rr.a', amount / 100, 0.07), mag = am < 0 ? -am : am;
  const sw = bound(src * am), lvl = bi ? 0.5 + 0.5 * bound(src) : unit(src);
  const och = g.enc(1, 'encDim'), hot = g.enc(1, 'encBright');
  arrow(g, R.src + s + 2, mid, R.amt - 1, mid, g.enc(0));
  flow(g, c.t, TO_AMT, lvl, g.enc(0, 'encBright'), snd);
  valueBox(g, R.amt, y, R.amtW, s, amount, 1, bi ? 0.5 + 0.5 * sw : sw < 0 ? -sw : sw, snd, hl[1]);
  // the amount feeds the destination
  g.line(AMT_X, y, AMT_X, y - 19, och, 1.2); g.line(AMT_X, y - 19, DST_X, y - 19, och, 1.2);
  arrow(g, DST_X, y - 19, DST_X, y - 1, och);
  flow(g, c.t, TO_DST, Math.sqrt(mag) * lvl, hot, snd);
  // live swing between amount and destination
  const mx = (R.amt + R.amtW + R.dst) / 2;
  g.line(mx, mid - 15, mx, mid + 15, P.darker, 2);
  if (mag > 0.005) g.line(mx, mid - 15 * mag, mx, mid + 15 * mag, och, 2);
  g.circle(mx, mid - sw * 15, 2.2 + 0.8 * hl[1], hot, { fill: true });
  // small amounts still have to show on the tiles
  const push = sw < 0 ? -Math.sqrt(-sw) : Math.sqrt(sw);
  const th = throb(c), pd = pop(c, 'rr.d', dest);
  destTile(g, R.dst, y, s, dest, enc, null, push * snd, a.kick * 0.55 + hl[2] * 0.25, pd > th ? pd : th);
  knobTile(g, R.par, y, s, enc, null, push, snd, hl[3], pop(c, 'rr.p', enc));
  arrow(g, R.par - 1, mid, R.dst + s + 2, mid, P.purple);
  fit(g, destParamLabel(c, dest, enc), R.par + s / 2, y - 10, 6.5, g.enc(3, 'encBright'), 84, hl[3] > hl[2] ? hl[3] : hl[2]);
  lit(g, 'AMOUNT', AMT_X, R.label, 6.5, 1, hl[1]);
  lit(g, 'DEST', DST_X, R.label, 6.5, 2, hl[2]);
  lit(g, 'PARAMETER', R.par + s / 2, R.label, 6.5, 3, hl[3]);
  lit(g, DESTS[dest], DST_X, R.label + 12, 5.5, 2, hl[2], 'center', true);
}

let ph = 0, lastHit = Infinity;

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, hl = c.hl, R = ROW, s = R.s, x = R.src, cx = x + s / 2;
    const speed = num(p.speed, 48), fine = num(p.fine, 0), amount = num(p.amount, 34);
    const d = num(p.dest, 0) | 0, dest = d & 3, key = d >= 4, enc = num(p.param, 0) & 3, shape = num(p.shape, 3) & 3;
    const on = running(c), blue = g.enc(0, 'encBright');

    // phase of the picture: on the beat like the lfo itself, or restarted by each key.
    // A rate too fast to follow is shown at a sub-multiple.
    const bpm = tempo(c), cpb = cyclesPerBeat(speed, fine);
    let shown = cpb;
    while ((shown * bpm) / 60 > 3) shown /= 2;
    if (on) {
      ph += ((shown * bpm) / 60) * a.dt;
      if (key) { if (a.hit < lastHit - 1e-4) ph = 0; }
      else { let e = a.beat * shown - ph; e -= Math.round(e); ph += e * (1 - Math.exp(-a.dt / 0.12)); }
      ph -= Math.floor(ph);
    }
    lastHit = a.hit;
    const tip = c.ease('va.y', shapeAt(shape, ph), 0.02);
    const src = !on ? 0 : shown < cpb ? tip : live(c);

    // shape: two cycles running under the dot that rides them, brighter while there is something to move
    g.ctx.globalAlpha = on ? 0.5 + 0.5 * sounding(c) : 1;
    wave(g, shapeAt, shape, x, 30, s, 14, 2, P.light, 1.3, false, ph);
    g.ctx.globalAlpha = 1;
    g.circle(cx, 37 - tip * 7, 1.9, blue, { fill: true });
    const note = c.shift || fine ? 'FINE ' + signed(fine) : speedLabel(speed, fine);
    if (note) lit(g, note, x + s + 5, 37, 5.5, 0, hl[0], 'left', true);

    discTile(g, x, R.y, s, 0, hl[0] * 0.6);
    readout(g, String(speed), cx, R.mid, 15, blue, hl[0]);
    const an = TAU * ph - Math.PI / 2;
    g.circle(cx + Math.cos(an) * (s * 0.43 - 2.6), R.mid + Math.sin(an) * (s * 0.43 - 2.6), 1.3, P.white, { fill: true });

    routeRow(g, c, amount, dest, enc, src, true);
    lit(g, 'SPEED', cx, R.label, 6.5, 0, hl[0]);
    pointer(g, cx, R.label + 14, g.enc(0));
    tag(g, cx, R.label + 22, SHAPES[shape], blue, P.bg, s + 4, 6, pop(c, 'va.sh', shape));
    // a key restarts the wave when the destination is key synced
    lit(g, key ? 'KEY SYNC' : 'FREE', DST_X, R.label + 22, 5, 2, key && a.kick > hl[2] ? a.kick : hl[2]);
  },

  // blue tap: next shape; orange tap: next parameter
  encTap(i, c) {
    if (i === 0) return stepOption(c, 'shape');
    if (i === 3) return stepOption(c, 'param');
    return false;
  },
};
