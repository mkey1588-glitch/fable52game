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

export default {
  id: 'lpf', name: 'LADDER', category: 'filter', hp: 11, chrome: 'none', poly: true, version: '1.2.0', author: 'hronir', art: '/skins/lpf.webp',
  material: 'graphite', accent: '#00b8d9',
  description: '4-pole transistor-ladder lowpass with saturating stages, 2x oversampled. Self-oscillates at high resonance and tracks 1V/oct. Drag the peak of the response curve: sideways = cutoff, up = resonance.',
  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'cv', name: 'CUTOFF', kind: 'pitch' },
    { id: 'res', name: 'RES', kind: 'cv' },
  ],
  outputs: [{ id: 'lp4', name: 'LP24' }, { id: 'lp2', name: 'LP12' }, { id: 'hp', name: 'HP' }],
  params: [
    { id: 'cutoff', name: 'CUTOFF', min: 20, max: 20000, default: 1200, curve: 'exp', unit: 'Hz', size: 'l' },
    { id: 'res', name: 'RES', min: 0, max: 1.15, default: 0.3 },
    { id: 'cvamt', name: 'CV AMT', min: -1, max: 1, default: 1 },
    { id: 'drive', name: 'DRIVE', min: 0.5, max: 8, default: 1, curve: 'exp' },
  ],
  live: { cutoff: 'fc', res: 'rl' },
  init(sr) {
    return { sr, s1: 0, s2: 0, s3: 0, s4: 0, fc: -1, rl: 0, G: 0, dn: 1e-20, y2: 0, hpo: 0,
      ux: 0, ua: 0, ub: 0, a4: 0, a4x: 0, b4: 0, b4x: 0, a2: 0, a2x: 0, b2: 0, b2x: 0, ah: 0, ahx: 0, bh: 0, bhx: 0 }
  },
  /**
   * One sample at the 2× rate: a zero-delay-feedback (TPT) ladder. The four one-poles are solved together with the
   * feedback, so cutoff and self-oscillation pitch are exact (prewarped) at any cutoff; the saturation sits where the
   * feedback meets the input, like the differential pair at the bottom of a transistor ladder.
   */
  half(s, x, k, G, inv) {
    const b = 1 - G
    const sig = ((G * b * s.s1 + b * s.s2) * G + b * s.s3) * G + b * s.s4 // y4 without the input's contribution
    const u = Math.tanh((x - k * sig) * inv) // inv = 1 / (1 + k·G⁴): the loop solved
    let v = (u - s.s1) * G; const y1 = v + s.s1; s.s1 = y1 + v
    v = (y1 - s.s2) * G; const y2 = v + s.s2; s.s2 = y2 + v
    v = (y2 - s.s3) * G; const y3 = v + s.s3; s.s3 = y3 + v
    v = (y3 - s.s4) * G; const y4 = v + s.s4; s.s4 = y4 + v
    s.y2 = y2; s.hpo = u - y1
    return y4
  },
  tick(i, o, p, s) {
    let fc = p[0] * Math.pow(2, i[1] * p[2])
    const nyq = s.sr * 0.45
    fc = fc < 10 ? 10 : fc > nyq ? nyq : fc
    if (fc !== s.fc) { // prewarped for the 2× rate: g = tan(πfc / 2sr), Padé [3/2] (≤ 0.1 cent up to the top of the range)
      s.fc = fc
      const w = 1.5707963268 * fc / s.sr, w2 = w * w, g = w * (15 - w2) / (15 - 6 * w2)
      s.G = g / (1 + g)
    }
    let k = (p[1] + i[2] * 0.1) * 4.2
    k = k < 0 ? 0 : k > 6 ? 6 : k
    s.rl = k * 0.238095238 // RES after its CV, for the display
    s.dn = -s.dn // ±1e-20: the states never decay into denormals
    const xin = i[0] * 0.2 * p[3] + s.dn
    // 2× up: polyphase allpass half-band (same pair as PRISM): flat passband, images above 28 kHz down 33 dB
    const xa = 0.2606 * (xin - s.ua) + s.ux, xb = 0.7397 * (xin - s.ub) + s.ux
    s.ua = xa; s.ub = xb; s.ux = xin
    const G = s.G, G2 = G * G, inv = 1 / (1 + k * G2 * G2)
    const l40 = this.half(s, xa, k, G, inv), l20 = s.y2, h0 = s.hpo
    const l41 = this.half(s, xb, k, G, inv), l21 = s.y2, h1 = s.hpo
    // 2× down: the same half-band, mirrored, on each output
    let ya = 0.2606 * (l41 - s.a4) + s.a4x, yb = 0.7397 * (l40 - s.b4) + s.b4x
    s.a4 = ya; s.a4x = l41; s.b4 = yb; s.b4x = l40
    const lp4 = (ya + yb) * 0.5
    ya = 0.2606 * (l21 - s.a2) + s.a2x; yb = 0.7397 * (l20 - s.b2) + s.b2x
    s.a2 = ya; s.a2x = l21; s.b2 = yb; s.b2x = l20
    const lp2 = (ya + yb) * 0.5
    ya = 0.2606 * (h1 - s.ah) + s.ahx; yb = 0.7397 * (h0 - s.bh) + s.bhx
    s.ah = ya; s.ahx = h1; s.bh = yb; s.bhx = h0
    const hp = (ya + yb) * 0.5
    const comp = 5 * (1 + k * 0.25) / Math.max(1, Math.sqrt(p[3]))
    o[0] = lp4 * comp
    o[1] = lp2 * comp
    o[2] = hp * 5
  },

  // "response curve": the magnitude response on a log-frequency plot; the peak node is the filter
  ui(root, h) {
    const k = kit(root, h), { W, A, set, say, norm, denorm, clamp } = k, ac = h.accent
    const SX = 10, SY = 46, SW = W - 20, SH = 158
    const LG = Math.log(1000), fx = f => SX + Math.log(f / 20) / LG * SW, xf = x => 20 * Math.exp((x - SX) / SW * LG)
    const DT = 30, DB = -60, dy = db => SY + (DT - db) / (DT - DB) * SH
    const ry = r => SY + SH - 12 - r / 1.15 * (SH - 24) // node height ← RES
    const SELF = 4 / 4.2 // k ≥ 4: the loop rings on its own
    // analog prototype: H = G⁴ / (1 + k·G⁴), G = 1/(1 + jω/ωc), DC normalised to 0 dB
    const resp = (f, fc, kk) => {
      const r = f / fc, m = 1 / (1 + r * r), m4 = m * m, ph = -4 * Math.atan(r)
      const re = 1 + kk * m4 * Math.cos(ph), im = kk * m4 * Math.sin(ph)
      return 20 * Math.log10(Math.max(1e-9, m4 / Math.sqrt(re * re + im * im) * (1 + kk)))
    }
    const N = 120, curve = new Float32Array(N + 1), noise = new Float32Array(56)
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random()
    let t = 0

    ;['in', 'cv', 'res'].forEach((id, i) => k.place(id, 'in', 40 + i * 70, 272))
    ;['lp4', 'lp2', 'hp'].forEach((id, i) => k.place(id, 'out', 40 + i * 70, 358))

    const node = { cursor: 'move', reset: ['cutoff', 'res'], fine: true,
      hit: (x, y) => x > SX && x < SX + SW && y > SY && y < SY + SH,
      start(x, y) {
        const c0 = norm('cutoff'), r0 = h.get('res')
        return { move(qx, qy, e) {
          set('cutoff', denorm('cutoff', c0 + (qx - x) / SW)); set('res', r0 - (qy - y) / (SH - 24) * 1.15)
          say(\`\${k.hz(h.get('cutoff'))} · RES \${h.get('res').toFixed(2)}\`, fx(h.get('cutoff')), ry(h.get('res')) - 18)
        } }
      } }
    k.zones.push(node)
    // the readouts are controls too (drag up/down, wheel, double-click, right-click to type): CUTOFF (top right) and RES (in the screen)
    h.control(k.cv, 'cutoff', { readout: true, hit: (x, y) => x > W - 84 && x < W - 8 && y > 8 && y < 42 })
    h.control(k.cv, 'res', { readout: true, hit: (x, y) => x > SX + 22 && x < SX + 66 && y > SY + 2 && y < SY + 14 })
    const cva = k.slim(16, 224, 86, 'cvamt', 'CV AMT', v => k.sgn(v), { bip: true })
    const drv = k.slim(118, 224, 86, 'drive', 'DRIVE', v => v.toFixed(2) + '×')

    function bg(c) {
      k.slab(c, 'LADDER', '24dB · TRANSISTOR LADDER · 2×OS')
      k.screen(c, SX, SY, SW, SH)
      c.lineWidth = 1; c.font = '6px Silkscreen, monospace'; c.textAlign = 'center'
      for (let d = 1; d <= 1000; d *= 10) for (let m = 1; m < 10; m++) {
        const f = 20 * d * m; if (f > 20000) break
        const x = Math.round(fx(f)) + 0.5, major = m === 1 || m === 5
        c.strokeStyle = A(ac, major ? 0.14 : 0.06); c.beginPath(); c.moveTo(x, SY + 3); c.lineTo(x, SY + SH - 3); c.stroke()
      }
      c.fillStyle = A(ac, 0.5)
      for (const [f, l] of [[100, '100'], [1000, '1K'], [10000, '10K']]) c.fillText(l, fx(f), SY + SH - 4)
      c.textAlign = 'left'
      for (const d of [24, 0, -24, -48]) {
        const y = Math.round(dy(d)) + 0.5
        c.strokeStyle = A(ac, d === 0 ? 0.22 : 0.08); c.beginPath(); c.moveTo(SX + 3, y); c.lineTo(SX + SW - 3, y); c.stroke()
        c.fillText((d > 0 ? '+' : '') + d, SX + 4, y - 2)
      }
      // self-oscillation band: hatched, above the k = 4 line
      const yb = ry(SELF)
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, yb - SY - 1); c.clip()
      c.strokeStyle = A(ac, 0.1)
      for (let x = SX - 40; x < SX + SW; x += 6) { c.beginPath(); c.moveTo(x, yb); c.lineTo(x + 30, SY); c.stroke() }
      c.restore()
      c.setLineDash([1, 3]); c.strokeStyle = A(ac, 0.4); c.beginPath(); c.moveTo(SX + 2, yb + 0.5); c.lineTo(SX + SW - 2, yb + 0.5); c.stroke(); c.setLineDash([])
      c.fillStyle = A(ac, 0.7); c.textAlign = 'right'; c.fillText('SELF·OSC', SX + SW - 5, yb - 3); c.textAlign = 'left'
      k.plate(c, 8, 246, W - 16, 48, 'IN')
      k.plate(c, 8, 300, W - 16, 94, 'OUT', true)
    }
    function draw(c, dt) {
      t += dt
      const fc0 = h.get('cutoff'), res0 = h.get('res'), fc = h.live('cutoff'), res = h.live('res'), kk = res * 4.2, drive = h.get('drive') // drawn where the CVs have it
      for (let i = 0; i <= N; i++) curve[i] = resp(xf(SX + i / N * SW), fc, kk)
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, SH - 2); c.clip()
      // analyser: a restless noise floor heard through the filter
      for (let i = 0; i < noise.length; i++) {
        noise[i] = clamp(noise[i] + (Math.random() - 0.5) * dt * 6 + (0.5 - noise[i]) * dt * 2, 0, 1)
        const x = SX + (i + 0.5) / noise.length * SW, db = curve[Math.round((i + 0.5) / noise.length * N)] - 20 + noise[i] * 14
        c.fillStyle = A(ac, 0.18); c.fillRect(x - 1, dy(db), 2, SY + SH - dy(db))
      }
      // LP12 ghost
      c.setLineDash([2, 3]); c.strokeStyle = '#ffffff40'; c.lineWidth = 1; c.beginPath()
      for (let i = 0; i <= N; i++) { const x = SX + i / N * SW, f = xf(x), r = f / fc, m = 1 / (1 + r * r), m4 = m * m, ph = -4 * Math.atan(r)
        const re = 1 + kk * m4 * Math.cos(ph), im = kk * m4 * Math.sin(ph), db = 20 * Math.log10(Math.max(1e-9, Math.sqrt(m) / Math.sqrt(re * re + im * im) * (1 + kk)))
        const y = Math.min(dy(db), SY + SH + 5); i ? c.lineTo(x, y) : c.moveTo(x, y) }
      c.stroke(); c.setLineDash([])
      // LP24: filled response
      c.beginPath()
      for (let i = 0; i <= N; i++) { const y = clamp(dy(curve[i]), SY - 20, SY + SH + 5); i ? c.lineTo(SX + i / N * SW, y) : c.moveTo(SX, y) }
      c.lineTo(SX + SW, SY + SH); c.lineTo(SX, SY + SH); c.closePath()
      const fill = c.createLinearGradient(0, SY, 0, SY + SH); fill.addColorStop(0, A(ac, 0.32)); fill.addColorStop(1, A(ac, 0.02))
      c.fillStyle = fill; c.fill()
      c.beginPath()
      for (let i = 0; i <= N; i++) { const y = clamp(dy(curve[i]), SY - 20, SY + SH + 5); i ? c.lineTo(SX + i / N * SW, y) : c.moveTo(SX, y) }
      c.lineJoin = 'round'
      c.strokeStyle = A(ac, 0.18); c.lineWidth = 4 + drive * 0.8; c.stroke()
      c.strokeStyle = A(ac, 0.7); c.lineWidth = 2; c.stroke()
      c.strokeStyle = '#e4fbff'; c.lineWidth = 1; c.stroke()
      // the peak node, with a stem down to the curve at the cutoff
      const nx = fx(fc), ny = ry(res), cy = clamp(dy(resp(fc, fc, kk)), SY + 2, SY + SH - 2), hot = k.isOn(node)
      if (Math.abs(nx - fx(fc0)) > 2 || Math.abs(ny - ry(res0)) > 2) { c.strokeStyle = '#ffffff70'; c.lineWidth = 1; c.beginPath(); c.arc(fx(fc0), ry(res0), 4, 0, 6.2832); c.stroke() } // where the knobs are set
      c.strokeStyle = A(ac, 0.14); c.beginPath(); c.moveTo(nx + 0.5, SY); c.lineTo(nx + 0.5, SY + SH); c.moveTo(SX, ny + 0.5); c.lineTo(SX + SW, ny + 0.5); c.stroke()
      c.setLineDash([2, 2]); c.strokeStyle = A(ac, 0.7); c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx, cy); c.stroke(); c.setLineDash([])
      if (res > SELF) { const pr = 10 + 4 * Math.sin(t * 9); c.strokeStyle = A(ac, 0.5); c.beginPath(); c.arc(nx, ny, pr, 0, 6.2832); c.stroke() }
      const orb = c.createRadialGradient(nx - 2, ny - 2, 0.5, nx, ny, 8)
      orb.addColorStop(0, '#fff'); orb.addColorStop(0.4, ac); orb.addColorStop(1, '#021015')
      c.shadowColor = ac; c.shadowBlur = hot ? 14 : 8; c.fillStyle = orb; c.beginPath(); c.arc(nx, ny, hot ? 7.5 : 6.5, 0, 6.2832); c.fill(); c.shadowBlur = 0
      c.strokeStyle = '#ffffffaa'; c.lineWidth = 1; c.beginPath(); c.arc(nx, ny, hot ? 7.5 : 6.5, 0, 6.2832); c.stroke()
      c.restore()
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'; c.textAlign = 'left'; c.fillText('RES ' + res0.toFixed(2), SX + 26, SY + 10)
      k.glass(c, SX, SY, SW, SH)
      c.textAlign = 'right'; c.font = '24px VT323, monospace'; c.fillStyle = ac; c.shadowColor = ac; c.shadowBlur = 8
      c.fillText(fc0 >= 1000 ? (fc0 / 1000).toFixed(fc0 >= 10000 ? 1 : 2) + 'k' : fc0.toFixed(0), W - 14, 30); c.shadowBlur = 0
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffff80'; c.fillText('HZ', W - 14, 39); c.textAlign = 'left'
      cva(c); drv(c)
      // slope glyphs above the outputs
      const shapes = [r => r < 0.5 ? 0.7 : 0.7 - (r - 0.5) * 6, r => r < 0.5 ? 0.7 : 0.7 - (r - 0.5) * 2.8, r => r > 0.5 ? 0.7 : 0.7 - (0.5 - r) * 4]
      for (let i = 0; i < 3; i++) {
        const x = 40 + i * 70
        k.rr(c, x - 17, 307, 34, 16, 4); c.fillStyle = '#ffffff08'; c.fill(); c.strokeStyle = A(ac, 0.35); c.lineWidth = 1; c.stroke()
        c.save(); c.beginPath(); c.rect(x - 15, 309, 30, 12); c.clip()
        k.glyph(c, x - 13, 310, 26, 10, r => Math.max(-1, shapes[i](r)), '#ffffffc0', 1.2); c.restore()
      }
    }
    return k.run(bg, draw)
  },

  // SVGA look: the ladder as a block schematic (drive → Σ → four poles → feedback) over a 24 dB response strip you drag
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: '24DB LADDER' })
      const ls = k.screen(8, 30, W - 16, 92), s = k.screen(8, 126, W - 16, 104)
      k.slider('cvamt', 8, 236, 98, { label: 'CV AMT', bipolar: true, format: v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2) })
      k.slider('drive', W - 106, 236, 98, { label: 'DRIVE', format: v => v.toFixed(2) + 'X' })
      const rFreq = k.readout(8, 270, 78, 'CUTOFF', { param: 'cutoff' }), rRes = k.readout(90, 270, 56, 'RES', { param: 'res' })
      const ledOsc = k.led(156, 273, P.lime), ledSat = k.led(156, 288, P.red)
      k.label(168, 273, 'SELF-OSC', { size: 8 }); k.label(168, 288, 'SATURATE', { size: 8 })
      k.bay(6, 306, W - 12, 88)
      k.jackRow(['in', 'cv', 'res'].map(id => [id, 'in']), 6, 326, W - 12)
      k.jackRow(['lp4', 'lp2', 'hp'].map(id => [id, 'out']), 6, 366, W - 12)

      const SELF = 4 / 4.2, RMAX = 1.15 // k ≥ 4: the loop rings on its own
      const SW = s.w, PH = s.h - 7, LG = Math.log(1000)
      const fx = f => R(clamp(Math.log(f / 20) / LG, 0, 1) * (SW - 1))
      const DT = 24, DB = -60, dy = db => (DT - db) / (DT - DB) * (PH - 1)
      const ry = r => R(PH - 6 - r / RMAX * (PH - 12))
      const FQ = new Float32Array(SW); for (let i = 0; i < SW; i++) FQ[i] = 20 * Math.exp(i / (SW - 1) * LG)
      const c4 = new Int16Array(SW), c2 = new Int16Array(SW)
      // analog prototype: H = Gⁿ / (1 + k·G⁴), G = 1/(1 + jω/ωc), DC normalised to 0 dB (n = 4 → LP24, n = 2 → LP12)
      const curves = (fc, kk) => {
        for (let i = 0; i < SW; i++) {
          const r = FQ[i] / fc, m = 1 / (1 + r * r), m4 = m * m, ph = -4 * Math.atan(r)
          const re = 1 + kk * m4 * Math.cos(ph), im = kk * m4 * Math.sin(ph), den = Math.sqrt(re * re + im * im) / (1 + kk)
          c4[i] = R(clamp(dy(20 * Math.log10(Math.max(1e-9, m4 / den))), -1, PH))
          c2[i] = R(clamp(dy(20 * Math.log10(Math.max(1e-9, m / den))), -1, PH))
        }
      }
      const hz = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2) + ' KHZ' : f.toFixed(0) + ' HZ'
      const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      const note = f => { const m = R(69 + 12 * Math.log2(f / 440)); return NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1) }

      // ---- gestures: drag the response strip (sideways = cutoff, up = resonance, ⇧ fine), drag the DRV block up/down
      const commit = ids => { for (const id of ids) h.set(id, h.get(id), true) }
      let grab = false, dgrab = false, c0 = 0, r0 = 0, d0 = 0, x0 = 0, y0 = 0
      s.on({
        cursor: 'move', fine: true,
        down(x, y) { c0 = h.norm('cutoff'); r0 = h.get('res'); x0 = x; y0 = y; grab = true },
        move(x, y, e) {
          h.set('cutoff', h.fromNorm('cutoff', clamp(c0 + (x - x0) / (SW - 1), 0, 1)))
          h.set('res', clamp(r0 - (y - y0) / (PH - 12) * RMAX, 0, RMAX))
        },
        up() { grab = false; commit(['cutoff', 'res']) },
        dbl() { for (const id of ['cutoff', 'res']) h.set(id, h.param(id).default, true) },
      })
      // the DRV block is a one-param control on the rack's contract (drag, ⇧/⌘ fine, wheel after a rest, right-click to type)
      h.control(ls.canvas, 'drive', { hit: (x, y) => { x /= ls.scale; y /= ls.scale; return x <= 16 && y >= 6 && y <= 24 }, active: on => { dgrab = on } })

      // ---- schematic geometry (logical pixels)
      const WY = 15, BX = [24, 43, 62, 81], NX = 19, FY = 35, FX = 98
      const wire = (xa, xb, ph, on) => { for (let x = xa; x <= xb; x++) ls.px(x, WY, on && ((x - ph) & 3) === 0 ? P.white : P.dim) }

      k.tick(t => {
        const fc0 = h.get('cutoff'), res0 = h.get('res'), fc = h.live('cutoff'), res = h.live('res'), drive = h.get('drive'), kk = res * 4.2 // drawn where the CVs have it
        const osc = res >= SELF, blink = Math.floor(t * 4) & 1, run = h.powered, ph = Math.floor(t * 12)

        // ---- ladder: IN → DRV (tanh) → Σ → P1 → P2 → P3 → P4, the loop back from P4 is the resonance
        ls.clear(P.void)
        wire(0, 1, ph, run); wire(15, NX - 3, ph, run); wire(NX + 3, 23, ph, run)
        for (let n = 0; n < 4; n++) wire(BX[n] + 15, n < 3 ? BX[n] + 18 : 99, ph, run)
        // drive block: the saturator's transfer curve steepens with DRIVE
        ls.text(3, 1, 'DRV', dgrab ? P.gold : P.dim)
        ls.rect(2, 8, 13, 15, P.black)
        if (drive > 1.05) ls.dither(3, 9, 11, 13, drive >= 3 ? P.red : P.a1, clamp((drive - 1) / 7, 0.12, 0.6))
        ls.box(2, 8, 13, 15, dgrab ? P.gold : P.a2)
        { const pts = []; for (let i = 0; i < 11; i++) pts.push([3 + i, R(WY - Math.tanh((i - 5) / 5 * drive * 1.2) * 5)]); ls.path(pts, dgrab ? P.gold : P.a3) }
        // summing node
        ls.circle(NX, WY, 2, P.ink); ls.px(NX, WY, P.ink)
        // the four poles: each stage plots the slope reached so far (−6 dB/oct per pole), the knee rides the cutoff
        for (let n = 0; n < 4; n++) {
          const bx = BX[n], pts = []
          ls.text(bx + 4, 1, 'P' + (n + 1), P.dim)
          ls.rect(bx, 8, 15, 15, P.black)
          for (let i = 0; i < 13; i++) {
            const r = 20 * Math.pow(1000, i / 12) / fc, y = 9 + R(clamp(10 * (n + 1) * Math.log10(1 + r * r) / 48, 0, 1) * 12)
            if (y < 21) ls.dither(bx + 1 + i, y + 1, 1, 21 - y, P.a1, 0.5)
            pts.push([bx + 1 + i, y])
          }
          ls.path(pts, grab ? P.gold : P.a3)
          ls.box(bx, 8, 15, 15, P.a2)
        }
        // output taps
        for (const [x, name] of [[BX[0] + 7, 'HP'], [BX[1] + 7, 'LP12'], [BX[3] + 7, 'LP24']]) {
          ls.rect(x, 23, 1, 3, P.dim); ls.text(x - (ls.textW(name) >> 1), 27, name, P.ink)
        }
        // feedback loop: brighter and busier with RES, lime and blinking once it sings on its own
        const fc1 = osc ? (blink ? P.lime : P.a1) : res > 0.02 ? P.a2 : P.a1, gap = res > 0.02 ? 2 : 4
        const loop = []
        for (let y = WY + 1; y <= FY; y++) loop.push([FX, y])
        for (let x = FX - 1; x >= NX; x--) loop.push([x, FY])
        for (let y = FY - 1; y >= WY + 3; y--) loop.push([NX, y])
        loop.forEach(([x, y], i) => { if ((i - (run && res > 0.02 ? ph : 0)) % gap === 0 || osc) ls.px(x, y, fc1) })
        ls.px(NX - 1, WY + 4, fc1); ls.px(NX + 1, WY + 4, fc1) // arrow head into the node
        ls.text(NX + 4, FY + 3, 'FEEDBACK K', P.dim); ls.text(NX + 48, FY + 3, kk.toFixed(2), osc ? P.lime : grab ? P.gold : P.ink)

        // ---- response strip
        s.clear(P.void)
        const yb = ry(SELF)
        s.dither(0, 0, SW, yb, P.a0, 0.25)
        curves(fc, kk)
        for (let i = 0; i < SW; i++) { const y = Math.max(0, c4[i] + 1); if (y < PH) s.dither(i, y, 1, PH - y, P.a1, 0.5) }
        for (const d of [0, -24, -48]) {
          const y = R(dy(d))
          for (let x = 0; x < SW; x += d === 0 ? 2 : 4) s.px(x, y, d === 0 ? P.dim : P.a1)
          const name = String(d); s.rect(0, y + 1, s.textW(name) + 2, 7, P.void); s.text(1, y + 2, name, P.dim)
        }
        for (let x = 1; x < SW; x += 3) s.px(x, yb, P.a2)
        s.rect(0, PH, SW, 1, P.a1)
        for (let d = 1; d <= 1000; d *= 10) for (let m = 1; m < 10; m++) { const f = 20 * d * m; if (f > 20000) break; s.px(fx(f), PH - 1, m === 5 ? P.dim : P.a1) }
        for (const [f, name] of [[100, '100'], [1000, '1K'], [10000, '10K']]) {
          const x = fx(f)
          for (let y = 1; y < PH; y += 4) s.px(x, y, P.a1)
          s.text(x - (s.textW(name) >> 1), PH + 2, name, P.dim)
        }
        s.text(1, PH + 2, 'HZ', P.a2)
        for (let i = 0; i < SW; i += 2) if (c2[i] >= 0 && c2[i] < PH) s.px(i, c2[i], P.a3) // LP12, dotted
        { const pts = []; for (let i = 0; i < SW; i++) { pts.push([i, Math.min(PH - 1, c4[i])]); if (c4[i] >= PH) break } s.path(pts, P.gold) }
        const nx = fx(fc), ny = ry(res)
        if (Math.abs(nx - fx(fc0)) > 1 || Math.abs(ny - ry(res0)) > 1) s.box(fx(fc0) - 2, ry(res0) - 2, 5, 5, P.dim) // where the knobs are set
        for (let y = 0; y < PH; y += 2) s.px(nx, y, P.gold)
        if (osc && blink) s.box(nx - 4, ny - 4, 9, 9, P.lime)
        s.rect(nx - 2, ny - 2, 5, 5, P.black); s.box(nx - 2, ny - 2, 5, 5, grab ? P.white : P.gold); s.px(nx, ny, grab ? P.white : P.gold)
        const q = osc ? 'SELF-OSC' : '24 DB/OCT'
        if (!osc || blink) s.text(nx > SW * 0.55 ? 2 : SW - 2 - s.textW(q), 2, q, osc ? P.lime : P.ink)

        rFreq.set(hz(fc0)); rRes.set(res0.toFixed(2))
        ledOsc.set(osc); ledSat.set(drive >= 3)
        k.status(note(fc0))
      }, 20)
    },
  } },
}
`;export{t as default};
