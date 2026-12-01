// Drawing helpers for the display. All coordinates are logical units: 320 x 160, origin top-left,
// on black. Screens receive a Gfx instance (`g`) and draw with these helpers so the whole instrument
// shares one line weight, palette and typeface. Angles are radians, clockwise from 3 o'clock.
//
// PRIMITIVES
//   g.line(x1, y1, x2, y2, color, w = 1)
//   g.dash(x1, y1, x2, y2, color, w = 1, on = 4, off = 3)        dashed line
//   g.rect(x, y, w, h, color, {fill, r, w})                      r = corner radius
//   g.circle(x, y, r, color, {fill, w})
//   g.arc(x, y, r, a0, a1, color, w = 1)
//   g.poly([x0, y0, x1, y1, ...], color, {fill, closed, w})
//   g.curve(x0, y0, cx1, cy1, cx2, cy2, x1, y1, color, w = 1)    cubic bezier
//   g.plot(fn, x, y, w, h, color, lw = 1, steps = 64)            fn(t 0..1) -> -1..1
//   g.pal                 palette (shared/constants.js PAL)
//   g.enc(i, variant)     colour of encoder i: 'enc' | 'encBright' | 'encDim'
//   g.ink(color)          readable text colour on a filled shape of `color` (black or off-white)
//   g.ctx                 raw CanvasRenderingContext2D, already in logical units
//
// TEXT  (own vector stroke typeface: uppercase only, lower case is drawn as capitals)
//   g.text(str, x, y, {size = 8, color, align = 'left' | 'center' | 'right', w, spacing})
//       (x, y) is the anchor on the vertical centre line of the capitals; size is the cap height.
//       w = stroke weight in logical units (default grows gently with size, about 1 at size 8).
//       spacing = extra space between characters in logical units (may be negative).
//       Digits are tabular (all the same advance), so changing numbers do not jitter.
//       Glyphs: A-Z 0-9 . , : ; ! ? + - = / \ % # & ( ) [ ] < > ' " _ * | ^ ~ space, and the
//       extras  ° … ← → ↑ ↓ . Anything else draws a small box.
//   g.textWidth(str, size = 8, spacing = 0) -> width in logical units (matches g.text exactly)
//   g.bigNumber(str, x, y, size, color, {align = 'center', w, spacing})
//       large thin numerals (level read-outs, counters). (x, y) is the centre unless align is set.
//
// PARAMETER READ-OUTS
//   g.bubble(x, y, value, enc, {r = 9, size, angle, color, maxW = 60})
//       round value badge in the colour of encoder `enc` with a small pointer notch on its rim.
//       angle = where the notch sits. Default: a 0..99 number is shown on a knob sweep (0 lower
//       left, over the top, 99 lower right); anything else points lower left. For other ranges pass
//       angle: g.knobAngle(value01). Text is dark on the light gray badge, light on the others, and
//       shrinks to fit; words longer than three characters stretch the badge into a capsule.
//   g.param(x, y, value, label, enc, {angle, r, size, labelSize = 7, maxW = 66})
//       bubble with its label underneath (label shrinks to maxW).
//   g.knobAngle(value01) -> angle on the 270 degree knob sweep (0 = lower left, 1 = lower right)
//
// WIDGETS  (colour is usually g.enc(i); value01 is clamped to 0..1)
//   g.dial(x, y, r, value01, color, {fill = true, scale = true, start, sweep, ink, dim})
//       knob seen from above, centre (x, y): filled disc with a pointer; fill: false = ring.
//       scale draws the end dots and the top tick around it.
//   g.fader(x, y, h, value01, color, {w = 16, capH = 7, ticks = 16, centre = 0.5, dim})
//       vertical fader, x = centre line, y = top of the travel, h = travel. Tick scale with a
//       longer mark at `centre` (value01 of the mark, null = none); cap in `color`.
//   g.vu(x, y, w, value01, {h = w / 2, plate, label, labels, color, needle, red})
//       needle meter in the box (x, y, w, h): scale -20 .. +3 with the red zone above 0 (the red
//       zone starts at value01 0.75). plate: true = light meter face with dark ink.
//   g.pill(x, y, w, label, color, {active, h = 10, size})
//       capsule label centred on (x, y) (track / tab markers such as T1..T4): filled when active,
//       outlined otherwise.
//   g.list(items, index, {x = 34, y = 18, w = 190, rows = 7, rowH = 18, size = 8, enc = 0, color, title, empty})
//       browser list. items: strings or {name, tag}; the row at `index` is highlighted and kept in
//       view; a scroll marker appears on the left when the list is longer than `rows`.
//   g.wave(samples, x, y, w, h, color, {gain = 1, start, end, fill, mirror, lw = 1})
//       waveform in the box, centre line at y + h / 2. samples: array-like of -1..1. Short ranges
//       draw a scope line, long ones (or fill: true) a solid min / max shape; mirror: true makes
//       it symmetric (sample overview). Null or empty samples draw the flat centre line.
//   g.icon(name, x, y, size = 12, color, {w})
//       small line icon centred on (x, y): 'synth' 'drum' 'tape' 'mixer' 'sequencer' 'loop'
//       'warning' 'play' 'stop' 'rec' 'note'.
import { PAL, DISPLAY_W, DISPLAY_H } from '../shared/constants.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
const NO_DASH = [];

// ───────────── path language shared by the typeface and the icons ─────────────
// Mx,y move   Lx,y line   Cx1,y1,x2,y2,r round the corner at (x1,y1) towards (x2,y2)
// Acx,cy,r,a0,a1 arc (degrees, clockwise)   Z close   Dx,y dot
const OPS = { M: 0, L: 1, C: 2, A: 3, Z: 4, D: 5 };
const ARGC = [2, 2, 5, 5, 0, 2];

function compile(src) {
  const out = [];
  for (const tok of src.split(' ')) {
    if (!tok) continue;
    const op = OPS[tok[0]], a = tok.length > 1 ? tok.slice(1).split(',').map(Number) : [];
    if (op === undefined || a.length !== ARGC[op] || a.some(Number.isNaN)) throw new Error('bad path token ' + tok);
    if (op === 3) { a[3] *= DEG; a[4] *= DEG; }
    out.push(op, ...a);
  }
  return new Float32Array(out);
}

/** Add compiled ops to the current path. Unit (0,0) lands on (x, y); kx, ky scale the axes; dr = dot radius. */
function trace(c, o, x, y, kx, ky, dr = 0.3) {
  const kr = kx < ky ? kx : ky, n = o.length;
  for (let j = 0; j < n;) {
    switch (o[j]) {
      case 0: c.moveTo(x + o[j + 1] * kx, y + o[j + 2] * ky); j += 3; break;
      case 1: c.lineTo(x + o[j + 1] * kx, y + o[j + 2] * ky); j += 3; break;
      case 2: c.arcTo(x + o[j + 1] * kx, y + o[j + 2] * ky, x + o[j + 3] * kx, y + o[j + 4] * ky, o[j + 5] * kr); j += 6; break;
      case 3: {
        const cx = x + o[j + 1] * kx, cy = y + o[j + 2] * ky, r = o[j + 3] * kr;
        c.moveTo(cx + Math.cos(o[j + 4]) * r, cy + Math.sin(o[j + 4]) * r);
        c.arc(cx, cy, r, o[j + 4], o[j + 5]); j += 6; break;
      }
      case 4: c.closePath(); j += 1; break;
      default: {
        const cx = x + o[j + 1] * kx, cy = y + o[j + 2] * ky;
        c.moveTo(cx + dr, cy); c.arc(cx, cy, dr, 0, TAU); j += 3;
      }
    }
  }
}

// ───────────── typeface ─────────────
// Monoline capitals and figures on a 10 unit cap height (y 0 = cap line, 10 = baseline), built from
// straight strokes and rounded corners. Each entry: [advance width, path].
const CAP = 10, GAP = 2, DOT = 0.42, FIG = 7.2;
const O = (w, r) => `M${w / 2},0 C${w},0,${w},10,${r} C${w},10,0,10,${r} C0,10,0,0,${r} C0,0,${w},0,${r} Z`;
const GLYPHS = {
  A: [8.4, 'M0,10 L4.2,0 L8.4,10 M1.43,6.6 L6.97,6.6'],
  B: [7.4, 'M0,0 L0,10 M0,0 C6.8,0,6.8,4.8,2.4 C6.8,4.8,0,4.8,2.4 L0,4.8 C7.4,4.8,7.4,10,2.6 C7.4,10,0,10,2.6 L0,10'],
  C: [8, 'M8,3.7 C8,0,0,0,3.5 C0,0,0,10,3.5 C0,10,8,10,3.5 C8,10,8,6.3,3.5 L8,6.3'],
  D: [8, 'M0,0 L0,10 M0,0 C8,0,8,10,3.7 C8,10,0,10,3.7 L0,10'],
  E: [6.6, 'M6.6,0 L0,0 L0,10 L6.6,10 M0,5 L5.8,5'],
  F: [6.4, 'M6.4,0 L0,0 L0,10 M0,5 L5.4,5'],
  G: [8.2, 'M8.2,3.7 C8.2,0,0,0,3.5 C0,0,0,10,3.5 C0,10,8.2,10,3.5 C8.2,10,8.2,5.5,3.5 L8.2,5.5 L4.5,5.5'],
  H: [7.6, 'M0,0 L0,10 M7.6,0 L7.6,10 M0,5 L7.6,5'],
  I: [1, 'M0.5,0 L0.5,10'],
  J: [5.8, 'M5.8,0 C5.8,10,0,10,2.9 C0,10,0,6.8,2.9 L0,6.8'],
  K: [7.2, 'M0,0 L0,10 M7,0 L0,6.2 M2.7,3.81 L7.2,10'],
  L: [6.2, 'M0,0 L0,10 L6.2,10'],
  M: [9.6, 'M0,10 L0,0 L4.8,7.4 L9.6,0 L9.6,10'],
  N: [7.8, 'M0,10 L0,0 L7.8,10 L7.8,0'],
  O: [8.6, O(8.6, 3.7)],
  P: [7.2, 'M0,10 L0,0 C7.2,0,7.2,5.6,2.8 C7.2,5.6,0,5.6,2.8 L0,5.6'],
  Q: [8.6, O(8.6, 3.7) + ' M5.6,7.2 L8.9,10.6'],
  R: [7.4, 'M0,10 L0,0 C7.2,0,7.2,5.4,2.7 C7.2,5.4,0,5.4,2.7 L0,5.4 M3.5,5.4 L7.4,10'],
  S: [7.4, 'M7.4,2.9 C7.4,0,0,0,2.5 C0,0,0,5,2.5 C0,5,7.4,5,2.5 C7.4,5,7.4,10,2.5 C7.4,10,0,10,2.5 C0,10,0,7.1,2.5 L0,7.1'],
  T: [7.4, 'M0,0 L7.4,0 M3.7,0 L3.7,10'],
  U: [7.8, 'M0,0 C0,10,7.8,10,3.6 C7.8,10,7.8,0,3.6 L7.8,0'],
  V: [8.2, 'M0,0 L4.1,10 L8.2,0'],
  W: [11, 'M0,0 L2.75,10 L5.5,2 L8.25,10 L11,0'],
  X: [7.6, 'M0,0 L7.6,10 M7.6,0 L0,10'],
  Y: [7.8, 'M0,0 L3.9,5.4 L7.8,0 M3.9,5.4 L3.9,10'],
  Z: [7.4, 'M0,0 L7.4,0 L0,10 L7.4,10'],
  0: [FIG, O(7.2, 3.3)],
  1: [FIG, 'M1.2,3 L4.5,0 L4.5,10'],
  2: [FIG, 'M0,3 C0,0,7.2,0,2.9 C7.2,0,7.2,4.7,2.9 C7.2,4.7,0,10,2.2 L0,10 L7.2,10'],
  3: [FIG, 'M0,2.7 C0,0,7,0,2.4 C7,0,7,4.8,2.4 C7,4.8,2.7,4.8,2.4 L2.7,4.8 M2.7,4.8 C7.2,4.8,7.2,10,2.6 C7.2,10,0,10,2.6 C0,10,0,7.2,2.6 L0,7.2'],
  4: [FIG, 'M3.4,0 L0,6.9 L7.2,6.9 M5.5,0 L5.5,10'],
  5: [FIG, 'M6.6,0 L0.7,0 L0.5,4.3 C7.2,4.3,7.2,10,2.85 C7.2,10,0,10,2.85 C0,10,0,7.3,2.6 L0,7.3'],
  6: [FIG, 'M6.8,2.7 C6.8,0,0,0,2.6 C0,0,0,10,3.2 C0,10,7.2,10,2.9 C7.2,10,7.2,4.2,2.9 C7.2,4.2,0,4.2,2.9 C0,4.2,0,7.1,2.9 L0,7.1'],
  7: [FIG, 'M0,0 L7.2,0 L2.7,10'],
  8: [FIG, 'M3.6,0 C6.9,0,6.9,4.7,2.35 C6.9,4.7,0.3,4.7,2.35 C0.3,4.7,0.3,0,2.35 C0.3,0,6.9,0,2.35 Z M3.6,4.7 C7.2,4.7,7.2,10,2.65 C7.2,10,0,10,2.65 C0,10,0,4.7,2.65 C0,4.7,7.2,4.7,2.65 Z'],
  9: [FIG, 'M0.4,7.3 C0.4,10,7.2,10,2.6 C7.2,10,7.2,0,3.2 C7.2,0,0,0,2.9 C0,0,0,5.8,2.9 C0,5.8,7.2,5.8,2.9 C7.2,5.8,7.2,2.9,2.9 L7.2,2.9'],
  ' ': [3, ''],
  '.': [1.4, 'D0.7,9.5'],
  ',': [1.6, 'M1.3,8.8 L0.3,11.6'],
  ':': [1.4, 'D0.7,3.2 D0.7,8.6'],
  ';': [1.6, 'D1,3.2 M1.3,8.8 L0.3,11.6'],
  '!': [1.4, 'M0.7,0 L0.7,6.6 D0.7,9.5'],
  '?': [6.4, 'M0,2.8 C0,0,6.4,0,2.6 C6.4,0,6.4,5.2,2.6 C6.4,5.2,3.2,5.2,2.4 C3.2,5.2,3.2,7,0.8 L3.2,7 D3.2,9.5'],
  '+': [6, 'M0,5 L6,5 M3,2 L3,8'],
  '-': [4.6, 'M0,5 L4.6,5'],
  '=': [6, 'M0,3.5 L6,3.5 M0,6.5 L6,6.5'],
  '/': [5.4, 'M0,10.4 L5.4,-0.4'],
  '\\': [5.4, 'M0,-0.4 L5.4,10.4'],
  '%': [9.2, 'M1.4,10 L7.8,0 A2,2.1,2,0,360 A7.2,7.9,2,0,360'],
  '#': [7.6, 'M2.7,0 L1.7,10 M5.9,0 L4.9,10 M0.4,3.4 L7.6,3.4 M0,6.6 L7.2,6.6'],
  '&': [7.8, 'M7.8,10 C1,3,1,0,1.2 C1,0,5.8,0,2 C5.8,0,5.8,3.4,2 C5.8,3.4,0,6.2,1.4 C0,6.2,0,10,1.6 C0,10,5.4,10,2.8 C5.4,10,7.8,6,2.4 L7.8,6'],
  '(': [2.6, 'A7.77,5,7.77,131.7,228.3'],
  ')': [2.6, 'A-5.17,5,7.77,-48.3,48.3'],
  '[': [2.6, 'M2.6,-0.6 L0,-0.6 L0,10.6 L2.6,10.6'],
  ']': [2.6, 'M0,-0.6 L2.6,-0.6 L2.6,10.6 L0,10.6'],
  '<': [6, 'M6,1.4 L0,5 L6,8.6'],
  '>': [6, 'M0,1.4 L6,5 L0,8.6'],
  "'": [1, 'M0.5,0 L0.5,2.6'],
  '"': [3.4, 'M0.5,0 L0.5,2.6 M2.9,0 L2.9,2.6'],
  '_': [7, 'M0,11.4 L7,11.4'],
  '*': [5.2, 'M2.6,0.4 L2.6,5.6 M0.3,1.7 L4.9,4.3 M4.9,1.7 L0.3,4.3'],
  '|': [1, 'M0.5,-0.6 L0.5,10.6'],
  '^': [6, 'M0,5 L3,1 L6,5'],
  '~': [7, 'M0,5.9 C1.75,2.4,3.5,5,1.3 C5.25,7.6,7,4.1,1.3 L7,4.1'],
  '°': [3.2, 'A1.6,1.7,1.6,0,360'],
  '…': [7, 'D0.5,9.5 D3.5,9.5 D6.5,9.5'],
  '←': [8, 'M8,5 L0,5 M3,2 L0,5 L3,8'],
  '→': [8, 'M0,5 L8,5 M5,2 L8,5 L5,8'],
  '↑': [6, 'M3,10 L3,0.5 M0,3.5 L3,0.5 L6,3.5'],
  '↓': [6, 'M3,0 L3,9.5 M0,6.5 L3,9.5 L6,6.5'],
};
const BOX = { w: 5, ops: compile('M0,3 L5,3 L5,10 L0,10 Z') };
const FONT = new Array(128).fill(null), FONT_X = new Map();
for (const ch of Object.keys(GLYPHS)) {
  const gl = { w: GLYPHS[ch][0], ops: compile(GLYPHS[ch][1]) }, code = ch.charCodeAt(0);
  if (code < 128) FONT[code] = gl; else FONT_X.set(code, gl);
}
const glyph = (code) => (code < 128 ? FONT[code] : FONT_X.get(code)) || BOX;

// Pair kerning in tenths of a unit, indexed [left * 128 + right].
const KERN = new Int8Array(128 * 128);
for (const [pairs, k] of [
  ['LT LV LY TA AT VA AV YA AY TJ', -16], ['LW WA AW PA FA KO KC KG', -11], ['T. V. Y. P. F. T, V, Y, P, F,', -12],
  ['TO OT VO OV YO OY TC TG LO LC LG LU RT RV RY', -5],
]) for (const p of pairs.split(' ')) KERN[p.charCodeAt(0) * 128 + p.charCodeAt(1)] = k;

/** Width of an uppercase string in glyph units times k. */
function measure(st, k, sp) {
  const n = st.length;
  if (!n) return 0;
  let w = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const code = st.charCodeAt(i);
    if (code < 128) { w += KERN[prev * 128 + code] * 0.1 * k; prev = code; } else prev = 0;
    w += (glyph(code).w + GAP) * k + sp;
  }
  return w - GAP * k - sp;
}

const weightFor = (size) => { const w = 0.8 + size * 0.022; return w < 0.9 ? 0.9 : w > 1.6 ? 1.6 : w; };

// ───────────── icons (20 unit grid, centre 10,10) ─────────────
const icon = (stroke, fill) => ({ stroke: stroke ? compile(stroke) : null, fill: fill ? compile(fill) : null });
const ICONS = {
  synth: icon('M2,13.5 C2,7,6,7,2 C6,7,6,13,2 C6,13,10,13,2 C10,13,10,7,2 C10,7,14,7,2 C14,7,14,13,2 C14,13,18,13,2 C18,13,18,6.5,2 L18,6.5'),
  drum: icon('A9,11.5,6.5,0,360 M18.5,2 L11.6,8.9', 'A9,11.5,1.3,0,360'),
  tape: icon('A5.6,9.4,3.6,0,360 A14.4,9.4,3.6,0,360 M5.6,13 L14.4,13'),
  mixer: icon('M4,16 L4,8.5 M8,16 L8,4 M12,16 L12,10.5 M16,16 L16,6.5'),
  sequencer: icon('M1.5,13.5 L5,13.5 M6.3,8 L9.8,8 M11.1,11 L14.6,11 M15.9,5 L18.5,5'),
  loop: icon('M10.6,5.5 L7,5.5 C2.5,5.5,2.5,14.5,4.5 C2.5,14.5,17.5,14.5,4.5 C17.5,14.5,17.5,5.5,4.5 C17.5,5.5,13.2,5.5,4.5 L13.2,5.5 M15.6,3 L13.1,5.5 L15.6,8'),
  warning: icon('M10,2.6 L18.4,17 L1.6,17 Z M10,8 L10,12.4', 'A10,14.7,0.7,0,360'),
  play: icon(null, 'M6,4 L16.5,10 L6,16 Z'),
  stop: icon(null, 'M5,5 L15,5 L15,15 L5,15 Z'),
  rec: icon(null, 'A10,10,5.5,0,360'),
  note: icon('M12.4,14.2 L12.4,2.5 L16,5.2', 'A9.4,14.2,3,0,360'),
};
ICONS.seq = ICONS.sequencer;

// Meter scale: tick positions (0..1 along the arc) for -20 -10 -7 -5 -3 -2 -1 0 +1 +2 +3.
const VU_TICKS = [0, 0.16, 0.26, 0.36, 0.48, 0.56, 0.65, 0.75, 0.84, 0.92, 1];
const VU_MAJOR = [1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1];
const VU_LABEL = ['20', '10', '', '5', '', '', '', '0', '', '', '+3'];
const VU_RED = 0.75, VU_HALF = 0.66;

const LIGHT = new Map();
const isLight = (color) => {
  let v = LIGHT.get(color);
  if (v === undefined) {
    v = /^#[0-9a-f]{6}$/i.test(color)
      && 0.299 * parseInt(color.slice(1, 3), 16) + 0.587 * parseInt(color.slice(3, 5), 16) + 0.114 * parseInt(color.slice(5, 7), 16) > 140;
    LIGHT.set(color, v);
  }
  return v;
};

// Badge fills per encoder (the orange badge is a shade deeper so light text reads on it).
const BADGE = [PAL.enc[0], PAL.enc[1], PAL.enc[2], PAL.deepRed];
const NUMERIC = /^\d{1,2}$/;
const MAX_PX = 2560;

export class Gfx {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = DISPLAY_W; this.H = DISPLAY_H;
    this.pal = PAL;
    this.scale = 1;       // device pixels per logical unit
    this.ox = 0; this.oy = 0;
    this.hint = true;     // settle small text on the pixel grid
    this._pw = 0; this._ph = 0; this._dpr = 1;
    this._lo = new Float32Array(1024);
  }

  /** Backing-store size in device pixels, when the owner tracks the element (see Display). */
  setSize(pw, ph) { this._pw = pw | 0; this._ph = ph | 0; this._dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1; }

  /** Match the backing store to the element. Called every frame (cheap when nothing changed). */
  resize() {
    const cv = this.canvas;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    let pw = this._pw, ph = this._ph;
    // no tracked size (or the pixel ratio moved since it was taken): measure the element
    if (!pw || !ph || dpr !== this._dpr) { pw = Math.round(cv.clientWidth * dpr); ph = Math.round(cv.clientHeight * dpr); }
    if (pw < 2 || ph < 2) { pw = this.W; ph = this.H; }
    if (pw > MAX_PX) { ph = Math.round(ph * MAX_PX / pw); pw = MAX_PX; }
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    const s = Math.min(pw / this.W, ph / this.H);
    this.scale = s;
    this.ox = Math.round((pw - this.W * s) / 2); this.oy = Math.round((ph - this.H * s) / 2);
  }

  begin() {
    this.resize();
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.fillStyle = PAL.bg; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.scale, 0, 0, this.scale, this.ox, this.oy);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(NO_DASH);
  }

  /** Colour of encoder i (0..3). variant: 'enc' | 'encBright' | 'encDim' */
  enc(i, variant = 'enc') { return PAL[variant][i]; }

  /** Text colour that reads on a filled shape of `color`. */
  ink(color) { return isLight(color) ? PAL.bg : PAL.white; }

  /** Angle on the 270 degree knob sweep: 0 = lower left, 0.5 = top, 1 = lower right. */
  knobAngle(v01) { return (0.75 + 1.5 * clamp01(v01)) * Math.PI; }

  // ───────────── primitives ─────────────

  line(x1, y1, x2, y2, color = PAL.white, w = 1) {
    const c = this.ctx; c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }

  dash(x1, y1, x2, y2, color = PAL.white, w = 1, on = 4, off = 3) {
    const c = this.ctx; c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'butt';
    c.setLineDash([on, off]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash(NO_DASH); c.lineCap = 'round';
  }

  /** opts: {fill: false, r: 0 (corner radius), w: 1} */
  rect(x, y, w, h, color = PAL.white, opts = {}) {
    const c = this.ctx, r = Math.min(opts.r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    if (r > 0 && c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
    if (opts.fill) { c.fillStyle = color; c.fill(); } else { c.strokeStyle = color; c.lineWidth = opts.w || 1; c.stroke(); }
  }

  circle(x, y, r, color = PAL.white, opts = {}) {
    const c = this.ctx; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU);
    if (opts.fill) { c.fillStyle = color; c.fill(); } else { c.strokeStyle = color; c.lineWidth = opts.w || 1; c.stroke(); }
  }

  /** Angles in radians, clockwise from 3 o'clock (canvas convention). */
  arc(x, y, r, a0, a1, color = PAL.white, w = 1) {
    const c = this.ctx; c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x, y, Math.max(0, r), a0, a1); c.stroke();
  }

  /** points: flat array [x0, y0, x1, y1, ...]. opts: {fill, closed, w} */
  poly(points, color = PAL.white, opts = {}) {
    const c = this.ctx; c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (opts.closed || opts.fill) c.closePath();
    if (opts.fill) { c.fillStyle = color; c.fill(); } else { c.strokeStyle = color; c.lineWidth = opts.w || 1; c.stroke(); }
  }

  /** Cubic bezier from (x0, y0) to (x1, y1) with control points (cx1, cy1), (cx2, cy2). */
  curve(x0, y0, cx1, cy1, cx2, cy2, x1, y1, color = PAL.white, w = 1) {
    const c = this.ctx; c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1); c.stroke();
  }

  /** Plot fn(t) for t in 0..1 across a box; fn returns -1..1 (0 = vertical centre). */
  plot(fn, x, y, w, h, color = PAL.white, lw = 1, steps = 64) {
    const c = this.ctx; c.strokeStyle = color; c.lineWidth = lw; c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, px = x + t * w, py = y + h / 2 - fn(t) * h / 2;
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.stroke();
  }

  // ───────────── text ─────────────

  /**
   * Uppercase display text. (x, y) is the anchor on the text's vertical centre line.
   * opts: {size: 8 (cap height), color, align: 'left' | 'center' | 'right', w: stroke weight, spacing: extra letter space}
   */
  text(str, x, y, opts = {}) {
    if (str === null || str === undefined) return;
    const st = String(str).toUpperCase();
    if (!st.length) return;
    const c = this.ctx, size = opts.size || 8, k = size / CAP, sp = opts.spacing || 0, sc = this.scale;
    const al = opts.align;
    if (al === 'center') x -= measure(st, k, sp) / 2; else if (al === 'right') x -= measure(st, k, sp);
    let lw = opts.w || weightFor(size);
    if (lw * sc < 1.05) lw = 1.05 / sc;
    let top = y - size / 2, ky = k;
    if (this.hint && size * sc < 30) {
      // put the cap line and the baseline where a stroke of this width is sharpest
      const off = (Math.round(lw * sc) & 1) ? 0.5 : 0;
      const t = (Math.round(top * sc - off) + off) / sc, b = (Math.round((top + size) * sc - off) + off) / sc;
      if (b - t > size * 0.75) { top = t; ky = (b - t) / CAP; }
    }
    c.strokeStyle = opts.color || PAL.white; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    // dots are small stroked rings; keep the ring inside the stroke so they stay solid
    const n = st.length, dr = Math.min(DOT * k, lw * 0.48);
    let prev = 0;
    for (let i = 0; i < n; i++) {
      const code = st.charCodeAt(i), gl = glyph(code);
      if (code < 128) { x += KERN[prev * 128 + code] * 0.1 * k; prev = code; } else prev = 0;
      trace(c, gl.ops, x, top, k, ky, dr);
      x += (gl.w + GAP) * k + sp;
    }
    c.stroke();
  }

  /** Width of `str` as g.text draws it. `spacing` may also be passed as {spacing}. */
  textWidth(str, size = 8, spacing = 0) {
    if (str === null || str === undefined) return 0;
    const sp = typeof spacing === 'number' ? spacing : (spacing && spacing.spacing) || 0;
    return measure(String(str).toUpperCase(), size / CAP, sp);
  }

  /** Large thin numerals. (x, y) is the centre unless opts.align says otherwise. */
  bigNumber(str, x, y, size = 30, color = PAL.white, opts = {}) {
    const w = opts.w || Math.max(1.1, Math.min(1.9, 0.6 + size * 0.03));
    this.text(str, x, y, { size, color, align: opts.align || 'center', w, spacing: opts.spacing || 0 });
  }

  // ───────────── parameter read-outs ─────────────

  /** Round value badge in an encoder colour with the value inside and a pointer notch on the rim. */
  bubble(x, y, value, enc, opts = {}) {
    const c = this.ctx, r = opts.r || 9, e = enc & 3;
    const str = String(value === null || value === undefined ? '' : value).toUpperCase();
    const fill = opts.color || BADGE[e];
    let size = opts.size || r * 0.8, tw = measure(str, size / CAP, 0), hw = 0;
    let room = 2 * Math.sqrt(Math.max(1, r * r - size * size * 0.25)) - r * 0.28;
    if (tw > room) {
      if (str.length > 3) {
        // capsule: straight part long enough for the word, within maxW
        const maxW = opts.maxW || 60, want = tw + r * 0.9;
        if (want > maxW) { size *= (maxW - r * 0.9) / tw; tw = maxW - r * 0.9; }
        hw = Math.max(0, (Math.min(want, maxW) - 2 * r) / 2);
      } else {
        for (let i = 0; i < 2 && tw > room; i++) {
          size *= room / tw; tw = measure(str, size / CAP, 0);
          room = 2 * Math.sqrt(Math.max(1, r * r - size * size * 0.25)) - r * 0.28;
        }
      }
    }
    // rim point and outward normal for the notch
    let a = opts.angle;
    if (a === undefined || a === null) a = NUMERIC.test(str) ? this.knobAngle(+str / 99) : 0.75 * Math.PI;
    const ca = Math.cos(a), sa = Math.sin(a);
    let px = x + r * ca, py = y + r * sa, nx = ca, ny = sa;
    if (hw > 0) {
      if (Math.abs(ca) * r <= hw * Math.abs(sa)) {
        // the ray from the centre leaves through a straight edge
        px = x + (r / Math.abs(sa)) * ca; py = y + (sa > 0 ? r : -r); nx = 0; ny = sa > 0 ? 1 : -1;
      } else {
        // ... or through an end cap
        const t = hw * Math.abs(ca) + Math.sqrt(Math.max(0, r * r - hw * hw * sa * sa)), ex = x + (ca >= 0 ? hw : -hw);
        px = x + t * ca; py = y + t * sa; nx = (px - ex) / r; ny = (py - y) / r;
      }
    }
    const tip = Math.max(2.6, r * 0.42), half = r * 0.36, inset = r * 0.14;
    c.fillStyle = fill;
    c.beginPath();
    if (hw > 0) { c.arc(x + hw, y, r, -Math.PI / 2, Math.PI / 2); c.arc(x - hw, y, r, Math.PI / 2, Math.PI * 1.5); c.closePath(); } else c.arc(x, y, r, 0, TAU);
    c.moveTo(px + nx * tip, py + ny * tip);
    c.lineTo(px - nx * inset - ny * half, py - ny * inset + nx * half);
    c.lineTo(px - nx * inset + ny * half, py - ny * inset - nx * half);
    c.closePath();
    c.fill();
    const w = opts.w || Math.min(1.4, Math.max(0.9, size * 0.175));
    this.text(str, x, y, { size, color: opts.ink || (opts.color ? this.ink(fill) : e === 2 ? PAL.bg : PAL.white), align: 'center', w });
  }

  /** Bubble with a label underneath, as used by most four-parameter screens. */
  param(x, y, value, label, enc, opts = {}) {
    const r = opts.r || 9, maxW = opts.maxW || 66;
    this.bubble(x, y, value, enc, opts);
    let size = opts.labelSize || 7;
    const tw = this.textWidth(label, size);
    if (tw > maxW) size *= maxW / tw;
    this.text(label, x, y + r + 11, { size, color: PAL.enc[enc & 3], align: 'center' });
  }

  // ───────────── widgets ─────────────

  /** Knob seen from above. opts: {fill: true, scale: true, start, sweep, ink, dim} */
  dial(x, y, r, v01, color = PAL.white, opts = {}) {
    const c = this.ctx, a0 = opts.start === undefined ? 0.75 * Math.PI : opts.start, sw = opts.sweep === undefined ? 1.5 * Math.PI : opts.sweep;
    const a = a0 + clamp01(v01) * sw, ca = Math.cos(a), sa = Math.sin(a);
    if (opts.scale !== false) {
      const dim = opts.dim || PAL.dark, rs = r + Math.max(3, r * 0.4), am = a0 + sw / 2, d = Math.max(0.9, r * 0.11);
      c.fillStyle = dim; c.beginPath();
      c.arc(x + Math.cos(a0) * rs, y + Math.sin(a0) * rs, d, 0, TAU);
      c.moveTo(x + Math.cos(a0 + sw) * rs + d, y + Math.sin(a0 + sw) * rs);
      c.arc(x + Math.cos(a0 + sw) * rs, y + Math.sin(a0 + sw) * rs, d, 0, TAU);
      c.fill();
      this.line(x + Math.cos(am) * (rs - 1), y + Math.sin(am) * (rs - 1), x + Math.cos(am) * (rs + 2.5), y + Math.sin(am) * (rs + 2.5), dim, 1);
    }
    const pw = Math.max(1.1, r * 0.17);
    if (opts.fill !== false) {
      const ink = opts.ink || this.ink(color);
      this.circle(x, y, r, color, { fill: true });
      this.line(x, y, x + ca * (r - pw * 0.5), y + sa * (r - pw * 0.5), ink, pw);
      this.circle(x, y, Math.max(1, r * 0.2), ink, { fill: true });
    } else {
      this.circle(x, y, r, color, { w: 1.2 });
      this.line(x, y, x + ca * r, y + sa * r, opts.ink || color, 1.2);
      this.circle(x, y, Math.max(0.9, r * 0.16), opts.ink || color, { fill: true });
    }
  }

  /** Vertical fader. x = centre line, y = top of travel, h = travel. opts: {w, capH, ticks, centre, dim} */
  fader(x, y, h, v01, color = PAL.white, opts = {}) {
    const c = this.ctx, w = opts.w || 16, capH = opts.capH || 7, n = opts.ticks === undefined ? 16 : opts.ticks;
    const dim = opts.dim || PAL.dark, half = w * 0.3;
    if (n > 0) {
      c.strokeStyle = dim; c.lineWidth = 1; c.beginPath();
      for (let i = 0; i <= n; i++) { const yy = y + (h * i) / n; c.moveTo(x - half, yy); c.lineTo(x + half, yy); }
      c.stroke();
    }
    const ctr = opts.centre === undefined ? 0.5 : opts.centre;
    if (ctr !== null) { const yy = y + h * (1 - ctr); this.line(x - w / 2 - 1.5, yy, x + w / 2 + 1.5, yy, opts.dim || PAL.slate, 1); }
    const cy = y + h * (1 - clamp01(v01));
    this.rect(x - w / 2, cy - capH / 2, w, capH, color, { fill: true, r: 1.5 });
    this.line(x - w / 2 + 1.5, cy, x + w / 2 - 1.5, cy, this.ink(color), 1);
  }

  /** Needle meter in the box (x, y, w, h). opts: {h, plate, label, labels, color, needle, red} */
  vu(x, y, w, v01, opts = {}) {
    const c = this.ctx, h = opts.h || w * 0.5, plate = !!opts.plate, cx = x + w / 2;
    const ink = opts.color || (plate ? '#14181c' : PAL.light), red = opts.red || PAL.red;
    const labels = opts.labels === undefined ? w >= 56 : !!opts.labels;
    const ls = Math.max(4.4, Math.min(7, w * 0.072)), tl = Math.max(2.4, w * 0.045), pad = plate ? w * 0.05 : 0;
    const sinH = Math.sin(VU_HALF);
    const R = labels ? (w / 2 - pad - ls * 1.3) / sinH - tl * 1.5 - ls * 0.9 : (w / 2 - pad - 1) / sinH - tl * 1.5;
    const top = y + pad + tl * 1.5 + (labels ? ls + 2.5 : 1.5), cy = top + R;
    const a0 = -Math.PI / 2 - VU_HALF, span = 2 * VU_HALF, aRed = a0 + span * VU_RED;
    if (plate) {
      this.rect(x, y, w, h, PAL.white, { fill: true, r: Math.min(4, w * 0.06) });
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    }
    if (opts.label !== undefined && opts.label !== null) {
      this.text(opts.label, cx, y + h * 0.7, { size: h * 0.3, color: opts.labelColor || (plate ? ink : PAL.dark), align: 'center' });
    }
    // scale
    const zone = Math.max(2, w * 0.035);
    this.arc(cx, cy, R, a0, aRed, ink, 1);
    c.strokeStyle = red; c.lineWidth = zone; c.lineCap = 'butt';
    c.beginPath(); c.arc(cx, cy, R + zone / 2 - 0.5, aRed, a0 + span); c.stroke();
    c.lineCap = 'round'; c.lineWidth = 1;
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? red : ink; c.beginPath();
      for (let i = 0; i < VU_TICKS.length; i++) {
        if ((VU_TICKS[i] > VU_RED ? 1 : 0) !== pass) continue;
        const a = a0 + span * VU_TICKS[i], ca = Math.cos(a), sa = Math.sin(a), r1 = R + tl * (VU_MAJOR[i] ? 1.5 : 1);
        c.moveTo(cx + ca * R, cy + sa * R); c.lineTo(cx + ca * r1, cy + sa * r1);
      }
      c.stroke();
    }
    if (labels) {
      const rl = R + tl * 1.5 + ls * 0.95;
      for (let i = 0; i < VU_TICKS.length; i++) {
        if (!VU_LABEL[i]) continue;
        const a = a0 + span * VU_TICKS[i];
        this.text(VU_LABEL[i], cx + Math.cos(a) * rl, cy + Math.sin(a) * rl, { size: ls, color: VU_TICKS[i] > VU_RED ? red : ink, align: 'center' });
      }
    }
    // needle, cut off at the bottom edge of the box
    const a = a0 + span * clamp01(v01), ca = Math.cos(a), sa = Math.sin(a);
    const r0 = Math.max(0, (cy - (y + h)) / Math.max(0.2, -sa)), r1 = R + tl;
    if (plate) {
      this.line(cx + ca * r0, cy + sa * r0, cx + ca * r1, cy + sa * r1, opts.needle || ink, 1.3);
      c.fillStyle = PAL.bg; c.beginPath(); c.arc(cx, y + h + w * 0.16, w * 0.27, 0, TAU); c.fill();
      c.restore();
    } else {
      this.line(cx + ca * r0, cy + sa * r0, cx + ca * r1, cy + sa * r1, opts.needle || red, 1.3);
    }
  }

  /** Capsule label centred on (x, y). opts: {active, h: 10, size} */
  pill(x, y, w, label, color = PAL.white, opts = {}) {
    const c = this.ctx, h = opts.h || 10, r = h / 2, hw = Math.max(0, w / 2 - r);
    c.beginPath();
    c.arc(x + hw, y, r, -Math.PI / 2, Math.PI / 2); c.arc(x - hw, y, r, Math.PI / 2, Math.PI * 1.5); c.closePath();
    if (opts.active) { c.fillStyle = color; c.fill(); } else { c.strokeStyle = color; c.lineWidth = 1; c.stroke(); }
    let size = opts.size || h * 0.52;
    const room = Math.max(2, w - h * 0.7), tw = this.textWidth(label, size);
    if (tw > room) size *= room / tw;
    this.text(label, x, y, { size, color: opts.active ? this.ink(color) : color, align: 'center', w: opts.active ? Math.max(1, size * 0.16) : undefined });
  }

  /** Browser list. items: strings or {name, tag}. opts: {x, y, w, rows, rowH, size, enc, color, title, empty} */
  list(items, index, opts = {}) {
    const x = opts.x === undefined ? 34 : opts.x, y = opts.y === undefined ? 18 : opts.y, w = opts.w || 190;
    const rows = opts.rows || 7, rowH = opts.rowH || 18, size = opts.size || 8;
    const col = opts.color || PAL.enc[(opts.enc || 0) & 3], n = items ? items.length : 0;
    if (opts.title) this.text(opts.title, x, y - 8, { size: 6, color: PAL.slate });
    if (!n) { this.text(opts.empty || 'EMPTY', x + 6, y + rowH / 2, { size, color: PAL.slate }); return; }
    const first = Math.max(0, Math.min(n - rows, index - (rows >> 1)));
    for (let r = 0; r < rows && first + r < n; r++) {
      const it = items[first + r], sel = first + r === index, cy = y + r * rowH + rowH / 2;
      let name = typeof it === 'string' ? it : String(it.name === undefined ? (it.label === undefined ? it.id : it.label) : it.name);
      const tag = typeof it === 'string' || it.tag === undefined ? '' : String(it.tag);
      const room = w - 14 - (tag ? this.textWidth(tag, size * 0.75) + 8 : 0), tw = this.textWidth(name, size);
      if (tw > room) name = name.slice(0, Math.max(1, Math.floor(name.length * room / tw) - 1)) + '…';
      const ink = sel ? this.ink(col) : col;
      if (sel) {
        this.rect(x, cy - rowH / 2 + 1, w, rowH - 2, col, { fill: true, r: Math.min(4, rowH / 2 - 1) });
        this.poly([x - 4.5, cy, x + 0.5, cy - 3.2, x + 0.5, cy + 3.2], col, { fill: true });
      }
      this.text(name, x + 7, cy, { size, color: ink, w: sel ? Math.max(1.1, size * 0.14) : undefined });
      if (tag) this.text(tag, x + w - 7, cy, { size: size * 0.75, color: ink, align: 'right' });
    }
    if (n > rows) {
      const h = rows * rowH - 2, th = Math.max(8, (h * rows) / n), ty = y + 1 + (h - th) * (index / (n - 1));
      this.line(x - 10, y + 1, x - 10, y + 1 + h, PAL.dark, 1);
      this.line(x - 10, ty, x - 10, ty + th, col, 2);
    }
  }

  /** Waveform in a box. opts: {gain, start, end, fill, mirror, lw} */
  wave(samples, x, y, w, h, color = PAL.white, opts = {}) {
    const c = this.ctx, mid = y + h / 2, n = samples ? samples.length : 0, lw = opts.lw || 1;
    const s0 = Math.max(0, Math.min(n, opts.start | 0)), s1 = opts.end === undefined ? n : Math.max(s0, Math.min(n, opts.end | 0)), len = s1 - s0;
    if (len < 2) { this.line(x, mid, x + w, mid, color, lw); return; }
    const amp = (opts.gain === undefined ? 1 : opts.gain) * h / 2, top = y, bot = y + h;
    const cols = Math.max(2, Math.min(this._lo.length, Math.round(w * 2)));
    if (!opts.fill && !opts.mirror && len <= cols * 2) {
      c.strokeStyle = color; c.lineWidth = lw; c.beginPath();
      for (let i = 0; i < len; i++) {
        let py = mid - samples[s0 + i] * amp; py = py < top ? top : py > bot ? bot : py;
        const px = x + (w * i) / (len - 1);
        if (i) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.stroke();
      return;
    }
    // solid min / max shape, a few samples per column
    const lo = this._lo;
    c.beginPath();
    for (let k = 0; k < cols; k++) {
      const i0 = s0 + Math.floor((k * len) / cols), i1 = Math.max(i0 + 1, s0 + Math.floor(((k + 1) * len) / cols));
      const step = Math.max(1, ((i1 - i0) / 12) | 0);
      let mn = samples[i0], mx = mn;
      for (let i = i0 + step; i < i1; i += step) { const v = samples[i]; if (v < mn) mn = v; else if (v > mx) mx = v; }
      if (opts.mirror) { mx = Math.max(Math.abs(mn), Math.abs(mx)); mn = -mx; }
      let yt = mid - mx * amp, yb = mid - mn * amp;
      yt = yt < top ? top : yt > bot ? bot : yt; yb = yb < top ? top : yb > bot ? bot : yb;
      lo[k] = yb;
      const px = x + (w * k) / (cols - 1);
      if (k) c.lineTo(px, yt); else c.moveTo(px, yt);
    }
    for (let k = cols - 1; k >= 0; k--) c.lineTo(x + (w * k) / (cols - 1), lo[k]);
    c.closePath();
    c.fillStyle = color; c.fill();
    c.strokeStyle = color; c.lineWidth = Math.min(lw, 0.8); c.stroke();
  }

  /** Small line icon centred on (x, y). Names: synth drum tape mixer sequencer loop warning play stop rec note */
  icon(name, x, y, size = 12, color = PAL.white, opts = {}) {
    const c = this.ctx, ic = ICONS[name], k = size / 20, x0 = x - size / 2, y0 = y - size / 2;
    if (!ic) { this.rect(x - size * 0.3, y - size * 0.3, size * 0.6, size * 0.6, color); return; }
    if (ic.fill) { c.fillStyle = color; c.beginPath(); trace(c, ic.fill, x0, y0, k, k); c.fill(); }
    if (ic.stroke) {
      c.strokeStyle = color; c.lineWidth = opts.w || Math.max(1, Math.min(1.8, size * 0.075)); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); trace(c, ic.stroke, x0, y0, k, k); c.stroke();
    }
  }
}
