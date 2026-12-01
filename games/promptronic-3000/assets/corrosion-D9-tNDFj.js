const e=`// CORROSION — nonlinear waveshaper. Five shape engines (TUBE, DIODE, FOLD, FUZZ, CRUSH)
// with 2× oversampling via linear interp + two-stage half-band IIR decimation,
// asymmetric bias, post-tone, DC-coupled output. All shapes are strictly bounded; no
// allocation in tick. Reference: Pakarinen & Yeh, "A Review of Digital Techniques for
// Modeling Vacuum-Tube Guitar Amplifiers" (CMJ 2009), simplified for the ±5V rack.
const LP2 = 0.5 // the post-shaper one-pole (as before): CORROSION's slightly dark top
export default {
  id: 'corrosion',
  art: '/skins/corrosion.webp',
  name: 'CORROSION',
  category: 'effect',
  hp: 10,
  poly: false,
  version: '1.0.0',
  author: 'hronir',
  description: 'Five-way waveshaper: tube soft-clip, diode half-wave, sine wavefold, hard fuzz, and bit/rate crush. 2× oversampled with asymmetric bias, post tone and DC coupling.',
  inputs: [
    { id: 'in', name: 'IN' },
    { id: 'drive', name: 'DRV', kind: 'cv', default: 0 },
    { id: 'tone', name: 'TONE', kind: 'cv', default: 0 },
  ],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'drive', name: 'DRIVE', min: 0, max: 60, default: 14, unit: 'dB', size: 'l' },
    { id: 'mode', name: 'SHAPE', min: 0, max: 4, default: 0, step: 1, widget: 'select', options: ['TUBE', 'DIODE', 'FOLD', 'FUZZ', 'CRUSH'] },
    { id: 'bias', name: 'BIAS', min: -1, max: 1, default: 0 },
    { id: 'tone', name: 'TONE', min: 200, max: 18000, default: 7500, curve: 'exp', unit: 'Hz' },
    { id: 'grit', name: 'GRIT', min: 1, max: 16, default: 14, unit: 'bit' },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 1 },
    { id: 'level', name: 'LEVEL', min: 0, max: 1.5, default: 1, size: 's' },
  ],
  displays: [{ id: 'lvl', type: 'meter', source: 'level' }],
  publish: ['level'],
  live: { drive: 'dl', tone: 'tl' },
  init(sr) {
    return {
      sr, prev: 0, lp1: 0, lp2: 0, tone: 0,
      ph: 0, held: 0, dcx: 0, dcy: 0, level: 0, dl: 0, tl: 7500, ax: 0, aF: 0, am: -1, ux: 0, ua: 0, ub: 0, da: 0, dax: 0, db: 0, dbx: 0, dn: 1e-20,
    }
  },
  shape(x, mode, bias) {
    if (mode === 0) { // TUBE: soft tanh, biased grid
      const b = bias * 0.6
      return Math.tanh(x + b)
    }
    if (mode === 1) { // DIODE: asymmetric half-wave softness
      const b = bias * 0.5
      const y = x + b
      return y > 0 ? Math.tanh(y * 0.55) * 1.15 : Math.tanh(y * 1.7) * 0.72
    }
    if (mode === 2) { // FOLD: sine wavefold (chebyshev-ish)
      const y = (x + bias * 0.6) * 1.5707963267948966 * 0.6
      return Math.sin(y) * 1.08
    }
    if (mode === 3) { // FUZZ: hard clip with cubic shoulder
      const y = x + bias * 0.3
      const c = y < -1 ? -1 : y > 1 ? 1 : y
      return c - c * c * c * 0.18
    }
    return x // CRUSH handled separately
  },
  /** antiderivative of shape() in x (same modes, same bias): the basis of the anti-aliasing below */
  shapeF(x, mode, bias) {
    if (mode === 0) return this.lc(x + bias * 0.6)
    if (mode === 1) { const y = x + bias * 0.5; return y > 0 ? this.lc(y * 0.55) * 2.0909090909 : this.lc(y * 1.7) * 0.4235294118 }
    if (mode === 2) return -1.1459155902616465 * Math.cos((x + bias * 0.6) * 0.9424777960769379)
    const y = x + bias * 0.3 // FUZZ
    if (y > 1) return 0.455 + 0.82 * (y - 1)
    if (y < -1) return 0.455 - 0.82 * (y + 1)
    const y2 = y * y
    return y2 * (0.5 - 0.045 * y2)
  },
  /** log(cosh(x)), overflow-safe */
  lc(x) { const a = x < 0 ? -x : x; return a + Math.log1p(Math.exp(-2 * a)) - 0.6931471805599453 },
  /** first-order antiderivative anti-aliasing: the mean of the shape over the segment from the last point to x */
  adaa(x, mode, bias, s) {
    const F = this.shapeF(x, mode, bias), dx = x - s.ax
    const y = dx > 1e-6 || dx < -1e-6 ? (F - s.aF) / dx : this.shape((x + s.ax) * 0.5, mode, bias)
    s.ax = x; s.aF = F
    return y
  },
  tick(i, o, p, s) {
    const ddb = p[0] + i[1] * 6
    s.dl = ddb // DRIVE / TONE after their CVs, for the display
    const dr = Math.pow(10, ddb / 20)
    const mode = Math.round(p[1]) | 0
    const bias = p[2]
    let toneHz = p[3] * Math.pow(2, i[2] * 1.5)
    toneHz = toneHz < 60 ? 60 : toneHz > s.sr * 0.45 ? s.sr * 0.45 : toneHz
    s.tl = toneHz
    const bits = p[4]
    const mix = p[5]
    const lvl = p[6]

    const dry = i[0]
    let x = dry * 0.2 * dr // normalize ±5V → ~unity, then drive

    if (mode === 4) {
      // CRUSH: sample-and-hold at a rate derived from drive-above-unity + grit,
      // then quantize to \`bits\` bits. bias skews the hold phase for an eerie wobble.
      const rate = 0.03 + (bits / 16) * 0.95 + Math.abs(bias) * 0.02
      s.ph += rate > 1 ? 1 : rate
      if (s.ph >= 1) {
        s.ph -= 1
        const q = Math.pow(2, bits - 1)
        const xc = x < -1 ? -1 : x > 1 ? 1 : x
        s.held = Math.round((xc + bias * 0.15) * q) / q
      }
      x = s.held < -1.2 ? -1.2 : s.held > 1.2 ? 1.2 : s.held
    } else {
      // 2× oversampled through a polyphase allpass half-band pair (up and down), each half-sample shaped with
      // first-order antiderivative anti-aliasing; then the fixed one-pole that gives CORROSION its darker top.
      s.dn = -s.dn; x += s.dn // ±1e-20 keeps the half-band states out of denormals in silence
      const xa = 0.2606 * (x - s.ua) + s.ux, xb = 0.7397 * (x - s.ub) + s.ux
      s.ua = xa; s.ub = xb; s.ux = x
      if (mode !== s.am) { s.am = mode; s.ax = xa; s.aF = this.shapeF(xa, mode, bias) } // a new shape: restart the ADAA
      const y0 = this.adaa(xa, mode, bias, s)
      const y1 = this.adaa(xb, mode, bias, s)
      const da = 0.2606 * (y1 - s.da) + s.dax, db = 0.7397 * (y0 - s.db) + s.dbx
      s.da = da; s.dax = y1; s.db = db; s.dbx = y0
      s.lp2 += LP2 * ((da + db) * 0.5 - s.lp2)
      x = s.lp2
      if (bits < 14) { // post-shape grit (effectively off at >= 14 bit)
        const q = Math.pow(2, bits - 1)
        const xc = x < -1 ? -1 : x > 1 ? 1 : x
        x = Math.round(xc * q) / q
      }
    }

    // Post tone (one-pole LP, Hz)
    const g = 1 - Math.exp(-6.283185307 * toneHz / s.sr)
    s.tone += g * (x - s.tone)
    x = s.tone

    // DC blocker (shaper asymmetry + bias leave a floor)
    const dcOut = x - s.dcx + 0.9985 * s.dcy
    s.dcx = x
    s.dcy = dcOut
    x = dcOut

    // Soft-saturate the output as a last safety net, scale back to ±5V, trim, mix
    const wet = Math.tanh(x * 1.1) * 5 * lvl
    const outv = dry * (1 - mix) + wet * mix
    o[0] = outv

    const a = Math.abs(outv)
    s.level = a * 0.1 > s.level ? a * 0.1 : s.level * 0.9994
    if (a < 1e-12) { // silence: flush the filter states before they decay into denormals (slow on x86)
      if (s.level < 1e-9) s.level = 0
      if (s.dcy < 1e-15 && s.dcy > -1e-15) s.dcy = 0
      if (s.tone < 1e-15 && s.tone > -1e-15) s.tone = 0
      if (s.lp2 < 1e-15 && s.lp2 > -1e-15) s.lp2 = 0
      if (s.dcx < 1e-15 && s.dcx > -1e-15) s.dcx = 0
    }
  },
  css: \`
    /* strawberry G3 plastic with oxidized shadow, like a lozenge left in the rain */
    --panel: linear-gradient(165deg, #ff8ab0e6 0%, #e2457ad9 48%, #7c1534e6 100%);
    --ink: #2b0616; --accent: #ffecd6; --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 34% 28%, #fff 0 8%, #ffe4ec 20%, #ff5c86 55%, #540823 92%);
    --knob-dot: #ff1f52; --jack: #180410; --jack-ring: #4a0f22aa;
    background-image:
      repeating-linear-gradient(0deg, #ffffff10 0 1px, transparent 1px 4px),
      radial-gradient(70% 40% at 85% 110%, #3a0f1ecc, transparent 65%),
      radial-gradient(55% 30% at 10% -10%, #ffffff30, transparent 70%),
      var(--panel);
    & .mod-head { padding-bottom: 4px; }
    & .mod-name { color: #fff5f0; text-shadow: 0 1px 0 #4a0f22, 0 0 14px #ff6b8f66; font-size: 15px; letter-spacing: .5em; padding-left: .5em; }
    & .mod-sub { color: #fff5f0; opacity: .72; font-size: 8px; }
    & .mod-head::after { content: 'DIST·Ø3 ── NONLINEAR OXIDATION'; display: block; font: 6px 'Silkscreen', monospace; letter-spacing: .25em; color: #3a0410; margin-top: 5px; }
    & .ctl-label { color: #2b0616; font-weight: 600; }
    & .ctl-value { color: #fff5f0; opacity: .85; }
    & .sel { background: #180410; color: #ffc0d0; border: 1px solid #4a0f22; font-family: 'Silkscreen', monospace; font-size: 8px; letter-spacing: .2em; text-align: center; box-shadow: inset 0 1px 2px #000a, 0 0 6px #ff2a5c44; }
    & .sel:hover { color: #ffe2ea; box-shadow: inset 0 1px 2px #000a, 0 0 10px #ff2a5c88; }
    & .disp-meter { background: #180410; border: 1px solid #4a0f22; }
    & .disp-meter .fill { background: linear-gradient(0deg, #ff2a5c, #ffb34a); box-shadow: 0 0 8px #ff5c86; }
    & .jack-group.ins { background: #ffffff26; box-shadow: inset 0 1px 0 #fff8, inset 0 -1px 2px #4a0f2244; }
    & .jack-group.outs { background: #180410; color: #ffcbd8; box-shadow: inset 0 1px 2px #000c; }
    & .jack-label { color: #2b0616; font-size: 7px; letter-spacing: .15em; }
    & .jack-group.outs .jack-label { color: #ffcbd8; }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff5c86',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'DIST·03' })
      const s = k.screen(8, 30, W - 16, 132) // 90 × 64 logical
      const CA = 8, CB = W - 96, CW = 88
      k.slider('drive', CA, 168, CW, { label: 'DRIVE', format: v => '+' + v.toFixed(1) + ' DB' })
      k.stepper('mode', CB, 168, CW, { label: 'SHAPE' })
      k.slider('bias', CA, 202, CW, { label: 'BIAS', bipolar: true, format: v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2) })
      k.slider('grit', CB, 202, CW, { label: 'GRIT', format: v => v.toFixed(1) + ' BIT' })
      k.slider('tone', CA, 236, CW, { label: 'TONE', format: v => v >= 1000 ? (v / 1000).toFixed(1) + ' KHZ' : R(v) + ' HZ' })
      k.slider('mix', CB, 236, CW, { label: 'MIX', format: v => R(v * 100) + '%' })
      k.slider('level', CA, 270, CW, { label: 'LEVEL', format: v => R(v * 100) + '%' })
      const lcd = k.readout(CB, 270, CW, 'OUT PEAK')
      k.bay(6, 306, W - 12, 88)
      k.jackRow([['in', 'in'], ['drive', 'in'], ['tone', 'in']], 6, 326, W - 12)
      k.jackRow([['out', 'out']], 6, 366, W - 12)

      let level = 0
      h.on('frame', d => { if (typeof d.level === 'number') level = d.level })
      h.on('power', on => { if (!on) level = 0 })
      const TAB = ['TUB', 'DIO', 'FLD', 'FUZ', 'CRU'], NAME = ['TUBE', 'DIODE', 'FOLD', 'FUZZ', 'CRUSH']
      // geometry (logical px): shape tabs, the transfer staircase on the left, the test tone through the real DSP on the right
      const PX = 1, PW = 42, PT = 10, PH = 42, PB = PT + PH, CY = PT + PH / 2, SX = 47, SN = 42, SA = 12, OFF = '#18223f'
      const def = h.def
      // static transfer with the DSP's own maths: drive → shape (or crush) → grit quantiser → output tanh
      const xfer = (x, dr, mode, bias, bits) => {
        let y = x * dr
        if (mode === 4) { const q = Math.pow(2, bits - 1); y = clamp(Math.round((clamp(y, -1, 1) + bias * 0.15) * q) / q, -1.2, 1.2) }
        else { y = def.shape(y, mode, bias); if (bits < 14) { const q = Math.pow(2, bits - 1); y = Math.round(clamp(y, -1, 1) * q) / q } }
        return Math.tanh(y * 1.1)
      }
      const wave = new Float32Array(SN); let key = ''
      const sim = p => { // a 200 Hz, ±5 V sine through this module's own tick, after it has settled
        const per = 240, st = def.init(48000), i = [0, 0, 0], o = [0]
        for (let n = 0; n < per * 12; n++) {
          i[0] = 5 * Math.sin(n / per * 6.2831853); def.tick(i, o, p, st)
          const c = n - per * 10; if (c >= 0 && c % 8 === 0 && c / 8 < SN) wave[c / 8] = o[0]
        }
      }
      let grab = '', x0 = 0, y0 = 0, a0 = 0, b0 = 0
      // the bit scope is one param (GRIT): the rack's control contract (drag 200 px, ⇧/⌘ fine, wheel after a rest, right-click to type)
      h.control(s.canvas, 'grit', { hit: (x, y) => y / s.scale >= 8 && x / s.scale >= SX - 2, active: on => { grab = on ? 'bits' : '' } })
      s.on({
        cursor: 'move', fine: true, // ⇧ ×0.1 / ⌘ ×0.01
        down(x, y) {
          grab = ''
          if (y < 8) { h.set('mode', clamp(Math.floor(x / 18), 0, 4), true); return } // tabs
          x0 = x; y0 = y
          if (x < SX - 2) { grab = 'plot'; a0 = h.get('drive'); b0 = h.get('bias') } else { grab = 'bits'; a0 = h.get('grit') }
        },
        move(x, y, e) { // plot: up = drive, sideways = bias · scope: up/down = bit depth · ⇧ fine
          const f = 1
          if (grab === 'plot') { h.set('drive', clamp(a0 + (y0 - y) / PH * 60 * f, 0, 60)); h.set('bias', clamp(b0 + (x - x0) / PW * 2 * f, -1, 1)) }
        },
        up() { if (grab === 'plot') for (const id of ['drive', 'bias']) h.set(id, h.get(id), true); grab = '' },
        dbl(x, y) { if (y >= 8) for (const id of x < SX - 2 ? ['drive', 'bias'] : ['grit']) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const p = ['drive', 'mode', 'bias', 'tone', 'grit', 'mix', 'level'].map(id => h.get(id))
        // staircase and test tone where the CVs have DRIVE and TONE (stepped: the tone is re-simulated on change)
        p[0] = R(h.live('drive') * 2) / 2; p[3] = h.fromNorm('tone', R(clamp(h.norm('tone', h.live('tone')), 0, 1) * 200) / 200)
        const mode = R(p[1]), bias = p[2], bits = p[4], dr = Math.pow(10, p[0] / 20)
        const nk = p.join()
        if (nk !== key) { key = nk; try { sim(p) } catch { wave.fill(0) } }
        s.clear(P.void)
        // ---- shape tabs
        for (let m = 0; m < 5; m++) {
          if (m === mode) s.rect(m * 18, 0, 17, 7, P.gold)
          s.text(m * 18 + 3, 1, TAB[m], m === mode ? P.black : P.dim)
        }
        s.rect(0, 8, s.w, 1, P.a1)
        // ---- transfer: one bar per column from the zero line, so every quantiser step shows as a tread
        s.dither(PX, PT, PW + 1, PH + 1, P.a0, 0.25)
        const Y = v => R(clamp(CY - v * (PH / 2 - 1), PT, PB)), ec = grab === 'plot' ? P.gold : P.a3
        let py = -1
        for (let i = 0; i <= PW; i++) {
          const y = Y(xfer((i - PW / 2) / (PW / 2), dr, mode, bias, bits)), x = PX + i
          if (y < CY) s.rect(x, y, 1, CY - y, i & 1 ? P.a1 : P.a0); else if (y > CY) s.rect(x, CY + 1, 1, y - CY, i & 1 ? P.a1 : P.a0)
          if (py >= 0 && py !== y) s.rect(x, Math.min(py, y), 1, Math.abs(py - y) + 1, P.a2) // riser
          s.px(x, y, ec); py = y
        }
        for (let x = PX; x <= PX + PW; x += 2) s.px(x, CY, P.dim)
        for (let y = PT; y <= PB; y += 2) s.px(PX + PW / 2, y, P.dim)
        const qy = Y(xfer(0, dr, mode, bias, bits)), qx = PX + PW / 2
        s.rect(qx - 2, qy - 2, 5, 5, P.black); s.box(qx - 2, qy - 2, 5, 5, grab === 'plot' ? P.white : P.gold); s.px(qx, qy, grab === 'plot' ? P.white : P.gold)
        // ---- scope: dotted sine in, held-sample blocks out
        s.rect(SX - 2, 9, 1, PH + 3, P.a1)
        for (let x = SX; x < SX + SN; x += 2) s.px(x, CY, P.a1)
        for (let i = 0; i < SN; i++) s.px(SX + i, R(CY - Math.sin(i * 8 / 240 * 6.2831853) * SA), P.dim)
        py = -1
        for (let i = 0; i < SN; i++) {
          const y = R(clamp(CY - wave[i] / 5 * SA, PT, PB)), x = SX + i
          if (py >= 0 && py !== y) s.rect(x, Math.min(py, y), 1, Math.abs(py - y) + 1, P.a2)
          s.px(x, y, grab === 'bits' ? P.gold : P.a3); py = y
        }
        // ---- footer: word length, and the live output level
        const bt = (mode === 4 || bits < 14 ? bits.toFixed(1) : 'OFF') + (mode === 4 || bits < 14 ? 'B' : '')
        s.text(1, PB + 4, 'Q', P.dim); s.text(7, PB + 4, bt, grab === 'bits' ? P.gold : P.ink)
        const lv = h.powered ? clamp(level, 0, 1) : 0, n = R(lv * 20)
        s.text(SX - 14, PB + 4, 'LVL', P.dim)
        for (let i = 0; i < 20; i++) s.rect(SX + 1 + i * 2, PB + 4, 1, 5, i < n ? (i >= 15 ? P.red : P.teal) : OFF)
        lcd.set(h.powered ? (lv * 10).toFixed(1) + ' V' : 'OFF')
        k.status(NAME[mode])
      }, 15)
    },
  } },
}
`;export{e as default};
