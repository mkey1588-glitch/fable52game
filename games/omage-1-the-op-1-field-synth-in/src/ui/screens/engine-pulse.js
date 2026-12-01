// Pulse screen. Top row: filter as two rings that part as it opens plus a small filtered cycle
// (blue), and the modulation steps (orange). Below: two cycles of the pulse pair, with the second
// pulse's level as a vertical gauge (ochre) and its start time as a handle (gray).
// While notes sound the pulse train scrolls (faster for higher notes), stands taller with the level
// and its widths breathe with the modulation; at rest it stands still on its gauges.
const X0 = 22, X1 = 298, BASE = 136, UNIT = 54, XS = 88, PW = 102, W0 = 0.25;
const TAU = Math.PI * 2;
const mini = new Float32Array(73);
const pos = [0, 0, 0, 0], lev = [0, 0, 0, 0];
let miniTop = 1;
const miniFn = (t) => (mini[Math.min(72, Math.round(t * 72))] / miniTop) * 2 - 1;
const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
let scr = 0, vel = 0, lph = 0;
const CLIP = 63, CLIP1 = 291;   // the train slides in from the right and away behind the level gauge

// breakpoints of one cycle in order, with the level after each
function cycle(w1, w2, d, a) {
  pos[0] = 0; lev[0] = 1;
  if (w1 <= d) { pos[1] = w1; lev[1] = 0; pos[2] = d; lev[2] = a; pos[3] = d + w2; lev[3] = 0; }
  else if (w1 <= d + w2) { pos[1] = d; lev[1] = 1 + a; pos[2] = w1; lev[2] = a; pos[3] = d + w2; lev[3] = 0; }
  else { pos[1] = d; lev[1] = 1 + a; pos[2] = d + w2; lev[2] = 1; pos[3] = w1; lev[3] = 0; }
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p, x2 = g.ctx, an = c.a, hl = c.hl, dt = an.dt;
    const pf = num(p.filter, 82), pa = num(p.amp, 50), ps = num(p.second, 28), pm = num(p.mod, 0);
    const f = c.ease('pu.f', c01(pf / 99)), a = c.ease('pu.a', c01(pa / 99)), tm = c.ease('pu.t', c01(ps / 99)), m = c.ease('pu.m', c01(pm / 99));
    const lvN = Math.min(1, an.level * 1.7), snd = an.level > 0.02;
    const run = c.ease('pu.run', snd ? 1 : 0, 0.15), live = run > hl[3] ? run : hl[3];

    // modulation as the voice runs it: it breathes with the sound, or while its encoder is turned
    const depth = (m > 0 ? 0.85 * Math.pow(m, 0.7) : 0) * live, rate = 0.15 + 5 * m * m;
    lph += dt * rate * live; lph -= Math.floor(lph);
    const la = Math.sin(TAU * lph), lb = Math.cos(TAU * lph);
    const w1 = W0 * (1 + depth * la), w2 = W0 * (1 - 0.7 * depth * lb);
    const d = W0 + (0.5 - W0) * tm + 0.04 * depth * lb;

    // scroll: cycles per second follow the pitch and the level; in silence the train settles on a whole cycle
    if (snd) {
      let sp = 0.6 * Math.pow(2, (an.hitNote - 60) / 12);
      sp = (sp < 0.25 ? 0.25 : sp > 2.4 ? 2.4 : sp) * (0.35 + 0.65 * Math.min(1, lvN * 2.5));
      vel += (sp - vel) * (1 - Math.exp(-dt / 0.12));
      scr += vel * dt; scr -= Math.floor(scr);
    } else if (scr !== 0) {
      vel = 0;
      const to = scr < 0.5 ? 0 : 1;
      scr += (to - scr) * (1 - Math.exp(-dt / 0.16));
      if (Math.abs(to - scr) < 0.003) scr = 0;
    }
    const hs = c.ease('pu.h', 1 + 0.26 * lvN + 0.1 * an.kick, 0.04);

    // blue: filter rings and the filtered cycle
    const blue = g.enc(0, 'encBright');
    g.text('FILTER', X0, 14, { size: 9, color: blue });
    const cc = X0 + g.textWidth('FILTER', 9) + 24;
    g.circle(cc - 13, 14, 5.5, g.enc(0, 'encDim'), { w: 1.2 });
    g.circle(cc + 13, 14, 5.5, g.enc(0, 'encDim'), { w: 1.2 });
    g.circle(cc - 13 * f, 14, 5.5, blue, { w: 1.3 + 0.9 * hl[0] });
    g.circle(cc + 13 * f, 14, 5.5, blue, { w: 1.3 + 0.9 * hl[0] });
    g.text(Math.round(pf), X0, 27, { size: 6 + 3 * hl[0], color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc') });
    {
      const k = 0.06 + 0.94 * f * f;
      let z = 0;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i <= 72; i++) {
          const ph = ((i / 72) * 1.6 + scr) % 1;
          const raw = (ph >= 0.12 && ph < 0.12 + W0 * 0.8 ? 1 : 0) + a * (ph >= 0.12 + d * 0.8 && ph < 0.12 + (d + W0) * 0.8 ? 1 : 0);
          z += k * (raw - z);
          mini[i] = z;
        }
      }
      miniTop = 1 + a * (d < W0 ? 1 : 0);
      g.plot(miniFn, cc + 30, 8, 76, 12, g.enc(0, snd ? 'encBright' : 'enc'), 1.2, 72);
    }

    // orange: modulation steps
    const org = g.enc(3, hl[3] > 0 ? 'encBright' : 'enc');
    g.text('MOD', 236, 14, { size: 9, color: org });
    g.text(Math.round(pm), 236, 27, { size: 6 + 3 * hl[3], color: g.enc(3, hl[3] > 0 ? 'encBright' : 'encDim') });
    for (let i = 0; i < 8; i++) {
      const y = 12 - 5 * Math.pow(m, 0.6) * Math.sin(TAU * (i / 8 - lph));
      g.line(266 + i * 4, y, 268.6 + i * 4, y, org, 1.4 + 0.6 * hl[3]);
    }
    g.line(266, 22, 297, 22, P.purple, 1.4);
    const sx = 266 + (0.5 + 0.5 * la * (m > 0 ? 1 : 0)) * 23;
    g.line(sx, 22, sx + 8, 22, org, 1.6);

    // the pulse pair: a window on the running train
    g.line(X0, BASE, CLIP, BASE, snd ? P.white : P.light, 1.3);
    g.line(CLIP1, BASE, X1, BASE, snd ? P.white : P.light, 1.3);
    x2.save();
    x2.beginPath(); x2.rect(CLIP, 0, CLIP1 - CLIP, 160); x2.clip();
    x2.beginPath(); x2.moveTo(X0, BASE);
    cycle(w1, w2, d, a);
    let y = BASE;
    for (let n = -1; n < 3; n++) {
      for (let e = 0; e < 4; e++) {
        const x = XS + (n + pos[e] - scr) * PW;
        let yn = BASE - lev[e] * UNIT * hs;
        if (yn < 34) yn = 34;
        x2.lineTo(x, y); x2.lineTo(x, yn); y = yn;
      }
    }
    x2.lineTo(X1 + 120, BASE);
    x2.fillStyle = P.darker; x2.fill();
    x2.strokeStyle = snd ? P.white : P.light; x2.lineWidth = 1.3 + 0.6 * an.kick; x2.lineJoin = 'miter'; x2.stroke(); x2.lineJoin = 'round';
    x2.restore();

    // ochre: level of the second pulse
    const och = g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'), ay = BASE - a * UNIT, ax = 62;
    g.dash(X0, ay, XS + d * PW, ay, g.enc(1, hl[1] > 0 ? 'enc' : 'encDim'), 1, 4, 3);
    g.line(ax, BASE, ax, ay, och, 1.3);
    g.circle(ax, BASE, 2.6, och, { fill: true });
    g.circle(ax, ay, 2.6 + 1.6 * hl[1], g.enc(1, 'encBright'), { fill: true });
    g.text('AMPL', X0, 60, { size: 8, color: och });
    g.text(Math.round(pa), X0, 72, { size: 6 + 3 * hl[1], color: g.enc(1, 'encBright') });

    // gray: start time of the second pulse
    const gy = BASE - 14, gx = XS + d * PW;
    g.line(XS, gy, gx, gy, hl[2] > 0 ? P.white : P.light, 1.3);
    g.circle(XS, gy, 2.6, P.light, { fill: true });
    g.circle(gx, gy, 2.6 + 1.6 * hl[2], g.enc(2, 'encBright'), { fill: true });
    g.text('TIME', XS, BASE + 13, { size: 8, color: g.enc(2, hl[2] > 0 ? 'encBright' : 'enc') });
    g.text(Math.round(ps), XS + g.textWidth('TIME', 8) + 6, BASE + 13, { size: 6 + 3 * hl[2], color: P.white });
  },
};
