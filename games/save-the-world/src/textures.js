import * as THREE from 'three';

// Small seeded random so the city looks the same on every load.
export function mulberry(a) {
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function tex(w, h, draw, o = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (o.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(o.repeat[0], o.repeat[1]);
  }
  return t;
}

function speckle(g, w, h, r, n, lo, hi, a, s = 2) {
  for (let i = 0; i < n; i++) {
    const v = lo + r() * (hi - lo) | 0;
    g.fillStyle = `rgba(${v},${v},${v},${a})`;
    const k = 1 + r() * s;
    g.fillRect(r() * w, r() * h, k, k);
  }
}

function blotches(g, w, h, r, n, colors, alpha, lo = 20, hi = 70) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = lo + r() * (hi - lo);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${colors[r() * colors.length | 0]},${alpha})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

export function asphaltTex() {
  return tex(512, 512, (g, w, h) => {
    const r = mulberry(11);
    g.fillStyle = '#3a3937'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 16000, 25, 120, 0.3);
    blotches(g, w, h, r, 20, ['18,18,18', '96,84,66', '30,30,34'], 0.28);
    g.strokeStyle = 'rgba(12,12,12,.55)'; g.lineWidth = 1.2;
    for (let i = 0; i < 10; i++) {
      let x = r() * w, y = r() * h;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 12; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); }
      g.stroke();
    }
  }, { repeat: [40, 1.2] });
}

export function paverTex() {
  return tex(256, 256, (g, w, h) => {
    const r = mulberry(5);
    g.fillStyle = '#6d665d'; g.fillRect(0, 0, w, h);
    for (let y = 0, row = 0; y < h; y += 16, row++) {
      for (let x = -32; x < w; x += 32) {
        const xx = x + (row % 2 ? 16 : 0);
        const v = 120 + r() * 45 | 0;
        g.fillStyle = r() < 0.35 ? `rgb(${v + 25},${v - 22},${v - 40})` : `rgb(${v},${v - 4},${v - 12})`;
        g.fillRect(xx + 1, y + 1, 30, 14);
      }
    }
    speckle(g, w, h, r, 3000, 30, 90, 0.25);
    blotches(g, w, h, r, 8, ['40,30,22'], 0.3);
  }, { repeat: [190, 3.3] });
}

export function earthTex() {
  return tex(512, 512, (g, w, h) => {
    const r = mulberry(3);
    g.fillStyle = '#96673f'; g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 60, ['120,78,44', '170,125,84', '88,62,42'], 0.35, 30, 110);
    speckle(g, w, h, r, 14000, 60, 200, 0.18, 3);
  }, { repeat: [60, 60] });
}

export function concreteTex(seed = 2, base = '#7f7b74') {
  return tex(512, 512, (g, w, h) => {
    const r = mulberry(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 40, ['40,38,36', '150,146,138', '70,62,52'], 0.22, 30, 140);
    speckle(g, w, h, r, 12000, 40, 190, 0.16);
    g.strokeStyle = 'rgba(30,28,26,.35)'; g.lineWidth = 2;
    for (let y = 128; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let i = 0; i < 14; i++) {
      const x = r() * w, len = 60 + r() * 200;
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, 'rgba(25,22,18,.32)'); gr.addColorStop(1, 'rgba(25,22,18,0)');
      g.fillStyle = gr; g.fillRect(x, r() * h * 0.5, 4 + r() * 10, len);
    }
  }, { repeat: [1, 1] });
}

export function blockTex() {
  return tex(256, 256, (g, w, h) => {
    const r = mulberry(8);
    g.fillStyle = '#6f6b64'; g.fillRect(0, 0, w, h);
    for (let y = 0, row = 0; y < h; y += 32, row++) {
      for (let x = -64; x < w; x += 64) {
        const xx = x + (row % 2 ? 32 : 0);
        const v = 132 + r() * 30 | 0;
        g.fillStyle = `rgb(${v},${v - 3},${v - 9})`;
        g.fillRect(xx + 2, y + 2, 60, 28);
      }
    }
    speckle(g, w, h, r, 5000, 50, 190, 0.2);
  }, { repeat: [1, 1] });
}

export function zincTex() {
  return tex(256, 256, (g, w, h) => {
    const r = mulberry(21);
    for (let x = 0; x < w; x += 8) {
      const v = 95 + r() * 40 | 0;
      const gr = g.createLinearGradient(x, 0, x + 8, 0);
      gr.addColorStop(0, `rgb(${v + 30},${v - 8},${v - 40})`);
      gr.addColorStop(0.5, `rgb(${v + 55},${v + 10},${v - 25})`);
      gr.addColorStop(1, `rgb(${v},${v - 30},${v - 55})`);
      g.fillStyle = gr; g.fillRect(x, 0, 8, h);
    }
    blotches(g, w, h, r, 16, ['60,30,15', '150,150,150'], 0.4, 20, 60);
  }, { repeat: [6, 1] });
}

export function signTex(text, bg = '#12306b', fg = '#ffffff', sub = '') {
  return tex(1024, 256, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 150;
    g.font = `900 ${size}px "Arial Black", Impact, sans-serif`;
    while (g.measureText(text).width > w - 70 && size > 30) { size -= 6; g.font = `900 ${size}px "Arial Black", Impact, sans-serif`; }
    g.fillText(text, w / 2, sub ? h * 0.42 : h / 2);
    if (sub) { g.font = '600 44px Arial, sans-serif'; g.fillText(sub, w / 2, h * 0.8); }
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  });
}

export function hqTex() {
  return tex(1024, 256, (g, w, h) => {
    g.fillStyle = '#0c2473'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 120px Helvetica, Arial, sans-serif';
    g.fillText('AttentionHQ', w / 2, h * 0.42);
    g.font = '500 46px Helvetica, Arial, sans-serif';
    g.fillText('The AI University', w / 2, h * 0.78);
  });
}

const PALETTES = [
  ['#d9cdb4', '#8a7f6a'], ['#c9d6c3', '#6f8068'], ['#e3c7b0', '#96705a'], ['#cfd3d8', '#70777f'],
  ['#e6dfa8', '#8c8650'], ['#d7b9c0', '#8a646e'], ['#b9c7d6', '#5d6f82'], ['#e8e2d6', '#9a8f7c'],
];
const SHUTTERS = ['#8d949b', '#3c64a8', '#7a8f6a', '#9a6b4a', '#b0b0a8'];

// One facade: 4 bays wide, `floors` tall. Returns colour map and a map of lit windows.
export function facadeTex(seed, floors, shop) {
  const r = mulberry(seed), W = 512, FH = 128, H = FH * floors;
  const pal = PALETTES[r() * PALETTES.length | 0];
  const balcony = r() < 0.4;
  const lit = [];
  const map = tex(W, H, g => {
    g.fillStyle = pal[0]; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(40,30,20,${r() * 0.07})`;
      g.fillRect(r() * W, r() * H, 2 + r() * 7, 2 + r() * 7);
    }
    for (let f = 0; f < floors; f++) {
      const y0 = H - (f + 1) * FH;
      g.fillStyle = pal[1]; g.fillRect(0, y0 + FH - 9, W, 9);
      for (let b = 0; b < 4; b++) {
        const x0 = b * 128;
        if (f === 0 && shop) {
          const open = r() < 0.55;
          g.fillStyle = ['#b3261e', '#1f4fa8', '#1d7a3e', '#e0a100', '#222'][r() * 5 | 0];
          g.fillRect(x0 + 8, y0 + 6, 112, 20);
          g.fillStyle = 'rgba(255,255,255,.85)';
          for (let k = 0; k < 6; k++) g.fillRect(x0 + 16 + k * 16, y0 + 12, 9 + r() * 5, 8);
          if (open) {
            g.fillStyle = '#1b1612'; g.fillRect(x0 + 10, y0 + 30, 108, FH - 39);
            for (let k = 0; k < 40; k++) {
              g.fillStyle = `hsl(${r() * 360 | 0},70%,${35 + r() * 30 | 0}%)`;
              g.fillRect(x0 + 14 + r() * 98, y0 + 36 + r() * (FH - 54), 7, 7);
            }
            lit.push([x0 + 10, y0 + 30, 108, FH - 39, 'rgba(255,190,110,.5)']);
          } else {
            g.fillStyle = SHUTTERS[r() * SHUTTERS.length | 0]; g.fillRect(x0 + 10, y0 + 30, 108, FH - 39);
            g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1;
            for (let yy = y0 + 34; yy < y0 + FH - 9; yy += 5) { g.beginPath(); g.moveTo(x0 + 10, yy); g.lineTo(x0 + 118, yy); g.stroke(); }
          }
        } else {
          const wx = x0 + 28, wy = y0 + 26, ww = 72, wh = 58;
          const on = r() < 0.3;
          // rain streaks under the sill
          const gr = g.createLinearGradient(0, wy + wh, 0, wy + wh + 40);
          gr.addColorStop(0, 'rgba(30,22,16,.3)'); gr.addColorStop(1, 'rgba(30,22,16,0)');
          g.fillStyle = gr; g.fillRect(wx + 4, wy + wh, ww - 8, 40);
          g.fillStyle = '#2a2622'; g.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
          g.fillStyle = on ? '#f3c877' : '#26333d'; g.fillRect(wx, wy, ww, wh);
          if (on) lit.push([wx, wy, ww, wh, '#ffc66e']);
          if (r() < 0.6) { // louvre blades
            g.strokeStyle = on ? 'rgba(120,80,30,.6)' : 'rgba(150,170,180,.45)'; g.lineWidth = 2;
            for (let yy = wy + 5; yy < wy + wh; yy += 7) { g.beginPath(); g.moveTo(wx, yy); g.lineTo(wx + ww, yy); g.stroke(); }
          } else {
            g.fillStyle = '#2a2622'; g.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
          }
          g.strokeStyle = 'rgba(15,15,15,.7)'; g.lineWidth = 1.5; // burglar bars
          for (let xx = wx + 9; xx < wx + ww; xx += 9) { g.beginPath(); g.moveTo(xx, wy); g.lineTo(xx, wy + wh); g.stroke(); }
          if (r() < 0.3) { g.fillStyle = '#c9c9c4'; g.fillRect(wx + ww - 30, wy + wh + 8, 30, 18); g.fillStyle = '#666'; g.fillRect(wx + ww - 26, wy + wh + 12, 22, 10); }
          if (balcony) {
            g.fillStyle = pal[1]; g.fillRect(x0, y0 + FH - 44, 128, 4);
            g.strokeStyle = 'rgba(30,30,30,.75)'; g.lineWidth = 2;
            for (let xx = x0 + 4; xx < x0 + 128; xx += 10) { g.beginPath(); g.moveTo(xx, y0 + FH - 42); g.lineTo(xx, y0 + FH - 9); g.stroke(); }
            if (r() < 0.45) for (let k = 0; k < 4; k++) { g.fillStyle = `hsl(${r() * 360 | 0},60%,55%)`; g.fillRect(x0 + 10 + k * 28, y0 + FH - 42, 20, 16 + r() * 14); }
          }
        }
      }
    }
  });
  const emissive = tex(W, H, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (const l of lit) { g.fillStyle = l[4]; g.fillRect(l[0], l[1], l[2], l[3]); }
  });
  return { map, emissive };
}

export function glowTex() {
  return tex(64, 64, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
}
