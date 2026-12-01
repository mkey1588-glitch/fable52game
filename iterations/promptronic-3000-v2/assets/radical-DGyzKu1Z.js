const t=`// RADICAL — root synthesis. The voices are not computed from oscillators, they are solved for: at every sample the
// module holds the equation
//     zᴺ + a·zᴹ + b·z + c = 0
// whose coefficients a, b, c are plain rotating phasors (three sine oscillators), and what you hear are its N roots,
// followed continuously as the coefficients turn. Adding oscillators gives additive synthesis, multiplying them AM,
// nesting them FM; here they are the terms of an equation and the sound is its solution set.
// What follows from the algebra, and can be heard:
//   · While c outweighs a (BALANCE below 1) all N roots circle together at the played pitch: a unison whose tone
//     thickens as BALANCE rises, brightest just under 1, where roots almost collide once per cycle.
//   · At BALANCE 1 two roots collide and the set breaks apart: N−M roots now follow a and sound at RATIO × pitch,
//     the other M drop to (N − (N−M)·RATIO)/M × pitch. A unison has become a chord without any voice being retuned.
//   · The product of the roots is always c, so their frequencies always add up to N × pitch: when some voices go up,
//     the others must come down.
//   · Their sum is the coefficient of zᴺ⁻¹, which is zero: all N voices mixed evenly cancel to silence. CHOIR sets how
//     many of them are let through, spread across the stereo field.
// LINEAR (b) adds a third family that follows its own L·RATIO. Roots are tracked with one or two Aberth steps per sample.
const RD_N = 8, RD_TAU = 6.283185307179586
/** BALANCE 1 = the discriminant of zᴺ + a·zᴹ + 1 vanishes for some phase: |a| = N / (Mᴹ·(N−M)ᴺ⁻ᴹ)^(1/N) */
const rdCrit = (n, m) => n / Math.pow(Math.pow(m, m) * Math.pow(n - m, n - m), 1 / n)

/** the N roots of zᴺ = −1, a little out of round so no two start on a symmetric trap */
function rdSeed(zr, zi, n) {
  for (let j = 0; j < RD_N; j++) { const a = (Math.PI + RD_TAU * j) / n + 0.1; zr[j] = j < n ? 1.07 * Math.cos(a) : 0; zi[j] = j < n ? 0.93 * Math.sin(a) : 0 }
}
/** one Aberth–Ehrlich step on all roots; returns the largest |p(z)| met (before the step) */
function rdStep(zr, zi, n, m, ar, ai, br, bi, cr, ci) {
  let worst = 0
  for (let j = 0; j < n; j++) {
    const x = zr[j], y = zi[j]
    let qr = 1, qi = 0, mr = 0, mi = 0, m1r = 1, m1i = 0, n1r = 0, n1i = 0
    for (let e = 1; e <= n; e++) {
      if (e === m) { m1r = qr; m1i = qi }
      if (e === n) { n1r = qr; n1i = qi }
      const t = qr * x - qi * y; qi = qr * y + qi * x; qr = t
      if (e === m) { mr = qr; mi = qi }
    }
    const fr = qr + ar * mr - ai * mi + br * x - bi * y + cr, fi = qi + ar * mi + ai * mr + br * y + bi * x + ci
    const dr = n * n1r + m * (ar * m1r - ai * m1i) + br, di = n * n1i + m * (ar * m1i + ai * m1r) + bi
    const fm = fr * fr + fi * fi; if (fm > worst) worst = fm
    const dd = dr * dr + di * di + 1e-24
    const wr = (fr * dr + fi * di) / dd, wi = (fi * dr - fr * di) / dd // Newton step p/p′
    let sx = 0, sy = 0 // Σ 1/(z − z_k): keeps two roots from settling on the same solution
    for (let k = 0; k < n; k++) if (k !== j) { const ex = x - zr[k], ey = y - zi[k], mm = ex * ex + ey * ey + 1e-24; sx += ex / mm; sy -= ey / mm }
    const er = 1 - (wr * sx - wi * sy), ei = -(wr * sy + wi * sx), em = er * er + ei * ei + 1e-24
    let ur = (wr * er + wi * ei) / em, ui = (wi * er - wr * ei) / em
    const um = ur * ur + ui * ui, lim = 0.09 * (1 + x * x + y * y) // a step never jumps across the constellation
    if (um > lim) { const g = Math.sqrt(lim / um); ur *= g; ui *= g }
    zr[j] = x - ur; zi[j] = y - ui
  }
  return worst
}

export default {
  id: 'radical',
  name: 'RADICAL',
  category: 'source',
  description: 'Root oscillator: the voices are the N roots of zᴺ + a·zᴹ + b·z + c = 0, where a, b and c are rotating phasors, followed sample by sample. ORDER is N (the number of voices), SPLIT is M. Below BALANCE 1 all roots circle in unison at the pitch and BALANCE thickens the tone; at 1 roots collide and the unison breaks into a chord: N−M voices at RATIO × pitch and M voices at (N − (N−M)·RATIO)/M × pitch. The voice frequencies always add up to N × pitch. LINEAR brings in a third family at L·RATIO. All voices mixed evenly cancel to silence, so CHOIR sets how many are heard (0 = one root, 1 = all, spread in stereo). RE and IM are the first root as a quadrature pair. BALANCE cv 0.2 per volt, RATIO cv 1 octave per volt.',
  hp: 14,
  material: 'graphite',
  accent: '#ff9a3c',
  poly: true,
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'bal', name: 'BALANCE', kind: 'cv' },
    { id: 'ratio', name: 'RATIO', kind: 'cv' },
    { id: 'lin', name: 'LINEAR', kind: 'cv' },
  ],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }, { id: 're', name: 'RE' }, { id: 'im', name: 'IM' }],
  params: [
    { id: 'freq', name: 'PITCH', min: -4, max: 4, default: -1, unit: 'oct', size: 'l' },
    { id: 'bal', name: 'BALANCE', min: 0, max: 2, default: 0.8, size: 'l' },
    { id: 'ratio', name: 'RATIO', min: 0.25, max: 4, default: 2, curve: 'exp', unit: '×' },
    { id: 'order', name: 'ORDER', min: 2, max: RD_N, default: 5, step: 1 },
    { id: 'split', name: 'SPLIT', min: 1, max: RD_N - 1, default: 2, step: 1 },
    { id: 'lin', name: 'LINEAR', min: 0, max: 2, default: 0 },
    { id: 'lratio', name: 'L·RATIO', min: 0.25, max: 4, default: 1, curve: 'exp', unit: '×' },
    { id: 'choir', name: 'CHOIR', min: 0, max: 1, default: 0.6 },
  ],
  publish: ['zx', 'zy', 'n'],
  live: { freq: 'fo', bal: 'bl', ratio: 'rl', lin: 'll' },
  init(sr) {
    return { sr, zr: new Float64Array(RD_N), zi: new Float64Array(RD_N), zx: new Float32Array(RD_N), zy: new Float32Array(RD_N),
      n: 0, m: 0, ph: 0, da: 0, db: 0, fo: 0, bl: 0, rl: 1, ll: 0, ca: 1, cb: 1, cnt: 0 }
  },
  tick(i, o, p, s) {
    const sr = s.sr
    const n = p[3] | 0, m = Math.min(p[4] | 0, n - 1)
    let bal = p[1] + i[1] * 0.2; bal = bal < 0 ? 0 : bal > 3 ? 3 : bal
    let rat = p[2] * Math.pow(2, i[2] < -4 ? -4 : i[2] > 4 ? 4 : i[2]); rat = rat < 0.125 ? 0.125 : rat > 8 ? 8 : rat
    let lin = p[5] + i[3] * 0.2; lin = lin < 0 ? 0 : lin > 3 ? 3 : lin
    s.fo = p[0] + i[0]; s.bl = bal; s.rl = rat; s.ll = lin
    let f0 = 261.6256 * Math.pow(2, s.fo); if (f0 > sr * 0.2) f0 = sr * 0.2
    const fresh = n !== s.n || m !== s.m
    if (fresh) { s.n = n; s.m = m; s.ca = rdCrit(n, m); s.cb = n > 2 ? rdCrit(n, 1) : 1; rdSeed(s.zr, s.zi, n) }
    // the three coefficients: c turns N times per period, a and b turn with it when their ratios are 1 and slip otherwise
    const dt = f0 / sr
    let ph = s.ph + dt; if (ph >= 1) ph -= 1
    let da = s.da + dt * (rat - 1); da -= Math.floor(da)
    let db = s.db + dt * (p[6] - 1); db -= Math.floor(db)
    s.ph = ph; s.da = da; s.db = db
    const tc = RD_TAU * n * ph, ta = RD_TAU * (n - m) * (ph + da), tb = RD_TAU * (n - 1) * (ph + db)
    const A = bal * s.ca, B = m > 1 ? lin * s.cb : 0
    const ar = A * Math.cos(ta), ai = A * Math.sin(ta), br = B * Math.cos(tb), bi = B * Math.sin(tb), cr = Math.cos(tc), ci = Math.sin(tc)
    let res = rdStep(s.zr, s.zi, n, m, ar, ai, br, bi, cr, ci)
    for (let k = fresh ? 60 : 2; k > 0 && res > 1e-9; k--) res = rdStep(s.zr, s.zi, n, m, ar, ai, br, bi, cr, ci)
    const zr = s.zr, zi = s.zi
    if (!(res < 1e12)) { rdSeed(s.zr, s.zi, n) } // a root got lost (NaN or runaway): start the constellation again
    // readout: root 0 in the centre, the others fading with CHOIR and fanned out left and right. Each root is levelled by
    // |z|^-½ so the small inner roots are not drowned by the large outer ones
    const ch = p[7]
    let yl = 0, yr = 0, w = 1, e0 = 0, e1 = 0, norm = 0
    for (let j = 0; j < n; j++) {
      const x = zr[j], y = zi[j], g = 1 / Math.sqrt(Math.sqrt(x * x + y * y + 1e-12))
      const v = x * g
      if (j === 0) { e0 = v; e1 = y * g; yl += v * 0.7071; yr += v * 0.7071 }
      else { const side = (j & 1) ? 1 : -1, pan = 0.5 + side * 0.5 * ((j + 1) >> 1) / (n >> 1); yl += v * w * Math.sqrt(1 - pan); yr += v * w * Math.sqrt(pan) }
      norm += w * w; w *= ch
    }
    const gain = 5 * 1.25 / Math.sqrt(norm < 1 ? 1 : norm)
    o[0] = yl * gain; o[1] = yr * gain; o[2] = e0 * 5; o[3] = e1 * 5
    if (++s.cnt >= 256) { s.cnt = 0; for (let j = 0; j < RD_N; j++) { s.zx[j] = j < n ? zr[j] : 0; s.zy[j] = j < n ? zi[j] : 0 } }
  },
  css: \`--panel: linear-gradient(180deg, #2b1a0c, #0e0906); --accent: #ff9a3c; --ink: #fff0e0;
    & .mod-name { letter-spacing: .34em }
    & .mod-params { display: grid; grid-template-columns: repeat(4, 1fr); row-gap: 4px }\`,

  // RACK look: the equation in slow motion. Left, the roots in the complex plane with their trails (the ringed one is
  // RE/IM); right, how fast each root turns, in multiples of the pitch, scrolling: the unison is one line at ×1 that forks
  // when BALANCE passes 1. Both follow the CVs. The audio does this 110 or 440 times a second; here one turn takes 2.5 s.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      k.frame({ sub: 'ROOT OSC' })
      const s = k.screen(8, 30, 130, 130), z = k.screen(W - 138, 30, 130, 130)
      const sg = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2), X2 = W - 136
      k.slider('freq', 8, 166, 128, { label: 'PITCH', bipolar: true, format: v => sg(v) + ' OCT' })
      k.slider('bal', X2, 166, 128, { label: 'BALANCE', format: v => Math.abs(v - 1) < 0.005 ? 'CRITICAL' : v.toFixed(2) })
      k.slider('ratio', 8, 196, 128, { label: 'RATIO', format: v => '×' + v.toFixed(2) })
      k.slider('choir', X2, 196, 128, { label: 'CHOIR', format: v => R(v * 100) + '%' })
      k.stepper('order', 8, 226, 128, { label: 'ORDER' })
      k.stepper('split', X2, 226, 128, { label: 'SPLIT' })
      k.slider('lin', 8, 256, 128, { label: 'LINEAR', format: v => v < 0.005 ? 'OFF' : v.toFixed(2) })
      k.slider('lratio', X2, 256, 128, { label: 'L·RATIO', format: v => '×' + v.toFixed(2) })
      k.bay(6, 292, W - 12, 102)
      k.label(11, 308, 'IN', { size: 8 }); k.label(11, 352, 'OUT', { size: 8 })
      k.jackRow(['voct', 'bal', 'ratio', 'lin'].map(id => [id, 'in']), 28, 316, W - 36)
      k.jackRow(['l', 'r', 're', 'im'].map(id => [id, 'out']), 28, 360, W - 36)

      const TR = 28, SUB = 12, SPEED = 0.4 // trail length, solver steps per frame, turns of the pitch per second
      const zr = new Float64Array(RD_N), zi = new Float64Array(RD_N), arg = new Float64Array(RD_N), fq = new Float64Array(RD_N).fill(1)
      const tx = new Float32Array(RD_N * TR), ty = new Float32Array(RD_N * TR)
      const HW = z.w - 2, hist = new Float32Array(HW * RD_N).fill(NaN)
      let n = 0, m = 0, ph = 0, da = 0, db = 0, tPrev = 0, head = 0, zoom = 1.4, ca = 1, cb = 1
      const CX = s.w >> 1, CY = s.h >> 1, RR = CX - 6
      const TOP = 8, BOT = z.h - 9, yOf = f => { const a = Math.abs(f), o = a < 0.125 ? -3 : a > 8 ? 3 : Math.log2(a); return R(BOT - (o + 3) / 6 * (BOT - TOP)) }

      k.tick(t => {
        const nn = h.get('order') | 0, mm = Math.min(h.get('split') | 0, nn - 1)
        const bal = Math.min(3, Math.max(0, h.live('bal'))), rat = h.live('ratio'), lin = Math.min(3, Math.max(0, h.live('lin'))), lr = h.get('lratio')
        const fresh = nn !== n || mm !== m
        if (fresh) { n = nn; m = mm; ca = rdCrit(n, m); cb = n > 2 ? rdCrit(n, 1) : 1; rdSeed(zr, zi, n); fq.fill(1); hist.fill(NaN) }
        const adv = Math.min(0.1, Math.max(0, t - tPrev)) * SPEED, d = adv / SUB
        tPrev = t
        const A = bal * ca, B = m > 1 ? lin * cb : 0
        let big = 0
        for (let j = 0; j < n; j++) arg[j] = 0
        for (let u = 0; u < (fresh ? 1 : SUB); u++) {
          ph += d; ph -= Math.floor(ph); da += d * (rat - 1); da -= Math.floor(da); db += d * (lr - 1); db -= Math.floor(db)
          const tc = RD_TAU * n * ph, ta = RD_TAU * (n - m) * (ph + da), tb = RD_TAU * (n - 1) * (ph + db)
          const ar = A * Math.cos(ta), ai = A * Math.sin(ta), br = B * Math.cos(tb), bi = B * Math.sin(tb), cr = Math.cos(tc), ci = Math.sin(tc)
          const bx = Float64Array.from(zr), by = Float64Array.from(zi)
          let res = 1
          for (let q = fresh ? 80 : 3; q > 0 && res > 1e-9; q--) res = rdStep(zr, zi, n, m, ar, ai, br, bi, cr, ci)
          if (!(res < 1e12)) { rdSeed(zr, zi, n); continue }
          if (!fresh) for (let j = 0; j < n; j++) arg[j] += Math.atan2(bx[j] * zi[j] - by[j] * zr[j], bx[j] * zr[j] + by[j] * zi[j]) // how far each root turned
        }
        for (let j = 0; j < n; j++) {
          if (adv > 0 && !fresh) fq[j] += (arg[j] / (RD_TAU * adv) - fq[j]) * 0.07
          const mg = Math.hypot(zr[j], zi[j]); if (mg > big) big = mg
          tx[j * TR + head] = zr[j]; ty[j * TR + head] = zi[j]
        }
        if (fresh) for (let j = 0; j < n; j++) for (let q = 0; q < TR; q++) { tx[j * TR + q] = zr[j]; ty[j * TR + q] = zi[j] }
        head = (head + 1) % TR
        const want = Math.max(1.4, big * 1.12); zoom += (want - zoom) * (want > zoom ? 0.5 : 0.05)
        const sc = RR / zoom

        // ---- the plane
        s.clear(P.void)
        for (let x = 2; x < s.w - 1; x += 4) s.px(x, CY, P.a0)
        for (let y = 2; y < s.h - 1; y += 4) s.px(CX, y, P.a0)
        s.circle(CX, CY, R(sc), P.a0)
        for (let j = n - 1; j >= 0; j--) {
          const pts = []
          for (let q = 0; q < TR; q++) { const e = j * TR + (head + q) % TR; pts.push([R(CX + tx[e] * sc), R(CY - ty[e] * sc)]) }
          s.path(pts, j === 0 ? P.a2 : P.a1)
        }
        for (let j = n - 1; j >= 0; j--) {
          const x = R(CX + zr[j] * sc), y = R(CY - zi[j] * sc)
          s.circle(x, y, 2, P.a3, true); s.px(x, y, P.white)
          if (j === 0) s.circle(x, y, 4, P.white)
        }
        const near = Math.abs(bal - 1) < 0.03, state = near ? 'BREAK' : bal < 1 ? 'UNISON' : 'CHORD'
        s.text(1, 1, 'N' + n + ' M' + m, P.dim)
        s.text(s.w - s.textW(state) - 1, 1, state, near ? P.gold : bal < 1 ? P.dim : P.lime)
        const bt = 'BAL ' + bal.toFixed(2); s.text(1, s.h - 6, bt, Math.abs(bal - h.get('bal')) > 0.005 ? P.teal : P.dim)

        // ---- the voices: how fast each root turns, × the pitch, three octaves either side
        hist.copyWithin(0, RD_N); for (let j = 0; j < RD_N; j++) hist[(HW - 1) * RD_N + j] = j < n ? fq[j] : NaN
        z.clear(P.void)
        for (let o = 0; o <= 6; o++) { const y = R(BOT - o / 6 * (BOT - TOP)); for (let x = 1; x < z.w - 1; x += o === 3 ? 2 : 6) z.px(x, y, o === 3 ? P.a1 : P.a0) }
        for (let c = 0; c < HW; c++) for (let j = 0; j < n; j++) {
          const f = hist[c * RD_N + j]; if (f !== f) continue
          z.px(1 + c, yOf(f), f < 0 ? P.a1 : c > HW - 4 ? P.white : j === 0 ? P.a3 : P.a2) // dim = turning backwards
        }
        let sum = 0; for (let j = 0; j < n; j++) sum += fq[j]
        z.text(1, 1, 'VOICES', P.dim)
        const st = 'SUM X' + sum.toFixed(2); z.text(z.w - z.textW(st) - 1, 1, st, Math.abs(sum - n) < 0.05 ? P.lime : P.dim)
        z.text(1, BOT + 3, 'X PITCH, 1/8 TO 8', P.dim)
        k.status(state)
      }, 20)
    },
  } },
}
`;export{t as default};
