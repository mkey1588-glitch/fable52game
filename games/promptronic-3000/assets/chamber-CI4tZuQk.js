const n=`// CHAMBER — hi-density stereo hall reverb in the Lexicon lineage, now with a winamp-style SVGA look.
const BASE = 44100
const DIF = [113, 191, 283, 421, 613, 821]
const LAP1 = 673, LAP2 = 1187, LDEL = 3721
const RAP1 = 751, RAP2 = 1223, RDEL = 4219
const TAPS_L = [
  ['rD',   213], ['rD',  1097], ['rD',  1927], ['rD',  3041],
  ['rA2',  487], ['rA2',  912], ['rA1',  324],
  ['lD',   331], ['lD',  1409], ['lD',  2617],
  ['lA2',  643], ['lA1',  220],
]
const TAPS_R = [
  ['lD',   353], ['lD',  1327], ['lD',  2521], ['lD',  3453],
  ['lA2',  623], ['lA2', 1056], ['lA1',  412],
  ['rD',   283], ['rD',  1621], ['rD',  2819],
  ['rA2',  731], ['rA1',  280],
]
export default {
  id: 'chamber',
  name: 'CHAMBER',
  category: 'effect',
  description: 'Lexicon-inspired hi-density stereo hall. Six-stage input diffusion, dual-nested modulated allpasses in a figure-eight tank, twelve output taps per channel. Smoother and denser than AETHER — long marble tails, no audible loop structure. SVGA look shows the decay tail with early reflections, modulation wobble and live level meter.',
  hp: 12,
  material: 'graphite',
  accent: '#e8c266',
  poly: false,
  version: '1.1.0',
  author: 'hronir',
  inputs: [
    { id: 'l', name: 'IN L' },
    { id: 'r', name: 'IN R', default: NaN },
    { id: 'decay', name: 'RT·CV', kind: 'cv', default: 0 },
    { id: 'frz', name: 'FREEZE', kind: 'gate', default: 0 },
  ],
  outputs: [
    { id: 'l', name: 'OUT L' },
    { id: 'r', name: 'OUT R' },
  ],
  params: [
    { id: 'size', name: 'SIZE', min: 0.3, max: 2, default: 1, curve: 'exp', size: 'l' },
    { id: 'decay', name: 'RT60', min: 0.3, max: 60, default: 3.2, curve: 'exp', unit: 's', size: 'l' },
    { id: 'pre', name: 'PRE', min: 0, max: 0.25, default: 0.015, unit: 's' },
    { id: 'damp', name: 'DAMP', min: 1000, max: 18000, default: 8500, curve: 'exp', unit: 'Hz' },
    { id: 'lowcut', name: 'LO CUT', min: 20, max: 500, default: 60, curve: 'exp', unit: 'Hz' },
    { id: 'diff', name: 'DIFFUSE', min: 0, max: 1, default: 0.85 },
    { id: 'mod', name: 'MOD', min: 0, max: 1, default: 0.3 },
    { id: 'width', name: 'WIDTH', min: 0, max: 1.5, default: 1 },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 0.3 },
    { id: 'freeze', name: 'FREEZE', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
  ],
  displays: [{ id: 'tail', type: 'meter', source: 'level' }],
  publish: ['level'],
  live: { decay: 'rt' },
  init(sr) {
    const k = sr / BASE
    const line = n => { let z = 1; while (z < n) z <<= 1; return { b: new Float32Array(z), m: z - 1, w: 0 } }
    const dif = []
    for (let n = 0; n < 6; n++) dif.push(line(DIF[n] * k * 2.1 + 32))
    const L = {
      dif,
      lA1: line(LAP1 * k * 2.1 + 64),
      lA2: line(LAP2 * k * 2.1 + 64),
      lD:  line(LDEL * k * 2.1 + 32),
      rA1: line(RAP1 * k * 2.1 + 64),
      rA2: line(RAP2 * k * 2.1 + 64),
      rD:  line(RDEL * k * 2.1 + 32),
    }
    const makeTaps = list => list.map(([name, d], i) => ({ line: L[name], d, sign: i % 2 === 0 ? 1 : -1 }))
    return {
      sr, k, L,
      pre: line(sr * 0.26),
      tapsL: makeTaps(TAPS_L),
      tapsR: makeTaps(TAPS_R),
      lfo1: 0, lfo2: 0.73, lfo3: 1.47, lfo4: 2.21,
      lfoR1: 0.47, lfoR2: 0.89,
      bw: 0,
      lpL: 0, lpR: 0, hpL: 0, hpR: 0,
      fbL: 0, fbR: 0,
      level: 0, dn: 1e-20,
      rt: 3.2,
    }
  },
  rd(L, d)  { return L.b[(L.w - d) & L.m] },
  wr(L, x)  { L.b[L.w] = x; L.w = (L.w + 1) & L.m },
  rdh(L, d) {
    const i = Math.floor(d), f = d - i, b = L.b, m = L.m, w = L.w
    const y0 = b[(w - i + 1) & m], y1 = b[(w - i) & m]
    const y2 = b[(w - i - 1) & m], y3 = b[(w - i - 2) & m]
    const c1 = 0.5 * (y2 - y0)
    const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3
    const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2)
    return ((c3 * f + c2) * f + c1) * f + y1
  },
  ap(L, x, d, g) {
    const v = L.b[(L.w - d) & L.m]
    const u = x + g * v
    L.b[L.w] = u; L.w = (L.w + 1) & L.m
    return v - g * u
  },
  apMod(L, x, d, g) {
    const v = this.rdh(L, d)
    const u = x + g * v
    L.b[L.w] = u; L.w = (L.w + 1) & L.m
    return v - g * u
  },
  tick(i, o, p, s) {
    const L = s.L, sr = s.sr
    const inL = i[0]
    const inR = i[1] !== i[1] ? i[0] : i[1]
    const size = p[0], sz = s.k * size
    const frozen = p[9] > 0.5 || i[3] > 1

    const rt = p[1] * Math.pow(2, i[2] * 0.2)
    s.rt = rt
    const loopT = ((LDEL + RDEL) * 2 * size) / BASE
    let decay = frozen ? 1 : Math.pow(10, -3 * loopT / rt)
    if (decay > 0.9997 && !frozen) decay = 0.9997

    const diff = p[5]
    const g1 = 0.68 * diff, g2 = 0.72 * diff

    this.wr(s.pre, frozen ? 0 : (inL + inR) * 0.08)
    let x = this.rd(s.pre, Math.max(1, Math.round(p[2] * sr)))
    const bwHz = p[3] * 1.5 < sr * 0.45 ? p[3] * 1.5 : sr * 0.45
    const bwCoef = 1 - Math.exp(-6.283185307 * bwHz / sr)
    s.bw += bwCoef * (x - s.bw)
    x = s.bw

    x = this.ap(L.dif[0], x, Math.round(DIF[0] * sz), 0.65 * diff)
    x = this.ap(L.dif[1], x, Math.round(DIF[1] * sz), 0.68 * diff)
    x = this.ap(L.dif[2], x, Math.round(DIF[2] * sz), 0.72 * diff)
    x = this.ap(L.dif[3], x, Math.round(DIF[3] * sz), 0.75 * diff)
    x = this.ap(L.dif[4], x, Math.round(DIF[4] * sz), 0.78 * diff)
    x = this.ap(L.dif[5], x, Math.round(DIF[5] * sz), 0.80 * diff)

    const twoPi = 6.283185307
    s.lfo1  += twoPi * 0.73 / sr; if (s.lfo1  > twoPi) s.lfo1  -= twoPi
    s.lfo2  += twoPi * 0.51 / sr; if (s.lfo2  > twoPi) s.lfo2  -= twoPi
    s.lfo3  += twoPi * 0.89 / sr; if (s.lfo3  > twoPi) s.lfo3  -= twoPi
    s.lfo4  += twoPi * 0.67 / sr; if (s.lfo4  > twoPi) s.lfo4  -= twoPi
    s.lfoR1 += twoPi * 1.13 / sr; if (s.lfoR1 > twoPi) s.lfoR1 -= twoPi
    s.lfoR2 += twoPi * 0.41 / sr; if (s.lfoR2 > twoPi) s.lfoR2 -= twoPi
    const modDepth = p[6] * 14 * s.k
    const mL1 = modDepth * Math.sin(s.lfo1)
    const mL2 = modDepth * Math.sin(s.lfo2)
    const mR1 = modDepth * Math.sin(s.lfo3)
    const mR2 = modDepth * Math.sin(s.lfo4)

    const dampCoef = 1 - Math.exp(-twoPi * p[3] / sr)
    const lowCoef  = 1 - Math.exp(-twoPi * p[4] / sr)
    s.dn = -s.dn

    let l = x + s.fbR * decay + s.dn
    l = this.apMod(L.lA1, l, LAP1 * sz + mL1, g1)
    l = this.apMod(L.lA2, l, LAP2 * sz + mL2, g2)
    this.wr(L.lD, l)
    l = this.rd(L.lD, Math.round(LDEL * sz))
    s.lpL += dampCoef * (l - s.lpL)
    s.hpL += lowCoef * (s.lpL - s.hpL)
    l = (s.lpL - s.hpL) * decay

    let r = x + s.fbL * decay + s.dn
    r = this.apMod(L.rA1, r, RAP1 * sz + mR1, g1)
    r = this.apMod(L.rA2, r, RAP2 * sz + mR2, g2)
    this.wr(L.rD, r)
    r = this.rd(L.rD, Math.round(RDEL * sz))
    s.lpR += dampCoef * (r - s.lpR)
    s.hpR += lowCoef * (s.lpR - s.hpR)
    r = (s.lpR - s.hpR) * decay

    s.fbL = l; s.fbR = r

    let yl = 0, yr = 0
    const tL = s.tapsL, tR = s.tapsR
    for (let k = 0; k < 12; k++) {
      const t = tL[k]
      yl += t.sign * this.rd(t.line, Math.round(t.d * sz))
    }
    for (let k = 0; k < 12; k++) {
      const t = tR[k]
      yr += t.sign * this.rd(t.line, Math.round(t.d * sz))
    }
    yl *= 4; yr *= 4

    const mid = (yl + yr) * 0.5
    const side = (yl - yr) * 0.5 * p[7]
    yl = 5 * Math.tanh((mid + side) * 0.15)
    yr = 5 * Math.tanh((mid - side) * 0.15)

    const a = (yl < 0 ? -yl : yl) + (yr < 0 ? -yr : yr)
    const target = a * 0.05
    s.level = target > s.level ? target : s.level * 0.9997

    o[0] = inL * (1 - p[8]) + yl * p[8]
    o[1] = inR * (1 - p[8]) + yr * p[8]
  },

  // SVGA: a reverb-tail telescope. Vertical spikes on the left are the early reflections
  // (density tracks DIFFUSE); the curve is the RT60 decay, dulling in high-end with DAMP,
  // wobbling with MOD. FREEZE pins it flat and glows gold. Live level meter top-right.
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal
      k.frame({ sub: 'HALL·960 ▸ LEXICOGRAPHIC TAIL · 12 TAPS' })
      const s = k.screen(8, 28, 224, 110) // ~112 × 55 logical

      k.slider('size',   8, 144, 100, { label: 'SIZE',    format: v => v.toFixed(2) + '×' })
      k.slider('decay',  124, 144, 100, { label: 'RT60',    format: v => v < 10 ? v.toFixed(2) + ' S' : v.toFixed(1) + ' S' })
      k.slider('pre',    8, 170, 100, { label: 'PRE',     format: v => (v * 1000).toFixed(0) + ' MS' })
      k.slider('damp',   124, 170, 100, { label: 'DAMP',    format: v => v >= 1000 ? (v / 1000).toFixed(1) + ' K' : v.toFixed(0) })
      k.slider('lowcut', 8, 196, 100, { label: 'LO CUT',  format: v => v.toFixed(0) + ' HZ' })
      k.slider('diff',   124, 196, 100, { label: 'DIFFUSE', format: v => (v * 100).toFixed(0) + '%' })
      k.slider('mod',    8, 222, 100, { label: 'MOD',     format: v => (v * 100).toFixed(0) + '%' })
      k.slider('width',  124, 222, 100, { label: 'WIDTH',   format: v => (v * 100).toFixed(0) + '%' })
      k.slider('mix',    8, 248, 100, { label: 'MIX',     format: v => (v * 100).toFixed(0) + '%' })
      k.stepper('freeze', 124, 248, 100, { label: 'FREEZE', wrap: true, format: v => v > 0.5 ? '◼ HELD' : '○ RUN' })

      k.bay(6, 278, 228, 76)
      k.jackRow([['l', 'in'], ['r', 'in'], ['decay', 'in'], ['frz', 'in']], 6, 294, 228)
      k.jackRow([['l', 'out'], ['r', 'out']], 6, 330, 228)

      let level = 0, lastFrame = 0
      h.on('frame', d => { if (typeof d.level === 'number') level = d.level; lastFrame = performance.now() })

      k.tick(t => {
        const live = h.powered && performance.now() - lastFrame < 500
        s.clear(P.void)

        const decay = h.live('decay'), size = h.get('size'), damp = h.get('damp'), mod = h.get('mod')
        const diff = h.get('diff'), mix = h.get('mix')
        const frozen = h.get('freeze') > 0.5

        const W = s.w, H = s.h
        const baseY = H - 10

        // dotted ground line
        for (let x = 0; x < W; x += 2) s.px(x, baseY, P.a0)
        // tick marks every ~10 logical px
        for (let x = 10; x < W; x += 10) s.px(x, baseY - 1, P.dim)

        // early reflections — spikes in the first ~20% of width, count tracks DIFFUSE
        const erEnd = Math.round(W * 0.22)
        const erCount = Math.max(3, Math.round(diff * 14))
        for (let i = 0; i < erCount; i++) {
          const x = Math.round(3 + (erEnd - 6) * i / Math.max(1, erCount - 1))
          const dropoff = 1 - i / erCount * 0.65
          const yT = Math.round(baseY - 14 * dropoff)
          s.rect(x, yT, 1, baseY - yT, frozen ? P.gold : P.teal)
        }
        // separator between ER and tail
        for (let y = baseY - 14; y < baseY; y += 2) s.px(erEnd + 2, y, P.a1)

        // Main tail — exponential RT60 decay, mapped: full width = decay * 0.7 s
        const tailStart = erEnd + 4
        const tMax = Math.max(0.3, decay * 0.7)
        for (let x = tailStart; x < W - 1; x++) {
          const rel = (x - tailStart) / (W - tailStart - 1)
          const timeT = rel * tMax
          const envLin = frozen ? 0.9 : Math.pow(10, -3 * timeT / Math.max(0.1, decay))
          const dampEnv = 0.25 + 0.75 * (damp / 18000) * (1 - rel * 0.3)
          const lvl = envLin * dampEnv
          const y = Math.round(baseY - lvl * (H - 16))
          if (lvl > 0.012) {
            const c = frozen ? P.gold : rel < 0.3 ? P.ink : rel < 0.6 ? P.teal : P.dim
            s.px(x, y, c)
            for (let yy = y + 2; yy < baseY; yy += 3) s.px(x, yy, P.a0)
          }
        }

        // MOD wobble sketched above the main curve
        if (mod > 0.04 && !frozen) {
          for (let x = tailStart; x < W - 1; x++) {
            const rel = (x - tailStart) / (W - tailStart - 1)
            const envLin = Math.exp(-rel * 3.5)
            if (envLin < 0.04) continue
            const wobble = Math.sin(x * 0.42 + t * 2.3) * mod * 3
            const y = Math.round(baseY - envLin * (H - 16) + wobble)
            if (y > 2 && y < baseY - 1) s.px(x, y, P.a3)
          }
        }

        // level meter top-right
        if (live) {
          const meterW = 30, meterX = W - meterW - 2, meterY = 2
          s.box(meterX - 1, meterY - 1, meterW + 2, 4, P.a1)
          const fill = Math.round(Math.min(1, level * 2) * meterW)
          s.rect(meterX, meterY, fill, 2, level > 0.8 ? P.red : level > 0.6 ? P.gold : P.teal)
          s.text(meterX - 14, meterY, 'LVL', P.dim)
        }

        // status
        s.text(1, 1, frozen ? 'FREEZE' : 'TANK', frozen ? P.gold : live ? P.lime : P.dim)
        s.text(1, baseY + 3, 'RT60 ' + (decay < 10 ? decay.toFixed(1) : decay.toFixed(0)) + 'S', P.dim)
        const sTxt = size.toFixed(2) + '×'
        s.text(W - 1 - s.textW(sTxt), baseY + 3, sTxt, P.dim)

        k.status(live ? (frozen ? 'HELD' : 'RT60 ' + decay.toFixed(1) + 'S') : 'IDLE')
      }, 20)
    },
  } },

  css: \`
    --panel: linear-gradient(170deg, #1a1c20 0%, #0f1013 48%, #060708 100%);
    --ink: #d8d4c0;
    --accent: #e8c266;
    --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 36% 28%, #a6a292 0%, #45413a 55%, #050505 100%);
    --knob-dot: #e8c266;
    --jack: #050505; --jack-ring: #45413a66;
    background-image:
      repeating-linear-gradient(0deg, #ffffff07 0 1px, transparent 1px 3px),
      radial-gradient(60% 30% at 85% 115%, #e8c2661a, transparent 70%),
      radial-gradient(40% 20% at 15% -10%, #ffffff10, transparent 72%),
      var(--panel);
    & .mod-head { padding-bottom: 4px; }
    & .mod-name {
      color: #f0e8cc;
      text-shadow: 0 1px 0 #000, 0 0 12px #e8c26655;
      font-size: 14px; letter-spacing: .5em; padding-left: .5em;
    }
    & .mod-sub { color: #988c68; font-size: 8px; opacity: .8; }
    & .mod-head::after {
      content: 'HALL·960 ── LEXICOGRAPHIC TAIL · DENSITY 12';
      display: block;
      font: 6px 'Silkscreen', monospace;
      letter-spacing: .22em;
      color: #e8c266;
      opacity: .7;
      margin-top: 5px;
    }
    & .ctl-label { color: #988c68; font-weight: 600; letter-spacing: .2em; }
    & .ctl-value { color: #f0e8cc; opacity: .88; }
    & .disp-meter {
      background: linear-gradient(180deg, #060708, #0f1013);
      border: 1px solid #45413a;
      height: 7px;
      border-radius: 1px;
      box-shadow: inset 0 1px 3px #000c;
    }
    & .disp-meter .fill {
      background: linear-gradient(90deg, #8a7640 0%, #e8c266 60%, #ffe0a0 100%);
      box-shadow: 0 0 7px #e8c26688;
    }
  \`,
}
`;export{n as default};
