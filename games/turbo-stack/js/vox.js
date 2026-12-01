'use strict';
// Voxel volumes and their conversion to sprite stacks.
//
// A model is authored as a small voxel grid (x = forward, y = sideways, z = up).
// Baking slices it into one image per z layer; the renderer draws those layers
// bottom to top, each shifted up a pixel, which is all "sprite stacking" is.

const VOX_PRESENT = 0x1000000;
const VOX_EMIT = 0x2000000;        // emissive: skips baked shading
function EM(c) { return c | VOX_EMIT; }

class Vox {
  constructor(sx, sy, sz) {
    this.sx = sx; this.sy = sy; this.sz = sz;
    this.d = new Int32Array(sx * sy * sz);
  }
  inb(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.sx && y < this.sy && z < this.sz; }
  set(x, y, z, c) {
    x |= 0; y |= 0; z |= 0;
    if (this.inb(x, y, z)) this.d[(z * this.sy + y) * this.sx + x] = c | VOX_PRESENT;
  }
  clear(x, y, z) {
    x |= 0; y |= 0; z |= 0;
    if (this.inb(x, y, z)) this.d[(z * this.sy + y) * this.sx + x] = 0;
  }
  get(x, y, z) {
    if (!this.inb(x, y, z)) return 0;
    return this.d[(z * this.sy + y) * this.sx + x];
  }
  box(x0, y0, z0, x1, y1, z1, c) {
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, z, c);
    return this;
  }
  erase(x0, y0, z0, x1, y1, z1) {
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.clear(x, y, z);
    return this;
  }
  ball(cx, cy, cz, rx, ry, rz, c) {
    for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++)
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1) this.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
        }
    return this;
  }
  cyl(cx, cy, z0, z1, r, c) { return this.cone(cx, cy, z0, z1, r, r, c); }
  cone(cx, cy, z0, z1, r0, r1, c) {
    for (let z = z0; z <= z1; z++) {
      const r = z1 === z0 ? r0 : lerp(r0, r1, (z - z0) / (z1 - z0));
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.25) this.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
        }
    }
    return this;
  }
  // fn(x, y, z) -> colour to place, or undefined to leave the cell alone
  fill(fn) {
    for (let z = 0; z < this.sz; z++) for (let y = 0; y < this.sy; y++) for (let x = 0; x < this.sx; x++) {
      const c = fn(x, y, z);
      if (c !== undefined && c !== null && c !== false) this.set(x, y, z, c);
    }
    return this;
  }
  // fn(x, y, z, current) -> new colour for an existing voxel, or undefined to keep it
  paint(fn) {
    for (let z = 0; z < this.sz; z++) for (let y = 0; y < this.sy; y++) for (let x = 0; x < this.sx; x++) {
      const cur = this.get(x, y, z);
      if (!cur) continue;
      const c = fn(x, y, z, cur & 0xffffff, cur);
      if (c !== undefined && c !== null && c !== false) this.set(x, y, z, c);
    }
    return this;
  }
  isTop(x, y, z) { return !this.get(x, y, z + 1); }
}

const BAKE_LX = -0.64, BAKE_LY = -0.77;   // baked side light, in model space

function bakeModel(v, opt = {}) {
  const { sx, sy, sz } = v;
  const m = {
    w: sx, d: sy, h: sz,
    px: opt.px !== undefined ? opt.px : sx / 2,
    py: opt.py !== undefined ? opt.py : sy / 2,
    cw: sx + 2, ch: sy + 2,
    cols: 1, atlas: null, shadow: null, vox: v, tints: null,
  };
  m.cols = Math.min(sz, Math.max(1, Math.floor(2040 / m.cw)));
  if (!HAS_DOM) return m;

  const rows = Math.ceil(sz / m.cols);
  const cv = makeCanvas(m.cols * m.cw, rows * m.ch);
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(cv.width, cv.height);
  const u32 = new Uint32Array(img.data.buffer);
  const grain = opt.grain || 0, seed = opt.seed || 7;
  const foot = new Uint8Array(sx * sy);

  for (let z = 0; z < sz; z++) {
    const ox = (z % m.cols) * m.cw + 1, oy = ((z / m.cols) | 0) * m.ch + 1;
    for (let y = 0; y < sy; y++) for (let x = 0; x < sx; x++) {
      const c = v.get(x, y, z);
      if (!c) continue;
      foot[y * sx + x] = 1;
      let col = c & 0xffffff;
      if (!(c & VOX_EMIT)) {
        let f;
        if (!v.get(x, y, z + 1)) {
          f = 1.05;
        } else {
          let nx = 0, ny = 0;
          if (!v.get(x + 1, y, z)) nx += 1;
          if (!v.get(x - 1, y, z)) nx -= 1;
          if (!v.get(x, y + 1, z)) ny += 1;
          if (!v.get(x, y - 1, z)) ny -= 1;
          if (nx || ny) f = 0.76 + 0.15 * ((nx * BAKE_LX + ny * BAKE_LY) / Math.hypot(nx, ny));
          else f = 0.72;
        }
        if (opt.ao !== false) f *= 0.84 + 0.16 * Math.min(1, z / 4);
        if (grain) f *= 1 + (hash3(x, y, z, seed) - 0.5) * grain;
        col = shadeCol(col, f);
      }
      u32[(oy + y) * cv.width + ox + x] = abgr(col);
    }
  }
  ctx.putImageData(img, 0, 0);
  m.atlas = cv;

  const sh = makeCanvas(m.cw, m.ch);
  const sctx = sh.getContext('2d');
  const simg = sctx.createImageData(m.cw, m.ch);
  const s32 = new Uint32Array(simg.data.buffer);
  for (let y = 0; y < sy; y++) for (let x = 0; x < sx; x++) if (foot[y * sx + x]) s32[(y + 1) * m.cw + x + 1] = 0xff000000;
  sctx.putImageData(simg, 0, 0);
  m.shadow = sh;
  return m;
}

// A flat-coloured copy of a model's atlas, for flashes and the hyper glow.
function tintedAtlas(m, color) {
  if (!m.tints) m.tints = new Map();
  let t = m.tints.get(color);
  if (t) return t;
  t = makeCanvas(m.atlas.width, m.atlas.height);
  const c = t.getContext('2d');
  c.drawImage(m.atlas, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, t.width, t.height);
  m.tints.set(color, t);
  return t;
}
