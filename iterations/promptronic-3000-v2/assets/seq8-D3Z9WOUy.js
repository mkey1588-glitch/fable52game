const t=`// SEQ-8 — the score. Eight columns, one pitch dot each: drag it up or down, click it to silence the step (hollow = rest).
// The orange line is the pitch actually sung, glide included. Drag the end bar to shorten the phrase.
const steps = [1, 2, 3, 4, 5, 6, 7, 8]
const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const BEAD = [62, 141, 212, 283, 355, 424, 496, 571] // bead centres in the skin artwork (px)
const BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0]
export default {
  id: 'seq8', name: 'SEQ-8', category: 'sequencing', hp: 19, height: 360, chrome: 'none', poly: false, version: '1.0.0', author: 'hronir',
  art: '/skins/seq8.webp', material: 'platinum', accent: '#ff7a1a',
  description: '8-step pitch + gate sequencer. Pitches in semitones (1V/oct out), per-step gates, variable length, glide.',
  inputs: [{ id: 'clock', name: 'CLOCK', kind: 'gate' }, { id: 'reset', name: 'RESET', kind: 'trig' }, { id: 'transpose', name: 'TRANSP', kind: 'pitch' }],
  outputs: [{ id: 'pitch', name: 'PITCH', kind: 'pitch' }, { id: 'gate', name: 'GATE', kind: 'gate' }, { id: 'trig', name: 'TRIG', kind: 'trig' }, { id: 'eoc', name: 'EOC', kind: 'trig' }],
  params: [
    ...steps.map((n, k) => ({ id: 's' + n, name: String(n), min: -12, max: 24, default: [0, 12, 7, 3, 0, 10, 7, 5][k], step: 1, unit: 'st' })),
    ...steps.map((n, k) => ({ id: 'g' + n, name: '', min: 0, max: 1, default: [1, 1, 0, 1, 1, 0, 1, 1][k], step: 1, widget: 'toggle' })),
    { id: 'len', name: 'LEN', min: 1, max: 8, default: 8, step: 1 },
    { id: 'glide', name: 'GLIDE', min: 0, max: 1, default: 0 },
  ],
  displays: [{ id: 'steps', type: 'leds', source: 'step', count: 8 }],
  publish: ['step', 'tv'], // tv: the TRANSP input (V); there is no TRANSP param, so the panels shift the sung line by it themselves
  // step −1 = armed (after power-up or RESET): the next clock edge plays step 1, whatever LEN is
  init(sr) { return { sr, step: -1, c: 0, r: 0, pitch: 0, trig: 0, eoc: 0, since: 1e9, gk: 1, gp: -1, tv: 0 } },
  tick(i, o, p, s) {
    const clk = i[0] > 1, rst = i[1] > 1
    const len = Math.round(p[16])
    s.since++
    if (rst && !s.r) {
      // a reset that lands just after a clock edge (≤ 2 ms: cable delay, a reset derived from the same clock through
      // another module) counts as coinciding with it: step 1 plays now, instead of twice (now and on the next clock).
      // Not when this sample is itself a rising edge (audio-rate clock): that edge plays step 1 below.
      if (clk && s.c && s.since <= s.sr * 0.002) { s.step = 0; s.eoc = s.sr * 0.002; if (p[8] > 0.5) s.trig = s.sr * 0.002 }
      else s.step = -1
    }
    s.r = rst
    if (clk && !s.c) {
      s.step = (s.step + 1) % len
      s.since = 0
      if (s.step === 0) s.eoc = s.sr * 0.002
      if (p[8 + s.step] > 0.5) s.trig = s.sr * 0.002
    }
    s.c = clk
    const st = s.step < 0 ? 0 : s.step
    const target = p[st] / 12
    const g = p[17]
    if (g !== s.gp) { s.gp = g; s.gk = g > 0.001 ? 1 - Math.exp(-1 / (g * g * 0.5 * s.sr)) : 1 }
    s.pitch = s.gk < 1 ? s.pitch + (target - s.pitch) * s.gk : target
    o[0] = s.pitch + i[2]
    s.tv = i[2]
    o[1] = clk && s.step >= 0 && p[8 + st] > 0.5 ? 10 : 0 // armed: silent until the clock that plays step 1
    o[2] = s.trig > 0 ? (s.trig--, 10) : 0
    o[3] = s.eoc > 0 ? (s.eoc--, 10) : 0
  },
  css: \`\`,

  // SVGA look — a tracker's piano roll: eight columns, one note block each. Drag a block up or down (or click an empty
  // row to drop it there), click a block or its cell in the gate row to rest the step, drag the gold end bar for length.
  // The thin line is the pitch actually sung, glide included; the lit column is the step playing.
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id), set = (id, v, fin) => { h.set(id, v, fin); k.sync(id) }
      const pitchOf = q => Math.round(G('s' + (q + 1))), gateOf = q => G('g' + (q + 1)) > 0.5
      const len = () => clamp(Math.round(G('len')), 1, 8)
      const noteName = st => NOTE[((st % 12) + 12) % 12] + (4 + Math.floor(st / 12))
      const sgn = v => (v > 0 ? '+' : '') + v
      k.frame({ sub: 'SEQ-08 PATTERN EDITOR' })
      const s = k.screen(8, 30, 364, 204) // 180 × 100 logical
      k.stepper('len', 8, 240, 96, { label: 'LENGTH', wrap: false, format: v => Math.round(v) + ' STEPS' })
      k.slider('glide', 112, 240, 140, { label: 'GLIDE', format: v => v < 0.001 ? 'OFF' : (v * v * 500).toFixed(v * v * 500 < 10 ? 1 : 0) + ' MS' })
      const lcdN = k.readout(260, 240, 54, 'NOTE'), lcdS = k.readout(318, 240, 54, 'STEP')
      k.bay(6, 280, 368, 74)
      k.jackRow([['clock', 'in'], ['reset', 'in'], ['transpose', 'in']], 6, 298, 368)
      k.jackRow([['pitch', 'out'], ['gate', 'out'], ['trig', 'out'], ['eoc', 'out']], 6, 334, 368)

      let step = -1, lastFrame = -1e9, flash = 0, prevStep = -1, tv = 0
      h.on('frame', d => { if (typeof d.tv === 'number') tv = d.tv; if (typeof d.step === 'number') { step = d.step; lastFrame = performance.now(); if (step !== prevStep) { flash = 2; prevStep = step } } })
      h.on('power', on => { if (!on) { step = -1; prevStep = -1 } })

      // ---- geometry, in logical pixels: 37 semitone rows of 2 px, 8 columns of 20 px
      const X0 = 18, CW = 20, GY = 9, RH = 2, GB = GY + 37 * RH, FY = GB + 2, FH = 7, NY = FY + FH + 2
      const rowY = st => GY + (24 - st) * RH
      const stAt = y => clamp(24 - Math.floor((y - GY) / RH), -12, 24)
      const colAt = x => clamp(Math.floor((x - X0) / CW), 0, 7)
      const hit = (x, y) => {
        if (x < X0 - 1) return null
        if (y >= GY - 2 && y < FY + FH && Math.abs(x - (X0 + len() * CW)) <= 2) return { t: 'len' }
        if (x < X0) return null
        const q = colAt(x)
        if (y >= GY && y < GB) return { t: 'note', q, on: Math.abs(y - (rowY(pitchOf(q)) + 1)) <= 3.5 }
        if (y >= FY - 1 && y < FY + FH + 1) return { t: 'gate', q }
        return null
      }
      let drag = null, hover = null
      s.on({
        down(x, y) {
          const t = hit(x, y)
          if (!t) return false
          drag = { ...t, y0: y, v0: t.t === 'note' ? pitchOf(t.q) : 0, moved: false }
          if (t.t === 'gate') { set('g' + (t.q + 1), gateOf(t.q) ? 0 : 1, true); drag = null }
          else if (t.t === 'note' && !t.on) { drag.moved = true; drag.abs = true; set('s' + (t.q + 1), stAt(y)) } // drop the block on the row under the pointer
        },
        move(x, y) {
          if (!drag) return
          if (drag.t === 'len') set('len', clamp(Math.round((x - X0) / CW), 1, 8))
          else if (drag.abs) set('s' + (drag.q + 1), stAt(y))
          else {
            if (Math.abs(y - drag.y0) > 1.5) drag.moved = true
            if (drag.moved) set('s' + (drag.q + 1), clamp(drag.v0 + Math.round((drag.y0 - y) / RH), -12, 24))
          }
        },
        up() {
          const d = drag; drag = null
          if (!d) return
          if (d.t === 'len') set('len', G('len'), true)
          else if (!d.moved) set('g' + (d.q + 1), gateOf(d.q) ? 0 : 1, true) // a click on the block rests / wakes the step
          else set('s' + (d.q + 1), pitchOf(d.q), true)
        },
        dbl(x, y) {
          const t = hit(x, y); if (!t) return
          const id = t.t === 'len' ? 'len' : (t.t === 'note' ? 's' : 'g') + (t.q + 1)
          set(id, h.param(id).default, true)
        },
      })
      // the semitone figures under the gate row are readout controls on the rack's contract (drag up/down, wheel,
      // double-click, right-click to type a value or a note name)
      for (let q = 0; q < 8; q++) h.control(s.canvas, 's' + (q + 1), { readout: true,
        hit: (x, y) => { x /= s.scale; y /= s.scale; return y >= NY - 1 && y < NY + 7 && x >= X0 + q * CW + 1 && x < X0 + (q + 1) * CW } })
      const local = e => { const r = s.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * s.w, (e.clientY - r.top) / r.height * s.h] }
      s.canvas.addEventListener('pointermove', e => {
        if (drag) return
        const [x, y] = local(e); hover = hit(x, y)
        s.canvas.style.cursor = !hover ? 'default' : hover.t === 'len' ? 'ew-resize' : hover.t === 'note' ? 'ns-resize' : 'pointer'
      })
      s.canvas.addEventListener('pointerleave', () => { if (!drag) hover = null })

      k.tick(t => {
        const now = performance.now(), live = h.powered && now - lastFrame < 400 && step >= 0
        const L = len(), gl = G('glide'), blink = Math.floor(t * 3) % 2
        const sel = drag && drag.t === 'note' ? drag.q : hover && hover.t !== 'len' ? hover.q : -1
        const lenAct = (drag && drag.t === 'len') || (hover && hover.t === 'len')
        s.clear(P.void)

        // status line
        if (live) { s.rect(1, 1, 5, 5, flash > 0 ? P.lime : P.a0); s.text(9, 1, 'RUN', P.lime); s.text(25, 1, 'STEP ' + (step + 1) + '/' + L, P.dim) }
        else { s.box(1, 1, 5, 5, P.dim); if (blink) s.text(9, 1, 'AWAITING CLOCK', P.ink) }
        if (flash > 0) flash--
        const info = drag && drag.t === 'len' ? 'LENGTH ' + L : sel >= 0 ? 'S' + (sel + 1) + ' ' + sgn(pitchOf(sel)) + ' ST' + (gateOf(sel) ? '' : ' REST') : 'DRAG NOTE / CLICK = REST'
        s.text(s.w - 1 - s.textW(info), 1, info, drag ? P.gold : sel >= 0 ? P.ink : P.dim)

        // the roll: black-key rows shaded, a dotted line on every C, a tiny keyboard down the left
        for (let st = -12; st <= 24; st++) {
          const y = rowY(st), pc = ((st % 12) + 12) % 12
          s.rect(11, y, 5, RH, BLACK[pc] ? P.black : P.dim)
          if (BLACK[pc]) s.dither(X0, y, 8 * CW, RH, P.a0, 0.25)
          if (pc === 0) { for (let x = X0; x < X0 + 8 * CW; x += 2) s.px(x, y + 1, P.a1); s.rect(11, y, 5, RH, P.ink); s.text(0, y - 2, 'C' + (4 + st / 12), P.dim) }
        }
        for (let q = 0; q <= 8; q++) for (let y = GY; y < GB; y += q % 4 ? 3 : 1) s.px(X0 + q * CW, y, q % 4 ? P.a0 : P.a1)

        // playhead column
        if (live && step < 8) { const x = X0 + step * CW; s.dither(x + 1, GY, CW - 1, GB - GY, P.lime, flash > 0 ? 0.25 : 0.125); s.rect(x + 1, GY - 2, CW - 1, 1, P.lime) }

        // the pitch actually sung (glide = exponential approach; a step drawn as one time constant unit)
        const tn = gl * gl * 4, pts = [], ts = live ? tv * 12 : 0 // TRANSP CV shifts what is sung
        let cur = pitchOf(L - 1)
        for (let q = 0; q < L; q++) {
          const tgt = pitchOf(q)
          for (let i = 0; i < CW; i++) { const v = tn > 0.0002 ? tgt + (cur - tgt) * Math.exp(-(i / CW) / tn) : tgt; pts.push([X0 + q * CW + i, Math.round(GY + (24 - clamp(v + ts, -12, 24)) * RH) + 1]) }
          cur = tn > 0.0002 ? tgt + (cur - tgt) * Math.exp(-1 / tn) : tgt
        }

        s.path(pts, live ? P.teal : P.dim)

        // note blocks, gate cells, semitone figures
        for (let q = 0; q < 8; q++) {
          const x = X0 + q * CW, st = pitchOf(q), y = rowY(st) - 1, on = gateOf(q), used = q < L, now_ = live && step === q
          const ed = drag && drag.t === 'note' && drag.q === q
          if (on) {
            const c = ed ? P.gold : !used ? P.a1 : now_ ? P.lime : P.a2
            s.rect(x + 2, y, CW - 3, 4, c); if (used) s.rect(x + 2, y, CW - 3, 1, ed ? P.white : now_ ? P.white : P.a3)
          } else { s.rect(x + 2, y, CW - 3, 4, P.void); s.box(x + 2, y, CW - 3, 4, ed ? P.gold : used ? P.a2 : P.a1) }
          // gate cell
          if (on) { s.rect(x + 2, FY, CW - 3, FH, !used ? P.a0 : now_ ? P.lime : P.a2); if (used) s.rect(x + 2, FY, CW - 3, 1, now_ ? P.white : P.a3) }
          else { s.box(x + 2, FY, CW - 3, FH, used ? P.a1 : P.a0) }
          s.text(x + 9, FY + 1, String(q + 1), on && used ? P.black : used ? P.dim : P.a1)
          const fig = sgn(st)
          s.text(x + 1 + Math.round((CW - s.textW(fig)) / 2), NY, fig, ed ? P.gold : sel === q ? P.ink : !used ? P.a1 : on ? P.a3 : P.dim)
        }
        s.text(1, FY + 1, 'GATE', P.dim); s.text(5, NY, 'ST', P.dim)

        // past the end: dithered out; the gold end bar is the length
        const ex = X0 + L * CW
        if (L < 8) s.dither(ex + 1, GY, (8 - L) * CW, GB - GY, P.void, 0.5)
        const ec = lenAct ? P.white : P.gold
        s.rect(ex, GY - 2, 1, FY + FH - GY + 2, ec); s.rect(ex - 2, GY - 2, 5, 3, ec)

        const show = sel >= 0 ? sel : live ? step : -1
        lcdN.set(show >= 0 && show < 8 ? noteName(pitchOf(show)) + (gateOf(show) ? '' : ' ·') : '--')
        lcdS.set(live ? (step + 1) + '/' + L : sel >= 0 ? (sel + 1) + '/' + L : '-/' + L)
        k.status(live ? noteName(pitchOf(Math.min(step, 7))) : 'IDLE')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, dpr = Math.max(1, devicePixelRatio || 1)
    const ACC = h.accent, LIT = '#ffc48f', TAU = Math.PI * 2
    const mk = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; return c }
    const cv = mk()
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    try { document.fonts.load('20px VT323'); document.fonts.load('10px Michroma'); document.fonts.load('8px Silkscreen') } catch {}

    const WX = 12, WY = 54, WW = W - 24, WH = 240
    const X0 = 44, CW = 40, cx = k => X0 + CW * (k + 0.5)
    const PT = 70, PB = 246, PXST = (PB - PT) / 36, py = st => PB - (st + 12) * PXST
    const FY = 258, FH = 28 // gate footer
    const JY = 330
    const GX0 = 70, GX1 = 170, GYY = 330 // glide slider
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('clock', 'in', W - 112, 28); place('reset', 'in', W - 70, 28); place('transpose', 'in', W - 28, 28)
    ;['pitch', 'gate', 'trig', 'eoc'].forEach((id, k) => place(id, 'out', 236 + k * 41, JY))
    const noteName = st => NOTE[((st % 12) + 12) % 12] + (4 + Math.floor(st / 12))

    // static layer
    const art = new Image(); let artOk = false
    const cover = (c, sx, sy, sw, sh, dx, dy, dw, dh) => { const s = Math.max(dw / sw, dh / sh), cw = dw / s, ch = dh / s; c.drawImage(art, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, dx, dy, dw, dh) }
    const bg = mk(), b = bg.getContext('2d')
    function buildBg() {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sl = b.createLinearGradient(0, 0, 0, H); sl.addColorStop(0, '#2a221df4'); sl.addColorStop(0.55, '#14100df5'); sl.addColorStop(1, '#0a0807f7')
      b.fillStyle = sl; b.fill()
      if (artOk) { b.save(); b.clip(); cover(b, 0, 0, 640, 620, 0, 0, W, H); b.fillStyle = 'rgba(4,5,9,0.42)'; b.fillRect(0, 0, W, H); b.restore(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16) }
      const gl = b.createRadialGradient(W / 2, H + 40, 0, W / 2, H + 40, H); gl.addColorStop(0, ACC + '24'); gl.addColorStop(1, ACC + '00')
      b.fillStyle = gl; b.fill()
      const sh = b.createLinearGradient(0, 0, W * 0.6, H * 0.5); sh.addColorStop(0, '#ffffff14'); sh.addColorStop(1, '#ffffff00')
      b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff26'; b.lineWidth = 1; b.stroke()
      b.strokeStyle = '#000000aa'; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 16.5); b.stroke()
      // score well
      b.beginPath(); b.roundRect(WX, WY, WW, WH, 9)
      const wl = b.createLinearGradient(0, WY, 0, WY + WH); wl.addColorStop(0, '#0d0907'); wl.addColorStop(1, '#050302')
      b.fillStyle = wl; b.fill(); b.strokeStyle = '#000'; b.lineWidth = 2; b.stroke(); b.lineWidth = 1
      b.strokeStyle = '#ffffff1a'; b.beginPath(); b.roundRect(WX - 1, WY - 1, WW + 2, WH + 2, 10); b.stroke()
      // piano-roll rows
      for (let st = -12; st <= 24; st++) {
        const y = py(st)
        if (BLACK[((st % 12) + 12) % 12]) { b.fillStyle = '#ffffff05'; b.fillRect(X0, y - PXST / 2, CW * 8, PXST) }
        const c = ((st % 12) + 12) % 12 === 0
        b.strokeStyle = c ? '#ff7a1a40' : (st % 12 + 12) % 12 === 7 ? '#ffffff12' : '#ffffff07'
        b.beginPath(); b.moveTo(X0, Math.round(y) + 0.5); b.lineTo(X0 + CW * 8, Math.round(y) + 0.5); b.stroke()
        if (c) { b.fillStyle = '#ffb27acc'; b.font = '6px Silkscreen, monospace'; b.textAlign = 'right'; b.fillText(noteName(st), X0 - 4, y + 2) }
      }
      b.fillStyle = '#ffffff40'; b.font = '6px Silkscreen, monospace'; b.textAlign = 'right'; b.fillText('+24', X0 - 4, PT - 6); b.fillText('-12', X0 - 4, PB + 9)
      // column rules
      for (let k = 0; k <= 8; k++) { b.strokeStyle = k % 4 ? '#ffffff0c' : '#ffffff1e'; b.beginPath(); b.moveTo(X0 + k * CW + 0.5, WY + 6); b.lineTo(X0 + k * CW + 0.5, FY + FH); b.stroke() }
      b.fillStyle = '#ffffff05'; for (let y = WY + 2; y < WY + WH; y += 2) b.fillRect(WX + 2, y, WW - 4, 1)
      // trays
      b.beginPath(); b.roundRect(214, JY - 27, W - 220, 52, 10); b.fillStyle = '#00000059'; b.fill(); b.strokeStyle = '#ffffff12'; b.stroke()
      b.beginPath(); b.roundRect(GX0 - 2, GYY - 2, GX1 - GX0 + 4, 4, 2); b.fillStyle = '#000000aa'; b.fill(); b.strokeStyle = '#ffffff18'; b.stroke()
    }
    buildBg()
    // bead sprites cut from the artwork, feathered so no tile edge shows (built once)
    const beads = BEAD.map(() => document.createElement('canvas'))
    function buildBeads() {
      const w = Math.round(26 * dpr), hh = Math.round(40 * dpr)
      beads.forEach((cvs, k) => {
        cvs.width = w; cvs.height = hh
        const c = cvs.getContext('2d'); c.drawImage(art, BEAD[k] - 38, 816, 76, 118, 0, 0, w, hh)
        c.globalCompositeOperation = 'destination-in'
        const m = c.createRadialGradient(w / 2, hh * 0.32, 0, w / 2, hh * 0.45, w * 0.75)
        m.addColorStop(0, '#000f'); m.addColorStop(0.6, '#000f'); m.addColorStop(1, '#0000')
        c.fillStyle = m; c.fillRect(0, 0, w, hh)
      })
    }
    if (h.art) { art.onload = () => { buildBeads(); artOk = true; buildBg(); h.wake() }; art.src = h.art }

    let step = -1, lastFrame = -1e9, flash = 0, prevStep = -1, tv = 0
    h.on('frame', d => { if (typeof d.tv === 'number') tv = d.tv; if (typeof d.step === 'number') { step = d.step; lastFrame = performance.now(); if (step !== prevStep) { flash = 1; prevStep = step } } })
    const pitchOf = k => h.get('s' + (k + 1)), gateOf = k => h.get('g' + (k + 1)) > 0.5
    let drag = null, hover = null

    function frame(t, dt) {
      flash *= Math.exp(-Math.min(0.05, dt) * 6)
      draw(t * 1000)
    }

    function draw(now) {
      const len = Math.round(h.get('len')), gl = h.get('glide')
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.letterSpacing = '5px'; g.fillStyle = '#fff1e6'; g.font = '13px Michroma, sans-serif'; g.textAlign = 'left'
      g.fillText('SEQ-8', 16, 26)
      g.letterSpacing = '1px'; g.fillStyle = LIT + 'aa'; g.font = '6px Silkscreen, monospace'
      g.fillText('SEQ·Ø8 ▸ A SCORE OF EIGHT', 16, 39)
      g.fillStyle = '#ffffff60'; g.textAlign = 'center'; g.fillText('IN', W - 140, 32)
      g.letterSpacing = '0px'

      // current step
      const live = h.powered && now - lastFrame < 400 && step >= 0
      if (live) {
        const x = X0 + step * CW
        const wash = g.createLinearGradient(0, WY, 0, FY + FH); wash.addColorStop(0, ACC + '00'); wash.addColorStop(1, ACC + Math.round(40 + flash * 60).toString(16).padStart(2, '0'))
        g.fillStyle = wash; g.fillRect(x + 1, WY + 4, CW - 1, FY + FH - WY - 4)
        g.fillStyle = LIT; g.fillRect(x + 6, WY + 4, CW - 11, 2)
      }

      // sung pitch trace (glide = exponential approach; a step assumed ≈ 1/16 at 120 bpm)
      const tn = gl * gl * 4, ts = live ? tv * 12 : 0, pv = v => py(Math.max(-12, Math.min(24, v + ts))) // TRANSP CV shifts what is sung
      let cur = pitchOf(len - 1)
      g.beginPath()
      for (let k = 0; k < len; k++) {
        const tgt = pitchOf(k), x0 = X0 + k * CW
        for (let s = 0; s <= 12; s++) {
          const u = s / 12, v = tn > 0.0002 ? tgt + (cur - tgt) * Math.exp(-u / tn) : tgt
          if (k === 0 && s === 0) g.moveTo(x0, pv(tn > 0.0002 ? cur : tgt)); else g.lineTo(x0 + u * CW, pv(v))
        }
        cur = tn > 0.0002 ? tgt + (cur - tgt) * Math.exp(-1 / tn) : tgt
      }
      g.strokeStyle = ACC + 'cc'; g.lineWidth = 1.4; g.shadowColor = ACC; g.shadowBlur = 6; g.stroke(); g.shadowBlur = 0

      // dots
      for (let k = 0; k < 8; k++) {
        const x = cx(k), st = pitchOf(k), y = py(st), on = gateOf(k), used = k < len
        const act = (drag && drag.t === 'dot' && drag.k === k) || (hover && hover.t === 'dot' && hover.k === k)
        const r = act ? 7 : 5.5
        g.globalAlpha = used ? 1 : 0.3
        g.strokeStyle = '#ffffff22'; g.setLineDash([1, 2]); g.beginPath(); g.moveTo(x + 0.5, y + r + 1); g.lineTo(x + 0.5, FY - 2); g.stroke(); g.setLineDash([])
        if (on) {
          const o = g.createRadialGradient(x - 1.8, y - 2, 0.3, x, y, r)
          o.addColorStop(0, '#fff'); o.addColorStop(0.4, LIT); o.addColorStop(1, ACC)
          if (used && live && step === k) { g.shadowColor = ACC; g.shadowBlur = 14 }
          g.fillStyle = o; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.shadowBlur = 0
        } else {
          g.fillStyle = '#0a0605'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill()
          g.strokeStyle = LIT; g.lineWidth = 1.5; g.stroke(); g.lineWidth = 1
        }
        g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = act ? '#fff' : (on ? '#ffd9b8' : '#ffffff70')
        g.fillText(noteName(st), x, y - r - 4)
        // footer gate cell
        if (artOk) { // the artwork's eight beads are the gates: lit = sounding, dim = rest
          g.save(); g.beginPath(); g.roundRect(WX, WY, WW, WH, 9); g.clip()
          g.globalCompositeOperation = 'lighter'; g.globalAlpha *= on ? 1 : 0.22
          g.drawImage(beads[k], x - 13, FY + 1, 26, 40)
          if (on && used && live && step === k) { g.globalAlpha = 0.4 + flash * 0.6; g.drawImage(beads[k], x - 13, FY + 1, 26, 40) }
          g.restore()
          if (!on) { g.strokeStyle = '#ffc48f66'; g.beginPath(); g.arc(x, FY + 12, 10, 0, TAU); g.stroke() }
          g.font = '6px Silkscreen, monospace'; g.fillStyle = on ? '#ffe2c8' : '#ffffff70'; g.fillText(String(k + 1), x + 16, FY + 6)
        } else {
          g.beginPath(); g.roundRect(x - 14, FY + 3, 28, FH - 8, 5)
          if (on) { const f = g.createLinearGradient(0, FY + 3, 0, FY + FH - 5); f.addColorStop(0, '#ffb066'); f.addColorStop(1, '#c24e00'); g.fillStyle = f }
          else g.fillStyle = '#1a1310'
          g.fill(); g.strokeStyle = on ? '#ffd2a8' : '#ffffff22'; g.stroke()
          g.font = '9px Michroma, sans-serif'; g.fillStyle = on ? '#2a1000' : '#ffffff70'; g.fillText(String(k + 1), x, FY + 17)
        }
        g.globalAlpha = 1
      }
      // unused steps
      if (len < 8) { g.fillStyle = '#05030299'; g.fillRect(X0 + len * CW + 1, WY + 2, (8 - len) * CW - 1, WH - 4) }
      // LEN end bar
      const bx = X0 + len * CW, lact = drag?.t === 'len' || hover?.t === 'len'
      g.fillStyle = lact ? LIT : ACC; g.fillRect(bx - 1, WY + 14, 2, FY + FH - WY - 14)
      g.beginPath(); g.roundRect(bx - 13, WY + 2, 26, 12, 3); g.fill()
      g.fillStyle = '#2a1000'; g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'; g.fillText('LEN ' + len, bx, WY + 10)

      // glide control
      const gx = GX0 + gl * (GX1 - GX0), gact = drag?.t === 'glide' || hover?.t === 'glide'
      g.fillStyle = ACC; g.fillRect(GX0, GYY - 1, gx - GX0, 2)
      // a little glide glyph: the curve it will draw
      g.strokeStyle = LIT + 'aa'; g.beginPath()
      for (let s = 0; s <= 10; s++) { const u = s / 10, v = tn > 0.0002 ? Math.exp(-u * 2 / Math.max(0.05, tn)) : 0; s ? g.lineTo(20 + u * 26, GYY - 6 + v * 12) : g.moveTo(20, GYY - 6 + (tn > 0.0002 ? 12 : 0)) }
      g.stroke()
      g.fillStyle = '#ffffff90'; g.font = '6px Silkscreen, monospace'; g.textAlign = 'left'; g.fillText('GLIDE', 20, GYY - 12)
      const kn = g.createRadialGradient(gx - 1.5, GYY - 2, 0.5, gx, GYY, 6); kn.addColorStop(0, '#fff'); kn.addColorStop(0.5, gact ? LIT : '#d8c9bd'); kn.addColorStop(1, gact ? ACC : '#5a4a40')
      g.fillStyle = kn; g.beginPath(); g.arc(gx, GYY, gact ? 6.5 : 5.5, 0, TAU); g.fill()
      g.font = '15px VT323, monospace'; g.fillStyle = gact ? '#fff' : LIT; g.textAlign = 'left'
      g.fillText(gl < 0.001 ? 'OFF' : (gl * gl * 500).toFixed(gl * gl * 500 < 10 ? 1 : 0) + 'ms', GX1 + 10, GYY + 4)
      g.font = '6px Silkscreen, monospace'; g.fillStyle = LIT; g.fillText('OUT', 220, JY - 18)
      g.fillStyle = '#ffffff30'; g.fillText('CLICK DOT = REST', 20, H - 8)

      // drag readout
      if (drag?.t === 'dot') {
        const k = drag.k, st = pitchOf(k), x = cx(k), y = py(st)
        const txt = \`\${noteName(st)}  \${st > 0 ? '+' : ''}\${st} st\`
        g.font = '15px VT323, monospace'; const tw = g.measureText(txt).width + 12
        const bx2 = Math.min(WX + WW - tw - 4, Math.max(WX + 4, x + 12)), by = Math.max(WY + 4, Math.min(PB - 8, y - 8))
        g.fillStyle = '#000000d8'; g.beginPath(); g.roundRect(bx2, by, tw, 16, 4); g.fill(); g.strokeStyle = ACC; g.stroke()
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(txt, bx2 + 6, by + 12)
      }
    }

    // gestures
    const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
    function hit(x, y) {
      const len = Math.round(h.get('len')), bx = X0 + len * CW
      if (Math.abs(x - bx) < 7 && y > WY && y < FY + FH) return { t: 'len' }
      if (Math.abs(y - GYY) < 9 && x > GX0 - 8 && x < GX1 + 8) return { t: 'glide' }
      let best = -1, bd = 11
      for (let k = 0; k < 8; k++) { const d = Math.hypot(cx(k) - x, py(pitchOf(k)) - y); if (d < bd) { bd = d; best = k } }
      if (best >= 0) return { t: 'dot', k: best }
      if (y > FY && y < FY + FH && x > X0 && x < X0 + 8 * CW) return { t: 'gate', k: Math.floor((x - X0) / CW) }
      return null
    }
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
      drag = { ...t, x0: x, y0: y, moved: false, v0: t.t === 'dot' ? pitchOf(t.k) : 0 }
    })
    // GLIDE is a rail on the rack's contract (drag along it 200 px = full range, ⇧/⌘ fine, dbl, rested wheel, right-click);
    // the LEN bar keeps its drag-to-a-column gesture but shares the wheel, double-click and typed entry
    h.control(cv, 'glide', { axis: 'x', hit: (x, y) => hit(x, y)?.t === 'glide', active: on => { drag = on ? { t: 'glide' } : null } })
    h.control(cv, 'len', { drag: false, hit: (x, y) => hit(x, y)?.t === 'len' })
    // each dot (and the note name on it) also takes the wheel and a typed value or note name (right-click); its drag is unchanged
    for (let q = 0; q < 8; q++) h.control(cv, 's' + (q + 1), { drag: false, dbl: false, hit: (x, y) => { const t = hit(x, y); return t?.t === 'dot' && t.k === q } })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (!drag) { hover = hit(x, y); cv.style.cursor = !hover ? 'default' : hover.t === 'dot' ? 'grab' : hover.t === 'len' || hover.t === 'glide' ? 'ew-resize' : 'pointer'; return }
      e.stopPropagation()
      if (Math.hypot(x - drag.x0, y - drag.y0) > 3) drag.moved = true
      if (drag.t === 'dot' && drag.moved) h.set('s' + (drag.k + 1), Math.round(drag.v0 + (drag.y0 - y) / PXST))
      else if (drag.t === 'len') h.set('len', Math.round((x - X0) / CW))
    })
    const end = e => {
      if (!drag) return
      e.stopPropagation()
      const d = drag; drag = null
      if ((d.t === 'dot' || d.t === 'gate') && !d.moved) h.set('g' + (d.k + 1), gateOf(d.k) ? 0 : 1, true)
      else if (d.t === 'dot') h.set('s' + (d.k + 1), pitchOf(d.k), true)
      else if (d.t === 'len') h.set('len', h.get('len'), true)
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('pointerleave', () => { if (!drag) hover = null })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation()
      const id = t.t === 'dot' ? 's' + (t.k + 1) : t.t === 'gate' ? 'g' + (t.k + 1) : t.t
      h.set(id, h.def.params.find(p => p.id === id).default, true)
    })

    const stop = h.tick(frame, 30)
    return { destroy() { stop(); art.onload = null } }
  },
}
`;export{t as default};
