const n=`export default {
  id: 'spring',
  art: '/skins/spring.webp',
  name: 'SPRING',
  category: 'effect',
  hp: 10,
  poly: false,
  version: '1.1.0',
  author: 'hronir',
  material: 'graphite',
  accent: '#ff9a2a',
  description: 'Dispersive spring tank reverb with a full CV bay — TENSION, DECAY, DAMP, WARBLE, BOING and MIX all take ±5V CV on top of their knobs. Paired allpass chirp lines, warbling delays, tanh twang. Transients boing; sustained tones ring metallic. After Smith/Välimäki.',

  inputs: [
    { id: 'l', name: 'IN L' },
    { id: 'r', name: 'IN R', default: NaN },
    { id: 'tension', name: 'TENS', kind: 'cv', default: 0 },
    { id: 'decay', name: 'DEC', kind: 'cv', default: 0 },
    { id: 'damp', name: 'DAMP', kind: 'cv', default: 0 },
    { id: 'warble', name: 'WRB', kind: 'cv', default: 0 },
    { id: 'boing', name: 'BOING', kind: 'cv', default: 0 },
    { id: 'mix', name: 'MIX', kind: 'cv', default: 0 },
  ],
  outputs: [
    { id: 'l', name: 'OUT L' },
    { id: 'r', name: 'OUT R' },
  ],
  params: [
    { id: 'tension', name: 'TENSION', min: 0, max: 1, default: 0.5, size: 'l' },
    { id: 'decay', name: 'DECAY', min: 0, max: 1, default: 0.55, size: 'l' },
    { id: 'damp', name: 'DAMP', min: 1000, max: 10000, default: 4000, curve: 'exp', unit: 'Hz' },
    { id: 'lowcut', name: 'LOW CUT', min: 20, max: 500, default: 150, curve: 'exp', unit: 'Hz' },
    { id: 'warble', name: 'WARBLE', min: 0, max: 1, default: 0.2 },
    { id: 'boing', name: 'BOING', min: 0, max: 1, default: 0.3 },
    { id: 'width', name: 'WIDTH', min: 0, max: 1.5, default: 1 },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 0.3 },
  ],
  displays: [{ id: 'lvl', type: 'meter', source: 'level' }],
  publish: ['level'],
  live: { tension: 'te', decay: 'de', damp: 'da', warble: 'wa', boing: 'bo', mix: 'mi' },

  init(sr) {
    const M = 80
    const dLen = 4096
    const spring = (seed) => ({
      z: new Float32Array(M),
      buf: new Float32Array(dLen),
      mask: dLen - 1,
      w: 0,
      lp: 0,
      hp1: 0, hp2: 0,
      lfo: seed,
    })
    return {
      sr, M, dLen,
      L: spring(0.3), R: spring(2.7),
      dcL: 0, dcR: 0,
      level: 0,
      dn: 1e-20,
      te: 0.5, de: 0.55, da: 4000, wa: 0.2, bo: 0.3, mi: 0.3,
    }
  },

  tick(i, o, p, s) {
    // ---- CV routing (±5V shifts around the knob) ----
    let tens = p[0] + i[2] * 0.1
    if (tens < 0) tens = 0; else if (tens > 1) tens = 1
    let dec = p[1] + i[3] * 0.1
    if (dec < 0) dec = 0; else if (dec > 1) dec = 1
    let damp = p[2] * Math.pow(2, i[4] * 0.2)
    if (damp < 1000) damp = 1000; else if (damp > 10000) damp = 10000
    const lowcut = p[3]
    let warble = p[4] + i[5] * 0.1
    if (warble < 0) warble = 0; else if (warble > 1) warble = 1
    let boing = p[5] + i[6] * 0.1
    if (boing < 0) boing = 0; else if (boing > 1) boing = 1
    const width = p[6]
    let mix = p[7] + i[7] * 0.1
    if (mix < 0) mix = 0; else if (mix > 1) mix = 1
    s.te = tens; s.de = dec; s.da = damp; s.wa = warble; s.bo = boing; s.mi = mix

    const inL = i[0], inR = i[1] !== i[1] ? i[0] : i[1]
    const sr = s.sr, M = s.M

    // Input lowcut
    const hpCoef = 1 - Math.exp(-6.283185 * lowcut / sr)
    s.dcL += hpCoef * (inL + s.dn - s.dcL)
    s.dcR += hpCoef * (inR + s.dn - s.dcR)
    const hL = inL - s.dcL
    const hR = inR - s.dcR

    const a = 0.4 + tens * 0.5
    const a2 = a + 0.03 < 0.94 ? a + 0.03 : 0.94
    const dampCoef = 1 - Math.exp(-6.283185 * damp / sr)
    const loopHpCoef = 1 - Math.exp(-6.283185 * (lowcut * 2) / sr)
    const decayG = 0.3 + dec * 0.68
    s.dn = -s.dn

    // -- Spring L --
    const SL = s.L
    SL.lfo += 6.283185 * 1.3 / sr
    if (SL.lfo > 6.283185) SL.lfo -= 6.283185
    const dL = 820 + warble * 60 * Math.sin(SL.lfo), iL = dL | 0, fL = dL - iL
    const aL = SL.buf[(SL.w - iL) & SL.mask]
    const fbL = aL + (SL.buf[(SL.w - iL - 1) & SL.mask] - aL) * fL
    let yL = (hL * 0.5 + fbL * decayG) + s.dn
    for (let j = 0; j < M; j++) {
      const u = yL + a * SL.z[j]
      yL = -a * u + SL.z[j]
      SL.z[j] = u
    }
    SL.lp += dampCoef * (yL - SL.lp)
    SL.hp1 += loopHpCoef * (SL.lp - SL.hp1)
    SL.hp2 += loopHpCoef * (SL.lp - SL.hp1 - SL.hp2)
    yL = SL.lp - SL.hp1 - SL.hp2
    yL = Math.tanh(yL * (1 + boing * 3)) * (1 - boing * 0.2)
    SL.buf[SL.w] = yL
    SL.w = (SL.w + 1) & SL.mask

    // -- Spring R --
    const SR = s.R
    SR.lfo += 6.283185 * 1.73 / sr
    if (SR.lfo > 6.283185) SR.lfo -= 6.283185
    const dR = 950 + warble * 70 * Math.cos(SR.lfo), iR = dR | 0, fR = dR - iR
    const aR = SR.buf[(SR.w - iR) & SR.mask]
    const fbR = aR + (SR.buf[(SR.w - iR - 1) & SR.mask] - aR) * fR
    let yR = (hR * 0.5 + fbR * decayG) + s.dn
    for (let j = 0; j < M; j++) {
      const u = yR + a2 * SR.z[j]
      yR = -a2 * u + SR.z[j]
      SR.z[j] = u
    }
    SR.lp += dampCoef * (yR - SR.lp)
    SR.hp1 += loopHpCoef * (SR.lp - SR.hp1)
    SR.hp2 += loopHpCoef * (SR.lp - SR.hp1 - SR.hp2)
    yR = SR.lp - SR.hp1 - SR.hp2
    yR = Math.tanh(yR * (1 + boing * 3)) * (1 - boing * 0.2)
    SR.buf[SR.w] = yR
    SR.w = (SR.w + 1) & SR.mask

    const mid = (yL + yR) * 0.5
    const side = (yL - yR) * 0.5 * width
    const wetL = mid + side, wetR = mid - side

    const wetGain = 2.5
    o[0] = inL * (1 - mix) + wetL * mix * wetGain
    o[1] = inR * (1 - mix) + wetR * mix * wetGain

    const amp = Math.abs(o[0]) + Math.abs(o[1])
    const lvl = amp * 0.1
    s.level = lvl > s.level ? lvl : s.level * 0.9995
  },

  css: \`
    --panel: linear-gradient(180deg, #313539ee 0%, #1a1d21f0 50%, #0e1013f5 100%);
    --accent: #ff9a2a;
    --knob-cap: radial-gradient(circle at 34% 28%, rgba(255,255,255,0.6), #ff9a2a 40%, #7a3a08 90%);
    --knob-dot: #ffd98a;

    & .mod-head::after { content: 'FX·SPG ▸ DISPERSIVE TANK · CV BAY'; }

    & .mod-displays {
      padding-top: 8px;
      padding-bottom: 4px;
      background-image:
        url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='18' height='32'><ellipse cx='9' cy='16' rx='4.5' ry='12' fill='none' stroke='%23ff9a2a' stroke-width='1.2' opacity='0.5'/></svg>");
      background-repeat: repeat-x;
      background-position: center center;
    }

    & .disp-meter .fill {
      background: linear-gradient(90deg, #ff9a2a, #ffdc8a);
      box-shadow: 0 0 8px #ff9a2a88;
    }
  \`,

  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff9a2a',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round, TAU = Math.PI * 2
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id)
      k.frame({ sub: 'TANK · CV' })
      const s = k.screen(8, 30, W - 16, 80)
      const c = k.screen(8, 114, W - 16, 56)
      const cw = (W - 24) / 2, c2 = 16 + cw
      const pct = v => R(v * 100) + '%', hz = v => v >= 1000 ? (v / 1000).toFixed(1) + 'K' : R(v) + 'HZ'
      k.slider('tension', 8, 176, cw, { label: 'TENSION', format: pct })
      k.slider('decay', c2, 176, cw, { label: 'DECAY', format: pct })
      k.slider('damp', 8, 206, cw, { label: 'DAMP', format: hz })
      k.slider('lowcut', c2, 206, cw, { label: 'LOW CUT', format: hz })
      k.slider('warble', 8, 236, cw, { label: 'WARBLE', format: pct })
      k.slider('boing', c2, 236, cw, { label: 'BOING', format: pct })
      k.slider('width', 8, 266, cw, { label: 'WIDTH', format: pct })
      k.slider('mix', c2, 266, cw, { label: 'MIX', format: pct })
      k.bay(6, 296, W - 12, 100)
      k.jackRow([['l', 'in'], ['r', 'in'], ['tension', 'in'], ['decay', 'in']], 6, 312, W - 12)
      k.jackRow([['damp', 'in'], ['warble', 'in'], ['boing', 'in'], ['mix', 'in']], 6, 344, W - 12)
      k.jackRow([['l', 'out'], ['r', 'out']], 6, 376, W - 12)

      const M = 80
      const loopT = (a, f, sr) => { const w = TAU * f / sr; return (820 + M * (1 - a * a) / (1 + a * a - 2 * a * Math.cos(w))) / sr }
      const fS = v => v < 1 ? R(v * 1000) + 'MS' : v < 10 ? v.toFixed(1) + 'S' : R(v) + 'S'

      let level = 0, lastFrame = -1e9, tPrev = 0, tLaunch = -1e9
      const pk = [{ c: 0, dir: 1, amp: 0, trav: 0 }, { c: 0, dir: 1, amp: 0, trav: 0 }]
      const launch = t => { for (const p of pk) { p.c = 0; p.dir = 1; p.amp = 1; p.trav = 0 } tLaunch = t }
      h.on('frame', d => {
        if (typeof d.level !== 'number') return
        if (d.level > level * 1.3 + 0.02) launch(tPrev)
        level = d.level; lastFrame = performance.now()
      })

      let sg = false, sAxis = 0, cg = '', cAxis = 0, x0 = 0, y0 = 0, v0 = 0, v1 = 0
      s.on({
        cursor: 'move', fine: true,
        down(x, y) { sg = true; sAxis = 0; x0 = x; y0 = y; v0 = G('tension'); v1 = G('width') },
        move(x, y, ev) {
          const f = 1, dx = x - x0, dy = y - y0
          if (!sAxis && Math.hypot(dx, dy) > 2) sAxis = Math.abs(dx) >= Math.abs(dy) ? 1 : 2
          if (sAxis === 1) h.set('tension', clamp(v0 + dx / 60 * f, 0, 1))
          else if (sAxis === 2) h.set('width', clamp(v1 + dy / 6 * f, 0, 1.5))
        },
        up() { sg = false; if (sAxis) { const id = sAxis === 1 ? 'tension' : 'width'; h.set(id, G(id), true) } else launch(tPrev); sAxis = 0 },
        dbl() { for (const id of ['tension', 'width']) h.set(id, h.param(id).default, true) },
      })
      const FT = 12000, FB = 60, CY0 = 8, CY1 = 24
      const fy = f => CY0 + R(Math.log(FT / f) / Math.log(FT / FB) * (CY1 - CY0))
      c.on({
        cursor: 'move', fine: true,
        down(x, y) { cg = Math.abs(y - fy(G('damp'))) <= Math.abs(y - fy(G('lowcut'))) ? 'damp' : 'lowcut'; cAxis = 0; x0 = x; y0 = y; v0 = G('decay'); v1 = Math.log(G(cg)) },
        move(x, y, ev) {
          const f = 1, dx = x - x0, dy = y - y0, pd = h.param(cg)
          if (!cAxis && Math.hypot(dx, dy) > 2) cAxis = Math.abs(dx) >= Math.abs(dy) ? 1 : 2
          if (cAxis === 1) h.set('decay', clamp(v0 + dx / 60 * f, 0, 1))
          else if (cAxis === 2) h.set(cg, clamp(Math.exp(v1 - dy / (CY1 - CY0) * Math.log(FT / FB) * f), pd.min, pd.max))
        },
        up() { if (cAxis) { const id = cAxis === 1 ? 'decay' : cg; h.set(id, G(id), true) } cg = ''; cAxis = 0 },
        dbl() { for (const id of ['decay', 'damp', 'lowcut']) h.set(id, h.param(id).default, true) },
      })

      const SX0 = 7, SLn = 75, MID = 19
      k.tick(t => {
        const dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t
        const sr = h.sampleRate || 48000
        // use live() so the viz follows CV too
        const tens = h.live('tension'), dec = h.live('decay'), damp = h.live('damp')
        const lowcut = G('lowcut'), warble = h.live('warble'), boing = h.live('boing')
        const width = G('width'), mix = h.live('mix')
        const a = 0.4 + tens * 0.5, g = 0.3 + dec * 0.68
        const rt = -3 / Math.log10(g) * loopT(a, 1000, sr)
        const live = h.powered && performance.now() - lastFrame < 300
        if (!live && (t - tLaunch > 6 || (pk[0].amp < 0.05 && t - tLaunch > 1.5))) launch(t)
        const scale = live ? clamp(level * 3, 0, 1) : 1

        s.clear(P.void)
        s.dither(6, 0, s.w - 12, s.h, P.a0, 0.12)
        const sep = R(width * 6), pitch = 5 + 3 * tens, bg = 1 + boing * 3
        pk.forEach((p, i) => {
          const sp = SLn / (i ? 0.64 : 0.55) * (1 + warble * 0.3 * Math.sin(TAU * (i ? 1.73 : 1.3) * t + i))
          p.c += p.dir * sp * dt; p.trav += sp * dt
          if (p.c > SLn) { p.c = 2 * SLn - p.c; p.dir = -1; p.amp *= g } else if (p.c < 0) { p.c = -p.c; p.dir = 1; p.amp *= g }
          p.c = clamp(p.c, 0, SLn)
          const cy = MID + (i ? sep : -sep), wd = clamp(3 + p.trav * (0.03 + 0.14 * tens), 3, 30), cyc = 1 + wd / 5
          let px = 0, py = 0
          for (let x = 0; x <= SLn; x++) {
            const q = (x - p.c) * p.dir
            let d = 0
            if (q > -wd && q < wd) { const u = (q + wd) / (2 * wd); d = Math.tanh(p.amp * scale * Math.sin(Math.PI * u) * Math.sin(TAU * cyc * u * u) * bg) }
            const sag = warble * 1.6 * Math.sin(TAU * (i ? 1.73 : 1.3) * t + x / 14)
            const y = cy + R(5 * Math.sin(TAU * (x + d * 2.5) / pitch) + d * 2.5 + sag)
            if (x) s.line(SX0 + px, py, SX0 + x, y, Math.abs(d) > 0.2 ? (live ? P.teal : P.white) : y < py ? P.a3 : y > py ? P.a1 : P.a2)
            px = x; py = y
          }
        })
        s.rect(0, 1, 6, s.h - 2, '#18223f'); s.box(0, 1, 6, s.h - 2, sg ? P.gold : P.dim)
        s.rect(s.w - 6, 1, 6, s.h - 2, '#18223f'); s.box(s.w - 6, 1, 6, s.h - 2, sg ? P.gold : P.dim)
        if (sep >= 4) { s.text(2, MID - sep - 2, 'L', P.ink); s.text(2, MID + sep - 2, 'R', P.ink) } else s.text(2, MID - 2, 'M', P.ink)
        const lv = live ? clamp(level * 2, 0, 1) : Math.max(pk[0].amp, pk[1].amp) * mix
        for (let j = 0; j < 16; j++) { const y = s.h - 4 - j * 2; s.rect(s.w - 4, y, 2, 1, j < R(lv * 16) ? (j > 13 ? P.red : live ? P.teal : P.a3) : P.a0) }

        c.clear(P.void)
        const T = 0.4, yd = fy(damp), yl = fy(lowcut)
        for (let x = 1; x < c.w; x += 2) { c.px(x, yd, cg === 'damp' && cAxis === 2 ? P.gold : P.dim); c.px(x, yl, cg === 'lowcut' && cAxis === 2 ? P.gold : P.dim) }
        const wet = Math.min(1, mix * 2.5)
        for (let n = 1; n < 40; n++) {
          let lx = -1, ly = 0, any = false
          for (let y = CY0; y <= CY1; y++) {
            const f = FT * Math.pow(FB / FT, (y - CY0) / (CY1 - CY0))
            const x = 1 + R(n * loopT(a, f, sr) / T * (c.w - 2))
            const r = f / (lowcut * 2), hp = r * r / (1 + r * r)
            const db = 20 * Math.log10(wet * Math.pow(g * hp / Math.sqrt(1 + (f / damp) * (f / damp)), n) + 1e-9)
            const col = db > -9 ? P.a3 : db > -21 ? P.a2 : db > -36 ? P.a1 : db > -50 ? P.a0 : null
            if (!col || x >= c.w) { lx = -1; continue }
            any = true
            if (lx >= 0 && ly === y - 1) c.rect(Math.min(lx, x), y, Math.abs(x - lx) + 1, 1, col); else c.px(x, y, col)
            lx = x; ly = y
          }
          if (!any && n > 2) break
        }
        c.rect(0, CY0, 1, CY1 - CY0 + 1, P.a0); c.dither(0, CY0, 1, CY1 - CY0 + 1, P.ink, 1 - mix)
        const lt = cAxis === 1 ? 'DECAY ' + pct(dec) : cAxis === 2 ? (cg === 'damp' ? 'DAMP ' : 'LOW ') + hz(G(cg)) : sAxis === 1 ? 'TENS ' + pct(tens) : sAxis === 2 ? 'WIDTH ' + pct(width) : 'CHIRP 0.4S'
        c.text(1, 1, lt, cAxis || sAxis ? P.gold : P.dim)
        const rs = 'RT ' + fS(rt); c.text(c.w - 1 - c.textW(rs), 1, rs, P.ink)
        k.status(fS(rt))
      }, 20)
    },
  } },
}
`;export{n as default};
