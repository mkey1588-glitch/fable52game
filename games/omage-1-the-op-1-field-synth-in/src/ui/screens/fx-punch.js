// Punch screen: frequency gauge and punch on the left, rounds and power on the right, and in the
// middle a boxer seen from the front. He holds his lead glove further out the more punch there is
// and throws the other hand at every hit he hears: the more punch, the further and faster the glove
// flies. While sound plays he bobs at a pace set by the frequency; in silence he stands guard and
// only breathes. The sweat lines above his head count the rounds and fly off at a hit; the red
// bars beside him and the size of his gloves show the power.
import { punchHz, MAX_ROUNDS } from '../../shared/defs/fx-punch.js';

const TAU = Math.PI * 2;
const TILT = 0.5;                         // how far the gloves lean in while he keeps his guard up
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const unit = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

let phase = 0, slow = 0, own = 0, since = 9, busy = 0, lead = 1, lastHit = Infinity;

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

/** A glove at (x, y); side -1 = his right hand (left on screen), 1 = his left. The thumb is inside. */
function glove(g, x, y, sc, side, tilt) {
  const ctx = g.ctx;
  ctx.save();
  ctx.translate(x, y); ctx.scale(sc * side, sc); ctx.rotate(-tilt);
  ctx.lineWidth = 1.7 / sc; ctx.strokeStyle = g.pal.bg; ctx.fillStyle = g.enc(3); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // cuff
  ctx.beginPath(); ctx.moveTo(-7.5, 10); ctx.lineTo(7.5, 10); ctx.lineTo(8.5, 21); ctx.lineTo(-8.5, 21); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // mitt
  ctx.beginPath(); ctx.moveTo(-12, 3);
  ctx.bezierCurveTo(-13.5, -11, -4, -16.5, 3, -16); ctx.bezierCurveTo(11, -15, 14.5, -6, 13.5, 3);
  ctx.bezierCurveTo(12.5, 10.5, 6, 13.5, 0, 13.5); ctx.bezierCurveTo(-7, 13.5, -11.5, 10, -12, 3);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // thumb
  ctx.beginPath(); ctx.ellipse(-10.5, 3.5, 4.6, 8.2, 0.22, 0, TAU); ctx.fill(); ctx.stroke();
  // seam and cuff band
  ctx.beginPath(); ctx.moveTo(-2, -12.5); ctx.quadraticCurveTo(5.5, -5, 2.5, 6.5); ctx.moveTo(-7.8, 14.5); ctx.lineTo(7.8, 14.5);
  ctx.stroke();
  ctx.restore();
}

/** Shoulder, arm and flank of one side (s = -1 | 1); the forearm ends at the cuff of that glove. */
function side(ctx, s, gx, gy, sc, tilt) {
  const ca = Math.cos(tilt), sa = Math.sin(tilt);
  const ox = gx + s * sc * (8.5 * ca + 21 * sa), oy = gy + sc * (-8.5 * sa + 21 * ca);
  const ix = gx + s * sc * (-8.5 * ca + 21 * sa), iy = gy + sc * (8.5 * sa + 21 * ca);
  ctx.moveTo(s * 6.5, 57.5); ctx.lineTo(s * 8, 63);
  ctx.quadraticCurveTo(s * 20, 65.5, s * 31, 68);
  ctx.bezierCurveTo(s * 41, 69.5, s * 48, 77, s * 48, 89);
  ctx.quadraticCurveTo(s * 50, 104, s * 48.5, 116);
  ctx.quadraticCurveTo(s * 47.5, 127, s * 41.5, 125);
  ctx.lineTo(ix, iy);
  ctx.moveTo(s * 48.5, 113); ctx.lineTo(ox, oy);
  // flank
  ctx.moveTo(s * 36, 127); ctx.quadraticCurveTo(s * 30.5, 137, s * 29, 146);
  // collarbone
  ctx.moveTo(s * 3, 66.5); ctx.quadraticCurveTo(s * 12, 69.5, s * 21, 68);
}

function head(g) {
  const ctx = g.ctx, pal = g.pal;
  ctx.strokeStyle = g.enc(1); ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-11, 40); ctx.bezierCurveTo(-12, 26, 12, 26, 11, 40);
  ctx.bezierCurveTo(12, 50, 6, 59, 0, 59); ctx.bezierCurveTo(-6, 59, -12, 50, -11, 40);
  // head guard: brow band, ear pads, cheek pieces, top strap
  ctx.moveTo(-11.3, 40.5); ctx.quadraticCurveTo(0, 35.5, 11.3, 40.5);
  ctx.moveTo(-11.6, 41.5); ctx.arc(-11.6, 45, 3.5, -Math.PI / 2, Math.PI / 2, true);
  ctx.moveTo(11.6, 41.5); ctx.arc(11.6, 45, 3.5, -Math.PI / 2, Math.PI / 2, false);
  ctx.moveTo(-10.8, 48.5); ctx.quadraticCurveTo(-8.5, 50, -6.8, 55);
  ctx.moveTo(10.8, 48.5); ctx.quadraticCurveTo(8.5, 50, 6.8, 55);
  ctx.moveTo(0, 29.6); ctx.lineTo(0, 37.8);
  ctx.stroke();
  // face
  ctx.strokeStyle = pal.light; ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-8, 43.2); ctx.lineTo(-2.6, 45.2); ctx.moveTo(8, 43.2); ctx.lineTo(2.6, 45.2);
  ctx.moveTo(-6.6, 46.8); ctx.lineTo(-3.4, 47.2); ctx.moveTo(6.6, 46.8); ctx.lineTo(3.4, 47.2);
  ctx.moveTo(0, 47); ctx.lineTo(-1.2, 51); ctx.lineTo(1, 51.4);
  ctx.moveTo(-3.2, 54.8); ctx.lineTo(3.2, 54.8);
  ctx.stroke();
}

export default {
  draw(g, c) {
    const p = c.p || {}, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, t = c.t || 0, dt = a.dt;
    const freq = num(p.freq, 38), punch = num(p.punch, 48), power = num(p.power, 30);
    const fq = unit(freq / 99), pu = c.ease('pu.p', unit(punch / 99), 0.08), pw = c.ease('pu.w', unit(power / 99), 0.08);
    let rounds = Math.round(num(p.rounds, 5)); rounds = rounds < 1 ? 1 : rounds > MAX_ROUNDS ? MAX_ROUNDS : rounds;

    // every note-on (or a sudden sound that came without one) throws the other hand
    const lv = unit(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);
    slow += (lv - slow) * (1 - Math.exp(-dt / 0.25)); since += dt;
    own *= Math.exp(-dt / 0.05);
    if (a.hit < lastHit - 1e-4) { if (since > 0.09 && a.hit < 0.2) { lead = -lead; since = 0; } }
    else if (lv - slow > 0.14 && a.hit > 0.35 && since > 0.14) { own = 1; lead = -lead; since = 0; }
    lastHit = a.hit;
    // glove travel and speed: further and snappier with more punch
    const jab = unit(Math.max(a.kick, own) * 2.2), thrown = 0.5 * pu + jab * (0.4 + 0.65 * pu), snap = 5.5 + 5.5 * pu;
    let reachL = c.spring('pu.l', lead < 0 ? thrown : 0, snap, 0.55), reachR = c.spring('pu.r', lead > 0 ? thrown : 0, snap, 0.55);
    reachL = reachL < -0.08 ? -0.08 : reachL > 1.5 ? 1.5 : reachL; reachR = reachR < -0.08 ? -0.08 : reachR > 1.5 ? 1.5 : reachR;
    // he bobs while there is sound, leans into the punch, and only breathes in silence
    busy += ((lv > 0.02 ? 1 : 0) - busy) * (1 - Math.exp(-dt / (lv > 0.02 ? 0.12 : 0.7)));
    if (busy < 0.003) busy = 0;
    phase += dt * (1.5 + 4.5 * fq); if (phase > TAU * 64) phase -= TAU * 64;
    const bob = Math.sin(phase) * (0.7 + 1.3 * pu) * busy + Math.sin(t * TAU * 0.28) * 0.4 + 1.6 * Math.max(reachL, reachR, 0);
    const sway = Math.sin(phase * 0.5) * (0.8 + 1.6 * pu) * busy + (reachL - reachR) * 2.2;
    const rope = c.spring('pu.rp', a.kick * 1.4, 6, 0.14);

    // left: frequency gauge (blue) and punch (ochre)
    g.text('FREQ', 22, 16, { size: 7.5, color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc') });
    const gx = 42, gy = 52, a0 = Math.PI * 1.13, span = Math.PI * 0.74;
    for (let i = 0; i <= 10; i++) {
      const a = a0 + (span * i) / 10, cs = Math.cos(a), sn = Math.sin(a), r1 = i % 5 === 0 ? 21.5 : 19.5;
      g.line(gx + cs * 15.5, gy + sn * 15.5, gx + cs * r1, gy + sn * r1, pal.light, 1.3);
    }
    const na = a0 + span * c.spring('pu.f', fq, 5, 0.6);
    g.line(gx, gy, gx + Math.cos(na) * 19, gy + Math.sin(na) * 19, g.enc(0, 'encBright'), 1.6 + 0.6 * hl[0]);
    g.circle(gx, gy, 2.4 + 0.8 * hl[0], g.enc(0, 'encBright'), { fill: true });
    const hz = punchHz(freq);
    readout(g, hz < 1000 ? Math.round(hz) + ' HZ' : (hz / 1000).toFixed(1) + ' KHZ', gx, gy + 11 + hl[0], 5.5 * (1 + 0.25 * hl[0]), g.enc(0), pal.white, hl[0], 'center');
    g.text('PUNCH', 22, 92, { size: 7.5, color: g.enc(1, hl[1] > 0 ? 'encBright' : 'enc') });
    g.bigNumber(String(Math.round(punch)), 22, 116, 22 + 2.4 * hl[1], pal.white, { align: 'left', w: 1.26 + 0.5 * hl[1] });

    // right: rounds (gray) and power (orange)
    g.text('ROUNDS', 298, 16, { size: 7.5, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), align: 'right' });
    g.bigNumber(String(rounds).padStart(2, '0'), 298, 40, 22 + 2.4 * hl[2], pal.white, { align: 'right', w: 1.26 + 0.5 * hl[2] });
    g.text('POWER', 298, 92, { size: 7.5, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    g.bigNumber(String(Math.round(power)), 298, 116, 22 + 2.4 * hl[3], pal.white, { align: 'right', w: 1.26 + 0.5 * hl[3] });

    // ring ropes: they shiver at a hit
    for (let i = 0; i < 2; i++) {
      const y = 136 + i * 4, d = rope * (i ? -0.7 : 1);
      if (d > 0.05 || d < -0.05) {
        ctx.strokeStyle = pal.darker; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(22, y); ctx.quadraticCurveTo(63, y + 2 * d, 104, y); ctx.moveTo(216, y); ctx.quadraticCurveTo(257, y - 2 * d, 298, y); ctx.stroke();
      } else { g.line(22, y, 104, y, pal.darker, 1.5); g.line(216, y, 298, y, pal.darker, 1.5); }
    }
    // power bars
    const lit = Math.round(pw * 10);
    for (let i = 0; i < 10; i++) {
      const y = 67 - i * 4.2, on = i < lit;
      g.line(223 - (on ? 1.5 * jab : 0), y, 233 + (on ? 1.5 * jab : 0), y, on ? g.enc(3, hl[3] + jab > 0.05 ? 'encBright' : 'enc') : pal.light, on ? 1.8 + 0.8 * jab : 1.2);
    }

    // the boxer
    const base = 0.92 + 0.2 * pw;
    const lx = -22 + reachL * 13, ly = 84 + reachL * 13, ls = base * (1 + 0.5 * reachL), lt = TILT * (1 - 0.7 * unit(reachL));
    const rx = 22 - reachR * 13, ry = 84 + reachR * 13, rs = base * (1 + 0.5 * reachR), rt = TILT * (1 - 0.7 * unit(reachR));
    ctx.save();
    ctx.translate(160 + sway, bob);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = g.enc(1); ctx.lineWidth = 1.5;
    ctx.beginPath();
    side(ctx, -1, lx, ly, ls, lt); side(ctx, 1, rx, ry, rs, rt);
    ctx.stroke();
    // stomach
    ctx.strokeStyle = g.enc(1, 'encDim'); ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 110); ctx.lineTo(0, 142);
    ctx.moveTo(-8, 120); ctx.quadraticCurveTo(0, 122, 8, 120);
    ctx.moveTo(-7.5, 131); ctx.quadraticCurveTo(0, 133, 7.5, 131);
    ctx.stroke();
    // trunks
    ctx.strokeStyle = pal.light; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-29, 146); ctx.lineTo(29, 146); ctx.moveTo(-29.6, 151); ctx.lineTo(29.6, 151);
    ctx.moveTo(-29.6, 151); ctx.lineTo(-33, 164); ctx.moveTo(29.6, 151); ctx.lineTo(33, 164);
    ctx.moveTo(-5, 146); ctx.lineTo(-5, 151); ctx.moveTo(5, 146); ctx.lineTo(5, 151);
    ctx.stroke();
    head(g);
    // one sweat line per round, flying off at every hit
    const r0 = 20 + 4.5 * jab;
    for (let i = 0; i < rounds; i++) {
      const a = -Math.PI / 2 + (i - (rounds - 1) / 2) * 0.27, cs = Math.cos(a), sn = Math.sin(a), len = (i & 1 ? 5 : 7.5) + 2 * jab;
      g.line(cs * r0, 44 + sn * r0, cs * (r0 + len), 44 + sn * (r0 + len), g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), 1.5);
    }
    // the hand that is further out goes on top
    if (reachL > reachR) { glove(g, rx, ry, rs, 1, rt); glove(g, lx, ly, ls, -1, lt); }
    else { glove(g, lx, ly, ls, -1, lt); glove(g, rx, ry, rs, 1, rt); }
    ctx.restore();
  },
};
