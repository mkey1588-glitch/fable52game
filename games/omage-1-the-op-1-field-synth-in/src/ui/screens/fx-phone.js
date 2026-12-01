// Phone screen: tone and gsm on the left, baud and telemetry on the right, a handset in the
// middle with a tag on each part. Tone (blue) moves the lit band of the earpiece grille; gsm
// (ochre) breaks up the antenna's signal and coarsens the trace on the little display; baud (gray)
// sets how wide the steps of that trace are; telemetry (orange) lights the keys with the data word
// and shakes the cord.
// The handset buzzes at every hit, the antenna radiates while sound goes out, and the data runs on
// the beat: the keys step and the trace is refreshed once per data symbol. Nothing moves in silence.
import { gsmBits, gsmLoss, symbolsPerBeat } from '../../shared/defs/fx-phone.js';

const BX = 126, BY = 26, BW = 68, BH = 126;       // handset body
const LX = 136, LY = 50, LW = 48, LH = 30;        // display
const GA0 = Math.PI * 1.15, GA1 = Math.PI * 1.85;
const HELD = new Float32Array(48);                // the trace as it was at the last data symbol
const DOTS = [1.5, 3], SOLID = [], LEAD = [0, 0, 0, 0];
let heldAt = -1, heldLive = false, cord = 0, rad = 0;

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const c01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
const frac = (x) => x - Math.floor(x);
const hash = (n) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);

function tag(g, x, y, label, e, h) {
  const w = label.length > 1 ? 9 + label.length * 5 : 10;
  g.rect(x - h, y - h, w + 2 * h, 10 + 2 * h, g.enc(e, h > 0 ? 'encBright' : 'enc'), { fill: true });
  g.text(label, x + w / 2, y + 5, { size: 6, color: e === 2 ? g.pal.bg : g.pal.white, align: 'center', w: 1.2 });
  return w;
}

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

function lead(g, x0, y0, x1, y1, e) {
  LEAD[0] = x0; LEAD[1] = y0; LEAD[2] = x1; LEAD[3] = y1;
  g.poly(LEAD, g.enc(e), { w: 1.1 });
}

export default {
  draw(g, c) {
    const p = c.p || {}, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, dt = a.dt;
    const tone = num(p.tone, 50), gsm = num(p.gsm, 30), baud = num(p.baud, 60), tele = num(p.telemetry, 15);
    const toU = c.ease('ph.t', c01(tone / 99), 0.08), bU = c.ease('ph.b', c01(baud / 99), 0.08), tU = c.ease('ph.d', c01(tele / 99), 0.08);
    const loss = gsmLoss(gsm), body = pal.slate;
    const lv = c01(c.mod === 'master' ? Math.max(a.level, a.out) : a.level), on = c01(lv * 3);

    // data clock: symbols on the beat (halved until the eye can follow)
    const bps = a.bpm / 60;
    let fast = symbolsPerBeat(baud), slow = fast;
    while (fast * bps > 24) fast /= 2;
    while (slow * bps > 10) slow /= 2;
    const tick = Math.floor(a.beat * fast), sym = Math.floor(a.beat * slow) & 1023;
    // the handset buzzes at a hit
    const shx = c.spring('ph.x', a.kick * 0.9, 9, 0.2), rot = c.spring('ph.r', a.kick * 0.022, 7, 0.22);

    // read-outs
    g.text('TONE', 22, 18, { size: 8, color: g.enc(0, 'encBright') });
    for (let i = 0; i <= 10; i++) {
      const an = GA0 + ((GA1 - GA0) * i) / 10, ca = Math.cos(an), sa = Math.sin(an);
      g.line(46 + ca * 19, 60 + sa * 19, 46 + ca * 24, 60 + sa * 24, pal.light, 1.3);
    }
    const na = GA0 + (GA1 - GA0) * c.spring('ph.n', c01(tone / 99), 5, 0.6);
    g.line(46, 60, 46 + Math.cos(na) * 22, 60 + Math.sin(na) * 22, g.enc(0, 'encBright'), 1.8 + 0.6 * hl[0]);
    g.circle(46, 60, 2.6 + 0.8 * hl[0], g.enc(0, 'encBright'), { fill: true });
    readout(g, String(Math.round(tone)), 46, 72 + hl[0], 6.5 * (1 + 0.15 * hl[0]), pal.light, pal.white, hl[0], 'center');
    g.text('GSM', 22, 96, { size: 8, color: g.enc(1, 'encBright') });
    readout(g, String(Math.round(gsm)), 20, 122, 22, pal.light, pal.white, hl[1]);
    g.text('BAUD', 300, 18, { size: 8, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc'), align: 'right' });
    readout(g, String(Math.round(baud)), 301, 44, 22, pal.light, pal.white, hl[2], 'right');
    g.text('TELEMETRY', 300, 96, { size: 8, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    readout(g, String(Math.round(tele)), 301, 122, 22, pal.light, pal.white, hl[3], 'right');

    // cord: the more data on the line, the harder it shakes while sound runs through it
    cord += dt * (1 + 9 * tU) * on; if (cord > 6283) cord -= 6283.18;
    const amp = 2.2 + 5 * tU;
    ctx.strokeStyle = g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'); ctx.lineWidth = 1.3; ctx.beginPath();
    for (let i = 0; i <= 56; i++) {
      const s = i / 56, th = s * 7 * Math.PI * 2 + cord, edge = s < 0.166 ? s * 6 : 1;
      const x = BX + 4 - 40 * s + Math.cos(th) * amp * 0.55 * edge + shx * (1 - s), y = 140 + 15 * s + Math.sin(th) * amp * edge * (1 - 0.5 * s);
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();

    ctx.save();
    ctx.translate(160 + shx, 89); ctx.rotate(rot); ctx.translate(-160, -89);
    // antenna and its signal: the arcs radiate while sound goes out and drop out as the codec
    // loses frames; in silence they come to rest
    g.rect(137, 9, 7, 19, body, { r: 3, w: 1.3 });
    const was = Math.floor(rad);
    rad += dt * (lv > 0.02 ? 1.4 + 3.2 * lv : rad > was ? 1.4 : 0);
    if (lv <= 0.02 && Math.floor(rad) > was) rad = Math.floor(rad);
    if (rad >= 64) rad -= 64;
    const f = rad - Math.floor(rad);
    for (let k = f > 0 ? -1 : 0; k < 3; k++) {
      const n = k + f, gone = (lv > 0.02 || hl[1] > 0.3) && hash(tick * 3 + k) < loss * 2 + (gsm / 99) * 0.25 * (k < 0 ? 0 : k);
      ctx.globalAlpha = k < 0 ? f : k === 2 ? 1 - f : 1;
      if (gone) ctx.setLineDash(DOTS);
      g.arc(140.5, 10, 6 + n * 5, Math.PI * 1.2, Math.PI * 1.8, gone ? g.enc(1, 'encDim') : g.enc(1, 'encBright'), 1.4 + 0.8 * lv);
      if (gone) ctx.setLineDash(SOLID);
    }
    ctx.globalAlpha = 1;

    // body
    g.rect(BX, BY, BW, BH, pal.bg, { fill: true, r: 10 });
    g.rect(BX, BY, BW, BH, body, { r: 10, w: 1.5 });
    g.line(BX + 6, 84, BX + BW - 6, 84, pal.dark, 1);

    // earpiece grille: the lit bars are the band that gets through; they swell with the sound
    for (let i = 0; i < 9; i++) {
      const d = Math.abs(i / 8 - toU), lit = d < 0.2, k = lit ? lv * (1 - d * 5) : 0;
      g.line(142 + i * 4.5, 34 - 1.6 * k, 142 + i * 4.5, 42 + 1.6 * k, lit ? g.enc(0, 'encBright') : pal.dark, lit ? 1.8 + 0.9 * k + 0.5 * hl[0] : 1.3);
    }

    // display: the signal as the line carries it, held at the baud rate and rounded by the codec,
    // redrawn once per data symbol
    g.rect(LX, LY, LW, LH, pal.navy, { fill: true, r: 2 });
    g.rect(LX, LY, LW, LH, hl[2] > 0 ? pal.light : body, { r: 2, w: 1.2 });
    const steps = 5 + Math.round(bU * 39), levels = Math.min(64, Math.pow(2, gsmBits(gsm) - 1));
    const sc = a.scope, test = Math.max(hl[1], hl[2]);     // a test tone while gsm or baud is turned in silence
    if (tick !== heldAt || !c.tele) {
      heldAt = tick; heldLive = false;
      if (sc && sc.length > 16) {
        let e = 0;
        for (let i = 0; i < 16; i++) { const v = sc[(i * sc.length) >> 4]; e += v < 0 ? -v : v; }
        heldLive = e > 0.05;
      }
      for (let s = 0; s < 48; s++) HELD[s] = heldLive ? sc[Math.floor(((s + 0.5) / 48) * (sc.length - 1))] * 2.5 : 0.85 * test * Math.sin(((s + 0.5) / 48) * 14.45);
    }
    const wx = LX + 3, ww = LW - 6, wy = LY + LH / 2 + 3, wh = LH / 2 - 6;
    ctx.strokeStyle = g.enc(2, 'encBright'); ctx.lineWidth = 1.2; ctx.beginPath();
    let pen = false;
    for (let s = 0; s < steps; s++) {
      let v = HELD[Math.floor(((s + 0.5) / steps) * 48)];
      v = Math.round((v > 1 ? 1 : v < -1 ? -1 : v) * levels) / levels;
      if ((heldLive || test > 0.3) && hash(s * 7 + heldAt * 13) < loss) { pen = false; continue; }
      const x0 = wx + (ww * s) / steps, x1 = wx + (ww * (s + 1)) / steps, y = wy - v * wh;
      if (pen) ctx.lineTo(x0, y); else ctx.moveTo(x0, y);
      ctx.lineTo(x1, y); pen = true;
    }
    ctx.stroke();
    // reception bars
    const bars = Math.round(4 * (1 - gsm / 99));
    for (let i = 0; i < 4; i++) g.line(LX + 4 + i * 3, LY + 7, LX + 4 + i * 3, LY + 6 - i * 1.2, i < bars ? g.enc(1, 'encBright') : pal.dark, 1.4);

    // keys: one lights for each symbol of the data word riding on the sound
    const glow = Math.max(on, hl[3]) * (0.35 + 0.65 * tU), hot = tU > 0.005 && glow > 0.02 ? Math.floor(hash(sym + 40) * 12) : -1;
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 3; k++) {
        const x = 139 + k * 15.5, y = 90 + r * 11.5;
        if (r * 3 + k === hot) {
          ctx.globalAlpha = glow;
          g.rect(x, y, 11, 8, g.enc(3), { fill: true, r: 2 });
          ctx.globalAlpha = 1;
        }
        g.rect(x, y, 11, 8, r * 3 + k === hot && glow > 0.3 ? g.enc(3) : pal.dark, { r: 2, w: 1.1 });
      }
    }
    for (let i = 0; i < 3; i++) g.circle(155 + i * 5, 143, 0.9, body, { fill: true });
    ctx.restore();

    // tags
    let w = tag(g, 98, 33, 'T', 0, hl[0]);
    lead(g, 98 + w, 38, 138, 38, 0);
    w = tag(g, 98, 5, 'GSM', 1, hl[1]);
    lead(g, 98 + w, 10, 131, 10, 1);
    tag(g, 212, 60, 'B', 2, hl[2]);
    lead(g, 212, 65, LX + LW, 65, 2);
    tag(g, 212, 106, 'T', 3, hl[3]);
    lead(g, 212, 111, 181, 111, 3);
  },
};
