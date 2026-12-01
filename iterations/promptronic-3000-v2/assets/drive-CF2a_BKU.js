const n=`// 15-tap equiripple half-band, 2× ↔ 1×: pass ±0.03 dB to 16 kHz, −49 dB from 32 kHz (odd taps scaled for unity DC)
const HB_RAW = [-0.00951978574381023, 0.0306656237283766, -0.0827494466353008, 0.309851948556637]
const HB_S = 0.25 / HB_RAW.reduce((a, b) => a + b, 0)
const HB0 = HB_RAW[0] * HB_S, HB1 = HB_RAW[1] * HB_S, HB2 = HB_RAW[2] * HB_S, HB3 = HB_RAW[3] * HB_S
export default {
  id: 'drive',
  art: '/skins/drive.webp',
  name: 'DRIVE',
  category: 'effect',
  hp: 7,
  poly: false,
  version: '1.0.0',
  author: 'hronir',
  material: 'graphite',
  accent: '#ff7a1a',
  description: 'Asymmetric tube overdrive. Bass-cut pre-emphasis, 2× oversampled soft clip, DC-coupled, tilt tone. A stompbox in a rack.',
  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'cv', name: 'DRIVE', kind: 'cv', default: 0 },
  ],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'drive', name: 'DRIVE', min: 0, max: 1, default: 0.4, size: 'l' },
    { id: 'bias', name: 'BIAS', min: -0.5, max: 0.5, default: 0.15 },
    { id: 'tone', name: 'TONE', min: -1, max: 1, default: 0 },
    { id: 'level', name: 'LEVEL', min: 0, max: 1.5, default: 1 },
  ],
  displays: [{ id: 'led', type: 'led', source: 'glow' }],
  publish: ['glow'],
  live: { drive: 'dl' },
  init(sr) {
    return {
      sr,
      // Precomputed coefficients — no Math.exp in the hot loop
      bassCoef: 1 - Math.exp(-6.2831853 * 90 / sr),           // 90 Hz pre-clip bass cut
      aaCoef:   1 - Math.exp(-6.2831853 * (sr * 0.44) / (sr * 2)), // 4-pole LPF just under Nyquist/2
      tcoef:    1 - Math.exp(-6.2831853 * 1100 / sr),         // tone pivot
      dcPole:   0.9975,
      // State
      lastPre: 0,
      bassLP:  0,
      aa1: 0, aa2: 0, aa3: 0, aa4: 0,
      dcX: 0, dcY: 0,
      toneLP: 0,
      glow: 0, dl: 0,
      au: 0, aF: 0,
      hk: 0, ha: new Float64Array(4), hb: new Float64Array(8), hm: 0, hx: new Float64Array(8),
    }
  },
  /** log(cosh(x)), overflow-safe */
  lc(x) { const a = x < 0 ? -x : x; return a + Math.log1p(Math.exp(-2 * a)) - 0.6931471805599453 },
  clip(u, kp, kn) { const k = u > 0 ? kp : kn; return Math.tanh(u * k) / k },
  tick(i, o, p, s) {
    // Drive with CV (0..1 after clamp)
    const d0 = p[0] + i[1] * 0.1
    const d = d0 < 0 ? 0 : d0 > 1 ? 1 : d0
    s.dl = d // DRIVE after its CV, for the display
    const gain = 1 + d * 55                        // 1× … 56×

    const inp = i[0] * 0.2                         // ±5 V → ±1 nominal

    // Pre-emphasis: cut sub-bass BEFORE the nonlinearity, keeps the grit tight (not farty)
    s.bassLP += s.bassCoef * (inp - s.bassLP)
    const pre = (inp - s.bassLP) * gain

    const bias = p[1]
    // Asymmetric curve: positive and negative halves have different gain into tanh.
    // That asymmetry is the whole point — it bakes in even-order harmonics (the "warm" ones).
    const kPos = 1.0
    const kNeg = 1.6

    // 2× oversample. Half-band-interpolated midpoint (a linear midpoint let images through), then the real sample, the
    // clipper, the 4-pole LPF that voices the top end, and a half-band decimator (picking every 2nd sample folded
    // everything between 24 and 48 kHz back into the band). Aliasing is the audible difference between a convincing
    // fake tube and a cheap buzzer.
    let y = 0, y0 = 0
    const X = s.hx, m = s.hm = (s.hm + 1) & 7
    X[m] = pre
    const mid = 2 * (HB3 * (X[(m - 3) & 7] + X[(m - 4) & 7]) + HB2 * (X[(m - 2) & 7] + X[(m - 5) & 7]) + HB1 * (X[(m - 1) & 7] + X[(m - 6) & 7]) + HB0 * (X[m] + X[(m - 7) & 7]))
    const cur = X[(m - 3) & 7]
    for (let n = 0; n < 2; n++) {
      const sx = n === 0 ? mid : cur
      const u = sx + bias
      // tanh soft-knee (gain kPos above zero, kNeg below), then peel the bias-induced DC back out so it doesn't thump.
      // Antiderivative anti-aliasing: the clipper's output is its mean over the segment the input swept since the last
      // half-sample, F(u) = log cosh(k·u) / k² — the harmonics that would fold back largely cancel.
      const F = this.lc(u * (u > 0 ? kPos : kNeg)) / (u > 0 ? kPos * kPos : kNeg * kNeg), du = u - s.au
      const c = (du > 1e-6 || du < -1e-6 ? (F - s.aF) / du : this.clip((u + s.au) * 0.5, kPos, kNeg)) - bias * 0.4
      s.au = u; s.aF = F
      s.aa1 += s.aaCoef * (c    - s.aa1)
      s.aa2 += s.aaCoef * (s.aa1 - s.aa2)
      s.aa3 += s.aaCoef * (s.aa2 - s.aa3)
      s.aa4 += s.aaCoef * (s.aa3 - s.aa4)
      if (n === 0) y0 = s.aa4
    }
    {
      const k = s.hk = (s.hk + 1) & 7, A = s.ha, B = s.hb
      A[k & 3] = y0; B[k] = s.aa4
      y = 0.5 * A[(k - 3) & 3] + HB0 * (B[k] + B[(k - 7) & 7]) + HB1 * (B[(k - 1) & 7] + B[(k - 6) & 7]) + HB2 * (B[(k - 2) & 7] + B[(k - 5) & 7]) + HB3 * (B[(k - 3) & 7] + B[(k - 4) & 7])
    }
    s.lastPre = pre

    // DC blocker — asymmetric clipping leaves a bias offset, strip it or everything downstream chokes
    const dc = y - s.dcX + s.dcPole * s.dcY
    s.dcX = y
    s.dcY = dc

    // Tilt tone: swing the balance between lows and highs across the ~1.1 kHz pivot
    s.toneLP += s.tcoef * (dc - s.toneLP)
    const t = p[2]
    const toned = s.toneLP * (1 - t * 0.8) + (dc - s.toneLP) * (1 + t * 0.8)

    const out = toned * p[3] * 5
    const y2 = out < -7.5 ? -7.5 : out > 7.5 ? 7.5 : out
    o[0] = y2

    // LED envelope follower
    const a = y2 < 0 ? -y2 : y2
    const tg = a * 0.22
    const g = tg > 1 ? 1 : tg
    s.glow = g > s.glow ? g : s.glow * 0.9985
    // silence: flush the filter states before they decay into denormals (they would stall there, slow on x86)
    if (a < 1e-12) {
      if (s.glow < 1e-9) s.glow = 0
      if (s.dcY < 1e-15 && s.dcY > -1e-15) s.dcY = 0
      if (s.toneLP < 1e-15 && s.toneLP > -1e-15) s.toneLP = 0
      if (s.bassLP < 1e-15 && s.bassLP > -1e-15) s.bassLP = 0
      if (s.aa4 < 1e-15 && s.aa4 > -1e-15) s.aa1 = s.aa2 = s.aa3 = s.aa4 = 0
    }
  },
  css: \`
    background-image:
      repeating-linear-gradient(0deg, #ffffff08 0 1px, transparent 1px 3px),
      radial-gradient(ellipse at 50% 118%, #ff7a1a22, transparent 60%),
      var(--panel);
    & .mod-head::after {
      content: 'VALVE·GAIN ▸ ASYMMETRIC · 2×OS';
      display: block; margin: 5px 2px 0; padding: 3px 0;
      font: 7px 'Silkscreen'; letter-spacing: .18em; text-align: center;
      color: #ff9a3a; opacity: .72;
      border-top: 1px solid #ffffff10;
      border-bottom: 1px solid #00000040;
    }
    & .mod-displays {
      position: absolute; right: 12px; top: 12px; z-index: 2;
      padding: 4px; border-radius: 50%;
      background: radial-gradient(circle at 50% 50%, #0a0604 0 55%, #1a0e07 90%);
      box-shadow: inset 0 0 4px #000, inset 0 1px 0 #ffffff14;
    }
    & .disp-led .dot {
      width: 10px; height: 10px; border-radius: 50%;
      background: radial-gradient(circle at 35% 28%, #ffffff, #ff7a1a 44%, #4a0e00 95%);
      box-shadow: 0 0 14px #ff7a1acc, 0 0 3px #ffcf99, inset 0 0 2px #ffd4a0;
    }
    & .ctl-label { color: #d4a06a; }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff7a1a',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'VALVE' })
      const s = k.screen(8, 30, W - 16, 166) // 60 × 81 logical
      const sgn = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2)
      k.slider('drive', 8, 202, W - 16, { label: 'DRIVE', format: v => 'X' + (1 + v * 55).toFixed(1) })
      k.slider('bias', 8, 236, 57, { label: 'BIAS', bipolar: true, format: sgn })
      k.slider('tone', W - 65, 236, 57, { label: 'TONE', bipolar: true, format: sgn })
      k.slider('level', 8, 270, 92, { label: 'LEVEL', format: v => R(v * 100) + '%' })
      k.label(108, 271, 'SIG', { size: 8, w: 24, align: 'center' })
      const led = k.led(116, 285, P.a2)
      k.bay(6, 306, W - 12, 88)
      k.jackRow([['in', 'in'], ['cv', 'in']], 6, 326, W - 12)
      k.jackRow([['out', 'out']], 6, 366, W - 12)

      let glow = 0
      h.on('frame', d => { if (typeof d.glow === 'number') glow = d.glow })
      h.on('power', on => { if (!on) glow = 0 })
      // geometry (logical px): transfer plot on top, the test tone through the real DSP below
      const PX = 3, PW = 54, PT = 8, PH = 38, PB = PT + PH, CY = PT + PH / 2, SY = 68, SA = 9, N = PW + 1
      // the shaper exactly as in tick(): asymmetric tanh around the bias, bias DC peeled back out
      const shape = (x, gain, bias) => { const u = x * gain + bias, kk = u > 0 ? 1 : 1.6; return Math.tanh(u * kk) / kk - bias * 0.4 }
      const wave = new Float32Array(N); let key = ''
      const sim = (d, b, tn, lv) => { // a 200 Hz, ±5 V sine through this module's own tick, two periods after it has settled
        const def = h.def, sr = 48000, per = 240, st = def.init(sr), i = [0, 0], o = [0], p = [d, b, tn, lv]
        for (let n = 0; n < per * 12; n++) {
          i[0] = 5 * Math.sin(n / per * 6.2831853); def.tick(i, o, p, st)
          const c = n - per * 10; if (c >= 0 && c % 8 === 0 && c / 8 < N) wave[c / 8] = o[0]
        }
      }
      let grab = false, x0 = 0, y0 = 0, d0 = 0, b0 = 0
      s.on({
        cursor: 'move', fine: true, // ⇧ ×0.1 / ⌘ ×0.01
        down(x, y) { grab = true; x0 = x; y0 = y; d0 = h.get('drive'); b0 = h.get('bias') },
        move(x, y, e) { // up = more drive, sideways = bias, ⇧ fine
          const f = 1
          h.set('drive', clamp(d0 + (y0 - y) / PH * f, 0, 1))
          h.set('bias', clamp(b0 + (x - x0) / PW * f, -0.5, 0.5))
        },
        up() { grab = false; for (const id of ['drive', 'bias']) h.set(id, h.get(id), true) },
        dbl() { for (const id of ['drive', 'bias']) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const d = Math.round(clamp(h.live('drive'), 0, 1) * 200) / 200, b = h.get('bias'), tn = h.get('tone'), lv = h.get('level'), gain = 1 + d * 55 // curve + test tone where the CV has DRIVE (stepped: the tone is re-simulated on change)
        const gs = 1 + h.get('drive') * 55
        const nk = [d, b, tn, lv].join()
        if (nk !== key) { key = nk; try { sim(d, b, tn, lv) } catch { wave.fill(0) } }
        s.clear(P.void)
        // ---- transfer curve: x = input ±5 V, y = plate swing
        s.text(1, 1, 'IN/OUT', P.dim)
        const gt = 'X' + gs.toFixed(gs < 10 ? 1 : 0); s.text(s.w - 1 - s.textW(gt), 1, gt, grab ? P.gold : P.ink)
        s.dither(PX, PT, PW + 1, PH + 1, P.a0, 0.25)
        const X0 = PX + PW / 2, Y = v => R(clamp(CY - v / 1.1 * (PH / 2), PT, PB))
        for (let x = PX; x <= PX + PW; x += 2) s.px(x, CY, P.dim)
        for (let y = PT; y <= PB; y += 2) s.px(X0, y, P.dim)
        for (let i = 0; i <= PW; i += 3) s.px(PX + i, R(CY + PH / 2 - i / PW * PH), P.a1) // unity
        const pts = []
        for (let i = 0; i <= PW; i++) {
          const y = Y(shape((i - PW / 2) / (PW / 2), gain, b)); pts.push([PX + i, y])
          if (y < CY) s.dither(PX + i, y + 1, 1, CY - y, P.a1, 0.5); else if (y > CY) s.dither(PX + i, CY, 1, y - CY, P.a1, 0.5)
        }
        s.path(pts, grab ? P.gold : P.a3)
        // clip rails: the positive half saturates at 1, the negative one earlier (k = 1.6) — that is the even harmonics
        for (let x = PX; x <= PX + PW; x += 4) { s.px(x, Y(1 - b * 0.4), P.red); s.px(x, Y(-0.625 - b * 0.4), P.red) }
        const qy = Y(shape(0, gain, b))
        s.rect(X0 - 2, qy - 2, 5, 5, P.black); s.box(X0 - 2, qy - 2, 5, 5, grab ? P.white : P.gold); s.px(X0, qy, grab ? P.white : P.gold)
        // ---- test tone: dotted sine in, solid trace out
        s.rect(0, PB + 3, s.w, 1, P.a1)
        s.text(1, PB + 6, '200HZ', P.dim)
        for (let x = PX; x <= PX + PW; x += 2) s.px(x, SY, P.a1)
        for (let i = 0; i < N; i++) s.px(PX + i, R(SY - Math.sin(i * 8 / 240 * 6.2831853) * SA), P.dim)
        const tr = []; let clip = false
        for (let i = 0; i < N; i++) { const v = wave[i] / 5; if (Math.abs(v) > 1.45) clip = true; tr.push([PX + i, R(clamp(SY - v * SA, PB + 5, s.h - 1))]) }
        s.path(tr, P.a3)
        if (clip) s.text(s.w - 1 - s.textW('CLIP'), PB + 6, 'CLIP', P.red)
        // live: output envelope as a bar along the bottom edge
        if (h.powered && glow > 0.01) s.rect(0, s.h - 1, R(clamp(glow, 0, 1) * s.w), 1, P.teal)
        led.set(h.powered && glow > 0.05 && (glow > 0.5 || (Math.floor(t * 6) & 1)))
        k.status(gt)
      }, 15)
    },
  } },
}
`;export{n as default};
