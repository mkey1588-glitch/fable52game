// CWO screen: frequency dial and delay on the left, feedback and sideband on the right, and in the
// middle a cow with the signal path in her belly. What she hears goes down the throat to the blue
// wheel (the frequency shifter, turning at the shift rate), through the ochre coil (the delay, one
// loop more for every step longer) and back over the gray return pipe (the feedback). Her moos
// climb or sink in red the way the sideband sends the repeats.
// She is calm while nothing plays (a blink, a slow tail). Sound opens her mouth and sends the moos
// out, snaking at the shift rate; every note rocks her, the longer the more feedback there is.
import { shiftHz, loopSeconds } from '../../shared/defs/fx-cwo.js';

const TAU = Math.PI * 2;
const K = 5;                                   // moos in the air at once
const AMP = new Float32Array(K + 1);           // how loud each one was when it left her mouth
const DASH = [3, 3.5], GULP = [3, 7], SOLID = [];
let wheel = 0, spin = 0, flow = 0, gulp = 0, swing = 0, wobble = 0, mooPh = 0, ring = 0;

const unit = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

/** Smooth open curve through points [x0, y0, x1, y1, ...]. */
function curve(ctx, pts, color, w, closed) {
  const n = pts.length >> 1;
  ctx.beginPath();
  if (closed) {
    ctx.moveTo((pts[n * 2 - 2] + pts[0]) / 2, (pts[n * 2 - 1] + pts[1]) / 2);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      ctx.quadraticCurveTo(pts[i * 2], pts[i * 2 + 1], (pts[i * 2] + pts[j * 2]) / 2, (pts[i * 2 + 1] + pts[j * 2 + 1]) / 2);
    }
  } else {
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(pts[i * 2], pts[i * 2 + 1], (pts[i * 2] + pts[i * 2 + 2]) / 2, (pts[i * 2 + 1] + pts[i * 2 + 3]) / 2);
    ctx.lineTo(pts[n * 2 - 2], pts[n * 2 - 1]);
  }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

// the cow, facing right, standing on y = 135
const BACK = [110, 62, 124, 57, 150, 60, 176, 59, 188, 56, 197, 54, 204, 47];
const HEAD = [204, 47, 214, 48, 222, 58, 229, 64, 231, 71, 226, 77, 215, 75, 208, 71];
const CHEST = [208, 71, 206, 80, 203, 90, 197, 99];
const BELLY = [190, 105, 172, 110, 152, 110, 139, 106];
const RUMP = [122, 102, 110, 96, 105, 80, 110, 62];
const FRONT_LEG = [197, 99, 197, 118, 196, 135, 190, 135, 190, 118, 190, 105];
const HIND_LEG = [139, 106, 138, 116, 134, 123, 136, 135, 130, 135, 127, 123, 127, 112, 122, 102];
const FAR_FRONT = [183, 108, 183, 122, 182, 135, 177, 135, 177, 109];
const FAR_HIND = [149, 110, 147, 120, 147, 135, 141, 135, 141, 124];
const FAR_HORN = [202, 47, 199, 41, 201, 36], HORN = [207, 46, 208, 40, 213, 36];
const THROAT = [224, 70, 213, 64, 201, 66, 194, 76, 188, 83];
const GRASS = [92, 3, 96, 5, 104, 3, 113, 4, 117, 3, 152, 3, 157, 5, 165, 3, 171, 4, 205, 5, 209, 3, 218, 4, 226, 3, 232, 5, 241, 3, 246, 4];
// parts that move: filled in every frame
const EAR = [203, 51, 196, 47, 191, 51, 197, 55, 203, 53];
const TAIL = [110, 62, 103, 65, 101, 84, 99, 99];
const PIPE = [124, 80.5, 118, 78, 122, 69, 148, 67, 170, 67, 178, 74];
const BELL = [0, 86, 0, 86, 0, 92, 0, 92];
const TIP = [0, 0, 0, 0, 0, 0];

function meter(g, x, y, value) {
  // eleven bars, lit from the middle towards the chosen sideband
  const pos = Math.round(((value - 49.5) / 49.5) * 5);
  for (let i = -5; i <= 5; i++) {
    const on = pos >= 0 ? i >= 0 && i <= pos : i <= 0 && i >= pos;
    g.line(x, y - i * 3.8, x + 10, y - i * 3.8, on ? g.enc(3) : g.pal.light, on ? 1.6 : 1.1);
  }
}

/** Read-out that lights up and grows while its encoder is being turned (h: 1 falling to 0). */
function readout(g, str, x, y, size, color, hot, h, align) {
  const o = { size: size * (1 + 0.1 * h), color, align };
  g.text(str, x, y, o);
  if (h > 0.01) { g.ctx.globalAlpha = h; o.color = hot; g.text(str, x, y, o); g.ctx.globalAlpha = 1; }
}

export default {
  draw(g, c) {
    const p = c.p, pal = g.pal, ctx = g.ctx, a = c.a, hl = c.hl, t = c.t || 0, dt = a.dt;
    const hz = shiftHz(p.freq), sec = loopSeconds(p.delay);
    const fb = unit(p.feedback / 99), fbE = c.ease('cw.fb', fb, 0.09), sb = c.ease('cw.sb', unit(p.sideband / 99), 0.09);
    // what she hears; the loop keeps ringing after it, longer with more feedback
    const lv = unit(c.mod === 'master' ? Math.max(a.level, a.out) : a.level);
    ring = lv > ring ? lv : ring * Math.exp(-dt / (0.12 + 1.6 * fb * fb));
    if (ring < 0.003) ring = 0;
    const act = unit(ring * 2.5);

    // wheel: spins up with the sound (or while the dial is turned) and coasts down
    spin += (0.09 * Math.sqrt(hz) * TAU * Math.max(act, hl[0]) - spin) * (1 - Math.exp(-dt / 0.3));
    wheel += spin * dt; if (wheel > TAU * 64) wheel -= TAU * 64;
    flow += dt * (4 + 22 * fb) * act; if (flow > 650) flow -= 650;
    gulp += dt * (14 + 30 * lv) * unit(lv * 4); if (gulp > 1000) gulp -= 1000;
    wobble += dt * TAU * (0.5 + 6 * unit(p.freq / 99)); if (wobble > TAU * 64) wobble -= TAU * 64;
    swing += dt * TAU * 0.8; if (swing > TAU * 64) swing -= TAU * 64;

    // every note rocks her on her feet; feedback keeps her swaying
    let sway = c.spring('cw.sw', a.kick * 5 * (0.4 + fb) + act * fb * 2.4 * Math.sin(swing), 1.7, 0.5 - 0.38 * fb);
    sway = sway > 6 ? 6 : sway < -6 ? -6 : sway;
    const sh = sway / 80;
    const wag = c.spring('cw.tl', sway * 1.6 + Math.sin(t * TAU * 0.21) * 1.1, 1.3, 0.25);
    const bell = c.spring('cw.bl', sway * 1.3, 2.3, 0.12);
    const ear = c.spring('cw.er', a.kick * 5, 5, 0.3);
    const open = c.ease('cw.mo', unit(lv * 3), 0.05);

    // left: frequency dial (blue) and delay (ochre)
    g.text('FREQ', 20, 18, { size: 7.5, color: g.enc(0, hl[0] > 0 ? 'encBright' : 'enc') });
    const dx = 40, dy = 54, a0 = Math.PI * 1.14, span = Math.PI * 0.72;
    for (let i = 0; i <= 8; i++) {
      const an = a0 + (span * i) / 8, cs = Math.cos(an), sn = Math.sin(an);
      g.line(dx + cs * 17, dy + sn * 17, dx + cs * 21, dy + sn * 21, pal.light, 1.3);
    }
    const na = a0 + span * c.spring('cw.fq', unit(p.freq / 99), 5, 0.6);
    g.line(dx, dy, dx + Math.cos(na) * 18, dy + Math.sin(na) * 18, g.enc(0, 'encBright'), 1.5 + 0.6 * hl[0]);
    g.circle(dx, dy, 2.2 + 0.8 * hl[0], g.enc(0, 'encBright'), { fill: true });
    readout(g, (hz < 10 ? hz.toFixed(1) : Math.round(hz)) + ' HZ', dx, dy + 10 + hl[0], 5.5 * (1 + 0.25 * hl[0]), g.enc(0), pal.white, hl[0], 'center');
    g.text('DELAY', 20, 88, { size: 7.5, color: g.enc(1, hl[1] > 0 ? 'encBright' : 'enc') });
    readout(g, String(Math.round(p.delay)), 18, 113, 22, pal.light, pal.white, hl[1]);

    // right: feedback (gray) and sideband (orange)
    g.text('FEEDBACK', 302, 18, { size: 7.5, color: hl[2] > 0 ? pal.light : pal.slate, align: 'right' });
    readout(g, String(Math.round(p.feedback)), 303, 42, 22, pal.light, pal.white, hl[2], 'right');
    g.text('SIDEBAND', 302, 88, { size: 7.5, color: g.enc(3, hl[3] > 0 ? 'encBright' : 'enc'), align: 'right' });
    meter(g, 292, 119, sb * 99);

    // grass leans with her
    for (let i = 0; i < GRASS.length; i += 2) g.line(GRASS[i], 139, GRASS[i] + sway * 0.25, 139 - GRASS[i + 1], pal.dark, 1.2);

    // the cow leans from her feet
    ctx.save();
    ctx.transform(1, 0, -sh, 1, sh * 135, 0);
    // far legs and far horn, then the outline
    curve(ctx, FAR_FRONT, pal.dark, 1.2);
    curve(ctx, FAR_HIND, pal.dark, 1.2);
    curve(ctx, FAR_HORN, pal.dark, 1.3);
    const line = pal.slate;
    curve(ctx, BACK, line, 1.4);
    HEAD[11] = 77 + open * 1.6;                 // the jaw drops as she calls
    curve(ctx, HEAD, line, 1.4);
    curve(ctx, CHEST, line, 1.4);
    curve(ctx, BELLY, line, 1.4);
    curve(ctx, RUMP, line, 1.4);
    curve(ctx, FRONT_LEG, line, 1.4);
    curve(ctx, HIND_LEG, line, 1.4);
    g.line(190, 105, 197, 99, line, 1.4);
    // udder
    g.arc(150, 109, 5, 0.2, Math.PI - 0.2, line, 1.2);
    g.line(148, 114, 148, 116, line, 1.2); g.line(152, 114, 152, 116, line, 1.2);
    // ear flicks at a hit; horn; the eye blinks now and then and widens at a hit
    EAR[3] = 47 - ear; EAR[5] = 51 - ear * 1.4; EAR[7] = 55 - ear * 0.6;
    curve(ctx, EAR, line, 1.2);
    curve(ctx, HORN, pal.light, 1.4);
    const b1 = t % 4.7, b2 = t % 11.3;
    if (b1 < 0.12 || (b2 > 5 && b2 < 5.11)) g.line(213.4, 56.3, 216.6, 56.3, pal.white, 1.1);
    else g.circle(215, 56, 1.4 + 0.7 * a.kick, pal.white, { fill: true });
    g.circle(227.5, 67.5, 0.9, line, { fill: true });
    g.line(230, 73, 224, 72.5, line, 1);
    if (open > 0.04) g.line(229.6, 73.2 + open * 3.2, 224, 72.5, line, 1);
    // tail
    const tx = 99 + wag * 2.2;
    TAIL[4] = 101 + wag * 0.8; TAIL[6] = tx;
    curve(ctx, TAIL, line, 1.3);
    g.line(tx, 99, tx - 1.8, 105, line, 1.3); g.line(tx, 99, tx + 1.8, 105, line, 1.3);
    // bell on a collar
    const bx = 205 - bell;
    g.line(206, 79, bx, 86, pal.light, 1);
    BELL[0] = bx - 2; BELL[2] = bx + 2; BELL[4] = bx + 3.5; BELL[6] = bx - 3.5;
    g.poly(BELL, g.enc(1), { closed: true, w: 1.2 });

    // throat: what she hears on its way in
    curve(ctx, THROAT, pal.purple, 2.2);
    if (lv > 0.01) {
      ctx.globalAlpha = unit(lv * 3); ctx.setLineDash(GULP); ctx.lineDashOffset = -gulp;
      curve(ctx, THROAT, pal.light, 1.1);
      ctx.setLineDash(SOLID); ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
    }
    // wheel: the frequency shifter
    const wx = 178, wy = 85, wr = 10;
    g.circle(wx, wy, wr, g.enc(0, hl[0] > 0 ? 'encBright' : 'enc'), { w: 1.4 });
    for (let k = 0; k < 3; k++) {
      const an = wheel + (k * TAU) / 3;
      g.line(wx, wy, wx + Math.cos(an) * (wr - 2.5), wy + Math.sin(an) * (wr - 2.5), k ? g.enc(0, 'encDim') : g.enc(0, 'encBright'), 1.2);
    }
    g.circle(wx + Math.cos(wheel) * (wr - 2.5), wy + Math.sin(wheel) * (wr - 2.5), 1.6, pal.white, { fill: true });
    // coil: the delay line, longer with every step
    const loops = c.ease('cw.lp', 2 + Math.round(unit(p.delay / 99) * 7), 0.1);
    const cx0 = 163, cx1 = 124, cy = 87, steps = Math.ceil(loops * 10);
    let ex = cx1, ey = cy - 6.5;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const s = i / steps, an = s * loops * TAU;
      ex = cx0 + (cx1 - cx0) * s + Math.sin(an) * 2.6; ey = cy - Math.cos(an) * 6.5;
      if (i) ctx.lineTo(ex, ey); else ctx.moveTo(ex, ey);
    }
    ctx.strokeStyle = g.enc(1, hl[1] > 0 ? 'encBright' : 'enc'); ctx.lineWidth = 1.2; ctx.stroke();
    g.line(wx - wr, wy, cx0, cy - 6.5, g.enc(1), 1.2);
    // every note sends a pulse down the coil, once per repeat, fainter each time round
    const period = sec < 0.25 ? 0.25 : sec;
    if (a.hit < 12) {
      const hp = a.hit / period, rep = Math.floor(hp), al = rep ? Math.pow(fb, rep) : 1;
      if (al > 0.05) {
        ctx.globalAlpha = al;
        g.circle(cx0 + (cx1 - cx0) * (hp - rep), cy + 9.5, 1.3 + 0.9 * a.kick, g.enc(1, 'encBright'), { fill: true });
        ctx.globalAlpha = 1;
      }
    }
    // return pipe: the feedback, flowing while the loop rings
    PIPE[0] = ex; PIPE[1] = ey;
    const live = fb > 0.01 ? (hl[2] > 0 ? pal.white : pal.light) : pal.dark;
    ctx.setLineDash(DASH); ctx.lineDashOffset = -flow;
    curve(ctx, PIPE, live, 0.9 + fbE * 1.4);
    ctx.setLineDash(SOLID); ctx.lineDashOffset = 0;
    TIP[0] = wx - 4.5; TIP[1] = wy - wr - 4; TIP[2] = wx; TIP[3] = wy - wr - 0.5; TIP[4] = wx + 0.5; TIP[5] = wy - wr - 6;
    g.poly(TIP, live, { w: 1.2 });
    ctx.restore();

    // moos: each one leaves her mouth as loud as the sound was then and drifts up (upper sideband)
    // and / or down (lower sideband); the row snakes at the shift rate
    const gap = sec < 0.16 ? 0.16 : sec > 0.6 ? 0.6 : sec;
    mooPh += dt / gap;
    if (mooPh >= 1) {
      mooPh -= Math.floor(mooPh);
      for (let k = K; k > 0; k--) AMP[k] = AMP[k - 1];
      AMP[0] = 0;
    }
    const src = Math.max(unit(ring * 1.8), 0.7 * hl[3], 0.5 * hl[0]);
    if (src > AMP[0]) AMP[0] = src;
    const step = 2.5 + Math.min(4, Math.sqrt(hz) * 0.5), mx = 233 + sway * 0.8;
    ctx.strokeStyle = g.enc(3); ctx.lineWidth = 1.4;
    for (let side = 0; side < 2; side++) {
      const amt = side ? sb : 1 - sb;
      if (amt < 0.04) continue;
      for (let k = 0; k < K; k++) {
        if (AMP[k] < 0.02) continue;
        const n = k + mooPh, rad = 5 + n * 5.5, rip = 0.9 * (n < 1 ? n : 1);
        const off = (side ? -1 : 1) * n * step + Math.sin(wobble - n * 1.5) * (0.4 + n * 0.6);
        ctx.globalAlpha = amt * AMP[k] * Math.max(0, 1 - n / (K + 0.2)) * (n < 0.3 ? 0.4 + n * 2 : 1);
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const an = -0.6 + 0.12 * i, r = rad + Math.sin(an * 7 + wobble + k) * rip * Math.sin(Math.PI * i * 0.1);
          if (i) ctx.lineTo(mx + Math.cos(an) * r, 71 + off + Math.sin(an) * r); else ctx.moveTo(mx + Math.cos(an) * r, 71 + off + Math.sin(an) * r);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  },
};
