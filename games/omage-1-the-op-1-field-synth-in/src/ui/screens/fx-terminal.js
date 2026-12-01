// Terminal screen: the two rates on the left (sampling rate in blue, output filter in ochre), the
// model and the mix bars on the right, and in the middle a desk computer whose tube shows what the
// effect does to the sound: one blue bar per sample it takes (fewer and wider as the rate drops,
// snapped to the steps of the chosen model) and in ochre the line that leaves the output filter.
// The lamps under the tube count the model. The picture is the live sound and shrinks with it; at
// rest the tube shows a prompt with a blinking cursor. A note taps a key and lights the tube frame.
// Turning rate, filter or model in silence puts a test tone on the tube for a moment.
import { modelOf, MODELS } from '../../shared/defs/fx-terminal.js';

const TAU = Math.PI * 2;
const X0 = 129, W = 62, YC = 57, HH = 16;      // the picture on the tube
const HELD = new Float32Array(64);
const STAIR = [0, 19.5, 0, 19.5, 0, 16, 0, 16, 0, 12.5, 0, 12.5];
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const unit = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

/** The picture on the tube: sample bars and the filtered line, or the prompt when nothing plays. */
function tube(g, c, rate, filter, m, steps) {
  const ctx = g.ctx, t = c.t || 0;
  const scope = c.a.scope, len = scope ? scope.length : 0;
  let peak = 0;
  for (let i = 0; i < len; i += 2) { const v = Math.abs(num(scope[i], 0)); if (v > peak) peak = v; }
  // nothing playing: a test tone while rate, filter or model is being turned, the prompt otherwise
  const live = peak >= 0.006, test = live ? 0 : Math.max(c.hl[0], c.hl[1], c.hl[2]);
  if (!live && test < 0.02) {
    g.line(X0, YC, X0 + W, YC, g.enc(0, 'encDim'), 0.9);
    g.text('>', X0 + 2, YC - HH + 4.5, { size: 5, color: g.enc(0, 'encBright') });
    if (t % 1.06 < 0.56) g.rect(X0 + 8, YC - HH + 2, 3.4, 5, g.enc(0, 'encBright'), { fill: true });
    return;
  }
  // fixed gain: the picture is as tall as the sound is loud, and dies away with it
  const levels = m.kind === 'lin' ? Math.min(32, Math.pow(2, m.bits - 1)) : 0;
  let acc = 0, bit = 0;
  for (let k = 0; k < steps; k++) {
    const u = (k + 0.5) / steps;
    let v = live ? num(scope[Math.min(len - 1, Math.floor(u * len))], 0) * 2.8 : test * (0.62 * Math.sin(TAU * 1.5 * u) + 0.24 * Math.sin(TAU * 4.2 * u));
    v = v > 1 ? 1 : v < -1 ? -1 : v;
    if (m.kind === 'bit') { acc += v - bit; bit = acc >= 0 ? 0.75 : -0.75; v = bit; }
    else if (levels) v = Math.round(v * levels) / levels;
    HELD[k] = v;
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(X0 - 2, YC - HH - 4, W + 4, 2 * HH + 8); ctx.clip();
  const sw = W / steps;
  // stems, then the held values
  ctx.strokeStyle = g.enc(0, 'encDim'); ctx.lineWidth = 0.9; ctx.lineCap = 'butt';
  ctx.beginPath();
  for (let k = 0; k < steps; k++) { const x = X0 + (k + 0.5) * sw; ctx.moveTo(x, YC); ctx.lineTo(x, YC - HELD[k] * HH); }
  ctx.stroke();
  ctx.strokeStyle = g.enc(0, 'encBright'); ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let k = 0; k < steps; k++) { const y = YC - HELD[k] * HH; ctx.moveTo(X0 + k * sw + 0.4, y); ctx.lineTo(X0 + (k + 1) * sw - 0.4, y); }
  ctx.stroke();
  // output filter: two poles, in the time scale of the bars
  const a = 1 - Math.exp((-TAU * filter * steps) / (rate * W));
  let y1 = HELD[0], y2 = HELD[0];
  ctx.strokeStyle = g.enc(1, 'encBright'); ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let x = 0; x <= W; x++) {
    const h = HELD[Math.min(steps - 1, Math.floor(x / sw))];
    y1 += a * (h - y1); y2 += a * (y1 - y2);
    if (x) ctx.lineTo(X0 + x, YC - y2 * HH); else ctx.moveTo(X0, YC - y2 * HH);
  }
  ctx.stroke();
  ctx.restore();
}

const HOOD = [119, 24, 127, 16, 193, 16, 201, 24], STAND = [139, 98, 135, 105, 185, 105, 181, 98];
const DECK = [106, 105, 214, 105, 228, 140, 92, 140], LIP = [92, 140, 92, 146, 228, 146, 228, 140];

/** The machine: monitor, lamp strip, stand and keyboard. glow = the tube frame lit by a hit, key = the key it tapped. */
function machine(g, index, on, busy, glow, key, hot) {
  const ctx = g.ctx, pal = g.pal;
  g.rect(114, 24, 92, 74, pal.light, { r: 5, w: 1.2 });
  g.poly(HOOD, pal.light, { w: 1.2 });
  g.line(148, 19, 172, 19, pal.slate, 1); g.line(146, 21.5, 174, 21.5, pal.slate, 1);
  g.rect(121, 30, 78, 54, pal.light, { r: 8, w: 1.2 });
  g.rect(125.5, 34.5, 69, 45, pal.slate, { r: 10, w: 1 });
  if (glow > 0.02) { ctx.globalAlpha = glow > 1 ? 1 : glow; g.rect(125.5, 34.5, 69, 45, pal.white, { r: 10, w: 1.3 }); ctx.globalAlpha = 1; }
  // one lamp per model
  for (let i = 0; i < MODELS.length; i++) g.circle(125 + i * 5.4, 91, 1.25 + (i === index ? 0.7 * hot : 0), i <= index ? g.enc(2, hot > 0 ? 'encBright' : 'enc') : pal.dark, { fill: true });
  g.rect(171, 88.5, 21, 5, pal.slate, { r: 1, w: 1 }); g.line(175, 91, 188, 91, pal.slate, 1);
  // power lamp: steady, brighter while it has work to do
  g.circle(199, 91, 1.4 + 0.9 * busy, on ? pal.red : pal.dark, { fill: true });
  g.poly(STAND, pal.light, { w: 1.2 });
  g.poly(DECK, pal.light, { closed: true, w: 1.2 });
  g.poly(LIP, pal.light, { w: 1.2 });
  // the key a note has just tapped
  if (glow > 0.03) {
    const r = key % 3, j = (key * 5) % 12, y = 110 + r * 6.4, y2 = y + 6.4, k = (y - 105) / 35, k2 = (y2 - 105) / 35;
    const f0 = (j + 0.5 - (r & 1) * 0.5) / 12.5, f1 = (j + 1.5 - (r & 1) * 0.5) / 12.5;
    const xa = 113 - 14 * k, xb = 207 + 14 * k, xa2 = 113 - 14 * k2, xb2 = 207 + 14 * k2;
    ctx.globalAlpha = glow > 1 ? 1 : glow; ctx.fillStyle = pal.light;
    ctx.beginPath(); ctx.moveTo(xa + (xb - xa) * f0, y); ctx.lineTo(xa + (xb - xa) * f1, y); ctx.lineTo(xa2 + (xb2 - xa2) * f1, y2); ctx.lineTo(xa2 + (xb2 - xa2) * f0, y2); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // keys: five rules and the gaps between the keys, staggered row by row
  ctx.strokeStyle = pal.slate; ctx.lineWidth = 0.9; ctx.lineCap = 'butt';
  ctx.beginPath();
  for (let r = 0; r < 5; r++) {
    const y = 110 + r * 6.4, k = (y - 105) / 35, xa = 113 - 14 * k, xb = 207 + 14 * k;
    ctx.moveTo(xa, y); ctx.lineTo(xb, y);
    if (r === 4) break;
    const y2 = y + 6.4, k2 = (y2 - 105) / 35, xa2 = 113 - 14 * k2, xb2 = 207 + 14 * k2;
    if (r === 3) {
      // bottom row: the long bar
      for (let j = 0; j < 4; j++) { const f = j === 0 ? 0 : j === 1 ? 0.22 : j === 2 ? 0.78 : 1; ctx.moveTo(xa + (xb - xa) * f, y); ctx.lineTo(xa2 + (xb2 - xa2) * f, y2); }
      continue;
    }
    for (let j = 0; j <= 13; j++) {
      let f = (j - (r & 1) * 0.5) / 12.5;
      if (j === 0) f = 0; else if (j === 13) f = 1;
      ctx.moveTo(xa + (xb - xa) * f, y); ctx.lineTo(xa2 + (xb2 - xa2) * f, y2);
    }
  }
  ctx.stroke();
  ctx.lineCap = 'round';
}

export default {
  draw(g, c) {
    const p = c.p || {}, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl;
    const rate = Math.max(0.2, num(p.rate, 12.4)), filter = Math.max(0.1, num(p.filter, 4.2));
    const model = num(p.model, 5), m = modelOf(model), mx = c.ease('tm.m', unit(num(p.mix, 50) / 99), 0.08);
    const lv = unit(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);

    // left: sampling rate (blue) with a staircase, output filter (ochre) with its slope
    g.text('KHZ', 22, 16, { size: 7.5, color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc') });
    const wK = g.textWidth('KHZ', 7.5);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    STAIR[0] = 27 + wK; STAIR[2] = STAIR[4] = 30 + wK; STAIR[6] = STAIR[8] = 33 + wK; STAIR[10] = 36 + wK;
    g.poly(STAIR, g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), { w: 1.1 + 0.5 * hl[0] });
    g.bigNumber(rate.toFixed(1), 22, 40, 22 + 2.4 * hl[0], pal.white, { align: 'left', w: 1.26 + 0.5 * hl[0] });
    g.text('KHZ', 22, 92, { size: 7.5, color: g.enc(1, hl[1] > 0 ? 'encBright' : 'enc') });
    ctx.strokeStyle = g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'); ctx.lineWidth = 1.1 + 0.5 * hl[1];
    ctx.beginPath(); ctx.moveTo(27 + wK, 89.5); ctx.lineTo(31 + wK, 89.5); ctx.quadraticCurveTo(34 + wK, 89.5, 36.5 + wK, 95.5); ctx.stroke();
    g.bigNumber(filter.toFixed(1), 22, 116, 22 + 2.4 * hl[1], pal.white, { align: 'left', w: 1.26 + 0.5 * hl[1] });

    // right: model (gray) and mix (orange)
    g.text('MODEL', 298, 16, { size: 7.5, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), align: 'right' });
    g.bigNumber(m.name, 298, 40, 22 + 2.4 * hl[2], pal.white, { align: 'right', w: 1.26 + 0.5 * hl[2] });
    readout(g, m.text, 298, 59 + hl[2], 5.5 * (1 + 0.2 * hl[2]), g.enc(2, 'encDim'), pal.white, hl[2], 'right');
    g.text('MIX', 298, 80, { size: 7.5, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    const lit = mx > 0 ? Math.max(1, Math.round(mx * 10)) : 0;
    for (let i = 0; i < 10; i++) {
      const y = 141 - i * 5.2, on = i < lit;
      g.line(288, y, 298, y, on ? g.enc(3) : pal.light, on ? 1.8 : 1.2);
    }

    const index = Math.max(0, Math.min(MODELS.length - 1, Math.round(model) - 1));
    machine(g, index, mx > 0, lv, a.kick, Math.round(a.hitNote) | 0, hl[2]);
    // bars across the tube: fewer and wider as the rate drops (the count glides while it is turned)
    const steps = Math.round(c.ease('tm.s', 5 + 43 * unit(Math.log(rate / 0.4) / Math.log(60)), 0.08));
    tube(g, c, rate, filter, m, steps < 2 ? 2 : steps > 64 ? 64 : steps);
  },
};
