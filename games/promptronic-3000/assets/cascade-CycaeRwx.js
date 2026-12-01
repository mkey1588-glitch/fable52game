const e=`// CASCADE — three-wave synthesis. 48 modes (partials at any tuning) that can only trade energy through resonant triads:
// modes i and j feed the mode whose frequency is nearest f_i + f_j, and that mode can fall back into the pair. Nothing else
// shapes the tone: strike a few low modes and the spectrum fills in by itself, the way a tam-tam blooms from a hum into a
// shimmer, and how hard you strike decides how far it gets. Tuned harmonically every triad is exact and it locks into a
// brassy buzz; tuned inharmonically a triad only opens once the amplitude is large enough to bridge its mismatch, so soft
// strikes stay pure and hard ones boil over.
// Each mode is a slow complex amplitude b_k in its own rotating frame (the physics, every CAS_B samples, Heun) times a
// unit phasor at the mode's frequency (the audio). The triad sum is taken in the lab frame, where z_i z_j conj(z_k)
// carries the mismatch by itself. The interface runs the same step when the engine is off.
const CAS_N = 48, CAS_B = 32, CAS_TAU = 6.283185307179586, CAS_Q = 0.2, CAS_DMAX = 120, CAS_EMAX = 6, CAS_CIN = 3e-4
const CAS_XI = new Float64Array(CAS_N), CAS_PL = new Float64Array(CAS_N), CAS_PR = new Float64Array(CAS_N)
{
  let rng = 0x5eed1e
  for (let k = 0; k < CAS_N; k++) {
    rng = Math.imul(rng, 1664525) + 1013904223 | 0; CAS_XI[k] = k ? rng * 4.6566128731e-10 : 0
    rng = Math.imul(rng, 1664525) + 1013904223 | 0
    const a = 0.7853981634 + (k ? 0.6 * rng * 4.6566128731e-10 : 0), w = 1.4142 * Math.pow(k + 1, 0.2) // modes fan out across the stereo field
    CAS_PL[k] = w * Math.cos(a); CAS_PR[k] = w * Math.sin(a)
  }
}
function casNew() {
  const f = () => new Float64Array(CAS_N), T = CAS_N * (CAS_N + 1) / 2
  const c = { r: f(), eg: f(), gam: f(), w: f(), br: f(), bi: f(), pr: f(), pi: f(), Cr: f(), Ci: f(), zr: f(), zi: f(), Fr: f(), Fi: f(),
    k1r: f(), k1i: f(), b2r: f(), b2i: f(), p2r: f(), p2i: f(), mag: new Float32Array(CAS_N),
    ti: new Int16Array(T), tj: new Int16Array(T), tk: new Int16Array(T), tb: new Float64Array(T), td: new Float64Array(T),
    M: 0, nact: 0, E: 0, f0: -1, sr: -1, stretch: -1, scatter: -1, decay: -1, damp: -1, mallet: -1 }
  c.pr.fill(1)
  return c
}
/** mode ratios, and for every pair (i ≤ j) the mode nearest r_i + r_j with its mismatch */
function casTune(c, stretch, scatter) {
  const r = c.r
  for (let k = 0; k < CAS_N; k++) r[k] = Math.pow(k + 1 + scatter * 0.4 * CAS_XI[k], stretch)
  let M = 0
  for (let i = 0; i < CAS_N; i++) for (let j = i, k = i + 1; j < CAS_N; j++) {
    const tg = r[i] + r[j]
    if (k <= j) k = j + 1
    while (k + 1 < CAS_N && Math.abs(r[k + 1] - tg) <= Math.abs(r[k] - tg)) k++
    if (k >= CAS_N) break
    const d = Math.abs(r[k] - tg)
    if (d > 0.5 * (r[k] - r[k - 1]) + 1e-9 && k === CAS_N - 1) continue // the sum lies above the last mode
    c.ti[M] = i; c.tj[M] = j; c.tk[M] = k; c.td[M] = d; c.tb[M] = Math.pow(r[i] * r[j] * r[k], CAS_Q); M++
  }
  c.M = M; c.stretch = stretch; c.scatter = scatter; c.f0 = -1; c.decay = -1
}
/** d b / dt of the triad network for amplitudes x seen through phasors q */
function casDeriv(c, xr, xi, qr, qi, outr, outi, C, f0, vcap) {
  const zr = c.zr, zi = c.zi, Fr = c.Fr, Fi = c.Fi, n = c.nact, ti = c.ti, tj = c.tj, tk = c.tk, tb = c.tb, td = c.td, dmax = CAS_DMAX / f0
  for (let k = 0; k < n; k++) { zr[k] = xr[k] * qr[k] - xi[k] * qi[k]; zi[k] = xr[k] * qi[k] + xi[k] * qr[k]; Fr[k] = 0; Fi[k] = 0 }
  for (let t = 0, M = c.M; t < M; t++) {
    const k = tk[t]
    if (k >= n || td[t] > dmax) continue // above Nyquist, or too far off resonance to matter
    const i = ti[t], j = tj[t]
    let V = C * tb[t]
    V = V > vcap ? vcap : V
    const ar = zr[i] * zr[j] - zi[i] * zi[j], ai = zr[i] * zi[j] + zi[i] * zr[j] // z_i z_j → k
    Fr[k] += V * ai; Fi[k] -= V * ar
    const er = zr[k] * zr[j] + zi[k] * zi[j], ei = zi[k] * zr[j] - zr[k] * zi[j] // z_k conj(z_j) → i
    if (i === j) { Fr[i] += 2 * V * ei; Fi[i] -= 2 * V * er }
    else {
      Fr[i] += V * ei; Fi[i] -= V * er
      Fr[j] += V * (zi[k] * zr[i] - zr[k] * zi[i]); Fi[j] -= V * (zr[k] * zr[i] + zi[k] * zi[i]) // z_k conj(z_i) → j
    }
  }
  for (let k = 0; k < n; k++) { const a = Fr[k], b = Fi[k]; outr[k] = a * qr[k] + b * qi[k]; outi[k] = b * qr[k] - a * qi[k] } // back into each mode's frame
}
/** one block (CAS_B samples) of physics. C = coupling in 1/s, drive = the amplitude a bow holds the struck modes at */
function casStep(c, f0, sr, C, stretch, scatter, decay, damp, drive, mallet) {
  const h = CAS_B / sr, N = CAS_N, r = c.r
  if (stretch !== c.stretch || scatter !== c.scatter) casTune(c, stretch, scatter)
  if (f0 !== c.f0 || sr !== c.sr) {
    let n = 0
    while (n < N && f0 * r[n] < sr * 0.45) n++
    for (let k = 0; k < n; k++) { const a = CAS_TAU * f0 * r[k] * h; c.Cr[k] = Math.cos(a); c.Ci[k] = Math.sin(a) }
    for (let k = n; k < N; k++) { c.br[k] = 0; c.bi[k] = 0 }
    c.nact = n; c.f0 = f0; c.sr = sr
  }
  if (decay !== c.decay || damp !== c.damp) {
    for (let k = 0; k < N; k++) { c.gam[k] = 6.9 / decay * Math.pow(r[k], 1.5 * damp); c.eg[k] = Math.exp(-c.gam[k] * h) }
    c.decay = decay; c.damp = damp
  }
  if (mallet !== c.mallet) {
    const m = 0.5 + 10 * mallet * mallet; let sum = 0
    for (let k = 0; k < N; k++) { const w = Math.exp(-(k / m) * (k / m)); c.w[k] = w < 1e-30 ? 0 : w; sum += c.w[k] } // (no denormal weights)
    for (let k = 0; k < N; k++) c.w[k] /= sum
    c.mallet = mallet
  }
  const n = c.nact, br = c.br, bi = c.bi, pr = c.pr, pi = c.pi, k1r = c.k1r, k1i = c.k1i, b2r = c.b2r, b2i = c.b2i, p2r = c.p2r, p2i = c.p2i
  const vcap = 0.23 / h
  casDeriv(c, br, bi, pr, pi, k1r, k1i, C, f0, vcap)
  for (let k = 0; k < n; k++) {
    b2r[k] = br[k] + h * k1r[k]; b2i[k] = bi[k] + h * k1i[k]
    const a = pr[k] * c.Cr[k] - pi[k] * c.Ci[k], b = pr[k] * c.Ci[k] + pi[k] * c.Cr[k], m = 1.5 - 0.5 * (a * a + b * b) // advance + keep on the unit circle
    p2r[k] = a * m; p2i[k] = b * m
  }
  casDeriv(c, b2r, b2i, p2r, p2i, b2r, b2i, C, f0, vcap)
  let E = 0
  for (let k = 0; k < n; k++) {
    let x = br[k] + 0.5 * h * (k1r[k] + b2r[k]), y = bi[k] + 0.5 * h * (k1i[k] + b2i[k])
    const want = drive * c.w[k]
    if (want > 1e-4) { // the bow: tops a mode up to its level on the real axis and holds its phase there, so a drone stays in tune
      if (x < want) x += 30 * h * (want - x)
      y -= 30 * h * y
    }
    x *= c.eg[k]; y *= c.eg[k]
    if (x * x + y * y < 1e-24) { x = 0; y = 0 }
    br[k] = x; bi[k] = y; pr[k] = p2r[k]; pi[k] = p2i[k]; E += x * x + y * y
  }
  if (!(E < 1e9)) { for (let k = 0; k < N; k++) { br[k] = 0; bi[k] = 0 } E = 0 }
  else if (E > CAS_EMAX) { const g = Math.sqrt(CAS_EMAX / E); for (let k = 0; k < n; k++) { br[k] *= g; bi[k] *= g } E = CAS_EMAX }
  c.E = E
  for (let k = 0; k < N; k++) c.mag[k] = k < n ? Math.sqrt(br[k] * br[k] + bi[k] * bi[k]) : 0
}
/** a blow of total amplitude A, shared out by the mallet weights, entering every mode at zero displacement (no click) */
function casStrike(c, A) {
  for (let k = 0; k < c.nact; k++) { const a = A * c.w[k]; c.br[k] -= a * c.pi[k]; c.bi[k] -= a * c.pr[k] }
}
const casC = couple => 60 * couple * couple

export default {
  id: 'cascade', name: 'CASCADE', category: 'source', hp: 14, poly: true, version: '1.0.0', author: 'hronir',
  material: 'graphite', accent: '#ffb057',
  description: 'Three-wave oscillator: 48 modes that trade energy only through resonant triads (two modes feed the one nearest the sum of their frequencies, and back). STRIKE (gate or trigger; its voltage is the velocity) hits the lowest modes and the spectrum blooms by itself; harder strikes bloom further. STRETCH 1 = harmonic partials (locks into a brassy buzz), other values and SCATTER make them inharmonic (gong, bell, plate), where only hard strikes cascade. COUPLE is how fast energy moves, FORCE the strike strength, MALLET how many modes the strike touches, DECAY the ring time of the lowest mode, DAMP how much faster high modes die, DRIVE a bow that holds the low modes up (a drone that brightens with COUPLE). IN excites the modes with any audio. ENV out follows the total energy, 0..10 V. COUPLE and DRIVE cv 0.1 per volt.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'strike', name: 'STRIKE', kind: 'trig' },
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'couple', name: 'COUPLE', kind: 'cv' },
    { id: 'drive', name: 'DRIVE', kind: 'cv' },
  ],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }, { id: 'env', name: 'ENV', kind: 'cv' }],
  params: [
    { id: 'freq', name: 'TUNE', min: -4, max: 4, default: -1, unit: 'oct', size: 'l' },
    { id: 'stretch', name: 'STRETCH', min: 0.5, max: 2, default: 1 },
    { id: 'scatter', name: 'SCATTER', min: 0, max: 1, default: 0 },
    { id: 'couple', name: 'COUPLE', min: 0, max: 1, default: 0.7 },
    { id: 'force', name: 'FORCE', min: 0, max: 1, default: 0.7 },
    { id: 'mallet', name: 'MALLET', min: 0, max: 1, default: 0.3 },
    { id: 'decay', name: 'DECAY', min: 0.2, max: 30, default: 5, curve: 'exp', unit: 's' },
    { id: 'damp', name: 'DAMP', min: 0, max: 1, default: 0.5 },
    { id: 'drive', name: 'DRIVE', min: 0, max: 1, default: 0.3 },
  ],
  displays: [{ id: 'env', type: 'meter', source: 'env' }],
  publish: ['mag', 'env'],
  live: { freq: 'fe', couple: 'cl', drive: 'dl' },
  init(sr) {
    const f = () => new Float64Array(CAS_N), c = casNew()
    return { sr, fe: 0, cl: 0, dl: 0, c, ctl: 0, gate: 0, hit: 0, fed: 0, n: 0, f0: -1, env: 0, mag: c.mag,
      pr: f().fill(1), pi: f(), cr: f(), ci: f(), ar: f(), ai: f(), dar: f(), dai: f(), accr: f(), acci: f() }
  },
  onMessage(s, msg) { if (msg === 'strike') s.hit = 1 },
  /** control rate: run the physics one block ahead and aim the audio's amplitude ramps at the result */
  step(i, p, s) {
    const c = s.c, N = CAS_N
    let e = i[0] + p[0]
    e = e < -9 ? -9 : e > 6 ? 6 : e
    let f0 = 261.6256 * Math.pow(2, e)
    const top = s.sr * 0.44
    f0 = f0 > top ? top : f0
    let couple = p[3] + i[3] * 0.1, drive = p[8] + i[4] * 0.1
    couple = couple < 0 ? 0 : couple > 1 ? 1 : couple; drive = drive < 0 ? 0 : drive > 1 ? 1 : drive
    s.fe = e; s.cl = couple; s.dl = drive // after their CVs (once per block), for the display
    for (let k = 0; k < N; k++) { s.pr[k] = c.pr[k]; s.pi[k] = c.pi[k] } // the physics keeps the phasors exact
    casStep(c, f0, s.sr, casC(couple), p[1], p[2], p[6], p[7], 1.2 * drive, p[5])
    const n = c.nact
    if (s.fed) { // what the input put into each mode during the last block
      for (let k = 0; k < n; k++) { c.br[k] += CAS_CIN * s.accr[k]; c.bi[k] += CAS_CIN * s.acci[k]; s.accr[k] = 0; s.acci[k] = 0 }
      s.fed = 0
    }
    if (s.hit) { casStrike(c, 1.5 * p[4] * p[4] * s.hit); s.hit = 0 }
    if (f0 !== s.f0 || n !== s.n) {
      for (let k = 0; k < n; k++) { const a = CAS_TAU * f0 * c.r[k] / s.sr; s.cr[k] = Math.cos(a); s.ci[k] = Math.sin(a) }
      for (let k = n; k < N; k++) { s.ar[k] = 0; s.ai[k] = 0 }
      s.f0 = f0; s.n = n
    }
    for (let k = 0; k < n; k++) { s.dar[k] = (c.br[k] - s.ar[k]) / CAS_B; s.dai[k] = (c.bi[k] - s.ai[k]) / CAS_B }
    const lv = Math.sqrt(c.E) / 1.2
    s.env = lv > 1 ? 1 : lv
  },
  tick(i, o, p, s) {
    const g = i[1] > 1
    if (g && !s.gate) s.hit = i[1] > 12 ? 1.2 : i[1] * 0.1
    s.gate = g
    if (--s.ctl <= 0) { s.ctl = CAS_B; this.step(i, p, s) }
    const n = s.n, pr = s.pr, pi = s.pi, cr = s.cr, ci = s.ci, ar = s.ar, ai = s.ai, dar = s.dar, dai = s.dai, x = i[2]
    let L = 0, R = 0
    for (let k = 0; k < n; k++) {
      const a = pr[k] * cr[k] - pi[k] * ci[k], b = pr[k] * ci[k] + pi[k] * cr[k]
      pr[k] = a; pi[k] = b
      ar[k] += dar[k]; ai[k] += dai[k]
      const v = ar[k] * a - ai[k] * b
      L += v * CAS_PL[k]; R += v * CAS_PR[k]
    }
    if (x !== 0) { // project the input onto every mode's frame
      const xc = x > 12 ? 12 : x < -12 ? -12 : x, accr = s.accr, acci = s.acci
      for (let k = 0; k < n; k++) { accr[k] += xc * pr[k]; acci[k] -= xc * pi[k] }
      s.fed = 1
    }
    L *= 6; R *= 6
    const al = L < 0 ? -L : L, ax = R < 0 ? -R : R
    o[0] = al <= 6 ? L : (L < 0 ? -1 : 1) * (6 + 4 * Math.tanh((al - 6) * 0.25))
    o[1] = ax <= 6 ? R : (R < 0 ? -1 : 1) * (6 + 4 * Math.tanh((ax - 6) * 0.25))
    o[2] = s.env * 10
  },
  css: \`--panel: linear-gradient(180deg, #2a1d10, #0f0a06); --accent: #ffb057; --ink: #fff0dc;
    & .mod-name { letter-spacing: .34em }
    & .mod-params { display: grid; grid-template-columns: repeat(4, 1fr); row-gap: 4px }
    & .disp-meter .fill { background: linear-gradient(90deg, #8a4a12, #ffe2b0) }\`,

  // RACK look: a waterfall of the modes (x = frequency, newest row at the bottom) over their live levels. A strike shows
  // as a plume spreading to the right. Click the screen to strike.
  looks: { svga: {
    chrome: 'none', height: 400, skin: 'concrete',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      k.frame({ sub: 'THREE-WAVE OSC' })
      const s = k.screen(8, 30, W - 16, 116)
      const sg = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2), pc = v => R(v * 100) + '%'
      const X2 = W - 136
      k.slider('freq', 8, 150, 128, { label: 'TUNE', bipolar: true, format: v => sg(v) + ' OCT' })
      k.slider('couple', X2, 150, 128, { label: 'COUPLE', format: pc })
      k.slider('stretch', 8, 180, 128, { label: 'STRETCH', format: v => Math.abs(v - 1) < 0.005 ? 'HARMONIC' : v.toFixed(2) })
      k.slider('scatter', X2, 180, 128, { label: 'SCATTER', format: pc })
      k.slider('force', 8, 210, 128, { label: 'FORCE', format: pc })
      k.slider('mallet', X2, 210, 128, { label: 'MALLET', format: v => v < 0.2 ? 'FELT' : v < 0.55 ? 'WOOD' : 'STEEL' })
      k.slider('decay', 8, 240, 128, { label: 'DECAY', format: v => v.toFixed(v < 10 ? 1 : 0) + ' S' })
      k.slider('damp', X2, 240, 128, { label: 'DAMP', format: pc })
      k.slider('drive', 8, 270, 128, { label: 'DRIVE', format: v => v < 0.005 ? 'OFF' : pc(v) })
      const c = casNew()
      let lastFrame = -1e9, tPrev = 0, live = false, flash = 0
      const strike = () => { flash = 3; if (live) h.send('strike'); else casStrike(c, 1.5 * h.get('force') ** 2) }
      k.button(X2, 278, 128, 20, 'STRIKE', e => { e.stopPropagation(); strike() })
      k.bay(6, 304, W - 12, 90)
      k.label(11, 318, 'IN', { size: 8 }); k.label(11, 358, 'OUT', { size: 8 })
      k.jackRow(['voct', 'strike', 'in', 'couple', 'drive'].map(id => [id, 'in']), 28, 324, W - 36)
      k.jackRow([['l', 'out'], ['r', 'out'], ['env', 'out']], 28, 364, W - 36)

      const mag = new Float32Array(CAS_N), rat = new Float64Array(CAS_N), col = new Int16Array(CAS_N)
      const BH = 14, BB = s.h - 7, WT = 7, WH = BB - BH - WT - 1 // bars at the bottom, the waterfall above them
      const hist = new Uint8Array(WH * CAS_N)
      const RAMP = [P.a0, P.a1, P.a2, P.a3, P.white]
      const lvl = m => m < 0.004 ? 0 : m < 0.015 ? 1 : m < 0.05 ? 2 : m < 0.15 ? 3 : m < 0.4 ? 4 : 5
      h.on('frame', d => { if (!d.mag) return; mag.set(d.mag); lastFrame = performance.now() })
      h.on('power', on => { if (!on) lastFrame = -1e9 })
      s.on({ cursor: 'pointer', down() { strike() } })

      k.tick(t => {
        const stretch = h.get('stretch'), scatter = h.get('scatter'), f0 = 261.6256 * Math.pow(2, h.get('freq'))
        live = h.powered && performance.now() - lastFrame < 500
        if (!live) { // engine off: the same physics, run here
          const steps = Math.min(90, R(Math.min(0.1, Math.max(0, t - tPrev)) * 48000 / CAS_B))
          for (let u = 0; u < steps; u++) casStep(c, f0, 48000, casC(h.get('couple')), stretch, scatter, h.get('decay'), h.get('damp'), 1.2 * h.get('drive'), h.get('mallet'))
          mag.set(c.mag)
        }
        tPrev = t
        // where each mode sits: log frequency, six octaves across the screen
        for (let j = 0; j < CAS_N; j++) {
          rat[j] = Math.pow(j + 1 + scatter * 0.4 * CAS_XI[j], stretch)
          const x = Math.log2(rat[j]) / 6
          col[j] = x <= 1 ? 2 + R(x * (s.w - 5)) : -1
        }
        hist.copyWithin(0, CAS_N); for (let j = 0; j < CAS_N; j++) hist[(WH - 1) * CAS_N + j] = lvl(mag[j])

        s.clear(P.void)
        for (let o = 0; o <= 6; o++) { const x = 2 + R(o / 6 * (s.w - 5)); for (let y = WT; y < BB; y += 3) s.px(x, y, P.a0) }
        for (let row = 0; row < WH; row++) for (let j = 0; j < CAS_N; j++) {
          const v = hist[row * CAS_N + j]
          if (v && col[j] >= 0) s.px(col[j], WT + row, RAMP[v - 1])
        }
        let act = 0, cen = 0, sum = 0
        for (let j = 0; j < CAS_N; j++) {
          const m = mag[j]; if (col[j] < 0) continue
          if (m > 0.004) act++
          cen += m * rat[j]; sum += m
          const hh = m > 0 ? R(Math.min(1, Math.max(0, (Math.log10(m) + 2.6) / 2.6)) * BH) : 0
          if (hh > 0) s.rect(col[j], BB - hh, 1, hh, j < 3 ? P.a3 : P.a2)
          else s.px(col[j], BB - 1, P.a1)
        }
        s.rect(0, BB, s.w, 1, flash > 0 ? P.gold : P.a1); if (flash > 0) flash--
        s.text(1, 0, 'MODES ' + act, act > 12 ? P.gold : P.dim)
        const cs = sum > 0.004 ? 'CENTRE X' + (cen / sum).toFixed(1) : 'SILENT'
        s.text(s.w - s.textW(cs) - 1, 0, cs, live ? P.teal : P.dim)
        s.text(1, BB + 2, '1', P.dim); s.text(2 + R((s.w - 5) / 2) - 1, BB + 2, '8', P.dim); s.text(s.w - s.textW('64') - 1, BB + 2, '64', P.dim)
        k.status(sum < 0.004 ? 'REST' : act > 12 ? 'BOIL' : act > 4 ? 'BLOOM' : 'HUM')
      }, 20)
    },
  } },
}
`;export{e as default};
