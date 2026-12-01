const e=`// TILT — line synthesis. A sound is a set of straight lines in the time–pitch plane, and the whole set can be turned.
// One loop of RATE is the plane's width, RANGE octaves above the played pitch its height. Each of up to eight lines has
// one number, its place (P1…P8), and they all share one ANGLE:
//   0°    the lines stand upright: each is a click, and the places are when in the loop they fall (a rhythm)
//   90°   the lines lie flat: each is a steady sine, and the places are how high they sit (a chord)
//   between, every line is a glissando: near 0° short falling zaps, near 90° slow glides that almost hold a chord,
//   past 90° they rise, and at 180° the rhythm is back, reversed in time
// So a rhythm and a chord are the same eight numbers seen from two sides, and ANGLE moves between them through every
// glissando in between. Additive synthesis is the special case 90°, an impulse rhythm the case 0°.
// The default places are the first eight harmonics on the pitch axis: a harmonic tone at 90°, an accelerating rhythm at 0°.
const TL_N = 8, TL_TAU = 6.283185307179586, TL_RAD = Math.PI / 180

export default {
  id: 'tilt',
  name: 'TILT',
  category: 'source',
  description: 'Line oscillator: up to eight straight lines in the time–pitch plane, turned together by ANGLE. At 0° each line is a click and its place P1…P8 is when in the loop it falls (a rhythm); at 90° each is a steady sine and the same place is how high it sits (a chord); in between they are glissandi, falling below 90° and rising above, and 180° is the rhythm reversed. RATE is the loop (CLOCK sets it to the clock period, RESET restarts it), RANGE the height of the plane in octaves above the played pitch, LINES how many of the eight sound, EDGE how much each line is sharpened with overtones. ANGLE cv 18° per volt. GATE out is high while any line sounds.',
  hp: 14,
  material: 'graphite',
  accent: '#7fe0c0',
  poly: true,
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'angle', name: 'ANGLE', kind: 'cv' },
    { id: 'clk', name: 'CLOCK', kind: 'trig', default: NaN },
    { id: 'reset', name: 'RESET', kind: 'trig' },
  ],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }, { id: 'gate', name: 'GATE', kind: 'gate' }],
  params: [
    { id: 'angle', name: 'ANGLE', min: 0, max: 180, default: 90, unit: '°', size: 'l' },
    { id: 'freq', name: 'PITCH', min: -4, max: 4, default: -1, unit: 'oct' },
    { id: 'range', name: 'RANGE', min: 0.5, max: 6, default: 3, unit: 'oct' },
    { id: 'rate', name: 'RATE', min: 0.05, max: 20, default: 0.5, curve: 'exp', unit: 'Hz' },
    { id: 'lines', name: 'LINES', min: 1, max: TL_N, default: 6, step: 1 },
    { id: 'edge', name: 'EDGE', min: 0, max: 1, default: 0.2 },
    { id: 'p1', name: 'P1', min: 0, max: 1, default: 0, size: 's' },
    { id: 'p2', name: 'P2', min: 0, max: 1, default: 0.3333, size: 's' },
    { id: 'p3', name: 'P3', min: 0, max: 1, default: 0.5283, size: 's' },
    { id: 'p4', name: 'P4', min: 0, max: 1, default: 0.6667, size: 's' },
    { id: 'p5', name: 'P5', min: 0, max: 1, default: 0.774, size: 's' },
    { id: 'p6', name: 'P6', min: 0, max: 1, default: 0.8617, size: 's' },
    { id: 'p7', name: 'P7', min: 0, max: 1, default: 0.9358, size: 's' },
    { id: 'p8', name: 'P8', min: 0, max: 1, default: 1, size: 's' },
  ],
  publish: ['u', 'v'],
  live: { angle: 'al', freq: 'fo', rate: 'rl' },
  init(sr) {
    return { sr, u: 0, ph: new Float64Array(TL_N), a: new Float64Array(TL_N), v: new Float32Array(TL_N).fill(-1), lc: 0, lr: 0, cn: 0, cper: 0, al: 90, fo: 0, rl: 0.5 }
  },
  tick(i, o, p, s) {
    const sr = s.sr
    // the loop: internal, or the clock's period, restarted by RESET
    const ck = i[2]
    if (ck === ck) { s.cn++; if (ck > 1 && s.lc <= 1) { if (s.cn > 32 && s.cn < sr * 30) s.cper = s.cn; s.cn = 0 } s.lc = ck } else s.cper = 0
    const rate = s.cper > 0 ? sr / s.cper : p[3]
    if (i[3] > 1 && s.lr <= 1) s.u = 0
    s.lr = i[3]
    let u = s.u + rate / sr; if (u >= 1) u -= 1
    s.u = u; s.rl = rate
    let ang = p[0] + i[1] * 18; ang = ang < 0 ? 0 : ang > 180 ? 180 : ang
    s.al = ang; s.fo = p[1] + i[0]
    // a line through the plane's centre offset by d: (u − ½)·cos + (v − ½)·sin = d. The slope is kept finite: the
    // steepest line still takes about a millisecond to cross, which is a click
    const sn = Math.sin(ang * TL_RAD), cs = Math.cos(ang * TL_RAD), lim = rate * 0.0012
    const den = sn < lim ? lim : sn
    const f0 = 261.6256 * Math.pow(2, s.fo), range = p[2], n = p[4] | 0, edge = p[5], top = sr * 0.45
    // short lines are louder, so a click and a held tone carry comparable weight
    const span = den / (cs < 0 ? -cs : cs + 1e-9), gain = span >= 1 ? 1 : 1 + 2 * (1 - Math.sqrt(span))
    let yl = 0, yr = 0, any = 0
    for (let k = 0; k < TL_N; k++) {
      let amp = 0, v = -1
      if (k < n) {
        const d = p[6 + k] - 0.5
        // where the line is at this moment of the loop (the plane is one loop wide: a line that has left it is silent
        // until the loop comes round again)
        v = 0.5 + (d - (u - 0.5) * cs) / den
        if (v > -0.04 && v < 1.04) { const e = v < 0 ? 1 + v * 25 : v > 1 ? 1 - (v - 1) * 25 : 1; amp = e * e * (3 - 2 * e); v = v < 0 ? 0 : v > 1 ? 1 : v } else v = -1 // fades just outside the plane
      }
      // the amplitude follows in about a millisecond, so entries, exits and the loop seam do not click
      const a = s.a[k] + (amp - s.a[k]) * 0.02; s.a[k] = a
      if (v >= 0) s.v[k] = v; else if (a < 1e-4) s.v[k] = -1
      if (a < 1e-5) continue
      const vv = s.v[k] < 0 ? 0 : s.v[k]
      let f = f0 * Math.pow(2, range * vv); if (f > top) f = top
      let ph = s.ph[k] + f / sr; if (ph >= 1) ph -= 1
      s.ph[k] = ph
      const x = Math.sin(TL_TAU * ph), y = (x + edge * 0.5 * Math.sin(2 * TL_TAU * ph + 1) * (2 * f < top ? 1 : 0) + edge * 0.33 * Math.sin(3 * TL_TAU * ph) * (3 * f < top ? 1 : 0)) * a
      const pan = 0.5 + 0.36 * ((k & 1) ? 1 : -1) * (0.4 + 0.6 * k / TL_N)
      yl += y * (1 - pan); yr += y * pan
      if (a > 0.2) any = 1
    }
    const g = gain * 5.5 / Math.sqrt(n < 1 ? 1 : n)
    o[0] = yl * g; o[1] = yr * g; o[2] = any * 10
  },
}
`;export{e as default};
