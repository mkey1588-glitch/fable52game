const t=`// WebAssembly example: the DSP kernel lives in wasm/spectra.ts (AssemblyScript, f32x4 SIMD), compiled and embedded
// below by \`npm run build:wasm\`. The module is still one shareable JS file.
const WASM = 'AGFzbQEAAAABCgJgAABgA39/fwADAwIAAQUDAQABBxwDBXJlc2V0AAAHcHJvY2VzcwABBm1lbW9yeQIACqUFAjYBAn8DQCAAQYACSARAIABBAnQiAUMAAIA/OAIAIAFBgAhqQwAAAAA4AgAgAEEBaiEADAELCwvrBAIGewN/IAFBA2pBAnUhCSACBEBBACECA0AgACACSgRA/QwAAAAAAAAAAAAAAAAAAAAAIQNBACEBA0AgASAJSARAIAFBBHQiCv0ABAAiBCAKQYAYav0ABAAiBf3mASAKQYAIaiIL/QAEACIGIApBgBBq/QAEACIH/eYB/eQBIQggCiAEIAf95gEgBiAF/eYB/eUB/QsEACALIAj9CwQAIApBgCBqIgv9AAQAIApBgCxq/QAEAP3kASEEIAsgBP0LBAAgAyAIIAT95gH95AEhAyABQQFqIQEMAQsLIAJBAnRBgChqIAP9HwAgA/0fAZIgA/0fApIgA/0fA5I4AgAgAkEBaiECDAELCwVBACECA0AgACACSgRA/QwAAAAAAAAAAAAAAAAAAAAAIQNBACEBA0AgASAJSARAIAFBBHQiCv0ABAAiBCAKQYAYav0ABAAiBf3mASAKQYAIaiIL/QAEACIGIApBgBBq/QAEACIH/eYB/eQBIQggCiAEIAf95gEgBiAF/eYB/eUB/QsEACALIAj9CwQAIAMgCCAKQYAgav0ABAD95gH95AEhAyABQQFqIQEMAQsLIAJBAnRBgChqIAP9HwAgA/0fAZIgA/0fApIgA/0fA5I4AgAgAkEBaiECDAELCwtBACEAA0AgACAJSARAIABBBHQiAf0ABAAhAyABIAP9DAAAwD8AAMA/AADAPwAAwD/9DAAAAD8AAAA/AAAAPwAAAD8gAyAD/eYBIAFBgAhqIgH9AAQAIgMgA/3mAf3kAf3mAf3lASIE/eYB/QsEACABIAMgBP3mAf0LBAAgAEEBaiEADAELCws='
export default {
  id: 'spectra', name: 'SPECTRA', category: 'source', hp: 14, height: 400, chrome: 'none', poly: true, version: '1.1.0', author: 'hronir',
  material: 'smoke', accent: '#b48cff', art: '/skins/spectra.webp',
  description: '256-partial additive oscillator running as a WebAssembly SIMD kernel: spectral tilt, odd/even, inharmonic stretch and a sweepable formant. Organs, bells, choirs of sines.',
  inputs: [{ id: 'voct', name: 'V/OCT', kind: 'pitch' }, { id: 'tilt', name: 'TILT', kind: 'cv' }, { id: 'formant', name: 'FORMANT', kind: 'cv' }, { id: 'stretch', name: 'STRETCH', kind: 'cv' }],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'pitch', name: 'PITCH', min: -4, max: 4, default: -1, unit: 'oct', size: 'l' },
    { id: 'partials', name: 'PARTIALS', min: 1, max: 256, default: 128, step: 1, size: 'l' },
    { id: 'tilt', name: 'TILT', min: 0, max: 1, default: 0.45 },
    { id: 'odd', name: 'ODD/EVN', min: -1, max: 1, default: 0 },
    { id: 'stretch', name: 'STRETCH', min: -0.03, max: 0.1, default: 0 },
    { id: 'formant', name: 'FORMANT', min: 0, max: 1, default: 0.3 },
    { id: 'fwidth', name: 'F.WIDTH', min: 0.02, max: 1, default: 0.25, curve: 'exp' },
    { id: 'famt', name: 'F.AMT', min: 0, max: 1, default: 0 },
  ],
  b64(s) {
    const T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', L = new Uint8Array(128)
    for (let i = 0; i < 64; i++) L[T.charCodeAt(i)] = i
    s = s.replace(/=+$/, '')
    const out = new Uint8Array((s.length * 3) >> 2)
    for (let i = 0, j = 0; i < s.length; i += 4) {
      const n = (L[s.charCodeAt(i)] << 18) | (L[s.charCodeAt(i + 1)] << 12) | (L[s.charCodeAt(i + 2)] << 6) | L[s.charCodeAt(i + 3)]
      out[j++] = n >> 16; if (j < out.length) out[j++] = (n >> 8) & 255; if (j < out.length) out[j++] = n & 255
    }
    return out
  },
  live: { pitch: 'po', tilt: 'tl', formant: 'fl', stretch: 'sl' },
  init(sr, p, voice) {
    const bytes = this.b64(WASM) // no atob() in AudioWorkletGlobalScope
    const inst = new WebAssembly.Instance(new WebAssembly.Module(bytes), { env: { abort() {} } })
    const mem = new Float32Array(inst.exports.memory.buffer)
    let seed = 1234567 + voice * 7919
    for (let k = 0; k < 256; k++) { // random start phases → no peaky "all sines aligned" waveform
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      const ph = seed / 0x7fffffff * 6.283185307
      mem[k] = Math.cos(ph); mem[256 + k] = Math.sin(ph)
    }
    return { sr, po: 0, tl: 0, fl: 0, sl: 0, mem, run: inst.exports.process, last: new Float64Array(8).fill(NaN), active: 0, tgt: new Float32Array(256), ramp: 0 }
  },
  process(ins, outs, p, s, frames) {
    const po = p[0] + ins[0][0], f0 = 261.6256 * Math.pow(2, po)
    let tilt = p[2] + ins[1][0] * 0.1; tilt = tilt < 0 ? 0 : tilt > 1 ? 1 : tilt
    let fm = p[5] + ins[2][0] * 0.1; fm = fm < 0 ? 0 : fm > 1 ? 1 : fm
    const str = p[4] + ins[3][0] * 0.01
    s.po = po; s.tl = tilt; s.fl = fm; s.sl = str // after their CVs (once per block), for the display
    const L = s.last, m = s.mem, T = s.tgt
    let ramp = 0
    if (Math.abs(f0 - L[0]) > f0 * 1e-5 || p[1] !== L[1] || Math.abs(tilt - L[2]) > 1e-5 || Math.abs(p[3] - L[3]) > 1e-5 ||
        Math.abs(str - L[4]) > 1e-6 || Math.abs(fm - L[5]) > 1e-5 || Math.abs(p[6] - L[6]) > 1e-5 || Math.abs(p[7] - L[7]) > 1e-5 || L[0] !== L[0]) {
      // recompute the partial table only when something moved (at most once per block); the amplitudes then glide to it
      // linearly across this block inside the kernel, so TILT / FORMANT / PARTIALS moves and CV are free of block-rate zipper
      const first = L[0] !== L[0]
      L[0] = f0; L[1] = p[1]; L[2] = tilt; L[3] = p[3]; L[4] = str; L[5] = fm; L[6] = p[6]; L[7] = p[7]
      const N = Math.round(p[1]), nyq = s.sr * 0.47, fade = 1 / (s.sr * 0.05), slope = 2.2 - tilt * 2.1
      const center = 1 + fm * 60, w = p[6] * 40
      let sum = 0, active = 0
      for (let k = 0; k < 256; k++) {
        const n = k + 1, f = f0 * Math.pow(n, 1 + str)
        let a = 0
        if (k < N && f < nyq) {
          a = Math.pow(n, -slope)
          if (n > 1) a *= n % 2 ? (p[3] < 0 ? 1 + p[3] : 1) : (p[3] > 0 ? 1 - p[3] : 1)
          const d = (n - center) / w
          a *= 1 + p[7] * 6 * Math.exp(-d * d)
          active = k + 1
          sum += a
          // partials fade out over the last 2.4 kHz below 0.47·sr instead of popping off as the pitch rises
          const q = (nyq - f) * fade
          if (q < 1) a *= q
        }
        const w0 = 6.283185307 * f / s.sr
        m[512 + k] = Math.cos(w0); m[768 + k] = Math.sin(w0)
        T[k] = a
      }
      const g = 5 / Math.max(1, sum)
      if (first) { for (let k = 0; k < 256; k++) { m[1024 + k] = T[k] * g; m[1408 + k] = 0 } }
      else {
        const r = 1 / frames
        for (let k = 0; k < 256; k++) { T[k] *= g; m[1408 + k] = (T[k] - m[1024 + k]) * r }
        ramp = 1
      }
      // partials that are fading out still have to run until their ramp ends
      s.active = Math.max(active, s.active)
    } else if (s.ramp) {
      // the last ramp landed: pin the table exactly (float drift) and stop ramping; drop partials that faded to zero
      let active = 0
      for (let k = 0; k < 256; k++) { m[1024 + k] = T[k]; m[1408 + k] = 0; if (T[k] !== 0) active = k + 1 }
      s.active = active
    }
    s.ramp = ramp
    s.run(frames, s.active, ramp)
    const out = outs[0]
    for (let n = 0; n < frames; n++) out[n] = m[1280 + n]
  },
  // SVGA look: a spectrum analyser with a waterfall. The 256 partials (same maths as process(), no CV) are binned into
  // whole columns on a log-frequency axis. Drag the plot up/down for TILT, the boxed cursor for FORMANT (x) and F.AMT
  // (y or wheel), its side tick for F.WIDTH, the dashed gate for PARTIALS; the harmonic ruler under it is STRETCH, and
  // below that every state you pass through scrolls down as a sonogram.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round, W = h.width
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      const sg = (v, d = 2) => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(d)
      const G = id => h.get(id), L = id => h.live(id)
      k.frame({ sub: '256 SINES · WASM SIMD' })
      const s = k.screen(8, 30, W - 16, 120)  // 130 × 58 logical
      const ws = k.screen(8, 154, W - 16, 40) // 130 × 18: harmonic ruler + waterfall
      k.slider('pitch', 8, 198, 110, { label: 'PITCH', bipolar: true, format: v => sg(v) + ' OCT' })
      const semi = d => () => h.set('pitch', clamp((d > 0 ? Math.floor(G('pitch') * 12 + 1.001) : Math.ceil(G('pitch') * 12 - 1.001)) / 12, -4, 4), true)
      k.label(124, 199, 'SEMI', { size: 9 })
      k.button(124, 212, 22, 16, '-1', semi(-1)); k.button(148, 212, 22, 16, '+1', semi(1))
      k.slider('partials', 178, 198, 94, { label: 'PARTIALS', format: v => String(R(v)) })
      k.slider('tilt', 8, 232, 84, { label: 'TILT', format: v => v.toFixed(2) })
      k.slider('odd', 98, 232, 84, { label: 'ODD/EVN', bipolar: true, format: v => Math.abs(v) < 0.005 ? 'BOTH' : (v < 0 ? 'EVN ' : 'ODD ') + Math.abs(v).toFixed(2) })
      k.slider('stretch', 188, 232, 84, { label: 'STRETCH', bipolar: true, format: v => sg(v, 3) })
      k.slider('formant', 8, 266, 84, { label: 'FORMANT', format: v => 'H' + R(1 + v * 60) })
      k.slider('fwidth', 98, 266, 84, { label: 'F.WIDTH', format: v => v.toFixed(2) })
      k.slider('famt', 188, 266, 84, { label: 'F.AMT', format: v => '+' + (20 * Math.log10(1 + v * 6)).toFixed(1) + ' DB' })
      k.bay(6, 302, W - 12, 92)
      k.label(11, 319, 'IN', { size: 8 }); k.label(11, 361, 'OUT', { size: 8 })
      k.jackRow([['voct', 'in'], ['tilt', 'in'], ['formant', 'in'], ['stretch', 'in']], 30, 325, W - 40)
      k.jackRow([['out', 'out']], 30 + (W - 40) * 3 / 4, 367, (W - 40) / 4)

      // ---- the partial table, exactly like process() at the engine's sample rate, then binned into screen columns
      const SW = s.w, TOP = 8, BASE = s.h - 8, PH = BASE - TOP, DB = 72
      const FMIN = 16, FMAX = 24000, LR = Math.log(FMAX / FMIN)
      const xf = f => (SW - 1) * Math.log(f / FMIN) / LR, fx = x => FMIN * Math.exp(x / (SW - 1) * LR)
      const amp = new Float64Array(256), frq = new Float64Array(256), col = new Float32Array(SW), ghost = new Uint8Array(SW)
      let N = 0, f0 = 0, str = 0, center = 0, wid = 0, nyq = 48000 * 0.47
      const table = () => {
        nyq = (h.sampleRate || 48000) * 0.47
        f0 = 261.6256 * Math.pow(2, L('pitch')); N = R(G('partials')); str = L('stretch') // drawn where the CVs have it
        const odd = G('odd'), famt = G('famt'), slope = 2.2 - L('tilt') * 2.1
        center = 1 + L('formant') * 60; wid = G('fwidth') * 40
        let mx = 0
        for (let i = 0; i < 256; i++) {
          const n = i + 1, f = f0 * Math.pow(n, 1 + str)
          let a = 0
          if (i < N && f < nyq) {
            a = Math.pow(n, -slope)
            if (n > 1) a *= n % 2 ? (odd < 0 ? 1 + odd : 1) : (odd > 0 ? 1 - odd : 1)
            const d = (n - center) / wid
            a *= 1 + famt * 6 * Math.exp(-d * d)
          }
          amp[i] = a; frq[i] = f; if (a > mx) mx = a
        }
        col.fill(0); ghost.fill(0)
        for (let i = 0; i < 256; i++) {
          const x = R(xf(frq[i])); if (x < 0 || x >= SW) continue
          if (amp[i] <= 0) { ghost[x] = 1; continue }
          const v = Math.max(0.02, 1 + 20 * Math.log10(amp[i] / mx) / DB)
          if (v > col[x]) col[x] = v
        }
      }
      const nAt = f => Math.pow(f / f0, 1 / (1 + str)) // partial index at a frequency
      const xn = n => xf(f0 * Math.pow(Math.max(1, n), 1 + str))
      const fy = a => R(BASE - 5 - a * (PH - 13))
      const orbX = () => R(clamp(xn(center), 3, SW - 4))
      const widX = () => R(clamp(xn(center + wid), 1, SW - 2))
      const edgeX = () => R(clamp(xn(Math.max(1, Math.min(N, Math.floor(nAt(nyq))))) + 1, 0, SW - 1))

      // ---- gestures
      const NAME = { partials: 'PARTIALS', tilt: 'TILT', stretch: 'STRETCH', formant: 'FORMANT', fwidth: 'F.WIDTH' }
      let mode = '', x0 = 0, y0 = 0, v0 = 0, a0 = 0
      const hit = (x, y) => {
        const ox = orbX(), oy = fy(G('famt'))
        if (Math.abs(x - ox) <= 5 && Math.abs(y - oy) <= 5) return 'formant'
        if (Math.abs(x - widX()) <= 3 && Math.abs(y - oy) <= 5) return 'fwidth'
        if (Math.abs(x - edgeX()) <= 2) return 'partials'
        return 'tilt'
      }
      s.on({
        cursor: 'crosshair', fine: true, // ⇧ ×0.1 / ⌘ ×0.01 without a jump
        down(x, y) { mode = hit(x, y); x0 = x; y0 = y; v0 = G(mode); a0 = G('famt') },
        move(x, y, e) {
          if (mode === 'formant') { h.set('formant', clamp((nAt(fx(clamp(x, 0, SW - 1))) - 1) / 60, 0, 1)); h.set('famt', clamp(a0 - (y - y0) / (PH - 13), 0, 1)) }
          else if (mode === 'fwidth') h.set('fwidth', clamp(Math.max(0.5, nAt(fx(x)) - center) / 40, 0.02, 1))
          else if (mode === 'partials') h.set('partials', x >= SW - 1 ? 256 : clamp(Math.floor(nAt(fx(x))), 1, 256))
          else if (mode === 'tilt') h.set('tilt', clamp(v0 - (y - y0) / PH, 0, 1))
        },
        up() { if (mode) { h.set(mode, G(mode), true); if (mode === 'formant') h.set('famt', G('famt'), true) } mode = '' },
        dbl(x, y) { const id = hit(x, y); h.set(id, h.param(id).default, true); if (id === 'formant') h.set('famt', h.param('famt').default, true) },
      })
      // (no raw wheel here: F.AMT has its slider, which follows the rack's wheel contract; board scrolling passes over the screen)
      ws.on({
        cursor: 'ew-resize', fine: true,
        down(x) { mode = 'stretch'; x0 = x; v0 = G('stretch') },
        move(x, _y, e) { let v = clamp(v0 + (x - x0) / SW * 0.13, -0.03, 0.1); if (!e.shiftKey && !e.metaKey && !e.ctrlKey && Math.abs(v) < 0.003) v = 0; h.set('stretch', v) },
        up() { h.set('stretch', G('stretch'), true); mode = '' },
        dbl() { h.set('stretch', 0, true) },
      })

      // ---- waterfall: one row of column levels every few ticks, newest on top
      const RUL = 7, WY = 8, ROWS = ws.h - WY, fall = Array.from({ length: ROWS }, () => new Uint8Array(SW))
      const RAMP = [null, P.a0, P.a1, P.a2, P.a3, P.white]
      let n = 0
      k.tick(() => {
        table()
        const famt = G('famt'), ox = orbX(), oy = fy(famt), wx = widX(), ex = edgeX(), nx = R(xf(nyq))
        s.clear(P.void)
        // graticule: dB rows, decade columns, the Nyquist wall
        for (const d of [0, 24, 48]) { const y = R(TOP + PH * d / DB); for (let x = 0; x < SW; x += d ? 4 : 2) s.px(x, y, d ? P.a1 : P.dim); if (d) s.text(1, y - 6, String(d), P.dim) }
        for (const [f, name] of [[100, '100'], [1000, '1K'], [10000, '10K']]) { const x = R(xf(f)); for (let y = TOP + 1; y < BASE; y += 3) s.px(x, y, P.a1); s.text(x - (s.textW(name) >> 1), BASE + 3, name, P.dim) }
        s.text(1, BASE + 3, 'HZ', P.a2)
        if (nx < SW) { s.dither(nx, TOP, SW - nx, PH, P.a0, 0.5); for (let y = TOP; y < BASE; y += 2) s.px(nx, y, P.red) }
        // the spectrum: one column per pixel, brighter where it is loud
        for (let x = 0; x < SW; x++) {
          const v = col[x]
          if (v <= 0) { if (ghost[x]) s.rect(x, BASE - 2, 1, 2, P.a1); continue }
          const hh = Math.max(1, R(v * PH)), y = BASE - hh
          s.rect(x, y, 1, hh, P.a1); s.dither(x, y, 1, hh, P.a2, 0.25 + v * 0.75); s.px(x, y, v > 0.6 ? P.white : P.a3)
        }
        s.rect(0, BASE, SW, 1, P.a1)
        // formant: the gain curve over partial number, a boxed cursor and its width tick
        const fhot = mode === 'formant', whot = mode === 'fwidth'
        for (let x = 0; x < SW; x += 2) { const d = (nAt(fx(x)) - center) / wid, m = Math.exp(-d * d); s.px(x, R(BASE - 5 - m * famt * (PH - 13)), famt > 0.01 ? P.ink : P.dim) }
        const lx = center - wid >= 1 ? R(xn(center - wid)) : -1
        const wc = whot ? P.gold : P.ink
        s.rect(Math.max(0, lx), oy, wx - Math.max(0, lx), 1, P.black)
        for (let x = Math.max(0, lx); x <= wx; x += 2) s.px(x, oy, wc)
        s.rect(wx - 1, oy - 4, 4, 9, P.black); s.rect(wx, oy - 3, 1, 7, wc); s.rect(wx + 1, oy - 1, 1, 3, wc)
        if (lx >= 0) { s.rect(lx - 1, oy - 3, 3, 7, P.black); s.rect(lx, oy - 2, 1, 5, wc) }
        const ox0 = R(clamp(xn(1 + G('formant') * 60), 3, SW - 4)); if (Math.abs(ox0 - ox) > 1) s.box(ox0 - 2, oy - 2, 5, 5, P.dim) // where FORMANT is set
        s.rect(ox - 3, oy - 3, 7, 7, P.black); s.box(ox - 3, oy - 3, 7, 7, fhot ? P.gold : P.white); s.rect(ox - 1, oy - 1, 3, 3, fhot ? P.gold : P.a3)
        // the partial gate
        const gc = mode === 'partials' ? P.gold : P.a3
        for (let y = TOP; y < BASE; y += 3) s.rect(ex, y, 1, 2, gc)
        s.rect(ex - 1, TOP, 3, 3, gc)
        // status line
        if (mode && mode !== 'formant') s.text(1, 1, NAME[mode] + ' ' + (mode === 'partials' ? N : mode === 'stretch' ? sg(G('stretch'), 3) : G(mode).toFixed(2)), P.gold)
        else if (fhot) s.text(1, 1, 'FORMANT H' + R(1 + G('formant') * 60) + ' +' + (20 * Math.log10(1 + famt * 6)).toFixed(1) + 'DB', P.gold)
        else { const tx = s.text(1, 1, 'TILT ' + G('tilt').toFixed(2), P.ink); s.text(tx + 4, 1, 'FMT H' + R(1 + G('formant') * 60) + ' +' + R(20 * Math.log10(1 + famt * 6)) + 'DB', P.dim) }
        const nt = 'N' + N; if (!fhot) s.text(SW - 1 - s.textW(nt), 1, nt, mode === 'partials' ? P.gold : P.a3)

        // ---- ruler (stretched harmonics 1…32, octaves tall) over the waterfall
        if (n++ % 3 === 0) {
          const row = fall.pop(); for (let x = 0; x < SW; x++) row[x] = col[x] <= 0 ? 0 : 1 + Math.min(4, Math.floor(col[x] * 5))
          fall.unshift(row)
          if (n === 1) for (const r of fall) r.set(row) // start with a full page, not an empty one
        }
        ws.clear(P.void)
        for (let m = 1, px = -9; m <= 32; m++) {
          const x = R(xn(m)), tall = (m & (m - 1)) === 0; if (x >= SW) break
          if (!tall && (x - px < 2 || R(xn(m + 1)) - x < 2)) continue // keep the ticks apart where the harmonics crowd
          px = x; ws.rect(x, 0, 1, tall ? 6 : 3, mode === 'stretch' ? P.gold : tall ? P.a3 : P.a2)
        }
        ws.rect(0, RUL, SW, 1, P.a0)
        for (let r = 0; r < ROWS; r++) { const row = fall[r]; for (let x = 0; x < SW; x++) if (row[x]) ws.px(x, WY + r, RAMP[row[x]]) }

        const m = R(60 + G('pitch') * 12), f0 = 261.6256 * Math.pow(2, G('pitch'))
        k.status(NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1) + ' · ' + (f0 >= 1000 ? (f0 / 1000).toFixed(2) + ' KHZ' : f0.toFixed(f0 < 100 ? 1 : 0) + ' HZ'))
      }, 15)
    },
  } },

  // "sculpted spectrum": the real partial table (same maths as process()) as 256 hairlines on a log-frequency axis.
  // Grab the formant orb (x = FORMANT, y or wheel = F.AMT), its side handle (F.WIDTH), the cutoff edge (PARTIALS),
  // the field itself (vertical = TILT) and the ruler beneath (STRETCH). ODD/EVN and PITCH are slim strips.
  ui(root, h) {
    const W = h.width, H = h.height, AC = h.accent, dpr = Math.min(3, window.devicePixelRatio || 1)
    const FX = 16, FY = 50, FW = W - 32, FH = 174, FB = FY + FH, RY = FB + 4, RH = 18
    const PX0 = 18, PX1 = 150, PY = 278, OX0 = 172, OX1 = W - 18, OY = 278
    const FMIN = 16, FMAX = 24000, LR = Math.log(FMAX / FMIN), DB = 72
    const mk = (w, ht) => { const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(ht * dpr); return c }
    const cv = mk(W, H)
    Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('voct', 'in', 34, 358); place('tilt', 'in', 80, 358); place('formant', 'in', 128, 358); place('stretch', 'in', 176, 358)
    place('out', 'out', 246, 358)
    const def = id => h.def.params.find(p => p.id === id).default
    const xf = f => FX + FW * Math.log(f / FMIN) / LR
    const fx = x => FMIN * Math.exp((x - FX) / FW * LR)

    // ---- the partial table, computed exactly like process() (no CV) at the engine's sample rate
    const amp = new Float64Array(256), frq = new Float64Array(256)
    let N = 0, f0 = 0, str = 0, center = 0, wid = 0, nyq = 48000 * 0.47
    function table() {
      const p = id => h.get(id), L = id => h.live(id) // drawn where the CVs have it
      nyq = (h.sampleRate || 48000) * 0.47
      f0 = 261.6256 * Math.pow(2, L('pitch')); N = Math.round(p('partials')); str = L('stretch')
      const tilt = L('tilt'), odd = p('odd'), famt = p('famt'), slope = 2.2 - tilt * 2.1
      center = 1 + L('formant') * 60; wid = p('fwidth') * 40
      let mx = 0
      for (let k = 0; k < 256; k++) {
        const n = k + 1, f = f0 * Math.pow(n, 1 + str)
        let a = 0
        if (k < N && f < nyq) {
          a = Math.pow(n, -slope)
          if (n > 1) a *= n % 2 ? (odd < 0 ? 1 + odd : 1) : (odd > 0 ? 1 - odd : 1)
          const d = (n - center) / wid
          a *= 1 + famt * 6 * Math.exp(-d * d)
        }
        amp[k] = a; frq[k] = f; if (a > mx) mx = a
      }
      for (let k = 0; k < 256; k++) amp[k] = amp[k] > 0 ? Math.max(0, 1 + 20 * Math.log10(amp[k] / mx) / DB) : -1
    }
    const nAt = f => Math.pow(f / f0, 1 / (1 + str)) // partial index at a frequency
    const xn = n => xf(f0 * Math.pow(Math.max(1, n), 1 + str))
    const orbXY = () => [Math.max(FX + 6, Math.min(FX + FW - 6, xn(center))), FB - 16 - h.get('famt') * (FH - 46)]
    const widX = () => Math.max(FX + 4, Math.min(FX + FW - 4, xn(center + wid)))
    const edgeX = () => { const lastN = Math.max(1, Math.min(N, Math.floor(nAt(nyq)))); return xn(lastN) + 2 }

    const bg = mk(W, H), bgg = bg.getContext('2d')
    function buildBg() {
      const b = bgg
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, W * 0.3, H)
      gr.addColorStop(0, '#1d1a2bf4'); gr.addColorStop(0.5, '#0e0c17f2'); gr.addColorStop(1, '#07060cf4')
      b.fillStyle = gr; b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.fill()
      if (art) { // violet filaments along the foot; veiled so the jacks and readouts stay legible
        b.save(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.clip()
        const sc = Math.max(W / art.width, H / art.height), sw = W / sc, sh2 = H / sc
        b.drawImage(art, (art.width - sw) / 2, (art.height - sh2) / 2, sw, sh2, 0, 0, W, H)
        b.fillStyle = '#08060dc0'; b.fillRect(0, 0, W, H); b.restore()
      }
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sh = b.createLinearGradient(0, 0, 0, 60); sh.addColorStop(0, '#ffffff12'); sh.addColorStop(1, '#ffffff00'); b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff22'; b.lineWidth = 1; b.beginPath(); b.roundRect(1.5, 1.5, W - 3, H - 3, 16); b.stroke()
      b.fillStyle = '#efe6ff'; b.font = '12px Michroma, sans-serif'; b.letterSpacing = '5px'; b.fillText('SPECTRA', 18, 27); b.letterSpacing = '0px'
      b.fillStyle = AC + 'bb'; b.font = '6px Silkscreen, monospace'; b.fillText('ADD·Ø5 ▸ 256 SINES · WASM SIMD', 18, 40)
      // field
      b.fillStyle = '#000'; b.beginPath(); b.roundRect(FX - 4, FY - 4, FW + 8, FH + RH + 12, 10); b.fill()
      const fg = b.createLinearGradient(0, FY, 0, FB); fg.addColorStop(0, '#120d22'); fg.addColorStop(1, '#05040a')
      b.fillStyle = fg; b.fillRect(FX, FY, FW, FH)
      if (art) { // the same filaments, faint, rising behind the real partials
        const cy = art.height * 0.5
        b.globalAlpha = 0.16; b.drawImage(art, 0, cy, art.width, art.height - cy, FX, FY, FW, FH); b.globalAlpha = 1
      }
      b.strokeStyle = '#ffffff0c'; b.beginPath()
      for (let d = 12; d < DB; d += 12) { const y = Math.round(FY + FH * d / DB) + 0.5; b.moveTo(FX, y); b.lineTo(FX + FW, y) }
      for (const f of [100, 1000, 10000]) { const x = Math.round(xf(f)) + 0.5; b.moveTo(x, FY); b.lineTo(x, FB) }
      b.stroke()
      b.font = '6px Silkscreen, monospace'; b.fillStyle = '#ffffff40'
      for (let d = 24; d < DB; d += 24) b.fillText('−' + d, FX + 3, FY + FH * d / DB - 2)
      b.fillText('DB', FX + 3, FY + 8)
      b.fillStyle = '#ffffff35'; b.fillText('DRAG ▴▾ TILT · WHEEL F.AMT', FX + 22, FY + 8)
      // ruler
      b.fillStyle = '#0b0914'; b.fillRect(FX, RY, FW, RH)
      b.fillStyle = '#ffffff45'
      for (const [f, t] of [[100, '100'], [1000, '1K'], [10000, '10K']]) b.fillText(t, xf(f) + 2, RY + RH - 3)
      // strips
      for (const [x0, x1, y] of [[PX0, PX1, PY], [OX0, OX1, OY]]) { b.fillStyle = '#05040a'; b.beginPath(); b.roundRect(x0 - 4, y - 8, x1 - x0 + 8, 16, 8); b.fill(); b.strokeStyle = '#ffffff14'; b.stroke() }
      b.strokeStyle = '#ffffff30'; b.beginPath()
      for (let o = -4; o <= 4; o++) { const x = Math.round(PX0 + (o + 4) / 8 * (PX1 - PX0)) + 0.5; b.moveTo(x, PY - (o === 0 ? 5 : 3)); b.lineTo(x, PY + (o === 0 ? 5 : 3)) }
      const oc = Math.round((OX0 + OX1) / 2) + 0.5; b.moveTo(oc, OY - 5); b.lineTo(oc, OY + 5)
      b.stroke()
      // jack well
      b.fillStyle = '#00000055'; b.beginPath(); b.roundRect(10, 330, W - 20, 60, 12); b.fill(); b.strokeStyle = '#ffffff10'; b.stroke()
      b.font = '6px Silkscreen, monospace'; b.fillStyle = '#ffffff66'; b.fillText('IN', 16, 340)
      b.fillStyle = AC; b.fillText('OUT', 222, 340)
      b.strokeStyle = '#ffffff14'; b.setLineDash([2, 3]); b.beginPath(); b.moveTo(212, 336); b.lineTo(212, 384); b.stroke(); b.setLineDash([])
    }
    let dead = false, art = null
    buildBg()
    document.fonts?.ready.then(() => { if (!dead) { buildBg(); h.wake() } })
    if (h.art) { const im = new Image(); im.onload = () => { if (!dead) { art = im; buildBg(); h.wake() } }; im.src = h.art }
    h.on('power', () => { if (!dead) buildBg() }) // sample rate may have changed: Nyquist wall moves

    let drag = null, hover = null, raf = 0, t = 0, last = performance.now()
    const fmt = {
      pitch: v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2) + ' OCT', partials: v => String(Math.round(v)), tilt: v => v.toFixed(2),
      odd: v => Math.abs(v) < 0.005 ? 'BOTH' : (v < 0 ? 'EVN ' : 'ODD ') + Math.abs(v).toFixed(2), stretch: v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(3),
      formant: v => v.toFixed(2), fwidth: v => v.toFixed(2), famt: v => v.toFixed(2),
    }
    const NAME = { pitch: 'PITCH', partials: 'PARTIALS', tilt: 'TILT', odd: 'ODD/EVN', stretch: 'STRETCH', formant: 'FORMANT', fwidth: 'F.WIDTH', famt: 'F.AMT' }

    function draw() {
      table()
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.save(); g.beginPath(); g.rect(FX, FY, FW, FH + RH + 4); g.clip()
      // nyquist wall
      const nx = xf(nyq)
      g.fillStyle = '#ffffff06'; g.fillRect(nx, FY, FX + FW - nx, FH)
      // bars: one hairline per partial
      const shimmer = 0.04 * Math.sin(t * 1.3)
      for (let k = 255; k >= 0; k--) {
        const x = Math.round(xf(frq[k]) * dpr) / dpr
        if (x < FX || x > FX + FW) continue
        const a = amp[k]
        if (a < 0) { g.fillStyle = '#ffffff16'; g.fillRect(x, FB - 3, 1 / dpr * 1.5, 3); continue }
        const hh = Math.max(1, a * (FH - 8) * (1 + shimmer * (k % 3 - 1) * 0.3))
        g.globalAlpha = 0.35 + 0.65 * a
        g.fillStyle = AC; g.fillRect(x, FB - hh, k < 8 ? 2 : 1.2, hh)
        g.fillStyle = '#fff'; g.fillRect(x, FB - hh, k < 8 ? 2 : 1.2, 1)
      }
      g.globalAlpha = 1
      // formant envelope (multiplier curve over partial index)
      const famt = h.get('famt'), [ox, oy] = orbXY()
      g.strokeStyle = '#ffffff' + (famt > 0.01 ? '70' : '30'); g.setLineDash([3, 3]); g.beginPath()
      for (let x = FX; x <= FX + FW; x += 2) {
        const n = nAt(fx(x)); const d = (n - center) / wid; const m = Math.exp(-d * d)
        const y = FB - 16 - m * famt * (FH - 46) - (1 - m) * 0; x === FX ? g.moveTo(x, y) : g.lineTo(x, y)
      }
      g.stroke(); g.setLineDash([])
      // width handle (+ its mirror)
      const wx = widX(), lx = center - wid >= 1 ? xn(center - wid) : null
      g.strokeStyle = drag?.id === 'fwidth' || hover === 'fwidth' ? '#fff' : AC + 'aa'
      g.beginPath(); g.moveTo(wx, oy - 9); g.lineTo(wx, oy + 9); if (lx !== null) { g.moveTo(lx, oy - 6); g.lineTo(lx, oy + 6) } g.stroke()
      g.beginPath(); g.moveTo(ox + 10, oy + 0.5); g.lineTo(wx, oy + 0.5); g.stroke()
      g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(wx + 4, oy); g.lineTo(wx, oy - 3.5); g.lineTo(wx, oy + 3.5); g.closePath(); g.fill()
      // formant orb (MetaCreations glass)
      const big = drag?.id === 'formant' || hover === 'formant'
      const orb = g.createRadialGradient(ox - 3, oy - 4, 0.5, ox, oy, big ? 11 : 9)
      orb.addColorStop(0, '#fff'); orb.addColorStop(0.35, AC); orb.addColorStop(1, '#140a24')
      g.shadowColor = AC; g.shadowBlur = 10 + famt * 14
      g.fillStyle = orb; g.beginPath(); g.arc(ox, oy, big ? 11 : 9, 0, 6.2832); g.fill(); g.shadowBlur = 0
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffffb0'; g.fillText('F', ox - 2, oy - 13)
      { const ox0 = Math.max(FX + 6, Math.min(FX + FW - 6, xn(1 + h.get('formant') * 60))) // where FORMANT is set
        if (Math.abs(ox0 - ox) > 2) { g.strokeStyle = '#ffffff70'; g.beginPath(); g.arc(ox0, oy, 4, 0, 6.2832); g.stroke() } }
      // cutoff edge
      const ex = edgeX(), eh = drag?.id === 'partials' || hover === 'partials'
      g.strokeStyle = eh ? '#fff' : AC; g.lineWidth = eh ? 2 : 1; g.beginPath(); g.moveTo(ex + 0.5, FY + 4); g.lineTo(ex + 0.5, FB); g.stroke(); g.lineWidth = 1
      g.fillStyle = eh ? '#fff' : AC; g.beginPath(); g.moveTo(ex + 0.5, FY + 4); g.lineTo(ex + 6, FY + 9); g.lineTo(ex + 0.5, FY + 14); g.closePath(); g.fill()
      g.font = '6px Silkscreen, monospace'; g.textAlign = ex > FX + FW - 40 ? 'end' : 'start'
      g.fillText('N ' + N, ex + (ex > FX + FW - 40 ? -4 : 8), FY + 12); g.textAlign = 'start'
      // ruler: stretched harmonics 1..16
      g.strokeStyle = (drag?.id === 'stretch' || hover === 'stretch') ? '#fff' : AC + 'aa'
      g.beginPath()
      for (let n = 1; n <= 32; n++) { const x = Math.round(xn(n)) + 0.5; if (x > FX + FW) break; const tall = (n & (n - 1)) === 0; g.moveTo(x, RY); g.lineTo(x, RY + (tall ? 9 : 5)) }
      g.stroke()
      g.fillStyle = '#0b0914'; g.fillRect(FX + FW - 78, RY + RH - 10, 78, 10)
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff70'; g.textAlign = 'end'
      g.fillText('STRETCH ' + fmt.stretch(h.get('stretch')) + ' ◂▸', FX + FW - 3, RY + RH - 3); g.textAlign = 'start'
      g.restore()
      // drag readout
      if (drag) {
        const txt = NAME[drag.id] + ' ' + fmt[drag.id](h.get(drag.id))
        g.font = '20px VT323, monospace'; const tw = g.measureText(txt).width + 14
        g.fillStyle = '#05040acc'; g.beginPath(); g.roundRect(FX + 24, FY + 6, tw, 22, 4); g.fill()
        g.strokeStyle = AC + '66'; g.stroke()
        g.fillStyle = '#f3ecff'; g.shadowColor = AC; g.shadowBlur = 8; g.fillText(txt, FX + 31, FY + 23); g.shadowBlur = 0
      }
      // pitch strip
      const pv = h.get('pitch'), px = PX0 + (pv + 4) / 8 * (PX1 - PX0)
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff70'; g.fillText('PITCH', PX0 - 4, PY - 12)
      g.textAlign = 'end'; g.fillStyle = drag?.id === 'pitch' ? '#fff' : AC; g.fillText(fmt.pitch(pv) + ' · ' + (261.6256 * Math.pow(2, pv)).toFixed(1) + ' HZ', PX1 + 4, PY - 12); g.textAlign = 'start'
      g.strokeStyle = AC + 'aa'; g.lineWidth = 2; g.beginPath(); g.moveTo(PX0 + 4 / 8 * (PX1 - PX0), PY); g.lineTo(px, PY); g.stroke(); g.lineWidth = 1
      pill(px, PY, drag?.id === 'pitch' || hover === 'pitch')
      { const pl = PX0 + (Math.max(-4, Math.min(4, h.live('pitch'))) + 4) / 8 * (PX1 - PX0); if (Math.abs(pl - px) > 1) { g.fillStyle = '#ff7a1a'; g.fillRect(Math.round(pl) - 1, PY - 7, 2, 14) } } // PITCH after V/OCT
      // odd/even toggle-slider
      const ov = h.get('odd'), oxx = (OX0 + OX1) / 2 + ov * (OX1 - OX0) / 2
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff70'; g.fillText('EVN', OX0 - 4, OY - 12)
      g.textAlign = 'end'; g.fillText('ODD', OX1 + 4, OY - 12); g.textAlign = 'center'
      g.fillStyle = drag?.id === 'odd' ? '#fff' : AC; g.fillText(fmt.odd(ov), (OX0 + OX1) / 2, OY - 12); g.textAlign = 'start'
      g.strokeStyle = AC + 'aa'; g.lineWidth = 2; g.beginPath(); g.moveTo((OX0 + OX1) / 2, OY); g.lineTo(oxx, OY); g.stroke(); g.lineWidth = 1
      pill(oxx, OY, drag?.id === 'odd' || hover === 'odd')
      // status line
      g.font = '15px VT323, monospace'; g.fillStyle = '#cdb8ff'; g.textAlign = 'center'
      const st = [\`TILT \${fmt.tilt(h.get('tilt'))}  \`, \`FMT \${fmt.formant(h.get('formant'))}\`, \`/\${fmt.fwidth(h.get('fwidth'))}\`, \`  AMT \${fmt.famt(famt)}\`]
      g.fillText(st.join(''), W / 2, 314); g.textAlign = 'start'
      { const ws = st.map(s => g.measureText(s).width); let x = W / 2 - ws.reduce((a, b) => a + b, 0) / 2 // where FMT and its width sit (readout controls)
        spans.formant = [x + ws[0], x + ws[0] + ws[1]]; spans.fwidth = [x + ws[0] + ws[1], x + ws[0] + ws[1] + ws[2]] }
    }
    const spans = { formant: [0, 0], fwidth: [0, 0] }
    function pill(x, y, hot) {
      const c = g.createLinearGradient(x - 5, 0, x + 5, 0); c.addColorStop(0, '#c9b3ff'); c.addColorStop(0.4, '#ffffff'); c.addColorStop(1, '#5b3f99')
      g.shadowColor = AC; g.shadowBlur = hot ? 10 : 0
      g.fillStyle = c; g.beginPath(); g.roundRect(x - 4, y - 6, 8, 12, 4); g.fill(); g.shadowBlur = 0
    }

    function frame(_s, dt) { t += dt; draw() }

    // ---- gestures
    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    function hit(x, y) {
      const [ox, oy] = orbXY()
      if (Math.hypot(x - ox, y - oy) < 13) return 'formant'
      if (Math.abs(x - widX()) < 6 && Math.abs(y - oy) < 12) return 'fwidth'
      if (Math.abs(x - edgeX()) < 5 && y > FY && y < FB) return 'partials'
      if (x > FX && x < FX + FW && y > FY && y < FB) return 'tilt'
      if (x > FX && x < FX + FW && y >= FB && y < RY + RH + 2) return 'stretch'
      if (x > PX0 - 10 && x < PX1 + 10 && Math.abs(y - PY) < 14) return 'pitch'
      if (x > OX0 - 10 && x < OX1 + 10 && Math.abs(y - OY) < 14) return 'odd'
      return null
    }
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), id = hit(x, y)
      if (!id) return
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
      drag = { id, x, y, lx: x, ly: y, fx: x, fy: y, v0: h.get(id), a0: h.get('famt') }
    })
    cv.addEventListener('pointermove', e => {
      let [x, y] = local(e)
      if (!drag) { const id = hit(x, y); hover = id; cv.style.cursor = !id ? 'default' : id === 'tilt' ? 'ns-resize' : id === 'formant' ? 'move' : 'ew-resize'; return }
      if (drag.ctl) return // a contract control (h.control) is handling it
      const fine = e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1 // the rack's fine drag, incremental: no jump when ⇧ changes
      drag.fx += (x - drag.lx) * fine; drag.fy += (y - drag.ly) * fine; drag.lx = x; drag.ly = y; x = drag.fx; y = drag.fy
      const dx = x - drag.x, dy = y - drag.y
      switch (drag.id) {
        case 'formant': {
          const n = nAt(fx(Math.max(FX, Math.min(FX + FW, x)))); h.set('formant', (n - 1) / 60)
          h.set('famt', drag.a0 - dy / (FH - 46)); break
        }
        case 'fwidth': h.set('fwidth', Math.max(0.5, nAt(fx(x)) - center) / 40); break
        case 'partials': h.set('partials', x >= FX + FW - 2 ? 256 : Math.max(1, Math.min(256, Math.floor(nAt(fx(x)))))); break
        case 'tilt': h.set('tilt', drag.v0 - dy / 140); break
        case 'stretch': h.set('stretch', drag.v0 + dx / FW * 0.13); break
        case 'pitch': h.set('pitch', drag.v0 + dx / (PX1 - PX0) * 8); break
        case 'odd': { let v = drag.v0 + dx / (OX1 - OX0) * 2; if (Math.abs(v) < 0.04) v = 0; h.set('odd', v); break } // centre detent
      }
    })
    const end = () => {
      if (!drag || drag.ctl) return
      h.set(drag.id, h.get(drag.id), true)
      if (drag.id === 'formant') h.set('famt', h.get('famt'), true)
      drag = null
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('pointerleave', () => { if (!drag) hover = null })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), id = hit(x, y); if (!id) return
      e.stopPropagation(); h.set(id, def(id), true); if (id === 'formant') h.set('famt', def('famt'), true)
    })
    // one-parameter controls follow the rack's contract (h.control claims its region before the gestures above):
    // the field = TILT (vertical), the strip under it = STRETCH, the PITCH and ODD/EVN rails; the formant orb keeps its 2-D drag,
    // its wheel (after a rest) and typed entry set the formant amount
    const ctl = id => on => { drag = on ? { id, ctl: true } : drag && drag.ctl ? null : drag }
    // readouts that are controls on the rack's contract (drag up/down, wheel, double-click, right-click to type): the 'N …'
    // tag at the cutoff edge = PARTIALS, and in the status line 'FMT …' = FORMANT, '/…' = its WIDTH
    const nTag = (x, y) => { const ex = edgeX(), r = ex > FX + FW - 40; return y > FY + 5 && y < FY + 15 && (r ? x > ex - 44 && x < ex - 3 : x > ex + 6 && x < ex + 46) }
    h.control(cv, 'partials', { readout: true, hit: nTag, active: ctl('partials') })
    for (const id of ['formant', 'fwidth']) h.control(cv, id, { readout: true, active: ctl(id), hit: (x, y) => y > 302 && y < 318 && x >= spans[id][0] && x < spans[id][1] })
    h.control(cv, 'tilt', { hit: (x, y) => hit(x, y) === 'tilt', active: ctl('tilt') })
    h.control(cv, 'stretch', { axis: 'x', hit: (x, y) => hit(x, y) === 'stretch', active: ctl('stretch') })
    h.control(cv, 'pitch', { axis: 'x', hit: (x, y) => hit(x, y) === 'pitch', active: ctl('pitch') })
    h.control(cv, 'odd', { axis: 'x', hit: (x, y) => hit(x, y) === 'odd', active: ctl('odd'), snap: v => Math.abs(v) < 0.04 ? 0 : v }) // centre detent
    h.control(cv, 'famt', { drag: false, dbl: false, hit: (x, y) => hit(x, y) === 'formant', active: ctl('formant') })

    const stop = h.tick(frame, 30) // the shared scheduler: culled off screen, asleep while the engine is off and idle
    return { destroy() { dead = true; stop() } }
  },
}
`;export{t as default};
