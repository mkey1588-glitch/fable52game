// Spring screen: the tank seen from above. Two springs, left channel on top and right below, with
// the four names around them: turns above (the number of coils), tone on the left (the chirp the
// springs make), mix on the right (how far the lower blocks are filled) and damping below (the
// wedge shows how long the tank rings). The springs are driven by the sound: the level pushes
// the coils along, a hit makes them stretch, sag and bounce, and a ripple runs along them and
// bounces at the ends. All of it settles as fast as the damping says (a tick runs down the wedge
// meanwhile); in silence the springs hang still.
import { loopSeconds, decaySeconds } from '../../shared/defs/fx-spring.js';

const TAU = Math.PI * 2;
const XA = 81, XB = 246, Y1 = 65, Y2 = 95, RX = 4.6, RY = 11, BLOCK = 9;
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const unit = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

let age = 99, strength = 0.5, slow = 0, since = 9, chirp = 0, lastHit = Infinity;

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

/**
 * One spring from XA to XB around y. The ripple (centre pos, height amp) pushes the coils sideways;
 * s1 and s2 are how far its first two stretch modes are out of rest and sag how far it hangs, in pixels.
 */
function coil(ctx, y, turns, wave, pos, amp, hum, damp, t, s1, s2, sag) {
  // few coils are wound wider, so they still loop
  const span = TAU * turns + Math.PI, rx = Math.max(RX, Math.min(8, (1.75 * (XB - XA)) / span));
  const pitch = (XB - XA - 2 * rx) / span;
  const n = Math.ceil((turns + 0.5) * (turns > 12 ? 10 : 12));
  let px = XA, py = y;
  ctx.beginPath(); ctx.moveTo(XA, y);
  // the points steer a smooth curve that runs through the middle of every pair
  for (let i = 1; i <= n; i++) {
    const u = i / n, th = span * u - Math.PI / 2, d = u - pos;
    let dx = amp * Math.exp(-d * d * 42) * Math.sin(d * wave);
    dx += hum * Math.exp(-u * damp) * Math.sin(u * wave * 0.6 - t * 15);
    const hold = u < 0.5 ? u * 9 : (1 - u) * 9;
    if (hold < 1) dx *= hold;
    const su = Math.sin(Math.PI * u);
    dx += s1 * su + s2 * Math.sin(TAU * u);
    const x = XA + rx + pitch * (th + Math.PI / 2) + rx * Math.sin(th) + dx, yy = y - (RY + 0.6) * Math.cos(th) + sag * su;
    if (i === 1) ctx.lineTo((px + x) / 2, (py + yy) / 2); else ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + yy) / 2);
    px = x; py = yy;
  }
  ctx.lineTo(XB, y);
  ctx.stroke();
}

/** Where a ripple that left `age` seconds ago is on a spring it crosses in `trip` seconds. */
function bounce(age, trip) {
  const ph = age / trip, k = Math.floor(ph), f = ph - k;
  return k & 1 ? 1 - f : f;
}

export default {
  draw(g, c) {
    const p = c.p || {}, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, t = c.t || 0, dt = a.dt;
    const tone = num(p.tone, 60), turns = num(p.turns, 50), damping = num(p.damping, 40), mix = num(p.mix, 38);
    const tn = c.ease('sp.t', unit(tone / 99), 0.09), tu = unit(turns / 99), mx = c.ease('sp.m', unit(mix / 99), 0.09);

    // a note-on (or a sudden sound that came without one) sends a ripple down the springs
    const lv = unit(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);
    slow += (lv - slow) * (1 - Math.exp(-dt / 0.25)); since += dt; age += dt;
    if (a.hit < lastHit - 1e-4) { if (since > 0.09 && a.hit < 0.2) { age = a.hit; strength = 0.6 + 0.4 * a.hitVel; since = 0; } }
    else if (lv - slow > 0.14 && a.hit > 0.35 && since > 0.14) { age = 0; strength = 0.6 + 0.4 * lv; since = 0; }
    lastHit = a.hit;
    const rt = decaySeconds(damping), trip = 6 * loopSeconds(turns) + 0.25;
    let amp = 3.6 * strength * Math.exp(-age / (0.32 * rt + 0.12)); if (amp < 0.02) amp = 0;
    const coils = c.ease('sp.n', Math.round(6 + 16 * tu), 0.1), wave = TAU * (4 + 10 * tn), damp = 0.4 + 5 * unit(damping / 99);
    // the springs as masses on springs: longer ones swing slower, and the damping sets how soon
    // they are back at rest (rt is the time to fall by 60 dB)
    const f1 = 4.6 - 2.2 * tu, f2 = f1 / 1.19, z1 = Math.min(1, 6.9 / (TAU * f1 * rt)), z2 = Math.min(1, 6.9 / (TAU * f2 * rt));
    const push = lv * 3 + a.kick * 6;

    // springs
    ctx.strokeStyle = hl[1] > 0 ? pal.white : pal.light; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    coil(ctx, Y1, coils, wave, bounce(age, trip), amp, lv * 1.1, damp, t,
      c.spring('sp.a1', push, f1, z1), c.spring('sp.a2', -a.kick * 3, f1 * 2, z1), c.spring('sp.a3', a.kick * 4, f1 * 0.62, z1));
    coil(ctx, Y2, coils, wave, bounce(age, trip * 1.19), amp, lv * 1.1, damp, t + 0.21,
      c.spring('sp.b1', push, f2, z2), c.spring('sp.b2', -a.kick * 3, f2 * 2, z2), c.spring('sp.b3', a.kick * 4, f2 * 0.62, z2));
    const xl = XA - 5 - BLOCK, xr = XB + 5;
    g.line(XA - 5, Y1, XA, Y1, pal.light, 1.2); g.line(XB, Y1, XB + 5, Y1, pal.light, 1.2);
    g.line(XA - 5, Y2, XA, Y2, pal.light, 1.2); g.line(XB, Y2, XB + 5, Y2, pal.light, 1.2);
    // blocks: left spring ochre, right spring orange and filled as far as the mix
    g.rect(xl, Y1 - BLOCK / 2, BLOCK, BLOCK, g.enc(1), { fill: true });
    g.rect(xr, Y1 - BLOCK / 2, BLOCK, BLOCK, g.enc(1), { fill: true });
    const fill = BLOCK * mx;
    for (let i = 0; i < 2; i++) {
      const x = i ? xr : xl, y = Y2 - BLOCK / 2;
      if (fill > 0.3) g.rect(x, y + BLOCK - fill, BLOCK, fill, g.enc(3), { fill: true });
      g.rect(x + 0.5, y + 0.5, BLOCK - 1, BLOCK - 1, g.enc(3), { w: 1 });
    }
    g.text('L', xr + BLOCK + 4, Y1, { size: 5.5, color: pal.light });
    g.text('R', xr + BLOCK + 4, Y2, { size: 5.5, color: pal.light });

    // turns (ochre), above
    const wT = g.textWidth('TURNS', 10);
    g.text('TURNS', 160, 22, { size: 10, color: g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), align: 'center' });
    readout(g, String(Math.round(turns)), 160 + wT / 2 + 7, 24 - hl[1], 6 * (1 + 0.3 * hl[1]), g.enc(1, 'encBright'), pal.white, hl[1]);

    // tone (blue), left: the chirp climbs higher the brighter the springs, and runs while they sound
    chirp += dt * 2.2 * unit(lv * 3); chirp -= Math.floor(chirp);
    ctx.strokeStyle = g.enc(0, 'encBright'); ctx.lineWidth = 1.1 + 0.5 * hl[0];
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const u = i / 64, y = 61 - (2.6 + 2.6 * u) * (1 + 0.5 * lv) * Math.sin(TAU * (u + (0.9 + 3.6 * tn) * u * u - chirp));
      if (i) ctx.lineTo(15 + u * 38, y); else ctx.moveTo(15, y);
    }
    ctx.stroke();
    g.text('TONE', 15, 80, { size: 10, color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc') });
    readout(g, String(Math.round(tone)), 15, 95 + hl[0], 6 * (1 + 0.3 * hl[0]), g.enc(0, 'encBright'), pal.white, hl[0]);

    // mix (orange), right
    g.text('MIX', 305, 80, { size: 10, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    readout(g, String(Math.round(mix)), 305, 95 + hl[3], 6 * (1 + 0.3 * hl[3]), g.enc(3, 'encBright'), pal.white, hl[3], 'right');

    // damping (gray), below: a wedge as long as the tank rings
    const ring = c.ease('sp.r', unit(Math.log(rt / 0.3) / Math.log(5 / 0.3)), 0.09), w = 26 + 134 * ring, x0 = 160 - w / 2;
    ctx.strokeStyle = g.enc(2, hl[2] > 0 ? 'enc' : 'encDim'); ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, y = 121 + s * 5 * Math.exp(-4.2 * u);
        if (i) ctx.lineTo(x0 + w * u, y); else ctx.moveTo(x0, y);
      }
    }
    ctx.moveTo(x0, 116); ctx.lineTo(x0, 126);
    ctx.stroke();
    // after a hit a tick runs down the wedge for as long as the tank rings
    if (age < rt) {
      const u = age / rt, hh = 5 * Math.exp(-4.2 * u) + 0.8;
      g.line(x0 + w * u, 121 - hh, x0 + w * u, 121 + hh, g.enc(2, 'encBright'), 1.6);
    }
    const wD = g.textWidth('DAMPING', 10);
    g.text('DAMPING', 160, 141, { size: 10, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), align: 'center' });
    readout(g, String(Math.round(damping)), 160 + wD / 2 + 7, 143 - hl[2], 6 * (1 + 0.3 * hl[2]), g.enc(2, 'encBright'), pal.white, hl[2]);
  },
};
