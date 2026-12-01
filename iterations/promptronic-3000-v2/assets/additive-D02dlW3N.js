const t=`// ── interface kit ── the core instruments share one small grammar: a glass slab, an inset phosphor screen, one accent,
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

export default {
  id: 'additive', name: 'HARMONIA', category: 'source', hp: 12, chrome: 'none', poly: true, version: '1.2.0', author: 'hronir', art: '/skins/additive.webp',
  material: 'bondi', accent: '#00a9c9',
  description: 'Additive harmonic oscillator with up to 32 partials: spectral tilt, odd/even balance and inharmonic stretch (bell / string stiffness). Partials above Nyquist are dropped. Drag the spectrum: up/down = tilt, sideways = odd/even; drag its right edge for the partial count, the ruler below for stretch.',
  inputs: [{ id: 'voct', name: 'V/OCT', kind: 'pitch' }, { id: 'tilt', name: 'TILT', kind: 'cv' }, { id: 'oddcv', name: 'ODD', kind: 'cv' }, { id: 'stretch', name: 'STRETCH', kind: 'cv' }],
  outputs: [{ id: 'out', name: 'OUT' }, { id: 'odd', name: 'ODD' }, { id: 'even', name: 'EVEN' }],
  params: [
    { id: 'pitch', name: 'PITCH', min: -4, max: 4, default: -1, unit: 'oct', size: 'l' },
    { id: 'n', name: 'PARTIALS', min: 1, max: 32, default: 16, step: 1 },
    { id: 'tilt', name: 'TILT', min: 0, max: 1, default: 0.5 },
    { id: 'odd', name: 'ODD/EVN', min: -1, max: 1, default: 0 },
    { id: 'stretch', name: 'STRETCH', min: -0.05, max: 0.15, default: 0 },
  ],
  live: { pitch: 'po', tilt: 'tl', odd: 'ol', stretch: 'str' },
  init(sr) {
    return { sr, po: 0, tl: 0.5, ol: 0, ph: new Float64Array(32), amp: new Float64Array(32), da: new Float64Array(32), rat: new Float64Array(32).fill(1),
      str: NaN, cnt: 0, top: 0, tg: new Float64Array(32) }
  },
  tick(i, o, p, s) {
    const po = p[0] + i[0]
    s.po = po // PITCH after V/OCT, for the display
    const f0 = 261.6256 * Math.pow(2, po)
    const N = Math.round(p[1])
    const amp = s.amp, da = s.da, rat = s.rat, ph = s.ph
    if (--s.cnt <= 0) {
      // control rate (every 32 samples): new targets, reached by a per-sample linear ramp (no steps in tilt, odd/even,
      // partial count or the Nyquist fade); partials fade out over the top of the band instead of popping at Nyquist
      s.cnt = 32
      const str = p[4] + i[3] * 0.02
      if (str !== s.str) { s.str = str; for (let k = 0; k < 32; k++) rat[k] = Math.pow(k + 1, 1 + str) }
      let tilt = p[2] + i[1] * 0.1; tilt = tilt < 0 ? 0 : tilt > 1 ? 1 : tilt
      let oe = p[3] + i[2] * 0.2; oe = oe < -1 ? -1 : oe > 1 ? 1 : oe
      s.tl = tilt; s.ol = oe // after their CVs, for the display
      const slope = 2.4 - tilt * 2.3, lo = s.sr * 0.4, span = s.sr * 0.08, tg = s.tg
      let sum = 0, top = 0
      for (let k = 0; k < 32; k++) {
        const n = k + 1
        let a = k < N ? Math.pow(n, -slope) : 0
        if (n > 1) a *= n % 2 ? (oe < 0 ? 1 + oe : 1) : (oe > 0 ? 1 - oe : 1)
        sum += a
        const f = f0 * rat[k]
        tg[k] = a * (f <= lo ? 1 : f >= lo + span ? 0 : 1 - (f - lo) / span)
      }
      const norm = 1 / Math.max(sum, 0.3)
      for (let k = 0; k < 32; k++) { // the level normalisation rides inside the ramps, so a change can't overshoot
        const t = tg[k] * norm
        da[k] = (t - amp[k]) * 0.0078125 // a quarter of the way per block: ~2.7 ms glide
        if (t > 0 || amp[k] > 0) top = k + 1
      }
      s.top = top
    }
    let odd = 0, even = 0
    const nyq = s.sr * 0.5, isr = 1 / s.sr, top = s.top
    for (let k = 0; k < top; k++) {
      let a = amp[k] + da[k]
      if (a < 1e-9) a = 0
      amp[k] = a
      const f = f0 * rat[k]
      if (a === 0 || f >= nyq) continue // (a fast pitch jump outruns the fade: still never alias)
      const v = a * Math.sin(6.283185307179586 * ph[k])
      if (k & 1) even += v; else odd += v
      const np = ph[k] + f * isr
      ph[k] = np - Math.floor(np)
    }
    o[0] = 5 * (odd + even)
    o[1] = 5 * odd
    o[2] = 5 * even
  },

  // SVGA look: a harmonic bar-graph editor. Thirty-two fixed columns, one per partial, computed as the DSP does. Press a
  // bar and pull its top: the tilt follows so that bar lands under the pointer; sideways = odd/even; the dashed gate is the
  // partial count. The ruler under it shows where the partials really sit against the harmonic grid (drag = stretch).
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      const sg = (v, d = 2) => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(d)
      const note = () => { const n = 60 + h.get('pitch') * 12, m = R(n); return [NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1), R((n - m) * 100)] }
      const hz = f => f >= 1000 ? (f / 1000).toFixed(2) + ' KHZ' : f.toFixed(f < 100 ? 1 : 0) + ' HZ'
      k.frame({ sub: '32 PARTIALS' })
      const s = k.screen(8, 30, 224, 128)  // 110 × 62 logical
      const rs = k.screen(8, 162, 224, 24) // 110 × 10: the stretch ruler
      k.slider('tilt', 8, 192, 108, { label: 'TILT', format: v => v.toFixed(2) })
      k.slider('odd', 124, 192, 108, { label: 'BALANCE', bipolar: true, format: v => Math.abs(v) < 0.005 ? '=' : (v > 0 ? 'ODD ' : 'EVN ') + Math.abs(v).toFixed(2) })
      k.slider('stretch', 8, 226, 108, { label: 'STRETCH', bipolar: true, format: v => sg(v, 3) })
      k.stepper('n', 124, 226, 108, { label: 'PARTIALS', wrap: false, format: v => R(v) + ' ON' })
      k.slider('pitch', 8, 260, 166, { label: 'PITCH', bipolar: true, format: v => sg(v) + ' OCT' })
      const semi = d => () => h.set('pitch', clamp((d > 0 ? Math.floor(h.get('pitch') * 12 + 1.001) : Math.ceil(h.get('pitch') * 12 - 1.001)) / 12, -4, 4), true)
      k.label(180, 261, 'SEMITONE', { size: 9 })
      k.button(180, 274, 25, 16, '-1', semi(-1)); k.button(207, 274, 25, 16, '+1', semi(1))
      k.bay(6, 298, 228, 96)
      k.label(11, 316, 'IN', { size: 8 }); k.label(11, 360, 'OUT', { size: 8 })
      k.jackRow([['voct', 'in'], ['tilt', 'in'], ['oddcv', 'in'], ['stretch', 'in']], 30, 322, 200)
      k.jackRow([['out', 'out'], ['odd', 'out'], ['even', 'out']], 30, 366, 200)

      // ---- geometry (logical pixels): bars 2 px wide on a 3 px pitch
      const BX = 12, TOP = 9, BASE = s.h - 10, SPAN = 72
      const dbY = db => R(BASE - clamp(1 + db / SPAN, 0, 1) * (BASE - TOP))
      const amp = new Float32Array(32), env = new Float32Array(32), ph = new Float32Array(32), sc = new Float32Array(33)
      for (let i = 0; i < 32; i++) ph[i] = (i * 0.618034) % 1
      const compute = () => { // mirrors tick(): slope from tilt, odd/even weighting (fundamental untouched)
        const oe = h.live('odd'), slope = 2.4 - h.live('tilt') * 2.3 // drawn where the CVs have it
        for (let i = 0; i < 32; i++) {
          const n = i + 1; let a = Math.pow(n, -slope); env[i] = a
          if (n > 1) a *= n % 2 ? (oe < 0 ? 1 + oe : 1) : (oe > 0 ? 1 - oe : 1)
          amp[i] = a
        }
      }
      const N = () => clamp(R(h.get('n')), 1, 32)
      const edgeX = () => BX + N() * 3 - 1

      // ---- gestures
      let mode = '', bar = -1, x0 = 0, y0 = 0, ly = 0, t0 = 0, o0 = 0
      const touched = new Set(), set = (id, v) => { h.set(id, v); touched.add(id) }
      const commit = () => { for (const id of touched) h.set(id, h.get(id), true); touched.clear() }
      const pull = (x, y, e) => {
        if (bar > 0 && !(e.shiftKey || e.metaKey || e.ctrlKey)) { // the grabbed bar's top goes to the pointer
          const db = -clamp((y - TOP) / (BASE - TOP), 0, 1) * SPAN
          set('tilt', clamp((2.4 + db / (20 * Math.log10(bar + 1))) / 2.3, 0, 1))
        } else set('tilt', clamp(h.get('tilt') - (y - ly) / (BASE - TOP), 0, 1)) // fine (⇧/⌘): relative, from where it is
        ly = y
        const dx = x - x0, d = Math.abs(dx) > 3 ? dx - Math.sign(dx) * 3 : 0 // a little slack so a straight pull stays straight
        if (d || touched.has('odd')) set('odd', clamp(o0 + d / (s.w * 0.5), -1, 1))
      }
      s.on({
        cursor: 'crosshair', fine: true,
        down(x, y, e) {
          x0 = x; y0 = y; ly = y; t0 = h.get('tilt'); o0 = h.get('odd')
          if (Math.abs(x - edgeX()) <= 2) { mode = 'n'; return }
          mode = 'bar'; bar = clamp(Math.floor((x - BX) / 3), 0, 31)
        },
        move(x, y, e) {
          if (mode === 'n') set('n', clamp(R((x - BX + 1) / 3), 1, 32))
          else if (mode === 'bar') pull(x, y, e)
        },
        up() { mode = ''; bar = -1; commit() },
        dbl(x) { for (const id of Math.abs(x - edgeX()) <= 2 ? ['n'] : ['tilt', 'odd']) h.set(id, h.param(id).default, true) },
      })
      const FMAX = Math.pow(32, 1.15), rx = (n, str) => R(Math.pow(n, 1 + str) / FMAX * (rs.w - 1))
      // the stretch ruler is a rail on the rack's control contract (a magnetic zero)
      rs.canvas.style.cursor = 'ew-resize'
      h.control(rs.canvas, 'stretch', { axis: 'x', snap: v => Math.abs(v) < 0.004 ? 0 : v, active: on => { mode = on ? 'str' : '' } })

      let tPrev = 0
      k.tick(t => {
        const dt = Math.min(0.1, t - tPrev); tPrev = t
        compute()
        const n = N(), str = h.live('stretch'), str0 = h.get('stretch'), tilt = h.get('tilt'), oe = h.get('odd'), ex = edgeX()
        s.clear(P.void)
        // graticule
        for (const d of [0, -24, -48, -72]) {
          const y = dbY(d)
          for (let x = BX; x < s.w; x += d === 0 ? 2 : 4) s.px(x, y, d === 0 ? P.dim : P.a1)
          s.text(d ? 1 : 5, y - (d === -72 ? 4 : 2), String(-d), P.dim)
        }
        // bars: odd partials in the accent, even ones pale; beyond the gate only ghosts
        for (let i = 0; i < 32; i++) {
          const x = BX + i * 3, y = dbY(20 * Math.log10(Math.max(1e-6, amp[i]))), hh = BASE - y
          if (i >= n) { const gy = dbY(20 * Math.log10(env[i])); s.dither(x, gy, 2, BASE - gy, P.a1, 0.5); continue }
          s.rect(x, y, 2, hh, i === bar ? P.gold : i % 2 ? P.a3 : P.a2)
          if (hh > 0) s.rect(x, y, 2, 1, P.white)
        }
        // the spectral envelope before odd/even weighting, dotted
        for (let i = 0; i < n; i++) { const y = dbY(20 * Math.log10(env[i])); if (y < BASE) s.px(BX + i * 3 + (i & 1), y - 2, P.dim) }
        s.rect(BX - 1, BASE, s.w - BX + 1, 1, P.a1)
        for (const m of [1, 8, 16, 24, 32]) { const tx = BX + (m - 1) * 3; s.px(tx, BASE + 1, P.dim); s.text(m === 32 ? s.w - 7 : m > 9 ? tx - 3 : tx, BASE + 4, String(m), m <= n ? P.ink : P.dim) }
        // the partial gate
        const gc = mode === 'n' ? P.gold : P.a3
        for (let y = TOP; y < BASE; y += 3) s.rect(ex, y, 1, 2, gc)
        s.rect(ex - 2, TOP - 2, 5, 3, gc); s.px(ex, TOP - 1, P.black)
        // resynthesis scope, one fundamental period; inharmonic partials drift against the grid so it breathes when stretched
        for (let i = 0; i < 32; i++) { const m = i + 1; ph[i] = (ph[i] + dt * (0.05 * m + (Math.pow(m, 1 + str) - m) * 0.6)) % 1 }
        const ox = s.w - 36, oy = 11; let mx = 1e-6
        for (let j = 0; j <= 32; j++) {
          let v = 0; const u = j / 32
          for (let i = 0; i < n; i++) v += amp[i] * Math.sin(6.283185307 * (Math.pow(i + 1, 1 + str) * u + ph[i]))
          sc[j] = v; if (Math.abs(v) > mx) mx = Math.abs(v)
        }
        s.rect(ox, oy, 35, 15, P.black); s.box(ox, oy, 35, 15, P.a1)
        for (let x = ox + 2; x < ox + 34; x += 2) s.px(x, oy + 7, P.a0)
        const pts = []; for (let j = 0; j <= 32; j++) pts.push([ox + 1 + j, R(oy + 7 - sc[j] / mx * 5)])
        s.path(pts, P.teal)
        // status line
        const hot = mode === 'bar'
        let tx = s.text(1, 1, 'TILT ' + tilt.toFixed(2), hot ? P.gold : P.ink)
        s.text(tx + 4, 1, Math.abs(oe) < 0.005 ? 'ODD=EVEN' : (oe > 0 ? 'ODD ' : 'EVEN ') + Math.abs(oe).toFixed(2), hot && touched.has('odd') ? P.gold : P.dim)
        const nt = 'N' + n; s.text(s.w - 1 - s.textW(nt), 1, nt, mode === 'n' ? P.gold : P.a3)

        // ---- ruler: the harmonic grid above, the partials where the stretch has put them below
        rs.clear(P.void)
        for (let m = 1; m <= 53; m++) { const x = R(m / FMAX * (rs.w - 1)); if (m <= 32) rs.rect(x, 0, 1, m % 8 === 0 || m === 1 ? 3 : 2, P.dim); else rs.px(x, 0, P.a1) }
        rs.rect(0, 3, rs.w, 1, P.a0)
        for (let m = 1; m <= 32; m++) {
          const x = rx(m, str), on = m <= n
          rs.rect(x, 4, 1, m % 2 ? 6 : 4, mode === 'str' && on ? P.gold : on ? (m % 2 ? P.a2 : P.a3) : P.a0)
        }
        const top = 'F' + n + '=' + Math.pow(n, 1 + str0).toFixed(1) // the highest sounding partial, as a multiple of the fundamental
        if (rx(32, str) + 4 < rs.w - 1 - rs.textW(top)) rs.text(rs.w - 1 - rs.textW(top), 4, top, mode === 'str' ? P.gold : P.dim)

        const [nn, cents] = note()
        k.status(nn + (cents ? ' ' + sg(cents, 0) : '') + ' · ' + hz(261.6256 * Math.pow(2, h.get('pitch'))))
      }, 15)
    },
  } },

  // "partial spectrum": the 32 partials as bars, computed exactly as the DSP does; the spectrum itself is the control
  ui(root, h) {
    const k = kit(root, h), { W, A, set, say, clamp } = k, ac = h.accent, PALE = '#d9f6ff'
    const SX = 10, SY = 46, SW = W - 20, SH = 160
    const BX = SX + 30, BW = SW - 40, BASE = SY + SH - 16, TOP = SY + 12
    const X = (n, str) => BX + Math.pow(n / 32, 1 + str) * BW // log-ish spacing that bends with stretch
    const dbY = db => BASE - clamp(1 + db / 72, 0, 1) * (BASE - TOP)
    const amp = new Float32Array(32), env = new Float32Array(32), ph = new Float32Array(32), scope = new Float32Array(64)
    for (let i = 0; i < 32; i++) ph[i] = Math.random()
    function compute() { // mirrors tick(): slope from tilt, odd/even weighting (fundamental untouched)
      const tilt = h.live('tilt'), oe = h.live('odd'), slope = 2.4 - tilt * 2.3 // drawn where the CVs have it
      for (let i = 0; i < 32; i++) {
        const n = i + 1; let a = Math.pow(n, -slope); env[i] = a
        if (n > 1) a *= n % 2 ? (oe < 0 ? 1 + oe : 1) : (oe > 0 ? 1 - oe : 1)
        amp[i] = a
      }
    }
    const edgeX = () => { const N = Math.round(h.get('n')), s = h.live('stretch'); return N < 32 ? (X(N, s) + X(N + 1, s)) / 2 : X(32, s) + 4 }

    ;['voct', 'tilt', 'oddcv', 'stretch'].forEach((id, i) => k.place(id, 'in', 36 + i * 56, 300))
    ;['out', 'odd', 'even'].forEach((id, i) => k.place(id, 'out', 48 + i * 72, 364))

    const edge = { cursor: 'col-resize', reset: ['n'],
      hit: (x, y) => Math.abs(x - edgeX()) < 6 && y > SY && y < SY + SH,
      start() {
        return { move(qx) {
          const s = h.live('stretch'); let best = 1, bd = 1e9
          for (let n = 1; n <= 32; n++) { const d = Math.abs(X(n, s) + 3 - qx); if (d < bd) { bd = d; best = n } }
          set('n', best); say('PARTIALS ' + best, edgeX(), TOP + 4)
        } }
      } }
    const spec = { cursor: 'move', reset: ['tilt', 'odd'], fine: true,
      hit: (x, y) => x > SX && x < SX + SW && y > SY && y < SY + SH,
      start(x, y) {
        const t0 = h.get('tilt'), o0 = h.get('odd')
        return { move(qx, qy, e) {
          set('tilt', t0 - (qy - y) / (SH * 0.9)); set('odd', o0 + (qx - x) / (SW * 0.6))
          const oe = h.get('odd')
          say(\`TILT \${h.get('tilt').toFixed(2)} · \${Math.abs(oe) < 0.005 ? 'ODD=EVEN' : (oe > 0 ? 'ODD ' : 'EVEN ') + Math.abs(oe).toFixed(2)}\`, qx, qy - 20)
        } }
      } }
    k.zones.push(edge, spec)
    // the captions and figures are controls on the rack's contract too (drag, wheel, double-click, right-click to type):
    // 'n PARTIALS' in the header = PARTIALS, the note above it = PITCH, 'TILT ▸' up the right edge = TILT (drag up/down),
    // 'EVEN ◂ ▸ ODD' along the floor = ODD/EVEN (drag sideways)
    h.control(k.cv, 'n', { readout: true, hit: (x, y) => x > W - 80 && x < W - 8 && y > 32 && y < 43 })
    h.control(k.cv, 'pitch', { readout: true, snap: k.snapSemi, hit: (x, y) => x > W - 70 && x < W - 8 && y > 6 && y <= 32 })
    h.control(k.cv, 'tilt', { readout: true, hit: (x, y) => x > SX + SW - 11 && x < SX + SW && y > SY + SH / 2 - 26 && y < SY + SH / 2 + 14 })
    h.control(k.cv, 'odd', { axis: 'x', readout: true, snap: v => Math.abs(v) < 0.04 ? 0 : v, hit: (x, y) => y > SY + SH - 12 && y < SY + SH && x > SX + SW / 2 - 48 && x < SX + SW / 2 + 48 })
    const stretch = k.slim(SX + 10, 236, SW - 20, 'stretch', 'STRETCH', v => k.sgn(v, 3), { ticks: 20, major: 5 })
    const pitch = k.slim(SX + 10, 262, SW - 20, 'pitch', 'PITCH', v => \`\${k.noteStr(v)} · \${k.hz(261.6256 * Math.pow(2, v))}\`, { ticks: 8, snap: k.snapSemi })

    function bg(c) {
      k.slab(c, 'HARMONIA', '32 PARTIALS · TILT · STRETCH')
      k.screen(c, SX, SY, SW, SH)
      c.save(); k.rr(c, SX, SY, SW, SH, 7); c.clip(); k.artBand(c, 0.62, 1, SX, BASE - 70, SW, 92, 0.4); c.restore() // the glass spectrum under the live one
      c.lineWidth = 1; c.font = '6px Silkscreen, monospace'; c.textAlign = 'left'
      for (const d of [0, -24, -48, -72]) {
        const y = Math.round(dbY(d)) + 0.5
        c.strokeStyle = A(ac, d === 0 ? 0.2 : 0.09); c.beginPath(); c.moveTo(SX + 3, y); c.lineTo(SX + SW - 3, y); c.stroke()
        if (d > -72) { c.fillStyle = A(ac, 0.5); c.fillText(d + 'dB', SX + 4, y - 2) }
      }
      c.save(); c.translate(SX + SW - 4, SY + SH / 2 + 10); c.rotate(-Math.PI / 2); c.fillText('TILT ▸', 0, 0); c.restore()
      c.textAlign = 'left'
      k.plate(c, 8, 278, W - 16, 42, 'IN')
      k.plate(c, 8, 324, W - 16, 70, 'OUT', true)
    }
    function draw(c, dt) {
      compute()
      const N = Math.round(h.get('n')), str = h.live('stretch'), hotS = k.isOn(spec), hotE = k.isOn(edge)
      // inharmonic partials drift against the harmonic grid → the little scope breathes when stretched
      for (let i = 0; i < 32; i++) { const n = i + 1; ph[i] = (ph[i] + dt * (0.05 * n + (Math.pow(n, 1 + str) - n) * 0.6)) % 1 }
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, SH - 2); c.clip()
      // spectral envelope (before odd/even)
      c.setLineDash([2, 3]); c.strokeStyle = '#ffffff44'; c.lineWidth = 1; c.beginPath()
      for (let i = 0; i < N; i++) { const x = X(i + 1, str), y = dbY(20 * Math.log10(env[i])); i ? c.lineTo(x, y) : c.moveTo(x, y) }
      c.stroke(); c.setLineDash([])
      for (let i = 0; i < 32; i++) {
        const n = i + 1, x = Math.round(X(n, str)) - 1, on = i < N, db = 20 * Math.log10(Math.max(1e-6, amp[i])), y = dbY(db)
        if (!on) { c.fillStyle = '#ffffff12'; c.fillRect(x, y, 3, BASE - y); continue }
        const col = n % 2 ? ac : PALE
        c.fillStyle = A(col, 0.2); c.fillRect(x - 1, y, 5, BASE - y)
        c.fillStyle = A(col, 0.85); c.fillRect(x, y, 3, BASE - y)
        c.fillStyle = '#fff'; c.fillRect(x, y, 3, 1.5)
      }
      // partial-count edge
      const ex = edgeX()
      c.fillStyle = A('#000000', 0.35); c.fillRect(ex, SY, SX + SW - ex, SH)
      c.setLineDash([3, 2]); c.strokeStyle = hotE ? '#fff' : A(ac, 0.8); c.beginPath(); c.moveTo(ex + 0.5, TOP); c.lineTo(ex + 0.5, BASE + 4); c.stroke(); c.setLineDash([])
      k.rr(c, ex - 9, TOP - 9, 18, 10, 3); c.fillStyle = hotE ? '#fff' : ac; c.fill()
      c.fillStyle = '#021014'; c.font = '6px Silkscreen, monospace'; c.textAlign = 'center'; c.fillText(String(N), ex, TOP - 2); c.textAlign = 'left'
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff70'; c.textAlign = 'center'; c.fillText('EVEN ◂      ▸ ODD', SX + SW / 2, SY + SH - 4); c.textAlign = 'left'
      // the (odd/even, tilt) position as a faint reticle
      const rx = SX + (h.live('odd') + 1) / 2 * SW, ry = SY + (1 - h.live('tilt')) * SH, rx0 = SX + (h.get('odd') + 1) / 2 * SW, ry0 = SY + (1 - h.get('tilt')) * SH
      if (Math.abs(rx - rx0) > 2 || Math.abs(ry - ry0) > 2) { c.fillStyle = '#ffffff70'; c.fillRect(rx0 - 1.5, ry0 - 1.5, 3, 3) } // where the knobs are set
      c.strokeStyle = A('#ffffff', hotS ? 0.8 : 0.3); c.lineWidth = 1
      c.beginPath(); c.arc(rx, ry, 5, 0, 6.2832); c.moveTo(rx - 9, ry); c.lineTo(rx - 6, ry); c.moveTo(rx + 6, ry); c.lineTo(rx + 9, ry); c.moveTo(rx, ry - 9); c.lineTo(rx, ry - 6); c.moveTo(rx, ry + 6); c.lineTo(rx, ry + 9); c.stroke()
      c.restore()
      // resynthesis scope (one fundamental period)
      const ox = SX + SW - 74, oy = SY + 6
      k.rr(c, ox, oy, 68, 26, 4); c.fillStyle = '#000000aa'; c.fill(); c.strokeStyle = A(ac, 0.3); c.stroke()
      let mx = 1e-6
      for (let j = 0; j < 64; j++) {
        let v = 0; const u = j / 63
        for (let i = 0; i < N; i++) v += amp[i] * Math.sin(6.283185307 * (Math.pow(i + 1, 1 + str) * u + ph[i]))
        scope[j] = v; if (Math.abs(v) > mx) mx = Math.abs(v)
      }
      c.strokeStyle = PALE; c.lineWidth = 1; c.beginPath()
      for (let j = 0; j < 64; j++) { const x = ox + 2 + j / 63 * 64, y = oy + 13 - scope[j] / mx * 10; j ? c.lineTo(x, y) : c.moveTo(x, y) }
      c.stroke()
      k.glass(c, SX, SY, SW, SH)
      // ruler ticks above the stretch rail: each partial's position at the current stretch
      for (let n = 1; n <= 32; n++) { c.fillStyle = n <= N ? (n % 2 ? A(ac, 0.8) : A(PALE, 0.7)) : '#ffffff20'; c.fillRect(Math.round(X(n, str)), SY + SH + 4, 1, n % 2 ? 6 : 4) }
      stretch(c); pitch(c)
      const [nn] = k.note(h.get('pitch'))
      c.textAlign = 'right'; c.font = '24px VT323, monospace'; c.fillStyle = ac; c.shadowColor = ac; c.shadowBlur = 8; c.fillText(nn, W - 14, 30); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'; c.fillText(N + ' PARTIALS', W - 14, 39); c.textAlign = 'left'
      // comb glyphs above the outputs
      for (let g = 0; g < 3; g++) {
        const x = 48 + g * 72
        k.rr(c, x - 17, 330, 34, 14, 4); c.fillStyle = g ? '#ffffff08' : A(ac, 0.14); c.fill(); c.strokeStyle = g ? '#ffffff1a' : A(ac, 0.6); c.lineWidth = 1; c.stroke()
        for (let n = 1; n <= 8; n++) {
          if ((g === 1 && n % 2 === 0) || (g === 2 && n % 2 === 1)) continue
          const hh = 9 * Math.pow(n, -0.7); c.fillStyle = n % 2 ? ac : PALE; c.fillRect(x - 14 + n * 3.2, 342 - hh, 1.5, hh)
        }
      }
    }
    return k.run(bg, draw)
  },
}
`;export{t as default};
