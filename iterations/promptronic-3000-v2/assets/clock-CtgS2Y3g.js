const n=`// CLOCK — the tick ring. Sixteen sixteenths around a dial; the lit tick is now. Swing visibly shoves the off-ticks late,
// WIDTH is the length of each lit arc. Turn the ring for tempo, press the centre to run.
export default {
  id: 'clock', name: 'CLOCK', category: 'sequencing', hp: 12, height: 360, chrome: 'none', poly: false, version: '1.0.0', author: 'hronir',
  art: '/skins/clock.webp', material: 'graphite', accent: '#a6e22e',
  description: 'Master clock. Outputs by note value: 1/16 (swung — patch this into a sequencer for classic step timing), 1/8, 1/4 (the beat), 1/2, 1/1 and a BAR trigger. Reset restarts the bar.',
  inputs: [{ id: 'reset', name: 'RESET', kind: 'trig' }, { id: 'run', name: 'RUN', kind: 'gate', default: 10 }],
  // ids stay x4/x2/x1/d2/d4 (pulses per beat) so old patches keep working; names say the note value.
  // A sequencer step is normally a 16th note, so 1/16 comes first.
  outputs: [
    { id: 'x4', name: '1/16', kind: 'gate' }, { id: 'x2', name: '1/8', kind: 'gate' }, { id: 'x1', name: '1/4', kind: 'gate' },
    { id: 'd2', name: '1/2', kind: 'gate' }, { id: 'd4', name: '1/1', kind: 'gate' }, { id: 'bar', name: 'BAR', kind: 'trig' },
  ],
  params: [
    { id: 'bpm', name: 'BPM', min: 20, max: 300, default: 120, step: 1, size: 'l' },
    { id: 'run', name: 'RUN', min: 0, max: 1, default: 1, step: 1, widget: 'toggle' },
    { id: 'swing', name: 'SWING', min: 0, max: 0.4, default: 0, size: 's' },
    { id: 'width', name: 'WIDTH', min: 0.05, max: 0.95, default: 0.5, size: 's' },
  ],
  displays: [{ id: 'beat', type: 'led', source: 'led' }, { id: 'bpm', type: 'text', source: 'label' }],
  publish: ['led', 'label', 'ph'],
  init(sr) { return { sr, ph: 0, r: 0, led: 0, label: '120', hi: 0, gap: 0 } },
  gate(x, w) { return x - Math.floor(x) < w ? 10 : 0 },
  tick(i, o, p, s) {
    if (i[0] > 1 && !s.r) {
      s.ph = 0
      // reset while a gate is up: hold everything low for 1 ms first, else the downbeat has no rising edge and whatever
      // follows this clock never sees step 1 of the bar
      if (s.hi) s.gap = Math.round(s.sr * 0.001)
    }
    s.r = i[0] > 1
    if (s.gap > 0) { s.gap--; o[0] = o[1] = o[2] = o[3] = o[4] = o[5] = 0; s.hi = 0; s.led = 0; return }
    const running = p[1] > 0.5 && i[1] > 1
    const b = s.ph, w = p[3]
    // swing delays every second 16th
    const sixteenth = b * 4, k = Math.floor(sixteenth) % 2, fr = sixteenth - Math.floor(sixteenth)
    const sw = k === 1 ? (fr - p[2] < 0 ? -1 : (fr - p[2]) / (1 - p[2])) : fr
    o[0] = running && sw >= 0 && sw < w ? 10 : 0          // 1/16 (swung)
    o[1] = running ? this.gate(b * 2, w) : 0                // 1/8
    o[2] = running ? this.gate(b, w) : 0                    // 1/4 = the beat
    o[3] = running ? this.gate(b / 2, w) : 0                // 1/2
    o[4] = running ? this.gate(b / 4, w) : 0                // 1/1
    o[5] = running && (b / 4 - Math.floor(b / 4)) < 0.02 ? 10 : 0 // bar start
    s.led = o[2] > 0 ? 1 : 0
    s.hi = o[0] + o[1] + o[2] + o[3] + o[4] + o[5]
    s.label = String(Math.round(p[0]))
    if (running) s.ph += p[0] / 60 / s.sr
    if (s.ph > 4096) s.ph -= 4096
  },
  css: \`\`,

  // SVGA look — the mission clock: segmented tempo digits, a beat counter, and a six-channel logic analyser of one bar
  // (the gate each output will send, swing and width included). Drag the digits for tempo, the 1/16 trace for swing,
  // any other trace for gate width; click the status line to run / stop.
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v, frac = x => x - Math.floor(x)
      const G = id => h.get(id), set = (id, v, fin) => { h.set(id, v, fin); k.sync(id) }
      const pct = v => Math.round(v * 100) + '%'
      k.frame({ sub: 'TMP-16 MISSION TIME' })
      const s = k.screen(8, 30, 224, 176) // 110 × 86 logical
      k.label(8, 213, 'MASTER', { size: 9 })
      k.toggle('run', 8, 225, 50, 16, 'RUN')
      k.slider('bpm', 66, 212, 166, { label: 'TEMPO', format: v => Math.round(v) + ' BPM' })
      k.slider('swing', 8, 246, 108, { label: 'SWING', format: pct })
      k.slider('width', 124, 246, 108, { label: 'GATE WIDTH', format: pct })
      k.bay(6, 280, 228, 74)
      k.jackRow([['reset', 'in'], ['run', 'in']], 6, 298, 228)
      k.jackRow([['x4', 'out'], ['x2', 'out'], ['x1', 'out'], ['d2', 'out'], ['d4', 'out'], ['bar', 'out']], 6, 334, 228)

      // time: the engine's published phase when it runs, a local count when it does not
      let beat = 0, fPh = -1, fT = 0, fMoving = false, lastFrame = -1e9, tPrev = 0, mode = null
      h.on('frame', d => {
        if (typeof d.ph !== 'number') return
        const now = performance.now()
        fMoving = d.ph !== fPh; fPh = d.ph; fT = now; lastFrame = now
      })
      // local copy of the gate maths: [1/16 swung, 1/8, 1/4, 1/2, 1/1, bar] at beat b
      const gates = (b, sw, w, barW) => {
        const s16 = b * 4, fr = frac(s16), sv = Math.floor(s16) % 2 ? (fr < sw ? -1 : (fr - sw) / (1 - sw)) : fr
        return [sv >= 0 && sv < w, frac(b * 2) < w, frac(b) < w, frac(b / 2) < w, frac(b / 4) < w, frac(b / 4) < barW]
      }

      // ---- geometry, in logical pixels
      const NAMES = ['1/16', '1/8', '1/4', '1/2', '1/1', 'BAR'], OFF = '#141b33'
      const DX = 2, DY = 10, WX = 19, CW = 5, RY = 44, RP = 7, TW = 16 * CW
      const SEGS = { a: [1, 0, 11, 3], g: [1, 10, 11, 3], d: [1, 20, 11, 3], f: [0, 1, 3, 10], b: [10, 1, 3, 10], e: [0, 12, 3, 10], c: [10, 12, 3, 10] }
      const DIG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
      const digit = (x, y, ch, col) => {
        for (const q in SEGS) { const [a, b, c, d] = SEGS[q]; s.rect(x + a, y + b, c, d, OFF) }
        if (ch >= 0) for (const q of DIG[ch]) { const [a, b, c, d] = SEGS[q]; s.rect(x + a, y + b, c, d, col) }
      }
      const zone = y => y < 9 ? 'run' : y < 34 ? 'bpm' : y >= RY - 3 ? (y < RY + RP - 1 ? 'swing' : 'width') : null

      // the tempo digits, the swing ruler and the traces are BPM / SWING / WIDTH on the rack's control contract
      for (const id of ['bpm', 'swing', 'width'])
        h.control(s.canvas, id, { axis: id === 'bpm' ? 'y' : 'x', hit: (x, y) => zone(y / s.scale) === id, active: on => { mode = on ? id : null } })
      s.on({ down(x, y) { if (zone(y) !== 'run') return false; set('run', G('run') > 0.5 ? 0 : 1, true) } }) // the status line is RUN / STOP
      s.canvas.addEventListener('pointermove', e => {
        const r = s.canvas.getBoundingClientRect(), z = zone((e.clientY - r.top) / r.height * s.h)
        s.canvas.style.cursor = z === 'run' ? 'pointer' : z === 'bpm' ? 'ns-resize' : z ? 'ew-resize' : 'default'
      })

      k.tick(t => {
        const now = performance.now(), dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t
        const bpm = G('bpm'), sw = G('swing'), w = G('width'), run = G('run') > 0.5
        const live = h.powered && now - lastFrame < 250
        if (live) beat = fPh + (fMoving ? Math.min(0.12, (now - fT) / 1000) * bpm / 60 : 0)
        else if (run) beat += bpm / 60 * dt
        const moving = live ? fMoving : run, blink = Math.floor(t * 3) % 2
        const bar = Math.floor(beat / 4) % 999 + 1, bt = Math.floor(beat) % 4 + 1
        const pos = String(bar).padStart(3, '0') + '.' + bt
        s.clear(P.void)

        // status line (click = run / stop)
        if (moving) { s.rect(1, 1, 5, 5, P.lime); s.rect(1, 1, 5, 1, P.white); s.text(9, 1, 'RUN', P.lime) }
        else { s.box(1, 1, 5, 5, P.dim); if (run) { if (blink) s.text(9, 1, 'HOLD', P.teal) } else s.text(9, 1, 'STOP', P.ink) }
        const st = mode === 'bpm' ? 'SET TEMPO' : mode === 'swing' ? 'SWING ' + pct(sw) : mode === 'width' ? 'WIDTH ' + pct(w) : 'BAR ' + pos
        s.text(s.w - 1 - s.textW(st), 1, st, mode ? P.gold : moving ? P.ink : P.dim)

        // tempo digits
        const n = Math.round(bpm), dc = mode === 'bpm' ? P.gold : moving ? P.a3 : P.a2
        digit(DX, DY, n >= 100 ? Math.floor(n / 100) : -1, dc); digit(DX + 16, DY, Math.floor(n / 10) % 10, dc); digit(DX + 32, DY, n % 10, dc)
        s.text(52, DY, 'BPM', P.dim); s.text(s.w - 12, DY, '4/4', P.dim)
        // beat counter
        const on = gates(beat, sw, w, 0.06)
        for (let i = 0; i < 4; i++) {
          const x = 52 + i * 14, cur = moving && bt === i + 1
          if (cur) { s.rect(x, 18, 12, 15, on[2] ? P.lime : P.a2); s.rect(x, 18, 12, 1, P.white) }
          else { s.box(x, 18, 12, 15, P.a1); s.dither(x + 1, 19, 10, 13, P.a0, 0.5) }
          s.text(x + 5, 23, String(i + 1), cur ? P.black : P.dim)
        }
        s.dither(0, 35, s.w, 1, P.a1, 0.5)

        // ruler: beats, sixteenths, and where swing puts the off-ticks
        for (let q = 0; q < 16; q++) {
          const x = WX + q * CW
          if (q % 4 === 0) { s.rect(x, 41, 1, 2, P.dim); s.text(x + 2, 37, String(q / 4 + 1), moving && bt === q / 4 + 1 ? P.ink : P.dim) }
          else s.px(x, 42, q % 2 && sw > 0.005 ? P.a1 : P.dim)
          if (q % 2 && sw > 0.005) s.rect(WX + Math.round((q + sw) * CW), 41, 1, 2, P.gold)
        }
        // six traces: one bar of every output
        const cols = []
        for (let x = 0; x < TW; x++) { // a column is lit if its gate is high anywhere inside it, so the narrowest pulse still shows
          const c = [false, false, false, false, false, false]
          for (let u = 0; u < 8; u++) { const g = gates((x + u / 8 + 0.001) / TW * 4, sw, w, 0.02); for (let r = 0; r < 6; r++) if (g[r]) c[r] = true }
          cols.push(c)
        }
        for (let r = 0; r < 6; r++) {
          const y = RY + r * RP, lit = moving && on[r], ed = mode === 'width' || (mode === 'swing' && r === 0)
          const c = ed ? P.gold : lit ? P.a3 : P.a2
          s.text(1, y, NAMES[r], ed ? P.gold : lit ? P.ink : P.dim)
          for (let x = 0; x < TW; x++) {
            const hi = cols[x][r]
            if (hi) { s.rect(WX + x, y, 1, 2, c); s.dither(WX + x, y + 2, 1, 3, c, 0.5) } else s.px(WX + x, y + 4, P.a1)
          }
          s.rect(102, y, 6, 5, lit ? P.lime : OFF); if (lit) s.rect(102, y, 6, 1, P.white)
        }
        // playhead
        const px = WX + Math.floor(frac(beat / 4) * TW), pc = moving ? P.lime : P.dim
        for (let y = RY - 1; y < s.h; y += 2) s.px(px, y, pc)
        s.rect(px - 1, RY - 2, 3, 1, pc)

        k.status(run ? pos : 'STOP')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, dpr = Math.max(1, devicePixelRatio || 1)
    const ACC = h.accent, LIT = '#d6ff8a', TAU = Math.PI * 2, STEP = TAU / 16, TOP = -Math.PI / 2
    const mk = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; return c }
    const cv = mk()
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    try { document.fonts.load('40px VT323'); document.fonts.load('10px Michroma'); document.fonts.load('8px Silkscreen') } catch {}

    const CX = W / 2, CY = 156, RI = 69, RO = 86, RA = 49, RB = 22
    const SW0 = Math.PI * 0.64, SW1 = Math.PI * 1.36   // SWING arc (left side, fills upward)
    const WD0 = Math.PI * 0.36, WD1 = -Math.PI * 0.36  // WIDTH arc (right side, fills upward)
    const LY = 254, LX = 46, LW = W - 92, LH = 40
    const JY = 330, jx = k => 22 + k * 39.2
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('reset', 'in', W - 66, 30); place('run', 'in', W - 26, 30)
    ;['x4', 'x2', 'x1', 'd2', 'd4', 'bar'].forEach((id, k) => place(id, 'out', jx(k), JY))

    // static layer
    const art = new Image(); let artOk = false
    const cover = (c, sx, sy, sw, sh, dx, dy, dw, dh) => { const s = Math.max(dw / sw, dh / sh), cw = dw / s, ch = dh / s; c.drawImage(art, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, dx, dy, dw, dh) }
    const bg = mk(), b = bg.getContext('2d')
    function buildBg() {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sl = b.createLinearGradient(0, 0, 0, H); sl.addColorStop(0, '#20251ef4'); sl.addColorStop(0.55, '#0f120ef5'); sl.addColorStop(1, '#080a07f7')
      b.fillStyle = sl; b.fill()
      if (artOk) { b.save(); b.clip(); b.fillStyle = 'rgba(4,5,9,0.42)'; b.fillRect(0, 0, W, H); b.restore(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16) }
      const gl = b.createRadialGradient(CX, CY, 20, CX, CY, 150); gl.addColorStop(0, ACC + '1c'); gl.addColorStop(1, ACC + '00')
      b.fillStyle = gl; b.fill()
      const sh = b.createLinearGradient(0, 0, W * 0.7, H * 0.45); sh.addColorStop(0, '#ffffff16'); sh.addColorStop(1, '#ffffff00')
      b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff26'; b.lineWidth = 1; b.stroke()
      b.strokeStyle = '#000000aa'; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 16.5); b.stroke()
      // dial plate
      const dp = b.createRadialGradient(CX - 20, CY - 30, 6, CX, CY, RO + 12)
      dp.addColorStop(0, '#20261c'); dp.addColorStop(0.8, '#080a07'); dp.addColorStop(1, '#030402')
      b.fillStyle = dp; b.beginPath(); b.arc(CX, CY, RO + 12, 0, TAU); b.fill()
      b.strokeStyle = '#ffffff1e'; b.stroke()
      b.strokeStyle = '#000'; b.lineWidth = 2; b.beginPath(); b.arc(CX, CY, RO + 13, 0, TAU); b.stroke(); b.lineWidth = 1
      // beat numerals
      // arc tracks
      b.strokeStyle = '#ffffff14'; b.lineWidth = 4; b.lineCap = 'round'
      b.beginPath(); b.arc(CX, CY, RA, SW0, SW1); b.stroke()
      b.beginPath(); b.arc(CX, CY, RA, WD1, WD0); b.stroke(); b.lineCap = 'butt'; b.lineWidth = 1
      // LCD
      b.beginPath(); b.roundRect(LX, LY, LW, LH, 7)
      const lc = b.createLinearGradient(0, LY, 0, LY + LH); lc.addColorStop(0, '#0f1a06'); lc.addColorStop(1, '#040801')
      b.fillStyle = lc; b.fill(); b.strokeStyle = '#000'; b.lineWidth = 2; b.stroke(); b.lineWidth = 1
      b.strokeStyle = '#ffffff18'; b.beginPath(); b.roundRect(LX - 1, LY - 1, LW + 2, LH + 2, 8); b.stroke()
      b.fillStyle = '#ffffff06'; for (let y = LY + 2; y < LY + LH; y += 2) b.fillRect(LX + 2, y, LW - 4, 1)
      // output tray
      b.beginPath(); b.roundRect(5, JY - 28, W - 10, 52, 10); b.fillStyle = '#00000059'; b.fill(); b.strokeStyle = '#ffffff12'; b.stroke()
    }
    buildBg()
    if (h.art) { art.onload = () => { artOk = true; buildBg(); h.wake() }; art.src = h.art }

    // time: extrapolate from published phase, else simulate
    let beat = 0, fPh = -1, fT = 0, fMoving = false, lastFrame = -1e9
    h.on('frame', d => {
      if (typeof d.ph !== 'number') return
      const now = performance.now()
      fMoving = d.ph !== fPh; fPh = d.ph; fT = now; lastFrame = now
    })
    const running = () => h.get('run') > 0.5
    const frac = x => x - Math.floor(x)

    function frame(t, dt) {
      const now = performance.now(); dt = Math.min(0.05, dt)
      if (h.powered && now - lastFrame < 250) beat = fPh + (fMoving ? Math.min(0.12, (now - fT) / 1000) * h.get('bpm') / 60 : 0)
      else if (running()) beat += h.get('bpm') / 60 * dt
      draw()
    }

    const pct = v => Math.round(v * 100) + '%'
    let drag = null, hover = null

    function draw() {
      const bpm = h.get('bpm'), sw = h.get('swing'), w = h.get('width'), run = running()
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.letterSpacing = '5px'; g.fillStyle = '#eef6e2'; g.font = '13px Michroma, sans-serif'; g.textAlign = 'left'
      g.fillText('CLOCK', 16, 26)
      g.letterSpacing = '1px'; g.fillStyle = LIT + 'aa'; g.font = '6px Silkscreen, monospace'
      g.fillText('TMP·Ø16 ▸ TICK RING', 16, 39)
      g.letterSpacing = '0px'

      // which sixteenth is lit (swing holds the even ticks back)
      const s16 = beat * 4, fr = frac(s16)
      let cur = Math.floor(s16) % 16, since = fr
      if (cur % 2 === 1) { if (fr < sw) { cur -= 1; since = 1 + fr } else since = (fr - sw) / (1 - sw) }
      // the artwork's ring of lights, pulled into a circle around the ticks; it flares on each beat
      if (artOk) {
        const RR = RO + 11, fb = frac(beat)
        g.save(); g.beginPath(); g.arc(CX, CY, RO + 13, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85
        g.drawImage(art, CX - RR, CY - RR, 2 * RR, 2 * RR)
        if (run && fb < 0.33) { g.globalAlpha = 1 - fb * 3; g.drawImage(art, CX - RR, CY - RR, 2 * RR, 2 * RR) }
        g.restore()
      }
      // ticks
      for (let k = 0; k < 16; k++) {
        const a = TOP + (k + (k % 2 ? sw : 0)) * STEP + 0.025
        const len = Math.max(0.05, w * (k % 2 ? (1 - sw) : 1)) * STEP - 0.05
        const beatTick = k % 4 === 0, lit = run && k === cur, glow = lit ? Math.max(0, 1 - since * 0.8) : 0
        const r0 = beatTick ? RI - 6 : RI, r1 = RO
        g.beginPath(); g.arc(CX, CY, r1, a, a + len); g.arc(CX, CY, r0, a + len, a, true); g.closePath()
        if (lit) { g.fillStyle = LIT; g.shadowColor = ACC; g.shadowBlur = 14 * glow + 4 }
        else g.fillStyle = beatTick ? '#a6e22e55' : '#a6e22e26'
        g.fill(); g.shadowBlur = 0
        // nominal grid mark (where an unswung tick would sit)
        if (k % 2 && sw > 0.01) { const na = TOP + k * STEP; g.strokeStyle = '#ffffff40'; g.beginPath(); g.moveTo(CX + Math.cos(na) * (RO + 1), CY + Math.sin(na) * (RO + 1)); g.lineTo(CX + Math.cos(na) * (RO + 5), CY + Math.sin(na) * (RO + 5)); g.stroke() }
      }
      // sweep hand
      const ha = TOP + frac(beat / 4) * TAU
      g.strokeStyle = run ? '#ffffffb0' : '#ffffff40'; g.lineWidth = 1
      g.beginPath(); g.moveTo(CX + Math.cos(ha) * (RA + 7), CY + Math.sin(ha) * (RA + 7)); g.lineTo(CX + Math.cos(ha) * (RO + 3), CY + Math.sin(ha) * (RO + 3)); g.stroke()
      // swing + width arcs
      const swA = SW0 + (SW1 - SW0) * (sw / 0.4), wdA = WD0 + (WD1 - WD0) * ((w - 0.05) / 0.9)
      g.lineCap = 'round'; g.lineWidth = 4
      g.strokeStyle = drag?.t === 'swing' || hover === 'swing' ? LIT : ACC
      if (sw > 0.002) { g.beginPath(); g.arc(CX, CY, RA, SW0, swA); g.stroke() }
      g.strokeStyle = drag?.t === 'width' || hover === 'width' ? LIT : ACC
      g.beginPath(); g.arc(CX, CY, RA, wdA, WD0); g.stroke()
      g.lineCap = 'butt'; g.lineWidth = 1
      for (const a of [swA, wdA]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(CX + Math.cos(a) * RA, CY + Math.sin(a) * RA, 3, 0, TAU); g.fill() }
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'
      g.fillStyle = '#ffffff90'; g.fillText('SWING', CX - 34, CY - 2); g.fillText('WIDTH', CX + 34, CY - 2)
      g.font = '12px VT323, monospace'; g.fillStyle = drag?.t === 'swing' ? '#fff' : LIT; g.fillText(pct(sw), CX - 34, CY + 9)
      g.fillStyle = drag?.t === 'width' ? '#fff' : LIT; g.fillText(pct(w), CX + 34, CY + 9)

      // RUN button
      const rb = g.createRadialGradient(CX - 6, CY - 7, 1, CX, CY, RB)
      if (run) { rb.addColorStop(0, '#ffffff'); rb.addColorStop(0.3, LIT); rb.addColorStop(0.75, ACC); rb.addColorStop(1, '#3c5a0a') }
      else { rb.addColorStop(0, '#9aa294'); rb.addColorStop(0.4, '#3a4136'); rb.addColorStop(1, '#101310') }
      if (run) { g.shadowColor = ACC; g.shadowBlur = 12 }
      g.fillStyle = rb; g.beginPath(); g.arc(CX, CY, RB, 0, TAU); g.fill(); g.shadowBlur = 0
      g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke(); g.lineWidth = 1
      g.fillStyle = run ? '#1b2a05' : '#d6dccf'
      if (run) { g.fillRect(CX - 4.5, CY - 7, 3, 9); g.fillRect(CX + 1.5, CY - 7, 3, 9) }
      else { g.beginPath(); g.moveTo(CX - 4, CY - 8); g.lineTo(CX + 6, CY - 2.5); g.lineTo(CX - 4, CY + 3); g.closePath(); g.fill() }
      g.font = '6px Silkscreen, monospace'; g.fillText(run ? 'RUN' : 'STOP', CX, CY + 12)

      // LCD
      g.textAlign = 'center'; g.font = '40px VT323, monospace'; g.fillStyle = LIT; g.shadowColor = ACC; g.shadowBlur = drag?.t === 'bpm' ? 14 : 7
      g.fillText(String(Math.round(bpm)), CX - 6, LY + 32); g.shadowBlur = 0
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#a6e22eb0'; g.textAlign = 'left'
      g.fillText('BPM', LX + LW - 28, LY + 15)
      const bar = Math.floor(beat / 4) % 100 + 1, bt = Math.floor(beat) % 4 + 1
      g.fillText(run ? \`\${bar}.\${bt}\` : '--', LX + LW - 28, LY + 32)
      g.fillText('TEMPO', LX + 6, LY + 15)
      g.fillStyle = drag?.t === 'bpm' || drag?.t === 'ring' ? '#fff' : '#a6e22e70'; g.fillText(drag ? 'SET' : '4/4', LX + 6, LY + 32)

      // output LEDs (local copy of the gate maths)
      const b4 = beat, kk = Math.floor(s16) % 2
      const swv = kk === 1 ? (fr - sw < 0 ? -1 : (fr - sw) / (1 - sw)) : fr
      const on = [swv >= 0 && swv < w, frac(b4 * 2) < w, frac(b4) < w, frac(b4 / 2) < w, frac(b4 / 4) < w, frac(b4 / 4) < 0.06]
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'left'; g.fillStyle = LIT; g.fillText('OUT', 11, JY - 19)
      for (let k = 0; k < 6; k++) {
        const lit = run && on[k]
        g.fillStyle = lit ? LIT : '#1d2418'; if (lit) { g.shadowColor = ACC; g.shadowBlur = 6 }
        g.beginPath(); g.arc(jx(k) + 13, JY - 13, 2, 0, TAU); g.fill(); g.shadowBlur = 0
      }
      g.textAlign = 'center'; g.fillStyle = '#ffffff60'; g.fillText('IN', W - 46, 10)

      // tempo bubble while turning the ring
      if (drag?.t === 'ring') {
        const [x, y] = drag.p
        g.font = '14px VT323, monospace'; const txt = Math.round(bpm) + ' BPM', tw = g.measureText(txt).width + 10
        g.fillStyle = '#000000d0'; g.beginPath(); g.roundRect(Math.min(W - tw - 6, Math.max(6, x - tw / 2)), y - 26, tw, 15, 4); g.fill(); g.strokeStyle = ACC; g.stroke()
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(txt, Math.min(W - tw / 2 - 6, Math.max(6 + tw / 2, x)), y - 15)
      }
    }

    // gestures
    const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
    function hit(x, y) {
      const d = Math.hypot(x - CX, y - CY)
      if (d < RB + 2) return 'run'
      if (d > RA - 9 && d < RA + 8) return x < CX ? 'swing' : 'width'
      if (d > RI - 10 && d < RO + 14) return 'ring'
      if (x > LX && x < LX + LW && y > LY && y < LY + LH) return 'bpm'
      return null
    }
    // SWING and WIDTH arcs and the BPM readout are one-parameter controls on the rack's contract (vertical drag 200 px =
    // full range, ⇧/⌘ fine, double-click = default, rested wheel, right-click = typed value)
    for (const id of ['swing', 'width', 'bpm']) h.control(cv, id, { hit: (x, y) => hit(x, y) === id, active: on => { drag = on ? { t: id } : null } })
    // the tick ring turns like a dial (one turn = 80 BPM, ⇧ ×0.1 / ⌘ ×0.01), the centre is RUN / STOP
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (t !== 'ring' && t !== 'run') return
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
      drag = { t, x0: x, y0: y, v0: h.get('bpm'), a: Math.atan2(y - CY, x - CX), acc: 0, moved: false, p: [x, y] }
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (!drag) { hover = hit(x, y); cv.style.cursor = hover === 'run' ? 'pointer' : hover === 'ring' ? 'grab' : hover ? 'ns-resize' : 'default'; return }
      if (drag.t !== 'ring' && drag.t !== 'run') return // a contract control is dragging
      e.stopPropagation(); drag.p = [x, y]
      if (Math.hypot(x - drag.x0, y - drag.y0) > 2) drag.moved = true
      const fine = e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
      if (drag.t === 'ring') {
        const na = Math.atan2(y - CY, x - CX); let d = na - drag.a
        if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU
        drag.acc += d * fine; drag.a = na
        h.set('bpm', drag.v0 + drag.acc / TAU * 80)
      }
    })
    const end = e => {
      if (!drag || (drag.t !== 'ring' && drag.t !== 'run')) return
      e.stopPropagation()
      if (drag.t === 'run') { if (!drag.moved) h.set('run', running() ? 0 : 1, true) }
      else h.set('bpm', h.get('bpm'), true)
      drag = null
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('pointerleave', () => { if (!drag) hover = null })
    h.control(cv, 'bpm', { drag: false, hit: (x, y) => hit(x, y) === 'ring' }) // the ring shares BPM's wheel, double-click and typed entry

    const stop = h.tick(frame, 30)
    return { destroy() { stop(); art.onload = null } }
  },
}
`;export{n as default};
