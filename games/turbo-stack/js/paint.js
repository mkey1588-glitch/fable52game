'use strict';
// Paints a track's ground texture pixel by pixel from its distance field,
// in the palette of its theme. Browser only.

const THEMES = {
  meadow: {
    terrain: [0x4a9c4e, 0x5cb155, 0x74c365, 0x3f8c47],
    road: [0x474a59, 0x535766, 0x626676], line: 0xf2f2e6, dash: 0xd9d9cc,
    curbA: 0xe04a4a, curbB: 0xf2f2e6, shoulder: [0xb89468, 0xa5825a],
    water: [0x3f7fd0, 0x4f9be0, 0xc8ecff], shore: 0xe8d28a,
    deco: [0xfff2a0, 0xffffff, 0xf29bb8, 0xff8a5c],
    ice: [0x9fd4f0, 0xb9e3f7, 0xe4f6ff],
    sun: [0.62, 0.42], shadow: 0.72, grade: null,
    dust: [0x74c365, 0xb89468], sky: '#5cb155',
  },
  desert: {
    terrain: [0xe2b76a, 0xebc67c, 0xf3d691, 0xd4a55a],
    road: [0x63544f, 0x70605a, 0x7f6f68], line: 0xf6e7c1, dash: 0xe0cfa6,
    curbA: 0xd9682e, curbB: 0xf6e7c1, shoulder: [0xc9995a, 0xb8884e],
    water: [0x2a9d98, 0x3fc0b4, 0xd7fff4], shore: 0x8fc46a,
    deco: [0xc9995a, 0xb8884e, 0xfbe7b0],
    ice: [0x9fd4f0, 0xb9e3f7, 0xe4f6ff],
    sun: [0.7, 0.3], shadow: 0.74, grade: null,
    dust: [0xf3d691, 0xd4a55a], sky: '#ebc67c',
  },
  snow: {
    terrain: [0xdbe7f5, 0xeaf2fb, 0xfbfdff, 0xc3d5ec],
    road: [0x4a5266, 0x566076, 0x66718a], line: 0xffffff, dash: 0xcfd9ea,
    curbA: 0x3f8ae0, curbB: 0xffffff, shoulder: [0xb7c8de, 0xa5b8d2],
    water: [0x3b6fb0, 0x4f8fd0, 0xdff3fc], shore: 0xa9d6f2,
    deco: [0xffffff, 0xc3d5ec],
    ice: [0x8ecdf0, 0xb4e2f8, 0xe9f8ff],
    sun: [0.66, 0.38], shadow: 0.8, grade: null,
    dust: [0xffffff, 0xdbe7f5], sky: '#eaf2fb',
  },
  city: {
    terrain: [0x343a5c, 0x3d446b, 0x4a5280, 0x272c48],
    road: [0x2b2f47, 0x333852, 0x40466a], line: 0x38e8ff, dash: 0xfeae34,
    curbA: 0xff3fa4, curbB: 0x2b2f47, shoulder: [0x4a4670, 0x3d3a60],
    water: [0x152a5e, 0x1e3c82, 0x58b4ff], shore: 0x4a5280,
    deco: [0x4a5280, 0x58b4ff],
    ice: [0x9fd4f0, 0xb9e3f7, 0xe4f6ff],
    sun: [0.5, 0.5], shadow: 0.82, grade: '#8f8fd6',
    dust: [0x4a5280, 0x8b9bb4], sky: '#343a5c',
  },
};

function terrainColor(theme, T, x, y, seed, variant) {
  const bay = BAYER4[(y & 3) * 4 + (x & 3)] - 0.5;
  if (theme === 'desert') {
    const n = vnoise(x / 16, y / 16, seed, 8);
    const r = Math.sin((x * 2 + y) / 32 * TAU + n * 5) * 0.5 + 0.5;
    const v = r * 0.5 + n * 0.5 + bay * 0.22 - (variant ? 0.2 : 0);
    return v < 0.3 ? T[3] : v < 0.5 ? T[0] : v < 0.74 ? T[1] : T[2];
  }
  if (theme === 'snow') {
    const n = vnoise(x / 16, y / 16, seed, 8) * 0.7 + vnoise(x / 4, y / 4, seed + 1, 32) * 0.3;
    if (hash2(x, y, seed + 4) > 0.996) return 0xffffff;
    const v = n + bay * 0.3 - (variant ? 0.2 : 0);
    return v < 0.28 ? T[3] : v < 0.48 ? T[0] : v < 0.78 ? T[1] : T[2];
  }
  if (theme === 'city') {
    if ((x & 31) === 0 || (y & 31) === 0) return T[3];
    const tile = hash2((x >> 5) & 3, (y >> 5) & 3, seed + 3);
    if (hash2(x >> 1, y >> 1, seed) > 0.965) return T[2];
    return (tile > 0.55) !== !!variant ? T[1] : T[0];
  }
  const n = vnoise(x / 16, y / 16, seed, 8) * 0.65 + vnoise(x / 4, y / 4, seed + 1, 32) * 0.35;
  const stripe = (((x + y) >> 5) & 1) ? 0.05 : -0.05;
  const v = n + stripe + bay * 0.26 - (variant ? 0.2 : 0);
  return v < 0.3 ? T[3] : v < 0.5 ? T[0] : v < 0.72 ? T[1] : T[2];
}

function paintGround(t) {
  const th = THEMES[t.theme], W = t.W, H = t.H, N = t.n, ds = t.ds, L = t.length;
  const { fe, fs, fo, gw, gh } = t;
  const seed = t.seed;
  const abg = c => abgr(c);

  // terrain tiles (normal + patch variant); the normal one also fills beyond the map
  const tiles = [new Uint32Array(128 * 128), new Uint32Array(128 * 128)];
  for (let v = 0; v < 2; v++) for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    tiles[v][y * 128 + x] = abg(terrainColor(t.theme, th.terrain, x, y, seed, v));
  }
  const tileCv = makeCanvas(128, 128);
  {
    const c = tileCv.getContext('2d'), im = c.createImageData(128, 128);
    new Uint32Array(im.data.buffer).set(tiles[0]);
    c.putImageData(im, 0, 0);
  }

  const cv = makeCanvas(W, H);
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(W, H);
  const u32 = new Uint32Array(img.data.buffer);

  const road = th.road.map(abg), lineC = abg(th.line), dashC = abg(th.dash);
  const curbA = abg(th.curbA), curbB = abg(th.curbB);
  const sh = th.shoulder.map(abg), water = th.water.map(abg), shore = abg(th.shore);
  const deco = th.deco.map(abg), ice = th.ice.map(abg);
  const chkA = abg(0xf4f4f4), chkB = abg(0x1c1c26);
  const rubber = abg(shadeCol(th.road[0], 0.86));
  const hasWater = t.water.length > 0;
  const slotS = t.slots.map(s => s.idx * ds), slotO = t.slots.map((s, i) => (i % 2 ? 1 : -1) * 22);

  for (let py = 0; py < H; py++) {
    const gy = py >> 1, by = (py & 3) * 4, ty = (py & 127) * 128;
    for (let px = 0; px < W; px++) {
      const c = gy * gw + (px >> 1);
      let e = fe[c];
      const bay = BAYER4[by + (px & 3)];
      let col;
      if (e < 30) {
        // smooth the edge distance between field cells so lines stay crisp
        const fx = (px - 0.5) / 2, fy = (py - 0.5) / 2;
        const ix = fx | 0, iy = fy | 0;
        if (ix >= 0 && iy >= 0 && ix < gw - 1 && iy < gh - 1) {
          const c0 = iy * gw + ix, a = fe[c0], b = fe[c0 + 1], d = fe[c0 + gw], g = fe[c0 + gw + 1];
          if (a < 900 && b < 900 && d < 900 && g < 900) {
            const ux = fx - ix, uy = fy - iy;
            e = (a + (b - a) * ux) * (1 - uy) + (d + (g - d) * ux) * uy;
          }
        }
        const s = fs[c], o = fo[c];
        const si = Math.min(N - 1, (s / ds) | 0);
        if (e < -6) {
          if (t.ice[si]) {
            const n = vnoise(px / 26, py / 6, seed + 31);
            col = n > 0.62 ? ice[2] : n > 0.4 ? ice[1] : ice[0];
            if (hash2(px, py, seed + 2) > 0.985) col = ice[2];
          } else {
            const h = hash2(px >> 1, py >> 1, seed + 20);
            col = h < 0.07 ? road[0] : h > 0.94 ? road[2] : road[1];
            const lo = Math.abs(o - t.lineOff[si]);
            if (lo < 11 && bay < 0.42 * (1 - lo / 11)) col = rubber;
            if (o > -1.6 && o < 1.6 && (s % 48) < 22 && !t.curb[si]) col = dashC;
          }
          if (s < 12) col = ((((s / 4) | 0) + (((o + 400) / 4) | 0)) & 1) ? chkA : chkB;
          else if (s > L - 190) {
            for (let k = 0; k < 8; k++) {
              const ds2 = s - slotS[k], dl = Math.abs(o - slotO[k]);
              if (ds2 > 12 && ds2 < 15 && dl < 10) col = lineC;
              else if (ds2 > 5 && ds2 <= 12 && dl > 8.5 && dl < 10) col = lineC;
            }
          }
        } else if (e < -3) {
          col = lineC;
        } else if (e < 0) {
          col = road[0];
        } else if (e < 8 && t.curb[si]) {
          col = (((s / 10) | 0) & 1) ? curbA : curbB;
        } else if (e < 17 && bay < 1.15 - (e - 2) / 14) {
          col = hash2(px >> 1, py >> 1, seed + 21) > 0.5 ? sh[0] : sh[1];
        }
      }
      if (col === undefined) {
        // open terrain
        let wv = 9;
        if (hasWater) wv = t.waterVal(px, py);
        if (wv < 1 && e > 16) {
          if (wv > 0.9) col = (hash2(px >> 1, py >> 1, seed + 8) > 0.25) ? water[2] : water[1];
          else {
            const n = vnoise(px / 14, py / 7, seed + 40);
            col = (wv * 0.7 + n * 0.5 + (bay - 0.5) * 0.25) > 0.62 ? water[1] : water[0];
            if (hash2(px >> 1, py, seed + 9) > 0.988) col = water[2];
          }
        } else if (wv < 1.16 && e > 16 && bay < 1.5 - (wv - 1) / 0.16 * 1.2) {
          col = shore;
        } else {
          const fade = Math.min(px, py, W - px, H - py) / 220;
          let patch = vnoise(px / 260, py / 260, seed + 50);
          if (fade < 1) patch = 0.5 + (patch - 0.5) * Math.max(0, fade);
          const variant = (patch + (bay - 0.5) * 0.12) > 0.6 ? 1 : 0;
          col = tiles[variant][ty + (px & 127)];
          if (e > 22 && th.deco.length && fade > 0.4) {
            const h = hash2(px >> 1, py >> 1, seed + 60);
            if (h < 0.0035) col = deco[(h * 1e5 | 0) % deco.length];
          }
        }
      }
      u32[py * W + px] = col;
    }
  }

  // boost pads and ramps
  const stamp = (obj, fn) => {
    const R = Math.hypot(obj.hl, obj.hwid) + 2, ca = Math.cos(obj.ang), sa = Math.sin(obj.ang);
    for (let py = Math.floor(obj.y - R); py <= obj.y + R; py++) for (let px = Math.floor(obj.x - R); px <= obj.x + R; px++) {
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const dx = px + 0.5 - obj.x, dy = py + 0.5 - obj.y;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (Math.abs(u) > obj.hl || Math.abs(v) > obj.hwid) continue;
      const col = fn(u, v);
      if (col !== undefined) u32[py * W + px] = abg(col);
    }
  };
  for (const p of t.pads) stamp(p, (u, v) => {
    if (Math.abs(u) > p.hl - 2 || Math.abs(v) > p.hwid - 2) return 0x3a1d2b;
    return mod(u - Math.abs(v) * 0.9, 10) < 5 ? 0xf77622 : 0xfee761;
  });
  for (const p of t.ramps) stamp(p, (u, v) => {
    if (Math.abs(v) > p.hwid - 2) return 0x262b44;
    if (u < -p.hl + 3) return (mod(v, 8) < 4) ? 0xfee761 : 0x262b44;
    const f = (u + p.hl) / (p.hl * 2);
    return mod(u - Math.abs(mod(v, 12) - 6) * 0.8, 7) < 2.2 ? 0xffffff : mixCol(0x3a6ea5, 0x9fd4f0, f);
  });

  // baked scenery shadows
  const mask = new Uint8Array(W * H);
  const sunX = th.sun[0], sunY = th.sun[1];
  for (const p of t.props) {
    if (!p.m) continue;
    const m = getModel(p.m), v = m.vox;
    const ca = Math.cos(p.a), sa = Math.sin(p.a), rot = p.a !== 0;
    for (let z = 0; z < v.sz; z++) {
      const ox = p.x + sunX * z * 0.62, oy = p.y + sunY * z * 0.62;
      for (let y = 0; y < v.sy; y++) for (let x = 0; x < v.sx; x++) {
        if (!v.d[(z * v.sy + y) * v.sx + x]) continue;
        const lx = x + 0.5 - m.px, ly = y + 0.5 - m.py;
        const wx = (ox + lx * ca - ly * sa) | 0, wy = (oy + lx * sa + ly * ca) | 0;
        if (wx < 1 || wy < 1 || wx >= W - 1 || wy >= H - 1) continue;
        mask[wy * W + wx] = 1;
        if (rot) mask[wy * W + wx + 1] = 1;
      }
    }
  }
  const sf = Math.round(th.shadow * 256);
  for (let i = 0; i < W * H; i++) {
    if (!mask[i]) continue;
    const c = u32[i];
    u32[i] = (0xff000000 | ((((c >> 16) & 255) * sf >> 8) << 16) | ((((c >> 8) & 255) * sf >> 8) << 8) | ((c & 255) * sf >> 8)) >>> 0;
  }

  ctx.putImageData(img, 0, 0);
  return { canvas: cv, tile: tileCv };
}

// A small top-down map for the HUD and the track picker.
function makeMinimap(t, size) {
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  for (let i = 0; i < t.n; i++) {
    minX = Math.min(minX, t.x[i]); maxX = Math.max(maxX, t.x[i]);
    minY = Math.min(minY, t.y[i]); maxY = Math.max(maxY, t.y[i]);
  }
  const pad = 5, sc = (size - pad * 2) / Math.max(maxX - minX, maxY - minY);
  const w = Math.ceil((maxX - minX) * sc) + pad * 2, h = Math.ceil((maxY - minY) * sc) + pad * 2;
  const cv = makeCanvas(w, h), c = cv.getContext('2d');
  const map = (x, y) => [pad + (x - minX) * sc, pad + (y - minY) * sc];
  const plot = (col, r) => {
    c.fillStyle = col;
    for (let i = 0; i < t.n; i++) {
      const [mx, my] = map(t.x[i], t.y[i]);
      c.fillRect(Math.round(mx - r), Math.round(my - r), r * 2 + 1, r * 2 + 1);
    }
  };
  plot('rgba(10,12,24,0.85)', 2);
  plot('#e8ecf8', 1);
  const [sx, sy] = map(t.x[0], t.y[0]);
  c.fillStyle = '#feae34';
  c.fillRect(Math.round(sx - 2), Math.round(sy - 2), 5, 5);
  return { canvas: cv, map, w, h };
}
