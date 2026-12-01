// A small GIF writer for the isometric page's animated download (the author, 18 Nov 2026: "if you select a GIF, it will
// download an animated version, like maybe 5 seconds looping"). No library: a median-cut palette of at most 255 colours
// over all the frames (pixel art seldom needs more), frames after the first holding only what changed (the rest clear,
// cut to the changed box), and plain LZW. Frames come in as RGBA pictures of one size, all opaque.
//   gifFromFrames(frames: Uint8ClampedArray[] (w*h*4 each), w, h, {scale: 1|2|4 (hard pixels), delay: ms a frame}) -> Blob
const medianCut = (cols, counts, n) => { // cols: array of [r,g,b]; returns a palette of at most n colours
  let boxes = [cols.map((c, i) => i)];
  const range = b => { let lo = [255, 255, 255], hi = [0, 0, 0]; for (const i of b) for (let k = 0; k < 3; k++) { const v = cols[i][k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } const d = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], k = d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2; return [d[k], k]; };
  while (boxes.length < n) { let bi = -1, bd = 0, bk = 0; for (let i = 0; i < boxes.length; i++) { if (boxes[i].length < 2) continue; const [d, k] = range(boxes[i]); if (d > bd) { bd = d; bi = i; bk = k; } } if (bi < 0) break;
    const b = boxes[bi].sort((p, q) => cols[p][bk] - cols[q][bk]); let tot = 0; for (const i of b) tot += counts[i]; let acc = 0, cut = 1; for (let i = 0; i < b.length - 1; i++) { acc += counts[b[i]]; if (acc >= tot / 2) { cut = i + 1; break; } cut = i + 1; } boxes.splice(bi, 1, b.slice(0, cut), b.slice(cut)); }
  return boxes.map(b => { let r = 0, g = 0, bl = 0, t = 0; for (const i of b) { const c = counts[i]; r += cols[i][0] * c; g += cols[i][1] * c; bl += cols[i][2] * c; t += c; } return [Math.round(r / t), Math.round(g / t), Math.round(bl / t)]; }); };
function lzw(idx, out) { // 8-bit indices -> GIF image data sub-blocks pushed to `out` (an array of numbers)
  const MIN = 8, CLEAR = 256, END = 257; out.push(MIN); let size = 9, next = 258, cur = 0, bits = 0, block = []; const dict = new Map();
  const emit = code => { cur |= code << bits; bits += size; while (bits >= 8) { block.push(cur & 255); cur >>>= 8; bits -= 8; if (block.length === 255) { out.push(255); for (const v of block) out.push(v); block = []; } } };
  emit(CLEAR); let p = idx[0];
  for (let i = 1; i < idx.length; i++) { const c = idx[i], key = p * 256 + c, hit = dict.get(key); if (hit !== undefined) { p = hit; continue; } emit(p); if (next < 4096) { dict.set(key, next++); if (next > (1 << size) && size < 12) size++; } else { emit(CLEAR); dict.clear(); size = 9; next = 258; } p = c; }
  emit(p); emit(END); if (bits > 0) block.push(cur & 255); if (block.length) { out.push(block.length); for (const v of block) out.push(v); } out.push(0); }
export function gifFromFrames(frames, w, h, o = {}) { const K = o.scale || 1, delay = Math.max(2, Math.round((o.delay || 100) / 10)), n = w * h;
  // the palette, over every frame
  const seen = new Map(); for (const f of frames) for (let i = 0; i < n; i++) { const q = i * 4, key = (f[q] << 16) | (f[q + 1] << 8) | f[q + 2]; seen.set(key, (seen.get(key) || 0) + 1); }
  const keys = [...seen.keys()], cols = keys.map(k => [k >> 16, (k >> 8) & 255, k & 255]), pal = keys.length <= 255 ? cols : medianCut(cols, keys.map(k => seen.get(k)), 255), toIdx = new Map();
  if (keys.length <= 255) keys.forEach((k, i) => toIdx.set(k, i)); else for (let i = 0; i < keys.length; i++) { const c = cols[i]; let best = 0, bd = 1e9; for (let j = 0; j < pal.length; j++) { const d = (c[0] - pal[j][0]) ** 2 + (c[1] - pal[j][1]) ** 2 + (c[2] - pal[j][2]) ** 2; if (d < bd) { bd = d; best = j; } } toIdx.set(keys[i], best); }
  const out = [], w16 = v => { out.push(v & 255, (v >> 8) & 255); }, str = s => { for (const ch of s) out.push(ch.charCodeAt(0)); };
  str('GIF89a'); w16(w * K); w16(h * K); out.push(0xf7, 0, 0); for (let i = 0; i < 256; i++) { const c = pal[i] || [0, 0, 0]; out.push(c[0], c[1], c[2]); }
  out.push(0x21, 0xff, 11); str('NETSCAPE2.0'); out.push(3, 1, 0, 0, 0); // loop for ever
  let prev = null; const T = 255;
  frames.forEach((f, fi) => { const idx = new Uint8Array(n); for (let i = 0; i < n; i++) { const q = i * 4; idx[i] = toIdx.get((f[q] << 16) | (f[q + 1] << 8) | f[q + 2]); }
    let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1, pix = idx;
    if (prev) { x0 = w; y0 = h; x1 = -1; y1 = -1; pix = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (idx[i] === prev[i]) pix[i] = T; else { pix[i] = idx[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } if (x1 < 0) { x0 = y0 = x1 = y1 = 0; } }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, big = new Uint8Array(bw * K * bh * K); for (let y = 0; y < bh; y++) { const row = (y * K) * bw * K; for (let x = 0; x < bw; x++) { const v = pix[(y0 + y) * w + x0 + x]; for (let a = 0; a < K; a++) big[row + x * K + a] = v; } for (let b = 1; b < K; b++) big.copyWithin(row + b * bw * K, row, row + bw * K); }
    out.push(0x21, 0xf9, 4, prev ? 0x05 : 0x04, delay & 255, delay >> 8, T, 0); out.push(0x2c); w16(x0 * K); w16(y0 * K); w16(bw * K); w16(bh * K); out.push(0); lzw(big, out); prev = idx; });
  out.push(0x3b); return new Blob([new Uint8Array(out)], {type: 'image/gif'}); }
