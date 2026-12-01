// FM screen: four cubes, one per operator, placed by the topology with a line from every
// modulator to the operator it drives. Each cube also carries one encoder's value in its colour:
// blue FM amount (dots on the lines), ochre frequency (the small ratios beside the cubes),
// gray topology, orange detune (the ghost outlines orbit their cubes). The panel on the right names
// the encoder that was touched last.
// The operators move with the sound: a new note sends a pulse down every line, the heard operators
// swell with the level, the modulators throb at a rate set by their ratio, and the dots run along
// the lines. In silence everything stands still.
import { RATIOS, TOPOLOGIES, PAIRS } from '../../shared/defs/engine-fm.js';

const RAD = 21;
// cube centres for operators 1..4 in each topology
const POS = [
  [178, 122, 143, 94, 108, 66, 73, 38],
  [128, 118, 178, 78, 92, 78, 56, 38],
  [124, 118, 66, 58, 124, 44, 182, 58],
  [84, 112, 84, 50, 172, 112, 172, 50],
  [140, 106, 198, 106, 104, 74, 68, 42],
  [66, 114, 124, 122, 182, 114, 124, 46],
  [58, 112, 116, 112, 174, 112, 174, 50],
  [44, 84, 101, 84, 158, 84, 215, 84],
];
// where each operator's ratio is written: lower left, lower right or upper left of its cube
const SIDE = ['LLLL', 'LRLL', 'LLLR', 'LLLL', 'LLLL', 'LLLU', 'LLLL', 'LLLL'];
const DET = [0, 1, -0.8, 0.55];
const TITLE = [['FM', 'AMT.'], ['FREQ.', ''], ['TOPOLOGY', ''], ['DETUNE', '']];
const KX = ['x0', 'y0', 'x1', 'y1', 'x2', 'y2', 'x3', 'y3'], HK = ['h0', 'h1', 'h2', 'h3'], PK = ['k0', 'k1', 'k2', 'k3'];
const TAU = Math.PI * 2, TRAVEL = 0.28;
const cur = new Float32Array(8), hex = new Float32Array(12), thr = new Float64Array(4);
const hi = [0, 0, 0, 0], values = [0, 0, 0, 0], ratTxt = ['', '', '', ''];
const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
let last = 0, touched = false, popT = -10;
// dots along the lines, orbit of the detune ghosts, cached ratio texts
let run = 0, orbit = 0, ratFor = -1, ratLine = '', ratSmall = false;

function hexPoints(x, y, r) {
  for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 3; hex[k * 2] = x + r * Math.cos(a); hex[k * 2 + 1] = y + r * Math.sin(a); }
  return hex;
}

function cube(g, x, y, r, color, dim) {
  const h = hexPoints(x, y, r), x2 = g.ctx;
  x2.beginPath(); x2.moveTo(h[0], h[1]);
  for (let k = 1; k < 6; k++) x2.lineTo(h[k * 2], h[k * 2 + 1]);
  x2.closePath(); x2.fillStyle = g.pal.bg; x2.fill();
  // edges toward the centre stop short so the value stays readable
  for (let k = 0; k < 6; k++) {
    const front = k & 1, t = k % 3 === 0 ? 0.36 : 0.5;
    g.line(h[k * 2], h[k * 2 + 1], x + (h[k * 2] - x) * t, y + (h[k * 2 + 1] - y) * t, front ? color : dim, front ? 1.2 : 1);
  }
  g.poly(h, color, { closed: true, w: 1.4 });
}

const ratioText = (r) => 'X' + (Number.isInteger(r) ? r : r.toFixed(2).replace(/0$/, ''));

export default {
  enc(i) { last = i; touched = true; return false; },
  encTap(i) { last = i; touched = true; return true; },

  draw(g, c) {
    const P = g.pal, p = c.p, a = c.a, ctx = g.ctx;
    const amount = c01(num(p.amount, 44) / 99), detune = c01(num(p.detune, 16) / 99);
    const amt = c.ease('am', amount, 0.08), det = c.ease('de', detune, 0.08);
    const ri = Math.max(0, Math.min(RATIOS.length - 1, Math.round(num(p.freq, 1)) - 1));
    const ti = Math.max(0, Math.min(TOPOLOGIES.length - 1, Math.round(num(p.topology, 3))));
    const topo = TOPOLOGIES[ti], rat = RATIOS[ri], tgt = POS[ti];
    if (touched) { popT = c.t; touched = false; }
    if (ri !== ratFor) {
      ratFor = ri; ratSmall = false; ratLine = '';
      for (let i = 0; i < 4; i++) {
        ratTxt[i] = ratioText(rat[i]);
        ratLine += (i ? ':' : '') + (Number.isInteger(rat[i]) ? rat[i] : rat[i].toFixed(1));
        if (!Number.isInteger(rat[i])) ratSmall = true;
      }
    }
    for (let e = 0; e < 4; e++) hi[e] = c.ease(HK[e], c.hl[e], 0.05);

    // the sound, with a floor so the cubes come to rest
    let lvl = (a.level - 0.01) * 2.1; lvl = lvl < 0 ? 0 : lvl > 1 ? 1 : lvl;
    const on = Math.min(1, lvl * 3), kick = a.kick;
    // a new note sends a pulse from every modulator; it lands after TRAVEL seconds
    const fly = a.hit / TRAVEL, landed = a.hit >= TRAVEL && a.hit < TRAVEL + 0.6 ? Math.exp(-(a.hit - TRAVEL) / 0.07) : 0;
    run = (run + a.dt * (0.3 + 1.1 * amt) * on) % 1; orbit = (orbit + a.dt * (0.6 + 2.4 * det) * on) % TAU;
    for (let i = 0; i < 4; i++) thr[i] = (thr[i] + a.dt * (1.6 + 1.1 * Math.min(8, rat[i])) * on) % 1;

    // cubes swing to their places when the topology changes
    for (let k = 0; k < 8; k++) cur[k] = c.spring(KX[k], tgt[k], 3.4, 0.7);

    // lines: modulator to carrier, with dots that run faster and denser as the amount rises
    for (let k = 0; k < 6; k++) {
      if (!(topo.mod[k] > 0)) continue;
      const to = PAIRS[k][0], from = PAIRS[k][1];
      let x0 = cur[from * 2], y0 = cur[from * 2 + 1], x1 = cur[to * 2], y1 = cur[to * 2 + 1];
      g.line(x0, y0, x1, y1, P.dark, 1.2);
      // dots and pulse use the part of the line that shows between the two cubes
      const dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy), cutA = RAD * 0.86;
      if (len < cutA * 2 + 3) continue;
      x0 += (dx / len) * cutA; y0 += (dy / len) * cutA; x1 -= (dx / len) * cutA; y1 -= (dy / len) * cutA;
      const dots = amount > 0.01 ? 1 + Math.round(amount * 3) : 0;
      ctx.globalAlpha = 0.5 + 0.5 * on;
      for (let d = 0; d < dots; d++) {
        const t = (run + d / dots + k * 0.17) % 1;
        g.circle(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1.5 + 0.8 * hi[0], g.enc(0, 'encBright'), { fill: true });
      }
      ctx.globalAlpha = 1;
      if (fly < 1) g.circle(x0 + (x1 - x0) * fly, y0 + (y1 - y0) * fly, 3 - 0.8 * fly, P.white, { fill: true });
    }
    // outputs: a stem under every operator that is heard; it lights and stretches with the level
    for (let i = 0; i < 4; i++) {
      if (!topo.car[i]) continue;
      const x = cur[i * 2], y = cur[i * 2 + 1] + RAD, len = 7 + 4 * lvl, col = lvl > 0.02 ? P.white : P.slate;
      g.line(x, y, x, y + len, col, 1.2);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 3, y + len - 1); ctx.lineTo(x + 3, y + len - 1); ctx.lineTo(x, y + len + 3.5); ctx.closePath(); ctx.fill();
    }

    values[0] = Math.round(amount * 99); values[1] = ri + 1; values[2] = ti + 1; values[3] = Math.round(detune * 99);
    for (let i = 3; i >= 0; i--) {
      const x = cur[i * 2], y = cur[i * 2 + 1];
      // heard operators swell with the level and take the pulse; modulators throb at their own rate
      let driven = false;
      for (let k = 0; k < 6; k++) if (topo.mod[k] > 0 && PAIRS[k][0] === i) driven = true;
      const r = RAD * (topo.car[i]
        ? 1 + 0.13 * lvl + 0.07 * kick + (driven ? 0.07 * landed : 0)
        : 1 + 0.085 * lvl * Math.sin(TAU * thr[i]) + 0.05 * kick + (driven ? 0.05 * landed : 0));
      // detune: the outline doubles and the copy orbits
      const off = DET[i] * det;
      if (Math.abs(off) > 0.004) {
        const an = orbit * (i & 1 ? 1 : -1) + i;
        g.poly(hexPoints(x + off * 6 * Math.cos(an), y + off * 6 * Math.sin(an), r), g.enc(3, hi[3] > 0.5 ? 'enc' : 'encDim'), { closed: true, w: 1 });
      }
      cube(g, x, y, r, g.enc(i), i === 2 ? P.dark : g.enc(i, 'encDim'));
      // FM amount: a core that grows inside the blue cube
      if (i === 0 && amt > 0.01) g.poly(hexPoints(x, y, 12.5 + 5.5 * amt + 0.8 * lvl * amt * Math.sin(TAU * thr[0])), g.enc(0, hi[0] > 0.5 ? 'enc' : 'encDim'), { closed: true, w: 1 });
      // the value of a turned encoder grows for a moment
      g.text(values[i], x, y, { size: 12 + 3.2 * hi[i], color: g.enc(i, 'encBright'), align: 'center' });
    }
    // frequency: each operator's ratio beside its cube
    const rs = 5.5 + 1.3 * hi[1], rc = g.enc(1, hi[1] > 0.5 ? 'encBright' : 'enc');
    for (let i = 0; i < 4; i++) {
      const side = SIDE[ti][i], x = cur[i * 2], y = cur[i * 2 + 1];
      if (side === 'R') g.text(ratTxt[i], x + RAD * 0.8, y + RAD * 0.95, { size: rs, color: rc });
      else g.text(ratTxt[i], x - RAD * 0.8, y + (side === 'U' ? -RAD * 0.95 : RAD * 0.95), { size: rs, color: rc, align: 'right' });
    }
    g.text(topo.name, 14, 151 - 0.8 * hi[2], { size: 6.5 + 1.6 * hi[2], color: g.enc(2, hi[2] > 0.5 ? 'encBright' : 'enc') });

    // pop-up panel for the encoder touched last
    const e = last & 3, col = g.enc(e), since = c.t - popT, flash = since >= 0 && since < 0.35;
    const px = 252, pw = 56, py = 14 - (flash ? 2 * (1 - since / 0.35) : 0);
    g.rect(px, py, pw, 132, P.bg, { fill: true, r: 5 });
    g.rect(px, py, pw, 132, P.dark, { r: 5, w: 1.2 });
    if (hi[e] > 0.02) { ctx.globalAlpha = hi[e]; g.rect(px, py, pw, 132, g.enc(e, 'encBright'), { r: 5, w: 1.2 + 0.6 * hi[e] }); ctx.globalAlpha = 1; }
    g.rect(px + 4, py + 4, pw - 8, 36, col, { fill: true, r: 3 });
    const ink = g.ink(col), two = TITLE[e][1] !== '';
    const tw = g.textWidth(TITLE[e][0], 8), ts = tw > pw - 16 ? (8 * (pw - 16)) / tw : 8;
    g.text(TITLE[e][0], px + pw / 2, py + (two ? 15 : 22), { size: ts, color: ink, align: 'center' });
    if (two) g.text(TITLE[e][1], px + pw / 2, py + 29, { size: 8, color: ink, align: 'center' });
    g.rect(px + 4, py + 44, pw - 8, 28, hi[e] > 0.5 ? g.enc(e, 'encBright') : P.dark, { r: 3, w: 1 });
    g.text(values[e], px + pw / 2, py + 58, { size: 15 + 2.5 * hi[e], color: P.white, align: 'center', w: 1.4 });
    const v01 = e === 1 ? ri / (RATIOS.length - 1) : e === 2 ? ti / (TOPOLOGIES.length - 1) : values[e] / 99;
    g.dial(px + pw / 2, py + 100, 13, c.ease(PK[e], v01, 0.07), col);
    if (e === 2) g.text(topo.name, px + pw / 2, py + 124, { size: 5.5, color: g.enc(2), align: 'center' });
    else if (e === 1) g.text(ratLine, px + pw / 2, py + 124, { size: ratSmall ? 4.6 : 5.5, color: g.enc(1), align: 'center' });
  },
};
