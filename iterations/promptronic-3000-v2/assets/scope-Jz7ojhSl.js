const e=`// SCOPE — "phosphor". A P31 tube with real persistence: old traces decay instead of being wiped. Grab the picture and
// stretch it: horizontal drag = TIME (sweep window), vertical drag = V/DIV. Y·T / X·Y is a viewing mode only.
export default {
  id: 'scope', name: 'SCOPE', category: 'display', hp: 14, height: 400, chrome: 'none', poly: false, version: '1.1.0', author: 'hronir',
  material: 'smoke', accent: '#00d0ff', art: '/skins/scope.webp',
  description: 'Two-channel phosphor oscilloscope with zero-cross or external trigger. Inputs pass through.',
  inputs: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'trig', name: 'TRIG', kind: 'trig' }],
  outputs: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
  params: [
    { id: 'time', name: 'TIME', min: 1, max: 2000, default: 20, curve: 'exp', unit: 'ms' },
    { id: 'gain', name: 'V/DIV', min: 0.1, max: 10, default: 2, curve: 'exp' },
  ],
  displays: [{ id: 'screen', type: 'scope', source: ['dispA', 'dispB'] }],
  publish: ['dispA', 'dispB'],
  init(sr) { return { sr, bufA: new Float32Array(256), bufB: new Float32Array(256), dispA: new Float32Array(256), dispB: new Float32Array(256), cap: false, idx: 0, acc: 0, wait: 0, prev: 0, pt: 0 } },
  tick(i, o, p, s) {
    const a = i[0], b = i[1]
    o[0] = a; o[1] = b
    const per = Math.max(1, p[0] * 0.001 * s.sr / 256)
    if (!s.cap) {
      s.wait++
      const ext = i[2] > 1 && s.pt <= 1
      if (ext || (s.prev < 0 && a >= 0) || s.wait > per * 512) { s.cap = true; s.idx = 0; s.acc = 0; s.wait = 0 }
    }
    s.prev = a; s.pt = i[2]
    if (s.cap && ++s.acc >= per) {
      s.acc -= per
      s.bufA[s.idx] = a; s.bufB[s.idx] = b
      if (++s.idx >= 256) { s.cap = false; s.dispA.set(s.bufA); s.dispB.set(s.bufB) }
    }
  },

  // SVGA look: a digital storage oscilloscope. 10 × 8 graticule, channel A teal and B gold, the last sweep kept as a
  // dim ghost, RUN/HOLD freezes the picture, measurements under the tube. Drag the picture: sideways = TIME, up/down = V/DIV.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'DSO-2 STORAGE' })
      const s = k.screen(8, 30, W - 16, 194) // 130 × 95 logical
      const fmtT = ms => ms >= 1000 ? (ms / 1000).toFixed(2) + ' S' : ms >= 100 ? ms.toFixed(0) + ' MS' : ms >= 10 ? ms.toFixed(1) + ' MS' : ms >= 1 ? ms.toFixed(2) + ' MS' : R(ms * 1000) + ' US'
      const fmtV = v => (v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' V'
      const fmtHz = f => f >= 1000 ? (f / 1000).toFixed(2) + ' KHZ' : f.toFixed(f < 100 ? 1 : 0) + ' HZ'
      // view state (never affects sound): Y·T / X·Y and the channel switches are saved with the patch
      let mode = h.store('mode') === 1 ? 1 : 0, showA = h.store('chA') !== 0, showB = h.store('chB') !== 0, hold = false
      const ledTrig = k.led(10, 234, P.lime); k.label(22, 234, 'TRIG', { size: 8 })
      const bRun = k.button(50, 229, 46, 18, 'RUN', () => { hold = !hold; sync() })
      const bYT = k.button(100, 229, 38, 18, 'Y-T', () => { mode = 0; h.store('mode', 0); sync() })
      const bXY = k.button(140, 229, 38, 18, 'X-Y', () => { mode = 1; h.store('mode', 1); sync() })
      const bA = k.button(184, 229, 42, 18, 'CH A', () => { showA = !showA; h.store('chA', showA ? 1 : 0); sync() })
      const bB = k.button(230, 229, 42, 18, 'CH B', () => { showB = !showB; h.store('chB', showB ? 1 : 0); sync() })
      const sync = () => { bRun.textContent = hold ? 'HOLD' : 'RUN'; bRun.set(hold); bYT.set(mode === 0); bXY.set(mode === 1); bA.set(showA); bB.set(showB) }
      sync()
      k.slider('time', 8, 252, 128, { label: 'TIME/DIV', format: v => fmtT(v / 10) })
      k.slider('gain', 144, 252, 128, { label: 'VOLTS/DIV', format: fmtV })
      const rF = k.readout(8, 286, 86, 'FREQ A'), rA = k.readout(97, 286, 86, 'P-P A'), rB = k.readout(186, 286, 86, 'P-P B')
      k.bay(6, 320, W - 12, 74)
      k.label(11, 333, 'IN', { size: 8 }); k.label(11, 369, 'OUT', { size: 8 })
      k.jackRow([['a', 'in'], ['b', 'in'], ['trig', 'in']], 28, 338, W - 36)
      k.jackRow([['a', 'out'], ['b', 'out']], 28, 374, W - 36)

      // ---- acquisition: the DSP publishes one finished 256-sample sweep per channel
      const N = 256, A = new Float32Array(N), B = new Float32Array(N), gA = new Float32Array(N), gB = new Float32Array(N)
      let got = false, ghost = false, tmCap = h.get('time'), lastFrame = -1e9, sweep = 0, tPrev = 0, axis = '', dragging = false
      h.on('frame', d => {
        if (!d.dispA || !d.dispB) return
        lastFrame = performance.now()
        if (hold) return
        let same = got
        if (same) for (let i = 0; i < N; i += 5) if (d.dispA[i] !== A[i] || d.dispB[i] !== B[i]) { same = false; break }
        if (same) return
        if (got) { gA.set(A); gB.set(B); ghost = true } // the previous sweep stays on the tube, dim
        A.set(d.dispA); B.set(d.dispB); got = true; tmCap = h.get('time') // the timebase this sweep was taken at
      })
      h.on('power', on => { if (!on) { got = false; ghost = false; lastFrame = -1e9 } })

      // ---- geometry (logical pixels): 10 × 8 divisions
      const PX = 8, PY = 7, DW = 12, DH = 10, PW = DW * 10, PH = DH * 8, CX = PX + PW / 2, CY = PY + PH / 2
      const yOf = (v, gn) => clamp(R(CY - v / gn * DH), PY, PY + PH)
      const trace = (buf, gn, c) => { const pts = []; for (let i = 0; i < N; i++) pts.push([PX + R(i / (N - 1) * PW), yOf(buf[i], gn)]); s.path(pts, c) }
      const lissa = (a, b, gn, c) => { const pts = []; for (let i = 0; i < N; i++) pts.push([clamp(R(CX + a[i] / gn * DW), PX, PX + PW), yOf(b[i], gn)]); s.path(pts, c) }
      const measure = buf => { // peak-to-peak and the rising zero crossings (→ frequency)
        let lo = 1e9, hi = -1e9, first = -1, last = -1, n = 0
        for (let i = 0; i < N; i++) { const v = buf[i]; if (v < lo) lo = v; if (v > hi) hi = v; if (i && buf[i - 1] < 0 && v >= 0) { if (first < 0) first = i; last = i; n++ } }
        return { pp: hi - lo, lo, hi, cyc: n > 1 ? (last - first) / (n - 1) : 0 }
      }

      // ---- gestures: stretch the picture (wider = shorter sweep, taller = fewer volts per division); double-click resets
      let x0 = 0, y0 = 0, t0 = 0, g0 = 0
      s.on({
        cursor: 'move', fine: true,
        down(x, y) { x0 = x; y0 = y; t0 = h.get('time'); g0 = h.get('gain'); axis = ''; dragging = true },
        move(x, y, e) {
          const dx = x - x0, dy = y - y0, f = 1
          if (!axis && Math.hypot(dx, dy) > 2) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
          if (axis === 'x') h.set('time', t0 * Math.pow(2, -dx / 25 * f))
          else if (axis === 'y') h.set('gain', g0 * Math.pow(2, dy / 20 * f))
        },
        up() { dragging = false; if (axis === 'x') h.set('time', h.get('time'), true); if (axis === 'y') h.set('gain', h.get('gain'), true); axis = '' },
        dbl() { h.set('time', h.param('time').default, true); h.set('gain', h.param('gain').default, true) },
      })

      k.tick(t => {
        const dt = clamp(t - tPrev, 0, 0.1); tPrev = t
        const gn = h.get('gain'), tm = h.get('time'), live = h.powered && performance.now() - lastFrame < 500 && got
        const blink = Math.floor(t * 4) & 1
        s.clear(P.void)
        // graticule: dotted divisions, solid frame, centre cross with fifth-division ticks
        for (let i = 1; i < 10; i++) for (let y = PY + 2; y < PY + PH; y += 2) s.px(PX + i * DW, y, i === 5 ? P.a1 : P.a0)
        for (let j = 1; j < 8; j++) for (let x = PX + 2; x < PX + PW; x += 2) s.px(x, PY + j * DH, j === 4 ? P.a1 : P.a0)
        for (let x = PX; x <= PX + PW; x += 3) s.px(x, CY - 1, P.a1), s.px(x, CY + 1, P.a1)
        for (let y = PY; y <= PY + PH; y += 2) s.px(CX - 1, y, P.a1), s.px(CX + 1, y, P.a1)
        s.box(PX, PY, PW + 1, PH + 1, P.a1)
        // 0 V marker in the margin, trigger level on the right edge
        s.rect(1, CY - 2, 2, 5, P.dim); s.rect(3, CY - 1, 2, 3, P.dim); s.px(5, CY, P.dim)

        if (live) {
          if (mode === 0) {
            if (ghost && !hold) { if (showB) trace(gB, gn, '#6b5200'); if (showA) trace(gA, gn, '#0f5a55') }
            if (showB) trace(B, gn, P.gold)
            if (showA) trace(A, gn, P.teal)
          } else {
            if (ghost && !hold) lissa(gA, gB, gn, '#0f5a55')
            lissa(A, B, gn, P.teal)
          }
        } else if (mode === 0) { // no signal: the beam still sweeps at the TIME rate (clamped to something watchable)
          sweep = (sweep + dt / clamp(tm / 1000 * 6, 0.6, 4)) % 1
          const hx = PX + R(sweep * PW)
          for (let x = PX + 1; x < hx; x++) s.px(x, CY, x > hx - 14 ? P.teal : '#0f5a55')
          s.rect(hx - 1, CY - 1, 3, 3, P.white)
        } else if (blink) s.rect(CX - 1, CY - 1, 3, 3, P.teal)

        // status row
        const mA = measure(A), mB = measure(B)
        const trig = live && mA.lo < 0 && mA.hi > 0 && mA.pp > 0.05
        const st = !h.powered ? 'OFF' : hold ? 'HOLD' : live ? (trig ? 'TRIG' : 'AUTO') : 'WAIT'
        if (st !== 'HOLD' || blink) s.text(PX, 1, st, hold ? P.red : trig ? P.lime : P.dim)
        const md = mode ? 'X-Y  A>X B>Y' : 'Y-T'
        s.text(s.w - 1 - s.textW(md), 1, md, P.dim)
        if (dragging && axis) { const tx = axis === 'x' ? 'TIME ' + fmtT(tm / 10) : 'V/DIV ' + fmtV(gn); s.text(R(CX - s.textW(tx) / 2), 1, tx, P.gold) }
        // bottom row: per-channel sensitivity and the timebase, like the instrument prints them
        const by = s.h - 6, v = fmtV(gn).replace(' ', '')
        s.rect(PX, by, 3, 5, showA ? P.teal : P.a0); s.text(PX + 5, by, 'A ' + v, showA ? P.teal : P.a1)
        s.rect(PX + 44, by, 3, 5, showB ? P.gold : P.a0); s.text(PX + 49, by, 'B ' + v, showB ? P.gold : P.a1)
        const tb = mode ? 'XY' : fmtT(tm / 10).replace(' ', '')
        s.text(s.w - 1 - s.textW(tb), by, tb, axis === 'x' ? P.gold : P.ink)

        const f = mA.cyc > 0 ? 1000 / (mA.cyc / (N - 1) * tmCap) : 0
        rF.set(live && trig && f > 0 ? fmtHz(f) : '---')
        rA.set(live ? fmtV(mA.pp) : '---'); rB.set(live ? fmtV(mB.pp) : '---')
        ledTrig.set(trig && !hold)
        k.status(fmtT(tm / 10) + '/DIV')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, AC = h.accent, dpr = Math.min(3, window.devicePixelRatio || 1)
    const SX = 16, SY = 50, SW = W - 32, SH = 232, DX = 10, DY = 8, dx = SW / DX, dy = SH / DY
    const TA = '#8fe9ff', TB = '#ff9a3d'
    const mk = (w, ht) => { const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(ht * dpr); return c }
    const cv = mk(W, H)
    Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    const ph = mk(SW, SH), pg = ph.getContext('2d') // the phosphor layer: only ever decays
    const bg = mk(W, H), bgg = bg.getContext('2d')

    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('a', 'in', 40, 356); place('b', 'in', 84, 356); place('trig', 'in', 128, 356)
    place('a', 'out', 198, 356); place('b', 'out', 242, 356)

    const fmtT = ms => ms >= 1000 ? (ms / 1000).toFixed(2) + 's' : ms >= 100 ? ms.toFixed(0) + 'ms' : ms >= 10 ? ms.toFixed(1) + 'ms' : ms.toFixed(2) + 'ms'
    const fmtV = v => v >= 10 ? v.toFixed(1) : v.toFixed(2)
    const def = id => h.def.params.find(p => p.id === id).default

    function buildBg() {
      const b = bgg
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      // glass slab
      const gr = b.createLinearGradient(0, 0, 0, H)
      gr.addColorStop(0, '#1b2129f4'); gr.addColorStop(0.55, '#0c1016f2'); gr.addColorStop(1, '#06080cf4')
      b.fillStyle = gr; b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.fill()
      if (art) { // the generated CRT frame becomes the module's own glass rim; a dark veil keeps the centre quiet
        b.save(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.clip()
        const sc = Math.max(W / art.width, H / art.height), sw = W / sc, sh2 = H / sc
        b.globalAlpha = 0.95; b.drawImage(art, (art.width - sw) / 2, (art.height - sh2) / 2, sw, sh2, 0, 0, W, H); b.globalAlpha = 1
        const v = b.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.75); v.addColorStop(0, '#05080bd0'); v.addColorStop(0.75, '#05080b80'); v.addColorStop(1, '#05080b20')
        b.fillStyle = v; b.fillRect(0, 0, W, H); b.restore()
      }
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sh = b.createLinearGradient(0, 0, 0, 70); sh.addColorStop(0, '#ffffff12'); sh.addColorStop(1, '#ffffff00')
      b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff22'; b.lineWidth = 1; b.beginPath(); b.roundRect(1.5, 1.5, W - 3, H - 3, 16); b.stroke()
      // title + microtype
      b.fillStyle = '#dff6ff'; b.font = '12px Michroma, sans-serif'; b.letterSpacing = '5px'; b.fillText('SCOPE', 18, 27); b.letterSpacing = '0px'
      b.fillStyle = AC + 'aa'; b.font = '6px Silkscreen, monospace'; b.fillText('CRT·Ø2 ▸ P31 PHOSPHOR · 2 CH', 18, 40)
      // bezel around the tube
      b.fillStyle = '#05070a'; b.beginPath(); b.roundRect(SX - 6, SY - 6, SW + 12, SH + 12, 22); b.fill()
      b.strokeStyle = '#6c778355'; b.beginPath(); b.roundRect(SX - 6.5, SY - 6.5, SW + 13, SH + 13, 22); b.stroke()
      const tube = b.createRadialGradient(SX + SW / 2, SY + SH * 0.45, 10, SX + SW / 2, SY + SH / 2, SW * 0.72)
      tube.addColorStop(0, '#0b3442'); tube.addColorStop(0.6, '#04161d'); tube.addColorStop(1, '#010507')
      b.fillStyle = tube; b.beginPath(); b.roundRect(SX, SY, SW, SH, 18); b.fill()
      // readout plate + jack well
      b.fillStyle = '#02080bcc'; b.beginPath(); b.roundRect(16, 294, W - 32, 26, 6); b.fill()
      b.strokeStyle = AC + '22'; b.stroke()
      b.fillStyle = '#00000055'; b.beginPath(); b.roundRect(12, 328, W - 24, 62, 12); b.fill()
      b.strokeStyle = '#ffffff10'; b.stroke()
      b.font = '6px Silkscreen, monospace'; b.fillStyle = '#ffffff66'; b.fillText('IN', 20, 338)
      b.fillStyle = AC; b.fillText('OUT', 174, 338)
      b.strokeStyle = '#ffffff14'; b.setLineDash([2, 3]); b.beginPath(); b.moveTo(164, 334); b.lineTo(164, 384); b.stroke(); b.setLineDash([])
    }
    let dead = false, art = null
    buildBg()
    document.fonts?.ready.then(() => { if (!dead) { buildBg(); h.wake() } })
    if (h.art) { const im = new Image(); im.onload = () => { if (!dead) { art = im; buildBg(); h.wake() } }; im.src = h.art }

    // ---- state
    let mode = h.store('mode') === 1 ? 1 : 0 // 0 = Y·T, 1 = X·Y — UI-only, saved with the patch via h.store
    const A = new Float32Array(256), B = new Float32Array(256)
    let fresh = false, powered = !!h.powered, sweep = 0, drag = null
    h.on('frame', d => { if (d.dispA && d.dispB) { A.set(d.dispA); B.set(d.dispB); fresh = true } })
    h.on('power', on => { powered = on })

    const clampY = y => y < -40 ? -40 : y > SH + 40 ? SH + 40 : y
    function stroke(col, glowA) {
      pg.strokeStyle = col; pg.globalAlpha = glowA * 0.22; pg.lineWidth = 5; pg.stroke()
      pg.globalAlpha = glowA * 0.5; pg.lineWidth = 2.2; pg.stroke()
      pg.globalAlpha = glowA; pg.lineWidth = 1; pg.strokeStyle = '#f2fdff'; pg.stroke()
      pg.globalAlpha = 1
    }
    function traceT(buf, col) {
      const gn = h.get('gain')
      pg.beginPath()
      for (let i = 0; i < 256; i++) { const x = i / 255 * SW, y = clampY(SH / 2 - buf[i] / gn * dy); i ? pg.lineTo(x, y) : pg.moveTo(x, y) }
      pg.globalCompositeOperation = 'lighter'; stroke(col, 0.9); pg.globalCompositeOperation = 'source-over'
    }
    function traceXY() {
      const gn = h.get('gain')
      pg.beginPath()
      for (let i = 0; i < 256; i++) { const x = clampY(SW / 2 + A[i] / gn * dx), y = clampY(SH / 2 - B[i] / gn * dy); i ? pg.lineTo(x, y) : pg.moveTo(x, y) }
      pg.globalCompositeOperation = 'lighter'; stroke(TA, 0.9); pg.globalCompositeOperation = 'source-over'
    }
    // no audio: a lone beam keeps sweeping at the TIME rate (clamped to something watchable)
    function idle(dt, now) {
      const period = Math.min(4, Math.max(0.35, h.get('time') / 1000 * 6))
      pg.globalCompositeOperation = 'lighter'
      if (mode === 0) {
        const s0 = sweep; sweep += dt / period
        const x0 = (s0 % 1) * SW, x1 = (sweep % 1) * SW
        pg.beginPath()
        const a = x1 < x0 ? 0 : x0
        for (let x = a; x <= x1; x += 2) { const y = SH / 2 + Math.sin(x * 0.11 + now * 0.004) * 0.6 + (Math.random() - 0.5) * 0.8; x === a ? pg.moveTo(x, y) : pg.lineTo(x, y) }
        stroke(TA, 1)
      } else {
        const x = SW / 2 + Math.sin(now * 0.0031) * 1.6, y = SH / 2 + Math.cos(now * 0.0023) * 1.6
        pg.fillStyle = TA; pg.globalAlpha = 0.5; pg.beginPath(); pg.arc(x, y, 3, 0, 6.2832); pg.fill(); pg.globalAlpha = 1
      }
      pg.globalCompositeOperation = 'source-over'
    }
    function decay(dt) {
      pg.globalCompositeOperation = 'destination-out'
      pg.fillStyle = \`rgba(0,0,0,\${(1 - Math.pow(0.5, dt / 0.13)).toFixed(3)})\`
      pg.fillRect(0, 0, SW, SH)
      pg.globalCompositeOperation = 'source-over'
    }
    pg.setTransform(dpr, 0, 0, dpr, 0, 0)
    for (let k = 0; k < 40; k++) { decay(1 / 60); idle(1 / 60, k * 16) } // pre-warm so a still frame shows a trace

    function draw(now) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.save(); g.beginPath(); g.roundRect(SX, SY, SW, SH, 18); g.clip()
      g.drawImage(ph, SX, SY, SW, SH)
      // graticule
      g.strokeStyle = '#8fe9ff16'; g.lineWidth = 1; g.beginPath()
      for (let k = 1; k < DX; k++) { const x = Math.round(SX + k * dx) + 0.5; g.moveTo(x, SY); g.lineTo(x, SY + SH) }
      for (let k = 1; k < DY; k++) { const y = Math.round(SY + k * dy) + 0.5; g.moveTo(SX, y); g.lineTo(SX + SW, y) }
      g.stroke()
      g.strokeStyle = '#8fe9ff40'; g.beginPath()
      const cx = Math.round(SX + SW / 2) + 0.5, cy = Math.round(SY + SH / 2) + 0.5
      for (let k = 1; k < DX * 5; k++) { const x = SX + k * dx / 5; g.moveTo(x, cy - 2); g.lineTo(x, cy + 2) }
      for (let k = 1; k < DY * 5; k++) { const y = SY + k * dy / 5; g.moveTo(cx - 2, y); g.lineTo(cx + 2, y) }
      g.stroke()
      // tiny labels
      const gn = h.get('gain'), tm = h.get('time')
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#8fe9ff70'
      for (let k = -3; k <= 3; k++) { if (!k) continue; const v = k * gn; g.fillText((v > 0 ? '+' : '') + (Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1)), SX + 4, SY + SH / 2 - k * dy + 2) }
      g.fillText('0V', SX + 4, SY + SH / 2 - 2)
      if (mode === 0) {
        g.textAlign = 'center'
        for (let k = 2; k < DX; k += 2) g.fillText(fmtT(tm * k / DX), SX + k * dx, SY + SH - 5)
        g.textAlign = 'start'
      } else {
        g.textAlign = 'center'
        for (let k = 2; k < DX; k += 2) { const v = (k - 5) * gn; if (k !== 5) g.fillText((v > 0 ? '+' : '') + v.toFixed(1), SX + k * dx, SY + SH - 5) }
        g.textAlign = 'start'
        g.fillStyle = '#8fe9ff90'; g.fillText('A ▸ X   B ▸ Y', SX + SW - 58, SY + 10)
      }
      // drag readout
      if (drag && drag.axis) {
        const txt = drag.axis === 'x' ? 'TIME ' + fmtT(tm) : 'V/DIV ' + fmtV(gn) + 'V'
        g.font = '26px VT323, monospace'; g.textAlign = 'center'; g.fillStyle = '#02090ccc'
        const tw = g.measureText(txt).width + 20; g.beginPath(); g.roundRect(SX + SW / 2 - tw / 2, SY + 14, tw, 28, 5); g.fill()
        g.fillStyle = '#dffaff'; g.shadowColor = AC; g.shadowBlur = 10; g.fillText(txt, SX + SW / 2, SY + 36); g.shadowBlur = 0; g.textAlign = 'start'
      }
      // glass reflection
      const gl = g.createLinearGradient(0, SY, 0, SY + SH * 0.45); gl.addColorStop(0, '#ffffff10'); gl.addColorStop(1, '#ffffff00')
      g.fillStyle = gl; g.fillRect(SX, SY, SW, SH * 0.45)
      g.restore()
      g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.roundRect(SX, SY, SW, SH, 18); g.stroke()
      // mode toggle (Y·T | X·Y)
      const mx = W - 92, my = 14
      g.fillStyle = '#02080b'; g.beginPath(); g.roundRect(mx, my, 76, 18, 9); g.fill(); g.strokeStyle = '#ffffff22'; g.lineWidth = 1; g.stroke()
      g.fillStyle = AC + '33'; g.beginPath(); g.roundRect(mx + 2 + mode * 36, my + 2, 36, 14, 7); g.fill()
      g.strokeStyle = AC + 'aa'; g.stroke()
      g.font = '7px Silkscreen, monospace'; g.textAlign = 'center'
      g.fillStyle = mode === 0 ? '#e8fbff' : '#ffffff55'; g.fillText('Y·T', mx + 20, my + 12)
      g.fillStyle = mode === 1 ? '#e8fbff' : '#ffffff55'; g.fillText('X·Y', mx + 56, my + 12)
      // readouts
      const live = powered
      g.textAlign = 'start'; g.font = '6px Silkscreen, monospace'
      g.fillStyle = '#ffffff60'; g.fillText('TIME', 24, 310); g.fillText('V/DIV', 118, 310)
      g.font = '19px VT323, monospace'; g.fillStyle = drag?.axis === 'x' ? '#ffffff' : TA
      g.fillText(fmtT(tm), 50, 313)
      g.fillStyle = drag?.axis === 'y' ? '#ffffff' : TA; g.fillText(fmtV(gn) + 'V', 150, 313)
      g.font = '6px Silkscreen, monospace'; g.fillStyle = live ? AC : '#ffffff40'
      g.beginPath(); g.arc(W - 62, 307, 2.5, 0, 6.2832); g.fill()
      g.fillText(live ? 'LIVE' : 'IDLE', W - 55, 310)
      if (mode === 0) { g.fillStyle = TA; g.fillRect(W - 34, 304, 6, 2); g.fillStyle = TB; g.fillRect(W - 34, 309, 6, 2) }
    }

    function frame(now, dt) {
      pg.setTransform(dpr, 0, 0, dpr, 0, 0)
      decay(dt)
      if (fresh) {
        fresh = false
        if (mode === 0) { traceT(B, TB); traceT(A, TA) } else traceXY()
      } else if (!powered) idle(dt, now)
      draw(now)
    }

    // ---- gestures
    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const inScreen = (x, y) => x > SX && x < SX + SW && y > SY && y < SY + SH
    const inToggle = (x, y) => x > W - 92 && x < W - 16 && y > 12 && y < 34
    const onTime = (x, y) => y > 294 && y < 320 && x > 16 && x < 112
    const onGain = (x, y) => y > 294 && y < 320 && x >= 112 && x < 210
    // the TIME and V/DIV readouts are one-parameter controls on the rack's contract (drag 200 px = full range along either
    // axis, ⇧/⌘ fine, double-click, wheel after a rest, right-click = type); the tube itself stretches the picture (2-D)
    h.control(cv, 'time', { axis: 'x', hit: onTime, active: on => { drag = on ? { axis: 'x', ctl: true } : drag?.ctl ? null : drag } })
    h.control(cv, 'gain', { axis: 'x', hit: onGain, active: on => { drag = on ? { axis: 'y', ctl: true } : drag?.ctl ? null : drag } })
    const fineOf = e => e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e)
      if (inToggle(x, y)) {
        e.stopPropagation(); e.preventDefault()
        mode = x < W - 54 ? 0 : 1; h.store('mode', mode); pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, ph.width, ph.height); return
      }
      if (!inScreen(x, y) || e.button) return
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
      drag = { x, y, lx: x, ly: y, fx: x, fy: y, axis: null, t0: h.get('time'), g0: h.get('gain') }
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (!drag || drag.ctl) { if (drag) return; cv.style.cursor = inToggle(x, y) ? 'pointer' : inScreen(x, y) ? 'move' : onTime(x, y) ? 'ew-resize' : onGain(x, y) ? 'ns-resize' : 'default'; return }
      const f = fineOf(e); drag.fx += (x - drag.lx) * f; drag.fy += (y - drag.ly) * f; drag.lx = x; drag.ly = y // ⇧/⌘ fine, no jump
      const ddx = drag.fx - drag.x, ddy = drag.fy - drag.y
      if (!drag.axis && Math.hypot(x - drag.x, y - drag.y) > 4) drag.axis = Math.abs(ddx) > Math.abs(ddy) ? 'x' : 'y'
      if (drag.axis === 'x') h.set('time', drag.t0 * Math.pow(2, -ddx / 50)) // stretch the picture wider = shorter window
      else if (drag.axis === 'y') h.set('gain', drag.g0 * Math.pow(2, ddy / 40)) // stretch taller = fewer volts per div
    })
    const end = () => {
      if (!drag || drag.ctl) return
      if (drag.axis === 'x') h.set('time', h.get('time'), true)
      if (drag.axis === 'y') h.set('gain', h.get('gain'), true)
      drag = null
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e)
      if (inScreen(x, y)) { h.set('time', def('time'), true); h.set('gain', def('gain'), true) }
      else return
      e.stopPropagation()
    })

    // a scope: 60 fps on the shared scheduler (off screen, or engine off and untouched, it sleeps)
    const stop = h.tick((t, dt) => frame(t * 1000, dt), 60)
    return { destroy() { dead = true; stop() } }
  },
}
`;export{e as default};
