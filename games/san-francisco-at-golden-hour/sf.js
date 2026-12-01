/* San Francisco at golden hour, drawn entirely with the Canvas 2D API.
 *
 * Layout units: `u` is 1% of the window height, `hz` is the waterline, and
 * x positions are fractions of the scene width `SW`. Static artwork is painted
 * once per resize into offscreen layers; each frame only composites those
 * layers and draws the moving parts (fog, clouds, water, gulls, cable car).
 */
(() => {
  'use strict';

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------------------------------------------------------------- helpers

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  // Works in both directions: smooth(0.8, 0.2, x) falls from 1 to 0.
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const gauss = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

  // Seeded random numbers (mulberry32) so the scene is identical on every
  // load and every resize.
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Smooth 1D fractal noise in 0..1, used for ridgelines.
  function fbm(seed, octaves = 4) {
    const r = rng(seed);
    const v = Array.from({ length: 256 }, r);
    const n = (x) => {
      const i = Math.floor(x);
      const f = x - i;
      const s = f * f * (3 - 2 * f);
      return v[i & 255] + (v[(i + 1) & 255] - v[i & 255]) * s;
    };
    return (x) => {
      let sum = 0, amp = 0.5, freq = 1, total = 0;
      for (let i = 0; i < octaves; i++) {
        sum += amp * n(x * freq + i * 17.3);
        total += amp;
        amp *= 0.5;
        freq *= 2;
      }
      return sum / total;
    };
  }

  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function circle(g, x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
  }

  function stops(grad, list) {
    for (const [o, c] of list) grad.addColorStop(o, c);
    return grad;
  }

  // ----------------------------------------------------------------- layout

  let W, H, dpr, SW, ox, u, hz, sb, foreY0;
  let sunX, sunY, sunR;
  let back, bridge, city, fore, top;
  let waterBase, waterTint, vignette, grain;

  const ridgeFar = fbm(11), ridgeBack = fbm(23), ridgeFront = fbm(37), ridgeCity = fbm(53);

  // Bridge geometry (filled in by layout). The bridge recedes to the right,
  // so everything on it is scaled by k(x).
  const B = {};

  function cityLandY(x) {
    const xf = x / SW;
    const h =
      smooth(0.545, 0.6, xf) *
      (4.6 +
        5.2 * gauss(xf, 0.655, 0.035) +
        4.5 * gauss(xf, 0.8, 0.09) +
        2.5 * smooth(0.85, 1, xf) +
        1.2 * ridgeCity(x / (9 * u)));
    return hz - u * h;
  }

  // Top edge of the foreground street (the far kerb).
  function fgY(x) {
    return H * (1.03 - 0.34 * smooth(0, 1, (x / SW - 0.12) / 0.95));
  }

  function newLayer(hCss) {
    const c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = Math.max(1, Math.round(hCss * dpr));
    return { c, g: c.getContext('2d') };
  }

  // Draw in scene coordinates (CSS px, shifted so narrow windows crop the
  // scene instead of squashing it).
  function sceneSpace(g, yOff = 0) {
    g.setTransform(dpr, 0, 0, dpr, -ox * dpr, -yOff * dpr);
  }

  function blit(g, layer) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(layer.c, 0, 0);
    sceneSpace(g);
  }

  function layout() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));

    SW = Math.max(W, H * 1.3);
    ox = (SW - W) * 0.5;
    u = H / 100;
    hz = Math.round(H * 0.6 * dpr) / dpr;
    sb = 4.2 * u;
    foreY0 = Math.floor(H * 0.5 * dpr) / dpr;

    sunX = 0.31 * SW;
    sunY = hz - 11.5 * u;
    sunR = 3.3 * u;

    B.xL = -0.02 * SW;
    B.x1 = 0.13 * SW;
    B.x2 = 0.47 * SW;
    B.xB = 0.585 * SW;
    B.k = (x) => lerp(1, 0.7, clamp((x - B.x1) / (B.x2 - B.x1), -0.5, 1.4));
    B.deckY = (x) => hz - 6.2 * u * B.k(x);
    B.cableY = (x) => {
      let h;
      if (x < B.x1) h = 0.6 + 25.2 * Math.pow(1 - clamp((B.x1 - x) / (B.x1 - B.xL), 0, 1), 1.3);
      else if (x > B.x2) h = 0.6 + 25.2 * Math.pow(1 - clamp((x - B.x2) / (B.xB - B.x2), 0, 1), 1.3);
      else {
        const q = (2 * (x - B.x1)) / (B.x2 - B.x1) - 1;
        h = 1.2 + 24.6 * q * q;
      }
      return B.deckY(x) - u * B.k(x) * h;
    };

    back = newLayer(hz);
    bridge = newLayer(hz);
    city = newLayer(hz);
    top = newLayer(hz);
    fore = newLayer(H - foreY0);

    paintBack(back.g);
    paintBridge(bridge.g);
    paintCity(city.g);
    paintFore(fore.g);

    waterBase = stops(ctx.createLinearGradient(0, hz, 0, H), [
      [0, '#f4b877'], [0.25, '#b9788a'], [0.6, '#4d4a80'], [1, '#1e2550'],
    ]);
    waterTint = stops(ctx.createLinearGradient(0, hz, 0, H), [
      [0, 'rgba(80,50,100,0.06)'], [0.45, 'rgba(34,34,84,0.32)'], [1, 'rgba(14,16,48,0.62)'],
    ]);
    const diag = Math.hypot(W, H);
    vignette = stops(ctx.createRadialGradient(W / 2, H * 0.52, diag * 0.3, W / 2, H * 0.52, diag * 0.62), [
      [0, 'rgba(20,8,34,0)'], [1, 'rgba(20,8,34,0.5)'],
    ]);
    grain = ctx.createPattern(grainTile, 'repeat');
  }

  // --------------------------------------------------- sprites made once

  // Soft round puff, the building block for fog and clouds.
  function puffSprite(r, g, b) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = stops(x.createRadialGradient(64, 64, 0, 64, 64, 64), [
      [0, `rgba(${r},${g},${b},1)`],
      [0.35, `rgba(${r},${g},${b},0.62)`],
      [0.7, `rgba(${r},${g},${b},0.17)`],
      [1, `rgba(${r},${g},${b},0)`],
    ]);
    x.fillRect(0, 0, 128, 128);
    return c;
  }

  const grainTile = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const img = x.createImageData(128, 128);
    const r = rng(99);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 90 + r() * 110;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c;
  })();

  // A drifting band of puffs. y0/y1 are in `u` relative to the waterline,
  // speed is in `u` per second, density(xf) thins the band across the scene.
  function puffLayer(seed, n, o) {
    const r = rng(seed);
    return {
      ...o,
      puffs: Array.from({ length: n }, () => ({
        x: r(),
        yv: Math.pow(r(), o.bias || 1),
        r: lerp(o.r0, o.r1, r()),
        st: lerp(0.8, 1.3, r()),
        a: lerp(0.5, 1, r()),
        sp: lerp(0.7, 1.3, r()),
        bs: lerp(0.1, 0.35, r()),
        bp: r() * TAU,
      })),
    };
  }

  const fogWarm = puffSprite(255, 226, 198);
  const fogPink = puffSprite(250, 208, 196);
  const fogCool = puffSprite(236, 226, 238);

  const clouds = puffLayer(5, 30, {
    sprite: puffSprite(255, 178, 150), y0: -53, y1: -25, r0: 1.6, r1: 4.2, stretch: 5.5,
    speed: 0.16, alpha: 0.2, bias: 1.4, density: () => 1,
  });
  const cloudsHigh = puffLayer(6, 16, {
    sprite: puffSprite(214, 140, 176), y0: -58, y1: -40, r0: 1.5, r1: 3.4, stretch: 6.5,
    speed: 0.1, alpha: 0.16, density: () => 1,
  });
  // Spilling over the headlands, behind the bridge.
  const fogFar = puffLayer(1, 50, {
    sprite: fogPink, y0: -15, y1: -1, r0: 3, r1: 7, stretch: 2.5, speed: 0.5, alpha: 0.42,
    bias: 0.75, density: (xf) => 0.22 + 0.78 * smooth(0.75, 0.12, xf),
  });
  // Pouring through the Golden Gate, in front of the towers' feet.
  const fogGate = puffLayer(2, 44, {
    sprite: fogWarm, y0: -7, y1: 0.5, r0: 2.4, r1: 5.4, stretch: 3, speed: 0.9, alpha: 0.56,
    bias: 0.8, density: (xf) => 0.14 + 0.86 * smooth(0.7, 0.08, xf),
  });
  const fogCity = puffLayer(3, 24, {
    sprite: fogCool, y0: -4.5, y1: 0, r0: 1.8, r1: 3.8, stretch: 3.6, speed: 1.3, alpha: 0.2,
    density: (xf) => 0.5 + 0.5 * smooth(1, 0.5, xf),
  });
  const fogWater = puffLayer(4, 16, {
    sprite: fogCool, y0: 1.5, y1: 9, r0: 2, r1: 4.5, stretch: 5, speed: 1.6, alpha: 0.13,
    density: (xf) => 0.3 + 0.7 * smooth(0.8, 0.1, xf),
  });

  function drawPuffs(g, L, t) {
    const m = L.r1 * L.stretch * 1.3 * u;
    const span = SW + 2 * m;
    for (const p of L.puffs) {
      const x = ((p.x * span + t * L.speed * p.sp * u) % span) - m;
      const a = L.alpha * p.a * L.density(x / SW) * (0.78 + 0.22 * Math.sin(t * p.bs + p.bp));
      if (a < 0.004) continue;
      const rh = p.r * u;
      const rw = rh * L.stretch * p.st;
      g.globalAlpha = a;
      g.drawImage(L.sprite, x - rw, hz + lerp(L.y0, L.y1, p.yv) * u - rh, rw * 2, rh * 2);
    }
    g.globalAlpha = 1;
  }

  // ------------------------------------------------- static layer: the sky

  function ridge(g, yFn, fill) {
    g.beginPath();
    g.moveTo(-4, hz + 2);
    for (let x = -4; x <= SW + 4; x += 2) g.lineTo(x, yFn(x));
    g.lineTo(SW + 4, hz + 2);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }

  function paintBack(g) {
    sceneSpace(g);

    g.fillStyle = stops(g.createLinearGradient(0, 0, 0, hz), [
      [0, '#1c2452'], [0.22, '#3b3c78'], [0.42, '#7f5387'], [0.58, '#c9667c'],
      [0.72, '#ef8a62'], [0.86, '#fbb862'], [0.95, '#ffdc93'], [1, '#ffe8b4'],
    ]);
    g.fillRect(0, 0, SW, hz + 2);

    // Sun glow, then the disc.
    g.globalCompositeOperation = 'screen';
    g.fillStyle = stops(g.createRadialGradient(sunX, sunY, 0, sunX, sunY, 62 * u), [
      [0, 'rgba(255,236,170,0.95)'], [0.08, 'rgba(255,214,130,0.75)'],
      [0.25, 'rgba(255,160,90,0.36)'], [0.55, 'rgba(255,120,90,0.12)'], [1, 'rgba(255,120,90,0)'],
    ]);
    g.fillRect(0, 0, SW, hz + 2);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = stops(g.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 1.12), [
      [0, '#fffdf0'], [0.78, '#fff3c4'], [0.9, 'rgba(255,238,180,0.75)'], [1, 'rgba(255,230,160,0)'],
    ]);
    circle(g, sunX, sunY, sunR * 1.12);
    g.fill();

    // Distant range across the whole bay.
    ridge(g, (x) => hz - u * (1.6 + 3.4 * ridgeFar(x / (30 * u))),
      stops(g.createLinearGradient(0, hz - 5 * u, 0, hz), [[0, '#d69690'], [1, '#eab58f']]));

    const haze = (a) => {
      g.fillStyle = stops(g.createLinearGradient(0, hz - 10 * u, 0, hz), [
        [0, 'rgba(255,214,160,0)'], [1, `rgba(255,222,172,${a})`],
      ]);
      g.fillRect(0, hz - 10 * u, SW, 10 * u + 2);
    };
    haze(0.5);

    // Marin Headlands, two overlapping ridges on the left.
    ridge(g, (x) => hz - u * (8 + 15 * ridgeBack(x / (26 * u))) * smooth(0.5, 0.02, x / SW),
      stops(g.createLinearGradient(0, hz - 19 * u, 0, hz), [[0, '#8d5a80'], [1, '#c98c8a']]));
    haze(0.28);
    ridge(g, (x) => hz - u * (6 + 13 * ridgeFront(x / (18 * u))) * smooth(0.33, -0.05, x / SW),
      stops(g.createLinearGradient(0, hz - 15 * u, 0, hz), [[0, '#5e3c66'], [1, '#a06a82']]));
  }

  // --------------------------------------- static layer: Golden Gate Bridge

  const ORANGE = { shade: '#8e2a22', mid: '#c8402f', lit: '#ff8a4a', deep: '#5e1b1a' };

  function paintBridge(g) {
    sceneSpace(g);
    const { xL, x1, x2, xB, k, deckY, cableY } = B;

    // Far-side main cable, a touch behind and above the near one.
    const cable = (dx, dy, wMul, fill) => {
      g.beginPath();
      for (let x = xL; x <= xB; x += 3) g.lineTo(x + dx, cableY(x) + dy - 0.25 * u * k(x) * wMul);
      for (let x = xB; x >= xL; x -= 3) g.lineTo(x + dx, cableY(x) + dy + 0.25 * u * k(x) * wMul);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    };
    cable(0.9 * u, -0.35 * u, 0.7, 'rgba(120,36,34,0.75)');

    // Suspender ropes.
    const ropes = (a, b, n) => {
      for (let i = 1; i < n; i++) {
        const x = lerp(a, b, i / n);
        g.lineWidth = Math.max(0.6, 0.1 * u * k(x));
        g.beginPath();
        g.moveTo(x, cableY(x));
        g.lineTo(x, deckY(x));
        g.stroke();
      }
    };
    g.strokeStyle = 'rgba(158,48,36,0.85)';
    ropes(xL, x1, 14);
    ropes(x1, x2, 46);
    ropes(x2, xB, 12);

    // Road deck: a stiffening truss with a bright top chord.
    const thick = (x) => 1.3 * u * k(x);
    g.beginPath();
    for (let x = xL; x <= xB; x += 4) g.lineTo(x, deckY(x));
    for (let x = xB; x >= xL; x -= 4) g.lineTo(x, deckY(x) + thick(x));
    g.closePath();
    g.fillStyle = ORANGE.shade;
    g.fill();

    g.strokeStyle = 'rgba(232,110,66,0.55)';
    g.lineWidth = Math.max(0.6, 0.09 * u);
    g.beginPath();
    for (let x = xL, i = 0; x < xB; i++) {
      const step = 1.25 * u * k(x);
      const a = deckY(x) + 0.25 * thick(x);
      const b = deckY(x + step) + thick(x + step);
      if (i % 2) { g.moveTo(x, b); g.lineTo(x + step, a); }
      else { g.moveTo(x, a); g.lineTo(x + step, b); }
      x += step;
    }
    g.stroke();

    g.lineWidth = 0.24 * u;
    g.strokeStyle = '#f0703f';
    g.beginPath();
    for (let x = xL; x <= xB; x += 4) g.lineTo(x, deckY(x));
    g.stroke();
    g.lineWidth = 0.16 * u;
    g.strokeStyle = ORANGE.deep;
    g.beginPath();
    for (let x = xL; x <= xB; x += 4) g.lineTo(x, deckY(x) + thick(x));
    g.stroke();

    // Roadway lamps.
    g.fillStyle = 'rgba(255,230,170,0.95)';
    for (let x = xL; x < xB; x += 2.7 * u * k(x)) {
      circle(g, x, deckY(x) - 0.85 * u * k(x), Math.max(0.6, 0.13 * u * k(x)));
      g.fill();
    }

    tower(g, x2, k(x2), -1);
    tower(g, x1, k(x1), 1);

    cable(0, 0, 1, stops(g.createLinearGradient(xL, 0, xB, 0), [
      [0, ORANGE.mid], [0.45, '#f07a45'], [0.62, '#f07a45'], [1, ORANGE.mid],
    ]));
  }

  // lit = 1 when the sun is to the tower's right, -1 when to its left.
  function tower(g, cx, k, lit) {
    const s = u * k;
    const y = (h) => hz - h * s;
    const legX = [cx - 1.55 * s, cx + 1.55 * s];

    // Concrete pier.
    g.fillStyle = stops(g.createLinearGradient(0, y(1.9), 0, hz), [[0, '#b89084'], [1, '#6e5562']]);
    g.fillRect(cx - 3.2 * s, y(1.9), 6.4 * s, 1.9 * s + 1);

    // Cross bracing below the roadway.
    g.strokeStyle = ORANGE.shade;
    g.lineWidth = 0.32 * s;
    g.beginPath();
    for (const [a, b] of [[1.9, 4], [4, 6.2]]) {
      g.moveTo(legX[0], y(a)); g.lineTo(legX[1], y(b));
      g.moveTo(legX[1], y(a)); g.lineTo(legX[0], y(b));
    }
    g.stroke();

    // Legs step back at each portal, Art Deco style.
    const tiers = [[1.9, 6.2, 1.5], [6.2, 13.5, 1.35], [13.5, 20, 1.2], [20, 26, 1.05], [26, 33.5, 0.9]];
    for (const lx of legX) {
      for (const [h0, h1, w] of tiers) {
        const x0 = lx - (w * s) / 2;
        const grad = g.createLinearGradient(x0, 0, x0 + w * s, 0);
        stops(grad, lit > 0
          ? [[0, ORANGE.shade], [0.55, ORANGE.mid], [1, ORANGE.lit]]
          : [[0, ORANGE.lit], [0.45, ORANGE.mid], [1, ORANGE.shade]]);
        g.fillStyle = grad;
        g.fillRect(x0, y(h1), w * s, (h1 - h0) * s + 0.5);
        g.fillStyle = 'rgba(255,170,110,0.7)';
        g.fillRect(x0 - 0.1 * s, y(h1), w * s + 0.2 * s, 0.18 * s);
      }
    }

    // Portal struts.
    for (const [h, th] of [[13.5, 1.3], [20, 1.2], [26, 1.1], [33.1, 1.5]]) {
      g.fillStyle = '#b63a2a';
      g.fillRect(legX[0], y(h), legX[1] - legX[0], th * s);
      g.fillStyle = '#f27a48';
      g.fillRect(legX[0], y(h), legX[1] - legX[0], 0.2 * s);
      g.fillStyle = 'rgba(70,16,20,0.55)';
      g.fillRect(legX[0], y(h) + th * s - 0.2 * s, legX[1] - legX[0], 0.2 * s);
    }

    // Aircraft beacon.
    g.fillStyle = stops(g.createRadialGradient(cx, y(34.3), 0, cx, y(34.3), 1.6 * s), [
      [0, 'rgba(255,120,90,0.9)'], [1, 'rgba(255,90,70,0)'],
    ]);
    circle(g, cx, y(34.3), 1.6 * s);
    g.fill();
    g.fillStyle = '#ffd9c0';
    circle(g, cx, y(34.3), 0.22 * s);
    g.fill();
  }

  // ------------------------------------------------ static layer: the city

  function windows(g, x, y, w, h, r, color, chance) {
    const cw = 0.62 * u, ch = 0.78 * u;
    g.fillStyle = color;
    for (let wy = y + 0.5 * u; wy < y + h - ch; wy += ch) {
      for (let wx = x + 0.3 * u; wx < x + w - 0.3 * u; wx += cw) {
        if (r() < chance) g.fillRect(wx, wy, 0.26 * u, 0.34 * u);
      }
    }
  }

  function building(g, x, w, base, h, pal, r) {
    const yTop = base - h;
    g.fillStyle = stops(g.createLinearGradient(0, yTop, 0, base), [[0, pal.top], [1, pal.bottom]]);
    g.fillRect(x, yTop, w, h);
    // Sun-facing left wall.
    g.fillStyle = stops(g.createLinearGradient(x, 0, x + w * 0.34, 0), [[0, pal.lit], [1, pal.litFade]]);
    g.fillRect(x, yTop, w * 0.34, h);
    const roof = r();
    if (roof < 0.3 && w > 1.8 * u) {
      g.fillStyle = pal.top;
      g.fillRect(x + w * 0.2, yTop - 0.7 * u, w * 0.6, 0.7 * u);
      g.fillStyle = pal.lit;
      g.fillRect(x + w * 0.2, yTop - 0.7 * u, w * 0.18, 0.7 * u);
    } else if (roof < 0.42) {
      g.fillStyle = pal.bottom;
      g.fillRect(x + w * 0.5 - 0.06 * u, yTop - 2.2 * u, 0.12 * u, 2.2 * u);
    }
    windows(g, x, yTop, w, h, r, pal.win, pal.winChance);
  }

  function salesforce(g, x, base, h) {
    const w = h * 0.19;
    g.save();
    g.beginPath();
    g.moveTo(x - w / 2, base);
    g.lineTo(x - w * 0.475, base - h * 0.6);
    g.bezierCurveTo(x - w * 0.46, base - h * 0.86, x - w * 0.36, base - h * 0.99, x - w * 0.16, base - h);
    g.lineTo(x + w * 0.16, base - h);
    g.bezierCurveTo(x + w * 0.36, base - h * 0.99, x + w * 0.46, base - h * 0.86, x + w * 0.475, base - h * 0.6);
    g.lineTo(x + w / 2, base);
    g.closePath();
    g.clip();
    // Glass: warm sun on the left edge, cool sky on the rest.
    g.fillStyle = stops(g.createLinearGradient(x - w / 2, 0, x + w / 2, 0), [
      [0, '#ffe0ae'], [0.16, '#f0b494'], [0.4, '#a586a8'], [0.72, '#6a679a'], [1, '#474878'],
    ]);
    g.fillRect(x - w, base - h, w * 2, h);
    // The hollow crown catches the light.
    g.fillStyle = stops(g.createLinearGradient(0, base - h, 0, base - h * 0.7), [
      [0, 'rgba(255,238,206,0.75)'], [1, 'rgba(255,238,206,0)'],
    ]);
    g.fillRect(x - w, base - h, w * 2, h * 0.3);
    g.fillStyle = 'rgba(40,30,70,0.13)';
    for (let i = 1; i < 9; i++) g.fillRect(x - w / 2 + (w * i) / 9, base - h, 0.08 * u, h);
    g.fillStyle = 'rgba(40,30,70,0.1)';
    for (let yy = base - h * 0.97; yy < base; yy += 0.6 * u) g.fillRect(x - w, yy, w * 2, 0.1 * u);
    g.restore();
  }

  function transamerica(g, x, base, h) {
    const hw = (f) => h * 0.105 * (1 - f); // half-width at height fraction f
    const y = (f) => base - h * f;
    const face = (side, body, spire) => {
      // Body up to the spire.
      g.fillStyle = body;
      g.beginPath();
      g.moveTo(x, y(0));
      g.lineTo(x + side * hw(0), y(0));
      g.lineTo(x + side * hw(0.79), y(0.79));
      g.lineTo(x, y(0.79));
      g.closePath();
      g.fill();
      // The "wings" that carry the lift shafts.
      g.beginPath();
      g.moveTo(x + side * hw(0.5), y(0.5));
      g.lineTo(x + side * hw(0.5), y(0.76));
      g.lineTo(x + side * hw(0.79), y(0.79));
      g.closePath();
      g.fill();
      // Aluminium spire.
      g.fillStyle = spire;
      g.beginPath();
      g.moveTo(x, y(0.79));
      g.lineTo(x + side * hw(0.79), y(0.79));
      g.lineTo(x, y(1));
      g.closePath();
      g.fill();
    };
    face(-1, stops(g.createLinearGradient(0, y(0.8), 0, y(0)), [[0, '#ffe6bc'], [1, '#f0b088']]), '#fff4d8');
    face(1, stops(g.createLinearGradient(0, y(0.8), 0, y(0)), [[0, '#b98794'], [1, '#86607c']]), '#d8aaa4');
    // Floor lines.
    g.fillStyle = 'rgba(70,40,70,0.2)';
    for (let f = 0.02; f < 0.78; f += 0.02) g.fillRect(x - hw(f), y(f), hw(f) * 2, 0.1 * u);
    g.fillStyle = stops(g.createRadialGradient(x, y(1), 0, x, y(1), 1.2 * u), [
      [0, 'rgba(255,130,100,0.9)'], [1, 'rgba(255,100,80,0)'],
    ]);
    circle(g, x, y(1), 1.2 * u);
    g.fill();
  }

  function coit(g, x, base, h) {
    const w = h * 0.27;
    const y = (f) => base - h * f;
    const shade = (x0, x1) => stops(g.createLinearGradient(x0, 0, x1, 0), [
      [0, '#fff2d2'], [0.3, '#f6cf9f'], [0.7, '#c9967f'], [1, '#93697a'],
    ]);
    // Plinth.
    g.fillStyle = shade(x - w * 0.9, x + w * 0.9);
    g.fillRect(x - w * 0.9, y(0.07), w * 1.8, h * 0.07);
    // Fluted shaft, slightly tapered.
    g.fillStyle = shade(x - w / 2, x + w / 2);
    g.beginPath();
    g.moveTo(x - w / 2, y(0.07));
    g.lineTo(x - w * 0.45, y(0.8));
    g.lineTo(x + w * 0.45, y(0.8));
    g.lineTo(x + w / 2, y(0.07));
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(110,70,80,0.2)';
    for (let i = 1; i < 6; i++) g.fillRect(x - w * 0.45 + (w * 0.9 * i) / 6, y(0.64), 0.09 * u, h * 0.55);
    // Arcade, cornice, crown.
    const arches = (cy, n, span, aw, ah) => {
      g.fillStyle = 'rgba(70,40,66,0.75)';
      for (let i = 0; i < n; i++) {
        const ax = x - span / 2 + (span * (i + 0.5)) / n;
        g.beginPath();
        g.moveTo(ax - aw / 2, cy);
        g.lineTo(ax - aw / 2, cy - ah * 0.6);
        g.arc(ax, cy - ah * 0.6, aw / 2, Math.PI, 0);
        g.lineTo(ax + aw / 2, cy);
        g.closePath();
        g.fill();
      }
    };
    arches(y(0.66), 4, w * 0.84, w * 0.13, h * 0.1);
    g.fillStyle = shade(x - w * 0.52, x + w * 0.52);
    g.fillRect(x - w * 0.52, y(0.82), w * 1.04, h * 0.025);
    g.fillStyle = shade(x - w * 0.36, x + w * 0.36);
    g.fillRect(x - w * 0.36, y(0.97), w * 0.72, h * 0.15);
    arches(y(0.84), 3, w * 0.62, w * 0.11, h * 0.08);
    g.fillStyle = shade(x - w * 0.4, x + w * 0.4);
    g.fillRect(x - w * 0.4, y(1), w * 0.8, h * 0.03);
  }

  function sailboat(g, x, s) {
    g.fillStyle = '#3a2a44';
    g.fillRect(x - 0.6 * s, hz - 0.22 * s, 1.2 * s, 0.22 * s);
    g.fillStyle = '#fff3da';
    g.beginPath();
    g.moveTo(x + 0.05 * s, hz - 0.3 * s);
    g.lineTo(x + 0.05 * s, hz - 1.9 * s);
    g.lineTo(x + 0.75 * s, hz - 0.3 * s);
    g.closePath();
    g.fill();
    g.fillStyle = '#f3c9a4';
    g.beginPath();
    g.moveTo(x - 0.05 * s, hz - 0.3 * s);
    g.lineTo(x - 0.05 * s, hz - 1.5 * s);
    g.lineTo(x - 0.55 * s, hz - 0.3 * s);
    g.closePath();
    g.fill();
  }

  function paintCity(g) {
    sceneSpace(g);
    const r = rng(4242);
    const downtown = (xf) => gauss(xf, 0.85, 0.1);

    const backPal = { top: '#9a6f8c', bottom: '#7d5a7c', lit: 'rgba(240,176,140,0.9)', litFade: 'rgba(240,176,140,0)', win: 'rgba(255,224,170,0.55)', winChance: 0.14 };
    const frontPal = { top: '#55406a', bottom: '#3d2c50', lit: 'rgba(232,150,108,0.95)', litFade: 'rgba(232,150,108,0)', win: 'rgba(255,214,140,0.9)', winChance: 0.2 };

    for (let x = 0.69 * SW; x < SW + 4 * u;) {
      const w = u * (1.6 + 2.2 * r());
      const xf = (x + w / 2) / SW;
      const h = u * (2.5 + 4 * r() + downtown(xf) * (4 + 12 * r() * r())) * smooth(0.68, 0.74, xf);
      building(g, x, w, cityLandY(x + w / 2) + u, h + u, backPal, r);
      x += w + (r() < 0.3 ? 0.6 * u * r() : 0);
    }

    salesforce(g, 0.875 * SW, cityLandY(0.875 * SW) + u, 27 * u);
    // A dark slab in the spirit of 555 California.
    building(g, 0.795 * SW, 3.6 * u, cityLandY(0.8 * SW) + u, 15 * u,
      { ...frontPal, top: '#5c4059', bottom: '#46304c', winChance: 0.1 }, r);
    transamerica(g, 0.755 * SW, cityLandY(0.755 * SW) + u, 22.5 * u);

    for (let x = 0.705 * SW; x < SW + 4 * u;) {
      const w = u * (1.5 + 2 * r());
      const xf = (x + w / 2) / SW;
      const h = u * (1.5 + 3 * r() + downtown(xf) * (2.5 + 7 * r())) * smooth(0.7, 0.75, xf);
      building(g, x, w, cityLandY(x + w / 2) + u, h + u, frontPal, r);
      x += w + (r() < 0.35 ? 0.8 * u * r() : 0);
    }

    // The peninsula itself.
    g.beginPath();
    g.moveTo(0.54 * SW, hz + 2);
    for (let x = 0.54 * SW; x <= SW + 4; x += 2) g.lineTo(x, cityLandY(x) + 0.5 * u);
    g.lineTo(SW + 4, hz + 2);
    g.closePath();
    g.fillStyle = stops(g.createLinearGradient(0, hz - 11 * u, 0, hz), [[0, '#5a4162'], [1, '#3a2c4e']]);
    g.fill();

    // Telegraph Hill: trees, then Coit Tower.
    const tx = 0.655 * SW;
    for (let i = 0; i < 46; i++) {
      const x = lerp(0.622, 0.69, r()) * SW;
      const rad = u * lerp(0.5, 1.15, r());
      g.fillStyle = r() < 0.5 ? '#34304a' : '#413a55';
      circle(g, x, cityLandY(x) + 0.5 * u - rad * 0.3, rad);
      g.fill();
    }
    coit(g, tx, cityLandY(tx) + 0.2 * u, 8.2 * u);
    for (let i = 0; i < 14; i++) {
      const x = tx + lerp(-3.4, 3.4, r()) * u;
      const rad = u * lerp(0.45, 0.85, r());
      g.fillStyle = r() < 0.5 ? '#2f2b45' : '#3b3550';
      circle(g, x, cityLandY(x) + 0.7 * u, rad);
      g.fill();
    }

    // Houses stacked up the hillsides.
    const tones = ['#6b4a66', '#7d566c', '#8a5c6c', '#a86f6e', '#c98a72', '#e0a67e'];
    const n = Math.floor(((SW * 0.44) / u) * 2.2);
    const lots = [];
    for (let i = 0; i < n; i++) {
      const x = lerp(0.562, 1, r()) * SW;
      const yTop = cityLandY(x) + 0.9 * u;
      const yy = lerp(yTop, hz - 0.5 * u, r());
      lots.push([x, yy, u * lerp(0.6, 1.3, r()), u * lerp(0.45, 0.9, r()), tones[Math.floor(r() * r() * tones.length)], r()]);
    }
    lots.sort((a, b) => a[1] - b[1]);
    for (const [x, yy, w, h, tone, lightRoll] of lots) {
      if (yy < cityLandY(x) + 0.7 * u) continue;
      g.globalAlpha = 0.8;
      g.fillStyle = tone;
      g.fillRect(x, yy - h, w, h);
      g.fillStyle = 'rgba(255,190,140,0.5)';
      g.fillRect(x, yy - h, w * 0.3, h);
      g.globalAlpha = 1;
      if (lightRoll < 0.3) {
        g.fillStyle = 'rgba(255,220,150,0.95)';
        g.fillRect(x + w * 0.5, yy - h * 0.65, 0.2 * u, 0.22 * u);
      }
    }

    // Waterfront, piers and their lights.
    g.fillStyle = '#2c2038';
    g.fillRect(0.553 * SW, hz - 0.35 * u, SW, 0.35 * u + 1);
    for (let i = 0; i < 9; i++) {
      const x = lerp(0.6, 1, r()) * SW;
      g.fillRect(x, hz - 0.7 * u, u * lerp(1.5, 3, r()), 0.7 * u);
    }
    g.fillStyle = 'rgba(255,218,158,0.9)';
    for (let x = 0.56 * SW; x < SW; x += u * lerp(0.9, 2.2, r())) {
      circle(g, x, hz - 0.5 * u, 0.12 * u);
      g.fill();
    }

    sailboat(g, 0.385 * SW, 1.05 * u);
    sailboat(g, 0.515 * SW, 0.8 * u);
  }

  // ------------------------------------------ static layer: the foreground

  function house(g, x, w, base, h, body, bodyLight) {
    const trim = '#f0d9c2';
    const roofH = w * 0.36;
    const top = base - h;

    g.fillStyle = stops(g.createLinearGradient(x, 0, x + w, 0), [[0, bodyLight], [0.3, body], [1, body]]);
    g.fillRect(x, top, w, h + 8 * u);
    g.fillStyle = 'rgba(20,10,30,0.28)';
    g.fillRect(x + w * 0.82, top, w * 0.18, h + 8 * u);

    // Gable with a round attic window.
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(x - 0.4 * u, top);
    g.lineTo(x + w / 2, top - roofH);
    g.lineTo(x + w + 0.4 * u, top);
    g.closePath();
    g.fill();
    g.strokeStyle = trim;
    g.lineWidth = 0.32 * u;
    g.lineJoin = 'miter';
    g.beginPath();
    g.moveTo(x - 0.5 * u, top);
    g.lineTo(x + w / 2, top - roofH);
    g.lineTo(x + w + 0.5 * u, top);
    g.stroke();
    g.fillStyle = trim;
    g.fillRect(x - 0.4 * u, top - 0.15 * u, w + 0.8 * u, 0.42 * u);

    const lit = (wx, wy, ww, wh, on) => {
      g.fillStyle = on
        ? stops(g.createLinearGradient(0, wy, 0, wy + wh), [[0, '#ffe9ad'], [1, '#f5a44e']])
        : '#2b2238';
      g.fillRect(wx, wy, ww, wh);
      g.strokeStyle = trim;
      g.lineWidth = 0.16 * u;
      g.strokeRect(wx, wy, ww, wh);
    };
    circle(g, x + w / 2, top - roofH * 0.42, w * 0.085);
    g.fillStyle = '#ffd88a';
    g.fill();
    g.strokeStyle = trim;
    g.lineWidth = 0.16 * u;
    g.stroke();

    // Bay window on the left, two storeys.
    const bx = x + w * 0.09, bw = w * 0.42;
    g.fillStyle = bodyLight;
    g.fillRect(bx, top + h * 0.1, bw, h);
    g.fillStyle = trim;
    g.fillRect(bx - 0.2 * u, top + h * 0.1 - 0.3 * u, bw + 0.4 * u, 0.3 * u);
    g.fillRect(bx - 0.2 * u, top + h * 0.52, bw + 0.4 * u, 0.22 * u);
    for (const [fy, on] of [[0.17, true], [0.6, false]]) {
      lit(bx + bw * 0.1, top + h * fy, bw * 0.34, h * 0.27, on);
      lit(bx + bw * 0.56, top + h * fy, bw * 0.34, h * 0.27, on || w > 9.5 * u);
    }
    lit(x + w * 0.62, top + h * 0.17, w * 0.2, h * 0.27, false);
    lit(x + w * 0.62, top + h * 0.6, w * 0.2, h * 0.3, true);
  }

  function lampPost(g, x) {
    const base = fgY(x) + 0.3 * u;
    const topY = base - 9 * u;
    g.fillStyle = '#1d1524';
    g.fillRect(x - 0.14 * u, topY, 0.28 * u, 9 * u);
    g.fillRect(x - 0.3 * u, base - 1.2 * u, 0.6 * u, 1.2 * u);
    g.beginPath();
    g.moveTo(x - 0.5 * u, topY);
    g.lineTo(x + 0.5 * u, topY);
    g.lineTo(x + 0.32 * u, topY - 1.1 * u);
    g.lineTo(x - 0.32 * u, topY - 1.1 * u);
    g.closePath();
    g.fillStyle = '#ffe2a0';
    g.fill();
    g.fillStyle = '#1d1524';
    g.fillRect(x - 0.6 * u, topY - 1.3 * u, 1.2 * u, 0.25 * u);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = stops(g.createRadialGradient(x, topY - 0.5 * u, 0, x, topY - 0.5 * u, 4.5 * u), [
      [0, 'rgba(255,214,140,0.7)'], [0.3, 'rgba(255,180,100,0.22)'], [1, 'rgba(255,170,90,0)'],
    ]);
    circle(g, x, topY - 0.5 * u, 4.5 * u);
    g.fill();
    g.globalCompositeOperation = 'source-over';
  }

  function paintFore(g) {
    sceneSpace(g, foreY0);
    const r = rng(777);
    const trace = (dy, x0 = -8, x1 = SW + 8) => {
      for (let x = x0; x <= x1; x += 4) g.lineTo(x, fgY(x) + dy);
    };
    const back = (dy) => {
      for (let x = SW + 8; x >= -8; x -= 4) g.lineTo(x, fgY(x) + dy);
    };

    // Painted-lady style houses stepping up the street.
    const homes = [
      [0.892, 9.2, 12.5, '#5b4c7c', '#b98a94'],
      [0.955, 10, 13.5, '#7a4a60', '#d99a86'],
      [1.02, 9.6, 12.5, '#46587a', '#a590a0'],
    ];
    for (const [xf, w, h, body, light] of homes) {
      const x = xf * SW - (w * u) / 2;
      house(g, x, w * u, fgY(xf * SW) + 0.5 * u, h * u, body, light);
    }

    for (const xf of [0.47, 0.66, 0.83]) lampPost(g, xf * SW);

    // The street: far kerb, roadway with rails and cable slot, near kerb.
    g.beginPath();
    trace(0);
    back(sb);
    g.closePath();
    g.fillStyle = stops(g.createLinearGradient(0, 0.68 * H, 0, H), [[0, '#644a5e'], [1, '#3b2c46']]);
    g.fill();

    g.beginPath();
    trace(sb);
    g.lineTo(SW + 8, H + 8);
    g.lineTo(-8, H + 8);
    g.closePath();
    g.fillStyle = stops(g.createLinearGradient(0, 0.72 * H, 0, H), [[0, '#33263f'], [0.5, '#1e1629'], [1, '#110c19']]);
    g.fill();

    const line = (dy, color, width) => {
      g.beginPath();
      trace(dy);
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    };
    line(0, 'rgba(255,196,140,0.75)', 0.22 * u);
    line(0.42 * sb, 'rgba(255,206,150,0.6)', 0.16 * u);
    line(0.6 * sb, 'rgba(24,14,30,0.8)', 0.2 * u);
    line(0.78 * sb, 'rgba(255,214,160,0.75)', 0.2 * u);
    line(sb, 'rgba(150,110,120,0.9)', 0.3 * u);
    line(sb + 1.5 * u, 'rgba(18,12,26,0.55)', 0.5 * u);

    // Hillside below the street: scrub, grass and California poppies.
    for (let i = 0; i < 30; i++) {
      const x = lerp(0.38, 1.02, r()) * SW;
      const y = fgY(x) + sb + u * lerp(4, 22, r() * r());
      const rad = u * lerp(1.2, 3.2, r());
      g.fillStyle = r() < 0.5 ? 'rgba(30,22,42,0.9)' : 'rgba(44,32,52,0.85)';
      for (let j = 0; j < 4; j++) {
        circle(g, x + lerp(-1, 1, r()) * rad, y + lerp(-0.4, 0.4, r()) * rad, rad * lerp(0.5, 0.9, r()));
        g.fill();
      }
    }
    g.lineCap = 'round';
    for (let i = 0; i < 420; i++) {
      const x = lerp(0.28, 1.02, r()) * SW;
      const y = fgY(x) + sb + u * lerp(1.8, 26, r());
      const len = u * lerp(0.8, 2.2, r());
      g.strokeStyle = r() < 0.3 ? 'rgba(214,140,100,0.4)' : 'rgba(84,62,90,0.8)';
      g.lineWidth = 0.12 * u;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 0.1 * u, y - len * 0.6, x + lerp(-0.7, 0.7, r()) * u, y - len);
      g.stroke();
    }
    for (let i = 0; i < 150; i++) {
      const x = lerp(0.3, 1.02, r()) * SW;
      const y = fgY(x) + sb + u * lerp(2.2, 24, r() * r());
      const rad = u * lerp(0.2, 0.42, r());
      g.strokeStyle = 'rgba(70,84,70,0.8)';
      g.lineWidth = 0.1 * u;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 0.2 * u, y + rad * 3.2);
      g.stroke();
      g.fillStyle = r() < 0.7 ? '#ff8c2e' : '#ffb84d';
      circle(g, x, y, rad);
      g.fill();
      g.fillStyle = 'rgba(255,226,150,0.85)';
      circle(g, x - rad * 0.25, y - rad * 0.25, rad * 0.4);
      g.fill();
    }
  }

  // ---------------------------------------------------------------- movers

  // A double-ended California Street car, so it can run both ways.
  function drawCar(g, x, dir) {
    const y = fgY(x) + sb * 0.78;
    const ang = Math.atan2(fgY(x + 4) - fgY(x - 4), 8);
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.scale(u * 0.9, u * 0.9);
    const rect = (c, rx, ry, rw, rh) => { g.fillStyle = c; g.fillRect(rx, ry, rw, rh); };

    // Contact shadow.
    g.fillStyle = 'rgba(10,6,16,0.5)';
    g.beginPath();
    g.ellipse(0, 0.2, 12.6, 0.6, 0, 0, TAU);
    g.fill();

    // Trucks and wheels.
    for (const tx of [-7, 7]) {
      g.fillStyle = '#221820';
      rr(g, tx - 2.9, -1.95, 5.8, 0.8, 0.25);
      g.fill();
      for (const wx of [tx - 1.3, tx + 1.3]) {
        g.fillStyle = '#17111c';
        circle(g, wx, -0.95, 0.95);
        g.fill();
        g.fillStyle = '#4a3846';
        circle(g, wx, -0.95, 0.38);
        g.fill();
      }
    }
    rect('#2b1b22', -11, -2.8, 22, 1);
    rect('#b58a5a', -11.5, -2.2, 6.6, 0.3);
    rect('#b58a5a', 4.9, -2.2, 6.6, 0.3);

    // Benches and riders in the open ends, seen through the posts.
    for (const s of [-1, 1]) {
      rect('#8a5230', s > 0 ? 5 : -10.7, -6.6, 5.7, 1.5);
      g.fillStyle = 'rgba(50,26,20,0.5)';
      for (let i = 0; i < 3; i++) g.fillRect(s > 0 ? 5 : -10.7, -6.3 + i * 0.45, 5.7, 0.1);
    }
    const rider = (rx, color, standing) => {
      g.fillStyle = color;
      if (standing) {
        rr(g, rx - 0.5, -8.2, 1, 3.3, 0.4);
        g.fill();
        circle(g, rx, -8.75, 0.48);
        g.fill();
      } else {
        rr(g, rx - 0.62, -7.1, 1.24, 2, 0.5);
        g.fill();
        circle(g, rx, -7.65, 0.48);
        g.fill();
      }
    };
    rider(-9.6, '#35263a', false);
    rider(-7.5, '#56364a', false);
    rider(6.3, '#3d2c44', false);
    rider(8.1, '#2e2236', false);
    rider(dir * 10.2, '#241a2c', true);

    // Lower body panel.
    g.fillStyle = stops(g.createLinearGradient(0, -5.1, 0, -2.6), [[0, '#a02c30'], [1, '#6c1921']]);
    rr(g, -11.7, -5.1, 23.4, 2.5, 0.7);
    g.fill();
    g.fillStyle = stops(g.createLinearGradient(-11.7, 0, -1, 0), [[0, 'rgba(255,170,96,0.5)'], [1, 'rgba(255,170,96,0)']]);
    rr(g, -11.7, -5.1, 23.4, 2.5, 0.7);
    g.fill();
    rect('#e9b65a', -11.3, -3.85, 22.6, 0.14);
    rect('#f1ddb8', -11.7, -5.3, 23.4, 0.3);
    // Dash panels and headlamps at both ends.
    for (const s of [-1, 1]) {
      g.fillStyle = '#7a1f26';
      rr(g, s > 0 ? 11.1 : -11.9, -6.6, 0.8, 1.9, 0.3);
      g.fill();
      g.fillStyle = s === dir ? '#fff6cc' : '#d9b98a';
      circle(g, s * 11.95, -4.1, 0.36);
      g.fill();
    }

    // Enclosed centre cabin with lit windows.
    rect('#86242a', -4.6, -9.3, 9.2, 4.1);
    for (let i = 0; i < 4; i++) {
      const wx = -4.05 + i * 2.1;
      g.fillStyle = stops(g.createLinearGradient(0, -8.7, 0, -6.1), [[0, '#fff0b8'], [1, '#f6a94e']]);
      g.fillRect(wx, -8.7, 1.8, 2.6);
      if (i === 1 || i === 2) {
        g.fillStyle = 'rgba(60,34,44,0.85)';
        circle(g, wx + (i === 1 ? 0.7 : 1.1), -6.9, 0.45);
        g.fill();
        g.fillRect(wx + (i === 1 ? 0.1 : 0.5), -6.5, 1.2, 0.4);
      }
      g.strokeStyle = '#f1ddb8';
      g.lineWidth = 0.14;
      g.strokeRect(wx, -8.7, 1.8, 2.6);
      rect('#f1ddb8', wx, -7.95, 1.8, 0.1);
    }

    // Posts.
    for (const px of [-11.4, -9, -6.8, 6.8, 9, 11.4]) rect('#ead3aa', px - 0.14, -9.3, 0.28, 4.1);

    // Letterboard, roof and clerestory.
    rect('#f1ddb8', -11.6, -9.75, 23.2, 0.5);
    g.fillStyle = 'rgba(120,40,40,0.75)';
    for (let i = 0; i < 9; i++) g.fillRect(-3.2 + i * 0.72, -9.6, 0.45, 0.2);
    g.fillStyle = '#d8c2a0';
    rr(g, -12.7, -10.35, 25.4, 0.62, 0.3);
    g.fill();
    rect('rgba(40,22,30,0.5)', -12.4, -9.8, 24.8, 0.1);
    rect('#7a2026', -9.5, -11.2, 19, 0.88);
    g.fillStyle = 'rgba(255,214,130,0.9)';
    for (let i = 0; i < 9; i++) g.fillRect(-8.9 + i * 2.05, -11.02, 1.45, 0.5);
    g.fillStyle = '#cdb593';
    rr(g, -10.3, -11.8, 20.6, 0.62, 0.3);
    g.fill();
    rect('rgba(255,224,170,0.95)', -10, -11.8, 20, 0.13);
    rect('rgba(255,224,170,0.8)', -12.4, -10.35, 24.8, 0.11);
    g.fillStyle = '#e9b65a';
    circle(g, dir * 8.4, -12.1, 0.36);
    g.fill();

    // Warm spill from the cabin and the leading headlamp.
    g.globalCompositeOperation = 'screen';
    g.fillStyle = stops(g.createRadialGradient(0, -7, 0, 0, -7, 8), [[0, 'rgba(255,190,100,0.28)'], [1, 'rgba(255,190,100,0)']]);
    circle(g, 0, -7, 8);
    g.fill();
    g.fillStyle = stops(g.createRadialGradient(dir * 12, -4.1, 0, dir * 12, -4.1, 3.2), [[0, 'rgba(255,236,170,0.85)'], [1, 'rgba(255,220,150,0)']]);
    circle(g, dir * 12, -4.1, 3.2);
    g.fill();
    g.restore();
  }

  // Climb, wait at the top, coast back down, wait at the bottom.
  function carState(t) {
    const ph = (t % 96) / 96;
    const ease = (x) => x * x * (3 - 2 * x);
    let e, dir;
    if (ph < 0.42) { e = ease(ph / 0.42); dir = 1; }
    else if (ph < 0.5) { e = 1; dir = 1; }
    else if (ph < 0.92) { e = 1 - ease((ph - 0.5) / 0.42); dir = -1; }
    else { e = 0; dir = -1; }
    return { x: lerp(0.4, 0.72, e) * SW, dir };
  }

  const gulls = (() => {
    const r = rng(31);
    return Array.from({ length: 7 }, (_, i) => {
      const near = i >= 5;
      return {
        near,
        x: r(),
        y: near ? lerp(0.26, 0.46, r()) : lerp(0.16, 0.44, r()),
        v: (r() < 0.5 ? -1 : 1) * (near ? lerp(5, 7, r()) : lerp(1.6, 3.2, r())),
        s: near ? lerp(2.1, 2.9, r()) : lerp(0.8, 1.5, r()),
        flap: lerp(5, 7.5, r()),
        ph: r() * TAU,
        bob: lerp(0.8, 2.2, r()),
      };
    });
  })();

  function drawGulls(g, t, near) {
    const m = 6 * u;
    const span = SW + 2 * m;
    for (const b of gulls) {
      if (b.near !== near) continue;
      const x = (((b.x * span + t * b.v * u) % span) + span) % span - m;
      const y = b.y * H + Math.sin(t * 0.5 + b.ph) * b.bob * u;
      // Flap in bursts, glide in between.
      const power = 0.22 + 0.78 * Math.max(0, Math.sin(t * 0.33 + b.ph * 2));
      const f = Math.sin(t * b.flap + b.ph) * power + 0.25;
      const s = b.s * u;
      g.strokeStyle = g.fillStyle = near ? '#2a1e30' : 'rgba(58,38,60,0.85)';
      g.lineWidth = Math.max(1, s * 0.13);
      g.lineCap = g.lineJoin = 'round';
      const tipY = y - s * 0.42 * f;
      const midY = y - s * 0.26 - s * 0.24 * f;
      g.beginPath();
      g.moveTo(x - s, tipY);
      g.quadraticCurveTo(x - s * 0.45, midY, x, y);
      g.quadraticCurveTo(x + s * 0.45, midY, x + s, tipY);
      g.stroke();
      g.beginPath();
      g.ellipse(x, y + s * 0.04, s * 0.17, s * 0.085, 0, 0, TAU);
      g.fill();
    }
  }

  const glints = (() => {
    const r = rng(2024);
    const make = (n, sun) => Array.from({ length: n }, () => ({
      a: sun ? (r() + r() + r()) / 1.5 - 1 : r(), // sun glitter clusters around the centre
      d: Math.pow(r(), sun ? 1.5 : 1.25),
      ph: r() * TAU,
      sp: lerp(1.2, 3.4, r()),
      len: lerp(0.6, 1.4, r()),
    }));
    return { sun: make(150, true), bay: make(200, false) };
  })();

  function drawWater(t) {
    const depth = H - hz;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = waterBase;
    ctx.fillRect(0, hz, W, depth);

    // Mirror everything above the waterline, one thin strip at a time, and
    // slide each strip sideways on a wave that grows towards the viewer.
    for (let d = 0; d < depth;) {
      const sh = 1.5 + d * 0.012;
      const p = 13 * Math.log(1 + (d / u) * 0.8);
      const amp = (0.05 + (d / u) * 0.03) * u;
      const dx = amp * (Math.sin(p - t * 1.4) * 0.65 + Math.sin(p * 2.7 + t * 1.9) * 0.35);
      const sy = Math.max(0, hz - d - sh);
      ctx.drawImage(top.c, 0, sy * dpr, top.c.width, sh * dpr, dx - 14, hz + d, W + 28, sh + 0.6);
      d += sh;
    }
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = waterBase;
    ctx.fillRect(0, hz, W, depth);
    ctx.globalAlpha = 1;
    ctx.fillStyle = waterTint;
    ctx.fillRect(0, hz, W, depth);

    // Sun path: a soft column plus flickering glitter.
    const sx = sunX - ox;
    ctx.globalCompositeOperation = 'lighter';
    ctx.save();
    ctx.translate(sx, hz);
    ctx.scale(1, 3.4);
    ctx.fillStyle = stops(ctx.createRadialGradient(0, 0, 0, 0, 0, 11 * u), [
      [0, 'rgba(255,214,140,0.42)'], [0.4, 'rgba(255,170,100,0.14)'], [1, 'rgba(255,150,90,0)'],
    ]);
    ctx.fillRect(-11 * u, 0, 22 * u, 11 * u);
    ctx.restore();

    for (const s of glints.sun) {
      const tw = Math.max(0, Math.sin(t * s.sp + s.ph));
      if (tw < 0.05) continue;
      const d = s.d * depth;
      const persp = 0.12 + s.d;
      const len = u * 3.4 * persp * s.len;
      ctx.fillStyle = `rgba(255,232,170,${(tw * tw * (0.85 - 0.5 * s.d)).toFixed(3)})`;
      ctx.fillRect(sx + s.a * u * (2 + 15 * s.d) - len / 2, hz + d, len, Math.max(1, u * 0.2 * persp));
    }
    for (const s of glints.bay) {
      const tw = Math.max(0, Math.sin(t * s.sp * 0.6 + s.ph));
      if (tw < 0.05) continue;
      const d = s.d * depth;
      const persp = 0.12 + s.d;
      const len = u * 3 * persp * s.len;
      const x = s.a * SW - ox + Math.sin(t * 0.3 + s.ph) * u;
      ctx.fillStyle = `rgba(255,206,160,${(tw * tw * 0.16).toFixed(3)})`;
      ctx.fillRect(x - len / 2, hz + d, len, Math.max(1, u * 0.16 * persp));
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // ------------------------------------------------------------- the frame

  function render(t) {
    // Everything above the waterline is composed into `top` first, so the
    // water can reflect it, fog and gulls included.
    const tg = top.g;
    blit(tg, back);
    drawPuffs(tg, cloudsHigh, t);
    drawPuffs(tg, clouds, t);
    drawPuffs(tg, fogFar, t);
    blit(tg, bridge);
    drawPuffs(tg, fogGate, t);
    blit(tg, city);
    drawPuffs(tg, fogCity, t);
    drawGulls(tg, t, false);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(top.c, 0, 0);
    drawWater(t);

    sceneSpace(ctx);
    drawPuffs(ctx, fogWater, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(fore.c, 0, Math.round(foreY0 * dpr));
    sceneSpace(ctx);
    const car = carState(t);
    drawCar(ctx, car.x, car.dir);
    drawGulls(ctx, t, true);

    // Grade: sun bloom over everything, vignette, a little grain.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = stops(ctx.createRadialGradient(sunX - ox, sunY, 0, sunX - ox, sunY, 48 * u), [
      [0, 'rgba(255,200,120,0.3)'], [0.4, 'rgba(255,150,90,0.1)'], [1, 'rgba(255,140,90,0)'],
    ]);
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // Start a little way into the loop so the first frame is well composed.
  const T0 = 22;
  let raf = 0;
  let resizeQueued = false;

  function tick(now) {
    render(T0 + now / 1000);
    raf = requestAnimationFrame(tick);
  }

  function start() {
    cancelAnimationFrame(raf);
    layout();
    render(T0 + performance.now() / 1000);
    if (!reduceMotion.matches) raf = requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      start();
    });
  });
  reduceMotion.addEventListener('change', start);
  start();
})();
