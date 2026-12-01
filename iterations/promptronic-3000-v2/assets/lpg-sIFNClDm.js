const t=`// ---- micro UI kit (same shape in every hronir fx UI) ----
const TAU = Math.PI * 2
const nrm = (pd, v) => { const t = pd.curve === 'exp' ? Math.log(v / pd.min) / Math.log(pd.max / pd.min) : (v - pd.min) / (pd.max - pd.min); return t < 0 ? 0 : t > 1 ? 1 : t }
const dnm = (pd, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return pd.curve === 'exp' ? pd.min * Math.pow(pd.max / pd.min, t) : pd.min + t * (pd.max - pd.min) }
function kit(root, h) {
  const W = h.width, H = h.height, dpr = Math.min(3, devicePixelRatio || 1)
  const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
  Object.assign(cv.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', touchAction: 'none' })
  root.appendChild(cv)
  const g = cv.getContext('2d'), zones = [], k = { g, W, H, dpr, zones, active: null, hover: null }
  k.P = id => h.def.params.find(p => p.id === id)
  k.t = id => nrm(k.P(id), h.get(id))
  k.place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
  const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
  const find = (x, y) => { for (let n = zones.length - 1; n >= 0; n--) if (zones[n].hit(x, y)) return zones[n]; return null }
  /** ⇧ ×0.1, ⌘/Ctrl ×0.01 — the rack's fine-drag factors */
  const fineOf = e => e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
  // one-parameter zones (a relative drag: range / 'h' / 'v' / 'hv', or ctl: 'x' | 'y' for sliders) follow the rack's control
  // contract through h.control: 200 px = full range, ⇧/⌘ fine, double-click = default, wheel after a rest, right-click = type.
  // A zone that also has click() still gets it on a tap. Other zones (direct manipulation, drag(x, y) → 0..1) keep this handler.
  let tap = null
  cv.addEventListener('pointerdown', e => { if (e.button) { tap = null; return } const [x, y] = local(e); tap = { x, y, z: find(x, y) } }, true)
  cv.addEventListener('pointerup', e => { const t = tap; tap = null; if (!t || !t.z || !t.z.bound || !t.z.click) return; const [x, y] = local(e); if (Math.abs(x - t.x) + Math.abs(y - t.y) < 3) t.z.click(t.x, t.y) })
  const bind = z => {
    const dm = z.drag || (z.range ? 'v' : null)
    if (!z.id || z.own || !(z.ctl || dm === 'h' || dm === 'v' || dm === 'hv')) return
    z.bound = true
    h.control(cv, z.id, { axis: z.ctl ? (z.ctl === 'y' ? 'y' : 'x') : dm === 'v' ? 'y' : 'x', hit: (x, y) => find(x, y) === z,
      active: on => { if (on) k.active = z; else if (k.active === z) k.active = null } })
  }
  zones.push = (...zs) => { for (const z of zs) { Array.prototype.push.call(zones, z); bind(z) } return zones.length }
  cv.addEventListener('pointerdown', e => {
    const [x0, y0] = local(e), z = find(x0, y0); if (!z || z.bound) return
    e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
    const pd = k.P(z.id), dm = z.drag || (z.range ? 'v' : null); let moved = false, lx = x0, ly = y0, fx = x0, fy = y0
    k.active = z
    const move = ev => {
      const [x, y] = local(ev)
      const f = fineOf(ev); fx += (x - lx) * f; fy += (y - ly) * f; lx = x; ly = y // ⇧/⌘ slow the motion without a jump
      if (!moved && Math.abs(x - x0) + Math.abs(y - y0) < 3) return
      moved = true
      if (typeof dm === 'function') h.set(z.id, dnm(pd, dm(fx, fy)))
    }
    const up = () => {
      cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up)
      if (moved && dm) h.set(z.id, h.get(z.id), true); else if (!moved && z.click) z.click(x0, y0)
      k.active = null
    }
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
  })
  cv.addEventListener('dblclick', e => { const [x, y] = local(e), z = find(x, y); if (!z || z.bound) return; e.stopPropagation(); if (z.drag || z.range) h.set(z.id, k.P(z.id).default, true) })
  cv.addEventListener('pointermove', e => { if (k.active) return; const [x, y] = local(e), z = find(x, y); k.hover = z; cv.style.cursor = z ? z.cursor || 'ns-resize' : 'default' })
  cv.addEventListener('pointerleave', () => { k.hover = null })
  k.fmt = (id, v = h.get(id)) => {
    const pd = k.P(id)
    if (pd.unit === 's') return v < 1 ? (v * 1000).toFixed(v < 0.01 ? 1 : 0) + ' ms' : v.toFixed(v < 10 ? 2 : 1) + ' s'
    if (pd.unit === 'Hz') return v >= 1000 ? (v / 1000).toFixed(v < 10000 ? 1 : 0) + ' kHz' : Math.round(v) + ' Hz'
    return Math.round(v * 100) + '%'
  }
  // dark glass slab + an LCD pill for readouts
  k.slab = (x, y, w, hh, r, accent) => {
    const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#20252fef'); gr.addColorStop(0.5, '#0e1117f2'); gr.addColorStop(1, '#06080bf5')
    g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, hh, r); g.fill()
    g.strokeStyle = '#ffffff1c'; g.lineWidth = 1; g.beginPath(); g.roundRect(x + 0.5, y + 0.5, w - 1, hh - 1, r); g.stroke()
    const sh = g.createLinearGradient(0, y, 0, y + 40); sh.addColorStop(0, '#ffffff14'); sh.addColorStop(1, '#ffffff00')
    g.fillStyle = sh; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, 40, r - 2); g.fill()
    g.fillStyle = accent; g.globalAlpha = 0.55; g.fillRect(x + r, y + 0.5, w - 2 * r, 1); g.globalAlpha = 1
  }
  k.title = (name, micro, accent, y = 20) => {
    const fit = (s, px) => { for (let ls = px; ls >= 0; ls -= 0.5) { g.letterSpacing = ls + 'px'; if (g.measureText(s).width <= W - 22) return ls } return 0 }
    if (k.artC) { const tb = g.createLinearGradient(0, 0, 0, y + 22); tb.addColorStop(0, '#07090ce0'); tb.addColorStop(0.7, '#07090cb0'); tb.addColorStop(1, '#07090c00'); g.fillStyle = tb; g.beginPath(); g.roundRect(1, 1, W - 2, y + 21, [13, 13, 0, 0]); g.fill() } // keep the name legible over artwork
    g.textAlign = 'center'; g.fillStyle = accent; g.font = '10px Michroma, sans-serif'; const ls = fit(name, 3); g.fillText(name, W / 2 + ls / 2, y)
    g.fillStyle = '#ffffff66'; g.font = '6px Silkscreen, monospace'; fit(micro, 1); g.fillText(micro, W / 2, y + 11); g.letterSpacing = '0px'
  }
  k.micro = (s, x, y, color = '#ffffff70', align = 'left') => { g.textAlign = align; g.fillStyle = color; g.font = '6px Silkscreen, monospace'; g.fillText(s, x, y) }
  k.readout = (s, x, y, accent) => {
    g.font = '15px VT323, monospace'; g.textAlign = 'center'
    const w = g.measureText(s).width + 12; x = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x))
    g.fillStyle = '#020809ee'; g.beginPath(); g.roundRect(x - w / 2, y - 11, w, 15, 4); g.fill()
    g.strokeStyle = accent + '99'; g.lineWidth = 1; g.stroke()
    g.fillStyle = '#fff'; g.shadowColor = accent; g.shadowBlur = 6; g.fillText(s, x, y); g.shadowBlur = 0
  }
  // slim horizontal slider: label left, value right, thin track, pill cap
  k.slim = (id, x, y, w, label, accent, track) => {
    const t = k.t(id), on = k.active?.id === id || k.hover?.id === id
    k.micro(label, x, y - 5, on ? accent : '#ffffff80'); k.micro(k.fmt(id), x + w, y - 5, '#ffffff55', 'right')
    if (track) { g.fillStyle = track; g.fillRect(x, y, w, 3) } else { g.fillStyle = '#ffffff18'; g.fillRect(x, y, w, 3); g.fillStyle = accent + 'aa'; g.fillRect(x, y, w * t, 3) }
    const cx = x + w * t
    g.fillStyle = on ? '#fff' : '#d8dde4'; g.shadowColor = accent; g.shadowBlur = on ? 8 : 3
    g.beginPath(); g.roundRect(cx - 2.5, y - 4, 5, 11, 2.5); g.fill(); g.shadowBlur = 0
  }
  k.slimZone = (id, x, y, w, extra = {}) => zones.push({ id, hit: (px, py) => px > x - 6 && px < x + w + 6 && py > y - 12 && py < y + 10, ctl: 'x', cursor: 'ew-resize', ...extra })
  k.hexToRgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
  // skin artwork: loaded once, composed into an offscreen layer by prep(ctx, img); the UI paints fine without it
  k.art = prep => {
    if (!h.art) return
    const img = new Image()
    img.onload = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); prep(x, img); k.artC = c; h.wake() }
    img.src = h.art
  }
  k.drawArt = (a = 1) => { if (!k.artC) return; g.globalAlpha = a; g.drawImage(k.artC, 0, 0, W, H); g.globalAlpha = 1 }
  // soft mask helpers for prep(): fade to transparent toward the rim of a rect / around a centre
  k.maskRect = (x, x0, y0, w, hh, f) => {
    x.globalCompositeOperation = 'destination-in'
    const gx = x.createLinearGradient(x0, 0, x0 + w, 0); gx.addColorStop(0, '#0000'); gx.addColorStop(f / w, '#000f'); gx.addColorStop(1 - f / w, '#000f'); gx.addColorStop(1, '#0000')
    x.fillStyle = gx; x.fillRect(x0, y0, w, hh)
    const gy = x.createLinearGradient(0, y0, 0, y0 + hh); gy.addColorStop(0, '#0000'); gy.addColorStop(f / hh, '#000f'); gy.addColorStop(1 - f / hh, '#000f'); gy.addColorStop(1, '#0000')
    x.fillStyle = gy; x.fillRect(x0, y0, w, hh)
    x.globalCompositeOperation = 'source-over'
  }
  k.maskRadial = (x, cx, cy, r0, r1) => {
    x.globalCompositeOperation = 'destination-in'
    const gr = x.createRadialGradient(cx, cy, r0, cx, cy, r1); gr.addColorStop(0, '#000f'); gr.addColorStop(1, '#0000')
    x.fillStyle = gr; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'
  }
  /** paint on the rack's shared scheduler (h.tick): culled off screen, asleep while the engine is off and nobody touches it */
  k.run = (draw, fps = 30) => {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => h.wake())
    const stop = h.tick((t, dt) => { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); draw(dt) }, fps)
    return { destroy() { stop() } }
  }
  return k
}


export default {
  id: 'lpg', name: 'LPG', category: 'filter', hp: 6, poly: true, version: '1.0.0', author: 'hronir',
  material: 'smoke', accent: '#ff7b3a', chrome: 'none', art: '/skins/lpg.webp',
  description: 'Low pass gate with a vactrol model: fast attack, slow program-dependent decay. Hit STRIKE with a trigger for plucky west-coast bongo tones.',
  inputs: [{ id: 'in', name: 'IN' }, { id: 'cv', name: 'CV', kind: 'cv' }, { id: 'strike', name: 'STRIKE', kind: 'trig' }],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'offset', name: 'OFFSET', min: 0, max: 1, default: 0 },
    { id: 'decay', name: 'DECAY', min: 0.03, max: 3, default: 0.35, curve: 'exp', unit: 's' },
    { id: 'mode', name: 'MODE', min: 0, max: 2, default: 0, step: 1, widget: 'select', options: ['COMBO', 'VCA', 'LP'] },
    { id: 'res', name: 'RES', min: 0, max: 0.9, default: 0.1 },
  ],
  displays: [{ id: 'glow', type: 'meter', source: 'lvl' }],
  publish: ['lvl'],
  live: { offset: 'tg' }, // OFFSET + CV: where the vactrol is heading
  init(sr) { return { sr, lvl: 0, tg: 0, a: 0, b: 0, st: 0, dn: 1e-20, hit: 0, rq: -1, k: 2, ks: 1 - Math.exp(-1 / (0.0004 * sr)), cv: -1, cl: 1, xk: 1 - Math.exp(-1 / (0.0015 * sr)) } },
  tick(i, o, p, s) {
    // STRIKE flashes the vactrol: a ~1 ms rise to full (an instant jump would click), then the slow program-dependent fall
    if (i[2] > 1 && s.st <= 1) s.hit = 1
    s.st = i[2]
    if (s.hit) { s.lvl += (1.05 - s.lvl) * s.ks; if (s.lvl >= 1) { s.lvl = 1; s.hit = 0 } }
    let tgt = i[1] * 0.1 + p[0]
    tgt = tgt < 0 ? 0 : tgt > 1 ? 1 : tgt
    s.tg = tgt
    if (!s.hit) {
      if (tgt > s.lvl) s.lvl += (tgt - s.lvl) * (1 - Math.exp(-1 / (0.002 * s.sr)))
      else s.lvl += (tgt - s.lvl) * (1 - Math.exp(-1 / (p[1] * s.sr * (1.6 - s.lvl))))
    }
    const l = s.lvl, mode = p[2]
    // MODE is a crossfade, not a switch: cv = how much of the plain VCA path, cl = how much the gate also closes the
    // filter path's level (1 in COMBO, 0 in LP). Both glide over ~5 ms, and the filter keeps running in VCA mode so its
    // state is current when you switch back (an instant switch clicked).
    const tv = mode === 1 ? 1 : 0, tl = mode === 2 ? 0 : 1
    if (s.cv < 0) { s.cv = tv; s.cl = tl }
    s.cv += (tv - s.cv) * s.xk; s.cl += (tl - s.cl) * s.xk
    const gamp = l * (0.6 + 0.4 * l), amp = 1 + (gamp - 1) * s.cl
    // 2-pole low-pass, zero-delay-feedback state-variable form: unconditionally stable while the vactrol sweeps it.
    // Damping follows the old cascade's 2 − 2.5·RES up to ~0.7 and levels out at Q ≈ 8 (the cascade went unstable past 0.8).
    let w = 3.14159265359 * 30 * Math.pow(2, l * 9.4) / s.sr
    w = w > 1.35 ? 1.35 : w
    const w2 = w * w, g = w * (15 - w2) / (15 - 6 * w2) // tan(w), Padé
    if (p[3] !== s.rq) { s.rq = p[3]; const t = 1 - p[3] / 0.9; s.k = 0.12 + 1.88 * Math.pow(t > 0 ? t : 0, 1.4) }
    s.dn = -s.dn // ±1e-20: the states never decay into denormals
    const a1 = 1 / (1 + g * (g + s.k)), v3 = i[0] + s.dn - s.b
    const v1 = a1 * s.a + g * a1 * v3, v2 = s.b + g * v1
    s.a = 2 * v1 - s.a; s.b = 2 * v2 - s.b
    let y = v2 * amp
    const ay = y < 0 ? -y : y
    if (ay > 6) y = (y < 0 ? -1 : 1) * (6 + 4 * Math.tanh((ay - 6) * 0.25)) // resonant peaks round off at ±10 V
    const cv = s.cv
    o[0] = cv < 1e-6 ? y : cv > 0.999999 ? i[0] * gamp : y + (i[0] * gamp - y) * cv
  },
  ui(root, h) {
    const k = kit(root, h), { g, W, H } = k, A = h.accent
    const BX = 60, BYc = 104, BR = 34 // bulb centre + glass radius
    const AS = 0.38 // artwork scale: its bulb glow sits at (318, 865) in the 640×960 image
    const HN = 96, hist = new Float32Array(HN).fill(h.get("offset")) // afterglow history (one sample per ~33 ms)
    let lvl = h.get('offset'), lastFrame = -1e9, clock = 0, hAcc = 0, hint = 0, hi = 0
    h.on('frame', d => { if (typeof d.lvl === 'number') { lvl = d.lvl; lastFrame = clock } })
    // the vactrol law from tick(): fast attack, slower program-dependent release
    const step = (l, tgt, dt) => tgt > l ? l + (tgt - l) * (1 - Math.exp(-dt / 0.002)) : l + (tgt - l) * (1 - Math.exp(-dt / (h.get('decay') * (1.6 - l))))

    k.art((x, img) => { x.drawImage(img, BX - 318 * AS, BYc - 865 * AS, img.width * AS, img.height * AS); k.maskRadial(x, BX, BYc + 4, 40, 70) })
    k.place('in', 'in', 22, 332); k.place('cv', 'in', 60, 332); k.place('strike', 'in', 98, 332)
    k.place('out', 'out', 60, 376)

    k.zones.push({ id: 'offset', hit: (x, y) => Math.hypot(x - BX, y - BYc) < BR + 4 || (Math.abs(x - BX) < 16 && y > BYc && y < 172), range: 150, click: () => { lvl = 1; hint = 2.2; lastFrame = -1e9 } }) // a tap previews a strike (visual only: STRIKE is a jack)
    k.zones.push({ id: 'decay', hit: (x, y) => x > 10 && x < 110 && y > 186 && y < 236, drag: 'h', range: 130, cursor: 'ew-resize' })
    const MODES = ['COMBO', 'VCA', 'LP']
    MODES.forEach((m, j) => k.zones.push({ id: 'mode', hit: (x, y) => x >= 10 + j * 33 && x < 43 + j * 33 && y > 242 && y < 274, click: () => h.set('mode', j, true), cursor: 'pointer', j }))
    h.control(g.canvas, 'mode', { drag: false, dbl: false, hit: (x, y) => x >= 10 && x < 109 && y > 242 && y < 274 }) // click picks; wheel steps, right-click types
    k.slimZone('res', 14, 297, 92)
    const heat = l => { // blackbody-ish ramp: ember → amber → white
      const r = Math.min(255, 90 + l * 400), gg = Math.min(255, 20 + Math.max(0, l - 0.15) * 300), b = Math.min(255, Math.max(0, l - 0.55) * 500)
      return [r | 0, gg | 0, b | 0]
    }

    return k.run(dt => {
      clock += dt
      const off = h.get('offset'), mode = Math.round(h.get('mode')), dec = h.get('decay')
      if (!h.powered || clock - lastFrame > 0.2) { let t = dt; while (t > 0) { const s = Math.min(t, 0.004); lvl = step(lvl, off, s); t -= s } }
      hAcc += dt; while (hAcc > 1 / 30) { hAcc -= 1 / 30; hist[hi] = lvl; hi = (hi + 1) % HN }
      hint = Math.max(0, hint - dt)

      k.slab(0, 0, W, H, 14, A)
      k.title('LPG', 'VTL·Ø5 ▸ LIGHT DECIDES', A)

      // halo
      const c = heat(Math.max(lvl, 0.06)), [ar, ag, ab] = k.hexToRgb(A)
      g.globalCompositeOperation = 'lighter'
      const halo = g.createRadialGradient(BX, BYc + 4, 4, BX, BYc + 4, 30 + 46 * lvl)
      halo.addColorStop(0, \`rgba(\${c},\${0.55 * lvl})\`); halo.addColorStop(0.5, \`rgba(\${ar},\${ag},\${ab},\${0.22 * lvl})\`); halo.addColorStop(1, \`rgba(\${ar},\${ag},\${ab},0)\`)
      g.fillStyle = halo; g.beginPath(); g.arc(BX, BYc + 4, 30 + 46 * lvl, 0, TAU); g.fill()
      g.globalCompositeOperation = 'source-over'
      const on = k.active?.id === 'offset' || k.hover?.id === 'offset'
      if (k.artC) { // the artwork is the bulb: a dim pass for the glass, an additive pass that the vactrol level lights up
        g.globalAlpha = 0.42; g.drawImage(k.artC, 0, 0, W, H)
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, lvl * 1.15); g.drawImage(k.artC, 0, 0, W, H)
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
        if (lvl > 0.05) { const fg = g.createRadialGradient(BX, BYc + 2, 0, BX, BYc + 2, 16); fg.addColorStop(0, \`rgba(255,250,235,\${lvl})\`); fg.addColorStop(1, \`rgba(\${c},0)\`); g.globalCompositeOperation = 'lighter'; g.fillStyle = fg; g.beginPath(); g.arc(BX, BYc + 2, 16, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over' }
        if (on) { g.strokeStyle = '#ffffff40'; g.lineWidth = 1; g.beginPath(); g.arc(BX, BYc, BR + 8, Math.PI, TAU); g.stroke() }
        const sy = BYc + 34, sg = g.createLinearGradient(BX - 46, 0, BX + 46, 0)
        sg.addColorStop(0, '#30353c'); sg.addColorStop(0.35, '#d5dbe2'); sg.addColorStop(0.6, '#7d8792'); sg.addColorStop(1, '#2a2f35')
        g.fillStyle = sg; g.beginPath(); g.roundRect(BX - 46, sy, 92, 9, 2); g.fill()
        g.strokeStyle = '#00000055'; g.lineWidth = 1; for (let y = sy + 3; y < sy + 9; y += 3) { g.beginPath(); g.moveTo(BX - 46, y + 0.5); g.lineTo(BX + 46, y + 0.5); g.stroke() }
        g.fillStyle = '#15181d'; g.beginPath(); g.roundRect(BX - 36, sy + 9, 72, 6, [0, 0, 4, 4]); g.fill()
      } else {
        // drawn fallback bulb (pear) until the artwork arrives: sphere + neck
        const path = () => { g.beginPath(); g.arc(BX, BYc, BR, Math.PI * 0.72, Math.PI * 2.28); g.quadraticCurveTo(BX + 14, BYc + BR + 6, BX + 13, BYc + BR + 16); g.lineTo(BX - 13, BYc + BR + 16); g.quadraticCurveTo(BX - 14, BYc + BR + 6, BX + Math.cos(Math.PI * 0.72) * BR, BYc + Math.sin(Math.PI * 0.72) * BR); g.closePath() }
        const gl = g.createRadialGradient(BX - 12, BYc - 14, 2, BX, BYc, BR + 8)
        gl.addColorStop(0, \`rgba(255,255,255,\${0.16 + 0.2 * lvl})\`); gl.addColorStop(0.5, \`rgba(\${c},\${0.05 + 0.25 * lvl})\`); gl.addColorStop(1, '#ffffff08')
        path(); g.fillStyle = gl; g.fill()
        g.strokeStyle = on ? '#ffffffaa' : '#ffffff40'; g.lineWidth = 1; g.stroke()
        // supports + filament coil
        g.strokeStyle = '#9aa3ad'; g.lineWidth = 0.8
        g.beginPath(); g.moveTo(BX - 7, BYc + BR + 14); g.lineTo(BX - 9, BYc + 2); g.moveTo(BX + 7, BYc + BR + 14); g.lineTo(BX + 9, BYc + 2); g.moveTo(BX, BYc + BR + 14); g.lineTo(BX, BYc + 14); g.stroke()
        g.beginPath(); g.moveTo(BX - 9, BYc + 2)
        for (let j = 0; j <= 24; j++) { const x = BX - 9 + j * 0.75, y = BYc + 2 - Math.sin(j * Math.PI / 2) * 3.2; g.lineTo(x, y) }
        g.strokeStyle = \`rgb(\${Math.max(70, c[0])},\${Math.max(50, c[1])},\${Math.max(45, c[2])})\`; g.lineWidth = 1.3; g.shadowColor = \`rgb(\${c})\`; g.shadowBlur = 4 + 14 * lvl; g.stroke(); g.shadowBlur = 0
        if (lvl > 0.05) { const fg = g.createRadialGradient(BX, BYc + 2, 0, BX, BYc + 2, 16); fg.addColorStop(0, \`rgba(255,250,235,\${lvl})\`); fg.addColorStop(1, \`rgba(\${c},0)\`); g.globalCompositeOperation = 'lighter'; g.fillStyle = fg; g.beginPath(); g.arc(BX, BYc + 2, 16, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over' }
        // specular
        g.fillStyle = '#ffffff30'; g.beginPath(); g.ellipse(BX - 15, BYc - 16, 5, 9, -0.6, 0, TAU); g.fill()
        // socket
        const sy = BYc + BR + 16, sg = g.createLinearGradient(BX - 13, 0, BX + 13, 0)
        sg.addColorStop(0, '#454b53'); sg.addColorStop(0.4, '#dfe5eb'); sg.addColorStop(1, '#3a4047')
        g.fillStyle = sg; g.fillRect(BX - 13, sy, 26, 16)
        g.strokeStyle = '#00000066'; g.lineWidth = 1; for (let y = sy + 3; y < sy + 16; y += 3) { g.beginPath(); g.moveTo(BX - 13, y + 0.5); g.lineTo(BX + 13, y + 0.5); g.stroke() }
        g.fillStyle = '#1a1d22'; g.beginPath(); g.roundRect(BX - 6, sy + 16, 12, 4, [0, 0, 3, 3]); g.fill()
      }
      // resting-glow gauge: an arc inside the glass showing OFFSET
      g.strokeStyle = '#ffffff14'; g.lineWidth = 2; g.beginPath(); g.arc(BX, BYc, BR - 5, Math.PI * 0.8, Math.PI * 2.2); g.stroke()
      g.strokeStyle = A; g.shadowColor = A; g.shadowBlur = 6; g.beginPath(); g.arc(BX, BYc, BR - 5, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * off)); g.stroke(); g.shadowBlur = 0
      const lo = h.live('offset')
      if (Math.abs(lo - off) * 1.4 * Math.PI * (BR - 5) > 1) { const a = Math.PI * (0.8 + 1.4 * lo); g.strokeStyle = '#ff7a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(BX + Math.cos(a) * (BR - 9), BYc + Math.sin(a) * (BR - 9)); g.lineTo(BX + Math.cos(a) * (BR - 1), BYc + Math.sin(a) * (BR - 1)); g.stroke() } // OFFSET + CV
      k.micro('OFFSET ' + Math.round(off * 100) + '%', 12, 52, on ? A : '#ffffff70')
      k.micro(hint > 0 ? 'STRIKE ▸ PATCH A TRIG' : 'LVL ' + Math.round(lvl * 100), hint > 0 ? 60 : 108, hint > 0 ? 186 : 52, hint > 0 ? A : '#ffffff50', hint > 0 ? 'center' : 'right')

      // afterglow strip: history + the predicted fall from full brightness
      const ax = 12, ay = 194, aw = 96, ah = 40, dOn = k.active?.id === 'decay' || k.hover?.id === 'decay'
      const lg = g.createLinearGradient(0, ay, 0, ay + ah); lg.addColorStop(0, '#06161b'); lg.addColorStop(1, '#020809')
      g.fillStyle = lg; g.beginPath(); g.roundRect(ax, ay, aw, ah, 5); g.fill(); g.strokeStyle = dOn ? A + '88' : '#ffffff14'; g.stroke()
      // ghost: what one strike does, over 2 s
      g.beginPath(); let gl2 = 1
      for (let j = 0; j <= 48; j++) { const x = ax + j * aw / 48, y = ay + ah - 4 - gl2 * (ah - 10); j ? g.lineTo(x, y) : g.moveTo(x, y); for (let s = 0; s < 4; s++) gl2 = step(gl2, off, 2 / 48 / 4) }
      g.strokeStyle = '#ffffff40'; g.setLineDash([2, 2]); g.lineWidth = 1; g.stroke(); g.setLineDash([])
      // recorded glow (newest on the right)
      g.beginPath(); g.moveTo(ax, ay + ah - 4)
      for (let j = 0; j < HN; j++) g.lineTo(ax + j * aw / (HN - 1), ay + ah - 4 - hist[(hi + j) % HN] * (ah - 10))
      g.lineTo(ax + aw, ay + ah - 4); g.closePath()
      const fg = g.createLinearGradient(0, ay, 0, ay + ah); fg.addColorStop(0, A + 'cc'); fg.addColorStop(1, A + '10')
      g.fillStyle = fg; g.fill()
      k.micro('DECAY ' + k.fmt('decay'), ax + 4, ay + 9, dOn ? '#fff' : '#ffffffaa')
      k.micro('2S', ax + aw - 4, ay + 9, '#ffffff40', 'right')

      // MODE glyphs
      MODES.forEach((m, j) => {
        const x = 11 + j * 33, isOn = mode === j, hv = k.hover?.id === 'mode' && k.hover.j === j
        g.fillStyle = isOn ? A + '30' : '#00000066'; g.beginPath(); g.roundRect(x, 244, 31, 20, 5); g.fill()
        g.strokeStyle = isOn ? A : hv ? '#ffffff66' : '#ffffff22'; g.lineWidth = 1; g.shadowColor = A; g.shadowBlur = isOn ? 8 : 0; g.stroke(); g.shadowBlur = 0
        g.strokeStyle = isOn ? '#fff' : '#ffffff88'; g.lineWidth = 1.1; g.beginPath()
        const cx = x + 15.5, y0 = 259, y1 = 249
        if (j === 1) { g.moveTo(cx - 9, y0); g.lineTo(cx - 6, y1); g.quadraticCurveTo(cx, y1 + 2, cx + 9, y0) } // amplitude envelope
        else if (j === 2) { g.moveTo(cx - 9, y1 + 1); g.lineTo(cx + 1, y1 + 1); g.quadraticCurveTo(cx + 5, y1 + 1, cx + 9, y0) } // low-pass knee
        else { g.moveTo(cx - 9, y0); g.lineTo(cx - 6, y1); g.quadraticCurveTo(cx - 1, y1 + 1, cx + 2, y0 - 3); g.quadraticCurveTo(cx + 5, y0 - 1, cx + 9, y0) } // both
        g.stroke()
        k.micro(m, cx, 273, isOn ? A : '#ffffff60', 'center')
      })

      k.slim('res', 14, 297, 92, 'RES', A)

      g.fillStyle = '#00000055'; g.beginPath(); g.roundRect(6, 306, W - 12, 90, 9); g.fill(); g.strokeStyle = '#ffffff10'; g.stroke()
      k.micro('IN', 12, 314, '#ffffff66'); k.micro('OUT', 12, 358, A)
      g.strokeStyle = '#ffffff1a'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(12, 352.5); g.lineTo(W - 12, 352.5); g.stroke(); g.setLineDash([])

      const z = k.active
      if (z?.id === 'offset') k.readout('OFFSET ' + Math.round(off * 100) + '%', 60, 30, A)
      else if (z?.id === 'decay') k.readout('DECAY ' + k.fmt('decay'), 60, 186, A)
      else if (z?.id === 'res') k.readout('RES ' + Math.round(h.get('res') * 100) + '%', 14 + 92 * k.t('res'), 283, A)
    })
  },

  // SVGA look: the vactrol opened up as a lamp-and-cell (LED + LDR) diagram, with a strip chart of the glow underneath
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'VTL' })
      const s = k.screen(8, 30, W - 16, 82), ts = k.screen(8, 116, W - 16, 50)
      k.slider('offset', 8, 170, W - 16, { label: 'OFFSET', format: v => R(v * 100) + '%' })
      k.slider('decay', 8, 202, W - 16, { label: 'DECAY', format: v => v < 1 ? R(v * 1000) + 'MS' : v.toFixed(2) + 'S' })
      k.slider('res', 8, 234, W - 16, { label: 'RES', format: v => R(v * 100) + '%' })
      k.stepper('mode', 8, 268, W - 16, { label: 'MODE' })
      k.bay(6, 304, W - 12, 90)
      k.jackRow([['in', 'in'], ['cv', 'in'], ['strike', 'in']], 3, 324, W - 12)
      k.jackRow([['out', 'out']], 6, 366, W - 12)

      // the vactrol law from tick(): fast attack, slower program-dependent release
      const step = (l, tgt, dt, dec) => tgt > l ? l + (tgt - l) * (1 - Math.exp(-dt / 0.002)) : l + (tgt - l) * (1 - Math.exp(-dt / (dec * (1.6 - l))))
      const HN = ts.w, hist = new Float32Array(HN).fill(h.get('offset')) // 2 s of glow, newest on the right
      let lvl = h.get('offset'), lastFrame = -1e9, tPrev = 0, hAcc = 0, hi = 0, flash = 0
      h.on('frame', d => { if (typeof d.lvl === 'number') { lvl = d.lvl; lastFrame = performance.now() } })

      // ---- gestures: drag the diagram up/down = OFFSET (a tap previews a strike: visual only, STRIKE is a jack); drag the chart sideways = DECAY
      // both on the rack's control contract (drag 200 px = full range, ⇧/⌘ fine, double-click, wheel after a rest, right-click)
      let og = false, dg = false, tp = null
      s.canvas.style.cursor = 'ns-resize'; ts.canvas.style.cursor = 'ew-resize'
      s.canvas.addEventListener('pointerdown', e => { tp = e.button ? null : [e.clientX, e.clientY] }, true) // before h.control: it claims the press
      s.canvas.addEventListener('pointerup', e => { if (tp && Math.abs(e.clientX - tp[0]) + Math.abs(e.clientY - tp[1]) < 3) { lvl = 1; flash = 3; lastFrame = -1e9 } tp = null })
      h.control(s.canvas, 'offset', { active: on => { og = on } })
      h.control(ts.canvas, 'decay', { axis: 'x', active: on => { dg = on } })

      // ---- diagram geometry (logical pixels): a sealed can holding the lamp (left) and the photocell (right); level column at the far right
      const LX = 10, LY = 12, CX = 26, GX = s.w - 5, GT = 2, GB = 28
      const gy = v => R(GB - v * (GB - GT))

      k.tick(t => {
        const dt = Math.min(0.1, t - tPrev); tPrev = t
        const off = h.get('offset'), dec = h.get('decay')
        const live = h.powered && performance.now() - lastFrame < 200
        if (!live) { let r = dt; while (r > 0) { const q = Math.min(r, 0.004); lvl = step(lvl, off, q, dec); r -= q } }
        hAcc += dt; while (hAcc >= 2 / HN) { hAcc -= 2 / HN; hist[hi] = lvl; hi = (hi + 1) % HN }
        if (flash > 0) flash--

        s.clear(P.void)
        // the can, with four pins leaving it
        s.box(0, 0, 41, 28, P.a1)
        for (const x of [LX - 3, LX + 3, CX + 2, CX + 8]) s.rect(x, 21, 1, 10, P.dim)
        // light crossing the gap: a glow that thickens with the level, three rays
        if (lvl > 0.02) {
          for (let dy = -9; dy <= 9; dy++) { const hw = R(Math.sqrt(90 - dy * dy)); s.dither(LX - hw, LY + dy, 2 * hw + 1, 1, P.a1, clamp(lvl * 0.6, 0.06, 0.6)) }
          s.dither(LX + 7, LY - 6, CX - LX - 7, 13, P.a2, clamp(lvl * 0.75, 0.06, 0.75))
        }
        const rc = lvl > 0.66 ? P.white : lvl > 0.25 ? P.a3 : lvl > 0.04 ? P.a2 : P.a0
        for (const dy of [-4, 0, 4]) { s.rect(LX + 8, LY + dy, 2, 1, rc); s.rect(LX + 11, LY + dy, 2, 1, rc); s.px(LX + 14, LY + dy, rc) }
        // lamp: bulb, filament, leads
        s.circle(LX, LY, 6, P.black, true)
        if (lvl > 0.04) for (let dy = -5; dy <= 5; dy++) { const hw = R(Math.sqrt(30 - dy * dy)); s.dither(LX - hw, LY + dy, 2 * hw + 1, 1, P.a2, clamp(lvl * 0.6, 0.15, 0.6)) }
        s.circle(LX, LY, 6, flash ? P.white : og ? P.gold : P.ink)
        s.path([[LX - 3, LY + 1], [LX - 2, LY - 2], [LX - 1, LY + 1], [LX, LY - 2], [LX + 1, LY + 1], [LX + 2, LY - 2], [LX + 3, LY + 1]], lvl > 0.4 ? P.white : lvl > 0.1 ? P.a3 : P.a1)
        s.rect(LX - 3, LY + 2, 1, 7, P.dim); s.rect(LX + 3, LY + 2, 1, 7, P.dim)
        // photocell: a serpentine track that conducts as it is lit
        const cc = lvl > 0.5 ? P.a3 : lvl > 0.1 ? P.a2 : P.a1
        s.rect(CX, LY - 8, 11, 17, P.black); s.box(CX, LY - 8, 11, 17, P.ink)
        for (let j = 0; j < 4; j++) { const y = LY - 6 + j * 4, x = j & 1 ? CX + 2 : CX + 8; s.rect(CX + 2, y, 7, 1, cc); if (j < 3) s.rect(x, y + 1, 1, 3, cc) }
        s.text(LX - 5, 33, 'LED', P.dim); s.text(CX, 33, 'LDR', P.dim)
        // level column: lit segments = glow, gold notch = OFFSET (where it rests)
        for (let y = GB; y >= GT; y -= 2) s.rect(GX, y, 4, 1, y >= gy(lvl) && lvl > 0.01 ? (y < GT + 6 ? P.white : P.a3) : '#18223f')
        s.rect(GX - 3, gy(off), 2, 1, P.gold); s.px(GX - 4, gy(off) - 1, P.gold); s.px(GX - 4, gy(off) + 1, P.gold)
        const go = gy(h.live('offset')); if (go !== gy(off)) s.rect(GX - 3, go, 2, 1, '#ff7a1a') // OFFSET + CV

        // ---- strip chart: the last 2 s of glow, and (gold, dotted) what one strike would do from full brightness
        ts.clear(P.void)
        const TB = ts.h - 2, TH = ts.h - 9, ty = v => R(TB - v * TH)
        for (let x = 0; x < ts.w; x += 4) ts.px(x, ty(1), P.a1)
        for (let q = 1; q < 4; q++) for (let y = ty(1); y <= TB; y += 3) ts.px(R(q * ts.w / 4), y, P.a1)
        ts.rect(0, TB + 1, ts.w, 1, P.a1)
        for (let j = 0; j < HN; j++) {
          const v = hist[(hi + j) % HN], y = ty(v)
          if (y < TB) ts.dither(j, y + 1, 1, TB - y, P.a1, 0.5)
          ts.px(j, y, live ? P.teal : P.a3)
        }
        let g = 1
        for (let j = 0; j < ts.w; j++) { if (dg || (j & 1) === 0) ts.px(j, ty(g), P.gold); for (let q = 0; q < 10; q++) g = step(g, off, 2 / ts.w / 10, dec) }
        ts.text(1, 1, 'GLOW', P.dim); ts.text(ts.w - 1 - ts.textW('2S'), 1, '2S', P.dim)
        k.status(R(lvl * 100) + '%')
      }, 24)
    },
  } },
}
`;export{t as default};
