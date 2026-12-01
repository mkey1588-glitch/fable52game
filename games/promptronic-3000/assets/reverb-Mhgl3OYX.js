const n=`// AETHER — plate reverb with a full CV bay and a winamp-style SVGA look.
const BASE = 44100
const DIF = [113, 191, 283, 421, 613, 821]
const LAP1 = 571, LAP2 = 983, LDEL = 2857
const RAP1 = 643, RAP2 = 1061, RDEL = 3221
const TAPS_L = [
  ['rD',   213], ['rD',   987], ['rD',  1747], ['rD',  2423],
  ['rA2',  412], ['rA2',  861], ['rA1',  294],
  ['lD',   317], ['lD',  1223], ['lD',  2117],
  ['lA2',  507], ['lA1',  198],
]
const TAPS_R = [
  ['lD',   341], ['lD',  1097], ['lD',  1891], ['lD',  2581],
  ['lA2',  527], ['lA2',  918], ['lA1',  337],
  ['rD',   271], ['rD',  1431], ['rD',  2321],
  ['rA2',  631], ['rA1',  244],
]

export default {
  id: 'reverb',
  name: 'AETHER',
  category: 'effect',
  description: 'Plate reverb with a full CV bay: SIZE, DAMP, MOD and MIX all accept ±5V CV on top of the knob; DECAY and FREEZE kept from the original AETHER. Winamp-style SVGA look with reverb-tail telescope: early-reflection spikes, exponential RT60 decay, MOD wobble, FREEZE glow and live level meter.',
  hp: 14,
  material: 'graphite',
  accent: '#00a9c9',
  poly: false,
  version: '2.1.0',
  author: 'hronir',
  inputs: [
    { id: 'l', name: 'IN L' },
    { id: 'r', name: 'IN R', default: NaN },
    { id: 'decay', name: 'DECAY', kind: 'cv', default: 0 },
    { id: 'freeze', name: 'FREEZE', kind: 'gate', default: 0 },
    { id: 'size', name: 'SIZE', kind: 'cv', default: 0 },
    { id: 'damp', name: 'DAMP', kind: 'cv', default: 0 },
    { id: 'mod', name: 'MOD', kind: 'cv', default: 0 },
    { id: 'mix', name: 'MIX', kind: 'cv', default: 0 },
  ],
  outputs: [
    { id: 'l', name: 'OUT L' },
    { id: 'r', name: 'OUT R' },
  ],
  params: [
    { id: 'size', name: 'SIZE', min: 0.3, max: 2, default: 1, curve: 'exp', size: 'l' },
    { id: 'decay', name: 'DECAY', min: 0.2, max: 60, default: 2.8, curve: 'exp', unit: 's', size: 'l' },
    { id: 'predelay', name: 'PRE', min: 0, max: 0.25, default: 0.02, unit: 's' },
    { id: 'damp', name: 'DAMP', min: 1000, max: 18000, default: 7000, curve: 'exp', unit: 'Hz' },
    { id: 'lowcut', name: 'LO CUT', min: 20, max: 600, default: 80, curve: 'exp', unit: 'Hz' },
    { id: 'diff', name: 'DIFFUSE', min: 0, max: 1, default: 0.8 },
    { id: 'mod', name: 'MOD', min: 0, max: 1, default: 0.35 },
    { id: 'width', name: 'WIDTH', min: 0, max: 1.5, default: 1 },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 0.35 },
    { id: 'freeze', name: 'FREEZE', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
  ],
  displays: [{ id: 'tail', type: 'meter', source: 'level' }],
  publish: ['level'],
  live: { size: 'sz', decay: 'rt', damp: 'dp', mod: 'md', mix: 'mx' },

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
      bw: 0,
      lpL: 0, lpR: 0, hpL: 0, hpR: 0,
      fbL: 0, fbR: 0,
      level: 0, dn: 1e-20,
      sz: 1, rt: 2.8, dp: 7000, md: 0.35, mx: 0.35,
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

    let size = p[0] + i[4] * 0.1
    if (size < 0.3) size = 0.3; else if (size > 2) size = 2
    s.sz = size
    const sz = s.k * size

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

    let dampHz = p[3] * Math.pow(2, i[5] * 0.2)
    if (dampHz < 1000) dampHz = 1000; else if (dampHz > 18000) dampHz = 18000
    s.dp = dampHz

    const bwHz = dampHz * 1.5 < sr * 0.45 ? dampHz * 1.5 : sr * 0.45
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
    s.lfo1 += twoPi * 0.73 / sr; if (s.lfo1 > twoPi) s.lfo1 -= twoPi
    s.lfo2 += twoPi * 0.51 / sr; if (s.lfo2 > twoPi) s.lfo2 -= twoPi
    s.lfo3 += twoPi * 0.89 / sr; if (s.lfo3 > twoPi) s.lfo3 -= twoPi
    s.lfo4 += twoPi * 0.67 / sr; if (s.lfo4 > twoPi) s.lfo4 -= twoPi

    let modAmt = p[6] + i[6] * 0.1
    if (modAmt < 0) modAmt = 0; else if (modAmt > 1) modAmt = 1
    s.md = modAmt

    const modDepth = modAmt * 14 * s.k
    const mL1 = modDepth * Math.sin(s.lfo1)
    const mL2 = modDepth * Math.sin(s.lfo2)
    const mR1 = modDepth * Math.sin(s.lfo3)
    const mR2 = modDepth * Math.sin(s.lfo4)

    const dampCoef = 1 - Math.exp(-twoPi * dampHz / sr)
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

    let mix = p[8] + i[7] * 0.1
    if (mix < 0) mix = 0; else if (mix > 1) mix = 1
    s.mx = mix

    o[0] = inL * (1 - mix) + yl * mix
    o[1] = inR * (1 - mix) + yr * mix
  },

  // SVGA: reverb-tail telescope — ER spikes on the left (density tracks DIFFUSE), exponential
  // RT60 curve, MOD wobble, FREEZE pins it. Live level meter top-right and a CV route lamp per
  // modulated destination (the live field moves when a cable is sweeping it).
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal
      k.frame({ sub: 'PLATE·II ▸ SIZE·DAMP·MOD·MIX CV' })
      const s = k.screen(8, 28, 224, 96) // ~112 × 48 logical

      k.slider('size',   8, 130, 100, { label: 'SIZE',    format: v => v.toFixed(2) + '×' })
      k.slider('decay',  124, 130, 100, { label: 'DECAY',   format: v => v < 10 ? v.toFixed(2) + ' S' : v.toFixed(1) + ' S' })
      k.slider('predelay', 8, 154, 100, { label: 'PRE',   format: v => (v * 1000).toFixed(0) + ' MS' })
      k.slider('damp',   124, 154, 100, { label: 'DAMP',    format: v => v >= 1000 ? (v / 1000).toFixed(1) + ' K' : v.toFixed(0) })
      k.slider('lowcut', 8, 178, 100, { label: 'LO CUT',  format: v => v.toFixed(0) + ' HZ' })
      k.slider('diff',   124, 178, 100, { label: 'DIFFUSE', format: v => (v * 100).toFixed(0) + '%' })
      k.slider('mod',    8, 202, 100, { label: 'MOD',     format: v => (v * 100).toFixed(0) + '%' })
      k.slider('width',  124, 202, 100, { label: 'WIDTH',   format: v => (v * 100).toFixed(0) + '%' })
      k.slider('mix',    8, 226, 100, { label: 'MIX',     format: v => (v * 100).toFixed(0) + '%' })
      k.stepper('freeze', 124, 226, 100, { label: 'FREEZE', wrap: true, format: v => v > 0.5 ? '◼ HELD' : '○ RUN' })

      k.bay(6, 254, 228, 102)
      k.jackRow([['l', 'in'], ['r', 'in'], ['decay', 'in'], ['freeze', 'in']], 6, 270, 228)
      k.jackRow([['size', 'in'], ['damp', 'in'], ['mod', 'in'], ['mix', 'in']], 6, 302, 228)
      k.jackRow([['l', 'out'], ['r', 'out']], 6, 334, 228)

      let level = 0, lastFrame = 0
      h.on('frame', d => { if (typeof d.level === 'number') level = d.level; lastFrame = performance.now() })

      k.tick(t => {
        const live = h.powered && performance.now() - lastFrame < 500
        s.clear(P.void)

        // use live() for CV-tracked destinations, get() for the rest
        const decay = h.live('decay'), size = h.live('size'), damp = h.live('damp'), mod = h.live('mod'), mix = h.live('mix')
        const diff = h.get('diff')
        const frozen = h.get('freeze') > 0.5

        const W = s.w, H = s.h
        const baseY = H - 10

        // dotted ground + ticks
        for (let x = 0; x < W; x += 2) s.px(x, baseY, P.a0)
        for (let x = 10; x < W; x += 10) s.px(x, baseY - 1, P.dim)

        // early reflections
        const erEnd = Math.round(W * 0.22)
        const erCount = Math.max(3, Math.round(diff * 12))
        for (let i = 0; i < erCount; i++) {
          const x = Math.round(3 + (erEnd - 6) * i / Math.max(1, erCount - 1))
          const dropoff = 1 - i / erCount * 0.65
          const yT = Math.round(baseY - 12 * dropoff)
          s.rect(x, yT, 1, baseY - yT, frozen ? P.gold : P.teal)
        }
        for (let y = baseY - 12; y < baseY; y += 2) s.px(erEnd + 2, y, P.a1)

        // tail
        const tailStart = erEnd + 4
        const tMax = Math.max(0.3, decay * 0.7)
        for (let x = tailStart; x < W - 1; x++) {
          const rel = (x - tailStart) / (W - tailStart - 1)
          const timeT = rel * tMax
          const envLin = frozen ? 0.9 : Math.pow(10, -3 * timeT / Math.max(0.1, decay))
          const dampEnv = 0.25 + 0.75 * (damp / 18000) * (1 - rel * 0.3)
          const lvl = envLin * dampEnv
          const y = Math.round(baseY - lvl * (H - 14))
          if (lvl > 0.012) {
            const c = frozen ? P.gold : rel < 0.3 ? P.ink : rel < 0.6 ? P.teal : P.dim
            s.px(x, y, c)
            for (let yy = y + 2; yy < baseY; yy += 3) s.px(x, yy, P.a0)
          }
        }

        // MOD wobble
        if (mod > 0.04 && !frozen) {
          for (let x = tailStart; x < W - 1; x++) {
            const rel = (x - tailStart) / (W - tailStart - 1)
            const envLin = Math.exp(-rel * 3.5)
            if (envLin < 0.04) continue
            const wobble = Math.sin(x * 0.42 + t * 2.3) * mod * 3
            const y = Math.round(baseY - envLin * (H - 14) + wobble)
            if (y > 2 && y < baseY - 1) s.px(x, y, P.a3)
          }
        }

        // CV route lamps (right side) — show which CV destinations have something patched
        const lamps = [
          ['SZ', size, h.get('size')],
          ['DP', damp, h.get('damp')],
          ['MD', mod, h.get('mod')],
          ['MX', mix, h.get('mix')],
        ]
        for (let i = 0; i < 4; i++) {
          const [tag, liveV, setV] = lamps[i]
          const active = Math.abs(liveV - setV) > (tag === 'DP' ? 100 : 0.01)
          const ly = 2 + i * 8
          s.text(W - 22, ly, tag, active ? P.gold : P.dim)
          if (active) s.px(W - 4, ly + 2, P.gold)
        }

        // level meter top-right-of-curve-area
        if (live) {
          const meterW = 28, meterX = W - 50 - meterW, meterY = 2
          s.box(meterX - 1, meterY - 1, meterW + 2, 4, P.a1)
          const fill = Math.round(Math.min(1, level * 2) * meterW)
          s.rect(meterX, meterY, fill, 2, level > 0.8 ? P.red : level > 0.6 ? P.gold : P.teal)
          s.text(meterX - 14, meterY, 'LVL', P.dim)
        }

        s.text(1, 1, frozen ? 'FREEZE' : 'PLATE', frozen ? P.gold : live ? P.lime : P.dim)
        s.text(1, baseY + 3, 'RT ' + (decay < 10 ? decay.toFixed(1) : decay.toFixed(0)) + 'S', P.dim)
        const sTxt = size.toFixed(2) + '×'
        s.text(W - 1 - s.textW(sTxt), baseY + 3, sTxt, P.dim)

        k.status(live ? (frozen ? 'HELD' : 'RT ' + decay.toFixed(1) + 'S') : 'IDLE')
      }, 20)
    },
  } },

  css: \`
    --panel: linear-gradient(170deg, #1a1c20 0%, #0f1013 48%, #060708 100%);
    --ink: #d4ebf2;
    --accent: #00a9c9;
    --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 36% 28%, #a6a8a2 0%, #35393d 55%, #050505 100%);
    --knob-dot: #00a9c9;
    --jack: #050505; --jack-ring: #2a2f3a66;
    background-image:
      repeating-linear-gradient(0deg, #ffffff07 0 1px, transparent 1px 3px),
      radial-gradient(60% 30% at 85% 115%, #00a9c91a, transparent 70%),
      radial-gradient(40% 20% at 15% -10%, #ffffff10, transparent 72%),
      var(--panel);
    & .mod-head { padding-bottom: 4px; }
    & .mod-name {
      color: #d4ebf2;
      text-shadow: 0 1px 0 #000, 0 0 12px #00a9c955;
      font-size: 14px; letter-spacing: .5em; padding-left: .5em;
    }
    & .mod-sub { color: #6a8a94; font-size: 8px; opacity: .8; }
    & .mod-head::after {
      content: 'PLATE·II ── SIZE · DAMP · MOD · MIX · CV';
      display: block;
      font: 6px 'Silkscreen', monospace;
      letter-spacing: .22em;
      color: #00a9c9;
      opacity: .7;
      margin-top: 5px;
    }
    & .ctl-label { color: #6a8a94; font-weight: 600; letter-spacing: .2em; }
    & .ctl-value { color: #d4ebf2; opacity: .88; }
    & .disp-meter {
      background: linear-gradient(180deg, #060708, #0f1013);
      border: 1px solid #2a2f3a;
      height: 7px;
      border-radius: 1px;
      box-shadow: inset 0 1px 3px #000c;
    }
    & .disp-meter .fill {
      background: linear-gradient(90deg, #406a75 0%, #00a9c9 60%, #a0e0f0 100%);
      box-shadow: 0 0 7px #00a9c988;
    }
  \`,
}
`;export{n as default};
