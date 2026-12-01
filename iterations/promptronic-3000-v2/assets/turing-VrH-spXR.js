const e=`// TURING — the register is the interface. Sixteen bits ride a ring; each clock turns it one place. The bit leaving the
// loop is copied back to the head — faithfully (LOCK +1: the ring is ice), by coin toss (LOCK 0: it boils), or inverted
// (LOCK −1: a loop of twice the length). Click a bit to flip it, drag the bar on the ring to set the loop length,
// drag the core (or the outer gauge) to freeze or thaw.
const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const SCALES = [
  ['CHROMATIC', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], ['MAJOR', [0, 2, 4, 5, 7, 9, 11]], ['MINOR', [0, 2, 3, 5, 7, 8, 10]],
  ['PENTATONIC', [0, 2, 4, 7, 9]], ['MIN PENT', [0, 3, 5, 7, 10]], ['DORIAN', [0, 2, 3, 5, 7, 9, 10]],
  ['WHOLE TONE', [0, 2, 4, 6, 8, 10]], ['FIFTHS', [0, 7]],
]
// per scale: semitone-in-octave → nearest admitted semitone (12 = the root above); ties resolve downward
const QT = SCALES.map(([, iv]) => {
  const t = new Int8Array(12), c = [...iv, 12]
  for (let s = 0; s < 12; s++) { let best = 0, bd = 99; for (const n of c) { const d = Math.abs(n - s); if (d < bd) { bd = d; best = n } } t[s] = best }
  return t
})
const DEFAULT_SEED = 0x5a93
export default {
  id: 'turing', name: 'TURING', category: 'sequencing', hp: 14, height: 384, chrome: 'none', poly: false, version: '1.0.0', author: 'hronir',
  material: 'ice', accent: '#3fe6d8',
  description: 'Looping 16-bit shift-register random sequencer. Each clock shifts the register; LOCK sets how the bit leaving the loop returns: +1 copied (locked loop of LEN steps), 0 coin toss (random), −1 inverted (locked loop of 2×LEN). CV out = low 8 bits × RANGE (unipolar 0…RANGE, or bipolar ±RANGE/2); PITCH is that CV quantised to SCALE (1 V/oct); PULSE is bit 8 gated by the clock; NOISE is a smooth ±5 V contour that loops with the register. WRITE high forces 1s in; RESET returns to the last written/mutated state. SEED is the register image: setting it loads the pattern (low 16 bits).',
  inputs: [
    { id: 'clock', name: 'CLOCK', kind: 'gate' }, { id: 'lock', name: 'LOCK', kind: 'cv' },
    { id: 'reset', name: 'RESET', kind: 'trig' }, { id: 'write', name: 'WRITE', kind: 'gate' },
  ],
  outputs: [{ id: 'cv', name: 'CV', kind: 'cv' }, { id: 'pitch', name: 'PITCH', kind: 'pitch' }, { id: 'pulse', name: 'PULSE', kind: 'gate' }, { id: 'noise', name: 'NOISE', kind: 'cv' }],
  params: [
    { id: 'lock', name: 'LOCK', min: -1, max: 1, default: 0.9, size: 'l' },
    { id: 'len', name: 'LEN', min: 2, max: 16, default: 8, step: 1 },
    { id: 'range', name: 'RANGE', min: 0, max: 10, default: 2, unit: 'V' },
    { id: 'bipolar', name: 'BIPOLAR', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
    { id: 'scale', name: 'SCALE', min: 0, max: SCALES.length - 1, default: 3, step: 1, widget: 'select', options: SCALES.map(s => s[0]) },
    // register image. Bit 16 is ignored by the DSP: the panel toggles it so that re-writing an identical image still loads.
    { id: 'seed', name: 'SEED', min: 0, max: 131071, default: DEFAULT_SEED, step: 1, size: 's' },
  ],
  // reg: register · n: step counter · per: measured clock period in samples (0 = awaiting clock) · lk: effective lock
  publish: ['reg', 'n', 'per', 'lk'],
  live: { lock: 'lk' },
  init(sr, p) {
    const reg = p[5] & 0xffff
    return { sr, reg, home: reg, seedP: p[5], c: 0, r: 0, hold: 0, seen: 0, n: 0, since: 0, per: 0, ip: sr * 0.125, lk: p[0], cv: 0, pv: 0, n0: 0, n1: 0, np: 1, nz: 0, fresh: 1 }
  },
  tick(i, o, p, s) {
    const clk = i[0] > 1, rst = i[2] > 1
    let dirty = s.fresh
    if (p[5] !== s.seedP) { s.seedP = p[5]; s.reg = p[5] & 0xffff; s.home = s.reg; dirty = 1 }
    // RESET restores the reference state; the next clock plays it. A reset that lands ≤ 2 ms after a clock edge counts
    // as coinciding with that edge: the restored state plays now (else it would play now and again on the next clock).
    // Not when this sample is itself a rising edge (audio-rate clock): that edge must be held instead.
    if (rst && !s.r) { s.reg = s.home; s.hold = clk && s.c && s.seen && s.since <= s.sr * 0.002 ? 0 : 1; dirty = 1 }
    s.r = rst
    if (++s.since > 4 * s.sr) { s.since = 4 * s.sr; s.per = 0 } // the clock has gone away
    let lock = p[0] + i[1] * 0.2; lock = lock < -1 ? -1 : lock > 1 ? 1 : lock
    s.lk = lock // every sample, so the panel follows LOCK CV between clocks
    if (clk && !s.c) {
      if (s.seen && s.since < 4 * s.sr) { s.per = s.since; s.ip = s.per } // period between two edges
      s.seen = 1; s.since = 0
      if (s.hold) s.hold = 0 // first clock after a reset plays the restored state
      else {
        let len = p[1] | 0; len = len < 2 ? 2 : len > 16 ? 16 : len
        const old = (s.reg >> (len - 1)) & 1
        const expected = lock >= 0 ? old : old ^ 1
        let bit = Math.random() < (1 - lock) * 0.5 ? old ^ 1 : old
        if (i[3] > 1) bit = 1
        s.reg = ((s.reg << 1) | bit) & 0xffff
        if (bit !== expected) s.home = s.reg // the loop mutated: this is the new reference state
      }
      s.n++
      dirty = 1
    }
    s.c = clk
    if (dirty) {
      s.fresh = 0
      const range = p[2], v = (s.reg & 0xff) / 255 * range - (p[3] > 0.5 ? range * 0.5 : 0)
      s.cv = v
      let sc = p[4] | 0; sc = sc < 0 ? 0 : sc >= QT.length ? QT.length - 1 : sc
      const st = Math.round(v * 12), oc = Math.floor(st / 12)
      s.pv = (oc * 12 + QT[sc][st - oc * 12]) / 12
      // smooth noise: a hash of the whole register, eased across one clock period (so it loops when the register does)
      s.n0 = s.nz; s.n1 = ((s.reg * 40503) & 0xffff) / 65535 * 10 - 5; s.np = 0
    }
    if (s.np < 1) {
      let t = s.np + 1 / s.ip; if (t > 1) t = 1
      s.np = t; s.nz = s.n0 + (s.n1 - s.n0) * t * t * (3 - 2 * t)
    }
    o[0] = s.cv
    o[1] = s.pv
    o[2] = clk && (s.reg & 0x80) ? 10 : 0
    o[3] = s.nz
  },
  css: \`\`,

  // SVGA: a core-memory dump. The register is a tape of sixteen cells (bits enter at the left), the feedback path is
  // bracketed under the loop, and every clocked state scrolls down beneath it as a trace, with the CV beside it.
  looks: { svga: {
    chrome: 'none', height: 384,
    ui(root, h) {
      const k = h.svga, P = k.pal
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id)
      const len = () => clamp(Math.round(G('len')), 2, 16)
      const snap = v => Math.abs(v) < 0.04 ? 0 : v > 0.96 ? 1 : v < -0.96 ? -1 : v
      const noteName = st => NOTE[((st % 12) + 12) % 12] + (4 + Math.floor(st / 12))
      const lockWord = lk => lk >= 0.995 ? 'LOCKED' : lk <= -0.995 ? 'INVERTED X2' : Math.abs(lk) < 0.04 ? 'RANDOM' : lk > 0 ? 'DRIFT ' + Math.round((1 - lk) * 50) + '%' : 'SLIP ' + Math.round((1 + lk) * 50) + '%'
      k.frame({ sub: 'SHF-16 CORE' })
      const s = k.screen(8, 30, 264, 196) // 130 × 96 logical
      const fLock = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2), fLen = v => Math.round(v) + ' STEPS'
      k.slider('lock', 8, 232, 150, { label: 'LOCK', bipolar: true, format: fLock })
      const stLen = k.stepper('len', 166, 232, 106, { label: 'LOOP LENGTH', wrap: false, format: fLen })
      // h.set from a screen gesture does not raise 'param', so the kit parts bound to the same param are re-synced by hand
      const setLen = (v, fin) => { h.set('len', v, fin); stLen.querySelector('b').textContent = fLen(G('len')) }
      k.slider('range', 8, 268, 90, { label: 'RANGE', format: v => v.toFixed(2) + ' V' })
      k.label(104, 269, 'POLARITY', { size: 9 })
      k.toggle('bipolar', 104, 281, 54, 16, 'BIPOLAR')
      k.stepper('scale', 164, 268, 108, { label: 'SCALE' })
      k.bay(6, 304, 268, 74)
      k.jackRow([['clock', 'in'], ['lock', 'in'], ['reset', 'in'], ['write', 'in']], 6, 322, 268)
      k.jackRow([['cv', 'out'], ['pitch', 'out'], ['pulse', 'out'], ['noise', 'out']], 6, 358, 268)

      // ---- live state (the engine's when it runs, the SEED param's when it does not)
      const ROWS = 16
      const txt = (x, y, str, c, size = 1) => s.text(x, y, String(str), c, size)
      let reg = G('seed') & 0xffff, nSeen = -1, per = 0, lkLive = null, lastFrame = -1e9, pulse = 0, mode = null
      let hist = [{ r: reg, m: 0 }]
      h.on('param', id => { if (id === 'seed') { reg = G('seed') & 0xffff; hist[0] = { r: reg, m: 0 } } })
      h.on('frame', d => {
        if (typeof d.reg !== 'number') return
        lastFrame = performance.now(); per = d.per || 0
        if (typeof d.lk === 'number') lkLive = d.lk
        if (d.n !== nSeen) {
          if (nSeen >= 0) {
            const L = len(), was = (reg >> (L - 1)) & 1, exp = G('lock') >= 0 ? was : was ^ 1
            hist.unshift({ r: d.reg, m: d.n === nSeen + 1 && (d.reg & 1) !== exp ? 1 : 0 })
            if (hist.length > ROWS) hist.length = ROWS
            pulse = 2
          }
          nSeen = d.n
        }
        reg = d.reg
        if (hist[0].r !== reg) hist[0] = { r: reg, m: 0 } // a bit was flipped, or RESET
      })
      h.on('power', on => { if (!on) { per = 0; nSeen = -1; lkLive = null; reg = G('seed') & 0xffff; hist = [{ r: reg, m: 0 }] } })
      const writeReg = v => { reg = v & 0xffff; hist[0] = { r: reg, m: 0 }; h.set('seed', reg === G('seed') ? reg + 65536 : reg, true) }

      // ---- geometry, in logical pixels
      const CX = 1, CP = 6, CELY = 9, CELH = 8, BRY = 18, HY = 28, RP = 3, LKY = 79, TX = 100, TW = 29
      const lenAt = x => clamp(Math.round((x - CX) / CP), 2, 16)
      // the LOCK bar is the rack's control contract (drag along it, magnetic 0 / ±1, ⇧/⌘ fine, dbl, rested wheel, right-click)
      h.control(s.canvas, 'lock', { axis: 'x', hit: (x, y) => y / s.scale >= LKY - 2, snap: v => snap(v), active: on => { mode = on ? 'lock' : null } })
      s.on({
        down(x, y) {
          if (x >= CX + 16 * CP + 1) return false
          if (y >= CELY - 1 && y < BRY) { mode = 'bit'; writeReg(reg ^ (1 << clamp(Math.floor((x - CX) / CP), 0, 15))); return }
          if (y >= BRY) { mode = 'len'; setLen(lenAt(x)); return }
          return false
        },
        move(x) { if (mode === 'len') setLen(lenAt(x)) },
        up() { if (mode === 'len') setLen(G('len'), true); mode = null },
      })

      k.tick(t => {
        const now = performance.now(), live = h.powered && now - lastFrame < 400 && per > 0
        const L = len(), lkP = G('lock'), lkL = h.live('lock'), lk = mode !== 'lock' ? lkL : lkP
        const blink = Math.floor(t * 3) % 2
        const range = G('range'), bip = G('bipolar') > 0.5, v = (reg & 0xff) / 255 * range - (bip ? range / 2 : 0)
        const sc = clamp(Math.round(G('scale')), 0, QT.length - 1), st0 = Math.round(v * 12), oc = Math.floor(st0 / 12)
        const note = noteName(oc * 12 + QT[sc][st0 - oc * 12])
        s.clear(P.void)

        // status line
        if (live) {
          s.rect(1, 2, 5, 5, pulse > 0 ? P.lime : P.a0); s.text(9, 2, 'RUN', P.lime)
          txt(25, 2, 'STEP ' + String(nSeen % 10000).padStart(4, '0'), P.dim)
        } else {
          s.box(1, 2, 5, 5, P.dim)
          if (blink) s.text(9, 2, 'AWAITING CLOCK', P.ink)
        }
        if (pulse > 0) pulse--
        const hx = reg.toString(16).toUpperCase().padStart(4, '0')
        txt(s.w - 1 - s.textW(hx), 2, hx, mode === 'bit' ? P.gold : P.dim)

        // the register: sixteen cells, bits enter at the left and ride right
        for (let b = 0; b < 16; b++) {
          const x = CX + b * CP, on = (reg >> b) & 1, inL = b < L
          if (on) { s.rect(x, CELY, 5, CELH, inL ? (live ? P.a3 : P.a2) : P.a1); if (inL) s.rect(x, CELY, 5, 1, P.white) }
          else { s.box(x, CELY, 5, CELH, inL ? P.a1 : P.a0); if (inL) s.dither(x + 1, CELY + 1, 3, CELH - 2, P.a0, 0.5) }
        }
        // feedback bracket: tap at the last loop cell → back to the head; the node says what happens on the way
        const xh = CX + 2, xt = CX + (L - 1) * CP + 2, by = BRY + 5, fc = live ? P.a3 : P.a2
        for (let x = xh; x <= xt; x++) if (lk >= -0.02 || (x & 1)) s.px(x, by, fc)
        s.line(xt, BRY, xt, by, fc); s.line(xh, BRY, xh, by, fc); s.px(xh - 1, BRY + 1, fc); s.px(xh + 1, BRY + 1, fc)
        const sym = lk >= 0.995 ? '=' : lk <= -0.995 ? '!' : blink ? '?' : lk < 0 ? '!' : '='
        const mx = Math.round((xh + xt) / 2)
        s.rect(mx - 3, by - 3, 7, 7, P.void); s.text(mx - 1, by - 2, sym, Math.abs(lk) >= 0.995 ? P.white : P.ink)
        // loop edge: the gold bar you drag
        const ex = CX + L * CP - 1
        s.rect(ex, CELY - 1, 1, by + 2 - CELY, P.gold); s.rect(ex - 1, by - 1, 3, 3, P.gold)
        for (let y = HY; y < HY + ROWS * RP - 1; y += 2) s.px(ex, y, P.gold)
        txt(ex + 3 > 88 ? ex - 2 - s.textW('L' + L) : ex + 3, by - 2, 'L' + L, P.gold)

        // right column: note, volts, and the CV trace of the scrolling history
        s.rect(TX - 2, CELY - 1, 1, HY + ROWS * RP - CELY, P.a0)
        txt(TX + 1, CELY - 1, note, live ? P.teal : P.dim, note.length > 3 ? 1 : 2)
        txt(TX + 1, by - 2, (v < 0 ? '-' : '') + Math.abs(v).toFixed(2) + 'V', P.dim)
        for (let i = 0; i < ROWS; i++) {
          const y = HY + i * RP, e = hist[i]
          if (!e) { for (let b = 0; b < 16; b++) s.px(CX + b * CP + 2, y, P.a0); continue }
          for (let b = 0; b < 16; b++) {
            const x = CX + b * CP
            if ((e.r >> b) & 1) s.rect(x, y, 5, 2, b === 0 && e.m ? P.white : b < L ? (i === 0 ? P.a3 : P.a2) : P.a1)
            else s.px(x + 2, y, b < L ? P.a1 : P.a0)
          }
          s.rect(TX + Math.round((e.r & 0xff) / 255 * (TW - 4)), y, 3, 2, !live ? P.dim : e.r & 0x80 ? P.lime : P.teal)
        }

        // lock gauge: INVERTED ◄ RANDOM ► LOCKED
        s.rect(1, LKY, 128, 6, P.black); s.box(1, LKY, 128, 6, P.a0)
        for (let q = 0; q <= 8; q++) s.rect(2 + Math.round(q * 15.5), LKY + (q % 4 ? 4 : 3), 1, q % 4 ? 1 : 2, P.dim)
        const lx = v2 => 2 + Math.round((v2 + 1) / 2 * 124)
        const a = lx(0), b2 = lx(lkP)
        if (b2 !== a) s.dither(Math.min(a, b2), LKY + 1, Math.abs(b2 - a) + 1, 3, P.a2, 0.4 + 0.6 * Math.abs(lkP))
        s.rect(b2, LKY - 1, 2, 8, P.gold)
        if (lx(lkL) !== b2) s.rect(lx(lkL), LKY - 1, 2, 8, '#ff7a1a') // where the LOCK CV pushed it
        const w = lockWord(lkP)
        s.text(1, LKY + 10, 'INV', lkP < -0.5 ? P.ink : P.dim); s.text(s.w - 1 - s.textW('LOCK'), LKY + 10, 'LOCK', lkP > 0.5 ? P.ink : P.dim)
        txt(Math.round(65 - s.textW(w) / 2), LKY + 10, w, mode === 'lock' ? P.gold : Math.abs(lkP) >= 0.995 ? P.white : P.a3)

        k.status(live ? note : 'IDLE')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, dpr = Math.max(1, devicePixelRatio || 1)
    const ACC = h.accent, LIT = '#c8fff8', TAU = Math.PI * 2, STEP = TAU / 16, TOP = -Math.PI / 2
    const mk = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; return c }
    const cv = mk()
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    try { document.fonts.load('26px VT323'); document.fonts.load('10px Michroma'); document.fonts.load('8px Silkscreen') } catch {}

    const CX = W / 2, CY = 154, RN = 76, RIN = 54, RC = 37, RL = 101, BR = 8.5
    const G0 = Math.PI * 0.75, GS = Math.PI * 1.5 // lock gauge: −1 lower-left → 0 top → +1 lower-right
    const LY = 268, LH = 34, CW3 = (W - 24) / 3
    const JY = 342, jx = k => 50 + k * 60
    const IN = { clock: [27, 72], reset: [W - 27, 72], lock: [27, 242], write: [W - 27, 242] }
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    for (const id in IN) place(id, 'in', IN[id][0], IN[id][1])
    ;['cv', 'pitch', 'pulse', 'noise'].forEach((id, k) => place(id, 'out', jx(k), JY))

    const hex = a => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0')
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v
    const P = id => h.get(id)
    const len = () => clamp(Math.round(P('len')), 2, 16)

    // ---- static layer: glass slab, dial plate, LCD, tray
    const bg = mk(), b = bg.getContext('2d')
    function buildBg() {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sl = b.createLinearGradient(0, 0, 0, H); sl.addColorStop(0, '#1a2a2ef4'); sl.addColorStop(0.5, '#0c1417f5'); sl.addColorStop(1, '#060a0cf7')
      b.fillStyle = sl; b.fill()
      const gl = b.createRadialGradient(CX, CY, 30, CX, CY, 190); gl.addColorStop(0, ACC + '22'); gl.addColorStop(1, ACC + '00')
      b.fillStyle = gl; b.fill()
      const sh = b.createLinearGradient(0, 0, W * 0.7, H * 0.45); sh.addColorStop(0, '#ffffff18'); sh.addColorStop(1, '#ffffff00')
      b.fillStyle = sh; b.fill()
      b.save(); b.clip(); b.fillStyle = '#ffffff04'; for (let y = 0; y < H; y += 3) b.fillRect(0, y, W, 1); b.restore() // plastic ribbing
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.strokeStyle = '#ffffff26'; b.lineWidth = 1; b.stroke()
      b.strokeStyle = '#000000aa'; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 16.5); b.stroke()
      // dial plate
      const dp = b.createRadialGradient(CX - 30, CY - 44, 8, CX, CY, RL + 8)
      dp.addColorStop(0, '#16272b'); dp.addColorStop(0.75, '#070d0f'); dp.addColorStop(1, '#020405')
      b.fillStyle = dp; b.beginPath(); b.arc(CX, CY, RL + 8, 0, TAU); b.fill()
      b.strokeStyle = '#ffffff1c'; b.stroke()
      b.strokeStyle = '#000'; b.lineWidth = 2; b.beginPath(); b.arc(CX, CY, RL + 9, 0, TAU); b.stroke(); b.lineWidth = 1
      // lock gauge track + ticks
      b.strokeStyle = '#ffffff16'; b.lineWidth = 4; b.lineCap = 'round'
      b.beginPath(); b.arc(CX, CY, RL, G0, G0 + GS); b.stroke(); b.lineCap = 'butt'; b.lineWidth = 1
      for (let k = 0; k <= 8; k++) {
        const a = G0 + GS * k / 8, r0 = RL + 4, r1 = RL + (k % 4 ? 6 : 8)
        b.strokeStyle = k % 4 ? '#ffffff30' : '#ffffff80'
        b.beginPath(); b.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0); b.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1); b.stroke()
      }
      // bit track
      b.strokeStyle = '#ffffff10'; b.beginPath(); b.arc(CX, CY, RN, 0, TAU); b.stroke()
      // input wells
      for (const id in IN) {
        const [x, y] = IN[id]
        b.beginPath(); b.roundRect(x - 21, y - 19, 42, 40, 9); b.fillStyle = '#00000050'; b.fill(); b.strokeStyle = '#ffffff10'; b.stroke()
      }
      // LCD strip
      b.beginPath(); b.roundRect(12, LY, W - 24, LH, 7)
      const lc = b.createLinearGradient(0, LY, 0, LY + LH); lc.addColorStop(0, '#06222b'); lc.addColorStop(1, '#020b0e')
      b.fillStyle = lc; b.fill(); b.strokeStyle = '#000'; b.lineWidth = 2; b.stroke(); b.lineWidth = 1
      b.strokeStyle = '#ffffff18'; b.beginPath(); b.roundRect(11, LY - 1, W - 22, LH + 2, 8); b.stroke()
      b.fillStyle = '#ffffff05'; for (let y = LY + 2; y < LY + LH; y += 2) b.fillRect(14, y, W - 28, 1)
      b.strokeStyle = '#ffffff12'; for (let k = 1; k < 3; k++) { const x = Math.round(12 + k * CW3) + 0.5; b.beginPath(); b.moveTo(x, LY + 4); b.lineTo(x, LY + LH - 4); b.stroke() }
      // output tray
      b.beginPath(); b.roundRect(8, JY - 30, W - 16, 58, 10); b.fillStyle = '#00000059'; b.fill(); b.strokeStyle = '#ffffff12'; b.stroke()
    }
    buildBg()

    // ---- live state
    let reg = P('seed') & 0xffff, nSeen = -1, per = 0, lkLive = null, lastFrame = -1e9
    let stepT = -1e9, stepDur = 120, spark = 0, pulse = 0, drag = null, hover = null
    h.on('param', (id, v) => { if (id === 'seed') reg = v & 0xffff })
    h.on('frame', d => {
      if (typeof d.reg !== 'number') return
      const now = performance.now()
      lastFrame = now
      per = d.per || 0
      if (typeof d.lk === 'number') lkLive = d.lk
      if (d.n !== nSeen) {
        if (nSeen >= 0) {
          const L = len(), lk = P('lock')
          const was = (reg >> (L - 1)) & 1, exp = lk >= 0 ? was : was ^ 1
          if ((d.reg & 1) !== exp && d.n === nSeen + 1) spark = 1
          const ms = per / h.sampleRate * 1000
          stepDur = ms > 50 ? Math.min(150, ms * 0.6) : 0; stepT = now; pulse = 1
        }
        nSeen = d.n
      }
      if (!drag || drag.t !== 'bit') reg = d.reg
    })
    h.on('power', on => { if (!on) { per = 0; nSeen = -1; lkLive = null; reg = P('seed') & 0xffff } })
    const clocked = now => h.powered && now - lastFrame < 400 && per > 0

    const quant = () => {
      const range = P('range'), v = (reg & 0xff) / 255 * range - (P('bipolar') > 0.5 ? range / 2 : 0)
      const sc = clamp(Math.round(P('scale')), 0, QT.length - 1), st = Math.round(v * 12), oc = Math.floor(st / 12)
      return [v, oc * 12 + QT[sc][st - oc * 12]]
    }
    const noteName = st => NOTE[((st % 12) + 12) % 12] + (4 + Math.floor(st / 12))
    const bitXY = (k, off, heat, t) => {
      const a = TOP + (k + 0.5 + off) * STEP + heat * 0.022 * Math.sin(t * 5.1 + k * 1.7)
      const r = RN + heat * 2.4 * Math.sin(t * 7.3 + k * 2.3)
      return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]
    }
    const lockWord = lk => lk >= 0.995 ? 'LOCKED' : lk <= -0.995 ? 'INVERTED ×2' : Math.abs(lk) < 0.04 ? 'RANDOM' : lk > 0 ? 'DRIFT ' + Math.round((1 - lk) * 50) + '%' : 'SLIP ' + Math.round((1 + lk) * 50) + '%'

    function draw(now) {
      const t = now / 1000, L = len(), lkP = P('lock'), lkL = h.live('lock'), lk = !drag ? lkL : lkP
      const cold = Math.abs(lk), heat = 1 - cold, live = clocked(now)
      let off = 0
      if (stepDur > 0 && now - stepT < stepDur) { const e = (now - stepT) / stepDur; off = -Math.pow(1 - e, 3) }
      spark *= 0.9; pulse *= 0.86

      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      // title
      g.letterSpacing = '5px'; g.fillStyle = '#e6fbf8'; g.font = '13px Michroma, sans-serif'; g.textAlign = 'left'
      g.fillText('TURING', 16, 26)
      g.letterSpacing = '1px'; g.fillStyle = LIT + 'aa'; g.font = '6px Silkscreen, monospace'
      g.fillText('SHF·16 ▸ LOOPING REGISTER', 16, 39)
      g.letterSpacing = '0px'

      // awaiting clock: a beacon under the CLOCK jack
      if (!live) {
        const [x, y] = IN.clock, ph = (t * 0.9) % 1
        g.strokeStyle = ACC + hex(0.8 * (1 - ph)); g.lineWidth = 1.5
        g.beginPath(); g.arc(x, y - 4, 12 + ph * 14, 0, TAU); g.stroke(); g.lineWidth = 1
      }

      // the loop: an annular slab from the head to the length bar — ice when locked, running water when not
      const a0 = TOP, a1 = TOP + L * STEP
      g.beginPath(); g.arc(CX, CY, RN + 13, a0, a1); g.arc(CX, CY, RN - 13, a1, a0, true); g.closePath()
      g.fillStyle = ACC + hex(0.05 + 0.11 * cold); g.fill()
      g.strokeStyle = '#ffffff' + hex(0.55 * cold * cold); g.stroke()
      if (cold > 0.3) { // frost along the rim
        g.strokeStyle = '#ffffff' + hex(0.5 * (cold - 0.3) / 0.7)
        g.beginPath()
        for (let q = 1; q < L * 4; q++) {
          const a = a0 + q * STEP / 4, r0 = RN + 13, r1 = r0 - (q % 4 ? 2.5 : 5)
          g.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0); g.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1)
        }
        g.stroke()
      }
      g.strokeStyle = ACC + hex(0.35 + 0.5 * cold); g.lineWidth = 1.2
      g.setLineDash(heat < 0.01 ? [] : [2 + cold * 26, 1 + heat * 6]); g.lineDashOffset = -t * heat * 46
      g.beginPath(); g.arc(CX, CY, RN, a0, a1); g.stroke(); g.setLineDash([]); g.lineWidth = 1

      // feedback: tap at the last loop bit → inner return arc → head; the node says what happens to the bit on the way
      const aTap = TOP + (L - 0.5) * STEP, aHead = TOP + 0.5 * STEP
      g.strokeStyle = ACC + hex(0.45 + 0.35 * pulse); g.lineWidth = lk < 0 ? 1 : 1.3
      g.setLineDash(lk < -0.02 ? [3, 3] : [])
      g.beginPath(); g.moveTo(CX + Math.cos(aTap) * (RN - BR - 3), CY + Math.sin(aTap) * (RN - BR - 3))
      g.lineTo(CX + Math.cos(aTap) * RIN, CY + Math.sin(aTap) * RIN)
      g.arc(CX, CY, RIN, aTap, aHead, true)
      g.lineTo(CX + Math.cos(aHead) * (RN - BR - 5), CY + Math.sin(aHead) * (RN - BR - 5)); g.stroke(); g.setLineDash([]); g.lineWidth = 1
      { // arrow head into bit 0
        const r = RN - BR - 3, x = CX + Math.cos(aHead) * r, y = CY + Math.sin(aHead) * r, c = Math.cos(aHead), s = Math.sin(aHead)
        g.fillStyle = ACC; g.beginPath(); g.moveTo(x, y); g.lineTo(x - c * 6 - s * 3.2, y - s * 6 + c * 3.2); g.lineTo(x - c * 6 + s * 3.2, y - s * 6 - c * 3.2); g.closePath(); g.fill()
      }
      { // the node
        const am = (aTap + aHead) / 2, x = CX + Math.cos(am) * RIN, y = CY + Math.sin(am) * RIN
        g.fillStyle = '#04090a'; g.beginPath(); g.arc(x, y, 7.5, 0, TAU); g.fill()
        g.strokeStyle = cold > 0.99 ? LIT : ACC + 'aa'; g.stroke()
        const sym = lk >= 0.995 ? '=' : lk <= -0.995 ? '¬' : (Math.floor(t * (3 + heat * 14)) + (heat > 0.5 ? 0 : 1)) % 2 ? (lk < 0 ? '¬' : '=') : '?'
        g.fillStyle = '#fff'; g.font = '13px VT323, monospace'; g.textAlign = 'center'; g.fillText(sym, x, y + 4)
      }

      // head tick (where bits enter) and the length bar (where they leave the loop)
      g.strokeStyle = '#ffffffa0'; g.beginPath(); g.moveTo(CX, CY - RN - 14); g.lineTo(CX, CY - RN + 14); g.stroke()
      {
        const c = Math.cos(a1), s = Math.sin(a1), act = drag?.t === 'len' || hover === 'len'
        g.strokeStyle = act ? '#fff' : LIT; g.lineWidth = 2
        g.beginPath(); g.moveTo(CX + c * (RN - 15), CY + s * (RN - 15)); g.lineTo(CX + c * (RN + 15), CY + s * (RN + 15)); g.stroke(); g.lineWidth = 1
        const kx = CX + c * (RN + 15), ky = CY + s * (RN + 15)
        const o = g.createRadialGradient(kx - 1.2, ky - 1.5, 0.3, kx, ky, 5); o.addColorStop(0, '#fff'); o.addColorStop(0.5, LIT); o.addColorStop(1, ACC)
        g.fillStyle = o; g.beginPath(); g.arc(kx, ky, act ? 5.5 : 4.5, 0, TAU); g.fill()
      }

      // bits
      for (let k = 15; k >= 0; k--) {
        const on = (reg >> k) & 1, inLoop = k < L
        let [x, y] = bitXY(k, off, heat, t)
        let al = inLoop ? 1 : 0.75 - 0.4 * (k - L) / Math.max(1, 16 - L)
        if (k === 0 && off < 0) al *= 1 + off
        if (!live) al *= 0.8
        const r = (inLoop ? BR : 5.5) + (hover === 'b' + k ? 1.5 : 0)
        g.globalAlpha = al
        if (on && inLoop) {
          const fl = 1 - heat * 0.35 * (0.5 + 0.5 * Math.sin(t * 19 + k * 4.7))
          const gw = g.createRadialGradient(x, y, 0, x, y, r * 2.3); gw.addColorStop(0, ACC + hex(0.55 * fl)); gw.addColorStop(1, ACC + '00')
          g.fillStyle = gw; g.beginPath(); g.arc(x, y, r * 2.3, 0, TAU); g.fill()
          if (cold > 0.4) { // ice crystal
            g.strokeStyle = '#ffffff' + hex(0.55 * (cold - 0.4) / 0.6)
            g.beginPath(); for (let q = 0; q < 6; q++) { const a = q * TAU / 6 + 0.26; g.moveTo(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1)); g.lineTo(x + Math.cos(a) * (r + 4.5), y + Math.sin(a) * (r + 4.5)) } g.stroke()
          }
        }
        const orb = g.createRadialGradient(x - r * 0.32, y - r * 0.4, 0.4, x, y, r)
        if (on) { orb.addColorStop(0, '#fff'); orb.addColorStop(0.4, inLoop ? LIT : '#8fbdb8'); orb.addColorStop(0.8, inLoop ? ACC : '#3d6a66'); orb.addColorStop(1, '#0b3a36') }
        else { orb.addColorStop(0, '#6f8a8c'); orb.addColorStop(0.35, '#1b2a2d'); orb.addColorStop(1, '#04090a') }
        g.fillStyle = orb; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill()
        g.strokeStyle = on ? '#ffffff90' : '#ffffff30'; g.stroke()
        g.globalAlpha = 1
      }
      if (spark > 0.05) { // a mutation entered at the head
        const [x, y] = bitXY(0, off, 0, t)
        g.strokeStyle = '#ffffff' + hex(spark); g.lineWidth = 1.5
        g.beginPath(); g.arc(x, y, BR + 3 + (1 - spark) * 16, 0, TAU); g.stroke(); g.lineWidth = 1
      }

      // lock gauge: fills from RANDOM (top) toward LOCK (right) or INVERT (left)
      const aL = G0 + GS * (lkP + 1) / 2, aN = G0 + GS / 2, gAct = drag?.t === 'gauge' || drag?.t === 'core' || hover === 'gauge'
      g.strokeStyle = gAct ? LIT : ACC; g.lineWidth = 4; g.lineCap = 'round'
      if (Math.abs(lkP) > 0.004) { g.beginPath(); g.arc(CX, CY, RL, Math.min(aL, aN), Math.max(aL, aN)); g.stroke() }
      g.lineCap = 'butt'; g.lineWidth = 1
      g.fillStyle = '#fff'; g.beginPath(); g.arc(CX + Math.cos(aL) * RL, CY + Math.sin(aL) * RL, 3.6, 0, TAU); g.fill()
      if (Math.abs(lkL - lkP) * GS * RL > 2) { // where the LOCK CV has pushed it
        const a = G0 + GS * (lkL + 1) / 2
        g.strokeStyle = '#ff7a1a'; g.beginPath(); g.arc(CX + Math.cos(a) * RL, CY + Math.sin(a) * RL, 5.5, 0, TAU); g.stroke()
      }
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'
      g.fillStyle = lkP < -0.5 ? LIT : '#ffffff70'; g.fillText('INV', CX - 59, CY + 99)
      g.fillStyle = lkP > 0.5 ? LIT : '#ffffff70'; g.fillText('LOCK', CX + 59, CY + 99)
      if (L < 16) { g.fillStyle = Math.abs(lkP) <= 0.5 ? LIT : '#ffffff70'; g.fillText('RND', CX, CY - RN - 17) }

      // the core: a glass bead that clouds over as the register thaws
      const cAct = drag?.t === 'core' || hover === 'core'
      const co = g.createRadialGradient(CX - 12, CY - 15, 2, CX, CY, RC)
      co.addColorStop(0, cold > 0.5 ? '#3d6f6c' : '#2a4447'); co.addColorStop(0.55, '#0b1719'); co.addColorStop(1, '#030708')
      g.fillStyle = co; g.beginPath(); g.arc(CX, CY, RC, 0, TAU); g.fill()
      g.strokeStyle = cAct ? LIT : ACC + hex(0.3 + 0.6 * cold); g.lineWidth = 1 + cold * 0.8; g.stroke(); g.lineWidth = 1
      if (heat > 0.03) { // boiling
        g.save(); g.beginPath(); g.arc(CX, CY, RC - 2, 0, TAU); g.clip(); g.fillStyle = ACC + hex(0.28 * heat)
        for (let q = 0; q < 14; q++) {
          const px = CX + Math.sin(q * 12.9898 + Math.floor(t * 14) * 3.1) * (RC - 6), py = CY + Math.cos(q * 78.233 + Math.floor(t * 14) * 1.7) * (RC - 6)
          g.fillRect(px, py, 2, 2)
        }
        g.restore()
      }
      const [, st] = quant()
      g.textAlign = 'center'; g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff80'
      g.fillText(drag?.t === 'len' ? 'LENGTH' : 'LEN ' + L + (lk < -0.5 ? ' ×2' : ''), CX, CY - 17)
      g.font = '26px VT323, monospace'; g.fillStyle = live ? '#fff' : '#ffffff55'
      if (live) { g.shadowColor = ACC; g.shadowBlur = 6 + pulse * 8 }
      g.fillText(drag?.t === 'len' ? String(L) : drag?.t === 'core' || drag?.t === 'gauge' ? (lkP >= 0 ? '+' : '−') + Math.abs(lkP).toFixed(2) : noteName(st), CX, CY + 6); g.shadowBlur = 0
      g.font = '6px Silkscreen, monospace'
      if (live || drag) { g.fillStyle = cold > 0.99 ? LIT : '#ffffffa0'; g.fillText(lockWord(lkP), CX, CY + 19) }
      else {
        g.fillStyle = LIT + hex(0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 4.2)))
        g.fillText('AWAITING', CX, CY + 18); g.fillText('CLOCK', CX, CY + 26)
      }

      // LCD strip
      const cell = (k, label, val, act, font = '18px') => {
        const x = 12 + k * CW3
        g.textAlign = 'left'; g.font = '6px Silkscreen, monospace'; g.fillStyle = act ? '#fff' : '#8fe9ffa0'; g.fillText(label, x + 7, LY + 11)
        g.font = font + ' VT323, monospace'; g.fillStyle = act ? '#fff' : '#8fe9ff'; g.shadowColor = '#00d0ff'; g.shadowBlur = act ? 9 : 5
        g.fillText(val, x + 7, LY + 27); g.shadowBlur = 0
      }
      const bip = P('bipolar') > 0.5, rng = P('range'), sc = clamp(Math.round(P('scale')), 0, SCALES.length - 1)
      cell(0, 'RANGE', rng.toFixed(rng < 9.95 ? 2 : 1) + ' V', drag?.t === 'range' || hover === 'range')
      cell(1, 'POLARITY', bip ? '± ' + (rng / 2).toFixed(1) : '0 → +', hover === 'bipolar')
      cell(2, 'SCALE', SCALES[sc][0], hover === 'scale', '15px')
      { // the admitted notes, as twelve pips
        const x0 = 12 + 2 * CW3 + 36, set = SCALES[sc][1], cur = ((st % 12) + 12) % 12
        for (let q = 0; q < 12; q++) {
          const on = set.includes(q)
          g.fillStyle = on ? (q === cur && live ? '#fff' : '#8fe9ff') : '#8fe9ff30'
          g.fillRect(x0 + q * 3.7, LY + (on ? 6 : 8), 2.4, on ? 5 : 3)
        }
      }

      // outputs: tiny live meters over the jacks
      const [v] = quant(), nz = ((reg * 40503) & 0xffff) / 65535
      const lvl = [rng > 0 ? (reg & 0xff) / 255 : 0, rng > 0 ? (reg & 0xff) / 255 : 0, (reg & 0x80) ? 1 : 0, nz]
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'left'; g.fillStyle = LIT; g.fillText('OUT', 15, JY - 20)
      for (let k = 0; k < 4; k++) {
        const x = jx(k) + 15, y = JY - 16
        g.fillStyle = '#16302f'; g.fillRect(x, y, 3, 16)
        g.fillStyle = live ? LIT : ACC + '70'
        if (k === 2) { if (lvl[2]) { g.shadowColor = ACC; g.shadowBlur = live ? 6 : 0; g.fillRect(x, y, 3, 16); g.shadowBlur = 0 } }
        else g.fillRect(x, y + 16 - Math.max(1, lvl[k] * 16), 3, Math.max(1, lvl[k] * 16))
      }
      void v
      g.textAlign = 'center'; g.fillStyle = '#ffffff30'; g.fillText('HRN/TUR-16 · ' + reg.toString(2).padStart(16, '0'), W / 2, H - 5)

      // readout bubble while dragging the length bar
      if (drag?.t === 'range') {
        g.strokeStyle = ACC; g.strokeRect(12.5, LY + 0.5, CW3 - 1, LH - 1)
      }
    }

    // ---- gestures
    const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
    function hit(x, y) {
      const d = Math.hypot(x - CX, y - CY), L = len(), a1 = TOP + L * STEP
      if (Math.hypot(x - (CX + Math.cos(a1) * (RN + 15)), y - (CY + Math.sin(a1) * (RN + 15))) < 9) return 'len'
      for (let k = 0; k < 16; k++) { const [bx, by] = bitXY(k, 0, 0, 0); if (Math.hypot(bx - x, by - y) < (k < L ? BR + 2.5 : 8)) return 'b' + k }
      if (d < RC) return 'core'
      if (Math.abs(d - RL) < 8) { let a = Math.atan2(y - CY, x - CX); if (a < G0 - 0.2) a += TAU; if (a <= G0 + GS + 0.2) return 'gauge' }
      if (y > LY && y < LY + LH && x > 12 && x < W - 12) return ['range', 'bipolar', 'scale'][Math.min(2, Math.floor((x - 12) / CW3))]
      return null
    }
    const gaugeVal = (x, y) => { let a = Math.atan2(y - CY, x - CX); if (a < Math.PI / 2) a += TAU; return clamp((a - G0) / GS * 2 - 1, -1, 1) }
    const snap = v => Math.abs(v) < 0.03 ? 0 : v > 0.97 ? 1 : v < -0.97 ? -1 : v
    const lenAt = (x, y) => { let a = Math.atan2(y - CY, x - CX) - TOP; a = ((a % TAU) + TAU) % TAU; const n = Math.round(a / STEP); return clamp(n === 0 ? 16 : n, 2, 16) }
    const writeReg = v => { reg = v & 0xffff; h.set('seed', reg === P('seed') ? reg + 65536 : reg, true) }

    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation(); e.preventDefault()
      if (t[0] === 'b') { writeReg(reg ^ (1 << +t.slice(1))); return }
      if (t === 'bipolar') { h.set('bipolar', P('bipolar') > 0.5 ? 0 : 1, true); return }
      try { cv.setPointerCapture(e.pointerId) } catch { /* synthetic events */ }
      drag = { t, x0: x, y0: y, v0: P('lock'), moved: false }
      if (t === 'gauge') { drag.v0 = snap(gaugeVal(x, y)); drag.g = gaugeVal(x, y); h.set('lock', drag.v0) }
    })
    // the core (LOCK) and the RANGE cell are one-parameter controls on the rack's contract (vertical drag 200 px = full
    // range, ⇧/⌘ fine, magnetic 0 / ±1 for LOCK, double-click = default, rested wheel, right-click = typed value)
    h.control(cv, 'lock', { snap: v => snap(v), hit: (x, y) => hit(x, y) === 'core', active: on => { drag = on ? { t: 'core' } : null } })
    h.control(cv, 'range', { hit: (x, y) => hit(x, y) === 'range', active: on => { drag = on ? { t: 'range' } : null } })
    // the gauge, the LEN handle and the SCALE cell keep their direct gestures and share the wheel / double-click / typed entry
    h.control(cv, 'lock', { drag: false, hit: (x, y) => hit(x, y) === 'gauge' })
    h.control(cv, 'len', { drag: false, hit: (x, y) => hit(x, y) === 'len' })
    h.control(cv, 'scale', { drag: false, dbl: false, hit: (x, y) => hit(x, y) === 'scale' })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (!drag) { hover = hit(x, y); cv.style.cursor = !hover ? 'default' : hover === 'core' || hover === 'range' ? 'ns-resize' : hover === 'len' || hover === 'gauge' ? 'grab' : 'pointer'; return }
      if (drag.t === 'core' || drag.t === 'range') return // a contract control is dragging
      e.stopPropagation()
      if (Math.hypot(x - drag.x0, y - drag.y0) > 2) drag.moved = true
      const fine = e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
      if (drag.t === 'len') h.set('len', lenAt(x, y))
      else if (drag.t === 'gauge') { // follows the pointer around the arc; ⇧/⌘ slow it without a jump
        const gv = gaugeVal(x, y); drag.v0 = clamp(drag.v0 + (gv - drag.g) * fine, -1, 1); drag.g = gv
        h.set('lock', fine === 1 ? snap(drag.v0) : drag.v0)
      }
    })
    const end = e => {
      if (!drag || drag.t === 'core' || drag.t === 'range') return
      e.stopPropagation()
      if (drag.t === 'scale') { if (!drag.moved) h.set('scale', (Math.round(P('scale')) + (e.shiftKey ? SCALES.length - 1 : 1)) % SCALES.length, true) }
      else { const id = drag.t === 'core' || drag.t === 'gauge' ? 'lock' : drag.t; h.set(id, P(id), true) }
      drag = null
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('pointerleave', () => { if (!drag) hover = null })
    const stop = h.tick(t => draw(t * 1000), 30)
    return { destroy() { stop() } }
  },
}
`;export{e as default};
