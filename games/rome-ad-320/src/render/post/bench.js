// Cost table for the frame pipeline (development): whole frames are rendered back to back with one feature
// switched off at a time, each batch closed by a read-back so the GPU has really finished. Configurations are
// interleaved and the median of the paired differences is reported, so load from other programs cancels out.
// Milliseconds; blocks the page for a few seconds.
//   engine.bench() -> { scene, post0..post3 (everything after the scene at each level), what each feature adds
//   at level 3: light (occlusion + compose), contact, air, bloom (+ close-focus blur), sharpen, end (final pass),
//   rel: the same as multiples of post0 }
export function bench(e, levels, n = 10, rounds = 9) {
  const r = e.renderer, gl = r.getContext(), px = new Uint8Array(4), hf = new Uint16Array(4), keepFx = e.fx, keepLevel = e.effects;
  const sync = (scene) => {
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    if (scene) r.readRenderTargetPixels(e.rt, 0, 0, 1, 1, hf); else { r.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
  };
  const full = levels[3], cfg = {
    none: { none: 1 }, f0: levels[0], f1: levels[1], f2: levels[2], f3: full,
    noAir: { ...full, air: 0 }, noContact: { ...full, contact: 0 }, noSharpen: { ...full, sharpen: 0 }, noBloom: { ...full, bloom: 0 },
    noLight: { ...full, ao: 0, contact: 0 }, bare: { ...full, ao: 0, contact: 0, air: 0, bloom: 0, sharpen: 0 },
  }, t = {};
  for (const name in cfg) t[name] = [];
  for (let k = 0; k < rounds; k++) for (const name in cfg) {
    const fx = cfg[name], go = () => { e.fx = fx; e.effects = fx === levels[0] ? 0 : 3; e.render(); };
    go(); go(); sync(fx.none); const t0 = performance.now(); for (let i = 0; i < n; i++) go(); sync(fx.none); t[name].push((performance.now() - t0) / n);
  }
  e.fx = keepFx; e.effects = keepLevel;
  const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const diff = (a, b) => +med(t[a].map((v, i) => v - t[b][i])).toFixed(2);
  // the same in units of the first-generation chain measured in the same round (steadier when the GPU is shared)
  const rel = (a, b) => +med(t[a].map((v, i) => (v - t[b][i]) / Math.max(0.05, t.f0[i] - t.none[i]))).toFixed(2);
  const out = { scene: +med(t.none).toFixed(2), post0: diff('f0', 'none'), rel: {} };
  for (const [k, a, b] of [['post1', 'f1', 'none'], ['post2', 'f2', 'none'], ['post3', 'f3', 'none'], ['light', 'noContact', 'noLight'], ['contact', 'f3', 'noContact'],
    ['air', 'f3', 'noAir'], ['bloom', 'f3', 'noBloom'], ['sharpen', 'f3', 'noSharpen'], ['end', 'bare', 'none']]) { out[k] = diff(a, b); out.rel[k] = rel(a, b); }
  return out;
}
