const t=`// FM·4 — four sine operators that modulate each other's phase (the DX lineage). The algorithm is a graph you can see:
// operators are orbs, modulation runs down the edges, carriers stand on the output bus. Drag an orb up/down for its level,
// sideways for its frequency ratio; the small loop on operator 4 is its feedback.
const TAU = 6.283185307179586
// sin(2πp) for any p: odd Taylor polynomial on the reduced quarter wave, max error 6e-12, ~3× faster than Math.sin
function psin(p) {
  p -= Math.floor(p)
  let u = p < 0.25 ? p : p < 0.75 ? 0.5 - p : p - 1
  u *= 6.283185307179586
  const u2 = u * u
  return u * (1 + u2 * (-1 / 6 + u2 * (1 / 120 + u2 * (-1 / 5040 + u2 * (1 / 362880 + u2 * (-1 / 39916800 + u2 * (1 / 6227020800 + u2 * (-1 / 1307674368000))))))))
}
// per algorithm: modulation weights [2→1, 3→1, 4→1, 3→2, 4→2, 4→3] and carrier flags [1, 2, 3, 4]
const ALGS = [
  [1, 0, 0, 1, 0, 1, 1, 0, 0, 0], // 4→3→2→1
  [1, 0, 0, 1, 1, 0, 1, 0, 0, 0], // (3+4)→2→1
  [1, 0, 1, 1, 0, 0, 1, 0, 0, 0], // 3→2→1 ← 4
  [1, 1, 0, 0, 0, 1, 1, 0, 0, 0], // 2→1 ← 3←4
  [1, 0, 0, 0, 0, 1, 1, 0, 1, 0], // 2→1 · 4→3
  [0, 0, 1, 0, 1, 1, 1, 1, 1, 0], // 4→(1,2,3)
  [0, 0, 0, 0, 0, 1, 1, 1, 1, 0], // 1 · 2 · 4→3
  [0, 0, 0, 0, 0, 0, 1, 1, 1, 1], // 1 · 2 · 3 · 4
]
const NA = ALGS.length, AW = new Float64Array(NA * 10), CG = new Float64Array(NA)
for (let a = 0; a < NA; a++) { let nc = 0; for (let j = 0; j < 10; j++) { AW[a * 10 + j] = ALGS[a][j]; if (j >= 6) nc += ALGS[a][j] } CG[a] = 1 / (1 + 0.6 * (nc - 1)) }
// graph layout per algorithm: [column, row] per operator (row 0 = carriers on the bus)
const LAYOUT = [ // modulators sit up and to the side of what they drive, so every edge has room for its arrow
  [[-0.9, 0], [-0.45, 1], [0, 2], [0.45, 3]],
  [[-0.4, 0], [0, 1], [-0.5, 2], [0.55, 2]],
  [[0, 0], [-0.55, 1], [-0.95, 2], [0.55, 1]],
  [[0, 0], [-0.55, 1], [0.55, 1], [0.95, 2]],
  [[-0.9, 0], [-0.5, 1], [0.5, 0], [0.9, 1]],
  [[-1, 0], [0, 0], [1, 0], [0, 1.15]],
  [[-1, 0], [0, 0], [1, 0], [1.4, 1]],
  [[-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0]],
]
const EDGES = [[1, 0, 0], [2, 0, 1], [3, 0, 2], [2, 1, 3], [3, 1, 4], [3, 2, 5]] // [from, to, weight index]
const RATIOS = [0.25, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]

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
  id: 'fm4', name: 'FM·4', category: 'source', hp: 16, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir',
  material: 'lime', accent: '#c4f04a',
  description: 'Four-operator phase-modulation voice (DX lineage): 8 algorithms, per-operator ratio and level, feedback on operator 4, built-in per-operator envelopes (modulators decay faster than carriers) under one DECAY/SUSTAIN macro. With no gate patched it drones (envelopes held open) so it works as a plain FM oscillator; INDEX CV scales all modulator levels, VEL scales loudness and brightness. Algorithms 0-7: 0 4>3>2>1 · 1 (3+4)>2>1 · 2 3>2>1<4 · 3 2>1<3<4 · 4 2>1 + 4>3 (electric piano) · 5 4>(1,2,3) · 6 1 + 2 + 4>3 · 7 all carriers (organ). Bells: algo 4 with r2 3.5, r4 7. Bass: algo 0, all ratios 1, fb 0.4.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'gate', name: 'GATE', kind: 'gate', default: NaN }, // unpatched = held
    { id: 'index', name: 'INDEX', kind: 'cv' },               // ±5 V → ±1 on the INDEX macro
    { id: 'vel', name: 'VEL', kind: 'cv', default: NaN },     // 0..10 V, unpatched = full
  ],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'algo', name: 'ALGORITHM', min: 0, max: 7, default: 4, step: 1 },
    { id: 'r1', name: 'RATIO 1', min: 0.25, max: 16, default: 1, curve: 'exp' },
    { id: 'l1', name: 'LEVEL 1', min: 0, max: 1, default: 0.9 },
    { id: 'r2', name: 'RATIO 2', min: 0.25, max: 16, default: 1, curve: 'exp' },
    { id: 'l2', name: 'LEVEL 2', min: 0, max: 1, default: 0.4 },
    { id: 'r3', name: 'RATIO 3', min: 0.25, max: 16, default: 1, curve: 'exp' },
    { id: 'l3', name: 'LEVEL 3', min: 0, max: 1, default: 0.55 },
    { id: 'r4', name: 'RATIO 4', min: 0.25, max: 16, default: 14, curve: 'exp' },
    { id: 'l4', name: 'LEVEL 4', min: 0, max: 1, default: 0.3 },
    { id: 'fb', name: 'FEEDBACK', min: 0, max: 1, default: 0 },
    { id: 'decay', name: 'DECAY', min: 0.04, max: 8, default: 1.4, curve: 'exp', unit: 's' },
    { id: 'sustain', name: 'SUSTAIN', min: 0, max: 1, default: 0.15 },
    { id: 'index', name: 'INDEX', min: 0, max: 2, default: 1 },
    { id: 'tune', name: 'TUNE', min: -3, max: 3, default: 0, unit: 'oct' },
  ],
  publish: ['env'],
  live: { tune: 'to', index: 'xl' },
  init(sr) {
    // W: the algorithm weights actually in use (10) + carrier gain — they glide to a new algorithm over 5 ms, no click
    return { sr, to: 0, xl: 1, ph: new Float64Array(4), e: new Float64Array(4), stage: new Uint8Array(4), y1: 0, y2: 0, g: 0, armed: 0, boot: Math.round(sr * 1.2), vel: 1, env: new Float32Array(4), cnt: 0, W: new Float64Array(11), wa: -1, wr: 0 }
  },
  tick(i, o, p, s) {
    const sr = s.sr, PH = s.ph, E = s.e, ST = s.stage
    let a = (p[0] + 0.5) | 0; a = a < 0 ? 0 : a > NA - 1 ? NA - 1 : a
    const b = a * 10, W = s.W
    if (a !== s.wa) { if (s.wa < 0) { for (let j = 0; j < 10; j++) W[j] = AW[b + j]; W[10] = CG[a]; s.wr = 0 } else s.wr = Math.round(s.sr * 0.005); s.wa = a }
    if (s.wr > 0) { const r = 1 / s.wr--; for (let j = 0; j < 10; j++) W[j] += (AW[b + j] - W[j]) * r; W[10] += (CG[a] - W[10]) * r }
    const to = i[0] + p[13]
    s.to = to // TUNE after V/OCT, for the display
    let f0 = 261.6256 * Math.pow(2, to)
    if (!(f0 < sr * 0.45)) f0 = sr * 0.45
    const dt = f0 / sr
    // gate: NaN = nothing patched → held open (drone). A patched gate that has never fired gets one opening strike.
    const g = i[1], vin = i[3]
    let v = vin !== vin ? 1 : vin * 0.1; v = v < 0 ? 0 : v > 1 ? 1 : v
    let high
    if (g !== g) { high = 2; s.vel = v }
    else if (g > 1) { high = 1; s.armed = 1 }
    else if (!s.armed && s.boot > 0) { s.boot--; high = 1 }
    else high = 0
    if (high === 1) { if (!s.g) { s.g = 1; s.vel = v; ST[0] = ST[1] = ST[2] = ST[3] = 0 } } else s.g = 0
    const vel = s.vel, dec = p[10], sus = p[11], isr = 1 / sr
    const rel = isr / (0.03 + dec * 0.1)
    for (let k = 0; k < 4; k++) {
      let e = E[k]
      if (high === 2) e += (1 - e) * 0.004
      else if (high === 1) {
        if (ST[k] === 0) { e += (1.05 - e) * 0.012; if (e >= 1) { e = 1; ST[k] = 1 } }
        else if (AW[b + 6 + k] > 0) { const c = isr / dec; e += (sus - e) * (c > 1 ? 1 : c) }
        else { const c = isr * (1 + 0.1 * (p[1 + 2 * k] - 1)) / (dec * 0.45); e += (sus * 0.8 - e) * (c > 1 ? 1 : c) } // modulators fall faster, high ratios fastest
      } else e -= e * (rel > 1 ? 1 : rel)
      E[k] = e
    }
    // modulation depth: level² × INDEX, softened towards the top of the keyboard (and by velocity)
    let ix = p[12] + i[2] * 0.2; ix = ix < 0 ? 0 : ix > 4 ? 4 : ix
    s.xl = ix // INDEX after its CV, for the display
    ix *= 1.6 / (1 + f0 / 3000) * (0.4 + 0.6 * vel)
    const r1 = p[1], r2 = p[3], r3 = p[5], r4 = p[7], l1 = p[2], l2 = p[4], l3 = p[6], l4 = p[8]
    // operators above Nyquist are faded out instead of folding back
    let q4 = (0.48 - r4 * dt) * 25, q3 = (0.48 - r3 * dt) * 25, q2 = (0.48 - r2 * dt) * 25, q1 = (0.48 - r1 * dt) * 25
    q4 = q4 < 0 ? 0 : q4 > 1 ? 1 : q4; q3 = q3 < 0 ? 0 : q3 > 1 ? 1 : q3; q2 = q2 < 0 ? 0 : q2 > 1 ? 1 : q2; q1 = q1 < 0 ? 0 : q1 > 1 ? 1 : q1
    // and a modulator above ~9.6 kHz loses its depth (gone at 16.8 kHz): its 2nd-order sidebands (c ± 2·fm) would fold
    // back as inharmonic hash. Everything a modulator does below that (all of the keyboard for ratios ≤ 8 up to C7, the
    // ratio-14 tine up to F5) is untouched.
    let u4 = (0.35 - r4 * dt) * 6.667, u3 = (0.35 - r3 * dt) * 6.667, u2 = (0.35 - r2 * dt) * 6.667
    u4 = u4 < 0 ? 0 : u4 > 1 ? 1 : u4 * u4 * (3 - 2 * u4); u3 = u3 < 0 ? 0 : u3 > 1 ? 1 : u3 * u3 * (3 - 2 * u3); u2 = u2 < 0 ? 0 : u2 > 1 ? 1 : u2 * u2 * (3 - 2 * u2)
    const y4 = psin((PH[3] + p[9] * 0.15 * u4 * (s.y1 + s.y2))) * E[3] * q4
    s.y2 = s.y1; s.y1 = y4
    const m4 = y4 * l4 * l4 * ix * u4
    const y3 = psin((PH[2] + W[5] * m4)) * E[2] * q3, m3 = y3 * l3 * l3 * ix * u3
    const y2 = psin((PH[1] + W[3] * m3 + W[4] * m4)) * E[1] * q2, m2 = y2 * l2 * l2 * ix * u2
    const y1 = psin((PH[0] + W[0] * m2 + W[1] * m3 + W[2] * m4)) * E[0] * q1
    o[0] = 5 * W[10] * (0.25 + 0.75 * vel) * (W[6] * y1 * l1 + W[7] * y2 * l2 + W[8] * y3 * l3 + W[9] * y4 * l4)
    let x = PH[0] + dt * r1; PH[0] = x - Math.floor(x)
    x = PH[1] + dt * r2; PH[1] = x - Math.floor(x)
    x = PH[2] + dt * r3; PH[2] = x - Math.floor(x)
    x = PH[3] + dt * r4; PH[3] = x - Math.floor(x)
    if (++s.cnt >= 256) { s.cnt = 0; s.env[0] = E[0]; s.env[1] = E[1]; s.env[2] = E[2]; s.env[3] = E[3] }
  },

  // SVGA look: a routing schematic. Operators are boxes (number, ratio, level bar), modulation runs down right-angled
  // traces into the box it drives, carriers drop onto the output bus. Drag a box: up/down = level, sideways = ratio;
  // the gauge beside operator 4 is its feedback; the strip below holds the eight algorithms.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      const noteOf = oct => { const n = 60 + oct * 12, m = R(n), c = R((n - m) * 100); return NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1) + (c ? (c > 0 ? ' +' : ' ') + c : '') }
      const secs = v => v < 1 ? R(v * 1000) + ' MS' : v.toFixed(2) + ' S'
      const pct = v => R(v * 100) + '%'
      const ratioTxt = r => (r >= 10 ? r.toFixed(1) : r.toFixed(2)).replace(/\\.?0+$/, '')
      k.frame({ sub: 'PM·04 FOUR OPERATORS' })
      const s = k.screen(8, 30, 304, 172)  // 150 × 84 logical: the schematic
      const st = k.screen(8, 206, 304, 36) // 150 × 16 logical: the eight algorithms
      k.slider('tune', 8, 248, 94, { label: 'TUNE', bipolar: true, format: noteOf })
      k.slider('decay', 113, 248, 94, { label: 'DECAY', format: secs })
      k.slider('sustain', 218, 248, 94, { label: 'SUSTAIN', format: pct })
      k.slider('index', 8, 282, 146, { label: 'INDEX · ALL MODS', format: v => v.toFixed(2) })
      k.slider('fb', 166, 282, 146, { label: 'FEEDBACK · OP 4', format: pct })
      k.bay(6, 320, 308, 74)
      k.jackRow([['voct', 'in'], ['gate', 'in'], ['index', 'in'], ['vel', 'in']], 6, 338, 308)
      k.jackRow([['out', 'out']], 6, 374, 308)

      const algo = () => clamp(R(h.get('algo')), 0, NA - 1)
      const env = [1, 1, 1, 1]; let envAt = -1e9, step = 0
      h.on('frame', d => { if (d.env) { for (let n = 0; n < 4; n++) env[n] = d.env[n]; envAt = performance.now() } })
      h.on('power', on => { if (!on) envAt = -1e9 })

      // ---- schematic geometry (logical pixels)
      const CX = 75, ROWH = 18, COLW = 30, BW = 25, BH = 12, BUS = 80, TAGW = 30
      const ROW0 = LAYOUT.map(l => 62 - R((3 - Math.max(...l.map(c => c[1]))) * ROWH / 2)) // shallow graphs stand higher, on longer legs
      const box = (a, op) => [R(CX + LAYOUT[a][op][0] * COLW) - 12, R(ROW0[a] - LAYOUT[a][op][1] * ROWH)]
      const gauge = a => { const [x, y] = box(a, 3); return [x + BW + 3, y] }
      const hit = (x, y) => {
        const a = algo(), [gx, gy] = gauge(a)
        if (x >= gx - 1 && x <= gx + 14 && y >= gy - 1 && y <= gy + BH) return 4
        for (let op = 3; op >= 0; op--) { const [bx, by] = box(a, op); if (x >= bx - 1 && x <= bx + BW && y >= by - 1 && y <= by + BH) return op }
        return -1
      }
      // ---- gestures: a box = level (vertical) / ratio (horizontal, classic ratios; ⇧ = free), the gauge = feedback
      const touched = new Set(), set = (id, v) => { h.set(id, v); touched.add(id) }
      let grab = -1, axis = 0, x0 = 0, y0 = 0, l0 = 0, r0 = 0, i0 = 0, f0 = 0
      s.on({
        cursor: 'pointer', fine: true, // ⇧ = fine level + free ratio
        down(x, y, e) {
          if (x < TAGW && y < 10) { h.set('algo', (algo() + (e.shiftKey ? NA - 1 : 1)) % NA, true); return }
          grab = hit(x, y); if (grab < 0) return false
          x0 = x; y0 = y; axis = 0
          if (grab === 4) { f0 = h.get('fb'); return }
          l0 = h.get('l' + (grab + 1)); r0 = h.get('r' + (grab + 1)); i0 = 0
          RATIOS.forEach((r, n) => { if (Math.abs(Math.log(r / r0)) < Math.abs(Math.log(RATIOS[i0] / r0))) i0 = n })
        },
        move(x, y, e) {
          if (grab < 0) return
          const dx = x - x0, dy = y - y0, fine = 1
          if (grab === 4) { set('fb', clamp(f0 - dy / 40 * fine, 0, 1)); return }
          if (!axis && Math.hypot(dx, dy) > 2) axis = Math.abs(dy) >= Math.abs(dx) ? 1 : 2
          if (axis === 1) set('l' + (grab + 1), clamp(l0 - dy / 50 * fine, 0, 1))
          else if (axis === 2) set('r' + (grab + 1), e.shiftKey ? clamp(r0 * Math.pow(2, dx / 70), 0.25, 16) : RATIOS[clamp(i0 + R(dx / 6), 0, RATIOS.length - 1)])
        },
        up() { for (const id of touched) h.set(id, h.get(id), true); touched.clear(); grab = -1 },
        dbl(x, y) { const g = hit(x, y); for (const id of g === 4 ? ['fb'] : g >= 0 ? ['r' + (g + 1), 'l' + (g + 1)] : []) h.set(id, h.param(id).default, true) },
      })
      // the feedback gauge is a one-parameter control: the rack's contract (claims its region before the gestures above)
      h.control(s.canvas, 'fb', { hit: (x, y) => hit(x / s.scale, y / s.scale) === 4 })
      // each operator box's printed values also take the wheel, a typed value (right-click) and nothing else, so the box drag
      // stays as it is: the ratio digits (top row) = RATIO n, the level bar (bottom row) = LEVEL n. The ALG tag likewise.
      for (let op = 0; op < 4; op++) {
        const inBox = (x, y, top) => { x /= s.scale; y /= s.scale; const [bx, by] = box(algo(), op); return x >= bx - 1 && x <= bx + BW && (top ? y >= by - 1 && y < by + 7 : y >= by + 7 && y <= by + BH) }
        h.control(s.canvas, 'r' + (op + 1), { drag: false, dbl: false, hit: (x, y) => inBox(x, y, true) })
        h.control(s.canvas, 'l' + (op + 1), { drag: false, dbl: false, hit: (x, y) => inBox(x, y, false) })
      }
      h.control(s.canvas, 'algo', { drag: false, dbl: false, hit: (x, y) => x / s.scale < TAGW && y / s.scale < 10 })
      const CELL = st.w / NA
      st.on({ cursor: 'pointer', down(x) { h.set('algo', clamp(Math.floor(x / CELL), 0, NA - 1), true) } })

      /** a right-angled trace as a list of pixels, in the direction the signal runs */
      const trace = (...c) => {
        const out = []
        for (let i = 1; i < c.length; i++) {
          let [x, y] = c[i - 1]; const [tx, ty] = c[i], sx = Math.sign(tx - x), sy = Math.sign(ty - y)
          while (x !== tx || y !== ty) { out.push([x, y]); x += sx; y += sy }
        }
        out.push(c[c.length - 1]); return out
      }
      const run = (pts, lv, on) => { // brightness = how hard it drives; lit dots march towards the target while it does
        const base = lv > 0.66 ? P.a3 : lv > 0.33 ? P.a2 : lv > 0.02 ? P.a1 : P.a0
        pts.forEach(([x, y], i) => s.px(x, y, on && ((i - step) % 5 + 5) % 5 === 0 ? P.white : base))
      }

      k.tick(() => {
        step++
        const a = algo(), live = h.powered && performance.now() - envAt < 300, ix = Math.min(1, h.live('index'))
        const L = op => h.get('l' + (op + 1)), E = op => live ? env[op] : 1
        s.clear(P.void)
        for (let y = 14; y < BUS; y += 6) for (let x = 3; x < s.w; x += 6) s.px(x, y, P.a0)
        // the output bus
        s.rect(3, BUS, 130, 1, P.a2); s.rect(3, BUS + 1, 130, 1, P.a0)
        s.rect(133, BUS - 1, 1, 3, P.a2); s.px(134, BUS, P.a2)
        s.text(137, BUS - 2, 'OUT', P.ink)
        for (let op = 0; op < 4; op++) if (ALGS[a][6 + op]) {
          const [x, y] = box(a, op), lv = L(op) * E(op)
          run(trace([x + 12, y + BH], [x + 12, BUS - 1]), lv, lv > 0.02)
        }
        // modulation traces: down from the modulator, across, into the top of what it drives
        for (const [f, to, w] of EDGES) if (ALGS[a][w]) {
          const [fx, fy] = box(a, f), [tx, ty] = box(a, to), lv = L(f) * ix * E(f)
          run(trace([fx + 12, fy + BH], [fx + 12, ty - 3], [tx + 12, ty - 3], [tx + 12, ty - 1]), lv, lv > 0.02)
          s.rect(tx + 11, ty - 2, 3, 1, P.ink); s.px(tx + 12, ty - 1, P.ink)
        }
        // feedback gauge on operator 4
        { const [gx, gy] = gauge(a), fb = h.get('fb'), hot = grab === 4, n = R(fb * (BH - 2))
          s.rect(gx - 3, gy + 2, 3, 1, fb > 0.02 ? P.a3 : P.a1); s.rect(gx - 3, gy + BH - 3, 3, 1, fb > 0.02 ? P.a3 : P.a1)
          s.rect(gx, gy, 5, BH, P.void); s.box(gx, gy, 5, BH, hot ? P.gold : P.a2)
          if (n) s.rect(gx + 1, gy + BH - 1 - n, 3, n, hot ? P.gold : P.a3)
          s.text(gx + 7, gy + 3, 'FB', hot ? P.gold : fb > 0.02 ? P.ink : P.dim) }
        // operators
        for (let op = 0; op < 4; op++) {
          const [x, y] = box(a, op), car = !!ALGS[a][6 + op], lv = L(op), hot = grab === op, n = R(lv * (BW - 4))
          s.rect(x, y, BW, BH, car ? P.a0 : P.void); s.box(x, y, BW, BH, hot ? P.gold : car ? P.a3 : P.a2)
          if (car) s.rect(x + 1, y + BH, BW - 2, 1, P.a1)
          s.text(x + 2, y + 2, String(op + 1), car ? P.white : P.dim)
          const rt = ratioTxt(h.get('r' + (op + 1)))
          s.text(x + BW - 2 - s.textW(rt), y + 2, rt, hot && axis === 2 ? P.gold : P.ink)
          s.rect(x + 2, y + 8, BW - 4, 2, P.black)
          if (n) s.rect(x + 2, y + 8, n, 2, hot && axis === 1 ? P.gold : car ? P.a3 : P.a2)
          if (live) { const m = R(lv * env[op] * (BW - 4)); if (m) s.rect(x + 2, y + 8, m, 1, P.teal) }
        }
        // top line: the algorithm key, and either the hint or what is being dragged
        s.rect(0, 0, TAGW, 9, P.a0); s.box(0, 0, TAGW, 9, P.a2)
        s.text(2, 2, 'ALG ' + (a + 1), P.white); s.text(TAGW - 5, 2, '>', P.a3)
        const tip = grab === 4 ? 'FEEDBACK ' + pct(h.get('fb')) : grab >= 0 ? \`OP\${grab + 1}  X\${ratioTxt(h.get('r' + (grab + 1)))}  LEVEL \${pct(L(grab))}\` : 'DRAG OP | LEVEL <> RATIO'
        s.text(s.w - 1 - s.textW(tip), 2, tip, grab >= 0 ? P.gold : P.dim)

        // ---- algorithm strip
        st.clear(P.void)
        for (let n = 0; n < NA; n++) {
          const x = R(n * CELL), w = R((n + 1) * CELL) - x - 1, on = n === a
          if (on) st.rect(x, 0, w, st.h, P.a0)
          st.box(x, 0, w, st.h, on ? P.gold : P.a0)
          const px = op => x + (w >> 1) + R(LAYOUT[n][op][0] * 4), py = op => 12 - R(LAYOUT[n][op][1] * 3.3)
          for (const [f, to, wi] of EDGES) if (ALGS[n][wi]) st.line(px(f), py(f), px(to), py(to), on ? P.ink : P.a2)
          for (let op = 0; op < 4; op++) {
            const car = ALGS[n][6 + op]
            st.rect(px(op) - 1, py(op) - 1, 3, 3, car ? (on ? P.white : P.a3) : P.void); if (!car) st.box(px(op) - 1, py(op) - 1, 3, 3, on ? P.ink : P.dim)
          }
          st.text(x + 2, 2, String(n + 1), on ? P.gold : P.dim)
        }
        k.status('ALG ' + (a + 1))
      }, 15)
    },
  } },

  ui(root, h) {
    const k = kit(root, h, ['#1d2416f2', '#10140cf2', '#070906f5']), { W, A, set, say, clamp } = k, ac = h.accent
    const SX = 10, SY = 46, SW = W - 20, SH = 186, CX = W / 2, ROW0 = SY + SH - 32, ROWH = 38, COLW = 62, R = 13, BUS = SY + SH - 9
    const TY = 238, TH = 32, TW = 34, TG = 4
    const algo = () => clamp(Math.round(h.get('algo')), 0, NA - 1)
    const target = (a, op) => [CX + LAYOUT[a][op][0] * COLW, ROW0 - LAYOUT[a][op][1] * ROWH]
    const pos = [0, 1, 2, 3].map(op => target(algo(), op))
    const env = [1, 1, 1, 1]; let envAt = -1e9, t = 0
    h.on('frame', d => { if (d.env) { for (let n = 0; n < 4; n++) env[n] = d.env[n]; envAt = performance.now() } })
    const ratioTxt = r => { const s = r.toFixed(2); return s.endsWith('.00') ? s.slice(0, -3) : s.endsWith('0') ? s.slice(0, -1) : s }
    const loop = () => [pos[3][0] + R + 12, pos[3][1]]

    ;['voct', 'gate', 'index', 'vel'].forEach((id, n) => k.place(id, 'in', 44 + n * 46, 369))
    k.place('out', 'out', 270, 369)

    // feedback loop on operator 4
    const fbZ = { cursor: 'ns-resize',
      hit: (x, y) => { const [lx, ly] = loop(); return Math.hypot(x - lx, y - ly) < 9 }, start() {} }
    k.zones.push(fbZ)
    const fbTip = v => { const [lx, ly] = loop(); say('FEEDBACK ' + Math.round(v * 100) + '%', lx, ly - 20) }
    h.control(k.cv, 'fb', { hit: fbZ.hit, active: on => { fbZ.on = on; if (on) fbTip(h.get('fb')) }, change: fbTip }) // the rack's control contract
    // operators: vertical = level, horizontal = ratio (stepped through the classic ratios; shift = free)
    const opZ = [0, 1, 2, 3].map(op => {
      const rid = 'r' + (op + 1), lid = 'l' + (op + 1)
      const z = { cursor: 'move', reset: [rid, lid], fine: true, // ⇧ = fine level + free ratio
        hit: (x, y) => Math.hypot(x - pos[op][0], y - pos[op][1]) < R + 4,
        start(x, y) {
          const l0 = h.get(lid), r0 = h.get(rid); let axis = 0, i0 = 0
          RATIOS.forEach((r, n) => { if (Math.abs(Math.log(r / r0)) < Math.abs(Math.log(RATIOS[i0] / r0))) i0 = n })
          return { move(qx, qy, e) {
            const dx = qx - x, dy = qy - y
            if (!axis && Math.hypot(dx, dy) > 4) axis = Math.abs(dy) >= Math.abs(dx) ? 1 : 2
            if (axis === 1) set(lid, l0 - dy / 110)
            else if (axis === 2) set(rid, e.shiftKey ? r0 * Math.pow(2, dx / 160) : RATIOS[clamp(i0 + Math.round(dx / 13), 0, RATIOS.length - 1)])
            say(\`OP\${op + 1}  ×\${ratioTxt(h.get(rid))}  ·  \${Math.round(h.get(lid) * 100)}%\`, pos[op][0], pos[op][1] - R - 16)
          } }
        } }
      k.zones.push(z); return z
    })
    // algorithm strip: eight small graphs; the ALG tag on the screen steps through them
    const cellX = a => SX + a * (TW + TG)
    const stripZ = { cursor: 'pointer',
      hit: (x, y) => y >= TY && y <= TY + TH && x >= SX && x <= SX + SW && (x - SX) % (TW + TG) <= TW,
      start(x) { h.set('algo', clamp(Math.floor((x - SX) / (TW + TG)), 0, NA - 1), true) } }
    k.zones.push(stripZ)
    const stepZ = { cursor: 'pointer',
      hit: (x, y) => x > SX + 2 && x < SX + 62 && y > SY + 2 && y < SY + 26,
      start(x, y, e) { h.set('algo', (algo() + (e.shiftKey ? NA - 1 : 1)) % NA, true) } }
    k.zones.push(stepZ)
    // the values printed on each orb also take the wheel and a typed value (right-click), leaving the orb's drag as it is:
    // the ratio digits in the middle = RATIO n, the level ring around them = LEVEL n. The ALG tag likewise.
    for (let op = 0; op < 4; op++) {
      const d = (x, y) => Math.hypot(x - pos[op][0], y - pos[op][1])
      h.control(k.cv, 'r' + (op + 1), { drag: false, dbl: false, hit: (x, y) => d(x, y) < 10 })
      h.control(k.cv, 'l' + (op + 1), { drag: false, dbl: false, hit: (x, y) => d(x, y) >= 10 && d(x, y) < R + 5 })
    }
    h.control(k.cv, 'algo', { drag: false, dbl: false, hit: stepZ.hit })
    const secs = v => v < 1 ? Math.round(v * 1000) + 'MS' : v.toFixed(2) + 'S'
    const rails = [
      k.slim(14, 294, 84, 'tune', 'TUNE', v => k.note(v)[0], { snap: k.snapSemi, travel: 220, ticks: 6 }),
      k.slim(116, 294, 88, 'decay', 'DECAY', secs),
      k.slim(222, 294, 84, 'sustain', 'SUSTAIN', v => Math.round(v * 100) + '%'),
      k.slim(14, 326, 138, 'index', 'INDEX ▸ ALL MODULATORS', v => v.toFixed(2), { long: 'INDEX' }),
      k.slim(168, 326, 138, 'fb', 'FEEDBACK ▸ OP 4', v => Math.round(v * 100) + '%', { long: 'FEEDBACK' }),
    ]

    function mini(c, a, x, y, on) {
      k.rr(c, x + 0.5, y + 0.5, TW - 1, TH - 1, 5); c.fillStyle = on ? A(ac, 0.2) : '#00000070'; c.fill()
      c.strokeStyle = on ? ac : '#ffffff22'; c.lineWidth = 1; c.stroke()
      const px = op => x + TW / 2 + LAYOUT[a][op][0] * 8.2, py = op => y + TH - 6.5 - LAYOUT[a][op][1] * 6.6
      c.strokeStyle = on ? '#ffffffd0' : '#ffffff70'; c.beginPath()
      for (const [f, to, w] of EDGES) if (ALGS[a][w]) { c.moveTo(px(f), py(f)); c.lineTo(px(to), py(to)) }
      c.stroke()
      for (let op = 0; op < 4; op++) {
        const car = ALGS[a][6 + op]
        c.beginPath(); c.arc(px(op), py(op), 2.4, 0, TAU); c.fillStyle = car ? (on ? ac : A(ac, 0.75)) : '#0b0e08'; c.fill()
        if (!car) { c.strokeStyle = on ? '#fff' : '#ffffffa0'; c.stroke() }
      }
      c.font = '6px Silkscreen, monospace'; c.textAlign = 'left'; c.fillStyle = on ? '#fff' : '#ffffff70'; c.fillText(String(a + 1), x + 4, y + 9)
    }
    function bg(c) {
      k.slab(c, 'FM·4', 'PM·Ø4 ── FOUR OPERATORS · EIGHT GRAPHS')
      k.screen(c, SX, SY, SW, SH)
      // a faint lattice of concentric sidebands behind the graph
      c.save(); k.rr(c, SX, SY, SW, SH, 7); c.clip()
      const gl = c.createRadialGradient(CX, BUS + 30, 10, CX, BUS + 30, 240); gl.addColorStop(0, A(ac, 0.2)); gl.addColorStop(0.6, A(ac, 0.03)); gl.addColorStop(1, A(ac, 0))
      c.fillStyle = gl; c.fillRect(SX, SY, SW, SH)
      c.lineWidth = 1
      for (let n = 1; n <= 9; n++) { c.strokeStyle = A(ac, 0.11 - n * 0.008); c.beginPath(); c.ellipse(CX, BUS + 30, n * 30, n * 22, 0, 0, TAU); c.stroke() }
      c.restore()
      k.plate(c, 8, 346, 214, 48, 'IN')
      k.plate(c, 228, 346, W - 236, 48, 'OUT', true)
    }
    function orb(c, x, y, car, e, hot) {
      const gr = c.createRadialGradient(x - R * 0.32, y - R * 0.44, 1, x, y, R)
      if (car) { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.28, '#eaffa6'); gr.addColorStop(0.7, ac); gr.addColorStop(1, '#4d6a10') }
      else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.22, '#9aa58c'); gr.addColorStop(0.6, '#2c3324'); gr.addColorStop(1, '#090b07') }
      c.save(); c.shadowColor = ac; c.shadowBlur = (car ? 6 : 2) + e * 12 + (hot ? 6 : 0)
      c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = gr; c.fill(); c.restore()
      c.strokeStyle = car ? '#ffffffb0' : A(ac, 0.7); c.lineWidth = 1; c.stroke()
    }
    function draw(c, dt) {
      t += dt
      const a = algo(), live = performance.now() - envAt < 300
      for (let op = 0; op < 4; op++) { const [tx, ty] = target(a, op), q = dt ? Math.min(1, dt * 12) : 1; pos[op][0] += (tx - pos[op][0]) * q; pos[op][1] += (ty - pos[op][1]) * q }
      c.save(); c.beginPath(); c.rect(SX + 1, SY + 1, SW - 2, SH - 2); c.clip()
      // the output bus
      const bg2 = c.createLinearGradient(SX, 0, SX + SW, 0); bg2.addColorStop(0, A(ac, 0)); bg2.addColorStop(0.2, A(ac, 0.8)); bg2.addColorStop(1, A(ac, 0.8))
      c.fillStyle = bg2; c.fillRect(SX + 8, BUS, SW - 44, 2)
      c.font = '6px Silkscreen, monospace'; c.textAlign = 'right'; c.fillStyle = ac; c.fillText('Σ OUT', SX + SW - 7, BUS + 3.5)
      c.lineCap = 'round'
      for (let op = 0; op < 4; op++) if (ALGS[a][6 + op]) {
        const [x, y] = pos[op], lv = h.get('l' + (op + 1)) * (live ? env[op] : 1)
        c.strokeStyle = A(ac, 0.3 + 0.7 * lv); c.lineWidth = 1 + 2 * lv; c.beginPath(); c.moveTo(x, y + R + 3); c.lineTo(x, BUS); c.stroke()
      }
      // modulation edges: thickness = how hard the modulator is driving, dashes run towards the target
      for (const [f, to, w] of EDGES) if (ALGS[a][w]) {
        const [x0, y0] = pos[f], [x1, y1] = pos[to], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L
        const lv = h.get('l' + (f + 1)) * Math.min(1, h.live('index')) * (live ? env[f] : 1)
        const ax = x0 + ux * (R + 4), ay = y0 + uy * (R + 4), bx = x1 - ux * (R + 10), by = y1 - uy * (R + 10)
        c.strokeStyle = '#ffffff30'; c.lineWidth = 1; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke()
        c.strokeStyle = A('#f4ffd0', 0.35 + 0.65 * lv); c.lineWidth = 1 + 2.2 * lv; c.setLineDash([3, 4]); c.lineDashOffset = -t * 22
        c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.setLineDash([])
        c.fillStyle = '#f4ffd0'; c.beginPath(); c.moveTo(x1 - ux * (R + 4.5), y1 - uy * (R + 4.5)); c.lineTo(bx - uy * 3.5, by + ux * 3.5); c.lineTo(bx + uy * 3.5, by - ux * 3.5); c.closePath(); c.fill()
      }
      // feedback loop
      { const [lx, ly] = loop(), fb = h.get('fb'), hot = k.isOn(fbZ)
        c.strokeStyle = '#ffffff35'; c.lineWidth = 1; c.beginPath(); c.arc(lx, ly, 6.5, 0, TAU); c.stroke()
        c.strokeStyle = hot ? '#fff' : ac; c.lineWidth = 2.2; c.shadowColor = ac; c.shadowBlur = hot ? 8 : 3
        c.beginPath(); c.arc(lx, ly, 6.5, Math.PI * 0.6, Math.PI * 0.6 + Math.max(0.03, fb) * TAU); c.stroke(); c.shadowBlur = 0
        c.font = '6px Silkscreen, monospace'; c.textAlign = 'left'; c.fillStyle = hot ? '#fff' : '#ffffffa0'; c.fillText('FB', lx + 10, ly + 2.5) }
      // operators
      for (let op = 0; op < 4; op++) {
        const [x, y] = pos[op], car = !!ALGS[a][6 + op], lv = h.get('l' + (op + 1)), hot = k.isOn(opZ[op]), e = live ? env[op] : 0.35
        c.strokeStyle = '#ffffff22'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, R + 3, Math.PI * 0.75, Math.PI * 2.25); c.stroke()
        c.strokeStyle = hot ? '#ffffff' : ac; c.beginPath(); c.arc(x, y, R + 3, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * lv)); c.stroke()
        orb(c, x, y, car, e * lv, hot)
        const rt = ratioTxt(h.get('r' + (op + 1)))
        c.textAlign = 'center'; c.font = (rt.length > 3 ? 12 : rt.length > 2 ? 14 : 17) + 'px VT323, monospace'
        c.fillStyle = car ? '#0c1203' : '#ffffff'; c.fillText(rt, x, y + (rt.length > 2 ? 4.5 : 5.5))
        c.font = '6px Silkscreen, monospace'; c.textAlign = 'right'; c.fillStyle = car ? ac : '#ffffffb0'; c.fillText(String(op + 1), x - R - 3, y - R + 2)
      }
      c.restore()
      // screen microtype
      const nc = ALGS[a].slice(6).reduce((x, y) => x + y, 0), hot = k.isOn(stepZ)
      k.rr(c, SX + 5.5, SY + 5.5, 54, 18, 4); c.fillStyle = hot ? A(ac, 0.25) : '#00000080'; c.fill(); c.strokeStyle = A(ac, hot ? 1 : 0.5); c.lineWidth = 1; c.stroke()
      c.textAlign = 'left'; c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffffb0'; c.fillText('ALG', SX + 11, SY + 17)
      c.font = '18px VT323, monospace'; c.fillStyle = ac; c.fillText(String(a + 1), SX + 31, SY + 19.5)
      c.font = '6px Silkscreen, monospace'; c.fillStyle = '#ffffffb0'; c.fillText('▸', SX + 48, SY + 17)
      c.textAlign = 'right'; c.fillStyle = '#ffffff90'
      c.fillText(nc + (nc > 1 ? ' CARRIERS' : ' CARRIER') + ' · ' + (4 - nc) + ' MOD', SX + SW - 8, SY + 13)
      c.textAlign = 'left'; c.fillStyle = '#ffffff60'
      c.fillText('DRAG AN ORB', SX + 8, SY + 36); c.fillText('VERT ▸ LEVEL', SX + 8, SY + 45); c.fillText('HORIZ ▸ RATIO', SX + 8, SY + 54)
      k.glass(c, SX, SY, SW, SH)
      for (let n = 0; n < NA; n++) mini(c, n, cellX(n), TY, n === a)
      for (const r of rails) r(c)
    }
    return k.run(bg, draw)
  },
}
`;export{t as default};
