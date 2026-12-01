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

// sin(2πp) for any p: odd Taylor polynomial on the reduced quarter wave, max error 6e-12 (−200 dB), ~3× faster than Math.sin
function psin(p) {
  p -= Math.floor(p)
  let u = p < 0.25 ? p : p < 0.75 ? 0.5 - p : p - 1
  u *= 6.283185307179586
  const u2 = u * u
  return u * (1 + u2 * (-1 / 6 + u2 * (1 / 120 + u2 * (-1 / 5040 + u2 * (1 / 362880 + u2 * (-1 / 39916800 + u2 * (1 / 6227020800 + u2 * (-1 / 1307674368000))))))))
}
// 15-tap equiripple half-band (2× → 1×): pass ±0.03 dB to 16 kHz, −49 dB from 32 kHz; odd taps scaled for exact unity DC
const HB_RAW = [-0.00951978574381023, 0.0306656237283766, -0.0827494466353008, 0.309851948556637]
const HB_S = 0.25 / HB_RAW.reduce((a, b) => a + b, 0)
const HB0 = HB_RAW[0] * HB_S, HB1 = HB_RAW[1] * HB_S, HB2 = HB_RAW[2] * HB_S, HB3 = HB_RAW[3] * HB_S

export default {
  id: 'complex', name: 'COMPLEX', category: 'source', hp: 12, chrome: 'none', poly: true, version: '1.2.0', author: 'hronir', art: '/skins/complex.webp',
  material: 'ice', accent: '#ff3f6c',
  description: 'West-coast complex oscillator: a modulation oscillator drives through-zero FM of the principal oscillator, followed by a sine wavefolder (timbre + symmetry). Buchla 259 lineage. Steer the fold field (x = timbre, y = symmetry); the two side strips are the principal and modulation pitch.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' }, { id: 'mvoct', name: 'MOD V/O', kind: 'pitch' },
    { id: 'index', name: 'INDEX', kind: 'cv' }, { id: 'timbre', name: 'TIMBRE', kind: 'cv' }, { id: 'sym', name: 'SYM', kind: 'cv' },
  ],
  outputs: [{ id: 'out', name: 'FOLD' }, { id: 'sine', name: 'SINE' }, { id: 'mod', name: 'MOD' }],
  params: [
    { id: 'pitch', name: 'PITCH', min: -4, max: 4, default: 0, unit: 'oct', size: 'l' },
    { id: 'mpitch', name: 'MOD', min: -4, max: 4, default: 1, unit: 'oct', size: 'l' },
    { id: 'lock', name: 'LOCK', min: 0, max: 1, default: 1, step: 1, widget: 'toggle' },
    { id: 'index', name: 'INDEX', min: 0, max: 1, default: 0.2 },
    { id: 'timbre', name: 'TIMBRE', min: 0, max: 1, default: 0.25 },
    { id: 'sym', name: 'SYM', min: -1, max: 1, default: 0 },
    { id: 'mshape', name: 'M.SHAPE', min: 0, max: 1, default: 0 },
  ],
  // The core (modulation osc → through-zero FM → folder) runs at 2× the sample rate and a 15-tap half-band (−49 dB from
  // 32 kHz) brings FOLD and SINE back down: FM sidebands and fold harmonics between 24 and 48 kHz no longer mirror into
  // the audio band. Sines are an odd polynomial (error < 1e-11, ~3× cheaper than Math.sin) and pitch → phase step is
  // only recomputed when a pitch moves: at steady pitch the 2× core costs what the old 1× did, ~1.4× under audio-rate pitch CV.
  live: { pitch: 'kp', mpitch: 'mo', index: 'xl', timbre: 'tl', sym: 'ol' },
  init(sr) { return { sr, mo: 0, xl: 0, tl: 0, ol: 0, pp: 0, mp: 0, fx: 0, fc: 1, kp: NaN, km: NaN, ip: 0, im: 0, a0: 0, a1: 0, a2: 0, b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, b5: 0, b6: 0, c0: 0, c1: 0, c2: 0, d0: 0, d1: 0, d2: 0, d3: 0, d4: 0, d5: 0, d6: 0 } },
  tick(i, o, p, s) {
    // pitch → half-sample phase steps, recomputed only when a pitch moved (Math.pow is the priciest thing here)
    const kp = p[0] + i[0], mo = p[1] + i[1], km = mo + (p[2] > 0.5 ? kp : 0)
    s.mo = mo // (kp is kept in s.kp below) MOD after its V/O, for the display
    if (kp !== s.kp) { s.kp = kp; s.ip = 130.8128 * Math.pow(2, kp) / s.sr }
    if (km !== s.km) { s.km = km; s.im = 130.8128 * Math.pow(2, km) / s.sr }
    const ip = s.ip, im = s.im
    const msh = p[6]
    let idx = p[3] + i[2] * 0.1
    idx = idx < 0 ? 0 : idx; s.xl = idx; idx *= 6
    let t = p[4] + i[3] * 0.1
    t = t < 0 ? 0 : t > 1.2 ? 1.2 : t
    const gain = 1 + t * 7, off = p[5] + i[4] * 0.2
    s.tl = t; s.ol = off // INDEX, TIMBRE, SYM after their CVs, for the display
    let pp = s.pp, mp = s.mp
    // half-sample 1
    let msin = psin(mp), mod0 = msin + (1 - 4 * Math.abs(mp - 0.5) - msin) * msh
    const sn0 = psin(pp)
    let x = sn0 * gain + off, dx = x - s.fx, c = psin(x * 0.25 + 0.25)
    // the fold y = sin(πx/2) with first-order antiderivative anti-aliasing: the output is the mean of the fold over the
    // segment the input swept since the last half-sample, F(x) = −cos(πx/2)·2/π (folding harmonics far above Nyquist cancel)
    const y0 = dx > 1e-4 || dx < -1e-4 ? 0.6366197723675814 * (s.fc - c) / dx : psin((x + s.fx) * 0.125)
    let fx = x, fc = c
    pp += ip * (1 + idx * mod0); pp -= Math.floor(pp)
    mp += im; mp -= Math.floor(mp)
    // half-sample 2
    msin = psin(mp)
    const mod1 = msin + (1 - 4 * Math.abs(mp - 0.5) - msin) * msh
    const sn1 = psin(pp)
    x = sn1 * gain + off; dx = x - fx; c = psin(x * 0.25 + 0.25)
    const y1 = dx > 1e-4 || dx < -1e-4 ? 0.6366197723675814 * (fc - c) / dx : psin((x + fx) * 0.125)
    s.fx = x; s.fc = c
    pp += ip * (1 + idx * mod1); s.pp = pp - Math.floor(pp)
    mp += im; s.mp = mp - Math.floor(mp)
    // half-band decimation: first half-samples a0..a2 (centre tap = the one 3 samples back), second ones b0..b6 + now
    o[0] = 5 * (0.5 * s.a2 + HB0 * (y1 + s.b6) + HB1 * (s.b0 + s.b5) + HB2 * (s.b1 + s.b4) + HB3 * (s.b2 + s.b3))
    o[1] = 5 * (0.5 * s.c2 + HB0 * (sn1 + s.d6) + HB1 * (s.d0 + s.d5) + HB2 * (s.d1 + s.d4) + HB3 * (s.d2 + s.d3))
    s.a2 = s.a1; s.a1 = s.a0; s.a0 = y0
    s.b6 = s.b5; s.b5 = s.b4; s.b4 = s.b3; s.b3 = s.b2; s.b2 = s.b1; s.b1 = s.b0; s.b0 = y1
    s.c2 = s.c1; s.c1 = s.c0; s.c0 = sn0
    s.d6 = s.d5; s.d5 = s.d4; s.d4 = s.d3; s.d3 = s.d2; s.d2 = s.d1; s.d1 = s.d0; s.d0 = sn1
    o[2] = 5 * mod0
  },

  // SVGA look: a bench pair. Top: a dual-trace scope, two principal periods wide — CH1 the folded output over its
  // unfolded sine, CH2 the modulation oscillator (drag sideways = MOD pitch, up/down = INDEX). Under it the folder's
  // transfer curve with the window the sine sweeps through: slide the window = SYM, pull an edge (or drag up/down) =
  // TIMBRE; the white dot is the operating point riding the curve.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round, W = h.width, G = id => h.get(id)
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      const sg = (v, d = 2) => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(d)
      const snapSemi = (o, e) => { if (e.shiftKey || e.metaKey || e.ctrlKey) return o; const st = o * 12, r = R(st); return Math.abs(st - r) < 0.12 ? r / 12 : o }
      const ratio = () => Math.pow(2, G('mpitch') - (G('lock') > 0.5 ? 0 : G('pitch'))), L = id => h.live(id)
      const ratioL = () => Math.pow(2, L('mpitch') - (G('lock') > 0.5 ? 0 : L('pitch'))) // drawn where the CVs have it
      k.frame({ sub: 'FM + FOLD' })
      const s = k.screen(8, 30, W - 16, 96)   // 110 × 46: scope
      const f = k.screen(8, 130, W - 16, 56)  // 110 × 26: fold transfer
      k.slider('pitch', 8, 192, 104, { label: 'PITCH', bipolar: true, format: v => sg(v) + ' OCT' })
      const semi = d => () => h.set('pitch', clamp((d > 0 ? Math.floor(G('pitch') * 12 + 1.001) : Math.ceil(G('pitch') * 12 - 1.001)) / 12, -4, 4), true)
      k.label(118, 193, 'SEMI', { size: 9 })
      k.button(118, 206, 21, 16, '-1', semi(-1)); k.button(141, 206, 21, 16, '+1', semi(1))
      k.label(170, 193, 'MOD>PITCH', { size: 9 })
      k.toggle('lock', 170, 206, 62, 16, 'LOCK')
      k.slider('mpitch', 8, 226, 108, { label: 'MOD', bipolar: true, format: v => sg(v) + ' OCT' })
      k.slider('index', 124, 226, 108, { label: 'FM INDEX', format: v => v.toFixed(2) })
      k.slider('timbre', 8, 260, 70, { label: 'TIMBRE', format: v => v.toFixed(2) })
      k.slider('sym', 85, 260, 70, { label: 'SYM', bipolar: true, format: v => sg(v) })
      k.slider('mshape', 162, 260, 70, { label: 'M.SHAPE', format: v => v < 0.02 ? 'SIN' : v > 0.98 ? 'TRI' : v.toFixed(2) })
      k.bay(6, 298, W - 12, 96)
      k.label(11, 316, 'IN', { size: 8 }); k.label(11, 360, 'OUT', { size: 8 })
      k.jackRow(['voct', 'mvoct', 'index', 'timbre', 'sym'].map(id => [id, 'in']), 22, 322, W - 28)
      k.jackRow(['out', 'sine', 'mod'].map(id => [id, 'out']), 22, 366, W - 28)

      // ---- scope: the same recurrence as tick(), two principal periods across the screen
      const SW = s.w, MID = 19, AMP = 10, MID2 = 38, AMP2 = 5
      const fold = new Float32Array(SW), sine = new Float32Array(SW), modu = new Float32Array(SW)
      let mph = 0, pph = 0, tPrev = 0, mode = ''
      const sim = () => {
        const r = ratioL(), idx = L('index'), t = L('timbre'), sym = L('sym'), sh = G('mshape')
        let pp = 0, m = mph
        const sub = 4, dt = 2 / (SW * sub)
        for (let i = 0; i < SW; i++) {
          let mod = 0
          for (let j = 0; j < sub; j++) {
            const msin = Math.sin(6.283185307 * m), mtri = 1 - 4 * Math.abs(m - 0.5); mod = msin + (mtri - msin) * sh
            pp += dt * (1 + idx * 6 * mod); pp -= Math.floor(pp)
            m += dt * r; m -= Math.floor(m)
          }
          const sn = Math.sin(6.283185307 * pp)
          sine[i] = sn; modu[i] = mod; fold[i] = Math.sin((sn * (1 + t * 7) + sym) * Math.PI * 0.5)
        }
      }
      const touched = new Set(), set = (id, v) => { h.set(id, v); touched.add(id) }
      const commit = () => { for (const id of touched) h.set(id, G(id), true); touched.clear() }
      let x0 = 0, y0 = 0, m0 = 0, i0 = 0, t0 = 0, s0 = 0, axis = 0
      s.on({
        cursor: 'move', fine: true,
        down(x, y) { mode = 'scope'; x0 = x; y0 = y; m0 = G('mpitch'); i0 = G('index'); axis = 0 },
        move(x, y, e) {
          const dx = x - x0, dy = y - y0, fine = 1 // ⇧/⌘ fine comes from the screen's fine coordinates
          if (!axis && Math.hypot(dx, dy) > 2) axis = Math.abs(dx) >= Math.abs(dy) ? 1 : 2
          if (axis === 1) set('mpitch', clamp(snapSemi(m0 + dx / 24 * fine, e), -4, 4))
          else if (axis === 2) set('index', clamp(i0 - dy / 30 * fine, 0, 1))
        },
        up() { mode = ''; commit() },
        dbl() { for (const id of ['mpitch', 'index']) h.set(id, h.param(id).default, true) },
      })

      // ---- transfer plot: input −9…+9 across the screen, out = sin(in·π/2)
      const FW = f.w, FMID = 17, FAMP = 7, U = 9
      const ux = u => R((u + U) / (2 * U) * (FW - 1)), xu = x => x / (FW - 1) * 2 * U - U
      const swing = () => 1 + G('timbre') * 7
      const curve = []; for (let x = 0; x < FW; x++) curve.push([x, R(FMID - Math.sin(xu(x) * Math.PI * 0.5) * FAMP)])
      f.on({
        cursor: 'crosshair', fine: true,
        down(x, y) {
          const a = swing(), c = G('sym'); x0 = x; y0 = y; t0 = G('timbre'); s0 = c
          mode = Math.abs(x - ux(c - a)) <= 2 || Math.abs(x - ux(c + a)) <= 2 ? 'edge' : 'slide'
        },
        move(x, y, e) {
          const fine = 1
          if (mode === 'edge') { set('timbre', clamp((Math.abs(xu(x) - G('sym')) - 1) / 7, 0, 1)); return }
          set('sym', clamp(s0 + (x - x0) / (FW - 1) * 2 * U * fine, -1, 1))
          const dy = y - y0, d = Math.abs(dy) > 2 ? dy - Math.sign(dy) * 2 : 0
          if (d || touched.has('timbre')) set('timbre', clamp(t0 - d / 18 * fine, 0, 1))
        },
        up() { mode = ''; commit() },
        dbl() { for (const id of ['timbre', 'sym']) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const dt = Math.min(0.1, t - tPrev); tPrev = t
        mph = (mph + dt * 0.21) % 1; pph = (pph + dt * 0.35) % 1
        sim()
        const scope = mode === 'scope', shaping = mode === 'edge' || mode === 'slide'
        s.clear(P.void)
        // graticule: two lanes
        for (let x = 4; x < SW; x += 10) { for (let y = MID - 8; y <= MID + 8; y += 4) s.px(x, y, P.a0); s.rect(x, MID - 1, 1, 3, P.a1) }
        for (let x = 0; x < SW; x += 2) { s.px(x, MID, P.a1); s.px(x, MID2, P.a0) }
        for (let x = 1; x < SW; x += 4) s.px(x, 31, P.a1)
        // CH1: the unfolded sine under the folded output; CH2: the modulation oscillator
        const tr = (arr, mid, amp) => { const a = []; for (let i = 0; i < SW; i++) a.push([i, R(mid - arr[i] * amp)]); return a }
        s.path(tr(sine, MID, AMP), P.a1)
        s.path(tr(fold, MID, AMP), shaping ? P.gold : P.a3)
        s.path(tr(modu, MID2, AMP2), scope && axis === 1 ? P.gold : P.ink)
        const r = ratio(), rt = 'MOD ' + r.toFixed(r < 10 ? 2 : 1) + ':1'
        s.text(1, 1, 'FOLD', P.a3)
        s.text(26, 1, 'IDX ' + G('index').toFixed(2), scope && axis === 2 ? P.gold : P.dim)
        s.text(SW - 1 - s.textW(rt), 1, rt, scope && axis === 1 ? P.gold : P.ink)

        // ---- transfer
        const a = 1 + L('timbre') * 7, c = L('sym'), xa = ux(c - a), xb = ux(c + a), wc = shaping ? P.gold : P.a3, a0 = swing(), c0 = G('sym')
        f.clear(P.void)
        f.dither(Math.max(0, xa), 8, Math.min(FW - 1, xb) - Math.max(0, xa) + 1, f.h - 8, P.a0, 0.5)
        for (let x = 0; x < FW; x += 2) f.px(x, FMID, P.a1)
        for (let u = -8; u <= 8; u += 2) f.rect(ux(u), FMID - 1, 1, 3, u ? P.a1 : P.dim)
        f.path(curve, P.a1)
        f.path(curve.filter(([x]) => x >= xa && x <= xb), P.a3)
        for (const x of [xa, xb]) if (x >= 0 && x < FW) { for (let y = 8; y < f.h; y += 2) f.px(x, y, wc); f.rect(x - 1, 8, 3, 3, wc) }
        const cx = ux(c); f.rect(cx, f.h - 3, 1, 3, wc); f.rect(cx - 1, f.h - 1, 3, 1, wc)
        if (Math.abs(ux(c0 - a0) - xa) > 1 || Math.abs(ux(c0 + a0) - xb) > 1) for (const x of [ux(c0 - a0), ux(c0 + a0)]) if (x >= 0 && x < FW) f.box(x - 1, 8, 3, 3, P.dim) // where the knobs are set
        // the operating point: where the principal sine is on the curve right now
        const u = Math.sin(6.283185307 * pph) * a + c, px = ux(u), py = R(FMID - Math.sin(u * Math.PI * 0.5) * FAMP)
        f.rect(px - 1, py - 1, 3, 3, P.white)
        let folds = 0; for (let m = -9; m <= 9; m += 2) if (m > c - a && m < c + a) folds++
        f.text(1, 1, 'TMB ' + G('timbre').toFixed(2), shaping ? P.gold : P.ink)
        const ft = 'FOLDS ' + folds; f.text(R((FW - f.textW(ft)) / 2), 1, ft, P.dim)
        const st = 'SYM ' + sg(c0); f.text(FW - 1 - f.textW(st), 1, st, shaping ? P.gold : P.ink)

        const m = R(60 + G('pitch') * 12)
        k.status(NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1) + ' · ' + r.toFixed(2) + ':1')
      }, 20)
    },
  } },

  // "fold field": the folded wave on top, a map of fold density below it (x = TIMBRE, y = SYM), pitch strips either side
  ui(root, h) {
    const k = kit(root, h), { W, A, set, say, clamp } = k, ac = h.accent
    const WX = 10, WY = 46, WW = W - 20, WH = 60
    const FX = 44, FY = 118, FW = W - 88, FH = 116
    const STW = 22, PX = 12, MX = W - 12 - STW
    const N = 220, fold = new Float32Array(N), sine = new Float32Array(N)
    let mph = 0
    const ratio = () => Math.pow(2, h.get('mpitch') - (h.get('lock') > 0.5 ? 0 : h.get('pitch')))
    const ratioL = () => Math.pow(2, h.live('mpitch') - (h.get('lock') > 0.5 ? 0 : h.live('pitch'))) // drawn where the CVs have it
    const tx = t => FX + t * FW, sy = s => FY + (1 - (s + 1) / 2) * FH
    const oy = v => FY + FH - (v + 4) / 8 * FH

    ;['voct', 'mvoct', 'index', 'timbre', 'sym'].forEach((id, i) => k.place(id, 'in', 28 + i * 46, 300))
    ;['out', 'sine', 'mod'].forEach((id, i) => k.place(id, 'out', 48 + i * 72, 364))

    const field = { cursor: 'crosshair', reset: ['timbre', 'sym'], fine: true,
      hit: (x, y) => x > FX && x < FX + FW && y > FY && y < FY + FH,
      start(x, y) {
        const go = (qx, qy) => {
          set('timbre', clamp((qx - FX) / FW, 0, 1)); set('sym', clamp(1 - 2 * (qy - FY) / FH, -1, 1))
          say(\`TIMBRE \${h.get('timbre').toFixed(2)} · SYM \${k.sgn(h.get('sym'))}\`, tx(h.get('timbre')), sy(h.get('sym')) - 22)
        }
        go(x, y); return { move: go }
      } }
    k.zones.push(field)
    // the field's captions are controls on the rack's contract (drag, wheel, double-click, right-click to type):
    // 'TIMBRE ▸' (bottom right, drag sideways) = TIMBRE, '▴ SYM' (top left, drag up/down) = SYM
    h.control(k.cv, 'timbre', { axis: 'x', readout: true, hit: (x, y) => x > FX + FW - 46 && x < FX + FW && y > FY + FH - 12 && y < FY + FH })
    h.control(k.cv, 'sym', { readout: true, snap: v => Math.abs(v) < 0.04 ? 0 : v, hit: (x, y) => x > FX && x < FX + 32 && y > FY && y < FY + 13 })
    const strip = (x0, id, label) => {
      const z = { cursor: 'ns-resize', label, x0, id,
        hit: (x, y) => x > x0 - 3 && x < x0 + STW + 3 && y > FY - 2 && y < FY + FH + 2,
        start() {} } // the rack's control contract (h.control) owns the gesture; the zone only lights the strip
      const tell = () => { const r = ratio(), lockedMod = id === 'mpitch' && h.get('lock') > 0.5
        say(lockedMod ? \`MOD ×\${r.toFixed(3)}\` : \`\${label} \${k.noteStr(h.get(id))} · ×\${r.toFixed(2)}\`, x0 + STW / 2, oy(h.get(id)) - 18) }
      h.control(k.cv, id, { hit: z.hit, snap: k.snapSemi, active: on => { z.on = on; if (on) tell() }, change: tell })
      k.zones.push(z); return z
    }
    const sP = strip(PX, 'pitch', 'PITCH'), sM = strip(MX, 'mpitch', 'MOD')
    const dial = { cursor: 'ns-resize', hit: (x, y) => x > 8 && x < 76 && y > 242 && y < 274, start() {} }
    h.control(k.cv, 'index', { axis: 'x', hit: dial.hit, active: on => { dial.on = on; if (on) say('INDEX ' + h.get('index').toFixed(2), 26, 238) }, change: v => say('INDEX ' + v.toFixed(2), 26, 238) })
    k.zones.push(dial)
    const lockZ = { cursor: 'pointer', reset: ['lock'],
      hit: (x, y) => x > 188 && x < 232 && y > 242 && y < 274,
      start() { set('lock', h.get('lock') > 0.5 ? 0 : 1); say(h.get('lock') > 0.5 ? 'MOD TRACKS PITCH' : 'MOD FREE', 200, 238) } }
    k.zones.push(lockZ)
    const shape = k.slim(92, 262, 80, 'mshape', 'M.SHAPE', v => v < 0.02 ? 'SIN' : v > 0.98 ? 'TRI' : v.toFixed(2))

    function bg(c) {
      k.slab(c, 'COMPLEX', 'PRINCIPAL ⟷ MODULATION · FOLD')
      k.screen(c, WX, WY, WW, WH)
      c.save(); k.rr(c, WX, WY, WW, WH, 7); c.clip(); k.artBand(c, 0, 0.2, WX, WY - 6, WW, WH + 12, 0.35); c.restore() // folded ribbons behind the fold
      c.strokeStyle = A(ac, 0.18); c.lineWidth = 1; c.beginPath(); c.moveTo(WX + 4, WY + WH / 2 + 0.5); c.lineTo(WX + WW - 4, WY + WH / 2 + 0.5); c.stroke()
      // the fold field: luminance = number of fold peaks the sine sweeps through at (timbre, sym)
      k.screen(c, FX, FY, FW, FH)
      c.save(); k.rr(c, FX, FY, FW, FH, 7); c.clip()
      k.artBand(c, 0.72, 1, FX - 10, FY + FH - 56, FW + 20, 60, 0.3)
      const cs = 4
      for (let y = FY; y < FY + FH; y += cs) for (let x = FX; x < FX + FW; x += cs) {
        const t = (x + cs / 2 - FX) / FW, s = 1 - 2 * (y + cs / 2 - FY) / FH, a = 1 + 7 * t
        let n = 0; for (let m = -9; m <= 9; m += 2) if (m > s - a && m < s + a) n++
        c.fillStyle = A(ac, 0.03 + n * 0.034); c.fillRect(x, y, cs - 0.6, cs - 0.6)
      }
      // iso-fold lines: where the swing s ± (1 + 7t) crosses an odd integer
      c.strokeStyle = A(ac, 0.35); c.lineWidth = 1
      for (let m = -9; m <= 9; m += 2) for (const sg of [1, -1]) {
        c.beginPath(); for (let i = 0; i <= 1; i++) { const t = i, s = sg > 0 ? m - 1 - 7 * t : m + 1 + 7 * t; i ? c.lineTo(tx(t), sy(s)) : c.moveTo(tx(t), sy(s)) } c.stroke()
      }
      c.restore()
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff70'; c.textAlign = 'right'; c.fillText('TIMBRE ▸', FX + FW - 4, FY + FH - 4)
      c.textAlign = 'left'; c.fillText('▴ SYM', FX + 4, FY + 9)
      // pitch strips
      for (const [x, l] of [[PX, 'PITCH'], [MX, 'MOD']]) {
        k.rr(c, x, FY, STW, FH, 5); c.fillStyle = '#02040699'; c.fill(); c.strokeStyle = '#ffffff1e'; c.stroke()
        for (let o = -4; o <= 4; o++) { c.fillStyle = o === 0 ? A(ac, 0.6) : '#ffffff30'; c.fillRect(x + 3, Math.round(oy(o)), o % 2 ? 4 : 7, 1); c.fillRect(x + STW - (o % 2 ? 7 : 10), Math.round(oy(o)), o % 2 ? 4 : 7, 1) }
        c.fillStyle = '#ffffff80'; c.textAlign = 'center'; c.fillText(l, x + STW / 2, FY - 4)
      }
      c.textAlign = 'left'
      k.plate(c, 8, 278, W - 16, 42, 'IN')
      k.plate(c, 8, 324, W - 16, 70, 'OUT', true)
    }
    function sim() {
      const r = ratioL(), idx = h.live('index'), t = h.live('timbre'), sym = h.live('sym'), sh = h.get('mshape')
      let pp = 0, m = mph
      const sub = 4, dt = 2 / (N * sub) // two principal periods across the screen
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < sub; j++) {
          const msin = Math.sin(6.283185307 * m), mtri = 1 - 4 * Math.abs(m - 0.5), mod = msin + (mtri - msin) * sh
          pp += dt * (1 + idx * 6 * mod); pp -= Math.floor(pp)
          m += dt * r; m -= Math.floor(m)
        }
        const sn = Math.sin(6.283185307 * pp)
        sine[i] = sn; fold[i] = Math.sin((sn * (1 + t * 7) + sym) * Math.PI * 0.5)
      }
    }
    function line(c, arr, y0, amp, col, lw) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath()
      for (let i = 0; i < N; i++) { const x = WX + i / (N - 1) * WW, y = y0 - arr[i] * amp; i ? c.lineTo(x, y) : c.moveTo(x, y) }
      c.stroke()
    }
    function vstrip(c, z) {
      const v = h.live(z.id), y = oy(v), y0 = oy(0), ys = oy(h.get(z.id)), hot = k.isOn(z)
      if (Math.abs(ys - y) > 1) { c.strokeStyle = '#ffffff70'; c.lineWidth = 1; c.strokeRect(z.x0 + 1.5, ys - 1.5, STW - 3, 3) } // where the strip is set
      c.fillStyle = A(ac, hot ? 0.4 : 0.25); c.fillRect(z.x0 + 8, Math.min(y, y0), STW - 16, Math.abs(y - y0))
      c.shadowColor = ac; c.shadowBlur = hot ? 10 : 5; c.fillStyle = hot ? '#fff' : ac; c.fillRect(z.x0 + 1, y - 1.5, STW - 2, 3); c.shadowBlur = 0
    }
    function draw(c, dt) {
      mph = (mph + dt * 0.21) % 1
      sim()
      const y0 = WY + WH / 2, amp = WH * 0.4
      c.save(); c.beginPath(); c.rect(WX + 1, WY + 1, WW - 2, WH - 2); c.clip(); c.lineJoin = 'round'
      line(c, sine, y0, amp, '#ffffff26', 1)
      line(c, fold, y0, amp, A(ac, 0.16), 5); line(c, fold, y0, amp, A(ac, 0.6), 2); line(c, fold, y0, amp, '#ffe3ea', 1)
      c.restore()
      k.glass(c, WX, WY, WW, WH)
      // field puck with its INDEX ring
      const px = tx(clamp(h.live('timbre'), 0, 1)), py = sy(clamp(h.live('sym'), -1, 1)), idx = h.live('index'), idx0 = h.get('index'), hot = k.isOn(field)
      const px0 = tx(h.get('timbre')), py0 = sy(h.get('sym'))
      if (Math.abs(px - px0) > 2 || Math.abs(py - py0) > 2) { c.strokeStyle = '#ffffff70'; c.lineWidth = 1; c.beginPath(); c.arc(px0, py0, 4, 0, 6.2832); c.stroke() } // where the puck is set
      c.save(); k.rr(c, FX, FY, FW, FH, 7); c.clip()
      c.strokeStyle = A(ac, 0.25); c.lineWidth = 1; c.beginPath(); c.moveTo(px + 0.5, FY); c.lineTo(px + 0.5, FY + FH); c.moveTo(FX, py + 0.5); c.lineTo(FX + FW, py + 0.5); c.stroke()
      c.restore()
      c.strokeStyle = '#ffffff22'; c.lineWidth = 2.5; c.beginPath(); c.arc(px, py, 13, 0, 6.2832); c.stroke()
      c.strokeStyle = A(ac, 0.95); c.beginPath(); c.arc(px, py, 13, -Math.PI / 2, -Math.PI / 2 + Math.max(0.02, idx) * 6.2832); c.stroke()
      const orb = c.createRadialGradient(px - 2, py - 2, 0.5, px, py, 8)
      orb.addColorStop(0, '#fff'); orb.addColorStop(0.4, ac); orb.addColorStop(1, '#1a0207')
      c.shadowColor = ac; c.shadowBlur = hot ? 14 : 8; c.fillStyle = orb; c.beginPath(); c.arc(px, py, hot ? 7 : 6, 0, 6.2832); c.fill(); c.shadowBlur = 0
      k.glass(c, FX, FY, FW, FH)
      vstrip(c, sP); vstrip(c, sM)
      // header readout: principal note + mod ratio
      const [nn] = k.note(h.get('pitch'))
      c.textAlign = 'right'; c.font = '24px VT323, monospace'; c.fillStyle = ac; c.shadowColor = ac; c.shadowBlur = 8; c.fillText(nn, W - 14, 30); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'; c.fillText('MOD ×' + ratio().toFixed(2), W - 14, 39)
      c.textAlign = 'left'; c.fillStyle = '#ffffff70'; c.fillText('FOLD', WX + 5, WY + 9)
      // INDEX dial
      const dh = k.isOn(dial)
      c.strokeStyle = '#ffffff22'; c.lineWidth = 3; c.beginPath(); c.arc(24, 258, 10, Math.PI * 0.75, Math.PI * 2.25); c.stroke()
      c.strokeStyle = dh ? '#fff' : ac; c.shadowColor = ac; c.shadowBlur = dh ? 10 : 4
      c.beginPath(); c.arc(24, 258, 10, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * Math.min(1, idx)) + 0.001); c.stroke(); c.shadowBlur = 0
      c.fillStyle = dh ? '#fff' : '#ffffff80'; c.font = '6px Silkscreen, monospace'; c.fillText('INDEX', 40, 256)
      if (Math.abs(idx - idx0) > 0.01) { const a = Math.PI * (0.75 + 1.5 * Math.min(1, idx0)); c.fillStyle = '#ffffffaa'; c.fillRect(24 + Math.cos(a) * 10 - 1, 258 + Math.sin(a) * 10 - 1, 2, 2) } // INDEX as set
      c.fillStyle = ac; c.fillText(idx0.toFixed(2), 40, 265)
      shape(c)
      // LOCK: a chain link, closed when the modulation oscillator tracks the principal pitch
      const on = h.get('lock') > 0.5, lh = k.isOn(lockZ)
      c.strokeStyle = on ? ac : '#ffffff55'; c.lineWidth = 1.6; c.shadowColor = ac; c.shadowBlur = on ? 6 : 0
      k.rr(c, 196, 250, 14, 8, 4); c.stroke(); k.rr(c, on ? 205 : 210, 250, 14, 8, 4); c.stroke(); c.shadowBlur = 0
      c.fillStyle = lh ? '#fff' : on ? ac : '#ffffff70'; c.textAlign = 'center'; c.fillText(on ? 'LOCK' : 'FREE', 211, 270); c.textAlign = 'left'
      // output glyphs
      const t = h.live('timbre'), sym = h.live('sym'), sh = h.get('mshape')
      const gl = [u => Math.sin((Math.sin(6.2832 * u) * (1 + t * 7) + sym) * Math.PI * 0.5), u => Math.sin(6.2832 * u),
        u => { const s = Math.sin(6.2832 * u), tr = 1 - 4 * Math.abs(u - 0.5); return s + (tr - s) * sh }]
      for (let i = 0; i < 3; i++) {
        const x = 48 + i * 72
        k.rr(c, x - 17, 330, 34, 14, 4); c.fillStyle = i ? '#ffffff08' : A(ac, 0.14); c.fill(); c.strokeStyle = i ? '#ffffff1a' : A(ac, 0.6); c.lineWidth = 1; c.stroke()
        k.glyph(c, x - 13, 332, 26, 10, gl[i], i ? '#ffffff90' : '#fff', 1.1)
      }
    }
    return k.run(bg, draw)
  },
}
`;export{t as default};
