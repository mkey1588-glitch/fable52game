const t=`// FUNCTION — one slope, three uses. A voltage climbs at the RISE rate and descends at the FALL rate; what it chases
// decides what the module is: a trigger (AD envelope), a gate (AR), its own tail (CYCLE: an LFO, or an oscillator that
// tracks 1 V/oct), or whatever is patched to IN (slew / lag). The interface is the mountain itself: drag the summit
// sideways for rise, up/down for fall; drag the foot for fall; bend either flank for shape. The sun is the voltage.
const TMIN = 0.0002, TMAX = 20, CMAX = 6
const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export default {
  id: 'function', name: 'FUNCTION', category: 'modulation', hp: 16, height: 392, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir',
  material: 'graphite', accent: '#ffc83d',
  description: 'Rise/fall function generator. TRIG fires a full rise then fall (AD); GATE rises, holds at 8 V and falls on release (AR); CYCLE re-fires itself (LFO → audio rate, frequency = 1/(rise+fall), V/OCT doubles it per volt); a signal at IN is slew-limited (rise/fall are the times to cross 8 V). SHAPE −1 log · 0 linear · +1 exponential. RISE/FALL/BOTH CV lengthen the times 2× per volt. Outputs: OUT 0…8 V, INV (−OUT), EOR (high from the end of the rise until the fall ends), EOC (high from the end of the fall until the next fall begins).',
  inputs: [
    { id: 'trig', name: 'TRIG', kind: 'trig' }, { id: 'gate', name: 'GATE', kind: 'gate' }, { id: 'in', name: 'IN', kind: 'cv', default: NaN },
    { id: 'voct', name: 'V/OCT', kind: 'pitch' }, { id: 'rise', name: 'RISE', kind: 'cv' }, { id: 'fall', name: 'FALL', kind: 'cv' }, { id: 'both', name: 'BOTH', kind: 'cv' },
  ],
  outputs: [{ id: 'out', name: 'OUT', kind: 'cv' }, { id: 'inv', name: 'INV', kind: 'cv' }, { id: 'eor', name: 'EOR', kind: 'gate' }, { id: 'eoc', name: 'EOC', kind: 'gate' }],
  params: [
    { id: 'rise', name: 'RISE', min: TMIN, max: TMAX, default: 0.02, curve: 'exp', unit: 's', size: 'l' },
    { id: 'fall', name: 'FALL', min: TMIN, max: TMAX, default: 0.5, curve: 'exp', unit: 's', size: 'l' },
    { id: 'shape', name: 'SHAPE', min: -1, max: 1, default: 0.35 },
    { id: 'cycle', name: 'CYCLE', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
  ],
  // u: position on the slope (0 foot … 1 summit, before shaping) · st: 0 rest, 1 triggered rise, 2 following up, 3 falling, 4 held · tr/tf: effective times (s)
  publish: ['u', 'st', 'tr', 'tf'],
  live: { rise: 'tr', fall: 'tf' },
  init(sr) {
    return { sr, u: 0, ad: 0, t: 0, st: 0, eor: 0, eoc: 0, cr: NaN, cf: NaN, pr: 0, pf: 0, tr: 0.02, tf: 0.5, dr: 0, df: 0, ps: NaN, c: 0, lin: 1, K: 1, iK: 1, ic: 1, lu: NaN, y: 0, lx: NaN, ut: 0 }
  },
  // shaping: y = f(u), odd-symmetric, unity slope beyond the 0…8 V span. c > 0 bows upward (log), c < 0 sags (exp).
  fwd(u, s) { const a = u < 0 ? -u : u, y = a >= 1 ? a : (1 - Math.exp(-s.c * a)) * s.iK; return u < 0 ? -y : y },
  inv(y, s) { const a = y < 0 ? -y : y, u = a >= 1 ? a : -Math.log(1 - a * s.K) * s.ic; return y < 0 ? -u : u },
  tick(i, o, p, s) {
    const trig = i[0] > 1, x = i[2]
    // times: CV lengthens 2×/V, V/OCT shortens 2×/V. Recomputed only when something moved.
    const v = i[6] - i[3], cr = i[4] + v, cf = i[5] + v
    if (cr !== s.cr || p[0] !== s.pr) {
      s.cr = cr; s.pr = p[0]
      s.tr = p[0] * Math.pow(2, cr < -14 ? -14 : cr > 8 ? 8 : cr)
      const d = 1 / (s.tr * s.sr); s.dr = d > 1 ? 1 : d
    }
    if (cf !== s.cf || p[1] !== s.pf) {
      s.cf = cf; s.pf = p[1]
      s.tf = p[1] * Math.pow(2, cf < -14 ? -14 : cf > 8 ? 8 : cf)
      const d = 1 / (s.tf * s.sr); s.df = d > 1 ? 1 : d
    }
    if (p[2] !== s.ps) {
      s.ps = p[2]
      const c = -CMAX * p[2]
      s.c = c; s.lin = c > -1e-3 && c < 1e-3 ? 1 : 0
      if (!s.lin) { s.K = 1 - Math.exp(-c); s.iK = 1 / s.K; s.ic = 1 / c }
      s.lu = NaN; s.lx = NaN
    }
    // what the slope is chasing, in slope coordinates
    if (x !== s.lx) {
      s.lx = x
      if (x === x) { const y = x < -16 ? -2 : x > 16 ? 2 : x * 0.125; s.ut = s.lin ? y : this.inv(y, s) } else s.ut = 0
    }
    const ut = i[1] > 1 && s.ut < 1 ? 1 : s.ut
    const dr = s.dr, df = s.df, cyc = p[3] > 0.5
    let u = s.u
    if (!s.ad && ((trig && !s.t) || (cyc && u <= ut && ut < 1))) s.ad = 1
    s.t = trig
    if (s.ad) { // committed rise to the summit
      u += dr; s.st = 1; s.eor = 0
      if (u >= 1) {
        const e = u - 1
        s.ad = 0; s.eor = 1
        if (ut < 1) { u = 1 - e * df / dr; if (u < ut) u = ut; s.eoc = 0; s.st = 3 } else u = 1 // spend the overshoot on the way down
      }
    } else if (u < ut) {
      u += dr; s.st = 2; s.eor = 0
      if (u >= ut) { u = ut; s.eor = 1 }
    } else if (u > ut) {
      u -= df; s.st = 3; s.eor = 1; s.eoc = 0
      if (u <= ut) {
        const e = ut - u
        u = ut; s.eoc = 1; s.eor = 0
        if (cyc && ut < 1) { s.ad = 1; u = ut + e * dr / df; if (u > 1) u = 1; s.st = 1 }
      }
    } else s.st = u >= 1 ? 4 : 0
    s.u = u
    if (u !== s.lu) { s.lu = u; s.y = s.lin ? u : this.fwd(u, s) }
    const out = 8 * s.y
    o[0] = out
    o[1] = -out
    o[2] = s.eor ? 10 : 0
    o[3] = s.eoc ? 10 : 0
  },
  css: \`\`,

  // SVGA look: a ballistics plot. The slope is a shell's trajectory over a ruled range: launch at the left, an apex you
  // drag (sideways = rise, up/down = fall), an impact point (fall) and a bend marker on each flank (shape). The round in
  // flight is the voltage; with CYCLE on the salvo repeats down the range.
  looks: { svga: {
    chrome: 'none', height: 392,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const G = id => h.get(id)
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const shapeF = (u, sh) => { const c = -CMAX * sh; return Math.abs(c) < 1e-3 ? u : (1 - Math.exp(-c * u)) / (1 - Math.exp(-c)) }
      const fmtT = t => t < 0.001 ? (t * 1000).toFixed(2) + 'MS' : t < 1 ? (t * 1000).toFixed(t < 0.00995 ? 2 : t < 0.0995 ? 1 : 0) + 'MS' : t.toFixed(t < 9.995 ? 2 : 1) + 'S'
      const fmtHz = f => f >= 1000 ? (f / 1000).toFixed(2) + ' KHZ' : f >= 10 ? f.toFixed(1) + ' HZ' : f.toFixed(f >= 1 ? 2 : 3) + ' HZ'
      const noteOf = f => { const n = Math.round(12 * Math.log2(f / 261.6256)); return NOTE[((n % 12) + 12) % 12] + (4 + Math.floor(n / 12)) }
      const fmtShape = v => Math.abs(v) < 0.02 ? 'LINEAR' : (v < 0 ? 'LOG ' : 'EXP ') + Math.round(Math.abs(v) * 100)
      k.frame({ sub: 'SLP·01 BALLISTICS' })
      const s = k.screen(8, 30, 304, 160) // 150 × 78 logical
      k.slider('rise', 8, 196, 148, { label: 'RISE', format: fmtT })
      k.slider('fall', 164, 196, 148, { label: 'FALL', format: fmtT })
      k.slider('shape', 8, 230, 148, { label: 'SHAPE', bipolar: true, format: fmtShape })
      k.toggle('cycle', 164, 238, 76, 20, 'CYCLE')
      const ledR = k.led(254, 238, P.lime), ledC = k.led(254, 250, P.lime)
      k.label(267, 238, 'EOR', { size: 9 }); k.label(267, 250, 'EOC', { size: 9 })
      const lcdS = k.readout(8, 266, 98, 'STATE'), lcdF = k.readout(111, 266, 98, 'RATE'), lcdV = k.readout(214, 266, 98, 'OUT')
      k.bay(6, 302, 308, 84)
      k.jackRow([['trig', 'in'], ['gate', 'in'], ['in', 'in'], ['voct', 'in'], ['rise', 'in'], ['fall', 'in'], ['both', 'in']], 6, 322, 308)
      k.jackRow([['out', 'out'], ['inv', 'out'], ['eor', 'out'], ['eoc', 'out']], 6, 360, 308)
      const txt = (x, y, str, c, size = 1) => s.text(x, y, String(str), c, size)

      // ---- geometry, in logical pixels: each flank is 3…62 px wide on a log time axis (0.2 ms … 20 s)
      const PX0 = 12, PY0 = 17, PY1 = 59, SEG = 62, WMIN = 3, LR = Math.log(TMAX / TMIN)
      const wOf = t => WMIN + (SEG - WMIN) * Math.log(clamp(t, TMIN, TMAX) / TMIN) / LR
      const tOf = w => TMIN * Math.exp(LR * clamp((w - WMIN) / (SEG - WMIN), 0, 1))
      const ly = l => R(PY1 - l * (PY1 - PY0))
      let wR = 0, wF = 0, xP = 0, xE = 0
      const build = lv => { wR = wOf(lv ? h.live('rise') : G('rise')); wF = wOf(lv ? h.live('fall') : G('fall')); xP = PX0 + wR; xE = xP + wF } // lv: where the CVs have it (drawing); handles hit-test at the set values
      const arc = (dx, sh) => {
        const a = [[R(PX0 + dx), ly(0)]], p = R(xP + dx), e = R(xE + dx)
        for (let x = R(PX0 + dx) + 1; x < p; x++) a.push([x, ly(shapeF((x - dx - PX0) / wR, sh))])
        a.push([p, ly(1)])
        for (let x = p + 1; x < e; x++) a.push([x, ly(shapeF(1 - (x - dx - xP) / wF, sh))])
        a.push([e, ly(0)])
        return a
      }
      const bendPos = n => { const y = ly(shapeF(0.5, G('shape'))); return n === 0 ? [R(PX0 + wR / 2), y] : [R(xP + wF / 2), y] }

      // ---- live state (voice 0), carried on between frames
      let u = 0, st = 0, tr = 0, tf = 0, lastFrame = -1e9, tPrev = 0, drag = null
      h.on('frame', d => { if (typeof d.u !== 'number') return; u = d.u; st = d.st | 0; tr = d.tr; tf = d.tf; lastFrame = performance.now() })
      h.on('power', on => { if (!on) { u = 0; st = 0 } })
      const trail = []

      // ---- gestures: apex (x = rise, y = fall), impact (fall), anywhere along a flank (shape); ⇧ fine; double-click resets
      const hit = (x, y) => {
        build()
        if (Math.hypot(xP - x, ly(1) - y) < 5.5) return { node: 'peak', ids: ['rise', 'fall'] }
        if (Math.hypot(xE - x, ly(0) - y) < 5.5) return { node: 'foot', ids: ['fall'] }
        if (y > PY0 - 6 && y < PY1 + 5) for (const n of [0, 1]) {
          const x0 = n ? xP : PX0, w = n ? wF : wR, [bx, by] = bendPos(n)
          if (Math.hypot(bx - x, by - y) < 5) return { node: 'b' + n, ids: ['shape'] }
          if (x > x0 + 1 && x < x0 + w - 1 && Math.abs(ly(shapeF(n ? 1 - (x - x0) / w : (x - x0) / w, G('shape'))) - y) < 6) return { node: 'b' + n, ids: ['shape'] }
        }
        return null
      }
      s.on({
        cursor: 'crosshair', fine: true, // ⇧ ×0.1 / ⌘ ×0.01 without a jump
        down(x, y) {
          const t = hit(x, y)
          if (!t) return false
          drag = { ...t, x0: x, y0: y, fall: G('fall'), shape: G('shape'), wR, wF, axis: null }
        },
        move(x, y, e) {
          if (!drag) return
          const dx = x - drag.x0, dy = y - drag.y0
          if (drag.node === 'peak') {
            if (!drag.axis && Math.hypot(dx, dy) > 2) drag.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
            if (drag.axis === 'x') h.set('rise', tOf(drag.wR + dx))
            else if (drag.axis === 'y') h.set('fall', clamp(drag.fall * Math.pow(2, -dy / 10), TMIN, TMAX)) // a higher shot is longer coming down
          } else if (drag.node === 'foot') h.set('fall', tOf(drag.wF + dx))
          else h.set('shape', clamp(drag.shape + dy / 32, -1, 1))
        },
        up() { if (drag) for (const id of drag.ids) h.set(id, G(id), true); drag = null },
        dbl(x, y) { const t = hit(x, y); if (t) for (const id of t.ids) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t
        const live = h.powered && performance.now() - lastFrame < 300, cyc = G('cycle') > 0.5
        if (!live) { tr = G('rise'); tf = G('fall'); if (!cyc && (st === 1 || st === 3) && h.powered) { /* let a last shot land */ } else if (!cyc) { st = 0; u = 0 } else if (st !== 1 && st !== 3) st = 1 }
        if (st === 1 || st === 2) { u += dt / Math.max(tr, 1e-4); if (u >= 1) { u = 1; if (st === 1) st = 3 } }
        else if (st === 3) { u -= dt / Math.max(tf, 1e-4); if (u <= 0) { u = 0; st = cyc ? 1 : 0 } }
        build(true)
        const sh = G('shape'), rise = G('rise'), fall = G('fall')
        const eTr = live ? tr : rise, eTf = live ? tf : fall, freq = 1 / (eTr + eTf), hum = cyc && freq > 12
        const blink = Math.floor(t * 4) % 2, on = n => drag && drag.node === n, ed = id => drag && drag.ids.includes(id) && (drag.node !== 'peak' || !drag.axis || (drag.axis === 'x') === (id === 'rise'))
        s.clear(P.void)

        // the range: altitude rules, ground line with range ticks, hatched earth
        for (const [l, name] of [[1, '8'], [0.5, '4'], [0, '0']]) {
          const y = ly(l)
          txt(PX0 - 6, y - 2, name, P.dim); s.rect(PX0 - 2, y, 2, 1, P.dim)
          if (l) for (let x = PX0 + 2; x < s.w; x += 4) s.px(x, y, P.a0)
        }
        for (const l of [0.25, 0.75]) for (let x = PX0 + 4; x < s.w; x += 8) s.px(x, ly(l), P.a0)
        s.rect(PX0, PY1 + 1, s.w - PX0, 1, P.dim)
        for (let x = PX0; x < s.w; x += 5) s.rect(x, PY1 + 2, 1, (x - PX0) % 25 ? 1 : 3, P.dim)
        s.dither(PX0, PY1 + 2, s.w - PX0, 4, P.a0, 0.5)
        s.rect(PX0 - 3, PY1 - 2, 3, 3, P.dim); s.line(PX0 - 2, PY1 - 1, PX0 + 1, PY1 - 4, P.ink) // the gun

        // the salvo repeats down the range when cycling
        const span = xE - PX0
        if (cyc) for (let n = 1; n < 40 && PX0 + n * span < s.w; n++) s.path(arc(n * span, sh), n === 1 ? P.a1 : P.a0)
        // plumb lines from apex and impact, then the trajectory itself
        for (let y = PY0 + 3; y < PY1; y += 3) s.px(R(xP), y, P.a1)
        const main = arc(0, sh)
        s.path(main, hum && blink ? P.white : P.a3)
        if (hum) for (const [x, y] of main) if (y < PY1) s.dither(x, y, 1, PY1 - y + 1, P.a2, 0.25)

        // the round in flight
        const uu = clamp(u, 0, 1), lv = hum ? 0.5 : shapeF(uu, sh), moving = st !== 0 || uu > 0.002
        if (hum) { trail.length = 0; s.rect(R(xP) - 1, ly(1) - 5, 3, 3, blink ? P.teal : P.white) }
        else if (moving) {
          const sx = R(st === 3 ? xP + (1 - uu) * wF : st === 4 ? xP : PX0 + uu * wR), sy = ly(lv)
          for (let x = PX0; x < s.w; x += 2) s.px(x, sy, P.teal)
          s.rect(PX0 - 2, sy, 2, 1, P.teal)
          trail.unshift([sx, sy]); if (trail.length > 5) trail.length = 5
          trail.forEach(([x, y], i) => { if (i) s.px(x, y, i < 3 ? P.teal : P.a2) })
          s.rect(sx - 1, sy - 1, 3, 3, P.teal); s.px(sx, sy, P.white)
        } else trail.length = 0

        // markers: bend diamonds on the flanks, impact cross, apex square
        for (const n of [0, 1]) {
          const [x, y] = bendPos(n), c = on('b0') || on('b1') ? P.gold : P.a2
          if ((n ? wF : wR) > 9 || on('b' + n)) { s.rect(x - 1, y - 1, 3, 3, P.black); s.rect(x - 1, y, 3, 1, c); s.rect(x, y - 1, 1, 3, c) }
        }
        const fx = R(xE), fy = ly(0), fc = on('foot') ? P.gold : P.ink
        s.rect(fx - 2, fy - 2, 5, 5, P.black); s.line(fx - 2, fy - 2, fx + 2, fy + 2, fc); s.line(fx - 2, fy + 2, fx + 2, fy - 2, fc)
        const px = R(xP), py = ly(1)
        s.rect(px - 2, py - 2, 5, 5, on('peak') ? P.gold : P.black); s.box(px - 2, py - 2, 5, 5, on('peak') ? P.gold : P.ink)
        if (on('peak')) s.px(px, py, P.black)
        const sxP = R(PX0 + wOf(rise)), sxE = R(sxP + wOf(fall)) // where the sliders are set
        if (Math.abs(sxP - px) > 1) s.box(sxP - 1, py - 1, 3, 3, P.dim)
        if (Math.abs(sxE - fx) > 1) s.box(sxE - 1, fy - 1, 3, 3, P.dim)

        // header: what the module currently is; firing data on the right
        const mode = hum ? 'OSCILLATOR' : cyc ? 'LFO' : st === 2 || (live && st === 0 && u !== 0) ? 'SLEW' : st === 4 ? 'HOLD' : st === 1 ? 'RISING' : st === 3 ? 'FALLING' : 'AT REST'
        const run = hum || moving
        s.rect(1, 2, 5, 5, run ? (st === 3 && !hum ? P.a2 : P.lime) : P.a0)
        txt(9, 2, mode, run ? P.ink : P.dim)
        const r1 = cyc ? 'CYCLE ' + fmtHz(freq).replace(' ', '') : 'ONE SHOT ' + fmtT(eTr + eTf)
        txt(s.w - 1 - s.textW(r1), 2, r1, cyc ? P.lime : P.dim)
        const volts = (lv * 8).toFixed(1) + 'V'
        if (run) txt(s.w - 1 - s.textW(volts), 9, volts, P.teal)
        // footer: the three figures, gold while their marker is held
        txt(PX0, s.h - 7, 'RISE ' + fmtT(rise), ed('rise') ? P.gold : P.dim)
        txt(64, s.h - 7, 'FALL ' + fmtT(fall), ed('fall') ? P.gold : P.dim)
        const st3 = fmtShape(sh); txt(s.w - 1 - s.textW(st3), s.h - 7, st3, ed('shape') ? P.gold : P.dim)

        // panel read-outs and lamps
        const falling = st === 3 || st === 4
        lcdS.set(mode)
        lcdF.set(cyc ? fmtHz(freq).replace('HZ', 'Hz').replace('K', 'k') + (freq > 16 ? ' ' + noteOf(freq) : '') : fmtT(eTr + eTf).replace('MS', ' ms').replace(/S$/, ' s'))
        lcdV.set(h.powered ? (lv * 8).toFixed(2) + ' V' : 'OFF')
        ledR.set(hum ? blink : falling && run); ledC.set(hum ? !blink : !falling && live)
        k.status(cyc ? (freq > 16 ? noteOf(freq) : 'CYCLE') : '')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, dpr = Math.max(1, devicePixelRatio || 1)
    const ACC = h.accent, LIT = '#ffe9a8', TAU = Math.PI * 2
    const mk = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; return c }
    const cv = mk()
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    try { Promise.all([document.fonts.load('20px VT323'), document.fonts.load('10px Michroma'), document.fonts.load('8px Silkscreen')]).then(() => h.wake(), () => {}) } catch {} // repaint once the faces arrive (the loop may be asleep)

    // geometry
    const BX = 12, BY = 48, BW = W - 24, BH = 172
    const PX0 = BX + 22, PX1 = BX + BW - 10, PY0 = BY + 26, PY1 = BY + BH - 26
    const SEG = 126, WMIN = 7, LR = Math.log(TMAX / TMIN)
    const wOf = t => WMIN + (SEG - WMIN) * Math.log(Math.max(TMIN, Math.min(TMAX, t)) / TMIN) / LR
    const tOf = w => TMIN * Math.exp(LR * Math.max(0, Math.min(1, (w - WMIN) / (SEG - WMIN))))
    const ly = l => PY1 - l * (PY1 - PY0)
    const CY = 228, CH = 36, CW = BW / 4
    const JY1 = 298, JY2 = 356
    const INS = ['trig', 'gate', 'in', 'voct', 'rise', 'fall', 'both'], OUTS = ['out', 'inv', 'eor', 'eoc']
    const ix = k => 31 + k * 43, ox = k => 136 + k * 48
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    INS.forEach((id, k) => place(id, 'in', ix(k), JY1)); OUTS.forEach((id, k) => place(id, 'out', ox(k), JY2))

    const P = id => h.get(id)
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v
    const hex = a => Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0')
    const shapeF = (u, sh) => { const c = -CMAX * sh; return Math.abs(c) < 1e-3 ? u : (1 - Math.exp(-c * u)) / (1 - Math.exp(-c)) }
    const fmtT = t => t < 0.001 ? (t * 1000).toFixed(2) + 'ms' : t < 1 ? (t * 1000).toFixed(t < 0.00995 ? 2 : t < 0.0995 ? 1 : 0) + 'ms' : t.toFixed(t < 9.995 ? 2 : 1) + 's'
    const fmtHz = f => f >= 1000 ? (f / 1000).toFixed(2) + ' kHz' : f >= 10 ? f.toFixed(1) + ' Hz' : f.toFixed(f >= 1 ? 2 : 3) + ' Hz'
    const noteOf = f => { const n = Math.round(12 * Math.log2(f / 261.6256)); return NOTE[((n % 12) + 12) % 12] + (4 + Math.floor(n / 12)) }
    const fmtShape = s => Math.abs(s) < 0.02 ? 'LINEAR' : (s < 0 ? 'LOG ' : 'EXP ') + Math.round(Math.abs(s) * 100)

    // ---- static layer: slab, the sky well, strip, trays
    const bg = mk(), b = bg.getContext('2d')
    function buildBg() {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sl = b.createLinearGradient(0, 0, 0, H); sl.addColorStop(0, '#2b2620f4'); sl.addColorStop(0.5, '#15120ef5'); sl.addColorStop(1, '#0a0807f7')
      b.fillStyle = sl; b.fill()
      const gl = b.createRadialGradient(W / 2, BY + BH, 10, W / 2, BY + BH, 230); gl.addColorStop(0, ACC + '20'); gl.addColorStop(1, ACC + '00')
      b.fillStyle = gl; b.fill()
      const sh = b.createLinearGradient(0, 0, W * 0.7, H * 0.45); sh.addColorStop(0, '#ffffff16'); sh.addColorStop(1, '#ffffff00')
      b.fillStyle = sh; b.fill()
      b.save(); b.clip(); b.fillStyle = '#ffffff04'; for (let y = 0; y < H; y += 3) b.fillRect(0, y, W, 1); b.restore()
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.strokeStyle = '#ffffff26'; b.lineWidth = 1; b.stroke()
      b.strokeStyle = '#000000aa'; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 16.5); b.stroke()
      // the well: a dusk sky over a wireframe plain
      b.save(); b.beginPath(); b.roundRect(BX, BY, BW, BH, 9); b.clip()
      const sky = b.createLinearGradient(0, BY, 0, PY1)
      sky.addColorStop(0, '#04050f'); sky.addColorStop(0.45, '#12102a'); sky.addColorStop(0.8, '#33203a'); sky.addColorStop(1, '#6b4a2c')
      b.fillStyle = sky; b.fillRect(BX, BY, BW, BH)
      const hz = b.createRadialGradient(W / 2, PY1 + 6, 4, W / 2, PY1 + 6, 190); hz.addColorStop(0, ACC + '55'); hz.addColorStop(0.5, ACC + '14'); hz.addColorStop(1, ACC + '00')
      b.fillStyle = hz; b.fillRect(BX, BY, BW, PY1 - BY)
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let k = 0; k < 70; k++) { const x = BX + rnd() * BW, y = BY + rnd() * rnd() * (PY1 - BY - 20), a = 0.15 + rnd() * 0.55; b.fillStyle = '#ffffff' + hex(a * (1 - (y - BY) / (PY1 - BY))); b.fillRect(x, y, rnd() < 0.15 ? 1.5 : 1, 1) }
      // the plain
      const gr = b.createLinearGradient(0, PY1, 0, BY + BH); gr.addColorStop(0, '#1c120c'); gr.addColorStop(1, '#050303')
      b.fillStyle = gr; b.fillRect(BX, PY1, BW, BY + BH - PY1)
      b.strokeStyle = ACC + '30'; b.lineWidth = 1
      for (let k = -14; k <= 14; k++) { b.beginPath(); b.moveTo(W / 2 + k * 9, PY1); b.lineTo(W / 2 + k * 34, BY + BH); b.stroke() }
      for (const d of [3, 8, 15, 24]) { b.beginPath(); b.moveTo(BX, PY1 + d + 0.5); b.lineTo(BX + BW, PY1 + d + 0.5); b.stroke() }
      // voltage rules
      b.font = '6px Silkscreen, monospace'; b.textAlign = 'right'
      for (let k = 0; k <= 4; k++) {
        const y = Math.round(ly(k / 4)) + 0.5
        b.strokeStyle = k === 0 ? ACC + '70' : '#ffffff14'; b.beginPath(); b.moveTo(PX0 - 4, y); b.lineTo(BX + BW, y); b.stroke()
        b.fillStyle = '#ffffff70'; b.fillText(k * 2 + 'V', PX0 - 6, y + 2.5)
      }
      b.restore()
      b.strokeStyle = '#000'; b.lineWidth = 2; b.beginPath(); b.roundRect(BX, BY, BW, BH, 9); b.stroke(); b.lineWidth = 1
      b.strokeStyle = '#ffffff1a'; b.beginPath(); b.roundRect(BX - 1, BY - 1, BW + 2, BH + 2, 10); b.stroke()
      // readout cells
      for (let k = 0; k < 4; k++) {
        b.beginPath(); b.roundRect(BX + k * CW + 2, CY, CW - 4, CH, 6)
        b.fillStyle = '#060403dd'; b.fill(); b.strokeStyle = '#ffffff14'; b.stroke()
      }
      // trays
      for (const [x0, x1, y] of [[8, W - 8, JY1], [8, W - 8, JY2]]) {
        b.beginPath(); b.roundRect(x0, y - 27, x1 - x0, 54, 10); b.fillStyle = '#00000059'; b.fill(); b.strokeStyle = '#ffffff12'; b.stroke()
      }
    }
    buildBg()

    // ---- curve
    const NS = 30, pts = new Float32Array((2 * NS + 1) * 2)
    let xP = 0, xE = 0, wR = 0, wF = 0
    function build(lv) { // lv: the slope where the CVs have it (drawing); handles hit-test at the set values
      const sh = P('shape')
      wR = wOf(lv ? h.live('rise') : P('rise')); wF = wOf(lv ? h.live('fall') : P('fall')); xP = PX0 + wR; xE = xP + wF
      let n = 0
      for (let k = 0; k <= NS; k++) { const u = k / NS; pts[n++] = PX0 + u * wR; pts[n++] = ly(shapeF(u, sh)) }
      for (let k = 1; k <= NS; k++) { const u = k / NS; pts[n++] = xP + u * wF; pts[n++] = ly(shapeF(1 - u, sh)) }
    }
    const trace = (dx) => { g.moveTo(pts[0] + dx, pts[1]); for (let k = 1; k <= 2 * NS; k++) g.lineTo(pts[2 * k] + dx, pts[2 * k + 1]) }
    const bendPos = k => { const sh = P('shape'), y = ly(shapeF(0.5, sh)); return k === 0 ? [PX0 + wR / 2, y] : [xP + wF / 2, y] }

    // ---- live state (voice 0), extrapolated between frames
    let u = 0, st = 0, tr = 0, tf = 0, lastFrame = -1e9, last = performance.now(), raf = 0, drag = null, hover = null
    h.on('frame', d => {
      if (typeof d.u !== 'number') return
      u = d.u; st = d.st | 0; tr = d.tr; tf = d.tf; lastFrame = performance.now()
    })
    h.on('power', on => { if (!on) { u = 0; st = 0 } })
    const trail = new Float32Array(24), tn = { i: 0, n: 0 }

    function frame(t, dt) {
      const now = performance.now()
      const live = h.powered && now - lastFrame < 300, cyc = P('cycle') > 0.5
      if (!live) { tr = P('rise'); tf = P('fall'); if (!cyc && (st === 1 || st === 3) && h.powered) { /* let a last envelope finish */ } else if (!cyc) { st = 0; u = 0 } else if (st !== 1 && st !== 3) st = 1 }
      // local motion
      if (st === 1 || st === 2) { u += dt / Math.max(tr, 1e-4); if (u >= 1) { u = 1; if (st === 1) st = 3 } }
      else if (st === 3) { u -= dt / Math.max(tf, 1e-4); if (u <= 0) { u = 0; st = cyc ? 1 : 0 } }
      draw(now, live)
    }

    function draw(now, live) {
      build(true)
      const sh = P('shape'), cyc = P('cycle') > 0.5, rise = P('rise'), fall = P('fall')
      const eTr = live ? tr : rise, eTf = live ? tf : fall, freq = 1 / (eTr + eTf), hum = cyc && freq > 12
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      // title
      g.letterSpacing = '5px'; g.fillStyle = '#fff6e0'; g.font = '13px Michroma, sans-serif'; g.textAlign = 'left'
      g.fillText('FUNCTION', 16, 26)
      g.letterSpacing = '1px'; g.fillStyle = LIT + 'aa'; g.font = '6px Silkscreen, monospace'
      g.fillText('SLP·Ø1 ▸ ONE SLOPE, THREE USES', 16, 39)
      g.textAlign = 'right'; g.fillStyle = cyc ? LIT : '#ffffff66'
      g.fillText(cyc ? 'CYCLE · ' + fmtHz(freq).toUpperCase() + (freq > 16 ? ' · ' + noteOf(freq) : '') : 'ONE SHOT · ' + fmtT(eTr + eTf).toUpperCase(), W - 14, 26)
      g.fillStyle = '#ffffff44'; g.fillText('0–8 V · POLY', W - 14, 39)
      g.letterSpacing = '0px'

      g.save(); g.beginPath(); g.roundRect(BX + 1, BY + 1, BW - 2, BH - 2, 8); g.clip()
      // cycling: the range repeats to the horizon
      if (cyc) {
        const span = xE - PX0
        for (let k = 1; k < 40 && PX0 + k * span < BX + BW; k++) {
          const a = Math.max(0.12, 0.5 - k * 0.07)
          g.beginPath(); trace(k * span); g.lineTo(xE + k * span, PY1); g.lineTo(PX0 + k * span, PY1); g.closePath()
          g.fillStyle = ACC + hex(a * 0.3); g.fill()
          g.beginPath(); trace(k * span); g.strokeStyle = LIT + hex(a); g.lineWidth = 1; g.stroke()
        }
      } else { g.strokeStyle = LIT + '50'; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(xE, PY1 + 0.5); g.lineTo(BX + BW, PY1 + 0.5); g.stroke(); g.setLineDash([]) }
      // the mountain
      const mg = g.createLinearGradient(0, PY0, 0, PY1); mg.addColorStop(0, ACC + 'd0'); mg.addColorStop(0.35, '#a8642acc'); mg.addColorStop(1, '#2a140acc')
      g.beginPath(); trace(0); g.lineTo(xE, PY1); g.lineTo(PX0, PY1); g.closePath(); g.fillStyle = mg; g.fill()
      g.save(); g.clip() // strata
      g.strokeStyle = '#00000038'; g.beginPath(); for (let y = PY0 + 5; y < PY1; y += 6) { g.moveTo(PX0, y + 0.5); g.lineTo(xE, y + 0.5) } g.stroke()
      const shade = g.createLinearGradient(xP - 1, 0, xE, 0); shade.addColorStop(0, '#00000000'); shade.addColorStop(0.02, '#00000066'); shade.addColorStop(1, '#00000020')
      g.fillStyle = shade; g.fillRect(xP, PY0, wF + 1, PY1 - PY0) // the fall flank lies in shadow
      g.restore()
      g.beginPath(); trace(0); g.shadowColor = ACC; g.shadowBlur = hum ? 14 : 7; g.strokeStyle = hum ? '#fff' : LIT; g.lineWidth = 1.6; g.stroke(); g.shadowBlur = 0; g.lineWidth = 1
      // segment guides
      g.strokeStyle = '#ffffff30'; g.setLineDash([1, 3])
      for (const x of [xP, xE]) { g.beginPath(); g.moveTo(Math.round(x) + 0.5, PY0 - 8); g.lineTo(Math.round(x) + 0.5, BY + BH - 14); g.stroke() }
      g.setLineDash([])
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'
      g.fillStyle = drag?.ids.includes('rise') || hover?.ids.includes('rise') ? '#fff' : '#ffffff90'; g.fillText(wR > 26 ? 'RISE' : 'R', PX0 + wR / 2, BY + BH - 8)
      g.fillStyle = drag?.ids.includes('fall') || hover?.ids.includes('fall') ? '#fff' : '#ffffff90'; g.fillText(wF > 26 ? 'FALL' : 'F', xP + wF / 2, BY + BH - 8)

      // the sun
      const uu = clamp(u, 0, 1), sy = ly(shapeF(uu, sh))
      let sx = st === 3 ? xP + (1 - uu) * wF : st === 4 ? xP : PX0 + uu * wR
      const moving = st !== 0 || uu > 0.002
      if (hum) { // too fast to follow: the whole ridge glows and the sun stands at the summit
        sx = xP
        const o = g.createRadialGradient(sx, PY0, 0, sx, PY0, 26); o.addColorStop(0, '#ffffff'); o.addColorStop(0.2, LIT); o.addColorStop(1, ACC + '00')
        g.fillStyle = o; g.beginPath(); g.arc(sx, PY0, 26, 0, TAU); g.fill()
      } else {
        if (moving) {
          trail[(tn.i % 12) * 2] = sx; trail[(tn.i % 12) * 2 + 1] = sy; tn.i++; tn.n = Math.min(12, tn.n + 1)
          g.strokeStyle = ACC + '55'; g.beginPath(); g.moveTo(PX0 - 4, Math.round(sy) + 0.5); g.lineTo(BX + BW, Math.round(sy) + 0.5); g.stroke()
          for (let k = 1; k < tn.n; k++) {
            const j = ((tn.i - 1 - k) % 12 + 12) % 12
            g.fillStyle = \`rgba(255,233,168,\${0.4 * (1 - k / tn.n)})\`; g.beginPath(); g.arc(trail[2 * j], trail[2 * j + 1], 3 * (1 - k / 12) + 0.5, 0, TAU); g.fill()
          }
          g.fillStyle = LIT; g.font = '13px VT323, monospace'; g.textAlign = 'right'; g.fillText((shapeF(uu, sh) * 8).toFixed(1) + 'V', BX + BW - 6, Math.max(BY + 12, sy - 3))
        } else tn.n = 0
        const R = moving ? 13 : 8
        const o = g.createRadialGradient(sx, sy, 0, sx, sy, R); o.addColorStop(0, '#ffffff'); o.addColorStop(0.28, LIT); o.addColorStop(1, ACC + '00')
        g.globalAlpha = moving ? 1 : 0.55; g.fillStyle = o; g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fill(); g.globalAlpha = 1
      }
      g.restore()

      // handles: summit, foot, two bends
      const node = (x, y, act, big) => {
        const r = big ? (act ? 7 : 5.5) : (act ? 5 : 4)
        g.fillStyle = '#0a0503'; g.beginPath(); g.arc(x, y, r + 1.2, 0, TAU); g.fill()
        const o = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 0.3, x, y, r); o.addColorStop(0, '#fff'); o.addColorStop(0.45, LIT); o.addColorStop(1, big ? ACC : '#a8642a')
        g.fillStyle = o; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill()
        if (act) { g.strokeStyle = LIT + '99'; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.stroke() }
      }
      const isN = n => drag?.node === n || (!drag && hover?.node === n)
      for (let k = 0; k < 2; k++) { const [x, y] = bendPos(k); if ((k ? wF : wR) > 18 || isN('b' + k)) node(x, y, isN('b' + k), false) }
      node(xE, PY1, isN('foot'), true); node(xP, PY0, isN('peak'), true)
      const sxP = PX0 + wOf(rise), sxE = sxP + wOf(fall) // where the knobs are set
      g.strokeStyle = '#ffffff70'; g.lineWidth = 1
      if (Math.abs(sxP - xP) > 2) { g.beginPath(); g.arc(sxP, PY0, 4, 0, TAU); g.stroke() }
      if (Math.abs(sxE - xE) > 2) { g.beginPath(); g.arc(sxE, PY1, 4, 0, TAU); g.stroke() }

      // readout cells
      const cells = [['RISE', fmtT(rise), 'rise'], ['FALL', fmtT(fall), 'fall'], ['SHAPE', fmtShape(sh), 'shape'], ['CYCLE', cyc ? 'ON' : 'OFF', 'cycle']]
      for (let k = 0; k < 4; k++) {
        const [nm, val, id] = cells[k], cx = BX + k * CW + CW / 2
        const act = drag?.ids.includes(id) || ctlId === id || (!drag && hover?.ids.includes(id))
        if (id === 'cycle' && cyc) { g.beginPath(); g.roundRect(BX + k * CW + 2, CY, CW - 4, CH, 6); g.fillStyle = ACC + '2c'; g.fill(); g.strokeStyle = ACC + 'aa'; g.stroke() }
        g.textAlign = 'center'; g.font = '6px Silkscreen, monospace'; g.fillStyle = act ? LIT : '#ffffff70'; g.fillText(nm, cx, CY + 11)
        g.font = '19px VT323, monospace'; g.fillStyle = act ? '#fff' : LIT
        if (act || (id === 'cycle' && cyc)) { g.shadowColor = ACC; g.shadowBlur = 8 }
        g.fillText(val, cx - (id === 'cycle' ? 9 : 0), CY + 29); g.shadowBlur = 0
        if (id === 'cycle') { // loop glyph
          const x = cx + 16, y = CY + 23
          g.strokeStyle = cyc ? LIT : '#ffffff50'; g.lineWidth = 1.4
          g.beginPath(); g.arc(x, y, 5.5, -0.4, Math.PI * 1.45); g.stroke(); g.lineWidth = 1
          g.fillStyle = cyc ? LIT : '#ffffff50'; g.beginPath(); g.moveTo(x + 2.5, y - 8.5); g.lineTo(x + 8, y - 4.5); g.lineTo(x + 2, y - 2.5); g.closePath(); g.fill()
        }
      }

      // trays
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'left'
      g.fillStyle = '#ffffff60'; g.fillText('IN', 14, JY1 - 18)
      g.fillStyle = LIT; g.fillText('OUT', 14, JY2 - 18)
      // output tray, left: what the module currently is
      const mode = hum ? 'OSCILLATOR' : cyc ? 'LFO' : st === 2 || (live && st === 0 && u !== 0) ? 'SLEW' : st === 4 ? 'HOLD' : st === 1 ? 'RISING' : st === 3 ? 'FALLING' : 'AT REST'
      g.fillStyle = '#ffffff50'; g.fillText('STATE', 14, JY2 + 3)
      g.fillStyle = LIT; g.font = '15px VT323, monospace'; g.fillText(mode, 14, JY2 + 17)
      // level bar + gate lamps beside the outputs
      const lv = hum ? 0.5 : shapeF(uu, sh), falling = st === 3 || st === 4
      for (let k = 0; k < 4; k++) {
        const x = ox(k) + 15, y = JY2 - 16
        g.fillStyle = '#3a2c18'; g.fillRect(x, y, 3, 16)
        const on = k === 0 ? lv : k === 1 ? lv : k === 2 ? (falling || hum ? 1 : 0) : (!falling && live || hum ? 1 : 0)
        g.fillStyle = LIT
        if (k < 2) { const hh = on * 16; if (hh > 0.5) g.fillRect(x, k === 0 ? y + 16 - hh : y, 3, hh) }
        else if (on) { g.shadowColor = ACC; g.shadowBlur = 6; g.fillRect(x, y, 3, 16); g.shadowBlur = 0 }
      }
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = '#ffffff30'; g.fillText('HRN/FNC-16 · RISE ▲ FALL ▼', W / 2, H - 4)

      // bubble while dragging on the curve
      if (drag && drag.node) {
        const [x, y] = drag.node === 'peak' ? [xP, PY0] : drag.node === 'foot' ? [xE, PY1] : bendPos(drag.node === 'b0' ? 0 : 1)
        const txt = drag.node === 'peak' ? (drag.axis === 'y' ? 'FALL ' + fmtT(fall) : 'RISE ' + fmtT(rise)) : drag.node === 'foot' ? 'FALL ' + fmtT(fall) : fmtShape(sh)
        g.font = '14px VT323, monospace'; const tw = g.measureText(txt).width + 10
        const bx = clamp(x - tw / 2, BX + 4, BX + BW - tw - 4), by = y - 28 < BY + 2 ? y + 12 : y - 28
        g.fillStyle = '#000000d0'; g.beginPath(); g.roundRect(bx, by, tw, 15, 4); g.fill(); g.strokeStyle = ACC; g.stroke()
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(txt, bx + 5, by + 11)
      }
    }

    // ---- gestures
    const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
    function hit(x, y) {
      build()
      if (Math.hypot(xP - x, PY0 - y) < 12) return { node: 'peak', ids: ['rise', 'fall'] }
      if (Math.hypot(xE - x, PY1 - y) < 12) return { node: 'foot', ids: ['fall'] }
      if (x > BX && x < BX + BW && y > BY && y < BY + BH - 14) { // anywhere on a flank bends it
        if (x > PX0 + 3 && x < xP - 3) { const yy = ly(shapeF((x - PX0) / wR, P('shape'))); if (Math.abs(yy - y) < 14 || Math.hypot(bendPos(0)[0] - x, bendPos(0)[1] - y) < 12) return { node: 'b0', ids: ['shape'] } }
        if (x > xP + 3 && x < xE - 3) { const yy = ly(shapeF(1 - (x - xP) / wF, P('shape'))); if (Math.abs(yy - y) < 14 || Math.hypot(bendPos(1)[0] - x, bendPos(1)[1] - y) < 12) return { node: 'b1', ids: ['shape'] } }
      }
      if (y > CY && y < CY + CH && x > BX && x < BX + BW) return { node: null, ids: [['rise', 'fall', 'shape', 'cycle'][Math.min(3, Math.floor((x - BX) / CW))]] }
      return null
    }
    // the RISE / FALL / SHAPE cells are one-parameter controls: the rack's contract (claims its region first)
    let ctlId = null
    const cellAt = (x, y) => y > CY && y < CY + CH && x > BX && x < BX + BW ? ['rise', 'fall', 'shape', 'cycle'][Math.min(3, Math.floor((x - BX) / CW))] : null
    for (const id of ['rise', 'fall', 'shape']) h.control(cv, id, { hit: (x, y) => cellAt(x, y) === id, active: on => { ctlId = on ? id : ctlId === id ? null : ctlId } })
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation(); e.preventDefault()
      if (t.ids[0] === 'cycle') { h.set('cycle', P('cycle') > 0.5 ? 0 : 1, true); return }
      try { cv.setPointerCapture(e.pointerId) } catch { /* synthetic events */ }
      drag = { ...t, x0: x, y0: y, lx: x, ly: y, fx: x, fy: y, rise: P('rise'), fall: P('fall'), shape: P('shape'), wR, wF, axis: null }
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (!drag) { hover = hit(x, y); cv.style.cursor = !hover ? 'default' : hover.node === 'peak' ? 'move' : hover.node === 'foot' ? 'ew-resize' : hover.ids[0] === 'cycle' ? 'pointer' : 'ns-resize'; return }
      e.stopPropagation()
      const fine = e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1 // the rack's fine drag, incremental (no jump when ⇧ changes)
      drag.fx += (x - drag.lx) * fine; drag.fy += (y - drag.ly) * fine; drag.lx = x; drag.ly = y
      const dx = drag.fx - drag.x0, dy = drag.fy - drag.y0
      if (drag.node === 'peak') {
        if (!drag.axis && Math.hypot(dx, dy) > 4) drag.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
        if (drag.axis === 'x') h.set('rise', tOf(drag.wR + dx))
        else if (drag.axis === 'y') h.set('fall', clamp(drag.fall * Math.pow(2, -dy / 22), TMIN, TMAX)) // lift the summit: a longer way down
      } else if (drag.node === 'foot') h.set('fall', tOf(drag.wF + dx))
      else if (drag.node) h.set('shape', clamp(drag.shape + dy / 70, -1, 1))
    })
    const end = e => {
      if (!drag) return
      e.stopPropagation()
      for (const id of drag.ids) h.set(id, P(id), true)
      drag = null
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('pointerleave', () => { if (!drag) hover = null })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t || t.ids[0] === 'cycle') return
      e.stopPropagation()
      for (const id of t.ids) h.set(id, h.def.params.find(p => p.id === id).default, true)
    })

    const stop = h.tick(frame, 30) // the shared scheduler: culled off screen, asleep while the engine is off and idle
    return { destroy() { stop() } }
  },
}
`;export{t as default};
