// Grid screen: the Y and X sizes on the left, feedback and mix on the right, and the box itself in
// the middle on an isometric floor. The blue beam grows along X and the ochre beam along Y; both
// stand as tall as the gray Z gauge (the feedback), and the back wall lights up to the same height.
// A wavefront runs up and down each beam, slower in a longer one, dragging more ghosts behind it
// the longer the box rings. The orange arrow is what comes out: its length is the mix. The small
// white cube in the corner is the sound going in.
// The whole lattice is a struck plate: every note makes the floor heave in two modes (pitched by
// the X and Y sizes) with the beams riding on it, and the ringing dies as fast as the feedback
// allows. With nothing playing it stands still.
import { sizeSeconds } from '../../shared/defs/fx-grid.js';

const OX = 96, OY = 100, A = 8.23, B = 4.75, U = 9.5;   // floor origin, axis steps, height of one unit
const N = 8, WALL = 4.4, ROW = 0.55;
const SPEED = 5;           // wavefront speed, units per second
const GHOST = 0.38;        // distance between ghosts, units
const Q = [0, 0, 0, 0, 0, 0, 0, 0];
const KN = Math.PI / N;
let phX = 0, phY = 0, dr1 = 0, dr2 = 0, env = 0, lastHit = Infinity;
let F1 = 0, F2 = 0;        // how far the two modes of the floor are bent right now, in units

const sx = (x, y) => OX + (x + y) * A;
/** Height of the bent floor at (x, y): nothing moves along the walls. */
const bend = (x, y) => (F1 || F2 ? (F1 * Math.sin(x * KN) + F2 * Math.sin(x * 2 * KN)) * Math.sin(y * KN) : 0);
const sy = (x, y, z) => OY + (x - y) * B - (z + bend(x, y)) * U;
const unit = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

function seg(g, x0, y0, z0, x1, y1, z1, color, w) {
  g.line(sx(x0, y0), sy(x0, y0, z0), sx(x1, y1), sy(x1, y1, z1), color, w);
}

/** Wire box on the floor; the three edges that meet at the far bottom corner are drawn dim. */
function box(g, x0, y0, x1, y1, h, color, dim, w) {
  seg(g, x0, y1, 0, x1, y1, 0, dim, 1); seg(g, x0, y1, 0, x0, y0, 0, dim, 1); seg(g, x0, y1, 0, x0, y1, h, dim, 1);
  seg(g, x0, y0, 0, x1, y0, 0, color, w); seg(g, x1, y0, 0, x1, y1, 0, color, w);
  seg(g, x0, y0, 0, x0, y0, h, color, w); seg(g, x1, y0, 0, x1, y0, h, color, w); seg(g, x1, y1, 0, x1, y1, h, color, w);
  seg(g, x0, y0, h, x1, y0, h, color, w); seg(g, x1, y0, h, x1, y1, h, color, w);
  seg(g, x1, y1, h, x0, y1, h, color, w); seg(g, x0, y1, h, x0, y0, h, color, w);
}

/** Cross-section of a beam: across Y at x = a (axis 0) or across X at y = a (axis 1). */
function slice(g, axis, a, lo, hi, h, color, w) {
  if (axis === 0) {
    Q[0] = sx(a, lo); Q[1] = sy(a, lo, 0); Q[2] = sx(a, hi); Q[3] = sy(a, hi, 0);
    Q[4] = Q[2]; Q[5] = sy(a, hi, h); Q[6] = Q[0]; Q[7] = sy(a, lo, h);
  } else {
    Q[0] = sx(lo, a); Q[1] = sy(lo, a, 0); Q[2] = sx(hi, a); Q[3] = sy(hi, a, 0);
    Q[4] = Q[2]; Q[5] = sy(hi, a, h); Q[6] = Q[0]; Q[7] = sy(lo, a, h);
  }
  g.poly(Q, color, { closed: true, w });
}

/** Wavefront bouncing between a0 and a0 + len, with `ghosts` fading copies behind it. */
function bounce(g, axis, ph, a0, len, lo, hi, h, color, ghosts, strength) {
  const ctx = g.ctx;
  for (let k = ghosts; k >= 0; k--) {
    let u = ph - (k * GHOST) / (2 * len);
    if (u < 0) continue;                      // not struck that long ago
    u -= Math.floor(u);
    const pos = u < 0.5 ? 2 * u : 2 - 2 * u;
    ctx.globalAlpha = (k ? 0.55 * (1 - k / (ghosts + 1)) : 1) * strength;
    slice(g, axis, a0 + 0.06 + (len - 0.12) * pos, lo, hi, h, color, k ? 1 : 1.4);
  }
  ctx.globalAlpha = 1;
}

/** Arrow between two screen points. */
function arrow(g, x0, y0, x1, y1, color, w) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d;
  g.line(x0, y0, x1, y1, color, w);
  Q[0] = x1 - ux * 4.5 - uy * 3.2; Q[1] = y1 - uy * 4.5 + ux * 3.2; Q[2] = x1; Q[3] = y1;
  Q[4] = x1 - ux * 4.5 + uy * 3.2; Q[5] = y1 - uy * 4.5 - ux * 3.2;
  g.ctx.beginPath(); g.ctx.moveTo(Q[0], Q[1]); g.ctx.lineTo(Q[2], Q[3]); g.ctx.lineTo(Q[4], Q[5]);
  g.ctx.strokeStyle = color; g.ctx.lineWidth = w; g.ctx.stroke();
}

/** Floor lattice; the inner lines follow the bend. */
function floor(g) {
  const c = g.ctx, bent = F1 !== 0 || F2 !== 0;
  for (let pass = 0; pass < 2; pass++) {
    c.beginPath();
    for (let i = pass ? 0 : 1; i <= N; i += pass ? N : 1) {
      if (!pass && i === N) break;
      if (pass || !bent) {
        c.moveTo(sx(i, 0), sy(i, 0, 0)); c.lineTo(sx(i, N), sy(i, N, 0));
        c.moveTo(sx(0, i), sy(0, i, 0)); c.lineTo(sx(N, i), sy(N, i, 0));
        continue;
      }
      c.moveTo(sx(i, 0), sy(i, 0, 0));
      for (let j = 1; j <= 2 * N; j++) c.lineTo(sx(i, j * 0.5), sy(i, j * 0.5, 0));
      c.moveTo(sx(0, i), sy(0, i, 0));
      for (let j = 1; j <= 2 * N; j++) c.lineTo(sx(j * 0.5, i), sy(j * 0.5, i, 0));
    }
    c.strokeStyle = pass ? g.pal.dark : g.pal.darker; c.lineWidth = 1; c.stroke();
  }
}

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

function meter(g, x, y, frac) {
  const lit = Math.round(frac * 10);
  for (let i = 0; i < 10; i++) {
    const on = i < lit;
    g.line(x, y - i * 4.1, x + 10, y - i * 4.1, on ? g.enc(3) : g.pal.light, on ? 1.6 : 1.1);
  }
}

function ms(sec) {
  const m = sec * 1000;
  return (m < 10 ? m.toFixed(1) : String(Math.round(m))) + ' MS';
}

export default {
  draw(g, c) {
    const p = c.p, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, dt = a.dt;
    const vx = c.ease('gr.x', unit(p.x / 99), 0.09), vy = c.ease('gr.y', unit(p.y / 99), 0.09);
    const fbT = unit(p.feedback / 99), fb = c.ease('gr.f', fbT, 0.09), mix = c.ease('gr.m', unit(p.mix / 99), 0.09);
    const lx = 1 + 5.6 * vx, ly = 1 + 5.6 * vy;           // beam lengths
    const hz = 0.8 + 3.2 * fb, hb = hz * 0.72;             // heights: ochre beam and gauge, blue beam

    // what goes in, and how long the box keeps ringing after it
    const lv = unit(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);
    const struck = a.hit < lastHit - 1e-4 && a.hit < 0.2; lastHit = a.hit;
    if (struck && env < 0.08) { phX = 0; phY = 0; }        // a fresh strike starts at the near ends
    env = lv > env ? lv : env * Math.exp(-dt / (0.15 + 2.2 * fbT * fbT));
    if (env < 0.003) env = 0;
    phX += (dt * SPEED) / (2 * lx); if (phX > 64) phX -= 64;
    phY += (dt * SPEED) / (2 * ly); if (phY > 64) phY -= 64;
    // the floor: two modes, the bigger the box the lower they ring; struck by every note, kept
    // moving by the sound, damped less the more feedback there is
    const f1 = 3.4 - 1.7 * vx, f2 = 5.2 - 2.4 * vy, damp = 0.3 - 0.27 * fbT;
    dr1 += dt * f1; dr1 -= Math.floor(dr1); dr2 += dt * f2; dr2 -= Math.floor(dr2);
    F1 = c.spring('gr.1', a.kick * 0.7 + lv * 0.07 * Math.sin(dr1 * 6.2832), f1, damp);
    F2 = c.spring('gr.2', -a.kick * 0.38 + lv * 0.04 * Math.sin(dr2 * 6.2832), f2, damp);
    F1 = F1 > 0.9 ? 0.9 : F1 < -0.9 ? -0.9 : Math.abs(F1) < 0.004 ? 0 : F1;
    F2 = F2 > 0.6 ? 0.6 : F2 < -0.6 ? -0.6 : Math.abs(F2) < 0.004 ? 0 : F2;

    // left: Y (ochre) above X (blue)
    g.text('Y', 20, 18, { size: 7.5, color: g.enc(1, hl[1] > 0 ? 'encBright' : 'enc') });
    readout(g, String(Math.round(p.y)), 18, 42, 22, pal.light, pal.white, hl[1]);
    g.text(ms(sizeSeconds(p.y)), 20, 61, { size: 5.5, color: hl[1] > 0 ? pal.light : pal.slate });
    g.text('X', 20, 88, { size: 7.5, color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc') });
    readout(g, String(Math.round(p.x)), 18, 113, 22, pal.light, pal.white, hl[0]);
    g.text(ms(sizeSeconds(p.x)), 20, 132, { size: 5.5, color: hl[0] > 0 ? pal.light : pal.slate });

    // right: feedback (gray) and mix (orange)
    g.text('FEEDBACK', 302, 18, { size: 7.5, color: hl[2] > 0 ? pal.light : pal.slate, align: 'right' });
    readout(g, String(Math.round(p.feedback)), 303, 42, 22, pal.light, pal.white, hl[2], 'right');
    g.text('MIX', 302, 88, { size: 7.5, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    meter(g, 292, 138, mix);

    floor(g);
    // back wall: rows glow up to the height the box rings at, and thicken while it rings
    for (let i = 0; i <= N; i++) seg(g, 0, i, 0, 0, i, WALL, pal.deepPurple, 1);
    const loud = hz * unit(env * 1.6);
    for (let k = 0; k * ROW <= WALL + 0.01; k++) {
      const lit = k * ROW <= hz + 0.01;
      seg(g, 0, 0, k * ROW, 0, N, k * ROW, lit ? pal.purple : pal.deepPurple, lit && k * ROW <= loud ? 1.9 : 1);
    }

    // Z gauge: feedback
    const gx = sx(7.7, 7.7), gy = sy(7.7, 7.7, 0), top = gy - hz * U;
    g.line(gx, gy, gx, gy - 4 * U, pal.dark, 1);
    for (let k = 0; k <= 4; k++) g.line(gx - 2, gy - k * U, gx + 2, gy - k * U, pal.dark, 1);
    g.line(gx, gy, gx, top, hl[2] > 0 ? pal.light : pal.slate, 1.5);
    g.circle(gx, gy, 2, pal.slate, { fill: true });
    g.circle(gx, top, 2.2 + 1.4 * hl[2], g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), { fill: true });
    g.text('Z', gx + 7, (gy + top) / 2, { size: 7.5, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc') });

    // ochre beam along Y (further back), then the blue beam along X; wavefronts only while it rings
    const ghosts = Math.round(fb * 4), strength = unit(env * 2.5);
    const bx0 = 1.2, by0 = 1.5, by1 = 3.3, ox0 = 1.6, ox1 = 3.6, oy0 = 1.1;
    box(g, ox0, oy0, ox1, oy0 + ly, hz, g.enc(1), g.enc(1, 'encDim'), 1.4 + 0.5 * hl[1]);
    if (strength > 0.02) bounce(g, 1, phY, oy0, ly, ox0, ox1, hz, g.enc(1, 'encBright'), ghosts, strength);
    box(g, bx0, by0, bx0 + lx, by1, hb, g.enc(0), g.enc(0, 'encDim'), 1.4 + 0.5 * hl[0]);
    if (strength > 0.02) bounce(g, 0, phX, bx0, lx, by0, by1, hb, g.enc(0, 'encBright'), ghosts, strength);

    // handles on the far faces: which way each beam grows
    const mx = (ox0 + ox1) / 2, my = (by0 + by1) / 2;
    arrow(g, sx(mx, oy0 + ly), sy(mx, oy0 + ly, hz / 2), sx(mx, oy0 + ly + 1), sy(mx, oy0 + ly + 1, hz / 2), g.enc(1, 'encBright'), 1.3 + 0.6 * hl[1]);
    g.circle(sx(mx, oy0 + ly), sy(mx, oy0 + ly, hz / 2), 2.2 + 1.4 * hl[1], g.enc(1, 'encBright'), { fill: true });
    arrow(g, sx(bx0 + lx, my), sy(bx0 + lx, my, hb / 2), sx(bx0 + lx + 1, my), sy(bx0 + lx + 1, my, hb / 2), g.enc(0, 'encBright'), 1.3 + 0.6 * hl[0]);
    g.circle(sx(bx0 + lx, my), sy(bx0 + lx, my, hb / 2), 2.2 + 1.4 * hl[0], g.enc(0, 'encBright'), { fill: true });

    // the sound going in: a small cube in the corner that swells with the signal and jumps at a note
    const s = 0.62 + 0.45 * lv + 0.22 * a.kick;
    box(g, 0.2, 0.2, 0.2 + s, 0.2 + s, s, pal.white, pal.slate, 1.1);

    // what comes out: the arrow is as long as the mix and throbs with the ringing box
    const ax = 5.4, ay = 6.4, al = 0.5 + 2 * mix + 0.5 * mix * unit(env * 1.5);
    arrow(g, sx(ax, ay), sy(ax, ay, 0), sx(ax + al, ay), sy(ax + al, ay, 0), g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), 1.5 + 0.6 * hl[3]);
    g.circle(sx(ax, ay), sy(ax, ay, 0), 2 + 1.6 * mix + hl[3], g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), { fill: true });
  },
};
