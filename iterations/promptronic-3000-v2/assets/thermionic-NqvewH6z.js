const n=`// THERMIONIC — multi-stage vacuum tube distortion. Cascade of asymmetric triode
// soft-clips with real interstage coupling capacitors (RC highpass that recovers
// the DC bias so each stage sees its own operating point), envelope-driven power
// supply sag (rail collapses on hot peaks and bounces back), and an output
// transformer with low-frequency saturation. Three valve topologies change the
// character of the final gain stage. 2× oversampled on the critical nonlinearity
// to keep aliasing in the pentode mode musical. ±5V in, ±5V out, DC-coupled.
// References: Pakarinen & Yeh (CMJ 2009) on digital tube models; Kuehnel on
// Fender tonestacks; the general folklore of why a 6L6 at 460V and a 12AX7 at
// 220V argue with each other at the output.
export default {
  id: 'thermionic',
  name: 'THERMIONIC',
  category: 'effect',
  description: 'Cascaded tube preamp — triode or pentode stages, interstage coupling, sagging rail, output transformer. Odd + even harmonics, breathing dynamics.',
  hp: 12,
  material: 'graphite',
  accent: '#ff9a3a',
  poly: false,
  version: '1.0.0',
  author: 'hronir',
  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'drvcv', name: 'DRV·CV', kind: 'cv', default: 0 },
    { id: 'biascv', name: 'BIAS·CV', kind: 'cv', default: 0 },
  ],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'drive', name: 'DRIVE', min: 0, max: 60, default: 22, unit: 'dB', size: 'l' },
    { id: 'bias', name: 'BIAS', min: -1, max: 1, default: 0.2 },
    { id: 'tone', name: 'TONE', min: -1, max: 1, default: 0.1 },
    { id: 'sag', name: 'SAG', min: 0, max: 1, default: 0.35 },
    { id: 'mode', name: 'VALVE', min: 0, max: 2, default: 0, step: 1, widget: 'select', options: ['12AX7', '6L6', 'PUSH-PULL'] },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 1 },
    { id: 'level', name: 'LEVEL', min: 0, max: 1.5, default: 0.5 },
  ],
  displays: [{ id: 'glow', type: 'meter', source: 'glow' }],
  publish: ['glow'],
  init(sr) {
    const twoPi = 6.283185307179586
    return {
      sr,
      // DC blockers / coupling capacitors (one per inter-stage node)
      hpX: 0, hpY: 0,
      cp1X: 0, cp1Y: 0,
      cp2X: 0, cp2Y: 0,
      outX: 0, outY: 0,
      // Oversampling retention
      prev: 0,
      lp1: 0, lp2: 0,
      // Envelope follower for power supply sag
      env: 0,
      atkCoef: 1 - Math.exp(-1 / (0.004 * sr)),
      relCoef: 1 - Math.exp(-1 / (0.18 * sr)),
      // Tone (tilt EQ shelving around 1.4 kHz)
      lp: 0,
      toneCoef: 1 - Math.exp(-twoPi * 1400 / sr),
      // Output transformer low-frequency saturation (saturating integrator)
      lpTight: 0,
      tightCoef: 1 - Math.exp(-twoPi * 110 / sr),
      // DC blocker pole (coupling cap time constant ~20 Hz)
      dcCoef: Math.exp(-twoPi * 20 / sr),
      // Display state
      glow: 0,
    }
  },
  // triode-ish asymmetric soft clip; +side compresses, −side clips earlier,
  // bias shifts the knee like the grid-cathode voltage
  valve(x, b) {
    const y = x + b * 1.2
    return y >= 0 ? Math.tanh(y * 0.9) : Math.tanh(y * 1.4)
  },
  tick(i, o, p, s) {
    const dry = i[0]
    const dCV = i[1]
    const bCV = i[2]
    const drv = p[0] + dCV * 6
    let bias = p[1] + bCV * 0.3
    if (bias > 1) bias = 1; else if (bias < -1) bias = -1
    const tone = p[2]
    const sag = p[3]
    const mode = p[4] | 0
    const mix = p[5]
    const level = p[6]

    // normalize ±5V → ~unity
    let x = dry * 0.2

    // Input coupling cap (DC block / HPF)
    const hy = x - s.hpX + s.dcCoef * s.hpY
    s.hpX = x; s.hpY = hy
    x = hy

    // Envelope follower (post coupling-cap, pre-drive)
    const ax = x < 0 ? -x : x
    const env = s.env
    if (ax > env) s.env = env + (ax - env) * s.atkCoef
    else s.env = env + (ax - env) * s.relCoef

    // Rail voltage sags with current draw; large signal collapses headroom
    const sagGain = 1 - sag * 0.55 * Math.tanh(s.env * 1.4)

    // Pre-gain into stage 1
    const g1 = Math.pow(10, drv * 0.05)
    x *= g1 * 0.42 * sagGain

    // Stage 1: 12AX7-style triode, asymmetric soft clip
    let y = this.valve(x, bias)

    // Interstage coupling cap — recovers DC bias between stages
    const c1 = y - s.cp1X + s.dcCoef * s.cp1Y
    s.cp1X = y; s.cp1Y = c1
    y = c1

    // Stage 2 — depends on valve topology. 2× oversampled around the shaper
    // (linear-interp upsample, two-pole lowpass decimation) to keep the harder
    // modes from folding harsh aliases into the top octave.
    const xm = (y + s.prev) * 0.5
    s.prev = y
    let yA, yB
    if (mode === 0) {
      // 12AX7 cascade — second gentle triode stage
      const b2 = bias * 0.6
      yA = this.valve(y * 1.6, b2)
      yB = this.valve(xm * 1.6, b2)
    } else if (mode === 1) {
      // 6L6 pentode — harder knee, more compression, hint of 2nd harmonic from
      // the asymmetry (anode-side kink of a cathode-biased power stage)
      const b2 = bias * 0.4
      const za = y * 2.3 + b2
      const zb = xm * 2.3 + b2
      yA = Math.tanh(za) + 0.06 * (za * za - 0.5)
      yB = Math.tanh(zb) + 0.06 * (zb * zb - 0.5)
      if (yA > 1.4) yA = 1.4; else if (yA < -1.4) yA = -1.4
      if (yB > 1.4) yB = 1.4; else if (yB < -1.4) yB = -1.4
    } else {
      // Push-pull — symmetric with crossover notch when the signal transitions
      // through zero (Class AB without perfect bias)
      const ay = y < 0 ? -y : y
      const am = xm < 0 ? -xm : xm
      const xa = ay < 0.04 ? y * (ay * 25) : y
      const xb = am < 0.04 ? xm * (am * 25) : xm
      yA = Math.tanh(xa * 1.9)
      yB = Math.tanh(xb * 1.9)
    }
    // Two-pole decimation (keeps the midpoint's shaped energy, drops the image)
    s.lp1 += 0.62 * (yB - s.lp1)
    s.lp1 += 0.62 * (yA - s.lp1)
    s.lp2 += 0.52 * (s.lp1 - s.lp2)
    y = s.lp2

    // Interstage coupling cap after power stage
    const c2 = y - s.cp2X + s.dcCoef * s.cp2Y
    s.cp2X = y; s.cp2Y = c2
    y = c2

    // Tone — tilt around 1.4 kHz. Negative = dark (dampen HF), positive = bright
    s.lp += (y - s.lp) * s.toneCoef
    const hfPart = y - s.lp
    const hfG = Math.pow(3.2, tone)
    const lfG = Math.pow(1.6, -tone * 0.4)
    y = s.lp * lfG + hfPart * hfG

    // Output transformer — low frequencies saturate the core, highs pass clean
    s.lpTight += (y - s.lpTight) * s.tightCoef
    const lfP = s.lpTight
    const hfP = y - s.lpTight
    y = Math.tanh(lfP * 1.5) * 0.72 + hfP

    // Output DC block (final coupling cap to the speaker)
    const yo = y - s.outX + s.dcCoef * s.outY
    s.outX = y; s.outY = yo
    y = yo

    // Make-up gain, convert back to ±5V, trim
    const wet = Math.tanh(y * 1.1) * 5 * level

    // Dry/wet mix
    o[0] = dry + (wet - dry) * mix

    // Filament glow — slow envelope, asymmetric decay (like a hot cathode cooling)
    const absOut = wet < 0 ? -wet : wet
    const target = absOut * 0.18
    if (target > s.glow) s.glow += (target - s.glow) * 0.012
    else s.glow += (target - s.glow) * 0.0004
    if (s.glow > 1) s.glow = 1
  },
  css: \`
    /* graphite chassis, warm amber filament behind glass. late-90s outboard
       preamp — brushed metal plate, Silkscreen status line, one hot colour. */
    --panel: linear-gradient(172deg, #2a2823e6 0%, #1a1812e6 42%, #0e0c08e6 100%);
    --ink: #d8c8a8; --accent: #ff9a3a; --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 34% 28%, #fff 0 6%, #ffd49a 18%, #ff8a28 48%, #4a1a00 92%);
    --knob-dot: #ffcf88; --jack: #0a0806; --jack-ring: #332820aa;
    background-image:
      repeating-linear-gradient(0deg, #ffffff0a 0 1px, transparent 1px 3px),
      radial-gradient(60% 35% at 85% 115%, #ff6a1522, transparent 70%),
      radial-gradient(45% 25% at 15% -10%, #ffffff14, transparent 72%),
      var(--panel);
    & .mod-head { padding-bottom: 4px; }
    & .mod-name { color: #ffe4c0; text-shadow: 0 1px 0 #000, 0 0 14px #ff8a2866; font-size: 14px; letter-spacing: .48em; padding-left: .48em; }
    & .mod-sub { color: #c8b088; opacity: .78; font-size: 8px; }
    & .mod-head::after { content: 'VAC·Ø2 ── THERMIONIC EMISSION'; display: block; font: 6px 'Silkscreen', monospace; letter-spacing: .22em; color: #ff9a3a; opacity: .78; margin-top: 5px; }
    & .ctl-label { color: #c8b088; font-weight: 600; letter-spacing: .18em; }
    & .ctl-value { color: #ffcf88; opacity: .85; }
    & .sel { background: linear-gradient(180deg, #140e08, #0a0604); color: #ffb864; border: 1px solid #3a2a18; font-family: 'Silkscreen', monospace; font-size: 8px; letter-spacing: .22em; text-align: center; box-shadow: inset 0 1px 2px #000c, 0 0 6px #ff8a2822; }
    & .sel:hover { color: #ffd49a; box-shadow: inset 0 1px 2px #000c, 0 0 12px #ff8a2866; }
    /* vacuum tube glow — meter display becomes a glass envelope with filament */
    & .disp-meter {
      position: relative;
      width: 52px;
      height: 68px;
      margin: 2px auto 2px;
      background:
        radial-gradient(ellipse 70% 90% at 50% 55%, #180a04 25%, #060303 85%),
        linear-gradient(180deg, #0a0604 0%, #000 100%);
      border-radius: 55% 55% 46% 46% / 60% 60% 40% 40%;
      border: 1px solid #241612;
      box-shadow:
        inset 0 2px 4px #000c,
        inset 0 -2px 3px #ff8a2814,
        0 1px 2px #000a;
      overflow: hidden;
    }
    & .disp-meter::before {
      /* metal base pins */
      content: '';
      position: absolute;
      bottom: -2px;
      left: 18%;
      right: 18%;
      height: 10px;
      background: linear-gradient(180deg, #3a3028 0%, #5a4a3a 48%, #1a1410 100%);
      border-radius: 0 0 42% 42% / 0 0 70% 70%;
      box-shadow: inset 0 1px 0 #ffffff22;
      z-index: 2;
    }
    & .disp-meter::after {
      /* glass highlight */
      content: '';
      position: absolute;
      top: 10%;
      left: 18%;
      width: 14%;
      height: 44%;
      background: linear-gradient(180deg, #ffffff22, #ffffff00);
      border-radius: 50%;
      pointer-events: none;
      z-index: 3;
    }
    & .disp-meter .fill {
      position: absolute;
      bottom: 8px;
      left: 50%;
      transform: translateX(-50%);
      width: 2px;
      min-height: 2px;
      background: linear-gradient(180deg, #fff6dc 0%, #ffcf88 40%, #ff6a15 100%);
      box-shadow:
        0 0 6px 2px #ff9a3a,
        0 0 14px 5px #ff6a1588,
        0 0 28px 10px #ff4a0044;
      border-radius: 1px;
    }
    & .jack-group.ins { background: #ffffff10; box-shadow: inset 0 1px 0 #fff2, inset 0 -1px 2px #0008; }
    & .jack-group.outs { background: linear-gradient(180deg, #140e08, #0a0604); color: #ffb864; box-shadow: inset 0 1px 2px #000c; }
    & .jack-label { color: #c8b088; font-size: 7px; letter-spacing: .18em; }
    & .jack-group.outs .jack-label { color: #ffcf88; }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff9a3a',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'VAC·02' })
      const s = k.screen(8, 30, W - 16, 132) // 110 × 64 logical
      const CA = 8, CB = W - 116, CW = 108
      const sgn = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2), pct = v => R(v * 100) + '%'
      k.slider('drive', CA, 168, CW, { label: 'DRIVE', format: v => '+' + v.toFixed(1) + ' DB' })
      k.slider('bias', CB, 168, CW, { label: 'BIAS', bipolar: true, format: sgn })
      k.slider('tone', CA, 202, CW, { label: 'TONE', bipolar: true, format: sgn })
      k.slider('sag', CB, 202, CW, { label: 'SAG', format: pct })
      k.stepper('mode', CA, 236, CW, { label: 'VALVE' })
      k.slider('mix', CB, 236, CW, { label: 'MIX', format: pct })
      k.slider('level', CA, 270, CW, { label: 'LEVEL', format: pct })
      const lcd = k.readout(CB, 270, 80, 'FILAMENT'), led = k.led(W - 22, 285, P.a2)
      k.label(W - 32, 273, 'HOT', { size: 8, w: 28, align: 'center' })
      k.bay(6, 306, W - 12, 88)
      k.jackRow([['in', 'in'], ['drvcv', 'in'], ['biascv', 'in']], 6, 326, W - 12)
      k.jackRow([['out', 'out']], 6, 366, W - 12)

      let glow = 0
      h.on('frame', d => { if (typeof d.glow === 'number') glow = d.glow })
      h.on('power', on => { if (!on) glow = 0 })
      const def = h.def, NAME = ['12AX7', '6L6', 'P-P']
      // geometry (logical px): plate characteristics + load line on the left; transfer curve over the test tone on the right
      const PX = 3, PT = 9, PW = 48, PH = 42, PB = PT + PH, RX = 58, RW = 50, RT = 9, RH = 24, RC = RT + RH / 2, SY = 51, SA = 9, SN = RW + 1, OFF = '#18223f'
      // the static chain with the DSP's own maths: pre-gain → triode → topology stage → transformer core → output tanh
      const chain = (x, g1, bias, mode) => {
        let y = def.valve(x * g1 * 0.42, bias)
        if (mode === 0) y = def.valve(y * 1.6, bias * 0.6)
        else if (mode === 1) { const z = y * 2.3 + bias * 0.4; y = clamp(Math.tanh(z) + 0.06 * (z * z - 0.5), -1.4, 1.4) }
        else { const a = Math.abs(y); y = Math.tanh((a < 0.04 ? y * (a * 25) : y) * 1.9) }
        return Math.tanh(Math.tanh(y * 1.5) * 0.72 * 1.1)
      }
      // anode current for a plate voltage va (0…1) at grid step g (0 = hottest): triode fans out, pentode has a knee and goes flat
      const plate = (va, g, mode) => mode === 1 ? (1 - g * 0.19) * Math.tanh(va * 9) * (0.86 + 0.14 * va) : Math.pow(Math.max(0, va * 1.7 - g * 0.3), 1.5) * 0.62
      const wave = new Float32Array(SN); let key = ''
      const sim = p => { // a 200 Hz, ±5 V sine through this module's own tick, after it has settled
        const per = 240, st = def.init(48000), i = [0, 0, 0], o = [0]
        for (let n = 0; n < per * 14; n++) {
          i[0] = 5 * Math.sin(n / per * 6.2831853); def.tick(i, o, p, st)
          const c = n - per * 12; if (c >= 0 && c % 8 === 0 && c / 8 < SN) wave[c / 8] = o[0]
        }
      }
      let grab = '', x0 = 0, y0 = 0, a0 = 0, b0 = 0
      s.on({
        cursor: 'move',
        down(x, y) {
          if (y < 8 && x < 56) { h.set('mode', (R(h.get('mode')) + 1) % 3, true); return false } // the valve type is a switch
          x0 = x; y0 = y
          if (x < 56) { grab = 'q'; a0 = h.get('drive'); b0 = h.get('bias') } else { grab = 'lvl'; a0 = h.get('level') }
        },
        move(x, y, e) { // left: slide the operating point along the load line = bias, up = drive · right: up/down = level · ⇧ fine
          const f = e.shiftKey ? 0.2 : 1
          if (grab === 'q') { h.set('bias', clamp(b0 - (x - x0) / PW * 3 * f, -1, 1)); h.set('drive', clamp(a0 + (y0 - y) / PH * 60 * f, 0, 60)) }
          else if (grab === 'lvl') h.set('level', clamp(a0 + (y0 - y) / 30 * 1.5 * f, 0, 1.5))
        },
        up() { for (const id of grab === 'q' ? ['bias', 'drive'] : ['level']) h.set(id, h.get(id), true); grab = '' },
        dbl(x, y) { if (y >= 8 || x >= 56) for (const id of x < 56 ? ['bias', 'drive'] : ['level']) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const p = ['drive', 'bias', 'tone', 'sag', 'mode', 'mix', 'level'].map(id => h.get(id))
        const drv = p[0], bias = p[1], sag = p[3], mode = p[4] | 0, g1 = Math.pow(10, drv * 0.05), on = h.powered
        const nk = p.join()
        if (nk !== key) { key = nk; try { sim(p) } catch { wave.fill(0) } }
        const gl = on ? clamp(glow, 0, 1) : 0, hot = grab === 'q'
        s.clear(P.void)
        // ---- plate characteristics: Ia over Va for five grid voltages
        s.text(1, 1, NAME[mode], P.gold); s.text(s.textW(NAME[mode]) + 5, 1, 'IA/VA', P.dim)
        s.dither(PX, PT, PW + 1, PH + 1, P.a0, 0.25)
        s.line(PX - 1, PT, PX - 1, PB + 1, P.dim); s.line(PX - 1, PB + 1, PX + PW, PB + 1, P.dim)
        const X = va => PX + R(clamp(va, 0, 1) * PW), Y = ia => PB - R(clamp(ia, 0, 1) * PH)
        for (let g = 0; g < 5; g++) {
          const pts = [], mir = []
          for (let i = 0; i <= PW; i += 2) { const ia = plate(i / PW, g, mode); if (ia > 1.02) break; pts.push([PX + i, Y(ia)]); mir.push([PX + PW - i, Y(ia)]) }
          s.path(pts, g === 0 ? P.a2 : P.a1)
          if (mode === 2) for (const [x, y] of mir) s.px(x, y, P.a1) // the other half of the pair, dotted
        }
        // load line: B+ on the voltage axis up to full current; the rail walks left as the supply sags
        const rail = 1 - sag * 0.55 * Math.tanh(gl * 3), low = 1 - sag * 0.55
        if (sag > 0.02) { const x1 = X(low); for (let i = 0; i <= PH; i += 2) s.px(R(x1 - (x1 - PX) * i / PH), PB - i, P.dim) }
        s.line(X(rail), PB, PX, PT, on && gl > 0.02 ? P.teal : P.ink)
        const q = clamp(0.5 + bias * 0.33, 0.04, 0.96), sw = Math.tanh(g1 * 0.42 * 0.25) * 0.6, lo = q - sw, hi = q + sw
        const LX = u => X(rail * (1 - u)), LY = u => Y(u)
        s.line(LX(clamp(lo, 0, 1)), LY(clamp(lo, 0, 1)), LX(clamp(hi, 0, 1)), LY(clamp(hi, 0, 1)), P.gold)
        s.line(LX(clamp(lo, 0, 1)) + 1, LY(clamp(lo, 0, 1)), LX(clamp(hi, 0, 1)) + 1, LY(clamp(hi, 0, 1)), P.gold)
        if (lo < 0) s.rect(LX(0) - 2, LY(0) - 2, 5, 3, P.red)  // cut-off
        if (hi > 1) s.rect(LX(1) - 1, LY(1), 5, 3, P.red)      // saturation
        const qx = LX(q), qy = LY(q)
        s.rect(qx - 2, qy - 2, 5, 5, P.black); s.box(qx - 2, qy - 2, 5, 5, hot ? P.white : P.gold); s.px(qx, qy, hot ? P.white : P.gold)
        // B+ rail gauge
        s.text(1, PB + 5, 'B+', P.dim)
        for (let i = 0; i < 20; i++) s.rect(11 + i * 2, PB + 5, 1, 5, i < R(rail * 20) ? (on && gl > 0.02 ? P.teal : P.a2) : i < 20 && i >= R(low * 20) ? P.a0 : OFF)
        // ---- transfer curve of the whole static chain, ±5 V in
        s.rect(55, 0, 1, s.h, P.a1)
        s.text(RX, 1, 'XFER', P.dim)
        const gt = '+' + R(drv) + 'DB'; s.text(s.w - 1 - s.textW(gt), 1, gt, hot ? P.gold : P.ink)
        s.dither(RX, RT, RW + 1, RH + 1, P.a0, 0.25)
        for (let x = RX; x <= RX + RW; x += 2) s.px(x, RC, P.dim)
        for (let y = RT; y <= RT + RH; y += 2) s.px(RX + RW / 2, y, P.dim)
        const tp = []
        for (let i = 0; i <= RW; i++) {
          const y = R(clamp(RC - chain((i - RW / 2) / (RW / 2), g1, bias, mode) * (RH / 2 - 1) / 0.72, RT, RT + RH)); tp.push([RX + i, y])
          if (y < RC) s.dither(RX + i, y + 1, 1, RC - y, P.a1, 0.5); else if (y > RC) s.dither(RX + i, RC, 1, y - RC, P.a1, 0.5)
        }
        s.path(tp, hot ? P.gold : P.a3)
        // ---- test tone: dotted sine in, solid trace out
        for (let x = RX; x <= RX + RW; x += 2) s.px(x, SY, P.a1)
        for (let i = 0; i < SN; i++) s.px(RX + i, R(SY - Math.sin(i * 8 / 240 * 6.2831853) * SA), P.dim)
        const tr = []
        for (let i = 0; i < SN; i++) tr.push([RX + i, R(clamp(SY - wave[i] / 5 * SA, RT + RH + 3, s.h - 1))])
        s.path(tr, grab === 'lvl' ? P.gold : P.a3)
        lcd.set(on ? R(gl * 100) + '%' : 'COLD')
        led.set(on && gl > 0.03 && (gl > 0.4 || (Math.floor(t * 6) & 1)))
        k.status(NAME[mode])
      }, 15)
    },
  } },
}
`;export{n as default};
