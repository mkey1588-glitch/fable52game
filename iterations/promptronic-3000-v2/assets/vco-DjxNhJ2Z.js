const e=`// ── interface kit ── the core instruments share one small grammar: a glass slab, an inset phosphor screen, one accent,
// slim rails for secondary params, a readout tag while dragging, double-click to restore the default.
function kit(root, h) {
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
  /** octaves from C4 → ['C4', cents] */
  const note = oct => { const n = 60 + oct * 12, m = Math.round(n); return [NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1), Math.round((n - m) * 100)] }
  const noteStr = oct => { const [n, c] = note(oct); return c ? \`\${n} \${c > 0 ? '+' : ''}\${c}¢\` : n }
  const hz = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2) + ' kHz' : f.toFixed(f < 100 ? 1 : 0) + ' Hz'
  const sgn = (v, d = 2) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d)
  /** magnetic semitones: within ±12 cents of a semitone, stick to it */
  const snapSemi = (oct, e) => { if (e && (e.shiftKey || e.metaKey || e.ctrlKey)) return oct; const s = oct * 12, r = Math.round(s); return Math.abs(s - r) < 0.12 ? r / 12 : oct }

  const zones = [] // { hit(x,y), start(x,y,e) → { move(x,y,e), end() }, reset: [ids], cursor }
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
    const [x, y] = local(e), z = find(x, y); if (!z || !z.reset) return
    e.stopPropagation(); e.preventDefault()
    for (const id of z.reset) h.set(id, P(id).default, true)
    say('DEFAULT', x, y - 16)
  })
  const isOn = z => z.on || (st.active ? st.active.zone === z : st.hover === z)

  // skin artwork: loaded once, cover-fit under a dark veil; until it arrives the slab stands on its own
  let rebuild = null, art = null
  if (h.art) { const im = new Image(); im.onload = () => { art = im; rebuild && rebuild() }; im.src = h.art }
  const rr = (c, x, y, w, hh, r) => { c.beginPath(); c.roundRect(x, y, w, hh, r) }
  /** the slab: dark glass, fine ribbing, a sky bloom of the accent in one corner, name + microtype */
  function slab(c, title, micro) {
    const gr = c.createLinearGradient(0, 0, 0, H)
    gr.addColorStop(0, '#1b2231f2'); gr.addColorStop(0.45, '#0e121bf2'); gr.addColorStop(1, '#07090ff5')
    rr(c, 0.5, 0.5, W - 1, H - 1, 16); c.fillStyle = gr; c.fill()
    c.save(); c.clip()
    if (art) {
      const s = Math.max(W / art.naturalWidth, H / art.naturalHeight), aw = art.naturalWidth * s, ah = art.naturalHeight * s
      c.globalAlpha = 0.9; c.drawImage(art, (W - aw) / 2, (H - ah) / 2, aw, ah); c.globalAlpha = 1
      const v = c.createLinearGradient(0, 0, 0, H) // veil: dark where the text and screens live, lighter at the art's edges
      v.addColorStop(0, '#05070c99'); v.addColorStop(0.1, '#05070c66'); v.addColorStop(0.22, '#05070cc8'); v.addColorStop(0.7, '#05070cc8'); v.addColorStop(0.86, '#05070c66'); v.addColorStop(1, '#05070c40')
      c.fillStyle = v; c.fillRect(0, 0, W, H)
      const vg = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, H * 0.75); vg.addColorStop(0, '#00000000'); vg.addColorStop(1, '#00000066')
      c.fillStyle = vg; c.fillRect(0, 0, W, H)
    }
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
    c.letterSpacing = '1px'; c.font = '6px Silkscreen, monospace'; c.fillStyle = A(ac, 0.75); c.fillText(micro, 14, 37)
    c.letterSpacing = '0px'
  }
  /** inset phosphor screen */
  function screen(c, x, y, w, hh) {
    rr(c, x - 1.5, y - 1.5, w + 3, hh + 3, 8); c.fillStyle = '#000000a0'; c.fill()
    const gr = c.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, art ? '#060b10e0' : '#060b10'); gr.addColorStop(1, art ? '#020306ea' : '#020306')
    rr(c, x, y, w, hh, 7); c.fillStyle = gr; c.fill()
    const gl = c.createRadialGradient(x + w / 2, y + hh / 2, 4, x + w / 2, y + hh / 2, Math.max(w, hh) * 0.7)
    gl.addColorStop(0, A(ac, 0.07)); gl.addColorStop(1, A(ac, 0)); c.fillStyle = gl; c.fill()
    c.strokeStyle = '#ffffff1e'; c.lineWidth = 1; rr(c, x + 0.5, y + 0.5, w - 1, hh - 1, 7); c.stroke()
  }
  /** glass over a screen (drawn on top of traces) */
  function glass(c, x, y, w, hh) {
    c.save(); rr(c, x, y, w, hh, 7); c.clip()
    const hl = c.createLinearGradient(0, y, 0, y + hh * 0.45); hl.addColorStop(0, '#ffffff10'); hl.addColorStop(1, '#ffffff00')
    c.fillStyle = hl; c.fillRect(x, y, w, hh * 0.45); c.restore()
  }
  /** recessed plate for a jack row */
  function plate(c, x, y, w, hh, label, hot) {
    rr(c, x, y, w, hh, 10); c.fillStyle = hot ? (art ? '#00000040' : '#00000066') : '#0000003a'; c.fill()
    c.strokeStyle = hot ? A(ac, 0.32) : '#ffffff14'; c.lineWidth = 1; c.stroke()
    c.font = '6px Silkscreen, monospace'; c.letterSpacing = '2px'; c.fillStyle = hot ? A(ac, 0.9) : '#ffffff55'
    c.save(); c.translate(x + 9, y + hh / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText(label, 0, 0); c.restore()
    c.textAlign = 'left'; c.letterSpacing = '0px'
  }
  /** tiny waveform/shape glyph: fn(t∈[0,1]) → [-1,1] */
  /** paint a band of the artwork (source fractions fy0..fy1 of its height) into a rect, faintly — for echoing the motif inside a screen */
  function artBand(c, fy0, fy1, x, y, w, hh, alpha) {
    if (!art) return
    const iw = art.naturalWidth, ih = art.naturalHeight
    c.save(); c.globalAlpha = alpha; c.globalCompositeOperation = 'screen'
    c.drawImage(art, 0, ih * fy0, iw, ih * (fy1 - fy0), x, y, w, hh); c.restore()
  }
  function glyph(c, x, y, w, hh, fn, col, lw = 1.2) {
    c.strokeStyle = col; c.lineWidth = lw; c.beginPath()
    for (let i = 0; i <= w; i++) { const v = fn(i / w); i ? c.lineTo(x + i, y + hh / 2 - v * hh / 2) : c.moveTo(x + i, y + hh / 2 - v * hh / 2) }
    c.stroke()
  }
  /** slim rail for a secondary param — the rack's control contract (h.control): drag 200 px = full range along either axis,
   *  ⇧ ×0.1 / ⌘ ×0.01, double-click = default, wheel after a rest, right-click = type a value */
  function slim(x, y, w, id, label, fmt, opt = {}) {
    const z = { cursor: 'ew-resize', hit: (px, py) => px > x - 6 && px < x + w + 6 && py > y - 13 && py < y + 8, start() {} }
    h.control(cv, id, { axis: 'x', hit: z.hit, snap: opt.snap, active: on => { z.on = on; if (on) say(label + ' ' + fmt(h.get(id)), x + norm(id) * w, y - 16) },
      change: v => say(label + ' ' + fmt(v), x + norm(id) * w, y - 16) })
    zones.push(z)
    return c => {
      const n = norm(id), on = isOn(z)
      c.font = '6px Silkscreen, monospace'; c.letterSpacing = '1px'
      c.textAlign = 'left'; c.fillStyle = on ? '#ffffffcc' : '#ffffff80'; c.fillText(label, x, y - 5)
      c.textAlign = 'right'; c.fillStyle = A(ac, on ? 1 : 0.8); c.fillText(fmt(h.get(id)), x + w, y - 5)
      c.textAlign = 'left'; c.letterSpacing = '0px'
      c.fillStyle = '#ffffff16'; c.fillRect(x, y, w, 2)
      const ticks = opt.ticks || 10
      for (let k = 0; k <= ticks; k++) { c.fillStyle = '#ffffff24'; c.fillRect(Math.round(x + k * w / ticks), y + 4, 1, opt.major && k % opt.major ? 2 : 3) }
      const z0 = opt.bip ? x + w / 2 : x, xv = x + n * w
      c.fillStyle = A(ac, on ? 1 : 0.7); c.fillRect(Math.min(z0, xv), y, Math.abs(xv - z0), 2)
      c.save(); c.translate(xv, y + 1); c.rotate(Math.PI / 4)
      c.shadowColor = ac; c.shadowBlur = on ? 10 : 4; c.fillStyle = on ? '#ffffff' : ac; c.fillRect(-3, -3, 6, 6)
      c.restore()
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
    const build = rebuild = () => { if (dead) return; bgg.setTransform(dpr, 0, 0, dpr, 0, 0); bgg.clearRect(0, 0, W, H); bg(bgg); h.wake() }
    const paint = dt => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bgc, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0); draw(g, dt); drawTip(g, dt)
    }
    build()
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build)
    const stop = h.tick((t, dt) => paint(dt), fps)
    return { destroy() { dead = true; stop() } }
  }
  return { W, H, g, cv, A, P, clamp, norm, denorm, set, say, place, zones, isOn, st, rr, slab, screen, glass, plate, glyph, artBand, slim, run, note, noteStr, hz, sgn, snapSemi }
}

// ── BLEP table: the band-limited unit step (Blackman-windowed sinc, 8 zero crossings each side, cut at 0.9 × Nyquist,
// integrated), built once at load. Every discontinuity (saw wrap, pulse edge, hard-sync reset, a backwards wrap under
// through-zero FM) adds the step's residual into the next BL_LEN output samples. The naive waveforms run BL_D samples late
// (0.17 ms) so the symmetric step fits: aliasing ≈ −90 dB below 16 kHz, plain 9 % Gibbs overshoot, no DC error.
// The triangle's corners and the slope breaks of a synced sine/triangle use the integrated step (BLAMP) the same way.
const BL_Z = 8, BL_OS = 64, BL_CF = 0.9, BL_LEN = 2 * BL_Z, BL_N = BL_LEN * BL_OS, BL_D = BL_Z
const BL = (() => {
  const T = new Float64Array(BL_N + 2)
  let sum = 0
  for (let n = 0; n < BL_N; n++) {
    const x = (n - BL_N / 2) / BL_OS * BL_CF, t = n / (BL_N - 1)
    sum += (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)) * (0.42 - 0.5 * Math.cos(2 * Math.PI * t) + 0.08 * Math.cos(4 * Math.PI * t))
    T[n] = sum
  }
  for (let n = 0; n < BL_N; n++) T[n] /= sum
  T[BL_N] = T[BL_N + 1] = 1
  return T // the step itself; the ideal step at BL_D is subtracted where it is used (never interpolated across)
})()
// BLAMP: the step integrated (in samples), the band-limited ramp — for a kink, a sudden change of slope (triangle
// corners, the slope break of a synced sine or triangle). The ideal ramp is again subtracted where it is used.
const BLR = (() => {
  const R = new Float64Array(BL_N + 2)
  let acc = 0
  for (let n = 0; n < BL_N; n++) { R[n] = acc; acc += (BL[n] + BL[n + 1]) * 0.5 / BL_OS }
  const end = (BL_N - 1) / BL_OS - BL_D, k = (end - R[BL_N - 1]) / (BL_N - 1) // land exactly on the ideal ramp at the end
  for (let n = 0; n < BL_N; n++) R[n] += k * n
  R[BL_N] = end + 1 / BL_OS; R[BL_N + 1] = end + 2 / BL_OS
  return R
})()

export default {
  id: 'vco', name: 'VCO', category: 'source', hp: 12, chrome: 'none', poly: true, version: '1.3.0', author: 'hronir', art: '/skins/vco.webp',
  material: 'tangerine', accent: '#ff7a1a',
  description: 'Band-limited oscillator (BLEP/BLAMP edges, ≈ −90 dB aliasing, also under hard sync). Exponential FM, through-zero linear FM, PWM, hard sync. Four simultaneous waveforms. The waveform is the interface: drag it up/down for pitch, sideways for fine tune, grab the square edge for pulse width.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'fm', name: 'EXP FM', kind: 'audio' },
    { id: 'lfm', name: 'LIN FM', kind: 'audio' },
    { id: 'pwm', name: 'PWM', kind: 'cv' },
    { id: 'sync', name: 'SYNC', kind: 'audio' },
  ],
  outputs: [
    { id: 'sin', name: 'SIN' }, { id: 'tri', name: 'TRI' }, { id: 'saw', name: 'SAW' }, { id: 'sqr', name: 'SQR' },
  ],
  params: [
    { id: 'freq', name: 'FREQ', min: -4, max: 4, default: 0, unit: 'oct', size: 'l' },
    { id: 'fine', name: 'FINE', min: -1, max: 1, default: 0, unit: 'st' },
    { id: 'fm', name: 'EXP', min: 0, max: 1, default: 0 },
    { id: 'lfm', name: 'LIN', min: 0, max: 1, default: 0 },
    { id: 'pw', name: 'PW', min: 0.05, max: 0.95, default: 0.5 },
  ],
  live: { freq: 'fo', pw: 'pw' },
  init(sr) {
    return { sr, fo: 0, ph: 0, inc: 0, lastSync: 0, mb: new Float64Array(4 * BL_LEN), r: 0, nv: new Float64Array(64), w: 0,
      sq: 1, pw: 0.5, ne: 0, ed: new Float64Array(4), ew: new Float64Array(4), eq: new Float64Array(4), ek: new Float64Array(4), es: new Float64Array(4),
      td: new Float64Array(4), tw: new Float64Array(4), tq: new Float64Array(4), tk: new Float64Array(4) }
  },
  /** schedule BLEP corrections for a step d samples before the next output: jumps per output (sin, tri, saw, sqr) */
  step(s, d, js, jt, jw, jq) {
    const mb = s.mb, r = s.r, M = BL_LEN - 1
    for (let j = 0; j < BL_LEN; j++) {
      const x = (j + d) * BL_OS, k = x | 0, t = BL[k] + (BL[k + 1] - BL[k]) * (x - k) - (j >= BL_D ? 1 : 0), q = (r + j) & M
      if (js !== 0) mb[q] += js * t
      if (jt !== 0) mb[BL_LEN + q] += jt * t
      if (jw !== 0) mb[2 * BL_LEN + q] += jw * t
      if (jq !== 0) mb[3 * BL_LEN + q] += jq * t
    }
  },
  /** BLAMP corrections for a change of slope (per sample) d samples before the next output, on sin and tri */
  kink(s, d, ks, kt) {
    const mb = s.mb, r = s.r, M = BL_LEN - 1
    for (let j = 0; j < BL_LEN; j++) {
      const u = j + d, x = u * BL_OS, k = x | 0, q = (r + j) & M
      const t = BLR[k] + (BLR[k + 1] - BLR[k]) * (x - k) - (u > BL_D ? u - BL_D : 0)
      if (ks !== 0) mb[q] += ks * t
      mb[BL_LEN + q] += kt * t
    }
  },
  /** queue an edge of this interval: d before the next sample, saw jump, new pulse level (NaN = unchanged), triangle kink */
  edge(s, n, d, jw, q, kt) { s.td[n] = d; s.tw[n] = jw; s.tq[n] = q; s.tk[n] = kt; return n + 1 },
  tick(i, o, p, s) {
    const fo = i[0] + p[0]
    s.fo = fo // FREQ after V/OCT, for the display
    const f0 = 261.6256 * Math.pow(2, fo + p[1] / 12 + i[1] * p[2] * 0.2)
    let inc = f0 * (1 + i[2] * p[3] * 0.8) / s.sr // through-zero: may go negative
    inc = inc > 0.5 ? 0.5 : inc < -0.5 ? -0.5 : inc
    let pw = p[4] + i[3] * 0.09
    pw = pw < 0.05 ? 0.05 : pw > 0.95 ? 0.95 : pw
    // hard sync: a rising edge since the last sample restarts the cycle at the crossing, band-limited
    const sy = i[4]
    if (s.lastSync <= 0 && sy > 0) {
      const d = sy / (sy - s.lastSync), dd = d < 0.999999 ? d : 0.999999 // samples since the crossing
      // edges queued for this interval that fall after the crossing never happened: take them back (latest first)
      for (let k = s.ne - 1; k >= 0 && s.ed[k] < dd; k--) {
        this.step(s, s.ed[k], 0, 0, -s.ew[k], -s.eq[k])
        if (s.ek[k] !== 0) this.kink(s, s.ed[k], 0, -s.ek[k])
        s.sq = s.es[k]
      }
      let c = s.ph - d * s.inc; c -= Math.floor(c) // phase at the crossing
      const fw = inc >= 0, q = fw ? 1 : -1 // running backwards (through-zero FM) the restart lands just below phase 1
      this.step(s, dd, -Math.sin(2 * Math.PI * c), 1 - (4 * Math.abs(c - 0.5) - 1), q * -1 + 1 - 2 * c, q - s.sq)
      this.kink(s, dd, 2 * Math.PI * inc * (1 - Math.cos(2 * Math.PI * c)), ((fw ? -4 : 4) - (c < 0.5 ? -4 : 4)) * inc) // the slopes restart too
      s.sq = q
      const n = d * inc; s.ph = n - Math.floor(n)
    }
    s.lastSync = sy
    s.ne = 0
    const ph = s.ph, mb = s.mb, r = s.r
    // the naive waveforms go through a BL_D-sample delay; the BLEP residuals are already aligned to it.
    // The pulse is a level that flips only on the edges that were band-limited, so fast PWM can't desynchronise them.
    const nv = s.nv, w = s.w, rd = (w - BL_D) & 15
    nv[w] = Math.sin(2 * Math.PI * ph); nv[16 + w] = 4 * Math.abs(ph - 0.5) - 1; nv[32 + w] = 2 * ph - 1; nv[48 + w] = s.sq
    s.w = (w + 1) & 15
    o[0] = 5 * (nv[rd] + mb[r])
    o[1] = 5 * (nv[16 + rd] + mb[BL_LEN + r])
    o[2] = 5 * (nv[32 + rd] + mb[2 * BL_LEN + r])
    o[3] = 5 * (nv[48 + rd] + mb[3 * BL_LEN + r])
    mb[r] = 0; mb[BL_LEN + r] = 0; mb[2 * BL_LEN + r] = 0; mb[3 * BL_LEN + r] = 0
    s.r = (r + 1) & (BL_LEN - 1)
    // advance; band-limit every edge crossed on the way to the next sample (d = how long before it)
    const n = ph + inc, k8 = 8 * (inc < 0 ? -inc : inc)
    let m = 0, e
    const p0 = s.pw, p1 = pw // PW glides linearly across the interval (so audio-rate PWM is band-limited too)
    s.pw = pw
    if (inc > 0) {
      if (n >= 1) m = this.edge(s, m, (n - 1) / inc, -2, 1, -k8) // wrap: saw falls, pulse rises, triangle peaks
      // the pulse is high while frac(phase) < PW: it flips where phase − PW crosses 0 (before the wrap) or 1 (after)
      const x0 = ph - p0, dx = n - p1 - x0
      if (dx !== 0) for (let L = 0; L < 2; L++) {
        const t = (L - x0) / dx
        if (t > 0 && t <= 1 && (ph + inc * t >= 1) === (L === 1)) m = this.edge(s, m, 1 - t, 0, dx > 0 ? -1 : 1, 0)
      }
      e = 0.5; if (e <= ph) e += 1
      if (e <= n) m = this.edge(s, m, (n - e) / inc, 0, NaN, k8) // triangle trough
    } else if (inc < 0) {
      if (n < 0) m = this.edge(s, m, n / inc, 2, -1, -k8) // backwards wrap
      e = pw; if (e > ph) e -= 1
      if (e > n) m = this.edge(s, m, (n - e) / inc, 0, 1, 0)
      e = 0.5; if (e > ph) e -= 1
      if (e > n) m = this.edge(s, m, (n - e) / inc, 0, NaN, k8)
    }
    // PW moved across the phase by itself (fast PWM): the comparator flips now, half a sample in
    let nn = n - Math.floor(n), lv = nn < pw ? 1 : -1
    if (m === 0 ? lv !== s.sq : false) m = this.edge(s, m, 0.5, 0, lv, 0)
    // apply in time order (earliest = largest d), keeping the pulse level and a record for a sync that may follow
    const td = s.td, tw = s.tw, tq = s.tq, tk = s.tk
    for (let a = 1; a < m; a++) for (let b = a; b > 0 && td[b] > td[b - 1]; b--) {
      let t = td[b]; td[b] = td[b - 1]; td[b - 1] = t; t = tw[b]; tw[b] = tw[b - 1]; tw[b - 1] = t
      t = tq[b]; tq[b] = tq[b - 1]; tq[b - 1] = t; t = tk[b]; tk[b] = tk[b - 1]; tk[b - 1] = t
    }
    for (let k = 0; k < m; k++) {
      const jq = tq[k] === tq[k] ? tq[k] - s.sq : 0
      s.ed[k] = td[k]; s.ew[k] = tw[k]; s.eq[k] = jq; s.ek[k] = tk[k]; s.es[k] = s.sq
      if (tw[k] !== 0 || jq !== 0) this.step(s, td[k], 0, 0, tw[k], jq)
      if (tk[k] !== 0) this.kink(s, td[k], 0, tk[k])
      if (jq !== 0) s.sq = tq[k]
    }
    s.ne = m
    if (m > 0 && s.sq !== lv) { // edges and comparator disagree (PW moved too): settle on the comparator, half a sample in
      const jq = lv - s.sq
      this.step(s, 0.5, 0, 0, 0, jq)
      s.ed[m] = 0.5; s.ew[m] = 0; s.eq[m] = jq; s.ek[m] = 0; s.es[m] = s.sq; s.ne = m + 1
      s.sq = lv
    }
    s.inc = inc
    s.ph = nn
  },

  // SVGA look: a bench oscilloscope. The trace is the oscillator (shape, pulse width, and what the two FM depths would do
  // to it under a ±5 V test sine one sweep long); drag the screen to tune, grab the pulse edge for width.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      k.frame({ sub: 'OSC·01 POLYBLEP' })
      const s = k.screen(8, 30, 224, 132) // 110 × 64 logical
      const lcdN = k.readout(8, 166, 70, 'NOTE'), lcdF = k.readout(82, 166, 70, 'FREQ')
      const NAMES = ['SIN', 'TRI', 'SAW', 'SQR'], NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      let focus = 3, ph0 = 0, tPrev = 0, mode = '', edge = -1
      const btns = NAMES.map((n, w) => k.button(156 + (w & 1) * 39, 166 + (w >> 1) * 16, 37, 14, n, () => { focus = w; btns.forEach((b, i) => b.set(i === focus)) }))
      btns.forEach((b, i) => b.set(i === focus))
      const sg = (v, d = 2) => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(d)
      // the kit's sliders only follow changes from outside the panel, so a drag on the screen has to move them itself
      const sl = {}
      const slider = (id, x, y, w, label, format, bipolar) => {
        const e = k.slider(id, x, y, w, { label, format, bipolar }), thumb = e.querySelector('.sv-sl-thumb'), fill = e.querySelector('.sv-sl-fill'), val = e.querySelector('.sv-sl-top b')
        sl[id] = () => {
          const t = h.norm(id), bi = bipolar ? h.norm(id, 0) : 0, tw = w - 12
          thumb.style.left = R(t * tw) + 'px'; fill.style.left = R(Math.min(t, bi) * tw + 6) + 'px'; fill.style.width = R(Math.abs(t - bi) * tw) + 'px'
          val.textContent = format(h.get(id))
        }
      }
      slider('freq', 8, 200, 224, 'FREQ', v => sg(v) + ' OCT', true)
      slider('fine', 8, 234, 108, 'FINE', v => sg(v) + ' ST', true)
      slider('pw', 124, 234, 108, 'PULSE W', v => R(v * 100) + '%')
      slider('fm', 8, 268, 108, 'EXP FM', v => v.toFixed(2))
      slider('lfm', 124, 268, 108, 'LIN FM', v => v.toFixed(2))
      k.bay(6, 304, 228, 90)
      k.jackRow([['voct', 'in'], ['fm', 'in'], ['lfm', 'in'], ['pwm', 'in'], ['sync', 'in']], 6, 325, 228)
      k.jackRow([['sin', 'out'], ['tri', 'out'], ['saw', 'out'], ['sqr', 'out']], 6, 366, 228)

      const oct = () => h.get('freq') + h.get('fine') / 12, octL = () => h.live('freq') + h.get('fine') / 12
      const cycles = () => 1.6 * Math.pow(2, octL() * 0.33) // fixed timebase: higher notes pack more cycles; drawn where V/OCT has it
      const wave = (w, t, pw) => { t -= Math.floor(t); return w === 0 ? Math.sin(6.283185307 * t) : w === 1 ? 4 * Math.abs(t - 0.5) - 1 : w === 2 ? 2 * t - 1 : t < pw ? 1 : -1 }
      const note = () => { const n = 60 + oct() * 12, m = R(n); return [NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1), R((n - m) * 100)] }
      const hz = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2) + ' KHZ' : f.toFixed(f < 100 ? 1 : 0) + ' HZ'
      const snapSemi = (o, e) => { if (e.shiftKey || e.metaKey || e.ctrlKey) return o; const st = o * 12, r = R(st); return Math.abs(st - r) < 0.12 ? r / 12 : o }
      const Y0 = 17, Y1 = s.h - 10, MID = R((Y0 + Y1) / 2), AMP = Math.floor((Y1 - Y0) / 2) - 3
      const ph = new Float64Array(s.w + 1)
      /** phase at every column: the timebase, bent by the FM depths under a ±5 V test sine one sweep long */
      const sweep = () => {
        const c = cycles() / s.w, e = h.get('fm'), l = h.get('lfm'); let p = ph0
        for (let i = 0; i <= s.w; i++) { ph[i] = p; const m = Math.sin(6.283185307 * i / s.w); p += c * Math.pow(2, m * e) * (1 + m * l * 4) }
        // the falling edge of the pulse nearest the middle of the screen
        const pw = h.live('pw'); edge = -1
        for (let i = 0, best = 1e9; i < s.w; i++) if (Math.floor(ph[i] - pw) !== Math.floor(ph[i + 1] - pw) && Math.abs(i - s.w / 2) < best) { best = Math.abs(i - s.w / 2); edge = i + 1 }
      }

      // gestures: the pulse edge = PW; anywhere else vertical = FREQ (magnetic semitones, ⇧ free + fine), horizontal = FINE
      const touched = new Set(), set = (id, v) => { h.set(id, v); touched.add(id); sl[id]() }
      let x0 = 0, y0 = 0, f0 = 0, fi0 = 0, p0 = 0, axis = 0
      s.on({
        fine: true,
        down(x, y) {
          x0 = x; y0 = y; f0 = h.get('freq'); fi0 = h.get('fine'); p0 = h.get('pw'); axis = 0
          mode = edge >= 0 && Math.abs(x - edge) <= 4 && y >= Y0 - 3 && y <= Y1 ? 'pw' : 'tune'
        },
        move(x, y, e) {
          const fine = 1
          if (mode === 'pw') { set('pw', p0 + (x - x0) / (s.w / cycles())); return }
          const dx = x - x0, dy = y - y0
          if (!axis && Math.hypot(dx, dy) > 2) axis = Math.abs(dy) >= Math.abs(dx) ? 1 : 2
          if (axis === 1) set('freq', snapSemi(f0 - dy / 24 * fine, e))
          else if (axis === 2) set('fine', fi0 + dx / 45 * fine)
        },
        up() { mode = ''; for (const id of touched) h.set(id, h.get(id), true); touched.clear() },
      })
      s.canvas.addEventListener('dblclick', e => {
        e.stopPropagation(); e.preventDefault()
        const x = e.offsetX / s.scale, ids = edge >= 0 && Math.abs(x - edge) <= 4 ? ['pw'] : ['freq', 'fine']
        for (const id of ids) { h.set(id, h.param(id).default, true); sl[id]() }
      })

      k.tick(t => {
        if (mode !== 'pw') ph0 = (ph0 + Math.min(0.1, t - tPrev) * 0.1) % 64 // the trace creeps; it holds still while the edge is held
        tPrev = t
        sweep()
        const pw = h.live('pw'), pw0 = h.get('pw'), tune = mode === 'tune'
        s.clear(P.void)
        // graticule: dotted divisions, a brighter centre cross with ticks
        for (let x = s.w / 2 - 50; x < s.w; x += 10) for (let y = Y0; y <= Y1; y += 2) s.px(x, y, x === s.w / 2 ? P.dim : P.a0)
        for (const v of [-1, 0, 1]) for (let x = 1; x < s.w; x += 2) s.px(x, MID - v * AMP, v ? P.a0 : P.dim)
        for (let x = s.w / 2 - 50; x < s.w; x += 5) s.rect(x, MID - 1, 1, 3, P.dim)
        // the three waves not in focus, then the focused one over a dithered body
        const pts = w => { const a = []; for (let i = 0; i < s.w; i++) a.push([i, R(MID - wave(w, ph[i], pw) * AMP)]); return a }
        for (let w = 0; w < 4; w++) if (w !== focus) s.path(pts(w), P.a0)
        const fp = pts(focus)
        for (const [x, y] of fp) if (y !== MID) s.dither(x, Math.min(y, MID), 1, Math.abs(y - MID), P.a1, 0.25)
        s.path(fp, tune ? P.gold : P.a3)
        // pulse-width edge: a dashed cursor with a square handle
        if (edge >= 0) {
          const c = mode === 'pw' ? P.gold : P.a2
          for (let y = Y0 + 1; y <= Y1; y += 3) s.rect(edge, y, 1, 2, c)
          s.rect(edge - 2, Y0 - 3, 5, 4, c); s.px(edge, Y0 - 2, P.black)
          const e0 = edge + R((pw0 - pw) * s.w / cycles()); if (Math.abs(e0 - edge) > 1) s.box(e0 - 2, Y0 - 3, 5, 4, P.dim) // where the knob is set
        }
        // read-outs
        const [nn, cents] = note(), f = 261.6256 * Math.pow(2, oct())
        const nx = s.text(2, 2, nn, tune ? P.gold : P.a3, 2)
        if (cents) s.text(nx + 1, 2, sg(cents, 0), P.dim)
        const ht = hz(f).replace(' ', ''); s.text(s.w - 1 - s.textW(ht), 2, ht, P.ink)
        s.text(2, s.h - 7, 'FINE ' + sg(h.get('fine')), P.dim)
        const pt = 'PW ' + R(pw0 * 100) + '%'; s.text(s.w - 1 - s.textW(pt), s.h - 7, pt, mode === 'pw' ? P.gold : P.dim)
        lcdN.set(nn + (cents ? ' ' + sg(cents, 0) : '')); lcdF.set(hz(f).replace('HZ', 'Hz').replace('K', 'k'))
        k.status(nn)
      }, 20)
    },
  } },

  // "living waveform": the oscillator drawn large on a phosphor screen is the control surface
  ui(root, h) {
    const k = kit(root, h), { W, A, set, say } = k, ac = h.accent
    const SX = 10, SY = 46, SW = W - 20, SH = 150, MID = SY + SH / 2, AMP = SH * 0.34
    const oct = () => h.get('freq') + h.get('fine') / 12, octL = () => h.live('freq') + h.get('fine') / 12
    const cycles = () => 1.6 * Math.pow(2, octL() * 0.33) // fixed timebase: higher notes pack more cycles; drawn where V/OCT has it
    const wave = (w, t, pw) => { t -= Math.floor(t); return w === 0 ? Math.sin(6.283185307 * t) : w === 1 ? 4 * Math.abs(t - 0.5) - 1 : w === 2 ? 2 * t - 1 : t < pw ? 1 : -1 }
    const NAMES = ['SIN', 'TRI', 'SAW', 'SQR'], OX = [36, 92, 148, 204]
    let ph0 = 0, focus = 3, freeze = false
    const edgeX = () => { const c = cycles(), pw = h.live('pw'), m = Math.round(ph0 + c / 2 - pw); return SX + (m + pw - ph0) / c * SW }

    // jacks: inputs in a row, outputs under their waveform glyphs
    ;['voct', 'fm', 'lfm', 'pwm', 'sync'].forEach((id, i) => k.place(id, 'in', 28 + i * 46, 270))
    ;['sin', 'tri', 'saw', 'sqr'].forEach((id, i) => k.place(id, 'out', OX[i], 356))

    // the duty-cycle edge of the square
    k.zones.push({ cursor: 'col-resize', reset: ['pw'], fine: true,
      hit: (x, y) => Math.abs(x - edgeX()) < 7 && y > SY && y < SY + SH,
      start(x) {
        freeze = true; const p0 = h.get('pw'), x0 = x, cw = SW / cycles()
        return { move(qx, qy, e) { set('pw', p0 + (qx - x0) / cw); say('PW ' + (h.get('pw') * 100).toFixed(1) + '%', qx, SY + 18) }, end() { freeze = false } }
      } })
    // the screen: vertical = FREQ (magnetic semitones), horizontal = FINE; axis locks after 4 px
    k.zones.push({ cursor: 'ns-resize', reset: ['freq', 'fine'], fine: true,
      hit: (x, y) => x > SX && x < SX + SW && y > SY && y < SY + SH,
      start(x, y) {
        const f0 = h.get('freq'), fi0 = h.get('fine'); let axis = 0
        return { move(qx, qy, e) {
          const dx = qx - x, dy = qy - y, s = 1
          if (!axis && Math.hypot(dx, dy) > 4) axis = Math.abs(dy) >= Math.abs(dx) ? 1 : 2
          if (axis === 1) set('freq', k.snapSemi(f0 - dy / 48 * s, e))
          else if (axis === 2) set('fine', fi0 + dx / 90 * s)
          say(\`\${k.noteStr(oct())} · \${k.hz(261.6256 * Math.pow(2, oct()))}\`, qx, qy - 20)
        } }
      } })
    // the glyphs pick which waveform the screen foregrounds (view only)
    OX.forEach((x, w) => k.zones.push({ cursor: 'pointer', hit: (px, py) => Math.abs(px - x) < 18 && py > 304 && py < 324, start() { focus = w } }))
    // the printed values are controls on the rack's contract too (drag up/down, wheel, double-click, right-click to type):
    // the note in the header and the Hz figure = FREQ (magnetic semitones), 'FINE …' = FINE, the 'PW …' tag = PULSE WIDTH
    h.control(k.cv, 'freq', { readout: true, snap: k.snapSemi, hit: (x, y) => (x > W - 70 && x < W - 8 && y > 6 && y < 42) || (x > SX + SW - 62 && x < SX + SW - 2 && y > SY + SH - 15 && y < SY + SH - 2) })
    h.control(k.cv, 'fine', { readout: true, hit: (x, y) => x > SX + 20 && x < SX + 90 && y > SY + SH - 15 && y < SY + SH - 2 })
    h.control(k.cv, 'pw', { readout: true, hit: (x, y) => { const ex = edgeX(), tx = ex + 8 > SX + SW - 40 ? ex - 38 : ex + 8; return x > tx && x < tx + 32 && y > SY + 6 && y < SY + 17 } })
    const exp = k.slim(16, 222, 96, 'fm', 'EXP FM', v => v.toFixed(2))
    const lin = k.slim(128, 222, 96, 'lfm', 'LIN FM', v => v.toFixed(2))

    function bg(c) {
      k.slab(c, 'VCO', 'OSC·Ø1 ── POLYBLEP · THRU-ZERO')
      k.screen(c, SX, SY, SW, SH)
      c.save(); k.rr(c, SX, SY, SW, SH, 7); c.clip(); k.artBand(c, 0.66, 1, SX - 10, SY + SH - 70, SW + 20, 74, 0.22); c.restore() // the chrome ribbon, echoed
      c.strokeStyle = A(ac, 0.08); c.lineWidth = 1
      for (let x = SX + 22; x < SX + SW; x += 22) { c.beginPath(); c.moveTo(x + 0.5, SY + 4); c.lineTo(x + 0.5, SY + SH - 4); c.stroke() }
      for (const v of [-1, 1]) { c.beginPath(); c.moveTo(SX + 4, MID - v * AMP + 0.5); c.lineTo(SX + SW - 4, MID - v * AMP + 0.5); c.stroke() }
      c.strokeStyle = A(ac, 0.2); c.beginPath(); c.moveTo(SX + 4, MID + 0.5); c.lineTo(SX + SW - 4, MID + 0.5); c.stroke()
      c.font = '6px Silkscreen, monospace'; c.fillStyle = A(ac, 0.45); c.textAlign = 'left'
      c.fillText('+5V', SX + 4, MID - AMP - 3); c.fillText('−5V', SX + 4, MID + AMP + 9)
      k.plate(c, 8, 244, W - 16, 48, 'IN')
      k.plate(c, 8, 298, W - 16, 96, 'OUT', true)
    }
    function trace(c, w, cyc, pw, col, lw) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath()
      for (let i = 0; i <= SW; i++) { const v = wave(w, ph0 + i / SW * cyc, pw), y = MID - v * AMP; i ? c.lineTo(SX + i, y) : c.moveTo(SX + i, y) }
      c.stroke()
    }
    function draw(c, dt) {
      if (!freeze) ph0 = (ph0 + dt * 0.1) % 64
      const cyc = cycles(), pw = h.live('pw'), pw0 = h.get('pw')
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, SH - 2); c.clip()
      c.lineJoin = 'round'
      for (let w = 0; w < 4; w++) if (w !== focus) trace(c, w, cyc, pw, '#ffffff1f', 1)
      trace(c, focus, cyc, pw, A(ac, 0.14), 6); trace(c, focus, cyc, pw, A(ac, 0.55), 2.4); trace(c, focus, cyc, pw, '#ffe9d6', 1)
      // PW edge handle
      const ex = edgeX(), hot = k.isOn(k.zones[0])
      c.setLineDash([2, 3]); c.strokeStyle = A(ac, hot ? 0.9 : 0.45); c.lineWidth = 1
      c.beginPath(); c.moveTo(ex + 0.5, SY + 14); c.lineTo(ex + 0.5, SY + SH - 4); c.stroke(); c.setLineDash([])
      c.save(); c.translate(ex, SY + 11); c.rotate(Math.PI / 4); c.shadowColor = ac; c.shadowBlur = hot ? 10 : 5
      c.fillStyle = hot ? '#fff' : ac; c.fillRect(-3.5, -3.5, 7, 7); c.restore()
      const e0 = ex + (pw0 - pw) / cyc * SW // where the knob is set
      if (Math.abs(e0 - ex) > 2) { c.strokeStyle = '#ffffff70'; c.lineWidth = 1; c.strokeRect(e0 - 3, SY + 8, 6, 6) }
      c.restore()
      // screen microtype
      c.font = '6px Silkscreen, monospace'; c.fillStyle = A(ac, 0.8); c.textAlign = 'left'
      c.fillText('PW ' + Math.round(pw0 * 100) + '%', ex + 8 > SX + SW - 40 ? ex - 38 : ex + 8, SY + 14)
      c.textAlign = 'right'; c.fillStyle = '#ffffff70'
      c.fillText(k.hz(261.6256 * Math.pow(2, oct())), SX + SW - 6, SY + SH - 6)
      c.textAlign = 'left'; c.fillText('FINE ' + k.sgn(h.get('fine')) + ' ST', SX + 24, SY + SH - 6)
      k.glass(c, SX, SY, SW, SH)
      // big note readout in the header
      const [nn, cents] = k.note(oct())
      c.textAlign = 'right'; c.font = '26px VT323, monospace'; c.fillStyle = ac; c.shadowColor = ac; c.shadowBlur = 8
      c.fillText(nn, W - 14, 30); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'; c.fillText((cents >= 0 ? '+' : '') + cents + '¢', W - 14, 39)
      c.textAlign = 'left'
      exp(c); lin(c)
      // waveform glyph strips above the output jacks
      for (let w = 0; w < 4; w++) {
        const x = OX[w], on = w === focus
        k.rr(c, x - 17, 305, 34, 16, 4); c.fillStyle = on ? A(ac, 0.16) : '#ffffff08'; c.fill()
        c.strokeStyle = on ? A(ac, 0.7) : '#ffffff1a'; c.lineWidth = 1; c.stroke()
        k.glyph(c, x - 13, 308, 26, 10, t => wave(w, t * 1.5, pw), on ? '#fff' : '#ffffff90', on ? 1.4 : 1)
      }
    }
    return k.run(bg, draw)
  },
}
`;export{e as default};
