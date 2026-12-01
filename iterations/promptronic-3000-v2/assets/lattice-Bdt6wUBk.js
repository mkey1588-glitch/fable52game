const n=`// LATTICE — structure-factor synthesis. One cycle of the waveform is a ring; up to 16 particles live on it and each one is
// a smooth pulse at its place in the cycle. The particles are a small piece of statistical physics (pair forces, a heat
// bath, an optional periodic pinning field), and the spectrum is never set directly: harmonic k sounds at
// |Σ e^{2πikθ}|, the structure factor of the arrangement, times the pulse's own form factor. So states of matter are timbres:
//   gas (hot)            → a restless, flat buzz
//   liquid (some repel)  → a broad formant around harmonic N
//   crystal (cold repel) → only multiples of harmonic N survive: a pure tone N times higher
//   clump (attract)      → one pulse: every harmonic, bright
// The sim runs every LAT_CTL samples in its own time unit (RATE units per second); the interface runs the same step when
// the engine is off, so the ring is alive either way.
const LAT_MAX = 16, LAT_CTL = 16, LAT_EPS = 0.05, LAT_GAMMA = 1.5, LAT_TAU = 6.283185307179586
const latK = bond => 4 * bond * (bond < 0 ? -bond : bond) // pair strength: + repels, − attracts
const latT = heat => 0.5 * heat * heat * heat
const latKappa = sharp => 2 * Math.pow(1000, sharp) // pulse concentration: 2 (nearly a sine) … 2000 (a needle)
/** e^-x · I0(x): the mean of one pulse, removed so the output carries no DC (Abramowitz & Stegun 9.8.1 / 9.8.2) */
function latI0e(x) {
  if (x < 3.75) { const t = x / 3.75, u = t * t; return (1 + u * (3.5156229 + u * (3.0899424 + u * (1.2067492 + u * (0.2659732 + u * (0.0360768 + u * 0.0045813)))))) * Math.exp(-x) }
  const u = 3.75 / x
  return (0.39894228 + u * (0.01328592 + u * (0.00225319 + u * (-0.00157565 + u * (0.00916281 + u * (-0.02057706 + u * (0.02635537 + u * (-0.01647633 + u * 0.00392377)))))))) / Math.sqrt(x)
}
function latNew(seed) {
  const q = { th: new Float64Array(LAT_MAX), v: new Float64Array(LAT_MAX), c: new Float64Array(LAT_MAX), s: new Float64Array(LAT_MAX), f: new Float64Array(LAT_MAX), rng: seed | 0, ord: 0, clump: 0 }
  for (let j = 0; j < LAT_MAX; j++) { q.rng = Math.imul(q.rng, 1664525) + 1013904223 | 0; q.th[j] = q.rng * 2.3283064365e-10 + 0.5 }
  return q
}
/** gather every particle at the top of the ring with a little outward scatter: the note-on quench */
function latStrike(q) {
  for (let j = 0; j < LAT_MAX; j++) {
    q.rng = Math.imul(q.rng, 1664525) + 1013904223 | 0; const a = q.rng * 4.6566128731e-10
    q.rng = Math.imul(q.rng, 1664525) + 1013904223 | 0; const b = q.rng * 4.6566128731e-10
    q.th[j] = a * 0.012 - Math.floor(a * 0.012); q.v[j] = b * 1.5
  }
}
/** one step of dt time units for the first n particles; leaves cos/sin of the positions it started from in q.c / q.s */
function latStep(q, n, bond, heat, dt, pin, wells) {
  const th = q.th, v = q.v, c = q.c, s = q.s, f = q.f
  let cr = 0, ci = 0, kr = 0, ki = 0
  for (let j = 0; j < n; j++) {
    const a = LAT_TAU * th[j]
    c[j] = Math.cos(a); s[j] = Math.sin(a); cr += c[j]; ci += s[j]
    kr += Math.cos(a * n); ki += Math.sin(a * n)
    f[j] = pin > 0 ? -6 * pin * Math.sin(a * wells) : 0
  }
  q.ord = Math.sqrt(kr * kr + ki * ki) / n; q.clump = Math.sqrt(cr * cr + ci * ci) / n
  const K = latK(bond) / n
  if (K !== 0) for (let j = 1; j < n; j++) for (let i = 0; i < j; i++) { // softened cot(πd): a log gas on a circle
    const g = K * (s[j] * c[i] - c[j] * s[i]) / (1 + LAT_EPS - (c[j] * c[i] + s[j] * s[i]))
    f[j] += g; f[i] -= g
  }
  const kick = Math.sqrt(2 * LAT_GAMMA * latT(heat) * dt * 3), damp = 1 / (1 + LAT_GAMMA * dt)
  // heat: kicks with the mean removed, so the bath never spins the whole ring (that would detune the note)
  if (kick > 0) {
    let m = 0
    for (let j = 0; j < n; j++) { q.rng = Math.imul(q.rng, 1664525) + 1013904223 | 0; const x = q.rng * 4.6566128731e-10; m += x; v[j] += kick * x }
    m = kick * m / n
    for (let j = 0; j < n; j++) v[j] -= m
  }
  for (let j = 0; j < n; j++) {
    let w = (v[j] + dt * f[j]) * damp
    w = w > 40 ? 40 : w < -40 ? -40 : w
    v[j] = w
    const t = th[j] + dt * w
    th[j] = t - Math.floor(t)
  }
}
const latState = (n, ord, clump) => n < 2 ? 'PULSE' : clump > 0.8 ? 'CLUMP' : ord > 0.8 ? 'CRYSTAL' : ord > 0.4 ? 'LIQUID' : 'GAS'

export default {
  id: 'lattice', name: 'LATTICE', category: 'source', hp: 14, poly: true, version: '1.0.0', author: 'hronir',
  material: 'graphite', accent: '#7fd8ff',
  description: 'Structure-factor oscillator: up to 16 particles on a ring, each a pulse at its place in the cycle; the spectrum is the diffraction pattern of their arrangement. BOND > 0 repels (they space out: a formant at harmonic N, then a crystal that sounds N times higher), BOND < 0 attracts (one bright pulse). HEAT shakes them (gas = restless buzz), SHARP narrows the pulses (brighter), RATE is how fast the matter moves. FIELD pins particles to WELLS evenly spaced points. STRIKE gathers everything into one pulse so the tone opens up by itself afterwards: patch a gate or trigger there. ORDER out is 0..10 V of crystalline order. BOND cv 0.2 per volt, HEAT and SHARP 0.1 per volt.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'strike', name: 'STRIKE', kind: 'trig' },
    { id: 'bond', name: 'BOND', kind: 'cv' },
    { id: 'heat', name: 'HEAT', kind: 'cv' },
    { id: 'sharp', name: 'SHARP', kind: 'cv' },
  ],
  outputs: [{ id: 'out', name: 'OUT' }, { id: 'order', name: 'ORDER', kind: 'cv' }],
  params: [
    { id: 'freq', name: 'TUNE', min: -4, max: 4, default: 0, unit: 'oct', size: 'l' },
    { id: 'count', name: 'PARTICLES', min: 1, max: 16, default: 5, step: 1 },
    { id: 'bond', name: 'BOND', min: -1, max: 1, default: 0.35 },
    { id: 'heat', name: 'HEAT', min: 0, max: 1, default: 0.3 },
    { id: 'sharp', name: 'SHARP', min: 0, max: 1, default: 0.5 },
    { id: 'rate', name: 'RATE', min: 0.2, max: 100, default: 4, curve: 'exp', unit: '/s' },
    { id: 'pin', name: 'FIELD', min: 0, max: 1, default: 0 },
    { id: 'wells', name: 'WELLS', min: 1, max: 16, default: 1, step: 1 },
  ],
  displays: [{ id: 'ord', type: 'meter', source: 'ord' }],
  publish: ['pos', 'n', 'ord', 'clump'],
  live: { freq: 'fe', bond: 'bl', heat: 'hl', sharp: 'sl' },
  init(sr, p, voice) {
    return { sr, fe: 0, bl: 0, hl: 0, sl: 0, q: latNew(0x1a77ce + voice * 7919), ph: 0, ctl: 0, gate: 0, hit: 0, n: 1, kap: 60, m: 0, g: 1, ord: 0, clump: 0,
      c: new Float64Array(LAT_MAX), s: new Float64Array(LAT_MAX), dc: new Float64Array(LAT_MAX), ds: new Float64Array(LAT_MAX), pos: new Float32Array(LAT_MAX) }
  },
  onMessage(s, msg) {
    if (msg === 'strike') s.hit = 1
    else if (msg && msg.grab >= 0 && msg.grab < LAT_MAX) { s.q.th[msg.grab] = msg.th - Math.floor(msg.th); s.q.v[msg.grab] = 0 }
  },
  /** control rate: move the matter, then aim the per-sample cos/sin ramps at where it now is */
  step(i, p, s, f) {
    const q = s.q, n = p[1] | 0
    let bond = p[2] + i[2] * 0.2, heat = p[3] + i[3] * 0.1, sharp = p[4] + i[4] * 0.1
    bond = bond < -1 ? -1 : bond > 1 ? 1 : bond; heat = heat < 0 ? 0 : heat > 1 ? 1 : heat; sharp = sharp < 0 ? 0 : sharp > 1 ? 1 : sharp
    s.bl = bond; s.hl = heat; s.sl = sharp // after their CVs (once per block), for the display
    if (s.hit) { s.hit = 0; latStrike(q) }
    latStep(q, n, bond, heat, p[5] * LAT_CTL / s.sr, p[6], p[7])
    const fresh = n !== s.n
    for (let j = 0; j < n; j++) {
      if (fresh) { s.c[j] = q.c[j]; s.s[j] = q.s[j] }
      s.dc[j] = (q.c[j] - s.c[j]) / LAT_CTL; s.ds[j] = (q.s[j] - s.s[j]) / LAT_CTL
      s.pos[j] = q.th[j]
    }
    s.n = n; s.ord = q.ord; s.clump = q.clump
    // keep the pulse's own harmonics under Nyquist: harmonic k of a pulse falls as exp(-k² / 2κ)
    const top = s.sr / (2 * f), lim = top * top / 10
    let kap = latKappa(sharp)
    kap = kap > lim ? lim : kap
    s.kap = kap; s.m = latI0e(kap); s.g = 10 / Math.pow(n, 0.75)
  },
  tick(i, o, p, s) {
    let e = i[0] + p[0]
    e = e < -9 ? -9 : e > 6 ? 6 : e
    s.fe = e // TUNE after V/OCT, for the display
    let f = 261.6256 * Math.pow(2, e)
    const top = s.sr * 0.45
    f = f > top ? top : f
    const g = i[1] > 1
    if (g && !s.gate) s.hit = 1
    s.gate = g
    if (--s.ctl <= 0) { s.ctl = LAT_CTL; this.step(i, p, s, f) }
    const a = LAT_TAU * s.ph, cp = Math.cos(a), sp = Math.sin(a), n = s.n, kap = s.kap, c = s.c, sn = s.s, dc = s.dc, ds = s.ds
    let sum = 0
    for (let j = 0; j < n; j++) {
      c[j] += dc[j]; sn[j] += ds[j]
      const x = kap * (cp * c[j] + sp * sn[j] - 1)
      if (x > -16) sum += Math.exp(x)
    }
    const y = (sum - n * s.m) * s.g, ay = y < 0 ? -y : y
    o[0] = ay <= 6 ? y : (y < 0 ? -1 : 1) * (6 + 4 * Math.tanh((ay - 6) * 0.25))
    o[1] = s.ord * 10
    const ph = s.ph + f / s.sr
    s.ph = ph - Math.floor(ph)
  },
  css: \`--panel: linear-gradient(180deg, #17202c, #0a0e15); --accent: #7fd8ff; --ink: #e6f6ff;
    & .mod-name { letter-spacing: .34em }
    & .mod-params { display: grid; grid-template-columns: repeat(4, 1fr); row-gap: 4px }
    & .disp-meter .fill { background: linear-gradient(90deg, #2a6f96, #dff8ff) }\`,

  // RACK look: the ring itself (drag a particle, click the empty ring to strike) beside its diffraction pattern
  looks: { svga: {
    chrome: 'none', height: 400, skin: 'crystal',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      k.frame({ sub: 'STRUCTURE FACTOR OSC' })
      const s = k.screen(8, 30, 130, 130), z = k.screen(W - 138, 30, 130, 130)
      const sg = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2)
      k.slider('freq', 8, 166, 128, { label: 'TUNE', bipolar: true, format: v => sg(v) + ' OCT' })
      k.stepper('count', W - 136, 166, 128, { label: 'PARTICLES' })
      k.slider('bond', 8, 196, 128, { label: 'BOND', bipolar: true, format: v => Math.abs(v) < 0.01 ? 'FREE' : (v < 0 ? 'ATTRACT ' : 'REPEL ') + Math.abs(v).toFixed(2) })
      k.slider('heat', W - 136, 196, 128, { label: 'HEAT', format: v => R(v * 100) + '%' })
      k.slider('sharp', 8, 226, 128, { label: 'SHARP', format: v => R(v * 100) + '%' })
      k.slider('rate', W - 136, 226, 128, { label: 'RATE', format: v => (v < 10 ? v.toFixed(1) : R(v)) + '/S' })
      k.slider('pin', 8, 256, 128, { label: 'FIELD', format: v => R(v * 100) + '%' })
      k.stepper('wells', W - 136, 256, 128, { label: 'WELLS' })
      k.bay(6, 292, W - 12, 102)
      k.label(11, 308, 'IN', { size: 8 }); k.label(11, 352, 'OUT', { size: 8 })
      k.jackRow(['voct', 'strike', 'bond', 'heat', 'sharp'].map(id => [id, 'in']), 28, 316, W - 36)
      k.jackRow([['out', 'out'], ['order', 'out']], 28, 360, W - 36)

      const CX = s.w >> 1, CY = s.h >> 1, RR = Math.min(CX, CY) - 8
      const q = latNew(0x1a77ce), order = new Int8Array(LAT_MAX)
      let lastFrame = -1e9, tPrev = 0, grab = -1, live = false
      h.on('frame', d => { if (!d.pos) return; if (grab < 0) for (let j = 0; j < LAT_MAX; j++) q.th[j] = d.pos[j]; q.ord = d.ord; q.clump = d.clump; lastFrame = performance.now() })
      h.on('power', on => { if (!on) lastFrame = -1e9 })
      const xy = th => [R(CX + RR * Math.sin(LAT_TAU * th)), R(CY - RR * Math.cos(LAT_TAU * th))]
      const angle = (x, y) => { const t = Math.atan2(x - CX, CY - y) / LAT_TAU; return t - Math.floor(t) }
      const put = (j, th) => { q.th[j] = th; q.v[j] = 0; if (live) h.send({ grab: j, th }) }
      s.on({
        cursor: 'crosshair',
        down(x, y) {
          const n = h.get('count') | 0; let best = -1, bd = 6
          for (let j = 0; j < n; j++) { const [px, py] = xy(q.th[j]), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = j } }
          if (best >= 0) { grab = best; put(best, angle(x, y)) } else if (live) h.send('strike'); else latStrike(q)
        },
        move(x, y) { if (grab >= 0) put(grab, angle(x, y)) },
        up() { grab = -1 },
      })

      k.tick(t => {
        const n = h.get('count') | 0, bond = h.live('bond'), heat = h.live('heat'), pin = h.get('pin'), wells = h.get('wells') | 0, kap = latKappa(h.live('sharp')) // where the CVs have them
        live = h.powered && performance.now() - lastFrame < 500
        if (!live) { // engine off: the same physics, run here
          const span = Math.min(0.1, Math.max(0, t - tPrev)) * h.get('rate'), steps = Math.max(1, Math.ceil(span / 0.03))
          for (let u = 0; u < steps; u++) latStep(q, n, bond, heat, span / steps, pin, wells)
        }
        tPrev = t

        // ---- the ring
        s.clear(P.void)
        s.circle(CX, CY, RR, P.a1)
        if (pin > 0.01) for (let w = 0; w < wells; w++) { // where the field wants them
          const a = LAT_TAU * w / wells, sx = Math.sin(a), cy = -Math.cos(a)
          s.line(R(CX + (RR + 3) * sx), R(CY + (RR + 3) * cy), R(CX + (RR + 6) * sx), R(CY + (RR + 6) * cy), P.gold)
        }
        for (let j = 0; j < n; j++) order[j] = j
        for (let a = 1; a < n; a++) { const v = order[a]; let b = a - 1; while (b >= 0 && q.th[order[b]] > q.th[v]) { order[b + 1] = order[b]; b-- } order[b + 1] = v }
        if (n > 2 && bond > 0.02) { // neighbours joined: a regular polygon is a crystal
          const pts = []
          for (let a = 0; a <= n; a++) pts.push(xy(q.th[order[a % n]]))
          s.path(pts, q.ord > 0.8 ? P.a2 : P.a1)
        }
        for (let j = 0; j < n; j++) {
          const [px, py] = xy(q.th[j]), hot = j === grab
          s.circle(px, py, 2, hot ? P.gold : P.a3, true); s.px(px, py, P.white)
        }
        const name = latState(n, q.ord, q.clump)
        s.text(CX - (s.textW(String(n), 2) >> 1), CY - 8, String(n), P.a2, 2)
        s.text(CX - (s.textW(name) >> 1), CY + 5, name, live ? P.teal : P.dim)

        // ---- its diffraction pattern: harmonic k = |Σ e^{2πikθ}| × the pulse's form factor (dim = the arrangement alone)
        z.clear(P.void)
        const NB = (z.w - 2) >> 1, BB = z.h - 9, BH = BB - 9
        for (let kk = 1; kk <= NB; kk++) {
          let re = 0, im = 0
          for (let j = 0; j < n; j++) { const a = LAT_TAU * kk * q.th[j]; re += Math.cos(a); im += Math.sin(a) }
          const sf = Math.sqrt(re * re + im * im) / n, au = sf * Math.exp(-kk * kk / (2 * kap)), x = 1 + (kk - 1) * 2
          const hs = R(Math.sqrt(sf) * BH), ha = R(Math.sqrt(au) * BH)
          if (hs > 0) z.rect(x, BB - hs, 1, hs, P.a0)
          if (ha > 0) z.rect(x, BB - ha, 1, ha, kk % n === 0 && n > 1 ? P.a3 : P.a2)
          if (n > 1 && kk % n === 0) z.px(x, BB + 1, P.gold)
        }
        z.rect(0, BB, z.w, 1, P.a1)
        z.text(1, 1, 'S(K)', P.dim); z.text(z.w - z.textW('ORD ' + R(q.ord * 100)) - 1, 1, 'ORD ' + R(q.ord * 100), q.ord > 0.8 ? P.lime : P.dim)
        z.text(1, BB + 3, '1', P.dim); z.text(z.w - z.textW(String(NB)) - 1, BB + 3, String(NB), P.dim)
        k.status(name)
      }, 20)
    },
  } },
}
`;export{n as default};
