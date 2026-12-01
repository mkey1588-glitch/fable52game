const n=`const BUF = 4096

export default {
  id: 'pluck',
  art: '/skins/pluck.webp',
  name: 'PLUCK',
  category: 'source',
  hp: 12,
  poly: true,
  version: '1.0.0',
  author: 'hronir',
  description: 'Karplus-Strong plucked string voice. Trigger PLUCK, V/OCT sets the fundamental; damping shapes decay, brightness tones the attack, position gives it a hollow body.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch', default: 0 },
    { id: 'pluck', name: 'PLUCK', kind: 'trig', default: 0 },
    { id: 'dampcv', name: 'DAMP', kind: 'cv', default: 0 },
  ],
  outputs: [
    { id: 'out', name: 'OUT' },
  ],
  params: [
    { id: 'tune', name: 'TUNE', min: -2, max: 2, default: 0, unit: 'oct', size: 'l' },
    { id: 'fine', name: 'FINE', min: -1, max: 1, default: 0, unit: 'st' },
    { id: 'damp', name: 'DAMP', min: 0, max: 1, default: 0.4, size: 'l' },
    { id: 'bright', name: 'BRIGHT', min: 0, max: 1, default: 0.7 },
    { id: 'pos', name: 'POS', min: 0.02, max: 0.5, default: 0.18 },
    { id: 'level', name: 'LEVEL', min: 0, max: 1, default: 0.9 },
  ],
  displays: [{ id: 'env', type: 'meter', source: 'env' }],
  publish: ['env'],
  live: { tune: 'to', damp: 'dl' },
  init(sr) {
    return {
      sr, to: 0, dl: 0.4,
      buf: new Float64Array(BUF),
      exBuf: new Float64Array(BUF),
      wi: 0,
      exWi: 0,
      lastPluck: 0,
      excite: 240,
      exLen: 240,
      exBright: 0,
      lp: 0,
      dc: 0,
      dcX: 0,
      rng: 0x1234abcd,
      env: 0,
      cf: 0, ca: 0, lpd: 0,
    }
  },
  tick(i, o, p, s) {
    const to = i[0] + p[0]
    s.to = to // TUNE after V/OCT, for the display
    const pitch = to + p[1] / 12
    const freq = 261.6256 * Math.pow(2, pitch)
    let damp = p[2] + i[2] * 0.1
    if (damp < 0) damp = 0
    else if (damp > 1) damp = 1
    s.dl = damp
    const lpA = 1 - damp * 0.78
    // the loop is the delay line plus the damping filter: subtract the filter's phase delay at the fundamental so the
    // string stays in tune (otherwise it goes flat with pitch and with DAMP: -33 cents at C7)
    if (freq !== s.cf || lpA !== s.ca) {
      s.cf = freq; s.ca = lpA
      const w = 6.283185307179586 * (freq > 20 ? freq : 20) / s.sr, b = 1 - lpA
      s.lpd = Math.atan2(b * Math.sin(w), 1 - b * Math.cos(w)) / w
    }
    let L = s.sr / (freq > 20 ? freq : 20) - s.lpd
    if (L > BUF - 4) L = BUF - 4
    if (L < 4) L = 4
    const Li = L | 0
    const Lf = L - Li

    // pluck trigger: arm an excitation burst equal to one period
    if (i[1] > 1 && s.lastPluck <= 1) {
      s.excite = Li
      s.exLen = Li
      s.exBright = 0
    }
    s.lastPluck = i[1]

    // excitation: brightness-filtered noise through a position comb
    let x = 0
    if (s.excite > 0) {
      s.rng = (Math.imul(s.rng, 1664525) + 1013904223) | 0
      const r = s.rng / 2147483648
      const a = 0.04 + 0.96 * p[3]
      s.exBright += a * (r - s.exBright)
      const n = s.exBright
      let posS = (p[4] * s.exLen) | 0
      if (posS < 1) posS = 1
      let cr = s.exWi - posS
      if (cr < 0) cr += BUF
      x = n - s.exBuf[cr] * 0.5
      s.exBuf[s.exWi] = n
      s.exWi = s.exWi + 1
      if (s.exWi >= BUF) s.exWi = 0
      s.excite--
    }

    // delay-line read with linear fractional interpolation
    let ri = s.wi - Li
    if (ri < 0) ri += BUF
    let ri1 = ri - 1
    if (ri1 < 0) ri1 += BUF
    const y0 = s.buf[ri]
    const y1 = s.buf[ri1]
    const read = y0 + (y1 - y0) * Lf

    // feedback: tunable one-pole damping + mild loss
    s.lp += lpA * (read - s.lp)
    const loss = 0.9996 - damp * 0.0045
    const fb = s.lp * loss

    s.buf[s.wi] = x + fb
    s.wi = s.wi + 1
    if (s.wi >= BUF) s.wi = 0

    // DC block + soft saturation
    const d = read - s.dcX + 0.995 * s.dc
    s.dc = d
    s.dcX = read
    const out = Math.tanh(d * p[5] * 1.4)
    const a2 = out < 0 ? -out : out
    s.env += 0.002 * (a2 - s.env)
    o[0] = out * 5
  },
  css: \`
    --panel: linear-gradient(170deg, #a97548 0%, #7a4a24 48%, #4e2f12 100%);
    --ink: #f6e6c6; --accent: #efbf7c; --font: 'Syne', sans-serif;
    --knob: #26140a;
    --knob-cap: radial-gradient(circle at 36% 28%, #e5c08a 0%, #a3703d 45%, #4a2a10 100%);
    --knob-dot: #f6e6c6; --jack: #140a04; --jack-ring: #c89968;
    --fader-track: #2b170a; --fader-cap: #d4a574; --label-size: 10px;
    background-image:
      repeating-linear-gradient(92deg, transparent 0 38px, #00000018 38px 39px, transparent 39px 86px, #00000026 86px 87px, transparent 87px 150px, #00000012 150px 151px),
      radial-gradient(ellipse at 25% 20%, #f3c88a33, transparent 55%),
      radial-gradient(ellipse at 75% 90%, #2a150722, transparent 60%),
      linear-gradient(170deg, #a97548 0%, #7a4a24 48%, #4e2f12 100%);
    box-shadow: inset 0 0 0 2px #f3c88a30, inset 0 0 24px #0007, 0 12px 30px #0009;
    & .mod-head { border-bottom: 2px solid #efbf7c; text-shadow: 0 1px 0 #0008; }
    & .mod-name { letter-spacing: .42em; font-weight: 700; color: #f6e6c6; }
    & .mod-name::before { content: '╱ '; color: #efbf7c; }
    & .mod-name::after  { content: ' ╲'; color: #efbf7c; }
    & .mod-sub { color: #f6e6c699; letter-spacing: .22em; }
    & .mod-displays { padding: 4px 10px; }
    & .disp-meter { width: 100%; height: 6px; border-radius: 3px; background: #26140a; box-shadow: inset 0 1px 2px #000a, 0 0 0 1px #f3c88a22; }
    & .disp-meter .fill { background: linear-gradient(90deg, #efbf7c, #ff8a2a 60%, #ffe4a8); box-shadow: 0 0 10px #ff8a2a; }
    & .mod-params { gap: 14px 8px; padding: 10px 6px; }
    & .ctl-knob .knob { box-shadow: 0 0 0 3px #2b170a, 0 0 0 4px #f3c88a55, 0 6px 10px #000a, inset 0 2px 3px #0006; }
    & .ctl-knob.size-l .knob { box-shadow: 0 0 0 4px #2b170a, 0 0 0 6px #f3c88a66, 0 8px 14px #000a, inset 0 2px 4px #0007; }
    & .ctl-label { letter-spacing: .22em; color: #f6e6c6cc; text-shadow: 0 1px 0 #0008; }
    & .ctl-value { color: #efbf7c; font-family: 'JetBrains Mono', monospace; }
    & .jack-group { background: #140a04; border-radius: 6px; padding: 6px 4px; box-shadow: inset 0 0 0 1px #f3c88a22, inset 0 2px 6px #000a; }
    & .jack-group.outs { background: #efbf7c; box-shadow: inset 0 0 0 1px #0008, inset 0 2px 6px #0006; }
    & .jack-group.outs .jack-label { color: #2b170a; text-shadow: none; }
    & .jack-label { color: #f6e6c6cc; letter-spacing: .18em; }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#efbf7c',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round, TAU = Math.PI * 2
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id)
      k.frame({ sub: 'STRING' })
      const s = k.screen(8, 30, W - 16, 108) // 110 × 52 logical: the string
      const e = k.screen(8, 142, W - 16, 60) // 110 × 28 logical: its partials
      const cw = (W - 24) / 2, c2 = 16 + cw
      const pct = v => R(v * 100) + '%', sgn = v => (v > 0 ? '+' : '')
      k.slider('tune', 8, 208, cw, { label: 'TUNE', bipolar: true, format: v => sgn(v) + v.toFixed(2) + ' OCT' })
      k.slider('fine', c2, 208, cw, { label: 'FINE', bipolar: true, format: v => sgn(R(v * 100)) + R(v * 100) + ' CT' })
      k.slider('damp', 8, 242, cw, { label: 'DAMP', format: pct })
      k.slider('bright', c2, 242, cw, { label: 'BRIGHT', format: pct })
      k.slider('pos', 8, 276, cw, { label: 'POS', format: pct })
      k.slider('level', c2, 276, cw, { label: 'LEVEL', format: pct })
      k.bay(6, 314, W - 12, 80)
      k.jackRow([['voct', 'in'], ['pluck', 'in'], ['dampcv', 'in']], 6, 332, W - 12)
      k.jackRow([['out', 'out']], 6, 370, W - 12)

      // ---- the loop from tick(), per partial: how hard the pluck excites it and how fast the damping filter eats it
      const NH = 16, shp = new Float32Array(NH), exc = new Float32Array(NH), rate = new Float32Array(NH), dec = new Float32Array(NH)
      const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      const one = (a, w) => a / Math.sqrt(1 - 2 * (1 - a) * Math.cos(w) + (1 - a) * (1 - a))
      let f0 = 261.6, t60 = 1, excMax = 1
      const model = () => {
        const sr = h.sampleRate || 48000, damp = h.live('damp'), pos = G('pos') // the string as the CVs have it
        const aB = 0.04 + 0.96 * G('bright'), aD = 1 - damp * 0.78, loss = 0.9996 - damp * 0.0045
        f0 = 261.6256 * Math.pow(2, h.live('tune') + G('fine') / 12); excMax = 1e-9
        for (let n = 1; n <= NH; n++) {
          const w = TAU * f0 * n / sr
          if (w >= Math.PI) { shp[n - 1] = exc[n - 1] = 0; rate[n - 1] = 999; continue }
          const b = one(aB, w)
          exc[n - 1] = Math.sqrt(1.25 - Math.cos(TAU * n * pos)) * b
          shp[n - 1] = Math.sin(Math.PI * n * pos) / (n * n) * (0.35 + 0.65 * b)
          rate[n - 1] = -Math.log(loss * one(aD, w)) * f0
          if (exc[n - 1] > excMax) excMax = exc[n - 1]
        }
        t60 = 6.908 / rate[0]
      }
      const fS = v => v < 1 ? R(v * 1000) + 'MS' : v < 10 ? v.toFixed(1) + 'S' : R(v) + 'S'

      // ---- live feedback: the published envelope of voice 1; without the engine the string is plucked for show
      let env = 0, lastFrame = -1e9, tNow = 0, tOn = 0, sim = false
      h.on('frame', d => {
        if (typeof d.env !== 'number') return
        if (d.env > env * 1.4 + 0.01) { tOn = tNow; sim = false }
        env = d.env; lastFrame = performance.now()
      })

      // ---- gestures. String: drag the pick along it = POS (letting go plucks it on screen; the sound needs a trigger at PLUCK).
      //      Partials: drag up/down = DAMP, sideways = BRIGHT.
      const X0 = 6, X1 = 103, Y0 = 27, AMP = 13, SL = X1 - X0
      let grab = false, axis = 0, eg = false, x0 = 0, y0 = 0, d0 = 0, b0 = 0
      const setPos = x => h.set('pos', clamp((x - X0) / SL, 0.02, 0.5))
      s.on({
        cursor: 'ew-resize', fine: true, // the pick follows the pointer; ⇧ / ⌘ slow it ×0.1 / ×0.01
        down(x) { grab = true; setPos(x) },
        move(x) { setPos(x) },
        up() { grab = false; h.set('pos', G('pos'), true); tOn = tNow; sim = true },
        dbl() { h.set('pos', h.param('pos').default, true) },
      })
      e.on({
        cursor: 'move', fine: true, // ⇧ ×0.1 / ⌘ ×0.01
        down(x, y) { eg = true; axis = 0; x0 = x; y0 = y; d0 = G('damp'); b0 = G('bright') },
        move(x, y, ev) {
          const f = 1, dx = x - x0, dy = y - y0
          if (!axis && Math.hypot(dx, dy) > 2) axis = Math.abs(dy) >= Math.abs(dx) ? 1 : 2
          if (axis === 1) h.set('damp', clamp(d0 + dy / 22 * f, 0, 1))
          else if (axis === 2) h.set('bright', clamp(b0 + dx / 60 * f, 0, 1))
        },
        up() { eg = false; if (axis) h.set(axis === 1 ? 'damp' : 'bright', G(axis === 1 ? 'damp' : 'bright'), true); axis = 0 },
        dbl() { for (const id of ['damp', 'bright']) h.set(id, h.param(id).default, true) },
      })

      const pts = []
      k.tick(t => {
        tNow = t; model()
        const live = h.powered && performance.now() - lastFrame < 300
        if (!live && !sim && t - tOn > clamp(t60 * 0.8 + 0.6, 1.8, 5)) tOn = t // engine off: pluck again
        const age = Math.max(0, t - tOn), pos = G('pos'), model_ = !live || sim
        let sum0 = 0, sum = 0
        for (let n = 0; n < NH; n++) { dec[n] = Math.exp(-rate[n] * age); const a = Math.abs(shp[n]); sum0 += a; sum += a * dec[n] }
        const rel = sum / (sum0 || 1) // how much of the pluck is left, by the model
        if (sim && rel < 0.02) sim = false
        // overall swing 0…1: the model's own decay, or the real envelope when the engine runs
        const swing = model_ ? rel * Math.min(1, G('level') * 1.1) : clamp(env * 3, 0, 1)
        const gain = model_ ? Math.min(1, G('level') * 1.1) : swing / Math.max(rel, 1e-3)

        // ---- the string
        s.clear(P.void)
        s.text(1, 1, R(261.6256 * Math.pow(2, G('tune') + G('fine') / 12)) + 'HZ', P.a3)
        const pt = 'POS ' + pct(pos); s.text(s.w - 1 - s.textW(pt), 1, pt, grab ? P.gold : P.dim)
        // soundboard, nodes of the first partials (pluck on a node and that partial is silent)
        s.dither(2, Y0 + 16, s.w - 4, 3, P.a0, 0.5); s.rect(2, Y0 + 15, s.w - 4, 1, P.a1)
        for (const n of [2, 3, 4, 6]) {
          const x = X0 + R(SL / n), on = Math.abs(pos - 1 / n) < 0.012
          s.rect(x, Y0 + 13, 1, 2, on ? P.gold : P.dim); s.text(x - 1, Y0 + 20, String(n), on ? P.gold : P.dim)
        }
        const xp = X0 + R(pos * SL)
        // where the pick pulled it to: the shape it starts from, and its mirror
        for (let x = X0 + 1; x < X1; x += 2) {
          const d = x <= xp ? (x - X0) / Math.max(1, xp - X0) : (X1 - x) / Math.max(1, X1 - xp)
          s.px(x, Y0 - R(d * AMP), P.a1); s.px(x, Y0 + R(d * AMP), P.a0)
        }
        // the string itself: sixteen partials, each decaying at its own rate
        const ph = TAU * 1.7 * age
        let pk = 1e-9
        for (let i = 0; i <= SL; i++) {
          const u = i / SL; let v = 0, v0 = 0
          for (let n = 0; n < NH; n++) { const q = shp[n] * Math.sin(Math.PI * (n + 1) * u); v0 += q; v += q * dec[n] * Math.cos((n + 1) * ph) }
          pts[i] = v; if (Math.abs(v0) > pk) pk = Math.abs(v0)
        }
        const still = swing < 0.03
        for (let i = 0; i <= SL; i++) pts[i] = [X0 + i, Y0 - R(clamp(pts[i] / pk * gain, -1.1, 1.1) * AMP)]
        s.path(pts, still ? P.ink : live && !sim ? P.teal : P.a3)
        // bridges
        for (const x of [X0, X1]) { s.rect(x - 2, Y0 + 1, 5, 14, P.dim); s.rect(x - 1, Y0 - 1, 3, 2, P.ink); s.px(x, Y0 - 2, P.white) }
        // the pick
        const pc = grab ? P.white : P.gold
        for (let y = 13; y < Y0 - 1; y += 2) s.px(xp, y, pc)
        s.rect(xp - 2, 8, 5, 1, pc); s.rect(xp - 1, 9, 3, 1, pc); s.px(xp, 10, pc)

        // ---- partials: outline = what the pluck puts in (POS notches, BRIGHT tilt), solid = what is left of it now
        e.clear(P.void)
        const BASE = 25, EH = 16, lv = g => g <= 1e-4 ? 0 : EH * clamp(1 + 20 * Math.log10(g) / 36, 0, 1)
        for (const d of [12, 24]) { const y = BASE - R(EH * (1 - d / 36)); for (let x = 1; x < e.w; x += 3) e.px(x, y, P.a0) }
        for (let x = 0; x < e.w; x += 2) e.px(x, BASE + 1, P.a1)
        const g2 = model_ ? Math.min(1, G('level') * 1.1) : swing / Math.max(rel, 1e-3)
        for (let n = 0; n < NH; n++) {
          const x = 7 + n * 6, a = exc[n] / excMax, h0 = R(lv(a)), h1 = Math.min(h0, R(lv(a * dec[n] * g2)))
          if (h0 <= 0) continue
          e.dither(x, BASE - h0 + 1, 5, h0, P.a1, 0.5); e.rect(x, BASE - h0 + 1, 5, 1, eg ? P.gold : P.a1)
          if (h1 > 0) { e.rect(x, BASE - h1 + 1, 5, h1, P.a2); e.rect(x, BASE - h1 + 1, 5, 1, live && !sim ? P.teal : P.a3) }
        }
        const lt = eg && axis === 2 ? 'BRIGHT ' + pct(G('bright')) : eg && axis === 1 ? 'DAMP ' + pct(G('damp')) : 'PARTIALS'
        e.text(1, 1, lt, eg && axis ? P.gold : P.dim)
        const rt = 'T60 ' + fS(t60); e.text(e.w - 1 - e.textW(rt), 1, rt, P.ink)

        const m = R(60 + 12 * (G('tune') + G('fine') / 12))
        k.status(NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1))
      }, 20)
    },
  } },
}
`;export{n as default};
