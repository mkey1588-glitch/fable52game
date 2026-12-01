const n=`// REVENANT — coherence synthesis. An ensemble of up to 64 identical oscillators that never stop and are never faded:
// each runs at the played pitch plus a small detuning of its own. Loudness is not an amplitude, it is agreement.
// STRIKE puts them in phase; their detunings pull them apart into a quiet cloud that still holds all the energy, so
// it can come back. ORDER 1 realigns them on an even comb (1/RETURN); CANON spreads harmonic k by k^CANON for
// fractional revivals. FLIP conjugates all phases (spin-echo π pulse): the past plays back reversed. FLOW scrubs
// ensemble time; IN drives the ensemble with audio that FLIP replays reversed. Now with an SVGA skin that plots the
// 64 phasors live.
const RV_M = 64, RV_H = 32, RV_B = 16, RV_TAU = 6.283185307179586
const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export default {
  id: 'revenant',
  name: 'REVENANT',
  category: 'source',
  description: 'Coherence oscillator: an ensemble of up to 64 detuned oscillators whose loudness is their agreement. STRIKE (gate or trigger; its voltage is the velocity) puts them in phase, then they drift apart into a quiet cloud. On an even comb (ORDER 1) they realign every 1/RETURN seconds, so one strike keeps returning; CANON makes harmonic k return k^CANON times as often (an overtone canon: octave at half time, twelfth at thirds). FLIP (trigger) conjugates all phases: the past plays back reversed as swells, also for audio fed into IN. FLOW is the ensemble time: 0 freezes it, negative rewinds (cv 0.2 per volt). FOCUS is the number of oscillators (contrast between hit and cloud), MEMORY the real decay, COLOR the spectral tilt. CLOCK sets RETURN to the clock period. COH out is 0..10 V of phase agreement. It strikes itself once when it starts.',
  hp: 12,
  material: 'graphite',
  accent: '#c9a8ff',
  poly: true,
  version: '1.1.0',
  author: 'hronir',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'strike', name: 'STRIKE', kind: 'trig', default: NaN },
    { id: 'flip', name: 'FLIP', kind: 'trig' },
    { id: 'flow', name: 'FLOW', kind: 'cv' },
    { id: 'clk', name: 'CLOCK', kind: 'trig', default: NaN },
    { id: 'in', name: 'IN', kind: 'audio' },
  ],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }, { id: 'coh', name: 'COH', kind: 'cv' }],
  params: [
    { id: 'freq', name: 'PITCH', min: -4, max: 4, default: -1, unit: 'oct', size: 'l' },
    { id: 'rate', name: 'RETURN', min: 0.05, max: 40, default: 1, curve: 'exp', unit: 'Hz' },
    { id: 'focus', name: 'FOCUS', min: 2, max: RV_M, default: 24, step: 1 },
    { id: 'order', name: 'ORDER', min: 0, max: 1, default: 1 },
    { id: 'canon', name: 'CANON', min: 0, max: 2, default: 0 },
    { id: 'flow', name: 'FLOW', min: -1, max: 1, default: 1 },
    { id: 'memory', name: 'MEMORY', min: 0.2, max: 60, default: 20, curve: 'exp', unit: 's' },
    { id: 'color', name: 'COLOR', min: 0, max: 1, default: 0.5 },
  ],
  displays: [{ id: 'coh', type: 'meter', source: 'coh' }],
  publish: ['coh', 'fan', 'em'],
  live: { freq: 'fo', rate: 'rl', flow: 'fl' },
  init(sr, p, voice) {
    const n = RV_M * RV_H, jit = new Float64Array(RV_M), pl = new Float64Array(RV_M)
    let z = (0x9e3779b9 ^ Math.imul(voice + 1, 0x85ebca6b)) >>> 0
    const rnd = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296 }
    for (let j = 0; j < RV_M; j++) { jit[j] = rnd() * 2 - 1; pl[j] = 0.5 + 0.38 * (rnd() * 2 - 1) }
    return { sr, ph: 0, n: 0, re: new Float64Array(n), im: new Float64Array(n), rc: new Float64Array(n).fill(1), rs: new Float64Array(n), jit, pl,
      w: new Float64Array(RV_H), kg: new Float64Array(RV_H), e: new Float64Array(RV_H * 4), d: new Float64Array(RV_H * 4), br: new Float64Array(RV_H), bi: new Float64Array(RV_H),
      hAct: 1, amp: 0, cu: NaN, cM: 0, cg: NaN, co: NaN, crho: NaN, ccol: NaN, stale: 0, ls: 0, lf: 0, lc: 0, cn: 0, cper: 0, auto: 0, lvl: 0,
      fo: 0, rl: 1, fl: 1, f0: 130.8128, lo: NaN, coh: 0, fan: new Float32Array(RV_M * 2), em: new Float32Array(RV_H), ft: 0 }
  },
  step(s, p, flowIn) {
    const sr = s.sr, M = p[2] | 0, H = RV_H
    const rate = s.cper > 0 ? Math.min(40, sr / s.cper) : p[1]
    let flow = p[5] + (flowIn === flowIn ? flowIn * 0.2 : 0); flow = flow < -2 ? -2 : flow > 2 ? 2 : flow
    s.rl = rate; s.fl = flow < -1 ? -1 : flow > 1 ? 1 : flow
    if (p[7] !== s.ccol || p[4] !== s.cg) {
      const tilt = 2 - 2 * p[7]; let sum = 0
      for (let k = 0; k < H; k++) { s.w[k] = Math.pow(k + 1, -tilt); sum += s.w[k]; s.kg[k] = Math.pow(k + 1, p[4]) }
      s.amp = 5 / Math.max(1, 0.55 * sum); s.ccol = p[7]
    }
    const span = Math.PI * M * rate * RV_B / sr * (1 + (1 - p[3]) * (1 - p[3]))
    let hAct = 1
    while (hAct < H && (hAct + 1) * s.f0 < 0.45 * sr && span * s.kg[hAct] < 2.4) hAct++
    s.hAct = hAct
    const u = RV_TAU * flow * rate * RV_B / sr, rho = p[6] >= 59.9 ? 1 : Math.exp(-RV_B / (sr * p[6]))
    if (u !== s.cu || M !== s.cM || p[4] !== s.cg || p[3] !== s.co || rho !== s.crho) {
      if (M !== s.cM || p[4] !== s.cg || p[3] !== s.co || rho !== s.crho || s.stale++ >= 3 || s.cu !== s.cu) {
        const jk = (1 - p[3]) * (1 - p[3]) * M * 0.5, mid = (M - 1) * 0.5
        for (let j = 0; j < M; j++) {
          const dj = u * (j - mid + jk * s.jit[j])
          for (let k = 0, q = j * H; k < H; k++, q++) { const a = dj * s.kg[k]; s.rc[q] = Math.cos(a) * rho; s.rs[q] = Math.sin(a) * rho }
        }
        s.cu = u; s.cM = M; s.cg = p[4]; s.co = p[3]; s.crho = rho; s.stale = 0
      }
    } else s.stale = 0
    const g = 24 / sr / (1 + s.lvl * s.lvl), re = s.re, im = s.im, rc = s.rc, rs = s.rs, e = s.e, d = s.d, inv = 1 / RV_B, sc = 2 / M
    let a1r = 0, a1i = 0, mag = 0
    for (let k = 0; k < H; k++) {
      let lr = 0, li = 0, rr = 0, ri = 0
      if (k < hAct) {
        const xr = s.br[k] * g, xi = s.bi[k] * g
        for (let j = 0, q = k; j < M; j++, q += H) {
          const a = re[q], b = im[q], nr = a * rc[q] - b * rs[q] + xr, ni = a * rs[q] + b * rc[q] + xi
          re[q] = nr; im[q] = ni
          const l = s.pl[j < M - 1 - j ? j : M - 1 - j]; lr += l * nr; li += l * ni; rr += (1 - l) * nr; ri += (1 - l) * ni
          if (k === 0) { a1r += nr; a1i += ni; mag += nr < 0 ? -nr : nr; mag += ni < 0 ? -ni : ni }
        }
      }
      s.br[k] = 0; s.bi[k] = 0
      const q = k * 4
      d[q] = (lr * sc - e[q]) * inv; d[q + 1] = (li * sc - e[q + 1]) * inv; d[q + 2] = (rr * sc - e[q + 2]) * inv; d[q + 3] = (ri * sc - e[q + 3]) * inv
    }
    const tot = Math.sqrt(a1r * a1r + a1i * a1i)
    s.coh = mag > 1e-9 ? Math.min(1, tot * 1.2732 / mag) : 0
    s.lvl = mag / M * 0.7854
    if (++s.ft >= 32) {
      s.ft = 0
      for (let j = 0; j < RV_M; j++) { s.fan[j * 2] = j < M ? re[j * H] : 0; s.fan[j * 2 + 1] = j < M ? im[j * H] : 0 }
      for (let k = 0; k < H; k++) { const q = k * 4, x = e[q] + e[q + 2], y = e[q + 1] + e[q + 3]; s.em[k] = Math.sqrt(x * x + y * y) * 0.5 }
    }
  },
  tick(i, o, p, s) {
    const H = RV_H, M = p[2] | 0
    const oct = p[0] + i[0]
    if (oct !== s.lo) { s.lo = oct; s.fo = oct; let f = 261.6256 * Math.pow(2, oct); const top = s.sr * 0.45; s.f0 = f < 1 ? 1 : f > top ? top : f }
    const st = i[1]
    let vel = 0
    if (!s.auto) { s.auto = 1; vel = 1 }
    if (st === st) { if (st > 1 && s.ls <= 1) vel = st > 10 ? 1 : st * 0.1; s.ls = st }
    if (vel > 0) { const im = s.im, w = s.w; if (s.amp === 0) this.step(s, p, 0); for (let j = 0; j < M; j++) for (let k = 0, q = j * H; k < H; k++, q++) im[q] -= vel * w[k] }
    if (i[2] > 1 && s.lf <= 1) { const im = s.im; for (let q = 0, n = RV_M * H; q < n; q++) im[q] = -im[q] }
    s.lf = i[2]
    const ck = i[4]
    if (ck === ck) { s.cn++; if (ck > 1 && s.lc <= 1) { if (s.cn < s.sr * 30 && s.cn > 32) s.cper = s.cn; s.cn = 0 } s.lc = ck } else s.cper = 0
    if (s.n-- <= 0) { s.n = RV_B - 1; this.step(s, p, i[3]) }
    s.ph += s.f0 / s.sr; if (s.ph >= 1) s.ph -= 1
    const c1 = Math.cos(RV_TAU * s.ph), s1 = Math.sin(RV_TAU * s.ph), e = s.e, d = s.d, x = i[5], hAct = s.hAct
    let cr = c1, ci = s1, yl = 0, yr = 0
    for (let k = 0, q = 0; k < hAct; k++, q += 4) {
      yl += e[q] * cr - e[q + 1] * ci; yr += e[q + 2] * cr - e[q + 3] * ci
      s.br[k] += x * cr; s.bi[k] -= x * ci
      const t = cr * c1 - ci * s1; ci = cr * s1 + ci * c1; cr = t
    }
    for (let q = 0, n = H * 4; q < n; q++) e[q] += d[q]
    yl *= s.amp; yr *= s.amp
    let a = yl < 0 ? -yl : yl; if (a > 8) { a = 8 + (a - 8) / (1 + (a - 8) * 0.25); yl = yl < 0 ? -a : a }
    a = yr < 0 ? -yr : yr; if (a > 8) { a = 8 + (a - 8) / (1 + (a - 8) * 0.25); yr = yr < 0 ? -a : a }
    o[0] = yl; o[1] = yr; o[2] = s.coh * 10
  },

  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal, TAU = 6.283185307
      k.frame({ sub: 'COHERENCE OSC ▸ 64·FOLD' })
      const s = k.screen(8, 28, 224, 120)

      k.slider('freq', 8, 156, 100, { label: 'PITCH', format: v => {
        const st = Math.round(v * 12)
        return NOTE[((st % 12) + 12) % 12] + (4 + Math.floor(st / 12))
      } })
      k.slider('rate', 124, 156, 100, { label: 'RETURN', format: v => v < 1 ? (v * 1000).toFixed(0) + ' MS' : v.toFixed(2) + ' HZ' })
      k.stepper('focus', 8, 186, 100, { label: 'FOCUS', wrap: false, format: v => Math.round(v) + ' OSC' })
      k.slider('order', 124, 186, 100, { label: 'ORDER', format: v => v < 0.5 ? 'ODD ' + (v * 200).toFixed(0) + '%' : 'EVEN ' + ((v - 0.5) * 200).toFixed(0) + '%' })
      k.slider('canon', 8, 216, 100, { label: 'CANON', format: v => v.toFixed(2) })
      k.slider('flow', 124, 216, 100, { label: 'FLOW', format: v => (v < -0.01 ? '◂ ' : v > 0.01 ? '▸ ' : '— ') + Math.abs(v).toFixed(2) })
      k.slider('memory', 8, 246, 100, { label: 'MEMORY', format: v => v < 10 ? v.toFixed(1) + ' S' : v.toFixed(0) + ' S' })
      k.slider('color', 124, 246, 100, { label: 'COLOR', format: v => (v * 100).toFixed(0) + '%' })

      k.bay(6, 278, 228, 80)
      k.jackRow([['voct', 'in'], ['strike', 'in'], ['flip', 'in'], ['flow', 'in'], ['clk', 'in'], ['in', 'in']], 6, 294, 228)
      k.jackRow([['l', 'out'], ['r', 'out'], ['coh', 'out']], 6, 332, 228)

      let coh = 0, lastFrame = 0, strikeFlash = 0
      const fan = new Float32Array(RV_M * 2), em = new Float32Array(RV_H)
      h.on('frame', d => {
        if (typeof d.coh === 'number') {
          if (d.coh > coh + 0.15) strikeFlash = 1
          coh = d.coh
        }
        if (d.fan) { const n = Math.min(fan.length, d.fan.length); for (let i = 0; i < n; i++) fan[i] = d.fan[i] }
        if (d.em) { const n = Math.min(em.length, d.em.length); for (let i = 0; i < n; i++) em[i] = d.em[i] }
        lastFrame = performance.now()
      })

      k.tick(t => {
        const live = h.powered && performance.now() - lastFrame < 500
        s.clear(P.void)
        strikeFlash *= 0.86

        const CX = 28, CY = 30, R = 24
        for (let x = CX - R - 1; x <= CX + R + 1; x += 2) s.px(x, CY, P.a0)
        for (let y = CY - R - 1; y <= CY + R + 1; y += 2) s.px(CX, y, P.a0)
        const circC = strikeFlash > 0.1 ? P.gold : coh > 0.5 ? P.teal : P.a1
        for (let j = 0; j < 36; j++) {
          const a = j / 36 * TAU
          s.px(CX + Math.round(Math.cos(a) * R), CY + Math.round(Math.sin(a) * R), circC)
        }
        for (const [dx, dy] of [[R + 1, 0], [-R - 1, 0], [0, R + 1], [0, -R - 1]]) s.px(CX + dx, CY + dy, P.dim)

        const M = Math.round(h.get('focus'))
        let maxM = 1e-6
        for (let j = 0; j < M; j++) {
          const m = Math.hypot(fan[j * 2], fan[j * 2 + 1])
          if (m > maxM) maxM = m
        }
        const scale = R / maxM

        let sumR = 0, sumI = 0
        for (let j = 0; j < M; j++) { sumR += fan[j * 2]; sumI += fan[j * 2 + 1] }
        const vr = M ? sumR / M : 0, vi = M ? sumI / M : 0
        const vx = CX + Math.round(vr * scale)
        const vy = CY + Math.round(vi * scale)

        for (let j = 0; j < M; j++) {
          const re = fan[j * 2], im = fan[j * 2 + 1]
          const px = CX + Math.round(re * scale)
          const py = CY + Math.round(im * scale)
          const c = j === 0 ? P.gold : strikeFlash > 0.4 ? P.white : coh > 0.7 ? P.lime : coh > 0.3 ? P.teal : P.a2
          s.px(px, py, c)
        }
        const steps = Math.max(Math.abs(vx - CX), Math.abs(vy - CY)) + 1
        for (let i = 1; i <= steps; i++) {
          const x = CX + Math.round((vx - CX) * i / steps)
          const y = CY + Math.round((vy - CY) * i / steps)
          s.px(x, y, P.gold)
        }
        s.rect(vx - 1, vy - 1, 3, 3, P.gold); s.px(vx, vy, P.white)

        const EX = 60, EY0 = 6, EH = 48
        s.text(EX, 1, 'HARMONICS', P.dim)
        let maxE = 1e-6
        for (let i = 0; i < RV_H; i++) if (em[i] > maxE) maxE = em[i]
        for (let i = 0; i < RV_H; i++) {
          const v = em[i] / maxE
          const bh = Math.max(v > 0.01 ? 1 : 0, Math.round(v * EH))
          const bx = EX + i + Math.floor(i / 8)
          if (bh > 0) {
            const c = i === 0 ? P.gold : i < 4 ? P.teal : i < 12 ? P.ink : P.a2
            s.rect(bx, EY0 + EH - bh, 1, bh, c)
          }
          if (i % 8 === 0) s.px(bx, EY0 + EH + 1, P.dim)
        }

        s.text(1, 1, 'PHASE', coh > 0.5 ? P.lime : P.dim)
        const pct = Math.round(coh * 100)
        const txt = 'COH ' + pct + '%'
        s.text(1, s.h - 7, txt, pct > 60 ? P.gold : pct > 20 ? P.teal : P.dim)
        const rtxt = h.get('rate') < 1 ? (h.get('rate') * 1000).toFixed(0) + 'MS' : h.get('rate').toFixed(1) + 'HZ'
        s.text(s.w - 1 - s.textW(rtxt), s.h - 7, rtxt, P.a2)

        k.status(live ? 'COH ' + pct + '%' : 'IDLE')
      }, 20)
    },
  } },
}
`;export{n as default};
