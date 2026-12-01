const e=`// Block-API example (process instead of tick): bucket-brigade style stereo chorus in the spirit of 80s poly-synth
// ensembles. Two delay lines swept by triangle LFOs in anti-phase, modes I / II / I+II, gentle BBD lowpass + noise-free.
// ---- micro UI kit (same shape in every hronir fx UI) ----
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
  id: 'ensemble', name: 'ENSEMBLE', category: 'effect', hp: 6, poly: false, version: '1.0.0', author: 'hronir',
  material: 'smoke', accent: '#ff9a3d', chrome: 'none', art: '/skins/ensemble.webp',
  description: 'Lush stereo chorus (BBD-style): modes I, II and I+II, depth, tone and mix. Mono in, wide stereo out. Uses the block API.',
  inputs: [{ id: 'in', name: 'IN' }, { id: 'rate', name: 'RATE', kind: 'cv' }],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }],
  params: [
    { id: 'mode', name: 'MODE', min: 0, max: 2, default: 0, step: 1, widget: 'select', options: ['I', 'II', 'I+II'] },
    { id: 'depth', name: 'DEPTH', min: 0, max: 1, default: 0.7 },
    { id: 'tone', name: 'TONE', min: 2000, max: 16000, default: 9000, curve: 'exp', unit: 'Hz' },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 0.5 },
  ],
  publish: ['ph1', 'ph2', 'rate'], // LFO phases → the beams sway in time with the real BBD sweep; rate: after the RATE CV (no param to \`live\`)
  init(sr) {
    const size = 4096 // ≥ 40ms at 96k
    // sw/vb/mx/g: the sweep depth, vibrato depth, mix and tone coefficient in use — params arrive once per block, so they
    // glide linearly across each block (no zipper); the I+II vibrato fades in/out over ~20 ms on a mode change (no click)
    return { sr, buf: new Float32Array(size), mask: size - 1, w: 0, ph1: 0, ph2: 0.25, rate: 0.5, lpL: 0, lpR: 0, sw: -1, vb: 0, mx: 0, g: 0 }
  },
  process(ins, outs, p, s, frames) {
    const x = ins[0], rcv = ins[1], L = outs[0], R = outs[1]
    const mode = Math.round(p[0]), depth = p[1]
    const buf = s.buf, mask = s.mask, sr = s.sr
    const gT = 1 - Math.exp(-6.283185307 * p[2] / sr)
    // classic rates: I ≈ 0.5 Hz, II ≈ 0.83 Hz; I+II = both at once
    const r1 = mode === 1 ? 0.83 : 0.5, r2 = 8.3
    const base = 0.0035 * sr, swT = 0.0019 * sr * depth, vbT = 0.0001 * sr * depth * (mode === 2 ? 1 : 0), mxT = p[3]
    if (s.sw < 0) { s.sw = swT; s.vb = vbT; s.mx = mxT; s.g = gT }
    const inv = 1 / frames, dsw = (swT - s.sw) * inv, dmx = (mxT - s.mx) * inv, dg = (gT - s.g) * inv
    const vk = 1 - Math.exp(-1 / (0.006 * sr))
    let sweep = s.sw, vib = s.vb, mix = s.mx, g = s.g
    let w = s.w, ph1 = s.ph1, ph2 = s.ph2, lpL = s.lpL, lpR = s.lpR
    for (let n = 0; n < frames; n++) {
      sweep += dsw; mix += dmx; g += dg; vib += (vbT - vib) * vk
      const inp = x[n]
      buf[w] = inp
      const rate = r1 * Math.pow(2, rcv[n] * 0.2)
      ph1 += rate / sr; if (ph1 >= 1) ph1 -= 1
      ph2 += r2 / sr; if (ph2 >= 1) ph2 -= 1
      const tri = 4 * Math.abs(ph1 - 0.5) - 1, tri2 = 4 * Math.abs(ph2 - 0.5) - 1
      const dL = base + sweep * tri + vib * tri2, dR = base - sweep * tri - vib * tri2
      let r = w - dL, i0 = Math.floor(r), f = r - i0
      let a = buf[i0 & mask], b = buf[(i0 + 1) & mask]
      const yl = a + (b - a) * f
      r = w - dR; i0 = Math.floor(r); f = r - i0
      a = buf[i0 & mask]; b = buf[(i0 + 1) & mask]
      const yr = a + (b - a) * f
      lpL += g * (yl - lpL); lpR += g * (yr - lpR)
      L[n] = inp * (1 - mix * 0.5) + lpL * mix
      R[n] = inp * (1 - mix * 0.5) + lpR * mix
      w = (w + 1) & mask
    }
    s.rate = r1 * Math.pow(2, rcv[frames - 1] * 0.2) // per block, for the display
    s.w = w; s.ph1 = ph1; s.ph2 = ph2; s.lpL = lpL; s.lpR = lpR; s.sw = swT; s.vb = vib; s.mx = mxT; s.g = gT
  },
  // SVGA look: a three-channel chart recorder. The L and R bucket-brigade lines scroll past as delay-time traces in
  // anti-phase around the still dry line; drag the chart up/down = DEPTH; three keys pick the mode.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id)
      k.frame()
      const s = k.screen(8, 30, 104, 150) // 50 × 73 logical
      const MODES = ['I', 'II', 'I+II']
      const btns = MODES.map((m, j) => k.button(8 + j * 35, 184, 34, 16, m, () => h.set('mode', j, true)))
      for (const b of btns) h.control(b, 'mode', { drag: false, dbl: false }) // click picks; wheel steps, right-click types
      const pct = v => R(v * 100) + '%'
      k.slider('depth', 8, 206, 104, { label: 'DEPTH', format: pct })
      k.slider('tone', 8, 240, 104, { label: 'TONE', format: v => (v / 1000).toFixed(1) + ' KHZ' })
      k.slider('mix', 8, 274, 104, { label: 'MIX', format: pct })
      k.bay(6, 310, 108, 84)
      k.jackRow([['in', 'in'], ['rate', 'in']], 6, 330, 108)
      k.jackRow([['l', 'out'], ['r', 'out']], 6, 370, 108)

      let ph1 = 0.12, ph2 = 0.25, lastFrame = -1e9, rateLive = 0, tPrev = 0, grab = false, y0 = 0, d0 = 0
      h.on('frame', d => {
        if (typeof d.ph1 !== 'number') return
        const now = performance.now(), dts = (now - lastFrame) / 1000
        if (typeof d.rate === 'number') rateLive = rateLive ? rateLive + (d.rate - rateLive) * 0.5 : d.rate
        else if (dts > 0.005 && dts < 0.3) { const r = ((d.ph1 - ph1) % 1 + 1) % 1 / dts; if (r < 6) rateLive = rateLive ? rateLive + (r - rateLive) * 0.2 : r }
        ph1 = d.ph1; ph2 = d.ph2; lastFrame = now
      })
      h.on('power', on => { if (!on) { lastFrame = -1e9; rateLive = 0 } })
      // the screen is the DEPTH control, on the rack's contract (drag 200 px = full range, ⇧/⌘ fine, wheel, right-click)
      s.canvas.style.cursor = 'ns-resize'
      h.control(s.canvas, 'depth', { active: on => { grab = on } })

      const X0 = 5, COLS = s.w - X0, DTC = 0.05, AMP = 9, ML = 19, MD = 36, MR = 53
      const tri = p => { p -= Math.floor(p); return 4 * Math.abs(p - 0.5) - 1 }
      k.tick(t => {
        const dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t
        const mode = clamp(R(G('mode')), 0, 2), depth = G('depth'), tn = h.norm('tone'), mix = G('mix')
        const live = h.powered && performance.now() - lastFrame < 300
        const nominal = mode === 1 ? 0.83 : 0.5, rate = live && rateLive ? rateLive : nominal
        if (!live) { ph1 = (ph1 + nominal * dt) % 1; ph2 = (ph2 + 8.3 * dt) % 1 } // local LFO when the engine sends nothing
        btns.forEach((b, j) => b.set(j === mode))
        const wet = tn < 0.34 ? P.a1 : tn < 0.67 ? P.a2 : P.a3 // TONE: how bright the delayed lines come back
        const body = tn < 0.34 ? P.a0 : P.a1, a = AMP * depth, tickN = Math.floor(t * 16)

        s.clear(P.void)
        for (const [m, name] of [[ML, 'L'], [MD, 'D'], [MR, 'R']]) s.text(0, m - 2, name, P.dim)
        for (const m of [ML, MR]) { // sweep limits and centre line
          for (let x = X0; x < s.w; x += 3) { s.px(x, m - R(a), P.a1); s.px(x, m + R(a), P.a1) }
          for (let x = X0 + 1; x < s.w; x += 4) s.px(x, m, P.a0)
        }
        const pl = [], pr = [], pd = []
        for (let c = 0; c < COLS; c++) {
          const age = (COLS - 1 - c) * DTC, v = tri(ph1 - age * rate)
          const rip = mode === 2 && depth > 0.02 ? ((c + tickN) & 1 ? 1 : -1) : 0 // the 8 Hz shimmer of I+II
          const x = X0 + c, yl = ML - R(v * a) + (rip > 0 ? 1 : 0), yr = MR + R(v * a) - (rip > 0 ? 1 : 0)
          pl.push([x, yl]); pr.push([x, yr]); pd.push([x, MD + (mode === 2 && rip > 0 && depth > 0.5 ? 1 : 0)])
          if (mix > 0.02) {
            if (yl !== ML) s.dither(x, Math.min(yl, ML), 1, Math.abs(yl - ML), body, 0.15 + 0.6 * mix)
            if (yr !== MR) s.dither(x, Math.min(yr, MR), 1, Math.abs(yr - MR), body, 0.15 + 0.6 * mix)
          }
        }
        s.path(pd, mix > 0.9 ? P.dim : P.ink)
        s.path(pl, mix > 0.02 ? wet : P.a0); s.path(pr, mix > 0.02 ? wet : P.a0)
        // pens at the right edge
        const hc = live ? P.teal : P.white, v0 = tri(ph1)
        s.rect(s.w - 2, ML - R(v0 * a) - 1, 2, 3, hc); s.rect(s.w - 2, MR + R(v0 * a) - 1, 2, 3, hc); s.rect(s.w - 2, MD - 1, 2, 3, P.ink)
        // the two delay times right now, in the quiet of the dry lane
        const ms = sg => (3.5 + sg * 1.9 * depth * v0).toFixed(1)
        s.text(X0 + 1, MD - 6, 'L' + ms(1), P.dim); s.text(s.w - 4 - s.textW('R' + ms(-1)), MD + 2, 'R' + ms(-1), P.dim)
        s.text(1, 1, MODES[mode], P.a3)
        const rs = rate.toFixed(2) + 'HZ'; s.text(s.w - 1 - s.textW(rs), 1, rs, live ? P.teal : P.dim)
        s.text(1, 67, 'DEPTH ' + pct(depth), grab ? P.gold : P.ink)
        k.status(MODES[mode])
      }, 16)
    },
  } },

  ui(root, h) {
    const k = kit(root, h), { g, W, H } = k, A = h.accent
    const BX = 10, BY = 74, BW = 100, BH = 178, EY = BY + BH - 14 // beam chamber + emitter line
    const EM = [34, 60, 86]
    let ph1 = 0.12, ph2 = 0.25, lastFrame = -1e9, clock = 0, rate = 0
    h.on('frame', d => { if (typeof d.ph1 === 'number') { ph1 = d.ph1; ph2 = d.ph2; lastFrame = clock } if (typeof d.rate === 'number') rate = d.rate })

    // artwork: its three flames, squeezed so their roots sit on the three emitters (art x 90 / 310 / 490, base y 878)
    k.art((x, img) => { const sx = 0.13, sy = 0.29; x.drawImage(img, EM[0] - 90 * sx, EY - 878 * sy, img.width * sx, img.height * sy); k.maskRect(x, BX, BY, BW, BH, 10) })
    k.place('in', 'in', 36, 332); k.place('rate', 'in', 84, 332)
    k.place('l', 'out', 36, 376); k.place('r', 'out', 84, 376)

    const MODES = ['I', 'II', 'I+II']
    MODES.forEach((m, j) => k.zones.push({ id: 'mode', hit: (x, y) => x >= 10 + j * 33 && x < 43 + j * 33 && y > 44 && y < 64, click: () => h.set('mode', j, true), cursor: 'pointer', j }))
    h.control(g.canvas, 'mode', { drag: false, dbl: false, hit: (x, y) => x >= 10 && x < 109 && y > 44 && y < 64 }) // click picks; wheel steps, right-click types
    k.zones.push({ id: 'depth', hit: (x, y) => x > BX && x < BX + BW && y > BY && y < BY + BH, range: 160 })
    k.slimZone('tone', 14, 272, 92); k.slimZone('mix', 14, 297, 92)
    const [ar, ag, ab] = k.hexToRgb(A)

    return k.run(dt => {
      clock += dt
      const mode = Math.round(h.get('mode')), depth = h.get('depth'), tt = k.t('tone'), mix = h.get('mix')
      if (!h.powered || clock - lastFrame > 0.2) { ph1 = (ph1 + (mode === 1 ? 0.83 : 0.5) * dt) % 1; ph2 = (ph2 + 8.3 * dt) % 1 } // local LFO when no audio frames arrive
      const tri = 4 * Math.abs(ph1 - 0.5) - 1, tri2 = 4 * Math.abs(ph2 - 0.5) - 1, vib = mode === 2 ? tri2 * 0.05 * depth : 0

      k.slab(0, 0, W, H, 14, A)
      k.title('ENSEMBLE', 'BBD·×2 ▸ THREE LIGHTS', A)

      // MODE glyph pills
      MODES.forEach((m, j) => {
        const x = 11 + j * 33, on = mode === j, hv = k.hover?.id === 'mode' && k.hover.j === j
        g.fillStyle = on ? A + '33' : '#00000066'; g.beginPath(); g.roundRect(x, 46, 31, 17, 8.5); g.fill()
        g.strokeStyle = on ? A : hv ? '#ffffff66' : '#ffffff22'; g.lineWidth = 1; g.shadowColor = A; g.shadowBlur = on ? 8 : 0; g.stroke(); g.shadowBlur = 0
        g.textAlign = 'center'; g.font = '8px Michroma, sans-serif'; g.fillStyle = on ? '#fff' : '#ffffff77'; g.fillText(m, x + 15.5, 58)
      })

      // chamber
      const cg = g.createLinearGradient(0, BY, 0, BY + BH); cg.addColorStop(0, '#05060a'); cg.addColorStop(1, '#0f0c0a')
      g.fillStyle = cg; g.beginPath(); g.roundRect(BX, BY, BW, BH, 8); g.fill(); g.strokeStyle = '#ffffff14'; g.stroke()
      g.save(); g.beginPath(); g.roundRect(BX, BY, BW, BH, 8); g.clip()
      k.drawArt(0.85)
      // haze grid
      g.strokeStyle = '#ffffff08'; g.lineWidth = 1
      for (let y = BY + 12; y < BY + BH; y += 12) { g.beginPath(); g.moveTo(BX, y + 0.5); g.lineTo(BX + BW, y + 0.5); g.stroke() }
      // sweep limits at the top
      const amp = depth * 0.34, L = EY - BY - 4
      for (const [ex, sgn] of [[EM[0], 1], [EM[2], -1]]) {
        g.strokeStyle = A + '44'; g.setLineDash([1, 3])
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(ex, EY); g.lineTo(ex + Math.tan(s * amp) * L, BY + 4); g.stroke() }
        g.setLineDash([])
      }
      // beams: L sways with the triangle, R in anti-phase, the dry beam stands still (I+II adds a shimmer)
      g.globalCompositeOperation = 'lighter'
      const beams = [[EM[0], tri * amp + vib, 0.3 + 0.7 * mix], [EM[1], vib * 0.5, 1 - mix * 0.5], [EM[2], -tri * amp - vib, 0.3 + 0.7 * mix]]
      const spread = 12 + (1 - tt) * 12, core = 0.35 + tt * 0.65
      for (const [ex, th, b] of beams) {
        const tx = ex + Math.tan(th) * L, ty = BY + 4, nx = Math.cos(th), ny = Math.sin(th)
        const gr = g.createLinearGradient(ex, EY, tx, ty)
        gr.addColorStop(0, \`rgba(255,\${200 + tt * 50 | 0},\${120 + tt * 110 | 0},\${0.95 * b})\`); gr.addColorStop(0.45, \`rgba(\${ar},\${ag},\${ab},\${0.5 * b})\`); gr.addColorStop(1, \`rgba(\${ar},\${ag},\${ab},\${0.12 * b})\`)
        g.fillStyle = gr
        g.beginPath(); g.moveTo(ex - 1.5 * nx, EY - 1.5 * ny); g.lineTo(ex + 1.5 * nx, EY + 1.5 * ny); g.lineTo(tx + spread * nx, ty + spread * ny); g.lineTo(tx - spread * nx, ty - spread * ny); g.closePath(); g.fill()
        g.strokeStyle = \`rgba(255,248,235,\${core * b * 0.8})\`; g.lineWidth = 0.8 + tt; g.beginPath(); g.moveTo(ex, EY); g.lineTo(ex + (tx - ex) * 0.75, EY + (ty - EY) * 0.75); g.stroke()
        // where the beam meets the ceiling
        const sg = g.createRadialGradient(tx, ty + 2, 0, tx, ty + 2, spread * 1.4); sg.addColorStop(0, \`rgba(\${ar},\${ag},\${ab},\${0.5 * b})\`); sg.addColorStop(1, \`rgba(\${ar},\${ag},\${ab},0)\`)
        g.fillStyle = sg; g.beginPath(); g.arc(tx, ty + 2, spread * 1.4, 0, TAU); g.fill()
      }
      g.globalCompositeOperation = 'source-over'
      g.restore()
      // emitters: chrome lenses + labels
      ;['L', 'DRY', 'R'].forEach((lab, j) => {
        const ex = EM[j], lg = g.createRadialGradient(ex - 1.5, EY - 1.5, 0.5, ex, EY, 5)
        lg.addColorStop(0, '#fff'); lg.addColorStop(0.5, A); lg.addColorStop(1, '#3a2410')
        g.fillStyle = lg; g.beginPath(); g.arc(ex, EY, 4.5, 0, TAU); g.fill()
        k.micro(lab, ex, EY + 11, '#ffffff77', 'center')
      })
      const dOn = k.active?.id === 'depth' || k.hover?.id === 'depth'
      k.micro('DEPTH ' + Math.round(depth * 100) + '%', BX + 5, BY + 10, dOn ? A : '#ffffff70')
      const lr = h.powered && clock - lastFrame < 0.2 && rate ? rate : mode === 1 ? 0.83 : 0.5 // the LFO rate the RATE CV has
      k.micro(lr.toFixed(2) + ' HZ', BX + BW - 5, BY + 10, Math.abs(lr - (mode === 1 ? 0.83 : 0.5)) > 0.005 ? '#ff7a1a' : '#ffffff50', 'right')

      k.slim('tone', 14, 272, 92, 'TONE', A)
      k.slim('mix', 14, 297, 92, 'MIX', A)

      g.fillStyle = '#00000055'; g.beginPath(); g.roundRect(6, 306, W - 12, 90, 9); g.fill(); g.strokeStyle = '#ffffff10'; g.stroke()
      k.micro('IN', 12, 314, '#ffffff66'); k.micro('OUT', 12, 358, A)
      g.strokeStyle = '#ffffff1a'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(12, 352.5); g.lineTo(W - 12, 352.5); g.stroke(); g.setLineDash([])

      const z = k.active
      if (z?.id === 'depth') k.readout('DEPTH ' + Math.round(depth * 100) + '%', 60, BY + 30, A)
      else if (z?.id === 'tone') k.readout('TONE ' + k.fmt('tone'), 14 + 92 * tt, 258, A)
      else if (z?.id === 'mix') k.readout('MIX ' + Math.round(mix * 100) + '%', 14 + 92 * mix, 283, A)
    })
  },
}
`;export{e as default};
