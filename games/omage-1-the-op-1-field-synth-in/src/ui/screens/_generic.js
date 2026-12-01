// Generic four-parameter screen: one ring gauge with a value badge per encoder and a live scope.
// Used until a module has its own art, and as the reference for the screen contract:
//
//   export default {
//     draw(g, c) { ... }
//     // optional interaction overrides; return true when handled (otherwise the default def-driven
//     // behaviour applies: rotate edits the encoder's parameter, shift+rotate edits the shift layer
//     // or fine-tunes):
//     enc(i, ticks, c) {}, encTap(i, c) {}, key(id, down, c) {}, note(index, down, c) {}
//   }
//   g = Gfx (ui/gfx.js).  c = {
//     def,            module definition (shared/defs)
//     p,              the module's parameters {id: value}
//     shift,          shift is held
//     t,              time in seconds (for animation)
//     tele,           latest telemetry from the audio host (may be null before audio starts)
//     inst,           'synth' | 'drum' | null
//     state,          app state (read only)
//     app,            app API for overrides: app.setParam(mod, id, v), app.send(msg) ...
//     mod,            which patch module this is: 'engine' | 'env' | 'fx' | 'lfo' | 'seq' | 'master'
//   }
import { DEFS } from '../../shared/defs/index.js';
import { paramForEnc, formatParam, paramRange } from '../../shared/defs/util.js';

const COLS = [46, 122, 198, 274], CY = 60, R = 19;
const A0 = 0.75 * Math.PI, SWEEP = 1.5 * Math.PI;
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

// one encoder: ring gauge (value drawn from zero, so bipolar ranges grow from the top), badge inside
function gauge(g, cx, p, value, e) {
  const P = g.pal, col = g.enc(e), [lo, hi] = paramRange(p);
  const v = num(value, p.def ?? lo);
  const n = hi > lo ? Math.max(0, Math.min(1, (v - lo) / (hi - lo))) : 0;
  const zero = lo < 0 && hi > 0 ? -lo / (hi - lo) : 0;
  const a = A0 + SWEEP * n, az = A0 + SWEEP * zero;
  g.arc(cx, CY, R, A0, A0 + SWEEP, P.darker, 2);
  if (Math.abs(a - az) > 0.02) g.arc(cx, CY, R, Math.min(a, az), Math.max(a, az), col, 2);
  if (p.options && p.options.length <= 12) {
    // one mark per choice
    for (let i = 0; i < p.options.length; i++) {
      const b = A0 + (SWEEP * i) / Math.max(1, p.options.length - 1);
      g.circle(cx + Math.cos(b) * (R + 5), CY + Math.sin(b) * (R + 5), 0.9, i === Math.round(v) ? col : P.dark, { fill: true });
    }
  } else if (zero > 0) {
    g.line(cx + Math.cos(az) * (R + 3), CY + Math.sin(az) * (R + 3), cx + Math.cos(az) * (R + 6), CY + Math.sin(az) * (R + 6), P.dark, 1);
  }
  g.circle(cx + Math.cos(a) * R, CY + Math.sin(a) * R, 2.4, g.enc(e, 'encBright'), { fill: true });
  const txt = formatParam(p, v);
  if (txt.length <= 4) {
    g.bubble(cx, CY, txt, e, { r: 11, angle: a });
  } else {
    // long words do not fit the ring: knob inside, the word in a badge underneath
    g.dial(cx, CY, 9, n, col, { scale: false });
    g.bubble(cx, CY + 51, txt, e, { r: 7, size: 6.5, maxW: 70, angle: -Math.PI / 2 });
  }
  let size = 7;
  const tw = g.textWidth(p.label, size);
  if (tw > 70) size *= 70 / tw;
  g.text(p.label, cx, CY + 32, { size, color: col, align: 'center' });
}

/**
 * Row of "LABEL value" read-outs, one per encoder colour, spread across the display width.
 * labels / values: arrays of four (values may be numbers or strings). Positions depend on the labels only.
 */
export function legendRow(g, labels, values, y = 12, size = 7) {
  const X = 24, W = 272;
  let total = 4 * size * 2.5;
  for (let e = 0; e < 4; e++) total += g.textWidth(labels[e], size);
  if (total > W - 18) { size *= (W - 18) / total; total = W - 18; }
  const slot = size * 2.5, gap = (W - total) / 3;
  let x = X;
  for (let e = 0; e < 4; e++) {
    const lw = g.textWidth(labels[e], size);
    g.text(labels[e], x, y, { size, color: g.enc(e) });
    g.text(values[e], x + lw + size * 0.65, y, { size, color: g.pal.white });
    x += lw + slot + gap;
  }
}

export function drawGeneric(g, c) {
  const def = c.def, P = g.pal;
  if (!def) return;
  const vals = c.p || {};
  let layered = false;
  for (let e = 0; e < 4; e++) {
    const sp = c.shift ? paramForEnc(def, e, true) : null;
    const p = sp || paramForEnc(def, e, false);
    if (sp) layered = true;
    if (p) gauge(g, COLS[e], p, vals[p.id], e);
    else g.arc(COLS[e], CY, R, A0, A0 + SWEEP, P.darker, 1);
  }
  g.text(def.name, 12, 12, { size: 7, color: P.slate });
  if (layered) g.pill(12 + g.textWidth(def.name, 7) + 24, 12, 32, 'SHIFT', P.slate, { h: 9 });
  // live scope of the instrument output
  const sc = c.tele && c.tele.scope;
  g.line(20, 136, 300, 136, P.darker, 1);
  g.wave(sc && sc.length ? sc : null, 20, 120, 280, 32, sc ? P.light : P.dark, { gain: 2.5 });
}

export function genericScreen(kind, id) {
  return { draw(g, c) { drawGeneric(g, c.def ? c : { ...c, def: DEFS[kind][id] }); } };
}
