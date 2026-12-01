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
      const xl = x + clamp(norm(id, h.live(id)), 0, 1) * w // where a CV has the param
      if (Math.abs(xl - xv) > 1) { c.fillStyle = '#ff7a1a'; c.fillRect(Math.round(xl) - 1, y - 3, 2, 8) }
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

// VOX — a formant filter laid out as a phonetician's vowel chart. Five parallel zero-delay band-passes (alternating polarity,
// so neighbours add between their peaks instead of cancelling) take their frequency, gain and bandwidth from a 3 × 3 grid of
// vowels, bilinearly interpolated: x runs front → back, y runs open → close, exactly as the tongue does.
//   y = 1   I  Ü  U
//   y = ½   E  Ö  O
//   y = 0   Ä  A  Å
// Per vowel: five formants × [Hz, dB, bandwidth Hz]. Gains are voiced for a sawtooth (which already falls 6 dB/oct).
const VOX_NAMES = ['Ä', 'A', 'Å', 'E', 'Ö', 'O', 'I', 'Ü', 'U']
const VOX_MAIN = [0, 1, 0, 1, 0, 1, 1, 0, 1]
const VOX_DATA = [
  /* Ä */ [680, 0, 85, 1700, -4, 90, 2450, -8, 110, 3300, -12, 130, 3650, -18, 140],
  /* A */ [730, 0, 85, 1150, -3, 90, 2500, -9, 120, 3100, -12, 130, 3500, -18, 140],
  /* Å */ [600, 0, 75, 900, -3, 85, 2450, -12, 105, 3000, -14, 125, 3400, -21, 135],
  /* E */ [400, 0, 60, 1900, -5, 85, 2550, -8, 105, 3300, -12, 125, 3650, -18, 135],
  /* Ö */ [440, 0, 60, 1450, -6, 85, 2350, -10, 105, 3200, -13, 125, 3600, -19, 135],
  /* O */ [480, 0, 55, 820, -4, 80, 2500, -14, 100, 3000, -14, 120, 3400, -22, 130],
  /* I */ [280, 0, 45, 2250, -6, 90, 2900, -8, 110, 3350, -12, 130, 3700, -18, 140],
  /* Ü */ [280, 0, 45, 1700, -7, 85, 2150, -9, 100, 3200, -14, 120, 3600, -20, 130],
  /* U */ [310, 0, 45, 700, -8, 65, 2300, -18, 100, 3000, -16, 120, 3400, -24, 130],
]
// packed per vowel as [f1..f5, amp1..amp5, bw1..bw5]
const VOX_T = new Float64Array(9 * 15)
for (let v = 0; v < 9; v++) for (let n = 0; n < 5; n++) {
  VOX_T[v * 15 + n] = VOX_DATA[v][n * 3]
  VOX_T[v * 15 + 5 + n] = Math.pow(10, VOX_DATA[v][n * 3 + 1] / 20)
  VOX_T[v * 15 + 10 + n] = VOX_DATA[v][n * 3 + 2]
}
/** bilinear read of the chart at (x, y) ∈ [0,1]² → out[0..4] Hz, out[5..9] linear gain, out[10..14] bandwidth Hz */
function voxAt(x, y, out) {
  const cx = x * 2, cy = y * 2, ix = cx >= 1 ? 1 : 0, iy = cy >= 1 ? 1 : 0, fx = cx - ix, fy = cy - iy
  const a = (iy * 3 + ix) * 15, b = a + 15, c = a + 45, d = c + 15
  const wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, wd = fx * fy
  for (let n = 0; n < 15; n++) out[n] = wa * VOX_T[a + n] + wb * VOX_T[b + n] + wc * VOX_T[c + n] + wd * VOX_T[d + n]
}
const voxQ = res => Math.pow(2, 2 - 4 * res) // bandwidth multiplier: 4× (a murmur) … ¼× (a whistle)
const VOX_GAIN = 4

export default {
  id: 'vox', name: 'VOX', category: 'filter', hp: 14, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir',
  material: 'graphite', accent: '#ff6fb5',
  description: 'Formant / vowel filter: five parallel resonant band-passes interpolated across a 2-D vowel chart (x = front → back, y = open → close; A at x 0.5 y 0, E at 0 / 0.5, I at 0 / 1, O at 1 / 0.5, U at 1 / 1). SIZE shifts all formants (− giant, + child); the SHIFT input does the same at 1V/oct × TRACK so formants can follow pitch. RES narrows the formants, BREATH adds aspiration noise that follows the input level. Feed it a saw or pulse. X and Y inputs move the puck 0.1 per volt.',
  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'x', name: 'X', kind: 'cv' },
    { id: 'y', name: 'Y', kind: 'cv' },
    { id: 'shift', name: 'SHIFT', kind: 'pitch' },
  ],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'x', name: 'FRONT·BACK', min: 0, max: 1, default: 0.5 },
    { id: 'y', name: 'OPEN·CLOSE', min: 0, max: 1, default: 0 },
    { id: 'size', name: 'SIZE', min: -1, max: 1, default: 0, unit: 'oct' },
    { id: 'res', name: 'RES', min: 0, max: 1, default: 0.5 },
    { id: 'breath', name: 'BREATH', min: 0, max: 1, default: 0 },
    { id: 'track', name: 'TRACK', min: 0, max: 1, default: 1 },
  ],
  publish: ['xm', 'ym', 'sm', 'env'],
  live: { x: 'xm', y: 'ym', size: 'sm' }, // the same fields, in the params' units: kit sliders mark them
  init(sr, p, voice) {
    return { sr, v: new Float64Array(15), z1: new Float64Array(5), z2: new Float64Array(5), env: 0, rel: Math.exp(-1 / (0.02 * sr)),
      rng: 0x51a7c3d1 + voice * 104729 | 0, res: -1, q: 1, xm: 0, ym: 0, sm: 0, dn: 1e-20 }
  },
  tick(i, o, p, s) {
    let x = p[0] + i[1] * 0.1, y = p[1] + i[2] * 0.1
    x = x < 0 ? 0 : x > 1 ? 1 : x; y = y < 0 ? 0 : y > 1 ? 1 : y
    let sh = p[2] + i[3] * p[5]
    sh = sh < -4 ? -4 : sh > 4 ? 4 : sh
    s.xm = x; s.ym = y; s.sm = sh
    const v = s.v, z1 = s.z1, z2 = s.z2
    voxAt(x, y, v)
    const mul = Math.pow(2, sh), top = s.sr * 0.45, w = 3.14159265359 / s.sr
    if (p[3] !== s.res) { s.res = p[3]; s.q = voxQ(p[3]) }
    const q = s.q
    // breath: aspiration noise riding on the input's own envelope
    const mag = i[0] < 0 ? -i[0] : i[0]
    s.env = mag > s.env ? mag : s.env > 1e-9 ? s.env * s.rel : 0
    s.rng = Math.imul(s.rng, 1664525) + 1013904223 | 0
    s.dn = -s.dn // ±1e-20: the resonators never decay into denormals
    const ex = i[0] * (1 - 0.6 * p[4]) + p[4] * s.env * s.rng * 9.3e-10 + s.dn
    let sum = 0, sign = 1
    for (let n = 0; n < 5; n++) {
      let f = v[n] * mul
      f = f < 20 ? 20 : f > top ? top : f
      const g = Math.tan(w * f)
      let k = v[10 + n] * q / v[n]
      k = k > 2 ? 2 : k
      const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, v3 = ex - z2[n]
      const v1 = a1 * z1[n] + a2 * v3, v2 = z2[n] + a2 * z1[n] + g * a2 * v3
      z1[n] = 2 * v1 - z1[n]; z2[n] = 2 * v2 - z2[n]
      sum += sign * v[5 + n] * k * v1 // k·bp: unity gain at the formant's centre
      sign = -sign
    }
    sum *= VOX_GAIN
    const a = sum < 0 ? -sum : sum
    o[0] = a <= 6 ? sum : (sum < 0 ? -1 : 1) * (6 + 4 * Math.tanh((a - 6) * 0.25))
  },

  // the chart is the control: drag the puck between vowels; the spectrum below it can be dragged too (sideways = SIZE, up = RES)
  ui(root, h) {
    const k = kit(root, h), { W, A, set, say, norm, denorm, clamp } = k, ac = h.accent
    const PX = 10, PY = 46, PW = W - 20, PH = 150, MXP = 26, MYP = 22
    const px = x => PX + MXP + x * (PW - 2 * MXP), py = y => PY + PH - MYP - y * (PH - 2 * MYP)
    const QX = 10, QY = 202, QW = W - 20, QH = 60
    const F0 = 100, F1 = 10000, LG = Math.log(F1 / F0), fx = f => QX + Math.log(f / F0) / LG * QW
    const DT = 8, DB = -40, dy = db => QY + (DT - db) / (DT - DB) * QH
    const N = 140, FQ = new Float32Array(N + 1); for (let i = 0; i <= N; i++) FQ[i] = F0 * Math.exp(i / N * LG)
    const cur = new Float32Array(N + 1), par = new Float32Array(N + 1), fv = new Float64Array(15), wts = new Float64Array(9)
    // |Σ ± amp · k·s / (s² + k·s + 1)| with s = jf/fn: the same sum the DSP makes
    const fill = (arr, x, y, sh, res) => {
      voxAt(x, y, fv); const mul = Math.pow(2, sh), q = voxQ(res)
      for (let i = 0; i <= N; i++) {
        let re = 0, im = 0, sg = 1
        for (let n = 0; n < 5; n++) {
          const w = FQ[i] / (fv[n] * mul), kk = Math.min(2, fv[10 + n] * q / fv[n]), dr = 1 - w * w, di = kk * w, d = dr * dr + di * di, am = sg * fv[5 + n] * kk * w
          re += am * di / d; im += am * dr / d; sg = -sg
        }
        arr[i] = 10 * Math.log10(Math.max(1e-9, re * re + im * im))
      }
    }
    const trace = (c, arr) => { c.beginPath(); for (let i = 0; i <= N; i++) { const yy = clamp(dy(arr[i]), QY - 10, QY + QH + 4); i ? c.lineTo(QX + i / N * QW, yy) : c.moveTo(QX, yy) } }
    const weights = (x, y) => {
      const cx = x * 2, cy = y * 2, ix = cx >= 1 ? 1 : 0, iy = cy >= 1 ? 1 : 0, gx = cx - ix, gy = cy - iy, a = iy * 3 + ix
      wts.fill(0); wts[a] = (1 - gx) * (1 - gy); wts[a + 1] = gx * (1 - gy); wts[a + 3] = (1 - gx) * gy; wts[a + 4] = gx * gy
    }
    const F = { xm: 0, ym: 0, sm: 0, env: 0 }, L = { x: h.get('x'), y: h.get('y'), s: h.get('size'), env: 0 }
    const TR = 28, trX = new Float32Array(TR), trY = new Float32Array(TR); let trN = 0, trAcc = 0
    let t = 0, lastFrame = -1e9
    h.on('frame', d => { if (typeof d.xm !== 'number') return; F.xm = d.xm; F.ym = d.ym; F.sm = d.sm; F.env = d.env; lastFrame = t })

    ;['in', 'x', 'y', 'shift'].forEach((id, j) => k.place(id, 'in', 42 + j * 48, 362))
    k.place('out', 'out', 244, 362)

    // the axis captions are controls on the rack's contract: '◂ FRONT … BACK ▸' (bottom edge of the map) = X, dragged
    // along it; 'OPEN ── CLOSE' (left edge) = Y, dragged up/down; wheel, double-click and right-click to type as everywhere
    h.control(k.cv, 'x', { axis: 'x', readout: true, hit: (x, y) => x > PX && x < PX + PW && y > PY + PH - 13 && y < PY + PH })
    h.control(k.cv, 'y', { readout: true, hit: (x, y) => x > PX && x < PX + 15 && y > PY + 10 && y < PY + PH - 13 })
    const pad = { cursor: 'move', reset: ['x', 'y'], fine: true,
      hit: (x, y) => x > PX && x < PX + PW && y > PY && y < PY + PH,
      start(x0, y0) {
        // grab the puck if you are on it, otherwise it comes to the pointer
        const near = Math.hypot(x0 - px(h.get('x')), y0 - py(h.get('y'))) < 14, ox = near ? px(h.get('x')) - x0 : 0, oy = near ? py(h.get('y')) - y0 : 0
        const go = (qx, qy) => {
          set('x', (qx + ox - PX - MXP) / (PW - 2 * MXP)); set('y', (PY + PH - MYP - qy - oy) / (PH - 2 * MYP))
          weights(h.get('x'), h.get('y')); let b = 0; for (let j = 1; j < 9; j++) if (wts[j] > wts[b]) b = j
          say(\`\${VOX_NAMES[b]} \${Math.round(wts[b] * 100)}%\`, px(h.get('x')), py(h.get('y')) - 20)
        }
        go(x0, y0)
        return { move(qx, qy) { go(qx, qy) } }
      } }
    k.zones.push(pad)
    const sizeStr = v => Math.abs(v) < 0.005 ? 'HUMAN' : (v < 0 ? 'GIANT ' : 'CHILD ') + k.sgn(v)
    const spec = { cursor: 'move', reset: ['size', 'res'], fine: true,
      hit: (x, y) => x > QX && x < QX + QW && y > QY && y < QY + QH,
      start(x0, y0) {
        const s0 = h.get('size'), r0 = h.get('res')
        return { move(qx, qy, e) {
          set('size', s0 + (qx - x0) / QW * Math.log2(F1 / F0)); set('res', r0 - (qy - y0) / 90)
          say(\`\${sizeStr(h.get('size'))} · RES \${h.get('res').toFixed(2)}\`, qx, QY - 8)
        } }
      } }
    k.zones.push(spec)
    const rails = [
      k.slim(16, 286, 112, 'size', 'SIZE', sizeStr, { bip: true }),
      k.slim(152, 286, 112, 'res', 'RESONANCE', v => v.toFixed(2)),
      k.slim(16, 312, 112, 'breath', 'BREATH', v => Math.round(v * 100) + '%'),
      k.slim(152, 312, 112, 'track', 'SHIFT TRACK', v => v.toFixed(2) + ' V/O'),
    ]

    function bg(c) {
      k.slab(c, 'VOX', 'VOX·Ø5 ▸ A BORROWED THROAT')
      k.screen(c, PX, PY, PW, PH)
      // the chart: a 3 × 3 lattice, dotted
      c.strokeStyle = A(ac, 0.2); c.lineWidth = 1; c.setLineDash([1, 3])
      for (let j = 0; j < 3; j++) {
        c.beginPath(); c.moveTo(px(j / 2) + 0.5, py(1) - 10); c.lineTo(px(j / 2) + 0.5, py(0) + 10); c.stroke()
        c.beginPath(); c.moveTo(px(0) - 14, py(j / 2) + 0.5); c.lineTo(px(1) + 14, py(j / 2) + 0.5); c.stroke()
      }
      c.setLineDash([])
      c.font = '6px Silkscreen, monospace'; c.letterSpacing = '1px'; c.fillStyle = A(ac, 0.55)
      c.textAlign = 'left'; c.fillText('◂ FRONT', PX + 6, PY + PH - 5); c.textAlign = 'right'; c.fillText('BACK ▸', PX + PW - 6, PY + PH - 5)
      c.save(); c.translate(PX + 9, PY + PH / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('OPEN ── CLOSE', 0, 0); c.restore()
      c.textAlign = 'left'; c.letterSpacing = '0px'
      k.screen(c, QX, QY, QW, QH)
      c.textAlign = 'center'
      for (let d = 1; d <= 10; d *= 10) for (let m = 1; m < 10; m++) {
        const f = 100 * d * m, x = Math.round(fx(f)) + 0.5, major = m === 1 || m === 5
        c.strokeStyle = A(ac, major ? 0.14 : 0.05); c.beginPath(); c.moveTo(x, QY + 3); c.lineTo(x, QY + QH - 3); c.stroke()
      }
      c.fillStyle = A(ac, 0.5)
      for (const [f, l] of [[200, '200'], [500, '500'], [1000, '1K'], [2000, '2K'], [5000, '5K']]) c.fillText(l, fx(f), QY + QH - 4)
      c.textAlign = 'left'
      k.plate(c, 8, 328, 206, 66, 'IN')
      k.plate(c, 220, 328, W - 228, 66, 'OUT', true)
    }
    function draw(c, dt) {
      t += dt
      const x = h.get('x'), y = h.get('y'), size = h.get('size'), res = h.get('res'), breath = h.get('breath')
      const live = h.powered && t - lastFrame < 0.5, a = dt ? 1 - Math.exp(-dt * 40) : 1
      L.x += ((live ? F.xm : x) - L.x) * a; L.y += ((live ? F.ym : y) - L.y) * a; L.s += ((live ? F.sm : size) - L.s) * a
      L.env += ((live ? Math.min(1, F.env / 5) : 0) - L.env) * a
      const moved = Math.hypot(px(L.x) - px(x), py(L.y) - py(y)) > 1.5, shifted = Math.abs(L.s - size) > 0.01
      weights(L.x, L.y)
      let best = 0; for (let j = 1; j < 9; j++) if (wts[j] > wts[best]) best = j

      // ── chart
      c.save(); c.beginPath(); c.rect(PX + 1, PY + 1, PW - 2, PH - 2); c.clip()
      c.textAlign = 'center'; c.textBaseline = 'middle'
      for (let j = 0; j < 9; j++) {
        const vx = px((j % 3) / 2), vy = py(Math.floor(j / 3) / 2), wg = wts[j], main = VOX_MAIN[j]
        if (wg > 0.01) { // each vowel glows by its share of the voice
          const r = 16 + 26 * wg, gl = c.createRadialGradient(vx, vy, 1, vx, vy, r)
          gl.addColorStop(0, A(ac, 0.5 * wg + 0.08)); gl.addColorStop(1, A(ac, 0)); c.fillStyle = gl; c.beginPath(); c.arc(vx, vy, r, 0, 6.2832); c.fill()
        }
        c.strokeStyle = A(ac, 0.3 + 0.6 * wg); c.lineWidth = 1; c.beginPath(); c.arc(vx, vy, main ? 11 : 8, 0, 6.2832); c.stroke()
        c.font = main ? '11px Michroma, sans-serif' : '8px Michroma, sans-serif'
        c.fillStyle = main ? \`rgba(255,255,255,\${0.62 + 0.38 * wg})\` : \`rgba(255,255,255,\${0.34 + 0.6 * wg})\`
        c.shadowColor = ac; c.shadowBlur = wg > 0.3 ? 8 : 0; c.fillText(VOX_NAMES[j], vx, vy + 1); c.shadowBlur = 0
      }
      c.textBaseline = 'alphabetic'; c.textAlign = 'left'
      // ghost puck: where X/Y voltage has carried the voice, with the path it has been travelling
      const gx = px(L.x), gy = py(L.y), ux = px(x), uy = py(y), hot = k.isOn(pad)
      if (moved) {
        trAcc += dt; if (trAcc > 0.025) { trAcc = 0; trX[trN % TR] = gx; trY[trN % TR] = gy; trN++ }
        const cnt = Math.min(TR, trN)
        c.lineWidth = 1.5
        for (let j = 1; j < cnt; j++) {
          const i0 = (trN - cnt + j - 1) % TR, i1 = (trN - cnt + j) % TR
          c.strokeStyle = A(ac, j / cnt * 0.6); c.beginPath(); c.moveTo(trX[i0], trY[i0]); c.lineTo(trX[i1], trY[i1]); c.stroke()
        }
        c.strokeStyle = '#ffffff40'; c.lineWidth = 1; c.setLineDash([1, 3]); c.beginPath(); c.moveTo(ux, uy); c.lineTo(gx, gy); c.stroke(); c.setLineDash([])
        c.strokeStyle = '#ffffffdd'; c.shadowColor = ac; c.shadowBlur = 10; c.lineWidth = 1.2
        c.beginPath(); c.arc(gx, gy, 6 + 2 * L.env, 0, 6.2832); c.stroke(); c.shadowBlur = 0
        c.fillStyle = '#ffffffcc'; c.beginPath(); c.arc(gx, gy, 1.5, 0, 6.2832); c.fill()
      } else trN = 0
      // the puck
      c.strokeStyle = A(ac, 0.16); c.lineWidth = 1; c.beginPath(); c.moveTo(ux + 0.5, PY); c.lineTo(ux + 0.5, PY + PH); c.moveTo(PX, uy + 0.5); c.lineTo(PX + PW, uy + 0.5); c.stroke()
      const pr = hot ? 9 : 8, orb = c.createRadialGradient(ux - 2.5, uy - 3, 0.5, ux, uy, pr + 1)
      orb.addColorStop(0, '#fff'); orb.addColorStop(0.4, ac); orb.addColorStop(1, '#22061a')
      c.shadowColor = ac; c.shadowBlur = hot ? 16 : 9; c.fillStyle = orb; c.beginPath(); c.arc(ux, uy, pr, 0, 6.2832); c.fill(); c.shadowBlur = 0
      c.strokeStyle = '#ffffffb0'; c.beginPath(); c.arc(ux, uy, pr, 0, 6.2832); c.stroke()
      c.restore()
      k.glass(c, PX, PY, PW, PH)

      // ── spectrum: what the throat does to whatever passes through it
      fill(cur, L.x, L.y, L.s, res)
      c.save(); c.beginPath(); c.rect(QX + 1, QY + 1, QW - 2, QH - 2); c.clip()
      c.lineJoin = 'round'
      if (moved || shifted) { fill(par, x, y, size, res); c.setLineDash([2, 3]); c.strokeStyle = '#ffffff50'; c.lineWidth = 1; trace(c, par); c.stroke(); c.setLineDash([]) }
      trace(c, cur); c.lineTo(QX + QW, QY + QH); c.lineTo(QX, QY + QH); c.closePath()
      const fl = c.createLinearGradient(0, QY, 0, QY + QH); fl.addColorStop(0, A(ac, 0.42 + 0.3 * L.env)); fl.addColorStop(1, A(ac, 0.03))
      c.fillStyle = fl; c.fill()
      if (breath > 0.01) { // aspiration: a grain of noise under the curve
        c.fillStyle = \`rgba(255,255,255,\${0.1 + 0.25 * breath})\`
        for (let j = 0; j < 70 * breath; j++) { const i = Math.floor(Math.random() * N), yy = dy(cur[i]); c.fillRect(QX + i / N * QW, yy + Math.random() * (QY + QH - yy), 1, 1) }
      }
      trace(c, cur)
      c.strokeStyle = A(ac, 0.22); c.lineWidth = 5; c.stroke(); c.strokeStyle = A(ac, 0.9); c.lineWidth = 2; c.stroke(); c.strokeStyle = '#fff4fa'; c.lineWidth = 1; c.stroke()
      voxAt(L.x, L.y, fv); const mul = Math.pow(2, L.s)
      c.font = '6px Silkscreen, monospace'; c.textAlign = 'center'
      for (let n = 0; n < 5; n++) {
        const f = fv[n] * mul; if (f < F0 || f > F1) continue
        const xx = fx(f)
        c.fillStyle = A(ac, 0.5); c.fillRect(Math.round(xx), QY + 10, 1, QH - 20)
        c.fillStyle = '#ffffffd0'; c.fillText('F' + (n + 1), xx, QY + (n % 2 ? 15 : 8))
      }
      c.textAlign = 'left'; c.restore()
      k.glass(c, QX, QY, QW, QH)

      // header readout: the nearest vowel, in slashes as phoneticians write it
      c.textAlign = 'right'; c.font = '24px VT323, monospace'; c.fillStyle = ac; c.shadowColor = ac; c.shadowBlur = 8
      c.fillText('/' + VOX_NAMES[best] + '/', W - 14, 28); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'
      c.fillText(\`F1 \${Math.round(fv[0] * mul)} · F2 \${Math.round(fv[1] * mul)}\`, W - 14, 38); c.textAlign = 'left'
      for (const r of rails) r(c)
    }
    return k.run(bg, draw)
  },
  css: \`& .jack-label { letter-spacing: .08em }\`,

  // SVGA look: the vowel chart as a tactical grid (gold cursor = where you parked the voice, teal = where the patch has
  // carried it) over a bar analyser of the five formants
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'FORMANT MAP' })
      const s = k.screen(8, 30, W - 16, 108), q = k.screen(8, 142, W - 16, 58)
      const sg = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2)
      const sizeStr = v => Math.abs(v) < 0.005 ? 'HUMAN' : (v < 0 ? 'GIANT ' : 'CHILD ') + sg(v)
      k.slider('size', 8, 206, 128, { label: 'SIZE', bipolar: true, format: sizeStr })
      k.slider('res', W - 136, 206, 128, { label: 'RESONANCE', format: v => v.toFixed(2) })
      k.slider('breath', 8, 238, 128, { label: 'BREATH', format: v => R(v * 100) + '%' })
      k.slider('track', W - 136, 238, 128, { label: 'SHIFT TRACK', format: v => v.toFixed(2) + ' V/O' })
      const rVow = k.readout(8, 270, 70, 'VOWEL'), rF1 = k.readout(82, 270, 62, 'F1'), rF2 = k.readout(148, 270, 62, 'F2')
      const ledCv = k.led(220, 273, P.teal), ledSig = k.led(220, 288, P.lime)
      k.label(232, 273, 'CV', { size: 8 }); k.label(232, 288, 'SIGNAL', { size: 8 })
      k.bay(6, 306, W - 12, 88)
      k.label(11, 320, 'IN', { size: 8 }); k.label(11, 360, 'OUT', { size: 8 })
      k.jackRow(['in', 'x', 'y', 'shift'].map(id => [id, 'in']), 28, 326, W - 36)
      k.jackRow([['out', 'out']], 28, 366, W - 36)

      // ---- map geometry (logical pixels): x = front → back, y = open (bottom) → close (top)
      const MX0 = 26, MXW = 84, MY0 = 43, MYH = 30
      const px = x => R(MX0 + x * MXW), py = y => R(MY0 - y * MYH)
      const BASE = 'AAAEOOIUU', MARK = [1, 0, 2, 0, 1, 0, 0, 1, 0] // 1 = umlaut, 2 = ring (the screen font is A–Z only)
      const vowel = (x, y, j, c) => {
        s.text(x, y, BASE[j], c, 2)
        if (MARK[j] === 1) { s.rect(x, y - 3, 2, 2, c); s.rect(x + 4, y - 3, 2, 2, c) }
        else if (MARK[j] === 2) s.box(x + 1, y - 4, 4, 3, c)
      }
      const wts = new Float64Array(9)
      const weights = (x, y) => {
        const cx = x * 2, cy = y * 2, ix = cx >= 1 ? 1 : 0, iy = cy >= 1 ? 1 : 0, gx = cx - ix, gy = cy - iy, a = iy * 3 + ix
        wts.fill(0); wts[a] = (1 - gx) * (1 - gy); wts[a + 1] = gx * (1 - gy); wts[a + 3] = (1 - gx) * gy; wts[a + 4] = gx * gy
        let b = 0; for (let j = 1; j < 9; j++) if (wts[j] > wts[b]) b = j
        return b
      }

      // ---- analyser geometry: 32 bars, 100 Hz … 10 kHz, rows BT…BB
      const NB = 32, F0 = 100, LG = Math.log(100), BT = 7, BB = 19, BH = BB - BT + 1, DT = 8, DB = -40
      const fxq = f => R(1 + clamp(Math.log(f / F0) / LG, 0, 1) * (NB * 4 - 1))
      const fv = new Float64Array(15), barL = new Int16Array(NB), barS = new Int16Array(NB), hot = new Uint8Array(NB)
      // |Σ ± amp · k·s / (s² + k·s + 1)| with s = jf/fn: the same sum the DSP makes; each bar keeps the loudest of 3 probes
      const bars = (arr, x, y, sh, res) => {
        voxAt(x, y, fv); const mul = Math.pow(2, sh), qq = voxQ(res)
        for (let i = 0; i < NB; i++) {
          let best = -99
          for (let u = 0; u < 3; u++) {
            const f = F0 * Math.exp((i + (u + 0.5) / 3) / NB * LG); let re = 0, im = 0, sgn = 1
            for (let n = 0; n < 5; n++) {
              const w = f / (fv[n] * mul), kk = Math.min(2, fv[10 + n] * qq / fv[n]), dr = 1 - w * w, di = kk * w, d = dr * dr + di * di, am = sgn * fv[5 + n] * kk * w
              re += am * di / d; im += am * dr / d; sgn = -sgn
            }
            best = Math.max(best, 10 * Math.log10(Math.max(1e-9, re * re + im * im)))
          }
          arr[i] = R(clamp((best - DB) / (DT - DB), 0, 1) * BH)
        }
      }

      const F = { xm: 0, ym: 0, sm: 0, env: 0 }
      const TR = 14, trX = new Int16Array(TR), trY = new Int16Array(TR)
      let lastFrame = -1e9, trN = 0, grab = false, qgrab = false
      h.on('frame', d => { if (typeof d.xm !== 'number') return; F.xm = d.xm; F.ym = d.ym; F.sm = d.sm; F.env = d.env; lastFrame = performance.now() })
      h.on('power', on => { if (!on) lastFrame = -1e9 })

      // ---- gestures: the cursor follows the pointer on the map (grab it to keep its offset); the analyser drags SIZE sideways and RES up
      const commit = ids => { for (const id of ids) h.set(id, h.get(id), true) }
      let ox = 0, oy = 0, s0 = 0, r0 = 0, x0 = 0, y0 = 0
      const go = (x, y) => { h.set('x', clamp((x + ox - MX0) / MXW, 0, 1)); h.set('y', clamp((MY0 - y - oy) / MYH, 0, 1)) }
      s.on({
        cursor: 'crosshair', fine: true,
        down(x, y) {
          const ux = px(h.get('x')), uy = py(h.get('y')), near = Math.hypot(x - ux, y - uy) < 6
          ox = near ? ux - x : 0; oy = near ? uy - y : 0; grab = true; go(x, y)
        },
        move(x, y) { go(x, y) },
        up() { grab = false; commit(['x', 'y']) },
        dbl() { for (const id of ['x', 'y']) h.set(id, h.param(id).default, true) },
      })
      // the axis scales are controls on the rack's contract: the FRONT · CENTRAL · BACK row = X (drag along it), the
      // CLS · MID · OPN column = Y (drag up/down); wheel, double-click and right-click to type as everywhere
      h.control(s.canvas, 'x', { axis: 'x', readout: true, hit: (x, y) => y / s.scale >= 46 && x / s.scale >= 16 })
      h.control(s.canvas, 'y', { readout: true, hit: (x, y) => x / s.scale < 14 && y / s.scale < 46 })
      q.on({
        cursor: 'move', fine: true,
        down(x, y) { s0 = h.get('size'); r0 = h.get('res'); x0 = x; y0 = y; qgrab = true },
        move(x, y, e) {
          h.set('size', clamp(s0 + (x - x0) / (NB * 4) * Math.log2(100), -1, 1)); h.set('res', clamp(r0 - (y - y0) / 40, 0, 1))
        },
        up() { qgrab = false; commit(['size', 'res']) },
        dbl() { for (const id of ['size', 'res']) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const x = h.get('x'), y = h.get('y'), size = h.get('size'), res = h.get('res'), breath = h.get('breath')
        const live = h.powered && performance.now() - lastFrame < 500
        const lx = live ? F.xm : x, ly = live ? F.ym : y, lsh = live ? F.sm : size
        const ux = px(x), uy = py(y), gx = px(lx), gy = py(ly)
        const moved = live && (gx !== ux || gy !== uy), shifted = live && Math.abs(lsh - size) > 0.01
        const best = weights(lx, ly)

        // ---- map
        s.clear(P.void)
        for (let j = 0; j < 3; j++) {
          for (let yy = 1; yy < 46; yy += 2) s.px(px(j / 2), yy, P.a1)
          for (let xx = 15; xx < s.w - 1; xx += 2) s.px(xx, py(j / 2), P.a1)
        }
        for (let j = 0; j <= 8; j++) { s.px(px(j / 8), 45, P.dim); s.px(15, py(j / 8), P.dim) } // eighths along the edges
        s.text(1, py(1) - 2, 'CLS', P.dim); s.text(1, py(0.5) - 2, 'MID', P.dim); s.text(1, py(0) - 2, 'OPN', P.dim)
        s.text(px(0) - 9, 47, 'FRONT', P.dim); s.text(px(0.5) - 13, 47, 'CENTRAL', P.dim); s.text(px(1) - 7, 47, 'BACK', P.dim)
        for (let j = 0; j < 9; j++) { // each vowel's sector lights by its share of the voice
          const nx = px((j % 3) / 2), ny = py(Math.floor(j / 3) / 2), wg = wts[j]
          if (wg > 0.02) s.dither(nx + 2, ny - 13, 10, 13, P.a1, clamp(wg * 0.75, 0.1, 0.75))
          s.rect(nx - 1, ny, 3, 1, P.dim); s.rect(nx, ny - 1, 1, 3, P.dim)
          vowel(nx + 4, ny - 10, j, wg > 0.5 ? P.white : wg > 0.02 ? P.ink : VOX_MAIN[j] ? P.dim : P.a1)
        }
        // teal ghost: where X / Y voltage has carried the voice, with the track it has been flying
        if (moved) {
          trX[trN % TR] = gx; trY[trN % TR] = gy; trN++
          for (let j = Math.max(0, trN - TR); j < trN - 1; j++) s.px(trX[j % TR], trY[j % TR], P.teal)
          s.box(gx - 2, gy - 2, 5, 5, P.teal); s.px(gx, gy, P.teal)
        } else trN = 0
        // gold cursor: the parked position
        const cc = grab ? P.white : P.gold
        for (let xx = 16; xx < s.w; xx += 2) if (Math.abs(xx - ux) > 4) s.px(xx, uy, P.gold)
        for (let yy = 1; yy < 46; yy += 2) if (Math.abs(yy - uy) > 4) s.px(ux, yy, P.gold)
        s.rect(ux - 2, uy - 2, 5, 5, P.black); s.box(ux - 3, uy - 3, 7, 7, cc); s.px(ux, uy, cc)

        // ---- analyser: bars = the response that is sounding, gold pips = the parked one when the patch has moved it
        q.clear(P.void)
        bars(barL, lx, ly, lsh, res)
        if (moved || shifted) bars(barS, x, y, size, res)
        voxAt(lx, ly, fv); const mul = Math.pow(2, lsh)
        hot.fill(0)
        let lastTag = -9
        for (let n = 0; n < 5; n++) {
          const f = fv[n] * mul; if (f < F0 || f > 10000) continue
          const xx = fxq(f); hot[clamp((xx - 1) >> 2, 0, NB - 1)] = 1
          q.rect(xx, 5, 1, 2, qgrab ? P.gold : P.ink)
          if (xx - lastTag >= 10) { q.text(xx - 3, 0, 'F' + (n + 1), qgrab ? P.gold : P.ink); lastTag = xx }
        }
        for (let yy = BT; yy <= BB; yy += 4) for (let xx = 0; xx < q.w; xx += 4) q.px(xx, yy, P.a0)
        for (let i = 0; i < NB; i++) {
          const n = barL[i], bx = 1 + i * 4
          if (n > 0) { q.rect(bx, BB + 1 - n, 3, n, hot[i] ? P.a3 : P.a1); q.rect(bx, BB + 1 - n, 3, 1, hot[i] ? P.white : P.a2) }
          if ((moved || shifted) && barS[i] !== n) q.rect(bx, BB + 1 - Math.max(1, barS[i]), 3, 1, P.gold)
        }
        if (breath > 0.01) for (let j = 0; j < breath * 40; j++) { // aspiration: grain over the bars
          const i = Math.floor(Math.random() * NB), yy = BB - Math.floor(Math.random() * Math.max(1, barL[i] + 2))
          if (yy >= BT) q.px(1 + i * 4 + Math.floor(Math.random() * 3), yy, P.ink)
        }
        q.rect(0, BB + 1, q.w, 1, P.a1)
        for (const [f, name] of [[200, '200'], [500, '500'], [1000, '1K'], [2000, '2K'], [5000, '5K']]) {
          const xx = fxq(f); q.px(xx, BB + 1, P.dim); q.text(xx - (q.textW(name) >> 1), BB + 3, name, P.dim)
        }
        q.text(1, BB + 3, 'HZ', P.a2)

        const name = VOX_NAMES[best]
        rVow.set(name + ' ' + R(wts[best] * 100) + '%'); rF1.set(R(fv[0] * mul) + ' HZ'); rF2.set(R(fv[1] * mul) + ' HZ')
        ledCv.set(moved || shifted); ledSig.set(live && F.env > 0.05)
        k.status('/' + name + '/')
      }, 20)
    },
  } },
}
`;export{t as default};
