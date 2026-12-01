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

// PRISM — zero-delay-feedback state-variable filter (Zavalishin / Simper trapezoidal topology), run twice per sample.
// One core, five faces: LP, BP, HP, notch and a MORPH output that slides LP → BP → HP → notch.
// The loop is limited two ways: the integrator states pass through a knee (identity below 1.5, tanh shoulder above), and the
// damping grows once the loop's own energy bp² + ½(lp² + hp²) passes a threshold. During self-oscillation that energy is
// constant over the cycle, so the limiter never modulates the sine: it stays clean and stays on pitch. Below the threshold
// (ordinary signals) the filter is exactly linear.
const PRISM_T = 1.5, PRISM_L = 4, PRISM_C = 1, PRISM_E0 = 0.8, PRISM_RMAX = 1.1
const PRISM_H0 = 0.2606, PRISM_H1 = 0.7397 // half-band allpass pair: flat to 20 kHz, −33 dB from 28 kHz (at 96 kHz)
function prismKnee(x) {
  const a = x < 0 ? -x : x
  if (a <= PRISM_T) return x
  const y = PRISM_T + (PRISM_L - PRISM_T) * Math.tanh((a - PRISM_T) / (PRISM_L - PRISM_T))
  return x < 0 ? -y : y
}

export default {
  id: 'prism', name: 'PRISM', category: 'filter', hp: 14, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir',
  material: 'graphite', accent: '#6dffc0',
  description: 'Zero-delay-feedback state-variable filter, 2x oversampled, stable under audio-rate cutoff FM. Simultaneous LP / BP / HP / NOTCH outputs plus MORPH (0 = LP, 1 = BP, 2 = HP, 3 = notch, continuous). Resonance above 1.0 self-oscillates as a clean sine that tracks 1V/oct; DRIVE saturates inside the loop. Drag the response curve: sideways = cutoff, up = resonance; slide the prism below it to morph.',
  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'fm', name: 'FM', kind: 'audio' },
    { id: 'res', name: 'RES', kind: 'cv' },
    { id: 'morph', name: 'MORPH', kind: 'cv' },
  ],
  outputs: [{ id: 'lp', name: 'LP' }, { id: 'bp', name: 'BP' }, { id: 'hp', name: 'HP' }, { id: 'notch', name: 'NOTCH' }, { id: 'morph', name: 'MORPH' }],
  params: [
    { id: 'cutoff', name: 'CUTOFF', min: 20, max: 20000, default: 1000, curve: 'exp', unit: 'Hz', size: 'l' },
    { id: 'res', name: 'RES', min: 0, max: PRISM_RMAX, default: 0.3 },
    { id: 'morph', name: 'MORPH', min: 0, max: 3, default: 0 },
    { id: 'fm', name: 'FM AMT', min: -1, max: 1, default: 0.25 },
    { id: 'drive', name: 'DRIVE', min: 0.5, max: 8, default: 1, curve: 'exp' },
  ],
  publish: ['mo', 'lo', 'hi', 'rq', 'mm'],
  init(sr, p, voice) {
    return { sr, z1: 0, z2: 0, e: 0, rng: 0x1f123bb5 + voice * 7919 | 0, mo: 0, lo: 0, hi: 0, rq: 0, mm: 0,
      ux: 0, ua: 0, ub: 0, la: 0, lax: 0, lb: 0, lbx: 0, ba: 0, bax: 0, bb: 0, bbx: 0, ha: 0, hax: 0, hb: 0, hbx: 0 }
  },
  tick(i, o, p, s) {
    // cutoff: knob × 2^(V/OCT + FM · amount), all at audio rate
    let oct = i[1] + i[2] * p[3]
    oct = oct < -12 ? -12 : oct > 12 ? 12 : oct
    let fc = p[0] * Math.pow(2, oct)
    const top = s.sr * 0.45
    fc = fc < 5 ? 5 : fc > top ? top : fc
    const g = Math.tan(1.5707963268 * fc / s.sr) // prewarped for the 2× rate
    let r = p[1] + i[3] * 0.1
    r = r < 0 ? 0 : r > PRISM_RMAX ? PRISM_RMAX : r
    const k = r < 1 ? 2 * (1 - r) * (1 - r) : (1 - r) * 2 // 1/Q; below zero the loop feeds itself
    let m = p[2] + i[4] * 0.3
    m = m < 0 ? 0 : m > 3 ? 3 : m
    // 2× up: polyphase allpass half-band (two first-order branches). Up followed by down is a pure allpass, so the passband stays flat.
    const xin = i[0] * 0.0666666667 * p[4] + (s.rng & 1 ? 1e-20 : -1e-20) // the floor keeps the half-band states out of denormals
    const xa = PRISM_H0 * (xin - s.ua) + s.ux, xb = PRISM_H1 * (xin - s.ub) + s.ux
    s.ua = xa; s.ub = xb; s.ux = xin
    // drive stage (at the 2× rate), plus a whisper of noise so self-oscillation can start from silence
    s.rng = Math.imul(s.rng, 1664525) + 1013904223 | 0
    let x = 3 * Math.tanh(xa) + s.rng * 4.6e-16
    let z1 = s.z1, z2 = s.z2, e = s.e
    // half-sample 1
    let kk = k + (e > PRISM_E0 ? PRISM_C * (e - PRISM_E0) : 0)
    let a1 = 1 / (1 + g * (g + kk)), a2 = g * a1, v3 = x - z2
    const b0 = a1 * z1 + a2 * v3, l0 = z2 + a2 * z1 + g * a2 * v3, h0 = x - kk * b0 - l0
    z1 = prismKnee(2 * b0 - z1); z2 = prismKnee(2 * l0 - z2)
    e = b0 * b0 + 0.5 * (l0 * l0 + h0 * h0); e = e > 2 ? 2 : e
    // half-sample 2
    x = 3 * Math.tanh(xb)
    kk = k + (e > PRISM_E0 ? PRISM_C * (e - PRISM_E0) : 0)
    a1 = 1 / (1 + g * (g + kk)); a2 = g * a1; v3 = x - z2
    const b1 = a1 * z1 + a2 * v3, l1 = z2 + a2 * z1 + g * a2 * v3, h1 = x - kk * b1 - l1
    z1 = prismKnee(2 * b1 - z1); z2 = prismKnee(2 * l1 - z2)
    e = b1 * b1 + 0.5 * (l1 * l1 + h1 * h1); e = e > 2 ? 2 : e
    s.z1 = z1; s.z2 = z2; s.e = e
    // 2× down: the same half-band, mirrored
    const c = p[4] > 1 ? 2.5 / Math.sqrt(p[4]) : 2.5
    let ya = PRISM_H0 * (l1 - s.la) + s.lax, yb = PRISM_H1 * (l0 - s.lb) + s.lbx
    s.la = ya; s.lax = l1; s.lb = yb; s.lbx = l0
    const lp = (ya + yb) * c
    ya = PRISM_H0 * (b1 - s.ba) + s.bax; yb = PRISM_H1 * (b0 - s.bb) + s.bbx
    s.ba = ya; s.bax = b1; s.bb = yb; s.bbx = b0
    const bp = (ya + yb) * c
    ya = PRISM_H0 * (h1 - s.ha) + s.hax; yb = PRISM_H1 * (h0 - s.hb) + s.hbx
    s.ha = ya; s.hax = h1; s.hb = yb; s.hbx = h0
    const hp = (ya + yb) * c
    o[0] = lp; o[1] = bp; o[2] = hp; o[3] = lp + hp
    o[4] = m < 1 ? lp + m * (bp - lp) : m < 2 ? bp + (m - 1) * (hp - bp) : hp + (m - 2) * lp
    // what the interface sees: where the cutoff is right now and how far it has been swinging
    s.mo = oct; s.rq = r; s.mm = m
    s.lo = oct < s.lo ? oct : s.lo + (oct - s.lo) * 0.0004
    s.hi = oct > s.hi ? oct : s.hi + (oct - s.hi) * 0.0004
  },

  // the response curve is the instrument: drag it (x = cutoff, y = resonance); the prism under it chooses the face
  ui(root, h) {
    const k = kit(root, h), { W, A, set, say, norm, denorm, clamp } = k, ac = h.accent
    const SX = 10, SY = 46, SW = W - 20, SH = 158
    const LG = Math.log(1000), fx = f => SX + Math.log(f / 20) / LG * SW
    const DT = 30, DB = -54, dy = db => SY + (DT - db) / (DT - DB) * SH
    const ry = r => SY + SH - 12 - r / PRISM_RMAX * (SH - 24)
    const kOf = r => r < 1 ? Math.max(0.012, 2 * (1 - r) * (1 - r)) : 0.012
    const N = 130, FQ = new Float32Array(N + 1)
    for (let i = 0; i <= N; i++) FQ[i] = 20 * Math.exp(i / N * LG)
    const cur = new Float32Array(N + 1), cLo = new Float32Array(N + 1), cHi = new Float32Array(N + 1), cPar = new Float32Array(N + 1)
    // analog prototype: H(s) = (cL + cB·s + cH·s²) / (s² + k·s + 1)
    const fill = (arr, fc, kk, m) => {
      const cL = m < 1 ? 1 - m : m > 2 ? m - 2 : 0, cB = m < 1 ? m : m < 2 ? 2 - m : 0, cH = m < 1 ? 0 : m < 2 ? m - 1 : 1
      for (let i = 0; i <= N; i++) {
        const w = FQ[i] / fc, w2 = w * w, nr = cL - cH * w2, ni = cB * w, dr = 1 - w2, di = kk * w
        arr[i] = 10 * Math.log10(Math.max(1e-9, (nr * nr + ni * ni) / (dr * dr + di * di)))
      }
    }
    const trace = (c, arr, dx) => {
      c.beginPath()
      for (let i = 0; i <= N; i++) { const y = clamp(dy(arr[i]), SY - 20, SY + SH + 6); i ? c.lineTo(SX + i / N * SW + dx, y) : c.moveTo(SX + dx, y) }
    }
    const F = { mo: 0, lo: 0, hi: 0, rq: 0, mm: 0 }, L = { mo: 0, lo: 0, hi: 0, rq: h.get('res'), mm: h.get('morph') }
    let t = 0, lastFrame = -1e9
    h.on('frame', d => { if (typeof d.mo !== 'number') return; F.mo = d.mo; F.lo = d.lo; F.hi = d.hi; F.rq = d.rq; F.mm = d.mm; lastFrame = t })

    const JX = j => 40 + j * 50
    ;['in', 'voct', 'fm', 'res', 'morph'].forEach((id, j) => k.place(id, 'in', JX(j), 307))
    ;['lp', 'bp', 'hp', 'notch', 'morph'].forEach((id, j) => k.place(id, 'out', JX(j), 363))

    const node = { cursor: 'move', reset: ['cutoff', 'res'], fine: true,
      hit: (x, y) => x > SX && x < SX + SW && y > SY && y < SY + SH,
      start(x, y) {
        const c0 = norm('cutoff'), r0 = h.get('res')
        return { move(qx, qy, e) {
          set('cutoff', denorm('cutoff', c0 + (qx - x) / SW)); set('res', r0 - (qy - y) / (SH - 24) * PRISM_RMAX)
          say(\`\${k.hz(h.get('cutoff'))} · RES \${h.get('res').toFixed(2)}\`, fx(h.get('cutoff')), ry(h.get('res')) - 18)
        } }
      } }
    k.zones.push(node)
    // morph strip: four faces, one prism sliding between them
    const MX0 = 42, MX1 = W - 42, MY = 211, mx = m => MX0 + m / 3 * (MX1 - MX0)
    const FACE = ['LOWPASS', 'BANDPASS', 'HIGHPASS', 'NOTCH'], AB = ['LP', 'BP', 'HP', 'NOTCH']
    const faceName = m => { const j = Math.min(2, Math.floor(m)), f = m - j; return f < 0.02 ? FACE[j] : f > 0.98 ? FACE[j + 1] : \`\${AB[j]} ▸ \${AB[j + 1]} \${Math.round(f * 100)}%\` }
    // the strip is MORPH on the rack's control contract (drag either axis, magnetic faces, ⇧/⌘ fine, wheel, right-click);
    // a click without a drag jumps to the clicked face
    const strip = { cursor: 'ew-resize', hit: (x, y) => x > 12 && x < W - 12 && y > MY - 3 && y < MY + 40, start() {} }
    const tellM = () => say(faceName(h.get('morph')), mx(h.get('morph')), MY - 10)
    let mMoved = false, mPressed = false // a click counts only if the press began on the strip (not a drag from a rail ending here)
    h.control(k.cv, 'morph', { axis: 'x', hit: strip.hit, snap: m => { const q = Math.round(m); return Math.abs(m - q) < 0.07 ? q : m },
      active: on => { strip.on = on; if (on) { mMoved = false; mPressed = true; tellM() } }, change: () => { mMoved = true; tellM() } })
    k.cv.addEventListener('click', e => {
      const b = k.cv.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * W / b.width
      const ok = mPressed && !mMoved && strip.hit(x, y); mPressed = false
      if (!ok) return
      let m = clamp((x - MX0) / (MX1 - MX0) * 3, 0, 3); const q = Math.round(m); if (Math.abs(m - q) < 0.07) m = q
      h.set('morph', m, true); tellM()
    })
    k.zones.push(strip)
    // the readouts are controls too (drag up/down, wheel, double-click, right-click to type): CUTOFF (top right) and RES (in the screen)
    h.control(k.cv, 'cutoff', { readout: true, hit: (x, y) => x > W - 84 && x < W - 8 && y > 6 && y < 31 })
    h.control(k.cv, 'res', { readout: true, hit: (x, y) => x > SX + 22 && x < SX + 66 && y > SY + 2 && y < SY + 14 })
    const fmr = k.slim(16, 270, 112, 'fm', 'FM AMT', v => k.sgn(v), { bip: true })
    const drv = k.slim(152, 270, 112, 'drive', 'DRIVE', v => v.toFixed(2) + '×')
    const shapes = [
      r => r < 0.5 ? 0.6 : 0.6 - (r - 0.5) * 5,
      r => 0.7 - Math.abs(r - 0.5) * 4.6,
      r => r > 0.5 ? 0.6 : 0.6 - (0.5 - r) * 5,
      r => Math.abs(r - 0.5) < 0.2 ? 0.6 - (0.2 - Math.abs(r - 0.5)) * 9 : 0.6,
    ]

    function bg(c) {
      k.slab(c, 'PRISM', 'SVF·Ø2 ▸ ONE CORE · FIVE FACES')
      k.screen(c, SX, SY, SW, SH)
      c.lineWidth = 1; c.font = '6px Silkscreen, monospace'; c.textAlign = 'center'
      for (let d = 1; d <= 1000; d *= 10) for (let m = 1; m < 10; m++) {
        const f = 20 * d * m; if (f > 20000) break
        const x = Math.round(fx(f)) + 0.5, major = m === 1 || m === 5
        c.strokeStyle = A(ac, major ? 0.13 : 0.05); c.beginPath(); c.moveTo(x, SY + 3); c.lineTo(x, SY + SH - 3); c.stroke()
      }
      c.fillStyle = A(ac, 0.5)
      for (const [f, l] of [[100, '100'], [1000, '1K'], [10000, '10K']]) c.fillText(l, fx(f), SY + SH - 4)
      c.textAlign = 'left'
      for (const d of [24, 0, -24, -48]) {
        const y = Math.round(dy(d)) + 0.5
        c.strokeStyle = A(ac, d === 0 ? 0.22 : 0.08); c.beginPath(); c.moveTo(SX + 3, y); c.lineTo(SX + SW - 3, y); c.stroke()
        c.fillText((d > 0 ? '+' : '') + d, SX + 4, y - 2)
      }
      // above RES 1.0 the loop sings on its own
      const yb = ry(1)
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, yb - SY - 1); c.clip()
      c.strokeStyle = A(ac, 0.09)
      for (let x = SX - 40; x < SX + SW; x += 6) { c.beginPath(); c.moveTo(x, yb); c.lineTo(x + 30, SY); c.stroke() }
      c.restore()
      c.setLineDash([1, 3]); c.strokeStyle = A(ac, 0.4); c.beginPath(); c.moveTo(SX + 2, yb + 0.5); c.lineTo(SX + SW - 2, yb + 0.5); c.stroke(); c.setLineDash([])
      // morph rail
      c.strokeStyle = '#ffffff22'; c.beginPath(); c.moveTo(MX0, MY + 30.5); c.lineTo(MX1, MY + 30.5); c.stroke()
      for (let j = 0; j <= 12; j++) { const x = Math.round(MX0 + j / 12 * (MX1 - MX0)); c.fillStyle = j % 4 ? '#ffffff2a' : '#ffffff66'; c.fillRect(x, MY + 28, 1, j % 4 ? 3 : 5) }
      k.plate(c, 8, 282, W - 16, 50, 'IN')
      k.plate(c, 8, 336, W - 16, 58, 'OUT', true)
    }
    function draw(c, dt) {
      t += dt
      const fc = h.get('cutoff'), res = h.get('res'), mor = h.get('morph'), drive = h.get('drive')
      // live = params + whatever the cables are doing to them (eased between ~30 fps reports)
      const live = h.powered && t - lastFrame < 0.5, a = dt ? 1 - Math.exp(-dt * 40) : 1
      L.mo += ((live ? F.mo : 0) - L.mo) * a; L.lo += ((live ? F.lo : 0) - L.lo) * a; L.hi += ((live ? F.hi : 0) - L.hi) * a
      L.rq += ((live ? F.rq : res) - L.rq) * a; L.mm += ((live ? F.mm : mor) - L.mm) * a
      const fcl = clamp(fc * Math.pow(2, L.mo), 5, 21600), kk = kOf(L.rq)
      const moved = Math.abs(L.mo) > 0.01 || Math.abs(L.rq - res) > 0.004 || Math.abs(L.mm - mor) > 0.004
      const swing = L.hi - L.lo > 0.03
      fill(cur, fcl, kk, L.mm)
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, SH - 2); c.clip()
      c.lineJoin = 'round'
      if (swing) { // the territory the cutoff has been sweeping
        fill(cLo, clamp(fc * Math.pow(2, L.lo), 5, 21600), kk, L.mm); fill(cHi, clamp(fc * Math.pow(2, L.hi), 5, 21600), kk, L.mm)
        c.beginPath()
        for (let i = 0; i <= N; i++) { const y = clamp(dy(Math.max(cLo[i], cHi[i], cur[i])), SY - 20, SY + SH + 6); i ? c.lineTo(SX + i / N * SW, y) : c.moveTo(SX, y) }
        for (let i = N; i >= 0; i--) c.lineTo(SX + i / N * SW, clamp(dy(Math.min(cLo[i], cHi[i], cur[i])), SY - 20, SY + SH + 6))
        c.closePath(); c.fillStyle = A(ac, 0.13); c.fill()
        c.lineWidth = 1; c.strokeStyle = A(ac, 0.3); trace(c, cLo, 0); c.stroke(); trace(c, cHi, 0); c.stroke()
      }
      if (moved) { fill(cPar, fc, kOf(res), mor); c.setLineDash([2, 3]); c.strokeStyle = '#ffffff55'; c.lineWidth = 1; trace(c, cPar, 0); c.stroke(); c.setLineDash([]) }
      // the live response: filled, then split like light through glass — the fringes widen with resonance and drive
      trace(c, cur, 0); c.lineTo(SX + SW, SY + SH); c.lineTo(SX, SY + SH); c.closePath()
      const fl = c.createLinearGradient(0, SY, 0, SY + SH); fl.addColorStop(0, A(ac, 0.3)); fl.addColorStop(1, A(ac, 0.02))
      c.fillStyle = fl; c.fill()
      const sp = 0.8 + Math.min(1.1, L.rq) * 1.6 + Math.log2(drive + 0.0001) * 0.5
      c.globalCompositeOperation = 'lighter'; c.lineWidth = 2
      c.strokeStyle = '#ff2f7acc'; trace(c, cur, -sp); c.stroke()
      c.strokeStyle = '#2f8cffcc'; trace(c, cur, sp); c.stroke()
      c.globalCompositeOperation = 'source-over'
      trace(c, cur, 0)
      c.strokeStyle = A(ac, 0.2); c.lineWidth = 6; c.stroke()
      c.strokeStyle = A(ac, 0.85); c.lineWidth = 2; c.stroke()
      c.strokeStyle = '#f2fff9'; c.lineWidth = 1; c.stroke()
      // node = the params; ghost ring = where the cables have taken it
      const nx = fx(fc), ny = ry(res), hot = k.isOn(node)
      c.strokeStyle = A(ac, 0.14); c.lineWidth = 1; c.beginPath(); c.moveTo(nx + 0.5, SY); c.lineTo(nx + 0.5, SY + SH); c.moveTo(SX, ny + 0.5); c.lineTo(SX + SW, ny + 0.5); c.stroke()
      if (moved) {
        const gx = fx(fcl), gy = ry(L.rq)
        c.strokeStyle = A(ac, 0.5); c.setLineDash([1, 2]); c.beginPath(); c.moveTo(nx, ny); c.lineTo(gx, gy); c.stroke(); c.setLineDash([])
        c.strokeStyle = '#ffffffcc'; c.shadowColor = ac; c.shadowBlur = 8; c.beginPath(); c.arc(gx, gy, 4.5, 0, 6.2832); c.stroke(); c.shadowBlur = 0
      }
      { const cy = clamp(dy(cur[Math.round(clamp(Math.log(fc / 20) / LG, 0, 1) * N)]), SY + 2, SY + SH - 2); c.setLineDash([2, 2]); c.strokeStyle = A(ac, 0.7); c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx, cy); c.stroke(); c.setLineDash([]) }
      if (L.rq > 1) { const pr = 10 + 4 * Math.sin(t * 9); c.strokeStyle = A(ac, 0.5); c.beginPath(); c.arc(fx(fcl), ry(L.rq), pr, 0, 6.2832); c.stroke() }
      const orb = c.createRadialGradient(nx - 2, ny - 2, 0.5, nx, ny, 8)
      orb.addColorStop(0, '#fff'); orb.addColorStop(0.4, ac); orb.addColorStop(1, '#02130c')
      c.shadowColor = ac; c.shadowBlur = hot ? 14 : 8; c.fillStyle = orb; c.beginPath(); c.arc(nx, ny, hot ? 7.5 : 6.5, 0, 6.2832); c.fill(); c.shadowBlur = 0
      c.strokeStyle = '#ffffffaa'; c.lineWidth = 1; c.beginPath(); c.arc(nx, ny, hot ? 7.5 : 6.5, 0, 6.2832); c.stroke()
      c.restore()
      c.font = '6px Silkscreen, monospace'; c.textAlign = 'right'; c.fillStyle = A(ac, 0.75)
      c.fillText(L.rq >= 1 ? 'SELF·OSC' : 'Q ' + (1 / kOf(L.rq)).toFixed(1), SX + SW - 6, SY + 10)
      c.textAlign = 'left'; c.fillStyle = '#ffffff80'; c.fillText('RES ' + res.toFixed(2), SX + 26, SY + 10)
      k.glass(c, SX, SY, SW, SH)
      // header readout
      c.textAlign = 'right'; c.font = '24px VT323, monospace'; c.fillStyle = ac; c.shadowColor = ac; c.shadowBlur = 8
      c.fillText(fc >= 1000 ? (fc / 1000).toFixed(fc >= 10000 ? 1 : 2) + 'k' : fc.toFixed(0), W - 14, 28); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'; c.fillText('HZ · ' + faceName(mor), W - 14, 38); c.textAlign = 'left'

      // morph strip: face glyphs light up by their share of the mix
      const son = k.isOn(strip)
      for (let j = 0; j < 4; j++) {
        const x = mx(j), wgt = j === 3 ? clamp(L.mm - 2, 0, 1) : clamp(1 - Math.abs(L.mm - j), 0, 1)
        k.rr(c, x - 20, MY, 40, 18, 4); c.fillStyle = A(ac, 0.04 + 0.2 * wgt); c.fill()
        c.strokeStyle = A(ac, 0.25 + 0.65 * wgt); c.lineWidth = 1; c.stroke()
        c.save(); c.beginPath(); c.rect(x - 17, MY + 2, 34, 14); c.clip()
        k.glyph(c, x - 15, MY + 3, 30, 12, r => Math.max(-1.2, shapes[j](r)), wgt > 0.02 ? '#ffffff' : '#ffffff70', 1.2); c.restore()
      }
      const tri = (x, col, fillIt) => {
        c.beginPath(); c.moveTo(x, MY + 22); c.lineTo(x + 7, MY + 35); c.lineTo(x - 7, MY + 35); c.closePath()
        if (fillIt) { const gr = c.createLinearGradient(x - 7, MY + 22, x + 7, MY + 35); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, ac); gr.addColorStop(1, '#04241a'); c.fillStyle = gr; c.shadowColor = ac; c.shadowBlur = son ? 14 : 7; c.fill(); c.shadowBlur = 0 }
        c.strokeStyle = col; c.lineWidth = 1; c.stroke()
      }
      if (Math.abs(L.mm - mor) > 0.004) tri(mx(L.mm), '#ffffffb0', false)
      tri(mx(mor), '#ffffffcc', true)
      c.font = '6px Silkscreen, monospace'; c.fillStyle = son ? '#ffffffcc' : '#ffffff70'
      c.textAlign = 'left'; c.fillText('MORPH', 14, MY + 33); c.textAlign = 'right'; c.fillStyle = A(ac, 0.8); c.fillText(mor.toFixed(2), W - 14, MY + 33); c.textAlign = 'left'
      fmr(c); drv(c)
    }
    return k.run(bg, draw)
  },
  css: \`& .jack-label { letter-spacing: .08em }\`,

  // SVGA look: a filter analyser. The magnitude plot is the control surface (drag: x = cutoff on the log axis, y = resonance);
  // gold = the response you set, teal = where the cables have taken it; the face strip under it sets MORPH.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'ZDF SVF ANALYSER' })
      const s = k.screen(8, 30, W - 16, 160), ms = k.screen(8, 194, W - 16, 36)
      k.slider('fm', 8, 236, 128, { label: 'FM AMT', bipolar: true, format: v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2) })
      k.slider('drive', W - 136, 236, 128, { label: 'DRIVE', format: v => v.toFixed(2) + 'X' })
      const rFreq = k.readout(8, 270, 74, 'FREQ', { param: 'cutoff' }), rRes = k.readout(86, 270, 58, 'RES', { param: 'res' }), rFace = k.readout(148, 270, 86, 'FACE', { param: 'morph' })
      const ledOsc = k.led(240, 273, P.lime), ledCv = k.led(240, 288, P.teal)
      k.label(252, 273, 'OSC', { size: 8 }); k.label(252, 288, 'CV', { size: 8 })
      k.bay(6, 306, W - 12, 88)
      k.label(11, 320, 'IN', { size: 8 }); k.label(11, 360, 'OUT', { size: 8 })
      k.jackRow(['in', 'voct', 'fm', 'res', 'morph'].map(id => [id, 'in']), 28, 326, W - 36)
      k.jackRow(['lp', 'bp', 'hp', 'notch', 'morph'].map(id => [id, 'out']), 28, 366, W - 36)

      // ---- plot geometry (logical pixels)
      const SW = s.w, PH = s.h - 7 // plot rows 0…PH-1, axis on row PH, frequency labels under it
      const LG = Math.log(1000), fx = f => Math.round(clamp(Math.log(f / 20) / LG, 0, 1) * (SW - 1))
      const DT = 30, DB = -54, dy = db => (DT - db) / (DT - DB) * (PH - 1)
      const ry = r => Math.round(PH - 7 - r / PRISM_RMAX * (PH - 14))
      const kOf = r => r < 1 ? Math.max(0.012, 2 * (1 - r) * (1 - r)) : 0.012
      const FQ = new Float32Array(SW); for (let i = 0; i < SW; i++) FQ[i] = 20 * Math.exp(i / (SW - 1) * LG)
      const setC = new Int16Array(SW), liveC = new Int16Array(SW)
      // analog prototype: H(s) = (cL + cB·s + cH·s²) / (s² + k·s + 1), one integer row per column
      const curve = (arr, fc, kk, m) => {
        const cL = m < 1 ? 1 - m : m > 2 ? m - 2 : 0, cB = m < 1 ? m : m < 2 ? 2 - m : 0, cH = m < 1 ? 0 : m < 2 ? m - 1 : 1
        for (let i = 0; i < SW; i++) {
          const w = FQ[i] / fc, w2 = w * w, nr = cL - cH * w2, ni = cB * w, dr = 1 - w2, di = kk * w
          arr[i] = Math.round(clamp(dy(10 * Math.log10(Math.max(1e-9, (nr * nr + ni * ni) / (dr * dr + di * di)))), -1, PH))
        }
      }
      const trace = (arr, c) => { const pts = []; for (let i = 0; i < SW; i++) pts.push([i, arr[i]]); s.path(pts, c) }
      const hz = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2) + ' KHZ' : f.toFixed(0) + ' HZ'
      const FACE = ['LOWPASS', 'BANDPASS', 'HIGHPASS', 'NOTCH'], AB = ['LP', 'BP', 'HP', 'NTC']
      const faceName = m => { const j = Math.min(2, Math.floor(m)), f = m - j; return f < 0.02 ? FACE[j] : f > 0.98 ? FACE[j + 1] : \`\${AB[j]}>\${AB[j + 1]} \${Math.round(f * 100)}\` }

      const F = { mo: 0, lo: 0, hi: 0, rq: 0, mm: 0 }
      let lastFrame = -1e9, grab = false, mgrab = false
      h.on('frame', d => { if (typeof d.mo !== 'number') return; F.mo = d.mo; F.lo = d.lo; F.hi = d.hi; F.rq = d.rq; F.mm = d.mm; lastFrame = performance.now() })
      h.on('power', on => { if (!on) lastFrame = -1e9 })

      // ---- gestures: drag the plot (relative, ⇧ fine), double-click restores; press / drag the face strip for MORPH
      const commit = ids => { for (const id of ids) h.set(id, h.get(id), true) }
      const reset = ids => e => { e.stopPropagation(); e.preventDefault(); for (const id of ids) h.set(id, h.param(id).default, true) }
      let c0 = 0, r0 = 0, x0 = 0, y0 = 0
      s.on({
        fine: true,
        down(x, y) { c0 = h.norm('cutoff'); r0 = h.get('res'); x0 = x; y0 = y; grab = true },
        move(x, y, e) {
          h.set('cutoff', h.fromNorm('cutoff', clamp(c0 + (x - x0) / (SW - 1), 0, 1)))
          h.set('res', clamp(r0 - (y - y0) / (PH - 14) * PRISM_RMAX, 0, PRISM_RMAX))
        },
        up() { grab = false; commit(['cutoff', 'res']) },
      })
      s.canvas.addEventListener('dblclick', reset(['cutoff', 'res']))
      const MX0 = 15, MX1 = ms.w - 16, mx = m => Math.round(MX0 + m / 3 * (MX1 - MX0))
      // MORPH strip: the rack's control contract (drag, magnetic faces, ⇧/⌘ fine, wheel, right-click, double-click);
      // a click without a drag jumps to the clicked face
      let msMoved = false
      h.control(ms.canvas, 'morph', { axis: 'x', snap: m => { const q = Math.round(m); return Math.abs(m - q) < 0.07 ? q : m },
        active: on => { mgrab = on; if (on) msMoved = false }, change: () => { msMoved = true } })
      ms.canvas.addEventListener('click', e => {
        if (msMoved) return
        const b = ms.canvas.getBoundingClientRect(), x = (e.clientX - b.left) * ms.canvas.offsetWidth / b.width / ms.scale
        let m = clamp((x - MX0) / (MX1 - MX0) * 3, 0, 3); const q = Math.round(m); if (Math.abs(m - q) < 0.07) m = q
        h.set('morph', m, true)
      })
      ms.canvas.style.cursor = 'ew-resize'

      const GLYPH = [
        [[0, 1], [6, 1], [11, 6]],
        [[0, 6], [5, 0], [6, 0], [11, 6]],
        [[0, 6], [5, 1], [11, 1]],
        [[0, 1], [3, 1], [5, 6], [6, 6], [8, 1], [11, 1]],
      ]

      k.tick(t => {
        const fc = h.get('cutoff'), res = h.get('res'), mor = h.get('morph')
        const live = h.powered && performance.now() - lastFrame < 500
        const lmo = live ? F.mo : 0, lrq = live ? F.rq : res, lmm = live ? F.mm : mor
        const fcl = clamp(fc * Math.pow(2, lmo), 5, 21600)
        const moved = live && (Math.abs(lmo) > 0.01 || Math.abs(lrq - res) > 0.004 || Math.abs(lmm - mor) > 0.004)
        const swing = live && F.hi - F.lo > 0.03
        const blink = Math.floor(t * 4) & 1

        // ---- analyser
        s.clear(P.void)
        const yb = ry(1) // above this line the loop sings on its own
        s.dither(0, 0, SW, yb, P.a0, 0.25)
        curve(setC, fc, kOf(res), mor)
        if (moved) curve(liveC, fcl, kOf(lrq), lmm)
        const top = moved ? liveC : setC
        for (let i = 0; i < SW; i++) { // dithered body under the sounding curve: denser just below the line
          const y = Math.max(0, top[i] + 1); if (y >= PH) continue
          const band = Math.min(5, PH - y)
          s.dither(i, y, 1, band, P.a2, 0.5)
          if (y + band < PH) s.dither(i, y + band, 1, PH - y - band, P.a1, 0.5)
        }
        // graticule: dB rows, decade columns, the self-oscillation limit
        for (const d of [24, 0, -24, -48]) {
          const y = Math.round(dy(d))
          for (let x = 0; x < SW; x += d === 0 ? 2 : 4) s.px(x, y, d === 0 ? P.dim : P.a1)
          const name = (d > 0 ? '+' : '') + d, ty = d === -48 ? y - 7 : y + 2
          s.rect(0, ty - 1, s.textW(name) + 2, 7, P.void); s.text(1, ty, name, P.dim)
        }
        for (let x = 1; x < SW; x += 3) s.px(x, yb, P.a2)
        s.rect(0, PH, SW, 1, P.a1)
        for (let d = 1; d <= 1000; d *= 10) for (let m = 1; m < 10; m++) {
          const f = 20 * d * m; if (f > 20000) break
          s.px(fx(f), PH - 1, m === 5 ? P.dim : P.a1)
        }
        for (const [f, name] of [[100, '100'], [1000, '1K'], [10000, '10K']]) {
          const x = fx(f)
          for (let y = 1; y < PH; y += 4) s.px(x, y, P.a1)
          s.text(x - (s.textW(name) >> 1), PH + 2, name, P.dim)
        }
        s.text(1, PH + 2, 'HZ', P.a2)
        // the territory the cutoff has been sweeping, on the axis
        if (swing) {
          const xa = fx(clamp(fc * Math.pow(2, F.lo), 20, 20000)), xb = fx(clamp(fc * Math.pow(2, F.hi), 20, 20000))
          s.rect(xa, PH, xb - xa + 1, 1, P.teal); s.rect(xa, PH - 2, 1, 3, P.teal); s.rect(xb, PH - 2, 1, 3, P.teal)
        }
        // set response (gold) and, when the patch is moving it, the live one (teal)
        const nx = fx(fc), ny = ry(res)
        for (let y = 0; y < PH; y += 2) s.px(nx, y, P.gold)
        trace(setC, P.gold)
        if (moved) {
          const gx = fx(clamp(fcl, 20, 20000)), gy = ry(lrq)
          trace(liveC, P.teal)
          for (let y = 1; y < PH; y += 2) s.px(gx, y, P.teal)
          s.box(gx - 2, gy - 2, 5, 5, P.teal)
        }
        if (lrq >= 1 && blink) s.box(nx - 4, ny - 4, 9, 9, P.lime)
        s.rect(nx - 2, ny - 2, 5, 5, P.black); s.box(nx - 2, ny - 2, 5, 5, grab ? P.white : P.gold); s.px(nx, ny, grab ? P.white : P.gold)
        const q = lrq >= 1 ? 'SELF-OSC' : 'Q ' + (1 / kOf(lrq)).toFixed(1)
        if (lrq < 1 || blink) s.text(SW - 2 - s.textW(q), 2, q, lrq >= 1 ? P.lime : P.ink)

        // ---- face strip: four responses lit by their share of the mix, gold pointer = MORPH, teal = live
        ms.clear(P.void)
        for (let j = 0; j < 4; j++) {
          const cx = mx(j), wgt = j === 3 ? clamp(lmm - 2, 0, 1) : clamp(1 - Math.abs(lmm - j), 0, 1)
          if (wgt > 0.02) ms.dither(cx - 15, 0, 31, 10, P.a1, 0.5 * wgt)
          ms.box(cx - 15, 0, 31, 10, wgt > 0.5 ? P.a3 : wgt > 0.02 ? P.a2 : P.a1)
          ms.text(cx - 13, 2, AB[j], wgt > 0.02 ? P.ink : P.dim)
          ms.path(GLYPH[j].map(([x, y]) => [cx + 1 + x, 1 + y]), wgt > 0.02 ? P.white : P.dim)
        }
        for (let j = 0; j <= 12; j++) ms.px(Math.round(MX0 + j / 12 * (MX1 - MX0)), ms.h - 1, j % 4 ? P.a1 : P.dim)
        const ptr = (x, c) => { for (let r = 0; r < 4; r++) ms.rect(x - r, 11 + r, 2 * r + 1, 1, c) }
        if (Math.abs(lmm - mor) > 0.004) ptr(mx(lmm), P.teal)
        ptr(mx(mor), mgrab ? P.white : P.gold)

        rFreq.set(hz(fcl)); rRes.set(lrq.toFixed(2)); rFace.set(faceName(lmm))
        ledOsc.set(lrq >= 1); ledCv.set(moved || swing)
        k.status(hz(fc))
      }, 20)
    },
  } },
}
`;export{t as default};
