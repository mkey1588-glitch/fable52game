const e=`// Feedforward dynamics processor with log-domain smoothing: detector → gain-computer → envelope.
// Soft knee is RBJ/ReaComp-style quadratic; attack and release live in dB-space so time constants stay program-independent.
export default {
  id: 'compressor', name: 'COMP', category: 'effect', hp: 12, poly: false, version: '1.0.0', author: 'hronir',
  art: '/skins/compressor.webp',
  description: 'Feedforward compressor with soft knee, log-domain program-dependent envelope, peak or RMS detection, external sidechain, auto makeup. Stereo linked.',
  inputs: [
    { id: 'l', name: 'IN L' },
    { id: 'r', name: 'IN R', default: NaN },
    { id: 'sc', name: 'SIDECHAIN', default: NaN },
  ],
  outputs: [
    { id: 'l', name: 'OUT L' },
    { id: 'r', name: 'OUT R' },
    { id: 'gr', name: 'GR CV', kind: 'cv' },
  ],
  params: [
    { id: 'thresh', name: 'THRESH', min: -60, max: 0, default: -18, unit: 'dB', size: 'l' },
    { id: 'ratio', name: 'RATIO', min: 1, max: 40, default: 4, curve: 'exp' },
    { id: 'knee', name: 'KNEE', min: 0, max: 24, default: 6, unit: 'dB' },
    { id: 'attack', name: 'ATTACK', min: 0.0001, max: 0.3, default: 0.005, curve: 'exp', unit: 's', size: 'l' },
    { id: 'release', name: 'RELEASE', min: 0.005, max: 3, default: 0.2, curve: 'exp', unit: 's', size: 'l' },
    { id: 'makeup', name: 'MAKEUP', min: -12, max: 24, default: 0, unit: 'dB' },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 1 },
    { id: 'mode', name: 'DET', min: 0, max: 1, default: 0, step: 1, widget: 'select', options: ['PEAK', 'RMS'] },
  ],
  displays: [{ id: 'gr', type: 'meter', source: 'gr' }],
  publish: ['gr'],
  init(sr) { return { sr, rms: 1e-8, grLog: 0, gr: 0 } },
  tick(i, o, p, s) {
    const inL = i[0]
    const inR = i[1] !== i[1] ? inL : i[1]
    // normalize ±5V to ±1 for dB maths (0 dBFS = 5V)
    const aL = inL * 0.2, aR = inR * 0.2, scIn = i[2]
    // sidechain source — external if patched, otherwise linked max of program
    let det
    if (scIn !== scIn) {
      const absL = aL < 0 ? -aL : aL, absR = aR < 0 ? -aR : aR
      det = absL > absR ? absL : absR
    } else { const sc = scIn * 0.2; det = sc < 0 ? -sc : sc }
    // detector: peak or quick-average RMS (~20 ms window at 48k)
    let level
    if (p[7] < 0.5) level = det
    else {
      s.rms += (det * det - s.rms) * 0.001
      level = Math.sqrt(s.rms + 1e-20)
    }
    if (level < 1e-10) level = 1e-10
    const dB = 20 * Math.log10(level)
    const T = p[0], R = p[1], K = p[2], slope = 1 - 1 / R, diff = dB - T
    // RBJ-style quadratic soft knee → smooth derivative at both knee edges
    let target
    if (K > 0.01 && diff > -K * 0.5 && diff < K * 0.5) {
      const x = diff + K * 0.5
      target = slope * x * x / (2 * K)
    } else if (diff >= K * 0.5) target = slope * diff
    else target = 0
    // log-domain envelope follower: attack when GR climbs, release when it falls
    const tc = target > s.grLog ? p[3] : p[4]
    const coef = 1 - Math.exp(-4.6 / (tc * s.sr))
    s.grLog += (target - s.grLog) * coef
    if (s.grLog < 1e-9) s.grLog = 0 // also flushes the release tail before it reaches denormals
    const g = Math.pow(10, (-s.grLog + p[5]) / 20)
    const yL = inL * g, yR = inR * g, mix = p[6]
    let outL = inL * (1 - mix) + yL * mix
    let outR = inR * (1 - mix) + yR * mix
    // soft-clip at the output stage so hot inputs + makeup gain can't launch past ±12 V (0.0005 dB THD at ±5V, 1.2% at ±10V)
    o[0] = 11 * Math.tanh(outL * 0.0909090909)
    o[1] = 11 * Math.tanh(outR * 0.0909090909)
    o[2] = s.grLog * 0.5 // 0.5 V per dB of reduction
    const gn = s.grLog * 0.04166667 // scale 24 dB → full meter
    s.gr = gn > 1 ? 1 : gn
  },
  css: \`
    /* late-90s brushed graphite outboard: amber LED meter, recessed knobs, Silkscreen stencils */
    --panel: linear-gradient(180deg, #3a3d42e8 0%, #26292ee8 48%, #15171acc 100%);
    --ink: #d8dadd; --accent: #ffb648; --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 34% 28%, #ededed 0 8%, #b4b4b4 22%, #4a4b4f 60%, #0a0b0d 94%);
    --knob-dot: #ffb648; --jack-ring: #0a0b0daa;
    background-image:
      repeating-linear-gradient(90deg, #ffffff08 0 1px, transparent 1px 3px),
      repeating-linear-gradient(0deg, #00000022 0 1px, transparent 1px 2px),
      radial-gradient(120% 60% at 50% -10%, #ffffff14, transparent 60%),
      var(--panel);
    & .mod-head { border-bottom: 1px solid #ffb64833; padding-bottom: 6px; }
    & .mod-name { color: #eef0f3; font-size: 14px; letter-spacing: .55em; text-shadow: 0 0 10px #ffb64855, 0 1px 0 #000; }
    & .mod-sub { display: none; }
    & .mod-head::after { content: 'DYN·FF ─ PROGRAM DEPENDENT'; display: block; font: 6px 'Silkscreen'; letter-spacing: .3em; color: #ffb648b0; margin-top: 5px; }
    & .mod-displays { padding: 2px 10px 6px; }
    & .disp-meter { width: 100%; height: 10px; background: linear-gradient(180deg, #050607, #0e1012); border-radius: 2px; box-shadow: inset 0 1px 3px #000c, inset 0 0 0 1px #ffb64833; overflow: hidden; }
    & .disp-meter .fill { background: linear-gradient(90deg, #ffdc8c 0%, #ffb648 40%, #ff6a1a 75%, #ff2a2a 100%); box-shadow: 0 0 12px #ffb64899; }
    & .disp-meter::after { content: 'GAIN REDUCTION'; position: absolute; right: 12px; top: 2px; font: 5px 'Silkscreen'; letter-spacing: .25em; color: #ffb64888; }
    & .ctl-label { color: #9ba0a4; font-size: 7px; letter-spacing: .22em; }
    & .ctl-value { color: #ffb648; font-family: 'JetBrains Mono', monospace; font-size: 8px; }
    & .sel { background: #06080a; color: #ffb648; font: 8px 'Silkscreen'; letter-spacing: .22em; border: 1px solid #ffb64855; box-shadow: inset 0 1px 2px #000a; }
    & .jack-group.ins { background: #ffffff06; box-shadow: inset 0 1px 0 #ffffff10; border-radius: 3px; }
    & .jack-group.outs { background: #0a0b0d; color: #ffb648; box-shadow: inset 0 1px 0 #ffffff14, inset 0 -1px 0 #000; border-radius: 3px; }
    & .jack-label { font: 6px 'Silkscreen'; letter-spacing: .22em; }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ffb648',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'DYN·FF' })
      const s = k.screen(8, 30, W - 16, 132) // 110 × 64 logical
      const ms = v => v < 0.001 ? R(v * 1e6) + ' US' : v < 1 ? (v * 1000).toFixed(v < 0.01 ? 1 : 0) + ' MS' : v.toFixed(2) + ' S'
      const sdb = v => (v > 0 ? '+' : '') + v.toFixed(1) + ' DB'
      const CA = 8, CB = W - 116, CW = 108
      k.slider('thresh', CA, 168, CW, { label: 'THRESH', format: sdb })
      k.slider('ratio', CB, 168, CW, { label: 'RATIO', format: v => v.toFixed(v < 10 ? 1 : 0) + ':1' })
      k.slider('knee', CA, 202, CW, { label: 'KNEE', format: v => v.toFixed(1) + ' DB' })
      k.slider('makeup', CB, 202, CW, { label: 'MAKEUP', bipolar: true, format: sdb })
      k.slider('attack', CA, 236, CW, { label: 'ATTACK', format: ms })
      k.slider('release', CB, 236, CW, { label: 'RELEASE', format: ms })
      k.slider('mix', CA, 270, CW, { label: 'MIX', format: v => R(v * 100) + '%' })
      k.stepper('mode', CB, 270, CW, { label: 'DETECTOR' })
      k.bay(6, 306, W - 12, 88)
      k.jackRow([['l', 'in'], ['r', 'in'], ['sc', 'in']], 6, 326, W - 30)
      k.jackRow([['l', 'out'], ['r', 'out'], ['gr', 'out']], 6, 366, W - 30)
      for (const e of k.body.querySelectorAll('.jack-label')) e.style.maxWidth = 'none' // SIDECHAIN is wider than the shell's 46 px label cap

      let gr = 0
      h.on('frame', d => { if (typeof d.gr === 'number') gr = d.gr * 24 })
      h.on('power', on => { if (!on) gr = 0 })
      // geometry (logical px): square transfer plot −60…0 dB both ways, then the reduction meter and its history
      const PX = 4, PT = 1, PS = 54, PB = PT + PS, MX = 66, MT = 8, SEG = 24, HX = 86, HN = 23, OFF = '#18223f'
      const hist = new Float32Array(HN)
      // static curve, same maths as the DSP: soft-knee gain computer, makeup, then the dry/wet blend
      const red = (lv, T, sl, K) => { const d = lv - T; return K > 0.01 && d > -K * 0.5 && d < K * 0.5 ? sl * (d + K * 0.5) * (d + K * 0.5) / (2 * K) : d >= K * 0.5 ? sl * d : 0 }
      const X = lv => PX + R(clamp((lv + 60) / 60, 0, 1) * PS), Y = lv => PB - R(clamp((lv + 60) / 60, 0, 1) * PS)
      let grab = false, x0 = 0, y0 = 0, t0 = 0, r0 = 0
      s.on({
        cursor: 'move', fine: true, // ⇧ ×0.1 / ⌘ ×0.01
        down(x, y) {
          grab = false
          if (x >= MX - 2) { if (y >= 57) { h.set('mode', h.get('mode') > 0.5 ? 0 : 1, true); return } return false } // the PEAK/RMS caption is a switch (and doesn't drag the module)
          grab = true; x0 = x; y0 = y; t0 = h.get('thresh'); r0 = h.norm('ratio')
        },
        move(x, y, e) { // sideways = threshold, down = harder ratio, ⇧ fine
          if (!grab) return
          const f = 1
          h.set('thresh', clamp(t0 + (x - x0) / PS * 60 * f, -60, 0))
          h.set('ratio', h.fromNorm('ratio', clamp(r0 + (y - y0) / PS * f, 0, 1)))
        },
        up() { if (grab) for (const id of ['thresh', 'ratio']) h.set(id, h.get(id), true); grab = false },
        dbl(x) { if (x < MX - 2) for (const id of ['thresh', 'ratio']) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const T = h.get('thresh'), ratio = h.get('ratio'), K = h.get('knee'), mk = h.get('makeup'), mix = h.get('mix'), sl = 1 - 1 / ratio
        const g = h.powered ? clamp(gr, 0, 24) : 0
        const out = lv => lv + 20 * Math.log10(Math.max(1e-6, 1 - mix + mix * Math.pow(10, (mk - red(lv, T, sl, K)) / 20)))
        s.clear(P.void)
        // ---- transfer plot
        s.dither(PX, PT, PS + 1, PS + 1, P.a0, 0.25)
        for (const d of [-40, -20]) { for (let i = PT; i <= PB; i += 4) s.px(X(d), i, P.a1); for (let i = PX; i <= PX + PS; i += 4) s.px(i, Y(d), P.a1) }
        for (let i = 0; i <= PS; i += 2) s.px(PX + i, PB - i, P.dim) // unity
        if (K > 0.5) { const a = X(T - K * 0.5), b = X(T + K * 0.5); s.dither(a, PT, b - a + 1, PS + 1, P.a1, 0.25) }
        const pts = []
        for (let i = 0; i <= PS; i++) { const y = Y(out(-60 + i / PS * 60)); pts.push([PX + i, y]); if (y < PB) s.dither(PX + i, y + 1, 1, PB - y, P.a1, 0.5) }
        s.line(PX - 1, PT, PX - 1, PB + 1, P.dim); s.line(PX - 1, PB + 1, PX + PS, PB + 1, P.dim)
        const tx = X(T), ty = Y(out(T))
        for (let y = PT; y <= PB; y += 2) s.px(tx, y, P.gold)
        s.path(pts, grab ? P.gold : P.a3)
        // operating point: the level that would cause the reduction now on the meter
        if (g > 0.1 && sl > 0.001) {
          const d = g >= sl * K * 0.5 ? g / sl : Math.sqrt(2 * K * g / sl) - K * 0.5, lv = Math.min(0, T + d), ox = X(lv), oy = Y(out(lv))
          for (let y = PB; y > oy; y -= 2) s.px(ox, y, P.teal)
          for (let x = PX; x < ox; x += 2) s.px(x, oy, P.teal)
          s.rect(ox - 1, oy - 1, 3, 3, P.teal); s.px(ox, oy, P.black)
        }
        s.rect(tx - 2, ty - 2, 5, 5, P.black); s.box(tx - 2, ty - 2, 5, 5, grab ? P.white : P.gold); s.px(tx, ty, grab ? P.white : P.gold)
        s.text(PX, PB + 3, '-60', P.dim); s.text(PX + PS - 2, PB + 3, '0', P.dim)
        const cap = ratio >= 20 ? 'LIMIT' : ratio.toFixed(ratio < 10 ? 1 : 0) + ':1'
        s.text(PX + 2, PT + 2, cap, grab ? P.gold : P.ink)
        // ---- gain reduction: 24 segments of 1 dB hanging from the top, and what it did over the last second
        s.text(MX, 1, 'GR', P.dim)
        const gt = g > 0.05 ? '-' + g.toFixed(1) : '0.0'; s.text(s.w - 1 - s.textW(gt), 1, gt, g > 0.05 ? P.teal : P.dim)
        const n = R(g)
        for (let i = 0; i < SEG; i++) {
          const y = MT + i * 2, lit = i < n
          s.rect(MX, y, 9, 1, lit ? (i >= 18 ? P.red : i >= 9 ? P.gold : P.teal) : OFF)
        }
        for (const [d, name] of [[0, '0'], [12, '12'], [24, '24']]) s.text(MX + 11, clamp(MT + d * 2 - 2, MT, MT + SEG * 2 - 6), name, P.dim)
        hist.copyWithin(0, 1); hist[HN - 1] = g
        s.dither(HX, MT, HN, SEG * 2 - 1, P.a0, 0.25)
        s.rect(HX, MT - 1, HN, 1, P.dim)
        for (let i = 0; i < HN; i++) { const v = R(hist[i] * 2); if (v > 0) { s.dither(HX + i, MT, 1, v, P.teal, 0.5); s.px(HX + i, MT + v - 1, P.teal) } }
        const det = h.get('mode') > 0.5 ? 'RMS' : 'PEAK'
        s.text(MX, PB + 3, 'DET', P.dim); s.text(s.w - 1 - s.textW(det), PB + 3, det, P.ink)
        k.status(g > 0.05 ? '-' + g.toFixed(1) + ' DB' : h.powered ? 'IDLE' : 'OFF')
      }, 20)
    },
  } },
}
`;export{e as default};
