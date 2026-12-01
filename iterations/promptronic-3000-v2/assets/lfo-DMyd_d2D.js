const t=`// LFO — the phase wheel. One rotating hand is the whole oscillator; turn the rim (or drag up/down inside) to set its speed.
// Each output wears a small live glyph of its waveform, lit by its current value.
export default {
  id: 'lfo', name: 'LFO', category: 'modulation', hp: 10, height: 330, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir',
  art: '/skins/lfo.webp', material: 'smoke', accent: '#b48cff',
  description: 'Low frequency oscillator that goes all the way up to audio rate (0.01Hz - 2kHz). Sine, triangle, saw, square and stepped random.',
  inputs: [{ id: 'rate', name: 'RATE', kind: 'pitch' }, { id: 'reset', name: 'RESET', kind: 'trig' }],
  outputs: [{ id: 'sin', name: 'SIN' }, { id: 'tri', name: 'TRI' }, { id: 'saw', name: 'SAW' }, { id: 'sqr', name: 'SQR' }, { id: 'rnd', name: 'S&H' }],
  params: [
    { id: 'rate', name: 'RATE', min: 0.01, max: 2000, default: 1, curve: 'exp', unit: 'Hz', size: 'l' },
    { id: 'uni', name: 'UNI', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
  ],
  displays: [{ id: 'blink', type: 'led', source: 'led' }],
  publish: ['led', 'ph', 'rnd'],
  live: { rate: 'rl' },
  init(sr, p, v) { return { sr, ph: v * 0.137 % 1, rnd: 0, r: 0, led: 0, rl: p[0], off: p[1] > 0.5 ? 5 : 0, ok: 1 - Math.exp(-1 / (0.002 * sr)) } },
  /** polyBLEP residual of a unit downward step at phase 0 (t = phase, dt = phase step) */
  blep(t, dt) {
    if (t < dt) { t /= dt; return t + t - t * t - 1 }
    if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1 }
    return 0
  },
  /** polyBLAMP residual of a unit slope change at phase 0, in units of one sample */
  blamp(t, dt) {
    if (t < dt) { t = 1 - t / dt; return t * t * t / 6 }
    if (t > 1 - dt) { t = 1 + (t - 1) / dt; return t * t * t / 6 }
    return 0
  },
  tick(i, o, p, s) {
    if (i[1] > 1 && !s.r) s.ph = 0
    s.r = i[1] > 1
    const ph = s.ph
    // UNI shifts every output up by 5 V: it glides there over ~10 ms instead of jumping (a 5 V step into a VCA or cutoff clicks)
    const offT = p[1] > 0.5 ? 5 : 0
    if (s.off !== offT) { s.off += (offT - s.off) * s.ok; if (Math.abs(offT - s.off) < 1e-4) s.off = offT }
    const off = s.off
    const rl = p[0] * Math.pow(2, i[0]), inc = rl / s.sr
    s.rl = rl
    // at audio rates the edges are band-limited (polyBLEP) and the triangle's corners rounded (polyBLAMP); at LFO rates
    // the correction window is far shorter than a sample and these do nothing
    let saw = 2 * ph - 1, sq = ph < 0.5 ? 1 : -1, tri = 1 - 4 * Math.abs(ph - 0.5)
    const dt = inc < 0.5 ? inc : 0.5
    if (dt > 1e-4) {
      saw -= this.blep(ph, dt)
      let h = ph + 0.5; if (h >= 1) h -= 1
      sq += this.blep(ph, dt) - this.blep(h, dt)
      tri += 8 * dt * (this.blamp(ph, dt) - this.blamp(h, dt))
    }
    o[0] = 5 * Math.sin(2 * Math.PI * ph) + off
    o[1] = 5 * tri + off
    o[2] = 5 * saw + off
    o[3] = 5 * sq + off
    o[4] = s.rnd + off
    s.led = (o[0] - off) / 5
    let n = ph + inc
    if (n >= 1) { n -= Math.floor(n); s.rnd = Math.random() * 10 - 5 }
    s.ph = n
  },
  css: \`\`,

  // SVGA look: a strip-chart recorder. The paper runs right to left under a pen at the right margin; the chart speed
  // gears itself to the rate (TIME/DIV) so the wave stays readable from 0.01 Hz to 2 kHz. Drag the paper up/down for
  // rate; the five buttons choose which output the pen is inking (the others are ghosted).
  looks: { svga: {
    chrome: 'none', height: 330,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const fmtR = r => r >= 1000 ? (r / 1000).toFixed(2) + 'K' : r >= 100 ? r.toFixed(0) : r >= 10 ? r.toFixed(1) : r >= 1 ? r.toFixed(2) : r.toFixed(3)
      const fmtP = t => t >= 1 ? t.toFixed(t >= 10 ? 1 : 2) + ' s' : t >= 0.001 ? (t * 1000).toFixed(t >= 0.1 ? 0 : t >= 0.01 ? 1 : 2) + ' ms' : Math.round(t * 1e6) + ' us'
      k.frame({ sub: 'OSC·LF RECORDER' })
      const s = k.screen(8, 30, 184, 120) // 90 × 58 logical
      k.slider('rate', 8, 156, 184, { label: 'RATE', format: v => fmtR(v) + ' HZ' })
      const NAMES = ['SIN', 'TRI', 'SAW', 'SQR', 'S&H']
      let focus = clamp(Math.round(Number(h.store('wave') ?? 0)) || 0, 0, 4)
      const btns = NAMES.map((n, w) => k.button(8 + w * 37, 192, 36, 16, n, () => { focus = w; h.store('wave', w); btns.forEach((b, i) => b.set(i === focus)) }))
      btns.forEach((b, i) => b.set(i === focus))
      const lcd = k.readout(8, 214, 84, 'PERIOD')
      k.label(100, 215, 'RANGE', { size: 9 })
      k.toggle('uni', 100, 227, 62, 17, 'UNIPOLAR')
      k.label(169, 215, 'BEAT', { size: 9 })
      const led = k.led(176, 231, P.lime)
      k.bay(6, 250, 188, 74)
      k.jackRow([['rate', 'in'], ['reset', 'in']], 6, 268, 188)
      k.jackRow([['sin', 'out'], ['tri', 'out'], ['saw', 'out'], ['sqr', 'out'], ['rnd', 'out']], 6, 304, 188)
      const txt = (x, y, str, c, size = 1) => s.text(x, y, String(str), c, size)

      // ---- the oscillator as the panel sees it: an unwrapped phase (cycles), and the S&H value of each cycle
      let phT = 64, tPrev = 0, paper = 0, dragging = false, y0 = 0, r0 = 1
      const rIdx = new Int32Array(64).fill(-1), rVal = new Float32Array(64)
      const hash = n => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return (v - Math.floor(v)) * 1.8 - 0.9 }
      const rndAt = n => rIdx[n & 63] === n ? rVal[n & 63] : hash(n)
      h.on('frame', d => {
        if (typeof d.ph !== 'number') return
        let base = Math.floor(phT); const f = phT - base
        if (d.ph < f - 0.5) base++; else if (d.ph > f + 0.5) base--
        phT = Math.max(1, base + d.ph)
        if (typeof d.rnd === 'number') { const n = Math.floor(phT); rIdx[n & 63] = n; rVal[n & 63] = d.rnd / 5 }
      })
      const wave = (w, p) => { const n = Math.floor(p), f = p - n; return w === 0 ? Math.sin(6.283185307 * f) : w === 1 ? 1 - 4 * Math.abs(f - 0.5) : w === 2 ? 2 * f - 1 : w === 3 ? (f < 0.5 ? 1 : -1) : rndAt(n) }
      /** chart speed: the largest 1-2-5 time per 10 px division that still gives a cycle at least 2.5 divisions */
      const gear = rate => { const x = 1 / (2.5 * rate), e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * Math.pow(10, e) }
      const fmtG = g => g >= 1 ? R(g) + 'S' : g >= 0.001 ? R(g * 1000) + 'MS' : R(g * 1e6) + 'US'

      // ---- gestures: the paper is the RATE control, on the rack's contract (drag up/down, ⇧ fine, wheel after a rest,
      // right-click to type, double-click = 1 Hz)
      s.canvas.style.cursor = 'ns-resize'
      h.control(s.canvas, 'rate', { active: on => { dragging = on } })

      const X0 = 10, XP = 82, Y0 = 17, Y1 = 47, MID = (Y0 + Y1) / 2, AMP = 13
      k.tick(t => {
        const dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t
        const rate = h.get('rate'), lr = h.live('rate'), uni = h.get('uni') > 0.5, g = gear(rate), spp = g / 10 // seconds per pixel; the chart is geared to the set rate, the pen runs at the modulated one
        phT += lr * dt; if (phT > 1e6) phT -= 999936
        const fast = lr > 8, pen = fast ? Math.floor(phT) + 0.25 : phT // too fast to follow: the pen is drawn in step
        paper = (paper + dt / spp) % 10
        const yOf = v => R(MID - v * AMP)
        s.clear(P.void)

        // chart paper: time divisions that travel with the paper, level rules, the scale in volts
        const off = fast ? 0 : Math.floor(paper)
        for (let x = XP - off; x >= X0; x -= 10) for (let y = Y0; y <= Y1; y += 2) s.px(x, y, P.a0)
        ;[1, 0, -1].forEach((v, i) => {
          const y = yOf(v), name = uni ? ['10', '5', '0'][i] : ['+5', '0', '-5'][i]
          for (let x = X0; x <= XP; x += 2) s.px(x, y, (uni ? v === -1 : v === 0) ? P.dim : P.a0)
          txt(X0 - 2 - s.textW(name), y - 2, name, P.dim)
        })
        s.rect(X0 - 1, Y0 - 2, 1, Y1 - Y0 + 5, P.dim)
        for (let x = X0; x <= XP; x += 3) { s.px(x, Y0 - 3, P.a1); s.px(x, Y1 + 3, P.a1) } // sprocket holes

        // traces: the four ghosts, then the inked one over a dithered body
        const base = yOf(uni ? -1 : 0)
        const pts = w => { const a = []; for (let x = X0; x <= XP; x++) a.push([x, yOf(wave(w, pen - (XP - x) * spp * lr))]); return a }
        for (let w = 0; w < 5; w++) if (w !== focus) s.path(pts(w), P.a0)
        const fp = pts(focus)
        for (const [x, y] of fp) if (y !== base) s.dither(x, Math.min(y, base), 1, Math.abs(y - base), P.a1, 0.25)
        s.path(fp, dragging ? P.gold : P.a3)

        // the pen carriage on its rail
        const v = wave(focus, pen), py = yOf(v)
        s.rect(s.w - 2, Y0 - 3, 1, Y1 - Y0 + 7, P.dim)
        for (let w = 0; w < 5; w++) if (w !== focus) s.px(s.w - 2, yOf(wave(w, pen)), P.a2)
        s.px(XP + 1, py, P.teal); s.rect(XP + 2, py - 1, 2, 3, P.teal); s.rect(XP + 4, py - 2, 2, 5, P.teal)

        // header: rate large, the inked wave and the chart speed; footer: range and pen voltage
        const rt = fmtR(rate); txt(1, 1, rt, dragging ? P.gold : P.a3, 2)
        txt(3 + s.textW(rt, 2), 6, 'HZ', dragging ? P.gold : P.dim)
        const wn = NAMES[focus].replace('&', '/'); txt(s.w - 1 - s.textW(wn), 1, wn, P.ink) // no ampersand in the screen font
        const gt = fmtG(g) + '/D'; txt(s.w - 1 - s.textW(gt), 7, gt, P.dim)
        txt(X0, s.h - 6, uni ? 'UNI' : 'BI', P.dim)
        if (fast) txt(X0 + 16, s.h - 6, 'SYNC', P.lime)
        const volts = (v * 5 + (uni ? 5 : 0)).toFixed(1), vt = (uni || v < 0 ? '' : '+') + volts + 'V'
        txt(s.w - 1 - s.textW(vt), s.h - 6, vt, P.teal)

        lcd.set(fmtP(1 / rate))
        led.set(fast ? Math.floor(t * 8) % 2 : wave(0, phT) > 0)
        k.status(fmtR(rate) + ' HZ')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, dpr = Math.max(1, devicePixelRatio || 1)
    const ACC = h.accent, LIT = '#dcc8ff', TAU = Math.PI * 2
    const mk = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; return c }
    const cv = mk()
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    try { Promise.all([document.fonts.load('20px VT323'), document.fonts.load('10px Michroma'), document.fonts.load('8px Silkscreen')]).then(() => h.wake(), () => {}) } catch {} // repaint once the faces arrive (the loop may be asleep)

    const CX = W / 2, CY = 134, R = 60
    const A0 = Math.PI * 0.75, SWEEP = Math.PI * 1.5 // rate scale: 270° from lower-left, clockwise
    const LMIN = Math.log(0.01), LMAX = Math.log(2000)
    const angOf = r => A0 + SWEEP * (Math.log(r) - LMIN) / (LMAX - LMIN)
    const GY = 228, GW = 32, GH = 20, gx = k => 24 + k * 38
    const JY = 282
    const UX = 170, UY = 198 // UNI switch

    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('rate', 'in', 26, 70); place('reset', 'in', W - 26, 70)
    ;['sin', 'tri', 'saw', 'sqr', 'rnd'].forEach((id, k) => place(id, 'out', gx(k), JY))

    // static layer
    const art = new Image(); let artOk = false
    const cover = (c, sx, sy, sw, sh, dx, dy, dw, dh) => { const s = Math.max(dw / sw, dh / sh), cw = dw / s, ch = dh / s; c.drawImage(art, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, dx, dy, dw, dh) }
    const bg = mk(), b = bg.getContext('2d')
    function buildBg() {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sl = b.createLinearGradient(0, 0, 0, H); sl.addColorStop(0, '#221d2ef4'); sl.addColorStop(0.55, '#110f18f5'); sl.addColorStop(1, '#09080ef7')
      b.fillStyle = sl; b.fill()
      if (artOk) { b.save(); b.clip(); cover(b, 0, 0, 640, 960, 0, 0, W, H); b.fillStyle = 'rgba(4,5,9,0.42)'; b.fillRect(0, 0, W, H); b.restore(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16) }
      const gl = b.createRadialGradient(CX, CY, R * 0.5, CX, CY, R * 2.2); gl.addColorStop(0, ACC + '28'); gl.addColorStop(1, ACC + '00')
      b.fillStyle = gl; b.fill()
      const sh = b.createLinearGradient(0, 0, W * 0.7, H * 0.45); sh.addColorStop(0, '#ffffff16'); sh.addColorStop(1, '#ffffff00')
      b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff26'; b.lineWidth = 1; b.stroke()
      b.strokeStyle = '#000000aa'; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 16.5); b.stroke()
      // bezel
      const bz = b.createLinearGradient(0, CY - R - 16, 0, CY + R + 16); bz.addColorStop(0, '#4a4458'); bz.addColorStop(0.5, '#15121c'); bz.addColorStop(1, '#2e2a38')
      b.fillStyle = bz; b.beginPath(); b.arc(CX, CY, R + 15, 0, TAU); b.fill()
      b.strokeStyle = '#000'; b.lineWidth = 1.5; b.stroke()
      // disc
      const dc = b.createRadialGradient(CX - 18, CY - 24, 4, CX, CY, R)
      dc.addColorStop(0, '#2b2340'); dc.addColorStop(0.7, '#0c0a14'); dc.addColorStop(1, '#050409')
      b.fillStyle = dc; b.beginPath(); b.arc(CX, CY, R, 0, TAU); b.fill()
      b.strokeStyle = '#ffffff22'; b.lineWidth = 1; b.stroke()
      // phase graticule
      b.strokeStyle = '#b48cff1c'
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; b.beginPath(); b.moveTo(CX + Math.cos(a) * 12, CY + Math.sin(a) * 12); b.lineTo(CX + Math.cos(a) * (R - 4), CY + Math.sin(a) * (R - 4)); b.stroke() }
      b.beginPath(); b.arc(CX, CY, R * 0.62, 0, TAU); b.stroke()
      for (let k = 0; k < 32; k++) { const a = k / 32 * TAU, l = k % 8 ? 3 : 6; b.beginPath(); b.moveTo(CX + Math.cos(a) * (R - 1), CY + Math.sin(a) * (R - 1)); b.lineTo(CX + Math.cos(a) * (R - 1 - l), CY + Math.sin(a) * (R - 1 - l)); b.stroke() }
      // rate scale on the bezel
      b.font = '5px Silkscreen, monospace'; b.textAlign = 'center'
      for (let e = -2; e <= 3; e++) {
        for (let m = 1; m < 10; m++) {
          const r = m * Math.pow(10, e); if (r > 2000) break
          const a = angOf(r), big = m === 1
          b.strokeStyle = big ? '#ffffff90' : '#ffffff35'; b.lineWidth = 1
          b.beginPath(); b.moveTo(CX + Math.cos(a) * (R + 2), CY + Math.sin(a) * (R + 2)); b.lineTo(CX + Math.cos(a) * (R + (big ? 8 : 5)), CY + Math.sin(a) * (R + (big ? 8 : 5))); b.stroke()
          if (big) { b.fillStyle = '#ffffffa0'; b.fillText(['.01', '.1', '1', '10', '100', '1K'][e + 2], CX + Math.cos(a) * (R + 12.5), CY + Math.sin(a) * (R + 12.5) + 2) }
        }
      }
      // glyph wells + jack tray
      for (let k = 0; k < 5; k++) { b.beginPath(); b.roundRect(gx(k) - GW / 2, GY - GH / 2, GW, GH, 4); b.fillStyle = '#05040acc'; b.fill(); b.strokeStyle = '#ffffff14'; b.stroke() }
      b.beginPath(); b.roundRect(6, JY - 26, W - 12, 50, 10); b.fillStyle = '#00000059'; b.fill(); b.strokeStyle = '#ffffff12'; b.stroke()
    }
    buildBg()
    if (h.art) { art.onload = () => { artOk = true; buildBg(); h.wake() }; art.src = h.art }

    // live state
    let ph = 0, rnd = 0, last = performance.now(), raf = 0, prevDt = 0.016
    const hist = new Float32Array(8) // S&H history for its glyph
    for (let k = 0; k < 8; k++) hist[k] = Math.sin(k * 12.9898) * 0.9
    h.on('frame', d => { if (typeof d.ph === 'number') ph = d.ph; if (typeof d.rnd === 'number' && d.rnd / 5 !== rnd) { rnd = d.rnd / 5; hist.copyWithin(0, 1); hist[7] = rnd } })
    const wave = (k, p) => k === 0 ? Math.sin(TAU * p) : k === 1 ? 1 - 4 * Math.abs(p - 0.5) : k === 2 ? 2 * p - 1 : k === 3 ? (p < 0.5 ? 1 : -1) : hist[Math.min(7, Math.floor(p * 8))]

    const fmtR = r => r >= 1000 ? (r / 1000).toFixed(2) + 'k' : r >= 100 ? r.toFixed(0) : r >= 10 ? r.toFixed(1) : r >= 1 ? r.toFixed(2) : r.toFixed(3)
    let drag = null, hover = null

    function frame(_s, dt) {
      prevDt = dt
      ph += h.live('rate') * dt
      if (ph >= 1) { ph -= Math.floor(ph); rnd = Math.random() * 2 - 1; hist.copyWithin(0, 1); hist[7] = rnd }
      draw()
    }

    function draw() {
      const rate = h.get('rate'), lr = h.live('rate'), uni = h.get('uni') > 0.5
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.letterSpacing = '5px'; g.fillStyle = '#f0e8ff'; g.font = '13px Michroma, sans-serif'; g.textAlign = 'left'
      g.fillText('LFO', 16, 26)
      g.letterSpacing = '1px'; g.fillStyle = LIT + 'aa'; g.font = '6px Silkscreen, monospace'
      g.fillText('OSC·LF ▸ PHASE WHEEL', 16, 39)
      g.textAlign = 'right'; g.fillStyle = '#ffffff55'; g.fillText('.01 HZ — 2 KHZ', W - 14, 26)
      g.letterSpacing = '0px'

      // the ripples breathe with the sine
      if (artOk) {
        g.save(); g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 16); g.clip()
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = lr > 8 ? 0.12 : 0.28 * Math.max(0, Math.sin(TAU * ph))
        cover(g, 0, 0, 640, 960, 0, 0, W, H); g.restore()
      }
      // rate pointer on the bezel
      const ra = angOf(rate)
      g.strokeStyle = ACC; g.lineWidth = 2.5; g.shadowColor = ACC; g.shadowBlur = 6
      g.beginPath(); g.arc(CX, CY, R + 4, A0, ra); g.stroke(); g.shadowBlur = 0
      g.fillStyle = '#fff'; g.beginPath(); g.arc(CX + Math.cos(ra) * (R + 4), CY + Math.sin(ra) * (R + 4), 2.6, 0, TAU); g.fill()
      const la = angOf(Math.max(0.01, Math.min(2000, lr)))
      if (Math.abs(la - ra) * (R + 4) > 1.5) { g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(CX + Math.cos(la) * (R + 4), CY + Math.sin(la) * (R + 4), 2.2, 0, TAU); g.fill() } // where the CV has it

      // the hand (0 phase at top, clockwise) with a motion smear proportional to speed
      const a = -Math.PI / 2 + ph * TAU
      const smear = Math.min(TAU, lr * TAU * Math.max(prevDt, 1 / 60) * 1.5)
      if (smear > 0.04) {
        const steps = Math.min(24, Math.ceil(smear / 0.15))
        for (let k = steps; k >= 1; k--) {
          const aa = a - smear * k / steps
          g.strokeStyle = \`rgba(180,140,255,\${0.35 * (1 - k / (steps + 1))})\`; g.lineWidth = 3
          g.beginPath(); g.moveTo(CX + Math.cos(aa) * 14, CY + Math.sin(aa) * 14); g.lineTo(CX + Math.cos(aa) * (R - 8), CY + Math.sin(aa) * (R - 8)); g.stroke()
        }
      }
      g.strokeStyle = LIT; g.lineWidth = 1.5; g.shadowColor = ACC; g.shadowBlur = 8
      g.beginPath(); g.moveTo(CX + Math.cos(a) * 14, CY + Math.sin(a) * 14); g.lineTo(CX + Math.cos(a) * (R - 8), CY + Math.sin(a) * (R - 8)); g.stroke(); g.shadowBlur = 0
      const ox = CX + Math.cos(a) * (R - 9), oy = CY + Math.sin(a) * (R - 9)
      const orb = g.createRadialGradient(ox - 1.5, oy - 2, 0.3, ox, oy, 6); orb.addColorStop(0, '#fff'); orb.addColorStop(0.4, LIT); orb.addColorStop(1, ACC + '00')
      g.fillStyle = orb; g.beginPath(); g.arc(ox, oy, 6, 0, TAU); g.fill()
      // centre readout
      g.fillStyle = '#05040ad8'; g.beginPath(); g.roundRect(CX - 30, CY - 15, 60, 30, 6); g.fill()
      g.strokeStyle = drag || hover ? ACC + 'aa' : '#ffffff1a'; g.lineWidth = 1; g.stroke()
      g.textAlign = 'center'; g.fillStyle = drag ? '#fff' : LIT; g.font = '22px VT323, monospace'
      if (drag) { g.shadowColor = ACC; g.shadowBlur = 8 }
      g.fillText(fmtR(rate), CX, CY + 5); g.shadowBlur = 0
      g.font = '5px Silkscreen, monospace'; g.fillStyle = '#ffffff80'; g.fillText('HZ', CX, CY + 12)
      g.fillText('RATE', CX, CY - 8)

      // UNI glyph switch
      g.beginPath(); g.roundRect(UX - 15, UY - 7, 30, 14, 7); g.fillStyle = '#05040a'; g.fill(); g.strokeStyle = uni ? ACC : '#ffffff30'; g.stroke()
      const tx = uni ? UX + 7 : UX - 7
      const th = g.createRadialGradient(tx - 1.5, UY - 2, 0.5, tx, UY, 6); th.addColorStop(0, '#fff'); th.addColorStop(0.5, uni ? LIT : '#8a8496'); th.addColorStop(1, uni ? ACC : '#2b2834')
      g.fillStyle = th; g.beginPath(); g.arc(tx, UY, 5.5, 0, TAU); g.fill()
      g.font = '6px Silkscreen, monospace'; g.fillStyle = uni ? LIT : '#ffffff80'; g.textAlign = 'center'
      g.fillText(uni ? 'UNI 0..10' : 'BI ±5', UX, UY + 16)

      // waveform glyphs, lit by value
      for (let k = 0; k < 5; k++) {
        const x0 = gx(k) - GW / 2 + 3, w = GW - 6, yc = GY, amp = GH / 2 - 3
        const v = wave(k, ph), lit = uni ? (v + 1) / 2 : Math.abs(v)
        const base = uni ? yc + amp : yc
        g.strokeStyle = '#ffffff18'; g.beginPath(); g.moveTo(x0, base + 0.5); g.lineTo(x0 + w, base + 0.5); g.stroke()
        g.strokeStyle = \`rgba(220,200,255,\${0.35 + 0.65 * lit})\`; g.lineWidth = 1.2
        if (lit > 0.6) { g.shadowColor = ACC; g.shadowBlur = 6 * lit }
        g.beginPath()
        for (let s = 0; s <= 24; s++) { const p = s / 24 - 1e-6 * (s === 24), y = yc - wave(k, Math.max(0, p)) * amp; s ? g.lineTo(x0 + p * w, y) : g.moveTo(x0, y) }
        g.stroke(); g.shadowBlur = 0
        const dx = x0 + ph * w, dy = yc - v * amp
        g.fillStyle = '#fff'; g.beginPath(); g.arc(dx, dy, 1.8, 0, TAU); g.fill()
        g.fillStyle = \`rgba(180,140,255,\${0.25 + 0.75 * lit})\`; g.beginPath(); g.arc(gx(k), GY + GH / 2 + 4, 1.6, 0, TAU); g.fill()
      }
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'left'; g.fillStyle = LIT; g.fillText('OUT', 12, JY - 17)
      g.fillStyle = '#ffffff60'; g.textAlign = 'center'; g.fillText('IN', 26, 50); g.fillText('IN', W - 26, 50)
      g.fillStyle = '#ffffffa0'; g.shadowColor = '#000'; g.shadowBlur = 4; g.fillText('HRN/LFO-10 · TURN THE RIM', W / 2, H - 7); g.shadowBlur = 0
    }

    // gestures: rim = circular, inside = vertical; UNI pill toggles
    const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
    const hit = (x, y) => {
      if (Math.abs(x - UX) < 18 && Math.abs(y - UY) < 10) return 'uni'
      const d = Math.hypot(x - CX, y - CY)
      return d < R - 16 ? 'v' : d < R + 16 ? 'rim' : null
    }
    // inside the rim = the RATE control on the rack's contract (h.control claims its region before the rim gesture below)
    h.control(cv, 'rate', { hit: (x, y) => hit(x, y) === 'v' })
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation(); e.preventDefault(); cv.setPointerCapture(e.pointerId)
      drag = { t, x0: x, y0: y, r0: h.get('rate'), a: Math.atan2(y - CY, x - CX), acc: 0, moved: false }
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (!drag) { hover = hit(x, y); cv.style.cursor = hover === 'uni' ? 'pointer' : hover === 'rim' ? 'grab' : hover ? 'ns-resize' : 'default'; return }
      e.stopPropagation()
      if (Math.hypot(x - drag.x0, y - drag.y0) > 2) drag.moved = true
      if (drag.t === 'uni') return
      const fine = e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1 // the rack's fine factors, applied per move: no jump when ⇧ changes
      const na = Math.atan2(y - CY, x - CX); let d = na - drag.a
      if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU
      drag.acc += d * fine; drag.a = na
      h.set('rate', drag.r0 * Math.pow(2, drag.acc / TAU * 4)) // the rim: a turn = 4 octaves
    })
    const end = e => {
      if (!drag) return
      e.stopPropagation()
      if (drag.t === 'uni') { if (!drag.moved) h.set('uni', h.get('uni') > 0.5 ? 0 : 1, true) }
      else h.set('rate', h.get('rate'), true)
      drag = null
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('pointerleave', () => { if (!drag) hover = null })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation()
      if (t === 'uni') h.set('uni', 0, true); else h.set('rate', 1, true)
    })

    const stop = h.tick(frame, 30) // the shared scheduler: culled off screen, asleep while the engine is off and idle
    return { destroy() { stop(); art.onload = null } }
  },
}
`;export{t as default};
