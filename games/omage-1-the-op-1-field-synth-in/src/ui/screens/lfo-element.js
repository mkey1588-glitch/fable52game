// Element lfo screen: the outside source (tilt, input, envelope, sum), amount, destination and parameter.
// The source tile moves with what the source is doing right now: the ball rolls to the low side, the
// microphone, the envelope and the sum swell with their level. The strip above it is the last second.
import { num, live, running, pop, discTile, routeRow, glyphEnv, lit, stepOption, Trail, ROW } from './lfo-value.js';

const TAU = Math.PI * 2;
const NAMES = ['G-FORCE', 'INPUT', 'ENVELOPE', 'SUM'];
const trail = new Trail(40);
let shown = -1;

// microphone: capsule, cradle and stand
function mic(g, cx, cy, color) {
  const c = g.ctx;
  c.strokeStyle = color; c.lineWidth = 1.4; c.lineCap = 'round';
  c.beginPath();
  if (c.roundRect) c.roundRect(cx - 2.6, cy - 8, 5.2, 9.5, 2.6); else c.rect(cx - 2.6, cy - 8, 5.2, 9.5);
  c.moveTo(cx - 5, cy - 1.5); c.arc(cx, cy - 1.5, 5, Math.PI, 0, true);
  c.moveTo(cx, cy + 3.5); c.lineTo(cx, cy + 7.5);
  c.moveTo(cx - 3, cy + 7.5); c.lineTo(cx + 3, cy + 7.5);
  c.stroke();
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, hl = c.hl, ctx = g.ctx, R = ROW, s = R.s, x = R.src, cx = x + s / 2, cy = R.mid, r = s * 0.43;
    const src = num(p.source, 0) & 3, amount = num(p.amount, 100), dest = num(p.dest, 0) & 3, enc = num(p.param, 0) & 3;
    const on = running(c), lv = live(c), blue = g.enc(0, 'encBright'), dim = g.enc(0, 'encDim'), bi = src === 0;
    const mag = lv < 0 ? (lv < -1 ? 1 : -lv) : lv > 1 ? 1 : lv;

    // what the source did during the last second or so
    if (src !== shown) { shown = src; trail.buf.fill(bi ? 0 : -1); }
    if (on) trail.push(c.t, bi ? lv : lv * 2 - 1);
    else trail.push(c.t, bi ? 0 : -1);
    g.line(x, bi ? 37 : 44, x + s, bi ? 37 : 44, P.darker, 1);
    trail.draw(g, x, 30, s, 14, P.light, false, 1.3);

    discTile(g, x, R.y, s, 0, hl[0] * 0.6);
    // level ring: from the top both ways for tilt, clockwise for the level sources
    if (mag > 0.01) {
      if (bi) g.arc(cx, cy, r - 2, lv > 0 ? -Math.PI / 2 : -Math.PI / 2 + lv * Math.PI, lv > 0 ? -Math.PI / 2 + lv * Math.PI : -Math.PI / 2, blue, 2);
      else g.arc(cx, cy, r - 2, -Math.PI / 2, -Math.PI / 2 + mag * TAU, blue, 2);
    }
    // the symbol swells for a moment when the source changes
    const grow = pop(c, 'el.src', src), z = grow > 0.01;
    if (z) { ctx.save(); ctx.translate(cx, cy); ctx.scale(1 + 0.2 * grow, 1 + 0.2 * grow); ctx.translate(-cx, -cy); }
    if (src === 0) {
      // the letter leans with the device; the ball rolls to the low side, a little late, and swings past
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(lv * 0.6);
      g.bigNumber('G', 0, 0, 14, blue);
      ctx.restore();
      const roll = c.spring('el.g', lv, 2.6, 0.32), t = Math.PI / 2 - (roll < -1.25 ? -1.25 : roll > 1.25 ? 1.25 : roll) * 1.2;
      g.circle(cx + Math.cos(t) * (r - 5.5), cy + Math.sin(t) * (r - 5.5), 1.8, P.white, { fill: true });
    } else if (src === 1) {
      // sound waves leave the microphone, further and brighter the louder the input
      mic(g, cx - 2, cy, blue);
      for (let i = 0; i < 2; i++) {
        const k = (mag - i * 0.3) * 2.2;
        g.arc(cx + 1, cy - 3, 6 + i * 3.5 + mag * 1.5, -0.7, 0.7, dim, 1.2);
        if (k > 0.02) { ctx.globalAlpha = k > 1 ? 1 : k; g.arc(cx + 1, cy - 3, 6 + i * 3.5 + mag * 1.5, -0.7, 0.7, P.white, 1.2); ctx.globalAlpha = 1; }
      }
    } else if (src === 2) {
      // the envelope lights up with its level; the marker stands at that height
      glyphEnv(g, cx, cy, s * 0.9, blue);
      if (mag > 0.02) { ctx.globalAlpha = mag; glyphEnv(g, cx, cy, s * 0.9, P.white); ctx.globalAlpha = 1; }
      g.circle(cx + 9, cy + 6 - mag * 13, 1.8, P.white, { fill: true });
    } else {
      // the ring around the sum follows the level like a needle
      const ring = c.spring('el.s', mag, 5, 0.45);
      g.text('SUM', cx, cy, { size: 7.5, color: blue, align: 'center', w: 1.3 });
      g.circle(cx, cy, 8.5 + (ring < 0 ? 0 : ring) * 5, dim, { w: 1 });
      if (mag > 0.02) { ctx.globalAlpha = mag * 2 > 1 ? 1 : mag * 2; g.circle(cx, cy, 8.5 + (ring < 0 ? 0 : ring) * 5, P.white, { w: 1 }); ctx.globalAlpha = 1; }
    }
    if (z) ctx.restore();

    routeRow(g, c, amount, dest, enc, lv, bi);
    lit(g, 'SOURCE', cx, R.label, 6.5, 0, hl[0]);
    lit(g, NAMES[src], cx, R.label + 12, 5.5, 0, hl[0], 'center', true);
  },

  // orange tap: next parameter
  encTap(i, c) { return i === 3 ? stepOption(c, 'param') : false; },
};
