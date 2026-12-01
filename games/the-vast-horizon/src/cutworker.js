// Cut a generated picture out of its flat background. Runs in a worker, so the game never stutters when pictures arrive
// (the same function also runs on the main thread as a fallback).
//   'white': a painted object on white paper (silhouettes, creatures, everything standing or floating)
//   'black': a bright painting on black (cloud banks)
// Returns RGBA premultiplied in linear light, bottom row first, trimmed to the content. A premultiplied texture filters
// cleanly at every size: no dark or white fringe around the cut-out (the shader divides the alpha back out).
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LIN = new Float32Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
const ENC = new Uint8Array(4097);
for (let i = 0; i <= 4096; i++) { const l = i / 4096; ENC[i] = Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }

// separable box filter: the largest value (max) or the mean within radius r
function filt(src, W, H, r, max) {
  const tmp = new Float32Array(W * H), dst = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = 0, n = 0;
    for (let k = -r; k <= r; k++) { const xx = x + k; if (xx < 0 || xx >= W) continue; const s = src[y * W + xx]; if (max) { if (s > v) v = s; } else { v += s; n++; } }
    tmp[y * W + x] = max ? v : v / n;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = 0, n = 0;
    for (let k = -r; k <= r; k++) { const yy = y + k; if (yy < 0 || yy >= H) continue; const s = tmp[yy * W + x]; if (max) { if (s > v) v = s; } else { v += s; n++; } }
    dst[y * W + x] = max ? v : v / n;
  }
  return dst;
}
function bil(a, sw, sh, x, y) {
  const fx = Math.min(sw - 1.001, Math.max(0, x)), fy = Math.min(sh - 1.001, Math.max(0, y)), x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, i = y0 * sw + x0;
  return (a[i] * (1 - tx) + a[i + 1] * tx) * (1 - ty) + (a[i + sw] * (1 - tx) + a[i + sw + 1] * tx) * ty;
}

// a painted object on flat paper of colour bg. Returns the alpha (and takes the paper's colour back out of the edges).
// prev: pixels already known to be outside (second pass, when the object sat on a painted patch).
function keyFlat(p, W, H, bg, prev, lo = 0.035, hi = 0.14) {
  const N = W * H, A = new Float32Array(N), dist = new Float32Array(N);
  for (let i = 0; i < N; i++) dist[i] = Math.hypot(p[i * 4] - bg[0], p[i * 4 + 1] - bg[1], p[i * 4 + 2] - bg[2]) / 255;
  // the paper around the object: everything reached from the border through near-paper pixels. Pale paint enclosed
  // inside the object (glass, mist, highlights) is not paper and stays opaque; only pure paper holes are cut inside.
  const out = new Float32Array(N), stack = new Int32Array(N); let sp = 0;
  const push = i => { if (!out[i] && !(prev && prev[i]) && dist[i] < hi) { out[i] = 1; stack[sp++] = i; } };
  if (prev) { for (let i = 0; i < N; i++) if (prev[i]) { const x = i % W; if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); } }
  else { for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); } for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); } }
  while (sp) { const i = stack[--sp], x = i % W; if (x > 0) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); }
  // enclosed pure paper: a real opening (between branches, under an arch) is cut out; a small speck is a painted
  // highlight and stays
  const hole = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (!out[i] && !hole[i] && !(prev && prev[i]) && dist[i] < 0.045) {
    let n = 0, m = 0; stack[m++] = i; hole[i] = 2;
    while (n < m) { const j = stack[n++], x = j % W;
      for (const q of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (q >= 0 && q < N && !out[q] && !hole[q] && !(prev && prev[q]) && dist[q] < 0.045) { hole[q] = 2; stack[m++] = q; } }
    const v = m >= 140 ? 1 : 3; for (let k = 0; k < m; k++) hole[stack[k]] = v;
  }
  for (let i = 0; i < N; i++) { if (hole[i] === 1) out[i] = 1; else hole[i] = 0; }
  if (prev) for (let i = 0; i < N; i++) if (prev[i]) { out[i] = 1; dist[i] = 0; }
  const near = filt(out, W, H, 1, true), dmax = filt(dist, W, H, 2, true), dwide = filt(dist, W, H, 6, true);
  for (let i = 0; i < N; i++) {
    if (prev && prev[i]) { A[i] = 0; continue; }
    const d = dist[i];
    // an edge pixel is "some paint over paper": how much paint = its distance to the paper against the full paint nearby
    const t = Math.min(1, d / Math.max(0.92 * dmax[i], 0.03));
    let a = 1;
    if (hole[i]) a = Math.min(ss(0.03, 0.07, d), t);
    else if (out[i]) a = Math.min(ss(lo, hi, d), d / Math.max(0.6 * dwide[i], 0.03));   // a pale halo around strong paint is paper, not paint
    else if (near[i] > 0) a = t;
    if (a > 0.004 && a < 0.996) {   // take the paper's colour back out of the edge colour
      const k = (1 - a) / a, j = i * 4;
      p[j] = Math.min(255, Math.max(0, p[j] + (p[j] - bg[0]) * k)); p[j + 1] = Math.min(255, Math.max(0, p[j + 1] + (p[j + 1] - bg[1]) * k)); p[j + 2] = Math.min(255, Math.max(0, p[j + 2] + (p[j + 2] - bg[2]) * k));
    }
    A[i] = a;
  }
  return { A, out };
}

export function keyPixels(p, W, H, mode) {
  const N = W * H; let A;
  if (mode === 'black') {
    A = new Float32Array(N);
    // a cloud bank on black: luminous vapour. A pixel is "some cloud over black": its alpha is how bright it is against
    // the brightest paint nearby, its colour that paint's level. Dim parts become thin cloud that lets the sky through,
    // so the shading of a cloud always belongs to the sky behind it, and there is never a dark rim or halo.
    const q = 4, sw = Math.ceil(W / q), sh = Math.ceil(H / q), mx = new Float32Array(sw * sh), M = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, m = Math.max(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) / 255, j = (y >> 2) * sw + (x >> 2);
      M[i] = m; if (m > mx[j]) mx[j] = m;
    }
    const F = filt(filt(mx, sw, sh, 5, true), sw, sh, 2, false);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, m = M[i];
      const rim = Math.min(1, m / Math.max(0.78 * bil(F, sw, sh, (x + 0.5) / q - 0.5, (y + 0.5) / q - 0.5), 0.1));
      A[i] = ss(0.03, 0.12, m) * Math.pow(rim, 0.85);
      if (rim < 0.999) { const s = 1 / Math.max(rim, 0.34); p[i * 4] = Math.min(255, p[i * 4] * s); p[i * 4 + 1] = Math.min(255, p[i * 4 + 1] * s); p[i * 4 + 2] = Math.min(255, p[i * 4 + 2] * s); }
    }
    // a bank that runs off its picture would end in a straight cut. On each side the painting touches, the vapour trails
    // off over a long distance, and not along a line: each streak ends at its own place (the end wanders with a slow
    // noise across the bank), as a real bank frays out. A side it does not touch only gets a thin safety fade.
    const bx = Math.max(2, Math.round(0.015 * W)), by = Math.max(2, Math.round(0.015 * H)), tc = [0, 0, 0, 0];
    for (let y = 0; y < H; y++) for (let x = 0; x < bx; x++) { tc[0] += A[y * W + x]; tc[1] += A[y * W + W - 1 - x]; }
    for (let x = 0; x < W; x++) for (let y = 0; y < by; y++) { tc[2] += A[y * W + x]; tc[3] += A[(H - 1 - y) * W + x]; }
    const long = [tc[0] / (bx * H) > 0.012, tc[1] / (bx * H) > 0.012, tc[2] / (by * W) > 0.012, tc[3] / (by * W) > 0.012];
    const wander = (u, k) => Math.min(1, Math.max(0, 0.5 + 0.27 * Math.sin(u * 20.3 + 1.3 + k) + 0.17 * Math.sin(u * 48.3 + 0.4 + 2 * k) + 0.1 * Math.sin(u * 88.5 + 2.1 + 3 * k)));
    // d: distance to the side, as a share of the picture; u: the place along that side
    const fade = (d, u, k) => long[k] ? ss(0, 1, (d - (0.03 + 0.26 * wander(u, k))) / 0.17) : ss(0, 1, d / 0.06);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / H, f = fade(u, v, 0) * fade(1 - u, v, 1) * fade(v, u, 2) * fade(1 - v, u, 3);
      if (f < 1) A[y * W + x] *= f;
    }
  } else {
    // a painted object on white paper: the paper colour is the median of the border
    const bord = []; for (let x = 0; x < W; x += 2) bord.push(x + W, (H - 2) * W + x); for (let y = 0; y < H; y += 2) bord.push(y * W + 1, y * W + W - 2);
    const med = (idx, c) => { const v = idx.map(i => p[i * 4 + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
    const bg = [med(bord, 0), med(bord, 1), med(bord, 2)];
    let k1 = keyFlat(p, W, H, bg, null);
    // a failed key (the paper was not flat, or the picture fills its frame): refuse it rather than show a rectangle
    let ob = 0; for (const i of bord) ob += k1.out[i]; if (ob < bord.length * 0.7) return null;
    // the model sometimes paints the object on a flat patch of colour (a lantern on a square of night): the ring just
    // inside the silhouette is then one flat colour all around. That patch is paper too: key it out as well.
    const nearOut = filt(k1.out, W, H, 7, true), ring = [];
    let solid = 0;
    for (let i = 0; i < N; i++) if (k1.A[i] > 0.9) { solid++; if (nearOut[i] > 0) ring.push(i); }
    if (ring.length > 600) {
      const samp = ring.filter((_, k) => k % Math.ceil(ring.length / 4000) === 0), rc = [med(samp, 0), med(samp, 1), med(samp, 2)];
      let flat = 0; for (const i of samp) if (Math.hypot(p[i * 4] - rc[0], p[i * 4 + 1] - rc[1], p[i * 4 + 2] - rc[2]) / 255 < 0.15) flat++;
      let inner = 0; for (let i = 0; i < N; i += 3) if (k1.A[i] > 0.9 && Math.hypot(p[i * 4] - rc[0], p[i * 4 + 1] - rc[1], p[i * 4 + 2] - rc[2]) / 255 > 0.16) inner++;
      const innerF = inner * 3 / Math.max(1, solid);
      if (flat > samp.length * 0.85 && innerF > 0.02 && innerF < 0.6) { const prev = new Uint8Array(N); const o1 = new Float32Array(N); for (let i = 0; i < N; i++) o1[i] = k1.A[i] < 0.5 ? 1 : 0;
        const od = filt(o1, W, H, 3, true); for (let i = 0; i < N; i++) prev[i] = od[i] > 0 ? 1 : 0;   // with the patch's own soft border
        k1 = keyFlat(p, W, H, rc, prev, 0.14, 0.36); }
    }
    A = k1.A;
  }
  // (a cloud is kept down to its thinnest veil: cropping it where it is still a third opaque left a straight cut in the sky)
  let x0 = W, y0 = H, x1 = 0, y1 = 0; const th = mode === 'black' ? 0.015 : 0.3;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (A[y * W + x] > th) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0 || y1 <= y0) return null;
  if (mode !== 'black') {
    // the model sometimes paints the object as a picture on a white card (a square of paper with its shadow): what was
    // cut out is then a white rectangle. Refuse it rather than show a card floating in the world.
    let op = 0, wh = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (A[i] > 0.5) { op++; if (p[i * 4] > 222 && p[i * 4 + 1] > 222 && p[i * 4 + 2] > 214) wh++; } }
    if (op > 0.82 * (x1 - x0 + 1) * (y1 - y0 + 1) && wh > 0.45 * op) return null;
  }
  const mg = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04), c0 = [x0, y0, x1, y1];
  x0 = Math.max(0, x0 - mg); y0 = Math.max(0, y0 - mg); x1 = Math.min(W - 1, x1 + mg); y1 = Math.min(H - 1, y1 + mg);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h * 4);
  // (the empty margin kept around the subject, as shares of the cut picture: left, top, right, bottom. What stands on the
  // lake is set down by its own foot, not by the bottom of its picture: otherwise it floats above the water)
  const pad = [(c0[0] - x0) / w, (c0[1] - y0) / h, (x1 - c0[2]) / w, (y1 - c0[3]) / h];
  for (let y = 0; y < h; y++) {
    const sy = y0 + (h - 1 - y);
    for (let x = 0; x < w; x++) {
      const i = sy * W + x0 + x, a = A[i]; if (a <= 0.004) continue;
      const j = i * 4, k = (y * w + x) * 4;
      o[k] = ENC[(LIN[p[j]] * a * 4096 + 0.5) | 0]; o[k + 1] = ENC[(LIN[p[j + 1]] * a * 4096 + 0.5) | 0]; o[k + 2] = ENC[(LIN[p[j + 2]] * a * 4096 + 0.5) | 0]; o[k + 3] = (a * 255 + 0.5) | 0;
    }
  }
  return { data: o, w, h, crop: [x0 / W, y0 / H, w / W, h / H], pad };
}

// any drawable (image, bitmap) -> keyed pixels
export function keyImage(src, mode) {
  const W = Math.min(1024, src.width), H = Math.round(src.height * W / src.width);
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, W, H);
  return keyPixels(g.getImageData(0, 0, W, H).data, W, H, mode);
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = e => {
    const { id, bmp, mode } = e.data; let out = null;
    try { out = keyImage(bmp, mode); bmp.close?.(); } catch (err) { out = null; }
    self.postMessage({ id, out }, out ? [out.data.buffer] : []);
  };
}
