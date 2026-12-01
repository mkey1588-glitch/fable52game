// 天师摇人 V3 · Canvas 2D 渲染层（含八卦阵位铭文与流派羁绊连线）
import { sprite, white, put, KAI, HEI } from './art.js';
import {
  FW, FH, COLS, ROWS, CW, CH, GX, BAR, GY, KEYS, SYM, ROW_ROLES, getActiveBonds,
} from './data.js';
import { canMerge, slotPos } from './simulation.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TRI = [7, 3, 5, 1, 6, 2, 4, 0];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function grad(c, x0, y0, x1, y1, st) {
  const gd = c.createLinearGradient(x0, y0, x1, y1);
  st.forEach((s, i) => gd.addColorStop(i / (st.length - 1), s));
  return gd;
}

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createRenderer(cv) {
  const g = cv.getContext('2d');
  let L = null;
  let bgc = null;

  function paintBg() {
    const { dpr, f, m, s, ox, oy, reel, P } = L;
    bgc = document.createElement('canvas');
    bgc.width = cv.width;
    bgc.height = cv.height;
    const b = bgc.getContext('2d');
    b.scale(dpr, dpr);
    const rd = seeded(42);

    /* 战场背景 */
    b.save();
    b.beginPath();
    b.rect(f.x, f.y, f.w, f.h);
    b.clip();
    const hz = oy + 100 * s;
    b.fillStyle = grad(b, 0, f.y, 0, hz, ['#07061c', '#1c1442', '#4a245a']);
    b.fillRect(f.x, f.y, f.w, hz - f.y);
    for (let i = 0; i < 70; i++) {
      b.fillStyle = `rgba(255,255,255,${0.2 + rd() * 0.6})`;
      b.fillRect(f.x + rd() * f.w, f.y + rd() * (hz - f.y) * 0.8, 1.2, 1.2);
    }
    const mx = ox + 470 * s;
    const my = Math.max(f.y + 66, hz - 60 * s);
    const mr = 16 + 12 * s;
    let gd = b.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 5);
    gd.addColorStop(0, 'rgba(255,240,200,.5)');
    gd.addColorStop(0.3, 'rgba(255,170,150,.14)');
    gd.addColorStop(1, 'rgba(255,150,150,0)');
    b.fillStyle = gd;
    b.fillRect(f.x, f.y, f.w, hz);
    b.fillStyle = '#fff3d2';
    b.beginPath();
    b.arc(mx, my, mr, 0, TAU);
    b.fill();
    b.fillStyle = 'rgba(200,170,130,.35)';
    b.beginPath();
    b.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.22, 0, TAU);
    b.arc(mx + mr * 0.25, my + mr * 0.3, mr * 0.16, 0, TAU);
    b.fill();

    for (const [amp, col, off] of [[46, '#24183f', 0], [30, '#191230', 37]]) {
      b.fillStyle = col;
      b.beginPath();
      b.moveTo(f.x, hz);
      for (let x = f.x; x <= f.x + f.w + 20; x += 20) {
        b.lineTo(x, hz - (Math.sin(x * 0.013 + off) * 0.5 + Math.sin(x * 0.031 + off * 2) * 0.3 + 0.8) * amp * s - 6);
      }
      b.lineTo(f.x + f.w, hz);
      b.fill();
    }

    b.fillStyle = grad(b, 0, hz, 0, f.y + f.h, ['#2c2647', '#1d1b33', '#10101e']);
    b.fillRect(f.x, hz, f.w, f.y + f.h - hz);
    const ts = 75 * s;
    for (let y = hz, row = 0; y < f.y + f.h; y += ts * 0.8, row++) {
      for (let x = ox - Math.ceil((ox - f.x) / ts + 1) * ts + (row % 2 ? ts / 2 : 0); x < f.x + f.w; x += ts) {
        b.fillStyle = `rgba(${rd() > 0.5 ? '150,140,220' : '0,0,0'},${0.02 + rd() * 0.06})`;
        b.fillRect(x + 1, y + 1, ts - 2, ts * 0.8 - 2);
        b.strokeStyle = 'rgba(0,0,0,.28)';
        b.lineWidth = 1;
        b.strokeRect(x + 0.5, y + 0.5, ts, ts * 0.8);
      }
    }
    gd = b.createRadialGradient(ox + 300 * s, oy + 400 * s, 20, ox + 300 * s, oy + 400 * s, 420 * s);
    gd.addColorStop(0, 'rgba(130,120,230,.16)');
    gd.addColorStop(1, 'rgba(130,120,230,0)');
    b.fillStyle = gd;
    b.fillRect(f.x, hz, f.w, f.h);

    b.save();
    b.translate(ox, oy);
    b.scale(s, s);
    const ext = (ox - f.x) / s;
    for (let k = 0; k < 14 && ext > 40; k++) {
      for (const sd of [-1, 1]) {
        const x = sd < 0 ? -30 - rd() * (ext - 30) : FW + 30 + rd() * (ext - 30);
        const y = 170 + rd() * 600;
        const h = 40 + rd() * 24;
        if (rd() < 0.6) {
          b.fillStyle = 'rgba(0,0,0,.35)';
          b.beginPath();
          b.ellipse(x, y + 4, 26, 8, 0, 0, TAU);
          b.fill();
          rr(b, x - 18, y - h, 36, h, 16);
          b.fillStyle = grad(b, x - 18, 0, x + 18, 0, ['#6a6a86', '#4a4a64', '#2e2e44']);
          b.fill();
          b.strokeStyle = '#15121f';
          b.lineWidth = 2.5;
          b.stroke();
          b.fillStyle = 'rgba(20,16,30,.7)';
          b.fillRect(x - 3, y - h + 14, 6, h - 24);
        } else {
          b.strokeStyle = '#3a4a3a';
          b.lineWidth = 2;
          for (let j = -2; j <= 2; j++) {
            b.beginPath();
            b.moveTo(x, y);
            b.quadraticCurveTo(x + j * 4, y - 14, x + j * 9, y - 22 - rd() * 8);
            b.stroke();
          }
        }
      }
    }

    // 鬼门关牌坊
    for (const x of [26, 574]) {
      b.fillStyle = 'rgba(0,0,0,.4)';
      b.beginPath();
      b.ellipse(x, 168, 30, 9, 0, 0, TAU);
      b.fill();
      b.fillStyle = grad(b, x - 14, 0, x + 14, 0, ['#7a0f1a', '#d0283a', '#6a0b14']);
      b.fillRect(x - 14, 40, 28, 124);
      b.strokeStyle = '#1a0810';
      b.lineWidth = 3;
      b.strokeRect(x - 14, 40, 28, 124);
      b.fillStyle = '#4a4a64';
      rr(b, x - 20, 156, 40, 14, 4);
      b.fill();
      b.stroke();
      b.fillStyle = '#ffd24a';
      b.fillRect(x - 14, 60, 28, 4);
      b.fillRect(x - 14, 140, 28, 4);
    }
    b.fillStyle = grad(b, 0, 26, 0, 58, ['#2a1a2e', '#120a16']);
    b.beginPath();
    b.moveTo(-34, 30);
    b.quadraticCurveTo(-10, 40, 10, 26);
    b.lineTo(590, 26);
    b.quadraticCurveTo(610, 40, 634, 30);
    b.lineTo(606, 58);
    b.lineTo(-6, 58);
    b.closePath();
    b.fill();
    b.strokeStyle = '#0a060c';
    b.lineWidth = 3;
    b.stroke();

    b.fillStyle = grad(b, 0, 2, 0, 30, ['#3a2440', '#1a0f1e']);
    b.beginPath();
    b.moveTo(-60, 6);
    b.quadraticCurveTo(-20, 22, 20, 4);
    b.lineTo(580, 4);
    b.quadraticCurveTo(620, 22, 660, 6);
    b.lineTo(620, 30);
    b.lineTo(-20, 30);
    b.closePath();
    b.fill();
    b.stroke();

    b.strokeStyle = '#ffd24a';
    b.lineWidth = 2;
    b.beginPath();
    b.moveTo(-8, 56);
    b.lineTo(608, 56);
    b.stroke();
    for (let x = 10; x < 600; x += 22) {
      b.fillStyle = 'rgba(255,210,74,.5)';
      b.beginPath();
      b.arc(x, 31, 3, 0, TAU);
      b.fill();
    }
    rr(b, 232, 62, 136, 44, 4);
    b.fillStyle = '#0c1030';
    b.fill();
    b.strokeStyle = '#ffd24a';
    b.lineWidth = 3;
    b.stroke();
    b.font = `bold 30px ${KAI}`;
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    b.fillStyle = '#ffd24a';
    b.fillText('鬼门关', 300, 85);

    // 4×3 八卦阵地石板与三排阵位铭文
    for (let i = 0; i < COLS * ROWS; i++) {
      const row = Math.floor(i / COLS);
      const role = ROW_ROLES[row];
      const x = GX + (i % COLS) * CW;
      const y = GY + row * CH;
      rr(b, x + 4, y + 4, CW - 8, CH - 8, 10);
      b.fillStyle = grad(b, 0, y, 0, y + CH, ['#3a3560', '#232040']);
      b.fill();
      b.strokeStyle = role ? role.col + '55' : 'rgba(125,240,255,.3)';
      b.lineWidth = 1.5;
      b.stroke();
      b.strokeStyle = 'rgba(125,240,255,.1)';
      b.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU + Math.PI / 8;
        b.lineTo(x + CW / 2 + Math.cos(a) * 30, y + CH / 2 + Math.sin(a) * 30);
      }
      b.closePath();
      b.stroke();
    }
    for (const role of ROW_ROLES) {
      const ry = GY + role.row * CH + CH / 2;
      b.save();
      b.font = `bold 13px ${HEI}`;
      b.textAlign = 'center';
      b.textBaseline = 'middle';
      b.fillStyle = role.col + 'aa';
      b.fillText(role.short[0], 20, ry - 9);
      b.fillText(role.short[1], 20, ry + 9);
      b.restore();
    }

    // 结界柱与红绳
    b.strokeStyle = '#5a0a14';
    b.lineWidth = 7;
    b.beginPath();
    b.moveTo(-ext, BAR);
    b.lineTo(FW + ext, BAR);
    b.stroke();
    b.strokeStyle = '#e02437';
    b.lineWidth = 4;
    b.setLineDash([10, 5]);
    b.beginPath();
    b.moveTo(-ext, BAR);
    b.lineTo(FW + ext, BAR);
    b.stroke();
    b.setLineDash([]);
    for (const x of [10, 590]) {
      b.fillStyle = grad(b, x - 9, 0, x + 9, 0, ['#5a3a1a', '#9a6a30', '#4a2c12']);
      b.fillRect(x - 9, BAR - 46, 18, 76);
      b.strokeStyle = '#1a0f08';
      b.lineWidth = 2.5;
      b.strokeRect(x - 9, BAR - 46, 18, 76);
      b.fillStyle = '#ffd24a';
      b.beginPath();
      b.arc(x, BAR - 50, 9, 0, TAU);
      b.fill();
      b.stroke();
    }
    b.restore();
    b.restore();

    /* 八卦功德机机箱 */
    b.save();
    b.beginPath();
    b.rect(m.x, m.y, m.w, m.h);
    b.clip();
    b.fillStyle = grad(b, m.x, m.y, m.x + (P ? 0 : m.w), m.y + m.h, ['#5a1020', '#300a16', '#16040a']);
    b.fillRect(m.x, m.y, m.w, m.h);
    b.strokeStyle = 'rgba(255,210,74,.055)';
    b.lineWidth = 1;
    for (let k = -m.h; k < m.w + m.h; k += 20) {
      b.beginPath();
      b.moveTo(m.x + k, m.y);
      b.lineTo(m.x + k + m.h, m.y + m.h);
      b.moveTo(m.x + k + m.h, m.y);
      b.lineTo(m.x + k, m.y + m.h);
      b.stroke();
    }
    b.fillStyle = grad(b, 0, 0, P ? 0 : 6, P ? 6 : 0, ['#fff3b0', '#e39a17', '#7a4a08']);
    if (P) b.fillRect(m.x, m.y, m.w, 5);
    else b.fillRect(m.x, m.y, 5, m.h);

    const pw = P ? Math.min(200, reel.R) : reel.R;
    const ph = P ? 26 : 36;
    const pxx = P ? reel.x + (reel.R - pw) / 2 : reel.x;
    const pyy = P ? m.y + 8 : 12;
    rr(b, pxx, pyy, pw, ph, 5);
    b.fillStyle = '#12060c';
    b.fill();
    b.strokeStyle = '#ffd24a';
    b.lineWidth = 2;
    b.stroke();
    b.font = `bold ${P ? 17 : 24}px ${KAI}`;
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    b.fillStyle = grad(b, 0, pyy, 0, pyy + ph, ['#fff3b0', '#ffc933']);
    b.fillText('八 卦 功 德 机', pxx + pw / 2, pyy + ph / 2 + 1);

    const fr = 9;
    rr(b, reel.x - fr, reel.y - fr, reel.R + fr * 2, reel.R + fr * 2, 12);
    b.fillStyle = grad(b, reel.x, reel.y, reel.x + reel.R, reel.y + reel.R, ['#fff3b0', '#e39a17', '#8a5208', '#ffd24a']);
    b.fill();
    b.strokeStyle = '#2a1204';
    b.lineWidth = 2;
    b.stroke();
    rr(b, reel.x - 3, reel.y - 3, reel.R + 6, reel.R + 6, 8);
    b.fillStyle = '#07050f';
    b.fill();
    for (let i = 0; i < 9; i++) {
      const x = reel.x + (i % 3) * reel.cs;
      const y = reel.y + Math.floor(i / 3) * reel.cs;
      rr(b, x + 3, y + 3, reel.cs - 6, reel.cs - 6, 8);
      gd = b.createRadialGradient(x + reel.cs / 2, y + reel.cs * 0.4, 4, x + reel.cs / 2, y + reel.cs / 2, reel.cs * 0.7);
      gd.addColorStop(0, '#34306a');
      gd.addColorStop(1, '#0e0c22');
      b.fillStyle = gd;
      b.fill();
      b.strokeStyle = 'rgba(255,210,74,.4)';
      b.lineWidth = 1.5;
      b.stroke();
    }
    for (const [cx, cy] of [[-fr, -fr], [reel.R + fr, -fr], [-fr, reel.R + fr], [reel.R + fr, reel.R + fr]]) {
      b.fillStyle = '#fff3b0';
      b.beginPath();
      b.arc(reel.x + cx + (cx < 0 ? 8 : -8), reel.y + cy + (cy < 0 ? 8 : -8), 3, 0, TAU);
      b.fill();
    }
    b.restore();
  }

  function layout() {
    const W = innerWidth;
    const H = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const P = W < H * 1.05;
    const top = 44;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);

    let f;
    let m;
    let reel;
    if (P) {
      const mh = Math.round(clamp(H * 0.37, 256, 350));
      f = { x: 0, y: 0, w: W, h: H - mh };
      m = { x: 0, y: H - mh, w: W, h: mh };
      const Rr = Math.min(mh - 60, W - 144);
      reel = { x: 12, y: m.y + 46, R: Rr };
    } else {
      const mw = Math.round(clamp(W * 0.36, 336, 460));
      f = { x: 0, y: 0, w: W - mw, h: H };
      m = { x: W - mw, y: 0, w: mw, h: H };
      const Rr = Math.min(mw - 52, H - 365);
      reel = { x: m.x + (mw - Rr) / 2, y: 98, R: Rr };
    }

    reel.cs = reel.R / 3;
    const s = Math.min(f.w / FW, (f.h - top - 4) / FH);
    L = { W, H, dpr, P, f, m, reel, s, ox: f.x + (f.w - FW * s) / 2, oy: f.y + f.h - FH * s - 2, top };
    paintBg();
    return L;
  }

  const cellPos = (i) => ({
    x: L.reel.x + ((i % 3) + 0.5) * L.reel.cs,
    y: L.reel.y + (Math.floor(i / 3) + 0.5) * L.reel.cs,
  });

  const toField = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left - L.ox) / L.s, y: (e.clientY - r.top - L.oy) / L.s };
  };

  function drawUnit(u, x, y, t, i, q) {
    const base = 33 + u.layers * 1.6;
    const sc = Math.max(0.05, u.pop) * (1 + u.fire * 0.16);
    const bob = Math.sin(t * 2.2 + i * 1.7) * 2.5;
    const yy = y - 6 + bob - u.fire * 5;
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.beginPath();
    g.ellipse(x, y + 30, 26, 7, 0, 0, TAU);
    g.fill();

    if (u.awake) {
      g.save();
      g.translate(x, yy);
      g.globalCompositeOperation = 'lighter';
      const gd = g.createRadialGradient(0, 0, 8, 0, 0, 58);
      gd.addColorStop(0, 'rgba(255,220,110,.5)');
      gd.addColorStop(1, 'rgba(255,200,60,0)');
      g.fillStyle = gd;
      g.fillRect(-60, -60, 120, 120);
      g.globalCompositeOperation = 'source-over';
      g.rotate(t * 1.6);
      g.strokeStyle = '#ffd24a';
      g.lineWidth = 2.5;
      g.setLineDash([10, 7]);
      g.beginPath();
      g.arc(0, 0, 44, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      g.rotate(-t * 3.2);
      for (let k = 0; k < 3; k++) {
        g.rotate(TAU / 3);
        g.fillStyle = '#fff3b0';
        g.beginPath();
        g.arc(44, 0, 3.4, 0, TAU);
        g.fill();
      }
      g.restore();
    }

    const rot = u.type === 'sword'
      ? Math.sin(t * 3 + i) * 0.1 - u.fire * 0.5
      : u.type === 'cat' || u.type === 'bell'
        ? Math.sin(t * (u.type === 'bell' ? 4.5 : 2.4) + i) * (0.07 + u.fire * 0.25)
        : u.type === 'thunder' || u.type === 'brush'
          ? Math.sin(t * 4 + i) * 0.06
          : 0;

    put(g, sprite(u.type, base * q, true), x, yy, base * sc, rot);

    if (u.silence > 0) {
      g.save();
      g.strokeStyle = '#c09bff';
      g.lineWidth = 3;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.arc(x, yy, 34, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      g.font = `900 13px ${HEI}`;
      g.textAlign = 'center';
      g.fillStyle = '#e5d0ff';
      g.fillText(`默 ${Math.ceil(u.silence)}s`, x, yy - 32);
      g.restore();
    }

    if (u.layers > 0) {
      const n = u.layers;
      const w = 10;
      for (let k = 0; k < n; k++) {
        const sx = x - ((n - 1) * w) / 2 + k * w;
        const sy = y + 36;
        g.fillStyle = u.awake ? '#ffd24a' : '#7df0ff';
        g.strokeStyle = '#160c1a';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(sx, sy - 5.5);
        g.lineTo(sx + 4.5, sy);
        g.lineTo(sx, sy + 5.5);
        g.lineTo(sx - 4.5, sy);
        g.closePath();
        g.fill();
        g.stroke();
      }
    }
  }

  function drawEnemy(S, e, t, q) {
    const d = e.def;
    const px = e.r * 1.3;
    let x = e.x;
    let y = e.y;
    let rot = 0;
    let sx = 1;
    let sy = 1;
    let al = 1;
    let sh = 1;

    if (d.hop) {
      const h = Math.abs(Math.sin((S.time * d.hop + e.seed) * Math.PI));
      y -= h * (d.final ? 12 : 16);
      sy = 1 - (1 - h) * 0.1;
      sx = 1 + (1 - h) * 0.06;
      sh = 1 - h * 0.35;
    } else if (e.type === 'ghost') {
      y += Math.sin(t * 3 + e.seed) * 5;
      sx = 1 + Math.sin(t * 5 + e.seed) * 0.05;
      al = 0.86 + Math.sin(t * 4 + e.seed) * 0.1;
    } else if (e.type === 'paper') {
      rot = Math.sin(t * 9 + e.seed) * 0.16;
      y -= Math.abs(Math.sin(t * 9 + e.seed)) * 5;
    } else if (e.type === 'flyer') {
      rot = Math.cos(S.time * 2.6 + e.sway) * 0.22;
      y += Math.sin(t * 6 + e.seed) * 4;
    } else if (e.type === 'bride') {
      sx = 1 + Math.sin(t * 2.4) * 0.04;
      rot = Math.sin(t * 1.6) * 0.04;
      y += Math.sin(t * 2) * 4;
    } else if (e.type === 'wuchang' || e.type === 'heiwuchang') {
      rot = Math.sin(t * 2.2 + e.seed) * 0.07;
    }

    g.fillStyle = 'rgba(0,0,0,.38)';
    g.beginPath();
    g.ellipse(e.x, e.y + e.r * 0.95, e.r * 0.85 * sh, e.r * 0.26 * sh, 0, 0, TAU);
    g.fill();

    if (e.isBoss || e.enraged) {
      const gd = g.createRadialGradient(e.x, y, e.r * 0.3, e.x, y, e.r * 2.2);
      gd.addColorStop(0, d.final || e.enraged ? 'rgba(255,110,20,.45)' : 'rgba(255,40,90,.34)');
      gd.addColorStop(1, 'rgba(255,60,40,0)');
      g.fillStyle = gd;
      g.fillRect(e.x - e.r * 2.3, y - e.r * 2.3, e.r * 4.6, e.r * 4.6);
    }

    g.globalAlpha = al;
    put(g, sprite(e.type, px * q), x, y, px, rot, sx, sy);
    g.globalAlpha = 1;
    if (e.flash > 0) {
      g.globalAlpha = 0.75;
      put(g, white(e.type, px * q), x, y, px, rot, sx, sy);
      g.globalAlpha = 1;
    }
    if (e.slow > 0) {
      g.fillStyle = 'rgba(240,255,220,.9)';
      for (let k = 0; k < 5; k++) {
        const a = k * 1.3 + e.seed;
        g.beginPath();
        g.ellipse(e.x + Math.cos(a) * e.r * 0.55, e.y + e.r * 0.6 + Math.sin(a * 2) * 5, 5, 2.6, a, 0, TAU);
        g.fill();
      }
    }
    if (e.stun > 0) {
      g.strokeStyle = '#ffbe55';
      g.lineWidth = 2.5;
      for (let k = 0; k < 3; k++) {
        const a = t * 6 + (k * TAU) / 3;
        g.beginPath();
        g.arc(e.x + Math.cos(a) * 18, e.y - e.r - 12 + Math.sin(a) * 5, 3, 0, TAU);
        g.stroke();
      }
    }
    if (e.vulnT > 0) {
      g.strokeStyle = 'rgba(255,159,46,.75)';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(e.x, e.y, e.r * 0.92, 0, TAU);
      g.stroke();
    }
    if (e.hp < e.max || e.isBoss || d.elite) {
      const bw = d.final ? 110 : e.isBoss ? 78 : d.elite ? 60 : 38;
      const bh = e.isBoss ? 7 : 5;
      const by = e.y - e.r * 1.35 - (d.hop ? 14 : 4) - (e.type === 'wuchang' || e.type === 'heiwuchang' || e.type === 'flyer' ? 8 : 0);
      g.fillStyle = 'rgba(0,0,0,.75)';
      g.fillRect(e.x - bw / 2 - 1, by - 1, bw + 2, bh + 2);
      g.fillStyle = e.isBoss ? '#ff3b5c' : d.elite ? '#c9a0ff' : '#ffd24a';
      g.fillRect(e.x - bw / 2, by, bw * clamp(e.hp / e.max, 0, 1), bh);
      if (e.isBoss || d.elite) {
        g.font = `900 13px ${HEI}`;
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.lineWidth = 3;
        g.strokeStyle = '#000';
        const label = e.twinShield ? `${d.name}·阴阳盾` : e.enraged ? `${d.name}·狂怒` : d.name;
        g.strokeText(label, e.x, by - 3);
        g.fillStyle = e.enraged ? '#ff9a9a' : '#ffe9a0';
        g.fillText(label, e.x, by - 3);
      }
    }
  }

  function drawField(S, state, t, hoverSlot) {
    const { s, ox, oy, dpr, f } = L;
    const q = s * dpr;
    const R = Math.random;
    g.save();
    g.beginPath();
    g.rect(f.x, f.y, f.w, f.h);
    g.clip();
    g.translate(ox + (S.shake ? (R() - 0.5) * S.shake : 0), oy + (S.shake ? (R() - 0.5) * S.shake : 0));
    g.scale(s, s);

    // 地上转动的八卦
    g.save();
    g.translate(300, 330);
    g.rotate(t * 0.12);
    g.strokeStyle = 'rgba(125,240,255,.13)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, 215, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 120, 0, TAU);
    g.stroke();
    for (let k = 0; k < 8; k++) {
      g.save();
      g.rotate((k / 8) * TAU);
      for (let j = 0; j < 3; j++) {
        const y = -150 - j * 17;
        g.fillStyle = 'rgba(125,240,255,.16)';
        if ((TRI[k] >> j) & 1) g.fillRect(-34, y, 68, 9);
        else {
          g.fillRect(-34, y, 28, 9);
          g.fillRect(6, y, 28, 9);
        }
      }
      g.restore();
    }
    g.fillStyle = 'rgba(125,240,255,.07)';
    g.beginPath();
    g.arc(0, 0, 70, -Math.PI / 2, Math.PI / 2);
    g.arc(0, 35, 35, Math.PI / 2, -Math.PI / 2, true);
    g.arc(0, -35, 35, Math.PI / 2, -Math.PI / 2);
    g.fill();
    g.restore();

    const hasFog = S.affixes && S.affixes.includes('fog');
    for (let k = 0; k < (hasFog ? 8 : 5); k++) {
      const x = ((k * 173 + t * (8 + k * 3)) % (FW + 300)) - 150;
      const y = 140 + k * 85 + Math.sin(t * 0.3 + k) * 20;
      const gd = g.createRadialGradient(x, y, 10, x, y, hasFog ? 180 : 150);
      gd.addColorStop(0, hasFog ? 'rgba(170,110,255,.13)' : 'rgba(190,200,255,.055)');
      gd.addColorStop(1, 'rgba(190,200,255,0)');
      g.fillStyle = gd;
      g.fillRect(x - 180, y - 180, 360, 360);
    }

    for (const x of [72, 528]) {
      const sw = Math.sin(t * 1.4 + x) * 3;
      const fl = 0.8 + Math.sin(t * 9 + x) * 0.08;
      g.strokeStyle = '#1a0810';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, 58);
      g.lineTo(x + sw, 84);
      g.stroke();
      const gd = g.createRadialGradient(x + sw, 104, 4, x + sw, 104, 70);
      gd.addColorStop(0, `rgba(255,120,60,${0.4 * fl})`);
      gd.addColorStop(1, 'rgba(255,90,40,0)');
      g.fillStyle = gd;
      g.fillRect(x - 70, 34, 140, 140);
      g.fillStyle = '#e02437';
      g.beginPath();
      g.ellipse(x + sw, 104, 17, 21, 0, 0, TAU);
      g.fill();
      g.strokeStyle = '#5a0a14';
      g.stroke();
      g.fillStyle = '#ffd24a';
      g.fillRect(x + sw - 9, 81, 18, 5);
      g.fillRect(x + sw - 9, 122, 18, 5);
      g.fillStyle = `rgba(255,240,170,${0.6 * fl})`;
      g.beginPath();
      g.ellipse(x + sw, 104, 7, 12, 0, 0, TAU);
      g.fill();
    }

    // 结界
    const hp = clamp(S.hp / S.maxHp, 0, 1);
    const bc = hp < 0.35 ? '255,70,70' : '90,235,255';
    const pulse = 0.55 + Math.sin(t * 3) * 0.12 + S.hurt * 0.5;
    const gd = g.createLinearGradient(0, BAR - 70, 0, BAR + 6);
    gd.addColorStop(0, `rgba(${bc},0)`);
    gd.addColorStop(1, `rgba(${bc},${0.3 * pulse})`);
    g.fillStyle = gd;
    g.fillRect(-400, BAR - 70, FW + 800, 76);
    g.strokeStyle = `rgba(${bc},${0.5 + pulse * 0.4})`;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-400, BAR - 5);
    g.lineTo(FW + 400, BAR - 5);
    g.stroke();
    const nT = Math.ceil(hp * 9);
    for (let k = 0; k < 9; k++) {
      if (k < nT) put(g, sprite('talisman', 13 * q), 46 + k * 63.5, BAR + 14, 13, Math.sin(t * 2 + k) * 0.12);
    }

    // 朱砂结界
    for (const z of S.zones) {
      const fade = Math.min(1, (z.max - z.life) * 2.5);
      g.save();
      g.globalAlpha = fade * (z.awake ? 0.88 : 0.72);
      const zgd = g.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.rad);
      zgd.addColorStop(0, 'rgba(255, 70, 105, .36)');
      zgd.addColorStop(0.7, 'rgba(220, 30, 60, .18)');
      zgd.addColorStop(1, 'rgba(255, 60, 80, 0)');
      g.fillStyle = zgd;
      g.beginPath();
      g.arc(z.x, z.y, z.rad, 0, TAU);
      g.fill();
      g.strokeStyle = z.awake ? '#ff9db0' : '#ff4769';
      g.lineWidth = z.awake ? 3 : 2;
      g.setLineDash([12, 6]);
      g.beginPath();
      g.arc(z.x, z.y, z.rad * 0.94, t * 1.4, t * 1.4 + TAU);
      g.stroke();
      g.setLineDash([]);
      g.restore();
    }

    // 羁绊激活连线
    if (state === 'play') {
      const bonds = getActiveBonds(S);
      for (const b of bonds) {
        const i0 = S.units.findIndex((u) => u && u.type === b.pair[0]);
        const i1 = S.units.findIndex((u) => u && u.type === b.pair[1]);
        if (i0 >= 0 && i1 >= 0) {
          const p0 = slotPos(i0);
          const p1 = slotPos(i1);
          g.save();
          g.globalAlpha = 0.35 + Math.sin(t * 5) * 0.12;
          g.strokeStyle = b.col;
          g.lineWidth = 2.5;
          g.setLineDash([8, 6]);
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1.x, p1.y);
          g.stroke();
          g.setLineDash([]);
          g.restore();
        }
      }
    }

    // 高亮可选、可炼化、悬停格位
    const src = S.drag >= 0 ? S.drag : S.sel;
    if (state === 'play') {
      for (let i = 0; i < S.units.length; i++) {
        const x = GX + (i % COLS) * CW;
        const y = GY + Math.floor(i / COLS) * CH;
        if (i === S.sel) {
          rr(g, x + 4, y + 4, CW - 8, CH - 8, 10);
          g.strokeStyle = '#ffd24a';
          g.lineWidth = 3;
          g.stroke();
          g.fillStyle = 'rgba(255,210,74,.14)';
          g.fill();
        } else if (src >= 0 && canMerge(S.units[src], S.units[i])) {
          rr(g, x + 4, y + 4, CW - 8, CH - 8, 10);
          g.strokeStyle = `rgba(125,255,170,${0.6 + Math.sin(t * 8) * 0.3})`;
          g.lineWidth = 3;
          g.stroke();
          g.fillStyle = 'rgba(125,255,170,.1)';
          g.fill();
        } else if (i === hoverSlot && S.units[i]) {
          rr(g, x + 4, y + 4, CW - 8, CH - 8, 10);
          g.strokeStyle = 'rgba(125,240,255,.65)';
          g.lineWidth = 2;
          g.stroke();
        }
      }
    }

    for (const d of S.decals) {
      const k = d.t / d.max;
      if (d.kind === 'stamp') {
        g.globalAlpha = (1 - k) * 0.85;
        put(g, sprite('stamp', d.r * 0.55 * q), d.x, d.y, d.r * 0.55 * (1.25 - Math.min(1, k * 6) * 0.25));
        g.globalAlpha = 1;
      } else if (d.kind === 'bell') {
        g.save();
        g.globalAlpha = (1 - k) * 0.7;
        g.strokeStyle = '#ffd46a';
        g.lineWidth = 4 * (1 - k);
        for (const sgn of [-1, 1]) {
          g.beginPath();
          g.arc(d.x, d.y, d.r * (0.25 + k * 0.75), sgn > 0 ? -0.8 : Math.PI - 0.8, sgn > 0 ? 0.8 : Math.PI + 0.8);
          g.stroke();
        }
        g.restore();
      } else {
        g.save();
        g.translate(d.x, d.y);
        g.rotate(d.rot);
        g.globalAlpha = 1 - k;
        g.strokeStyle = '#fff3b0';
        g.lineWidth = 16 * (1 - k);
        g.beginPath();
        g.arc(0, 0, 100, -1 + k * 2, 0.6 + k * 2);
        g.stroke();
        g.strokeStyle = '#ffb020';
        g.lineWidth = 6;
        g.beginPath();
        g.arc(0, 0, 116, -1.2 + k * 2, 0.4 + k * 2);
        g.stroke();
        g.restore();
        g.globalAlpha = 1;
      }
    }

    for (const p of S.pending) {
      const k = 1 - p.t / 0.2;
      put(g, sprite('seal', 40 * q, true), p.x, p.y - 260 * (1 - k) - 20, 40);
    }

    for (let i = 0; i < S.units.length; i++) {
      const u = S.units[i];
      if (!u || i === S.drag) continue;
      const p = slotPos(i);
      drawUnit(u, p.x, p.y, t, i, q);
    }

    const es = S.enemies.slice().sort((a, b) => a.y - b.y);
    for (const c of S.corpses) {
      const k = c.t / 0.45;
      g.globalAlpha = (1 - k) * 0.8;
      put(g, white(c.type, c.r * 1.3 * q), c.x, c.y - k * 30, c.r * 1.3, 0, 1 + k * 0.3, 1 - k * 0.5);
      g.globalAlpha = 1;
    }
    for (const e of es) drawEnemy(S, e, t, q);

    for (const bm of S.beams) {
      const a = 1 - bm.life / bm.max;
      g.save();
      g.lineCap = 'round';
      for (const seg of bm.segs) {
        for (const [lw, col, al] of [[12, bm.col, 0.28], [5, bm.col, 0.85], [2, '#ffffff', 1]]) {
          g.globalAlpha = a * al;
          g.strokeStyle = col;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(seg.x0, seg.y0);
          g.lineTo(seg.x1, seg.y1);
          g.stroke();
        }
      }
      g.restore();
    }

    for (const sh of S.shots) {
      const a = Math.atan2(sh.ty - sh.y, sh.tx - sh.x);
      g.strokeStyle = sh.col;
      g.globalAlpha = 0.45;
      g.lineWidth = sh.type === 'sword' ? 5 : 8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(sh.x, sh.y);
      g.lineTo(sh.x - Math.cos(a) * 34, sh.y - Math.sin(a) * 34);
      g.stroke();
      g.globalAlpha = 1;
      if (sh.type === 'sword') put(g, sprite('sword', 20 * q), sh.x, sh.y, 20, a + Math.PI / 2 - 0.62);
      else if (sh.type === 'rice') put(g, sprite('grain', 13 * q), sh.x, sh.y, 13, sh.rot);
      else put(g, sprite('coin', 9 * q), sh.x, sh.y, 9, 0, Math.cos(sh.rot), 1);
    }

    for (const bl of S.bolts) {
      const a = 1 - bl.life / bl.max;
      const rs = seeded(Math.floor(bl.seed * 1000 + bl.life * 40));
      g.lineCap = g.lineJoin = 'round';
      for (const [w, col, al] of [[11, bl.col, 0.28], [5, bl.col, 0.8], [2, '#fff', 1]]) {
        g.globalAlpha = a * al;
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        for (let k = 0; k < bl.pts.length - 1; k++) {
          const p0 = bl.pts[k];
          const p1 = bl.pts[k + 1];
          const n = Math.max(2, Math.ceil(Math.hypot(p1.x - p0.x, p1.y - p0.y) / 34));
          if (!k) g.moveTo(p0.x, p0.y);
          for (let j = 1; j <= n; j++) {
            const jt = j / n;
            const off = j < n ? 15 : 0;
            g.lineTo(p0.x + (p1.x - p0.x) * jt + (rs() - 0.5) * off * 2, p0.y + (p1.y - p0.y) * jt + (rs() - 0.5) * off * 2);
          }
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    for (const r of S.rings) {
      const k = r.life / r.max;
      g.globalAlpha = (1 - k) * 0.9;
      g.strokeStyle = r.col;
      g.lineWidth = r.w * (1 - k * 0.6);
      g.beginPath();
      g.arc(r.x, r.y, r.r * (1 - (1 - k) ** 2.2), 0, TAU);
      g.stroke();
    }
    g.globalAlpha = 1;

    for (const p of S.parts) {
      const a = 1 - p.life / p.max;
      g.globalAlpha = a;
      g.fillStyle = p.col;
      if (p.kind) {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillRect(-p.size, -p.size * 0.6, p.size * 2, p.size * 1.2);
        g.restore();
      } else {
        g.beginPath();
        g.arc(p.x, p.y, p.size * a, 0, TAU);
        g.fill();
      }
    }
    g.globalAlpha = 1;

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    for (const ft of S.texts) {
      const k = ft.life / ft.max;
      g.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      const sz = ft.size * (k < 0.12 ? 0.6 + k * 4 : 1.1);
      g.font = `900 ${sz}px ${HEI}`;
      g.lineWidth = 3.5;
      g.strokeStyle = 'rgba(10,6,16,.85)';
      g.strokeText(ft.t, ft.x, ft.y);
      g.fillStyle = ft.col;
      g.fillText(ft.t, ft.x, ft.y);
    }
    g.globalAlpha = 1;

    if (S.drag >= 0 && S.units[S.drag]) drawUnit(S.units[S.drag], S.dx, S.dy - 10, t, -1, q);
    g.restore();

    if (S.hurt > 0) {
      const gd2 = g.createRadialGradient(f.x + f.w / 2, f.y + f.h / 2, Math.min(f.w, f.h) * 0.3, f.x + f.w / 2, f.y + f.h / 2, Math.max(f.w, f.h) * 0.7);
      gd2.addColorStop(0, 'rgba(255,0,30,0)');
      gd2.addColorStop(1, `rgba(255,0,30,${S.hurt * 0.45})`);
      g.fillStyle = gd2;
      g.fillRect(f.x, f.y, f.w, f.h);
    }
  }

  function drawMachine(S, t) {
    const { reel, dpr } = L;
    const cs = reel.cs;
    const winSet = new Set();
    if (S.win) for (const w of S.win.wins) w.ln.forEach((i) => winSet.add(i));

    for (let i = 0; i < 9; i++) {
      const col = i % 3;
      const x = reel.x + col * cs;
      const y = reel.y + Math.floor(i / 3) * cs;
      const cx = x + cs / 2;
      const cy = y + cs / 2 - cs * 0.07;
      const px = cs * 0.34;
      const locked = S.lock[i] > 0;

      g.save();
      rr(g, x + 3, y + 3, cs - 6, cs - 6, 8);
      g.clip();
      if (S.spin && !S.spin.done[col] && !locked) {
        const k = S.spin.t * 12 + i * 0.37;
        const off = k % 1;
        const n = Math.floor(k);
        g.globalAlpha = 0.8;
        for (let j = 0; j < 2; j++) {
          put(g, sprite(KEYS[(n * 5 + i * 3 + j * 4) % KEYS.length], px * dpr), cx, cy + (off - j) * cs, px, 0, 1, 1.25);
        }
        g.globalAlpha = 1;
        const gd = g.createLinearGradient(0, y, 0, y + cs);
        gd.addColorStop(0, 'rgba(8,6,20,.9)');
        gd.addColorStop(0.3, 'rgba(8,6,20,0)');
        gd.addColorStop(0.7, 'rgba(8,6,20,0)');
        gd.addColorStop(1, 'rgba(8,6,20,.9)');
        g.fillStyle = gd;
        g.fillRect(x, y, cs, cs);
      } else {
        const win = winSet.has(i);
        const sc = 1 + S.pop[i] * 0.22 + (win ? Math.abs(Math.sin(t * 7)) * 0.12 : 0);
        const sym = S.reels[i];
        if (win) {
          g.fillStyle = `rgba(255,210,74,${0.18 + Math.abs(Math.sin(t * 7)) * 0.14})`;
          g.fillRect(x, y, cs, cs);
        }
        put(g, sprite(sym, px * dpr, true), cx, cy + S.pop[i] * cs * 0.08, px * sc);
        g.font = `bold ${Math.max(10, cs * 0.15)}px ${HEI}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = SYM[sym].col;
        g.fillText(SYM[sym].name, cx, y + cs * 0.87);
      }
      if (locked) {
        g.fillStyle = 'rgba(40,10,70,.72)';
        g.fillRect(x, y, cs, cs);
        g.strokeStyle = '#c9a0ff';
        g.lineWidth = 3;
        g.setLineDash([7, 5]);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + cs, y + cs);
        g.moveTo(x + cs, y);
        g.lineTo(x, y + cs);
        g.stroke();
        g.setLineDash([]);
        g.font = `900 ${cs * 0.3}px ${KAI}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#f0dcff';
        g.fillText('封', cx, cy);
        g.font = `bold ${cs * 0.16}px ${HEI}`;
        g.fillText(Math.ceil(S.lock[i]) + ' 秒', cx, y + cs * 0.84);
      }
      g.restore();
      if (winSet.has(i)) {
        rr(g, x + 3, y + 3, cs - 6, cs - 6, 8);
        g.strokeStyle = '#ffd24a';
        g.lineWidth = 3;
        g.stroke();
      }
    }

    if (S.win) {
      const a = S.win.t < 1.5 ? 1 : (2 - S.win.t) * 2;
      g.lineCap = 'round';
      for (const w of S.win.wins) {
        const p0 = cellPos(w.ln[0]);
        const p1 = cellPos(w.ln[2]);
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const dl = Math.hypot(dx, dy);
        const ex = (dx / dl) * cs * 0.36;
        const ey = (dy / dl) * cs * 0.36;
        const col = w.jp ? '#ffd24a' : SYM[w.type].col;
        for (const [lw, c2, al] of [[14, col, 0.3], [6, col, 0.9], [2, '#fff', 1]]) {
          g.globalAlpha = a * al * (0.75 + Math.sin(t * 16) * 0.25);
          g.strokeStyle = c2;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(p0.x - ex, p0.y - ey);
          g.lineTo(p1.x + ex, p1.y + ey);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    }

    for (const c of S.comets) {
      const k = c.t;
      const e = k * k * (3 - 2 * k);
      const x = c.x0 + (c.x1 - c.x0) * e;
      const y = c.y0 + (c.y1 - c.y0) * e - Math.sin(k * Math.PI) * 60;
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 7; j++) {
        const kk = Math.max(0, k - j * 0.03);
        const ee = kk * kk * (3 - 2 * kk);
        g.globalAlpha = (1 - j / 7) * 0.7;
        g.fillStyle = c.col;
        g.beginPath();
        g.arc(c.x0 + (c.x1 - c.x0) * ee, c.y0 + (c.y1 - c.y0) * ee - Math.sin(kk * Math.PI) * 60, 9 - j, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y, 4, 0, TAU);
      g.fill();
      g.globalCompositeOperation = 'source-over';
    }
  }

  function drawCut(S) {
    if (S.cut <= 0) return;
    const { f, dpr } = L;
    const k = 1 - S.cut / 1.5;
    const a = k < 0.12 ? k / 0.12 : k > 0.8 ? (1 - k) / 0.2 : 1;
    const cy = f.y + f.h * 0.42;
    const bh = Math.min(f.h * 0.3, 220);

    g.save();
    g.beginPath();
    g.rect(f.x, f.y, f.w, f.h);
    g.clip();
    g.fillStyle = `rgba(0,0,0,${a * 0.5})`;
    g.fillRect(f.x, f.y, f.w, f.h);
    g.globalAlpha = a;
    g.fillStyle = grad(g, 0, cy - bh / 2, 0, cy + bh / 2, ['rgba(255,210,74,0)', 'rgba(190,20,30,.92)', 'rgba(120,8,20,.95)', 'rgba(255,210,74,0)']);
    g.fillRect(f.x, cy - bh / 2, f.w, bh);
    g.strokeStyle = 'rgba(255,240,170,.5)';
    g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const y = cy - bh * 0.4 + ((i * 37) % (bh * 0.8));
      const x = f.x + ((i * 211 + k * 2600) % (f.w + 300)) - 150;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 130, y);
      g.stroke();
    }
    const px = bh * 0.46;
    const zx = f.x + f.w * (0.28 + k * 0.06);
    put(g, sprite('zhongkui', px * dpr, true), zx, cy, px * (1 + (k < 0.15 ? (0.15 - k) * 3 : 0)));
    g.font = `900 ${Math.min(bh * 0.32, f.w * 0.1)}px ${KAI}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineWidth = 6;
    g.strokeStyle = '#3a0408';
    const tx = zx + px * 1.25 - k * 20;
    g.strokeText('天师降临', tx, cy);
    g.fillStyle = '#fff3b0';
    g.fillText('天师降临', tx, cy);
    g.restore();
  }

  function draw(S, state, t, hoverSlot) {
    if (!L || !bgc) return;
    g.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
    g.drawImage(bgc, 0, 0, L.W, L.H);
    drawField(S, state, t, hoverSlot);
    drawMachine(S, t);
    drawCut(S);
  }

  return {
    layout,
    draw,
    getL: () => L,
    cellPos,
    toField,
  };
}
