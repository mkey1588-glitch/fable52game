const n=`// WAVETABLE — eight frames you draw by hand, stacked in depth; a scan plane slides through the stack and the oscillator
// plays whatever cross-section it cuts. Playback is band-limited: every frame is analysed once (FFT) and resynthesised
// into 17 mip levels (half-octave steps, 255 → 1 harmonics), so nothing folds back at high notes.
// Drawn frames travel through the bulk data channel (key 'frames': 8 channels × 512 samples) and are stored with the patch.
const NF = 8, FL = 512, TN = 2048, TS = TN + 1, NL = 17, TAU = 6.283185307179586

/** in-place radix-2 FFT (inv = unscaled inverse) */
function fft(re, im, inv) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (inv ? TAU : -TAU) / len, wr = Math.cos(ang), wi = Math.sin(ang), hl = len >> 1
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0
      for (let k = 0; k < hl; k++) {
        const a = i + k, b = a + hl
        const br = re[b] * cr - im[b] * ci, bi = re[b] * ci + im[b] * cr
        re[b] = re[a] - br; im[b] = im[a] - bi; re[a] += br; im[a] += bi
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t
      }
    }
  }
}

/** frames (8 × 512 samples) → mip-mapped tables: [frame][level] × (2048 + guard), level l keeps 256·2^(−l/2) harmonics */
function buildTables(frames) {
  const out = new Float32Array(NF * NL * TS)
  const re = new Float64Array(FL), im = new Float64Array(FL), R = new Float64Array(TN), I = new Float64Array(TN)
  for (let f = 0; f < NF; f++) {
    const src = frames[f]
    for (let n = 0; n < FL; n++) { const v = src[n]; re[n] = v === v ? (v < -1 ? -1 : v > 1 ? 1 : v) : 0; im[n] = 0 }
    fft(re, im, false)
    for (let l = 0; l < NL; l++) {
      let maxH = Math.floor(256 * Math.pow(2, -l / 2)); if (maxH > 255) maxH = 255
      R.fill(0); I.fill(0)
      for (let k = 1; k <= maxH; k++) { // DC dropped: a drawn frame may sit off-centre, the output must not
        const a = re[k] / FL, b = im[k] / FL
        R[k] = a; I[k] = b; R[TN - k] = a; I[TN - k] = -b
      }
      fft(R, I, true)
      const base = (f * NL + l) * TS
      for (let n = 0; n < TN; n++) out[base + n] = R[n]
      out[base + TN] = R[0]
    }
  }
  return out
}

/** the factory set: sine → soft triangle → drawbars → saw → square → narrow pulse → vowel → glass. Morphs well in this order. */
function factoryFrames() {
  const spec = [
    k => k === 1 ? [1, 0] : null,
    k => k % 2 && k <= 15 ? [(k % 4 === 1 ? 1 : -1) / (k * k), 0] : null,
    k => { const a = { 1: 1, 2: 0.8, 3: 0.5, 4: 0.6, 6: 0.3, 8: 0.25 }[k]; return a ? [a, 0] : null },
    k => k <= 80 ? [(k % 2 ? 1 : -1) / k, 0] : null,
    k => k % 2 && k <= 79 ? [1 / k, 0] : null,
    k => k <= 72 ? [Math.sin(Math.PI * k * 0.14) / k, 0.25] : null,
    k => k <= 40 ? [(Math.exp(-((k - 5) * (k - 5)) / 5) + 0.7 * Math.exp(-((k - 11) * (k - 11)) / 8) + 0.25 / k) * (k % 2 ? 1 : 0.85), k * 0.07] : null,
    k => { const a = { 1: 1, 5: 0.55, 9: -0.45, 14: 0.4, 20: -0.3, 27: 0.22, 35: -0.15 }[k]; return a ? [a, 0] : null },
  ]
  return spec.map(fn => {
    const w = new Float32Array(FL)
    for (let k = 1; k <= 80; k++) {
      const h = fn(k); if (!h) continue
      for (let n = 0; n < FL; n++) w[n] += h[0] * Math.sin(TAU * (k * n / FL + h[1]))
    }
    let pk = 0
    for (let n = 0; n < FL; n++) { const a = Math.abs(w[n]); if (a > pk) pk = a }
    for (let n = 0; n < FL; n++) w[n] *= 0.92 / pk
    return w
  })
}
let FACTORY = null, FACTORY_TAB = null, cacheSrc = null, cacheTab = null
// hard sync is band-limited like the VCO's: a windowed-sinc step (BLEP) for the jump in value and its integral (BLAMP)
// for the jump in slope, added into the next WB_LEN samples while the naive waveform runs WB_D samples (0.17 ms) late
const WB_Z = 8, WB_OS = 64, WB_LEN = 2 * WB_Z, WB_N = WB_LEN * WB_OS, WB_D = WB_Z
const WB = (() => {
  const T = new Float64Array(WB_N + 2)
  let sum = 0
  for (let n = 0; n < WB_N; n++) {
    const x = (n - WB_N / 2) / WB_OS * 0.9, t = n / (WB_N - 1)
    sum += (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)) * (0.42 - 0.5 * Math.cos(2 * Math.PI * t) + 0.08 * Math.cos(4 * Math.PI * t))
    T[n] = sum
  }
  for (let n = 0; n < WB_N; n++) T[n] /= sum
  T[WB_N] = T[WB_N + 1] = 1
  return T
})()
const WBR = (() => {
  const R = new Float64Array(WB_N + 2)
  let acc = 0
  for (let n = 0; n < WB_N; n++) { R[n] = acc; acc += (WB[n] + WB[n + 1]) * 0.5 / WB_OS }
  const end = (WB_N - 1) / WB_OS - WB_D, k = (end - R[WB_N - 1]) / (WB_N - 1)
  for (let n = 0; n < WB_N; n++) R[n] += k * n
  R[WB_N] = end + 1 / WB_OS; R[WB_N + 1] = end + 2 / WB_OS
  return R
})()
const factory = () => FACTORY || (FACTORY = factoryFrames())
const factoryTab = () => FACTORY_TAB || (FACTORY_TAB = buildTables(factory()))

// ── interface kit ── same grammar as the other core instruments: glass slab, inset screens, one accent, slim rails,
// a readout tag while dragging, double-click to restore.
function kit(root, h, tint) {
  const W = h.width, H = h.height, dpr = Math.min(3, window.devicePixelRatio || 1), ac = h.accent
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); return c }
  const cv = mk(), bgc = mk()
  Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', touchAction: 'none' })
  root.appendChild(cv)
  const g = cv.getContext('2d'), bgg = bgc.getContext('2d')
  const A = (hex, a) => hex.slice(0, 7) + Math.round((a < 0 ? 0 : a > 1 ? 1 : a) * 255).toString(16).padStart(2, '0')
  const P = id => h.def.params.find(p => p.id === id)
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v
  const norm = (id, v = h.get(id)) => { const p = P(id); return p.curve === 'exp' ? Math.log(v / p.min) / Math.log(p.max / p.min) : (v - p.min) / (p.max - p.min) }
  const denorm = (id, n) => { const p = P(id); n = clamp(n, 0, 1); return p.curve === 'exp' ? p.min * Math.pow(p.max / p.min, n) : p.min + n * (p.max - p.min) }
  const touched = new Set()
  const set = (id, v) => { h.set(id, v); touched.add(id) }
  const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
  const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
  const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const note = oct => { const n = 60 + oct * 12, m = Math.round(n); return [NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1), Math.round((n - m) * 100)] }
  const sgn = (v, d = 2) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d)
  const snapSemi = (oct, e) => { if (e && (e.shiftKey || e.metaKey || e.ctrlKey)) return oct; const s = oct * 12, r = Math.round(s); return Math.abs(s - r) < 0.12 ? r / 12 : oct }

  const zones = [] // { hit(x,y), start(x,y,e) → { move(x,y,e), end() }, reset: [ids] | dbl(x,y), cursor }
  const tip = { text: '', x: 0, y: 0, life: 0 }
  const say = (text, x, y) => { tip.text = text; tip.x = x; tip.y = y; tip.life = 1 }
  const st = { active: null, hover: null }
  const find = (x, y) => zones.find(z => z.hit(x, y)) || null
  cv.addEventListener('pointerdown', e => {
    const [x, y] = local(e), z = find(x, y); if (!z) return // unhandled: the board drags the module
    e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
    st.active = z.start(x, y, e) || {}; st.active.zone = z; st.lx = st.fx = x; st.ly = st.fy = y
  })
  /** ⇧ ×0.1, ⌘/Ctrl ×0.01 — the rack's fine-drag factors */
  const fineOf = e => e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
  cv.addEventListener('pointermove', e => {
    const [x, y] = local(e)
    if (st.active) {
      e.stopPropagation()
      let mx = x, my = y
      if (st.active.zone.fine) { const f = fineOf(e); st.fx += (x - st.lx) * f; st.fy += (y - st.ly) * f; st.lx = x; st.ly = y; mx = st.fx; my = st.fy } // fine zones: ⇧/⌘ slow the motion without a jump
      st.active.move && st.active.move(mx, my, e); return
    }
    st.hover = find(x, y); cv.style.cursor = st.hover ? st.hover.cursor || 'grab' : 'default'
  })
  const up = e => {
    if (!st.active) return
    e.stopPropagation(); st.active.end && st.active.end(); st.active = null
    for (const id of touched) h.set(id, h.get(id), true)
    touched.clear()
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
  cv.addEventListener('pointerleave', () => { if (!st.active) st.hover = null })
  cv.addEventListener('dblclick', e => {
    const [x, y] = local(e), z = find(x, y); if (!z || !(z.reset || z.dbl)) return
    e.stopPropagation(); e.preventDefault()
    if (z.dbl) z.dbl(x, y); else { for (const id of z.reset) h.set(id, P(id).default, true); say('DEFAULT', x, y - 16) }
  })
  const isOn = z => z.on || (st.active ? st.active.zone === z : st.hover === z)
  const rr = (c, x, y, w, hh, r) => { c.beginPath(); c.roundRect(x, y, w, hh, r) }
  function slab(c, title, micro) {
    const gr = c.createLinearGradient(0, 0, 0, H)
    gr.addColorStop(0, tint[0]); gr.addColorStop(0.45, tint[1]); gr.addColorStop(1, tint[2])
    rr(c, 0.5, 0.5, W - 1, H - 1, 16); c.fillStyle = gr; c.fill()
    c.save(); c.clip()
    const bl = c.createRadialGradient(W * 0.85, -30, 4, W * 0.85, -30, W * 1.1)
    bl.addColorStop(0, A(ac, 0.26)); bl.addColorStop(0.5, A(ac, 0.06)); bl.addColorStop(1, A(ac, 0))
    c.fillStyle = bl; c.fillRect(0, 0, W, H)
    c.fillStyle = '#ffffff05'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1)
    const sp = c.createLinearGradient(0, 0, 0, 44); sp.addColorStop(0, '#ffffff14'); sp.addColorStop(1, '#ffffff00')
    c.fillStyle = sp; c.fillRect(0, 0, W, 44)
    c.restore()
    rr(c, 0.5, 0.5, W - 1, H - 1, 16); c.strokeStyle = '#ffffff2a'; c.lineWidth = 1; c.stroke()
    rr(c, 2, 2, W - 4, H - 4, 14.5); c.strokeStyle = A(ac, 0.16); c.stroke()
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'
    c.fillStyle = '#eef4ff'; c.font = '12px Michroma, sans-serif'; c.letterSpacing = '4px'
    c.shadowColor = A(ac, 0.6); c.shadowBlur = 8; c.fillText(title, 14, 25); c.shadowBlur = 0
    c.letterSpacing = '1px'; c.font = '6px Silkscreen, monospace'; c.fillStyle = A(ac, 0.8); c.fillText(micro, 14, 37)
    c.letterSpacing = '0px'
  }
  function screen(c, x, y, w, hh) {
    rr(c, x - 1.5, y - 1.5, w + 3, hh + 3, 8); c.fillStyle = '#000000a0'; c.fill()
    const gr = c.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#060b10'); gr.addColorStop(1, '#020306')
    rr(c, x, y, w, hh, 7); c.fillStyle = gr; c.fill()
    const gl = c.createRadialGradient(x + w / 2, y + hh / 2, 4, x + w / 2, y + hh / 2, Math.max(w, hh) * 0.7)
    gl.addColorStop(0, A(ac, 0.07)); gl.addColorStop(1, A(ac, 0)); c.fillStyle = gl; c.fill()
    c.strokeStyle = '#ffffff1e'; c.lineWidth = 1; rr(c, x + 0.5, y + 0.5, w - 1, hh - 1, 7); c.stroke()
  }
  function glass(c, x, y, w, hh) {
    c.save(); rr(c, x, y, w, hh, 7); c.clip()
    const hl = c.createLinearGradient(0, y, 0, y + hh * 0.45); hl.addColorStop(0, '#ffffff10'); hl.addColorStop(1, '#ffffff00')
    c.fillStyle = hl; c.fillRect(x, y, w, hh * 0.45); c.restore()
  }
  function plate(c, x, y, w, hh, label, hot) {
    rr(c, x, y, w, hh, 10); c.fillStyle = hot ? '#00000066' : '#0000003a'; c.fill()
    c.strokeStyle = hot ? A(ac, 0.32) : '#ffffff14'; c.lineWidth = 1; c.stroke()
    c.font = '6px Silkscreen, monospace'; c.letterSpacing = '2px'; c.fillStyle = hot ? A(ac, 0.9) : '#ffffff55'
    c.save(); c.translate(x + 9, y + hh / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText(label, 0, 0); c.restore()
    c.textAlign = 'left'; c.letterSpacing = '0px'
  }
  /** slim rail for a secondary param — the rack's control contract (h.control): drag 200 px = full range along either axis,
   *  ⇧ ×0.1 / ⌘ ×0.01, double-click = default, wheel after a rest, right-click = type a value */
  function slim(x, y, w, id, label, fmt, opt = {}) {
    const z = { cursor: 'ew-resize', hit: (px, py) => px > x - 4 && px < x + w + 4 && py > y - 13 && py < y + 8, start() {} }
    const tipAt = v => say((opt.long || label) + ' ' + (opt.tip || fmt)(v), x + norm(id) * w, y - 16)
    h.control(cv, id, { axis: 'x', hit: z.hit, snap: opt.snap, active: on => { z.on = on; if (on) tipAt(h.get(id)) }, change: tipAt })
    zones.push(z)
    return c => {
      const n = norm(id), on = isOn(z)
      c.font = '6px Silkscreen, monospace'; c.letterSpacing = '1px'
      c.textAlign = 'left'; c.fillStyle = on ? '#ffffffcc' : '#ffffff80'; c.fillText(label, x, y - 5)
      c.textAlign = 'right'; c.fillStyle = A(ac, on ? 1 : 0.85); c.fillText(fmt(h.get(id)), x + w, y - 5)
      c.textAlign = 'left'; c.letterSpacing = '0px'
      c.fillStyle = '#ffffff16'; c.fillRect(x, y, w, 2)
      const ticks = opt.ticks || 8
      for (let k = 0; k <= ticks; k++) { c.fillStyle = '#ffffff24'; c.fillRect(Math.round(x + k * w / ticks), y + 4, 1, 3) }
      const z0 = opt.bip ? x + w / 2 : x, xv = x + n * w
      c.fillStyle = A(ac, on ? 1 : 0.7); c.fillRect(Math.min(z0, xv), y, Math.abs(xv - z0), 2)
      c.save(); c.translate(xv, y + 1); c.rotate(Math.PI / 4)
      c.shadowColor = ac; c.shadowBlur = on ? 10 : 4; c.fillStyle = on ? '#ffffff' : ac; c.fillRect(-3, -3, 6, 6)
      c.restore()
      if (h.def.live && h.def.live[id]) { const xl = x + clamp(norm(id, h.live(id)), 0, 1) * w; if (Math.abs(xl - xv) > 1) { c.fillStyle = '#ff7a1a'; c.fillRect(Math.round(xl) - 1, y - 3, 2, 8) } } // the value after its CV
    }
  }
  function drawTip(c, dt) {
    if (st.active || zones.some(z => z.on)) tip.life = 1; else tip.life -= dt * 1.4
    if (tip.life <= 0 || !tip.text) return
    c.font = '15px VT323, monospace'
    const tw = c.measureText(tip.text).width + 12, x = clamp(tip.x - tw / 2, 4, W - tw - 4), y = clamp(tip.y - 10, 4, H - 24)
    c.globalAlpha = clamp(tip.life * 2, 0, 1)
    rr(c, x, y, tw, 17, 4); c.fillStyle = '#04070bee'; c.fill(); c.strokeStyle = A(ac, 0.8); c.lineWidth = 1; c.stroke()
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(tip.text, x + 6, y + 13)
    c.globalAlpha = 1
  }
  let dead = false
  /** paint on the rack's shared scheduler (h.tick): culled off screen, asleep while the engine is off and nobody touches it */
  function run(bg, draw, fps = 30) {
    const build = () => { if (dead) return; bgg.setTransform(dpr, 0, 0, dpr, 0, 0); bgg.clearRect(0, 0, W, H); bg(bgg); h.wake() }
    const paint = dt => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bgc, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0); draw(g, dt); drawTip(g, dt)
    }
    build()
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build)
    const stop = h.tick((t, dt) => paint(dt), fps)
    return { destroy() { dead = true; stop() } }
  }
  return { W, H, cv, A, P, clamp, norm, denorm, set, say, place, zones, isOn, st, rr, slab, screen, glass, plate, slim, run, note, sgn, snapSemi }
}

export default {
  id: 'wavetable', name: 'WAVETABLE', category: 'source', hp: 16, chrome: 'none', poly: true, version: '1.1.0', author: 'hronir',
  material: 'grape', accent: '#9d86ff',
  description: 'Morphing wavetable oscillator. Eight frames you draw by hand on the panel; MORPH (and its CV) scans smoothly between them. Mip-mapped band-limited playback, through-zero linear FM, hard sync. Outputs: main, the same wave 90° ahead, and a sub one octave down. Drawn frames are saved with the patch; a factory set (sine → triangle → drawbars → saw → square → pulse → vowel → glass) plays until you draw.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'morph', name: 'MORPH', kind: 'cv' },
    { id: 'fm', name: 'FM', kind: 'audio' },
    { id: 'sync', name: 'SYNC', kind: 'audio' },
  ],
  outputs: [{ id: 'out', name: 'OUT' }, { id: 'quad', name: '90°' }, { id: 'sub', name: 'SUB' }],
  params: [
    { id: 'freq', name: 'FREQ', min: -4, max: 4, default: 0, unit: 'oct', size: 'l' },
    { id: 'fine', name: 'FINE', min: -1, max: 1, default: 0, unit: 'st' },
    { id: 'morph', name: 'MORPH', min: 0, max: 1, default: 0.3, size: 'l' },   // 0 = frame 1 … 1 = frame 8
    { id: 'mcv', name: 'MORPH CV', min: -1, max: 1, default: 1 },              // at 1, 0..10 V sweeps the whole table
    { id: 'fm', name: 'FM', min: 0, max: 1, default: 0 },                      // linear, through-zero
  ],
  publish: ['pos'],
  live: { freq: 'fo' }, // MORPH follows through its own published pos
  init(sr) { return { sr, fo: 0, ph: 0, ls: 0, tab: factoryTab(), pos: 0, lf: -1, lv: 0, inc: 0, mb: new Float64Array(3 * WB_LEN), r: 0, nv: new Float64Array(48), w: 0 } },
  onData(s, key, v) {
    if (key !== 'frames' || !v || !v.channels || v.channels.length < NF) return
    for (let f = 0; f < NF; f++) if (!v.channels[f] || v.channels[f].length !== FL) return
    if (v !== cacheSrc) { cacheTab = buildTables(v.channels); cacheSrc = v } // one build per upload, shared by all voices
    s.tab = cacheTab
  },
  /** at a sync: value jump j and slope jump k (per sample) of one output, into its correction ring */
  blep(s, o, d, j, k) {
    const mb = s.mb, base = o * WB_LEN, r = s.r
    for (let n = 0; n < WB_LEN; n++) {
      const u = n + d, x = u * WB_OS, i = x | 0, f = x - i, q = base + ((r + n) & (WB_LEN - 1))
      mb[q] += j * (WB[i] + (WB[i + 1] - WB[i]) * f - (n >= WB_D ? 1 : 0)) + k * (WBR[i] + (WBR[i + 1] - WBR[i]) * f - (u > WB_D ? u - WB_D : 0))
    }
  },
  /** slope of a frame pair at phase ph, per unit phase (the tables are piecewise linear) */
  slope(T, b0, b1, ph, fr) {
    const k = (ph * TN) | 0
    const a = T[b0 + k + 1] - T[b0 + k]
    return (a + (T[b1 + k + 1] - T[b1 + k] - a) * fr) * TN
  },
  /** two frames, linear in phase and in morph */
  rd(T, b0, b1, ph, fr) {
    const t = ph * TN, k = t | 0, u = t - k
    const a = T[b0 + k], b = T[b1 + k]
    const va = a + (T[b0 + k + 1] - a) * u
    return va + (b + (T[b1 + k + 1] - b) * u - va) * fr
  },
  tick(i, o, p, s) {
    const sr = s.sr
    const fo = i[0] + p[0]
    s.fo = fo // FREQ after V/OCT, for the display
    let f = 261.6256 * Math.pow(2, fo + p[1] / 12) * (1 + i[2] * p[4] * 0.4)
    let af = f < 0 ? -f : f
    const top = sr * 0.45
    if (!(af < top)) { af = top; f = f < 0 ? -top : top }
    // mip level: the brightest table whose top harmonic still sits under Nyquist
    if (af !== s.lf) {
      s.lf = af
      let l = af > 0 ? Math.ceil(2 * Math.log2(af * 512 / sr)) : 0
      s.lv = l < 0 ? 0 : l > NL - 1 ? NL - 1 : l
    }
    const l = s.lv, ls = l > 2 ? l - 2 : 0
    let m = p[2] + i[1] * p[3] * 0.1
    m = m < 0 ? 0 : m > 1 ? 1 : m
    s.pos = m
    const x = m * (NF - 1)
    let a = x | 0; if (a > NF - 2) a = NF - 2
    const fr = x - a, T = s.tab
    const b0 = (a * NL + l) * TS, b1 = b0 + NL * TS, c0 = (a * NL + ls) * TS, c1 = c0 + NL * TS
    const inc = f / sr
    let ph2 = s.ph // 0..2: main phase is its fraction, the sub rides the whole thing at half speed
    if (s.ls <= 0 && i[3] > 0) {
      // hard sync at the crossing (d samples ago): the main cycle restarts, the sub restarts its current half
      const d = i[3] / (i[3] - s.ls), dd = d < 0.999999 ? d : 0.999999
      let c = ph2 - d * s.inc; c -= 2 * Math.floor(c * 0.5)
      const st = c >= 1 ? 1 : 0, cm = c - st
      let cq = cm + 0.25; if (cq >= 1) cq -= 1
      this.blep(s, 0, dd, this.rd(T, b0, b1, 0, fr) - this.rd(T, b0, b1, cm, fr), (this.slope(T, b0, b1, 0, fr) - this.slope(T, b0, b1, cm, fr)) * inc)
      this.blep(s, 1, dd, this.rd(T, b0, b1, 0.25, fr) - this.rd(T, b0, b1, cq, fr), (this.slope(T, b0, b1, 0.25, fr) - this.slope(T, b0, b1, cq, fr)) * inc)
      this.blep(s, 2, dd, this.rd(T, c0, c1, st * 0.5, fr) - this.rd(T, c0, c1, c * 0.5, fr), (this.slope(T, c0, c1, st * 0.5, fr) - this.slope(T, c0, c1, c * 0.5, fr)) * inc * 0.5)
      ph2 = st + d * inc; ph2 -= 2 * Math.floor(ph2 * 0.5)
    }
    s.ls = i[3]
    const ph = ph2 >= 1 ? ph2 - 1 : ph2
    let pq = ph + 0.25; if (pq >= 1) pq -= 1
    // naive (mip-mapped) waveforms through the WB_D-sample delay, plus the sync corrections
    const nv = s.nv, w = s.w, rdx = (w - WB_D) & 15, mb = s.mb, r = s.r
    nv[w] = this.rd(T, b0, b1, ph, fr); nv[16 + w] = this.rd(T, b0, b1, pq, fr); nv[32 + w] = this.rd(T, c0, c1, ph2 * 0.5, fr)
    s.w = (w + 1) & 15
    o[0] = 5 * (nv[rdx] + mb[r])
    o[1] = 5 * (nv[16 + rdx] + mb[WB_LEN + r])
    o[2] = 5 * (nv[32 + rdx] + mb[2 * WB_LEN + r])
    mb[r] = 0; mb[WB_LEN + r] = 0; mb[2 * WB_LEN + r] = 0
    s.r = (r + 1) & (WB_LEN - 1)
    s.inc = inc
    ph2 += inc
    ph2 -= 2 * Math.floor(ph2 * 0.5)
    s.ph = ph2 < 2 && ph2 >= 0 ? ph2 : 0
  },

  // SVGA look: a wave-table workstation. Top screen = the eight frames as a hidden-line stack with the scan cross-section
  // (drag up/down to scan); the numbered keys pick a frame; the lower screen is the pixel editor you draw that frame in.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const sg = (v, d = 2) => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(d)
      const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      k.frame({ sub: 'WTB·08 EIGHT DRAWN FRAMES' })
      const s = k.screen(8, 30, 304, 108) // 150 × 52 logical: the stack
      let sel = clamp(Math.round(Number(h.store('sel') ?? 2)) || 0, 0, NF - 1)
      const pick = f => { sel = f; h.store('sel', f); btns.forEach((b, i) => b.set(i === sel)) }
      const btns = []
      for (let f = 0; f < NF; f++) btns.push(k.button(8 + f * 38, 142, 36, 14, String(f + 1), () => pick(f)))
      btns.forEach((b, i) => b.set(i === sel))
      const ed = k.screen(8, 160, 304, 84) // 150 × 40 logical: the frame editor
      k.slider('freq', 8, 250, 146, { label: 'FREQ', bipolar: true, format: v => sg(v) + ' OCT' })
      k.slider('fine', 166, 250, 146, { label: 'FINE', bipolar: true, format: v => sg(v) + ' ST' })
      k.slider('morph', 8, 284, 94, { label: 'MORPH', format: v => (v * (NF - 1) + 1).toFixed(2) })
      k.slider('mcv', 113, 284, 94, { label: 'MORPH CV', bipolar: true, format: v => sg(v) })
      k.slider('fm', 218, 284, 94, { label: 'LIN FM', format: v => v.toFixed(2) })
      k.bay(6, 320, 308, 74)
      k.jackRow([['voct', 'in'], ['morph', 'in'], ['fm', 'in'], ['sync', 'in']], 6, 338, 308)
      k.jackRow([['out', 'out'], ['quad', 'out'], ['sub', 'out']], 6, 374, 308)

      // ---- the table: factory frames until something was drawn; drawn frames travel as bulk data ('frames')
      const FW = 100, EW = ed.w
      const frames = factory().map(f => f.slice()), disp = frames.map(() => new Float32Array(FW))
      const redisp = f => { for (let j = 0; j < FW; j++) disp[f][j] = frames[f][Math.floor((j + 0.5) / FW * FL)] }
      for (let f = 0; f < NF; f++) redisp(f)
      let drawing = false, scanning = false, livePos = 0, liveAt = -1e9, lastAud = 0
      const load = () => {
        const v = h.dataValue('frames'); if (!v || !v.channels || v.channels.length < NF || v.channels[0].length !== FL) return
        for (let f = 0; f < NF; f++) { frames[f].set(v.channels[f]); redisp(f) }
      }
      load()
      h.on('data', key => { if (key === 'frames' && !drawing) load() })
      h.on('frame', d => { if (typeof d.pos === 'number') { livePos = d.pos; liveAt = performance.now() } })
      h.on('power', on => { if (!on) liveAt = -1e9 })
      const send = opts => { try { const r = h.data('frames', { channels: frames.map(f => f.slice()), sampleRate: 48000, name: 'wavetable · 8 frames' }, opts); r && r.catch && r.catch(() => {}) } catch {} }
      const audition = () => send({ transient: true }), commit = () => send(undefined)

      // ---- stack geometry (logical pixels): d = 0 (frame 1, front) … 1 (frame 8, back)
      const DEPTH = 35, xl = d => R(8 + d * 35), yb = d => R(46 - d * DEPTH), AM = 4
      const wv = (m, j) => { const x = m * (NF - 1), f0 = Math.min(NF - 2, x | 0), a = disp[f0][j]; return a + (disp[f0 + 1][j] - a) * (x - f0) }
      let m0 = 0, y0 = 0
      s.on({
        cursor: 'ns-resize', fine: true, // direct: the scanned frame follows the pointer (⇧/⌘ fine)
        down(_x, y) { m0 = h.get('morph'); y0 = y; scanning = true },
        move(_x, y) { h.set('morph', clamp(m0 + (y0 - y) / DEPTH, 0, 1)) },
        up() { scanning = false; h.set('morph', h.get('morph'), true) },
        dbl() { h.set('morph', h.param('morph').default, true) },
      })

      h.control(s.canvas, 'morph', { drag: false }) // wheel after a rest, right-click to type, double-click = default
      // ---- editor: draw the selected frame (⇧ = smooth what is there, double-click = factory frame)
      const EY0 = 8, EY1 = ed.h - 1, EMID = R((EY0 + EY1) / 2), EAMP = (EY1 - EY0) / 2 - 1
      let li = 0, lv = 0, note = ''
      const ix = x => clamp(Math.floor(x / EW * FL), 0, FL - 1), val = y => clamp((EMID - y) / EAMP, -1, 1)
      const stroke = (x, y, e) => {
        const F = frames[sel], ni = ix(x), nv = val(y)
        if (e.shiftKey) { // smoothing brush
          for (let pass = 0; pass < 2; pass++) for (let n = ni - 20; n <= ni + 20; n++) { const a = (n + FL) % FL; F[a] = (F[(a + FL - 1) % FL] + 2 * F[a] + F[(a + 1) % FL]) / 4 }
        } else {
          const a = Math.min(li, ni), b = Math.max(li, ni) + 2
          for (let n = a; n <= b && n < FL; n++) F[n] = li === ni ? nv : lv + (nv - lv) * clamp((n - li) / (ni - li), 0, 1)
        }
        li = ni; lv = nv; redisp(sel)
        const now = performance.now(); if (now - lastAud > 70) { lastAud = now; audition() } // hear the stroke while drawing
      }
      ed.on({
        down(x, y, e) { drawing = true; li = ix(x); lv = val(y); stroke(x, y, e) },
        move: stroke,
        up() { drawing = false; commit() },
        dbl() { frames[sel].set(factory()[sel]); redisp(sel); commit(); note = 'FACTORY FRAME ' + (sel + 1); noteAt = performance.now() },
      })
      let noteAt = -1e9

      k.tick(() => {
        const now = performance.now(), live = h.powered && now - liveAt < 250
        const mp = h.get('morph'), m = live ? livePos : mp, moved = live && Math.abs(m - mp) > 0.004

        // ---- the stack, back to front; every frame blanks what stands behind it (hidden lines)
        s.clear(P.void)
        const ry = d => yb(d) + AM + 2, rx = d => xl(d) - 5
        s.line(rx(0), ry(0), rx(1), ry(1), P.a1)
        s.line(xl(0) + FW, ry(0), xl(1) + FW, ry(1), P.a0)
        for (let f = NF - 1; f >= 0; f--) {
          const d = f / (NF - 1), X = xl(d), Y = yb(d), on = f === sel, pts = []
          for (let j = 0; j < FW; j++) {
            const y = R(Y - disp[f][j] * AM), floor = Y + AM + 2
            s.rect(X + j, y, 1, floor - y, P.void)
            if (on) s.dither(X + j, y + 1, 1, floor - y - 1, P.a2, 0.5)
            pts.push([X + j, y])
          }
          s.path(pts, on ? P.gold : f < 2 ? P.a3 : f < 5 ? P.a2 : P.a1)
          s.rect(rx(d) - 2, ry(d), 3, 1, P.dim)
          s.text(X + FW + 2, Y - 2, String(f + 1), on ? P.gold : P.dim)
        }
        // the cross-section the oscillator plays: teal when the engine reports it, ink from the param when it is off
        const cut = (mm, c) => { const X = xl(mm), Y = yb(mm), pts = []; for (let j = 0; j < FW; j++) pts.push([X + j, R(Y - wv(mm, j) * AM)]); s.path(pts, c) }
        if (moved) { for (let j = 0; j < FW; j += 2) s.px(xl(mp) + j, R(yb(mp) - wv(mp, j) * AM), P.ink) }
        cut(m, live ? P.teal : P.white)
        s.rect(xl(m) - 3, yb(m), 2, 1, live ? P.teal : P.white)
        if (moved) s.rect(rx(m) - 1, ry(m) - 1, 3, 3, P.teal)
        s.rect(rx(mp) - 2, ry(mp) - 2, 5, 5, P.black); s.box(rx(mp) - 2, ry(mp) - 2, 5, 5, scanning ? P.white : P.gold); s.px(rx(mp), ry(mp), scanning ? P.white : P.gold)
        s.text(2, 2, 'SCAN', P.dim); s.text(20, 2, (m * (NF - 1) + 1).toFixed(2), scanning ? P.gold : live ? P.teal : P.ink)
        if (moved) s.text(2, 9, 'CV', P.teal)
        s.text(s.w - 1 - s.textW('DRAG:SCAN'), s.h - 6, 'DRAG:SCAN', P.dim)

        // ---- the editor: grid, the scanned wave as a dotted ghost, the selected frame in gold over a dithered body
        ed.clear(P.void)
        for (let n = 1; n < 8; n++) for (let y = EY0; y <= EY1; y += 2) ed.px(R(n * EW / 8), y, n === 4 ? P.a1 : P.a0)
        for (const v of [-1, 1]) for (let x = 1; x < EW; x += 2) ed.px(x, R(EMID - v * EAMP), P.a1)
        for (let x = 0; x < EW; x += 2) ed.px(x, EMID, P.dim)
        const F = frames[sel], pts = [], gx = m * (NF - 1), g0 = Math.min(NF - 2, gx | 0), gf = gx - g0
        for (let i = 0; i < EW; i++) {
          const n = Math.floor((i + 0.5) / EW * FL), y = R(EMID - F[n] * EAMP)
          if (y !== EMID) ed.dither(i, Math.min(y, EMID), 1, Math.abs(y - EMID), P.a1, 0.5)
          pts.push([i, y])
          if (i & 1) { const a = frames[g0][n]; ed.px(i, R(EMID - (a + (frames[g0 + 1][n] - a) * gf) * EAMP), live ? P.teal : P.dim) }
        }
        ed.path(pts, drawing ? P.white : P.gold)
        ed.rect(0, 0, EW, 7, P.void)
        const flash = now - noteAt < 1200
        ed.text(1, 1, flash ? note : 'FRAME ' + (sel + 1), P.gold)
        if (!flash) { const hint = 'SHIFT:SMOOTH DBL:FACTORY'; ed.text(EW - 1 - ed.textW(hint), 1, hint, P.dim) }

        const nn = 60 + (h.get('freq') + h.get('fine') / 12) * 12, nm = R(nn)
        k.status(NOTE[(nm % 12 + 12) % 12] + (Math.floor(nm / 12) - 1))
      }, 15)
    },
  } },

  // The stack is the instrument: eight drawn frames receding into a dusk, a glass scan plane cutting through them.
  // Drag the stack up/down to scan · tap a frame number to choose which one the pad below edits · draw in the pad.
  ui(root, h) {
    const k = kit(root, h, ['#1f1a3af2', '#110e22f2', '#07060ff5']), { W, A, set, say, clamp } = k, ac = h.accent
    const SX = 10, SY = 46, SW = W - 20, SH = 170
    const PX = 10, PY = 222, PW = W - 20, PH = 90, PM = PY + PH / 2, PA = PH / 2 - 9
    const DN = 96, DEPTH = 98
    const frames = factory().map(f => f.slice()), disp = frames.map(() => new Float32Array(DN + 1))
    const redisp = f => { for (let j = 0; j <= DN; j++) disp[f][j] = frames[f][Math.round(j / DN * FL) % FL] }
    for (let f = 0; f < NF; f++) redisp(f)
    let sel = clamp(Math.round(Number(h.store('sel') ?? 2)) || 0, 0, NF - 1), drawing = false, livePos = 0, liveAt = -1e9, t = 0
    const load = () => {
      const v = h.dataValue('frames'); if (!v || !v.channels || v.channels.length < NF || v.channels[0].length !== FL) return
      for (let f = 0; f < NF; f++) { frames[f].set(v.channels[f]); redisp(f) }
    }
    load()
    h.on('data', key => { if (key === 'frames' && !drawing) load() })
    h.on('frame', d => { if (typeof d.pos === 'number') { livePos = d.pos; liveAt = performance.now() } })
    let lastAud = 0
    const audition = () => { try { const r = h.data('frames', { channels: frames.map(f => f.slice()), sampleRate: 48000, name: 'wavetable · 8 frames' }, { transient: true }); r && r.catch && r.catch(() => {}) } catch {} }
    const commit = () => { try { const r = h.data('frames', { channels: frames.map(f => f.slice()), sampleRate: 48000, name: 'wavetable · 8 frames' }); r && r.catch && r.catch(() => {}) } catch {} }
    const pos = () => performance.now() - liveAt < 250 ? livePos : h.get('morph')
    const oct = () => h.get('freq') + h.get('fine') / 12

    // oblique projection: d = 0 (frame 1, front) … 1 (frame 8, back)
    const sc = d => 1 - 0.2 * d, xl = d => SX + 26 + d * 50, wd = d => 222 * sc(d), yb = d => SY + SH - 31 - d * DEPTH, am = d => 17 * sc(d)
    const tab = f => { const d = f / (NF - 1); return [xl(d) + wd(d) + 12, yb(d) + 1] }

    ;['voct', 'morph', 'fm', 'sync'].forEach((id, n) => k.place(id, 'in', 42 + n * 42, 369))
    ;['out', 'quad', 'sub'].forEach((id, n) => k.place(id, 'out', 232 + n * 31, 369))

    // frame numbers: choose the frame the pad edits
    for (let f = 0; f < NF; f++) k.zones.push({ cursor: 'pointer', f,
      hit: (x, y) => { const [tx, ty] = tab(f); return Math.abs(x - tx) < 8 && Math.abs(y - ty) < 7.5 },
      start() { sel = f; h.store('sel', f) } })
    // the stack: vertical drag scans
    const scanZ = { cursor: 'ns-resize', reset: ['morph'], fine: true, // direct: the scanned frame follows the pointer (⇧/⌘ fine)
      hit: (x, y) => x > SX && x < SX + SW && y > SY && y < SY + SH,
      start(x, y) {
        const m0 = h.get('morph')
        return { move(qx, qy) { set('morph', m0 + (y - qy) / DEPTH); say('SCAN ' + (h.get('morph') * (NF - 1) + 1).toFixed(2), qx, qy - 20) } }
      } }
    k.zones.push(scanZ)
    // the drag stays direct; wheel after a rest, right-click to type and double-click follow the rack's contract (not over the frame tabs)
    h.control(k.cv, 'morph', { drag: false, hit: (x, y) => scanZ.hit(x, y) && !k.zones.some(z => z.f !== undefined && z.hit(x, y)) })
    // the pad: draw the selected frame (shift = smooth what is there)
    const padZ = { cursor: 'crosshair',
      hit: (x, y) => x >= PX && x <= PX + PW && y >= PY && y <= PY + PH,
      dbl() { frames[sel].set(factory()[sel]); redisp(sel); commit(); say('FACTORY FRAME ' + (sel + 1), PX + PW / 2, PY + 20) },
      start(x, y, e) {
        const F = frames[sel]
        const ix = px => clamp(Math.floor((px - PX) / PW * FL), 0, FL - 1), val = py => clamp((PM - py) / PA, -1, 1)
        let li = ix(x), lv = val(y)
        drawing = true
        const stroke = (qx, qy, ev) => {
          const ni = ix(qx), nv = val(qy)
          if (ev.shiftKey) { // smoothing brush
            for (let pass = 0; pass < 2; pass++) for (let n = ni - 20; n <= ni + 20; n++) { const a = (n + FL) % FL; F[a] = (F[(a + FL - 1) % FL] + 2 * F[a] + F[(a + 1) % FL]) / 4 }
          } else {
            const a = Math.min(li, ni), b = Math.max(li, ni) + 2
            for (let n = a; n <= b && n < FL; n++) F[n] = li === ni ? nv : lv + (nv - lv) * clamp((n - li) / (ni - li), 0, 1)
          }
          li = ni; lv = nv; redisp(sel)
          const now = performance.now(); if (now - lastAud > 70) { lastAud = now; audition() } // hear the stroke while drawing
        }
        stroke(x, y, e)
        return { move: stroke, end() { drawing = false; commit() } }
      } }
    k.zones.push(padZ)
    const rails = [
      k.slim(14, 332, 62, 'freq', 'FREQ', v => k.note(oct())[0], { snap: k.snapSemi, travel: 220, tip: () => { const [n, c] = k.note(oct()); return n + (c ? \` \${c > 0 ? '+' : ''}\${c}¢\` : '') } }),
      k.slim(90, 332, 62, 'fine', 'FINE', v => k.sgn(v), { bip: true, long: 'FINE ST' }),
      k.slim(166, 332, 62, 'fm', 'FM', v => v.toFixed(2), { long: 'LIN FM' }),
      k.slim(242, 332, 62, 'mcv', 'M·CV', v => k.sgn(v), { bip: true, long: 'MORPH CV' }),
    ]

    function bg(c) {
      k.slab(c, 'WAVETABLE', 'WTB·Ø8 ── EIGHT DRAWN FRAMES · MIP-MAPPED')
      // the dusk the frames stand in: sky, a low sun, a horizon
      k.screen(c, SX, SY, SW, SH)
      c.save(); k.rr(c, SX, SY, SW, SH, 7); c.clip()
      const sky = c.createLinearGradient(0, SY, 0, SY + SH)
      sky.addColorStop(0, '#05040d'); sky.addColorStop(0.3, '#15103a'); sky.addColorStop(0.47, '#3a2a86'); sky.addColorStop(0.5, A(ac, 0.75)); sky.addColorStop(0.53, '#120e2c'); sky.addColorStop(1, '#040308')
      c.fillStyle = sky; c.fillRect(SX, SY, SW, SH)
      const hy = SY + SH * 0.5, sx = SX + 58, sy = hy - 20
      const sun = c.createRadialGradient(sx - 5, sy - 6, 1, sx, sy, 20)
      sun.addColorStop(0, '#ffffff'); sun.addColorStop(0.3, '#e4dcff'); sun.addColorStop(0.75, ac); sun.addColorStop(1, '#3a2a86')
      const halo = c.createRadialGradient(sx, sy, 10, sx, sy, 70); halo.addColorStop(0, A(ac, 0.4)); halo.addColorStop(1, A(ac, 0))
      c.fillStyle = halo; c.fillRect(SX, SY, SW, SH * 0.5)
      c.save(); c.beginPath(); c.rect(SX, SY, SW, SH * 0.5); c.clip(); c.fillStyle = sun; c.beginPath(); c.arc(sx, sy, 20, 0, TAU); c.fill(); c.restore()
      // ground: receding lines below the horizon
      for (let n = 1; n <= 9; n++) { const y = hy + Math.pow(n / 9, 1.9) * SH * 0.5; c.fillStyle = A(ac, 0.05 + 0.012 * n); c.fillRect(SX, Math.round(y), SW, 1) }
      c.strokeStyle = A(ac, 0.07); c.lineWidth = 1
      for (let n = -8; n <= 8; n++) { c.beginPath(); c.moveTo(sx + n * 9, hy); c.lineTo(sx + n * 70, SY + SH); c.stroke() }
      c.restore()
      k.screen(c, PX, PY, PW, PH)
      c.strokeStyle = A(ac, 0.09); c.lineWidth = 1
      for (let n = 1; n < 8; n++) { const x = Math.round(PX + n * PW / 8) + 0.5; c.beginPath(); c.moveTo(x, PY + 4); c.lineTo(x, PY + PH - 4); c.stroke() }
      for (const v of [-1, 1]) { c.beginPath(); c.moveTo(PX + 4, PM - v * PA + 0.5); c.lineTo(PX + PW - 4, PM - v * PA + 0.5); c.stroke() }
      c.strokeStyle = A(ac, 0.24); c.beginPath(); c.moveTo(PX + 4, PM + 0.5); c.lineTo(PX + PW - 4, PM + 0.5); c.stroke()
      k.plate(c, 8, 346, 188, 48, 'IN')
      k.plate(c, 202, 346, W - 210, 48, 'OUT', true)
    }
    const wv = (f0, fr, j) => { const a = disp[f0][j]; return a + (disp[f0 + 1][j] - a) * fr }
    function path(c, d, close) {
      const x = d * (NF - 1), f0 = Math.min(NF - 2, x | 0), fr = x - f0, X = xl(d), Wd = wd(d), Y = yb(d), Am = am(d)
      c.beginPath()
      for (let j = 0; j <= DN; j++) { const px = X + j / DN * Wd, py = Y - wv(f0, fr, j) * Am; j ? c.lineTo(px, py) : c.moveTo(px, py) }
      if (close) { c.lineTo(X + Wd, Y + Am + 3); c.lineTo(X, Y + Am + 3); c.closePath() }
    }
    function plane(c, d) {
      const X = xl(d) - 6, Wd = wd(d) + 12, Y0 = yb(d) - am(d) * 2.1, Y1 = yb(d) + am(d) + 3
      const gr = c.createLinearGradient(0, Y0, 0, Y1); gr.addColorStop(0, A(ac, 0.26)); gr.addColorStop(1, A(ac, 0.05))
      c.fillStyle = gr; c.fillRect(X, Y0, Wd, Y1 - Y0)
      c.strokeStyle = A(ac, 0.75); c.lineWidth = 1; c.strokeRect(X + 0.5, Y0 + 0.5, Wd - 1, Y1 - Y0 - 1)
      c.fillStyle = '#ffffff30'; c.fillRect(X + 1, Y0 + 1, Wd - 2, 1)
      c.lineJoin = 'round'
      path(c, d); c.strokeStyle = A(ac, 0.45); c.lineWidth = 5; c.stroke()
      c.shadowColor = ac; c.shadowBlur = 8; c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke(); c.shadowBlur = 0
    }
    function draw(c, dt) {
      t += dt
      const m = pos(), mp = h.get('morph'), SL = 4 * (NF - 1)
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, SH - 2); c.clip()
      // floor + depth rail
      c.beginPath(); c.moveTo(xl(0), yb(0) + am(0) + 3); c.lineTo(xl(0) + wd(0), yb(0) + am(0) + 3); c.lineTo(xl(1) + wd(1), yb(1) + am(1) + 3); c.lineTo(xl(1), yb(1) + am(1) + 3); c.closePath()
      c.fillStyle = '#05040cb0'; c.fill(); c.strokeStyle = A(ac, 0.3); c.lineWidth = 1; c.stroke()
      const rx = d => xl(d) - 10, ry = d => yb(d) + am(d) + 3
      c.strokeStyle = '#ffffff40'; c.beginPath(); c.moveTo(rx(0), ry(0)); c.lineTo(rx(1), ry(1)); c.stroke()
      for (let f = 0; f < NF; f++) { const d = f / (NF - 1); c.fillStyle = '#ffffff70'; c.fillRect(rx(d) - 3, Math.round(ry(d)), 4, 1) }
      // mesh lines running into the depth (hidden again by the curtains in front of them)
      c.strokeStyle = A(ac, 0.2); c.lineWidth = 1
      for (let j = 0; j <= DN; j += 12) { c.beginPath(); for (let f = 0; f < NF; f++) { const d = f / (NF - 1), px = xl(d) + j / DN * wd(d), py = yb(d) - disp[f][j] * am(d); f ? c.lineTo(px, py) : c.moveTo(px, py) } c.stroke() }
      // back to front; the scan plane is inserted at its depth
      let planed = false
      for (let s = SL; s >= 0; s--) {
        const d = s / SL
        if (!planed && d < m) { plane(c, m); planed = true }
        if (s % 4) { path(c, d); c.strokeStyle = A(ac, 0.2); c.lineWidth = 1; c.stroke(); continue }
        const f = s / 4, on = f === sel
        path(c, d, true)
        const gr = c.createLinearGradient(0, yb(d) - am(d), 0, yb(d) + am(d) + 3); gr.addColorStop(0, A(ac, on ? 0.5 : 0.32)); gr.addColorStop(1, '#07061200')
        c.fillStyle = '#080614c8'; c.fill(); c.fillStyle = gr; c.fill()
        path(c, d); c.strokeStyle = on ? '#ffffff' : A('#cfc4ff', 0.6 + 0.4 * (1 - d)); c.lineWidth = on ? 1.5 : 1.1; c.stroke()
      }
      if (!planed) plane(c, m)
      // frame numbers
      c.font = '6px Silkscreen, monospace'; c.textAlign = 'center'
      for (let f = 0; f < NF; f++) {
        const [tx, ty] = tab(f), on = f === sel, hot = k.isOn(k.zones[f])
        k.rr(c, tx - 6, ty - 5.5, 12, 11, 3); c.fillStyle = on ? ac : hot ? '#ffffff30' : '#00000090'; c.fill()
        c.strokeStyle = on ? '#ffffff' : A(ac, 0.6); c.lineWidth = 1; c.stroke()
        c.fillStyle = on ? '#0a0716' : '#ffffffd0'; c.fillText(String(f + 1), tx + 0.5, ty + 2.5)
      }
      // morph handle on the depth rail (the param; the plane also follows CV)
      c.save(); c.translate(rx(mp), ry(mp)); c.rotate(Math.PI / 4); c.shadowColor = ac; c.shadowBlur = k.isOn(scanZ) ? 10 : 5
      c.fillStyle = k.isOn(scanZ) ? '#fff' : ac; c.fillRect(-3.5, -3.5, 7, 7); c.restore()
      c.restore()
      // screen microtype
      c.textAlign = 'right'; c.font = '22px VT323, monospace'; c.fillStyle = '#fff'; c.shadowColor = ac; c.shadowBlur = 8
      c.fillText((m * (NF - 1) + 1).toFixed(2), SX + SW - 8, SY + 22); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffffa0'; c.fillText('SCAN ▸ FRAME', SX + SW - 46, SY + 12)
      c.textAlign = 'left'; c.fillStyle = '#ffffff90'; c.fillText('DRAG UP/DOWN ▸ SCAN', SX + 8, SY + 12); c.fillText('TAP A NUMBER ▸ EDIT', SX + 8, SY + 21)
      k.glass(c, SX, SY, SW, SH)

      // the pad: the selected frame, large, with the scanned wave as a ghost
      c.save(); c.beginPath(); c.rect(PX + 1, PY + 1, PW - 2, PH - 2); c.clip(); c.lineJoin = 'round'
      const x = m * (NF - 1), f0 = Math.min(NF - 2, x | 0), fr = x - f0
      c.beginPath(); for (let j = 0; j <= DN; j++) { const px = PX + j / DN * PW, py = PM - wv(f0, fr, j) * PA; j ? c.lineTo(px, py) : c.moveTo(px, py) }
      c.strokeStyle = A(ac, 0.4); c.lineWidth = 1; c.setLineDash([2, 3]); c.stroke(); c.setLineDash([])
      const F = frames[sel], step = FL / (PW * 2)
      c.beginPath(); c.moveTo(PX, PM)
      for (let n = 0; n <= PW * 2; n++) c.lineTo(PX + n / 2, PM - F[Math.min(FL - 1, Math.floor(n * step))] * PA)
      c.lineTo(PX + PW, PM); c.closePath()
      const fg = c.createLinearGradient(0, PM - PA, 0, PM + PA); fg.addColorStop(0, A(ac, 0.42)); fg.addColorStop(0.5, A(ac, 0.06)); fg.addColorStop(1, A(ac, 0.42))
      c.fillStyle = fg; c.fill()
      c.beginPath(); for (let n = 0; n <= PW * 2; n++) { const px = PX + n / 2, py = PM - F[Math.min(FL - 1, Math.floor(n * step))] * PA; n ? c.lineTo(px, py) : c.moveTo(px, py) }
      c.strokeStyle = A(ac, 0.5); c.lineWidth = 3.5; c.stroke(); c.strokeStyle = '#f2eeff'; c.lineWidth = 1.2; c.stroke()
      c.restore()
      c.font = '6px Silkscreen, monospace'; c.textAlign = 'left'; c.fillStyle = ac; c.fillText('FRAME ' + (sel + 1) + ' ▸ DRAW HERE', PX + 7, PY + 11)
      c.textAlign = 'right'; c.fillStyle = '#ffffff70'; c.fillText('SHIFT ▸ SMOOTH · DBL-CLICK ▸ FACTORY', PX + PW - 7, PY + PH - 5)
      c.textAlign = 'left'
      k.glass(c, PX, PY, PW, PH)

      // note readout in the header
      const [nn, cents] = k.note(oct())
      c.textAlign = 'right'; c.font = '26px VT323, monospace'; c.fillStyle = ac; c.shadowColor = ac; c.shadowBlur = 8
      c.fillText(nn, W - 14, 28); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'; c.fillText((cents >= 0 ? '+' : '') + cents + '¢', W - 14, 38)
      c.textAlign = 'left'
      for (const r of rails) r(c)
    }
    return k.run(bg, draw)
  },
}
`;export{n as default};
