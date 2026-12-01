const n=`// Dual logistic-map chaos. Two independent orbits (x for the sampled step, y for the continuous flux) run
// through r·x·(1-x) with r in the chaos regime; fixed-point kicks keep them from falling into stable orbits.
// Clock is NaN-defaulted so the module cleanly picks internal rate when nothing is patched.
const SEED_X = 0.1823, SEED_Y = 0.6407

export default {
  id: 'xenorand', name: 'XENORAND', category: 'modulation', hp: 10, poly: false, version: '1.0.0', author: 'hronir',
  art: '/skins/xenorand.webp',
  description: 'Entropy pod. Dual logistic-map chaos: stepped sample-and-hold on clock, slew-smoothed companion, continuous chaotic flux, threshold gate. External CLK or internal RATE. Quantise to N steps for alien scales.',
  inputs: [
    { id: 'clock', name: 'CLK', kind: 'trig', default: NaN },
    { id: 'reset', name: 'RST', kind: 'gate', default: 0 },
    { id: 'rcv', name: 'RATE', kind: 'cv', default: 0 },
    { id: 'ccv', name: 'CHAOS', kind: 'cv', default: 0 },
  ],
  outputs: [
    { id: 'step', name: 'STEP' },
    { id: 'smth', name: 'SMTH' },
    { id: 'gate', name: 'GATE', kind: 'gate' },
    { id: 'flux', name: 'FLUX' },
  ],
  params: [
    { id: 'rate', name: 'RATE', min: 0.1, max: 100, default: 4, curve: 'exp', unit: 'Hz', size: 'l' },
    { id: 'chaos', name: 'CHAOS', min: 3.5, max: 3.9999, default: 3.92, size: 'l' },
    { id: 'slew', name: 'SLEW', min: 0.001, max: 4, default: 0.08, curve: 'exp', unit: 's' },
    { id: 'range', name: 'RANGE', min: 0, max: 10, default: 10, unit: 'V' },
    { id: 'bias', name: 'BIAS', min: -5, max: 5, default: 0, unit: 'V' },
    { id: 'thr', name: 'THR', min: -5, max: 5, default: 0, unit: 'V' },
    { id: 'quant', name: 'QUANT', min: 0, max: 32, default: 0, step: 1 },
  ],
  displays: [
    { id: 'eye', type: 'meter', source: 'eye' },
    { id: 'spark', type: 'led', source: 'spark' },
  ],
  publish: ['eye', 'spark'],
  live: { rate: 'rl', chaos: 'cr' },
  init(sr, p) {
    return {
      sr, rl: p[0], cr: p[1], x: SEED_X, y: SEED_Y, y0: SEED_Y,
      phase: 0, phase2: 0,
      lastClk: 0, lastRst: 0,
      cur: 0, smooth: 0, gateOut: 0,
      eye: 0.5, spark: 0,
    }
  },
  tick(i, o, p, s) {
    // Logistic r is clamped out of the degenerate corners
    let r = p[1] + i[3] * 0.05
    r = r < 3.5 ? 3.5 : r > 3.9999 ? 3.9999 : r
    s.cr = r

    // Hard reset: both orbits back to seed
    if (i[1] > 1 && s.lastRst <= 1) { s.x = SEED_X; s.y = SEED_Y }
    s.lastRst = i[1]

    // Clock source: external if patched (not NaN), internal rate otherwise
    const ext = i[0] === i[0]
    let trig = 0
    if (ext) {
      if (i[0] > 1 && s.lastClk <= 1) trig = 1
      s.lastClk = i[0]
      s.rl = p[0] // RATE is idle under an external clock
    } else {
      const rate = p[0] * Math.pow(2, i[2])
      s.rl = rate
      s.phase += rate / s.sr
      if (s.phase >= 1) { s.phase -= 1; trig = 1 }
    }

    // Continuous orbit (y) iterated at ~240 Hz — audible chaos tempo without aliasing
    s.phase2 += 240 / s.sr
    if (s.phase2 >= 1) {
      s.phase2 -= 1
      s.y0 = s.y
      s.y = r * s.y * (1 - s.y)
      // Kick out of fixed points / numerical death
      if (s.y < 1e-5 || s.y > 1 - 1e-5) s.y = 0.5 + (s.x - 0.5) * 0.4
    }

    // Stepped orbit (x) advances once per clock
    if (trig) {
      s.x = r * s.x * (1 - s.x)
      if (s.x < 1e-5 || s.x > 1 - 1e-5) s.x = 0.5 + (s.y - 0.5) * 0.3
      let v = (s.x - 0.5) * 2 // bipolar -1..1
      const q = p[6] | 0
      if (q >= 2) { const h = q * 0.5; v = Math.round(v * h) / h }
      let out = v * p[3] * 0.5 + p[4]
      out = out > 5 ? 5 : out < -5 ? -5 : out
      s.cur = out
      s.spark = out > p[5] ? 1 : 0
      s.gateOut = out > p[5] ? Math.round(s.sr * 0.002) : 0
    }

    // Slew the sampled value for a smoothed companion
    const slewCoef = 1 - Math.exp(-1 / (p[2] * s.sr))
    s.smooth += (s.cur - s.smooth) * slewCoef

    // the map iterates at 240 Hz; glide between iterates so FLUX is continuous, not a 240 Hz staircase
    const yi = s.y0 + (s.y - s.y0) * s.phase2
    let flux = (yi - 0.5) * 2 * p[3] * 0.5 + p[4]
    flux = flux > 5 ? 5 : flux < -5 ? -5 : flux
    s.eye = s.y

    o[0] = s.cur
    o[1] = s.smooth
    o[2] = s.gateOut > 0 ? (s.gateOut--, 10) : 0
    o[3] = flux
  },
  css: \`
    /* xenorand — iridescent flesh suspended in deep cosmic void */
    --panel: linear-gradient(165deg, #180a3ae6 0%, #060214e6 44%, #081c2ce6 100%);
    --ink: #e4dcff; --accent: #ff44c8; --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 34% 28%, #ffffff 0 7%, #c8b0ff 18%, #7a24c4 50%, #1a0040 90%);
    --knob-dot: #00ffcc; --jack: #050012; --jack-ring: #ff44c899;
    --label-size: 7px;
    background-image:
      radial-gradient(circle at 76% 20%, #ff44c877 0 2%, #a844ff44 10%, #4400aa22 24%, transparent 42%),
      radial-gradient(circle at 18% 78%, #00ffcc33 0 4%, #004a4411 20%, transparent 32%),
      radial-gradient(circle at 50% 50%, transparent 60%, #00000066 100%),
      repeating-linear-gradient(0deg, #ffffff08 0 1px, transparent 1px 4px),
      var(--panel);
    & .mod-head { padding-bottom: 8px; position: relative; z-index: 2; border-bottom: 1px solid #ff44c833; }
    & .mod-name {
      color: #fff; font-size: 14px; letter-spacing: .5em;
      text-shadow: 0 0 10px #ff44c8, 0 0 22px #ff44c866, 0 0 2px #fff;
      padding-left: .5em;
    }
    & .mod-name::after {
      content: 'XƎN·0R▲ND ⟡ ⌀3 CHA0S P0D';
      display: block; font: 6px 'Silkscreen'; letter-spacing: .32em;
      color: #00ffcc; text-shadow: 0 0 6px #00ffcc, 0 0 2px #00ffcc;
      margin-top: 6px; padding: 0;
    }
    & .mod-sub { display: none; }
    & .mod-head::before {
      content: '◉'; position: absolute; right: 10px; top: -2px;
      color: #ff44c8; font-size: 11px;
      text-shadow: 0 0 10px #ff44c8, 0 0 22px #ff44c8aa, 0 0 36px #ff44c866;
      animation: xenorand-pulse 2.6s ease-in-out infinite; z-index: 1;
    }
    @keyframes xenorand-pulse {
      0%,100% { opacity: .55; transform: scale(1) rotate(0deg); }
      50% { opacity: 1; transform: scale(1.35) rotate(180deg); }
    }
    & .mod-displays {
      position: absolute; right: 10px; top: 44px;
      display: flex; flex-direction: row; gap: 8px; z-index: 3;
      align-items: center;
    }
    & .disp-meter {
      width: 10px; height: 48px; background: #040010;
      border-radius: 5px;
      box-shadow: inset 0 0 6px #000, inset 0 0 2px #ff44c866, 0 0 10px #ff44c866;
      overflow: hidden; position: relative;
    }
    & .disp-meter::before {
      content: ''; position: absolute; inset: 0;
      background: repeating-linear-gradient(0deg, #ffffff22 0 1px, transparent 1px 4px);
      pointer-events: none; z-index: 2;
    }
    & .disp-meter .fill {
      background: linear-gradient(0deg, #7a24c4 0%, #ff44c8 55%, #00ffcc 100%);
      box-shadow: 0 0 10px #ff44c8aa, 0 0 20px #ff44c866;
    }
    & .disp-led {
      width: 12px; height: 12px; border-radius: 50%;
      background: radial-gradient(circle at 34% 28%, #004433, #000);
      box-shadow: inset 0 0 4px #000, 0 0 6px #00ffcc55;
    }
    & .disp-led .dot { background: #00ffcc; box-shadow: 0 0 14px #00ffcc, 0 0 4px #00ffcc inset; }
    & .ctl-label {
      color: #a0e8ff; text-shadow: 0 0 4px #00ffcc55;
      letter-spacing: .22em; text-transform: uppercase;
    }
    & .ctl-value {
      color: #ff8ad8; font-family: 'VT323', monospace;
      text-shadow: 0 0 4px #ff44c877; font-size: 10px;
    }
    & .knob { filter: drop-shadow(0 0 6px #ff44c855); }
    & .knob-cap { box-shadow: inset 0 0 2px #fff, 0 0 10px #ff44c866; }
    & .jack-group {
      background: linear-gradient(180deg, #0a0824cc, #04020ecc);
      border-radius: 4px;
      box-shadow: inset 0 1px 0 #ff44c844, inset 0 -1px 2px #000;
    }
    & .jack-group.outs {
      background: linear-gradient(180deg, #1a0a3acc, #06021ecc);
      box-shadow: inset 0 1px 0 #00ffcc66, inset 0 -1px 2px #000, 0 0 8px #00ffcc33;
    }
    & .jack {
      box-shadow: 0 0 4px #ff44c866, inset 0 0 6px #000;
      background: radial-gradient(circle at 50% 50%, #000, #180a3a 60%, #4400aa);
    }
    & .jack-group.outs .jack {
      background: radial-gradient(circle at 50% 50%, #000, #0a1830 60%, #006655);
      box-shadow: 0 0 6px #00ffcc77, inset 0 0 6px #000;
    }
    & .jack-label {
      color: #c8b0ff; text-shadow: 0 0 3px #ff44c866;
      font-size: 7px; letter-spacing: .18em;
    }
    & .jack-group.outs .jack-label { color: #90ffe0; text-shadow: 0 0 3px #00ffcc77; }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff44c8',
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id), set = (id, v, fin) => { h.set(id, v, fin); k.sync(id) }
      const volts = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(1) + 'V'
      k.frame({ sub: 'CHAOS POD' })
      const s = k.screen(8, 30, 184, 104) // 90 × 50 logical: scrolling trace, ±5 V
      const b = k.screen(8, 138, 184, 46) // 90 × 21 logical: the logistic map's bifurcation diagram, r = 3.5 … 4
      k.slider('rate', 8, 188, 87, { label: 'RATE', format: v => (v < 10 ? v.toFixed(1) : R(v)) + 'HZ' })
      k.slider('chaos', 105, 188, 87, { label: 'CHAOS', format: v => v.toFixed(3) })
      k.slider('slew', 8, 220, 87, { label: 'SLEW', format: v => v < 0.9995 ? R(v * 1000) + 'MS' : v.toFixed(2) + 'S' })
      k.slider('quant', 105, 220, 87, { label: 'QUANT', format: v => v < 2 ? 'OFF' : R(v) + ' LVL' })
      k.slider('range', 8, 252, 87, { label: 'RANGE', format: v => v.toFixed(1) + 'V' })
      k.slider('bias', 105, 252, 87, { label: 'BIAS', bipolar: true, format: volts })
      k.slider('thr', 8, 284, 87, { label: 'THR', bipolar: true, format: volts })
      const lcd = k.readout(105, 284, 62, 'FLUX'), gate = k.led(178, 300, P.lime)
      k.label(171, 287, 'GATE', { size: 8 })
      k.bay(6, 318, 188, 74)
      k.jackRow([['clock', 'in'], ['reset', 'in'], ['rcv', 'in'], ['ccv', 'in']], 6, 336, 188)
      k.jackRow([['step', 'out'], ['smth', 'out'], ['gate', 'out'], ['flux', 'out']], 6, 372, 188)

      // live: the engine publishes the flux orbit (eye) and the gate state (spark). With the engine off the pod runs
      // a local copy of both orbits from the params, so the trace always shows what the settings will do.
      let eye = 0.5, spark = 0, lastFrame = -1e9
      h.on('frame', d => { if (typeof d.eye === 'number') { eye = d.eye; spark = d.spark ? 1 : 0; lastFrame = performance.now() } })
      const N = 80, TX = 10
      const hF = new Array(N).fill(null), hS = new Array(N).fill(null), hM = new Array(N).fill(null), hG = new Array(N).fill(0)
      let sx = 0.1823, sy = 0.6407, ph = 0, cur = 0, sm = 0, sg = 0, tPrev = 0
      const lim = v => clamp(v, -5, 5)
      const YS = 38, Y = v => 2 + R((5 - lim(v)) / 10 * YS) // 2 … 40
      // one 1/20 s step of the local model: both orbits, the quantiser, the slew
      const model = dt => {
        const r = G('chaos'), rng = G('range'), bias = G('bias'), q = G('quant') | 0
        sy = r * sy * (1 - sy); if (sy < 1e-5 || sy > 1 - 1e-5) sy = 0.5 + (sx - 0.5) * 0.4
        ph += G('rate') * dt
        for (let n = 0; ph >= 1 && n < 8; n++) {
          ph -= 1
          sx = r * sx * (1 - sx); if (sx < 1e-5 || sx > 1 - 1e-5) sx = 0.5 + (sy - 0.5) * 0.3
          let v = (sx - 0.5) * 2
          if (q >= 2) { const hq = q * 0.5; v = Math.round(v * hq) / hq }
          cur = lim(v * rng * 0.5 + bias); sg = cur > G('thr') ? 1 : 0
        }
        if (ph >= 1) ph = 0
        sm += (cur - sm) * (1 - Math.exp(-dt / G('slew')))
        hS.shift(); hS.push(cur); hM.shift(); hM.push(sm)
        hF.shift(); hF.push(lim((sy - 0.5) * rng + bias)); hG.shift(); hG.push(sg)
      }
      for (let i = 0; i < N; i++) model(0.05)

      // bifurcation diagram, computed once
      const BIF = []
      for (let c = 0; c < b.w; c++) {
        const r = 3.5 + c / (b.w - 1) * 0.4999, cnt = new Array(b.h).fill(0)
        let x = 0.5
        for (let i = 0; i < 700; i++) { x = r * x * (1 - x); if (i >= 300) cnt[R((1 - x) * (b.h - 1))]++ }
        BIF.push(cnt.map(n => n >= 60 ? 3 : n >= 26 ? 2 : n >= 8 ? 1 : 0)) // density → shade
      }
      const colOf = r => clamp(R((r - 3.5) / 0.4999 * (b.w - 1)), 0, b.w - 1)

      let drag = null
      s.on({
        cursor: 'ns-resize', fine: true, // grab the threshold or the window; ⇧ ×0.1 / ⌘ ×0.01
        down(x, y) { const id = Math.abs(y - Y(G('thr'))) <= 3 ? 'thr' : 'bias'; drag = { id, y0: y, v0: G(id) } },
        move(x, y, e) { if (drag) set(drag.id, clamp(drag.v0 + (drag.y0 - y) / YS * 10, -5, 5)) },
        up() { if (drag) set(drag.id, G(drag.id), true); drag = null },
        dbl(x, y) { const id = Math.abs(y - Y(G('thr'))) <= 3 ? 'thr' : 'bias'; set(id, h.param(id).default, true) },
      })
      let bdrag = false
      const rAt = x => clamp(3.5 + x / (b.w - 1) * 0.4999, 3.5, 3.9999)
      b.on({
        cursor: 'ew-resize', fine: true, // point at r on the map; ⇧ / ⌘ slow the pointer ×0.1 / ×0.01
        down(x) { bdrag = true; set('chaos', rAt(x)) },
        move(x) { if (bdrag) set('chaos', rAt(x)) },
        up() { bdrag = false; set('chaos', G('chaos'), true) },
        dbl() { set('chaos', h.param('chaos').default, true) },
      })

      k.tick(t => {
        const now = performance.now(), dt = clamp(t - tPrev, 0, 0.1); tPrev = t
        const live = h.powered && now - lastFrame < 400, blink = Math.floor(t * 3) % 2
        const r = G('chaos'), rng = G('range'), bias = G('bias'), thr = G('thr'), q = G('quant') | 0
        if (live) { hS.shift(); hS.push(null); hM.shift(); hM.push(null); hF.shift(); hF.push(lim((eye - 0.5) * rng + bias)); hG.shift(); hG.push(spark) }
        else if (t > 0) model(dt || 0.05)
        const flux = hF[N - 1], g = hG[N - 1]

        // ---- trace
        s.clear(P.void)
        s.dither(TX, 0, N, 43, P.a0, 0.25)
        for (const v of [5, 0, -5]) { const y = Y(v); for (let x = TX; x < s.w; x += v ? 4 : 2) s.px(x, y, P.dim) }
        s.text(0, 0, '+5', P.dim); s.text(4, Y(0) - 2, '0', P.dim); s.text(0, 38, '-5', P.dim)
        // the output window (bias ± range / 2) and the quantiser's levels
        const yt = Y(bias + rng / 2), yb = Y(bias - rng / 2), eb = drag && drag.id === 'bias'
        s.rect(TX - 2, yt, 1, yb - yt + 1, eb ? P.gold : P.a2); s.rect(TX - 2, yt, 2, 1, eb ? P.gold : P.a2); s.rect(TX - 2, yb, 2, 1, eb ? P.gold : P.a2)
        if (q >= 2) for (let i = -q; i <= q; i += 2) { const y = Y(i / q * rng * 0.5 + bias); s.px(TX, y, P.ink); s.px(TX + 1, y, P.ink) }
        // threshold
        const ty = Y(thr), et = drag && drag.id === 'thr'
        for (let x = TX; x < s.w; x++) if (x % 4 < 2) s.px(x, ty, et ? P.gold : P.ink)
        s.text(s.w - 3, ty > 8 ? ty - 6 : ty + 2, 'T', et ? P.gold : P.ink)
        // flux: live in teal; in the model, flux dim under the stepped output and its slewed companion
        let prev = null
        for (let i = 0; i < N; i++) {
          const v = hF[i]; if (v == null) { prev = null; continue }
          const y = Y(v)
          if (prev != null && hS[i] == null) s.line(TX + i - 1, prev, TX + i, y, P.teal); else s.px(TX + i, y, hS[i] == null ? P.teal : P.a1)
          prev = y
        }
        prev = null
        for (let i = 0; i < N; i++) {
          if (hM[i] != null && i % 2 === 0) s.px(TX + i, Y(hM[i]), P.a2)
          const v = hS[i]; if (v == null) { prev = null; continue }
          const y = Y(v)
          if (prev != null && prev !== y) s.line(TX + i, prev, TX + i, y, P.a3)
          s.px(TX + i, y, P.a3); prev = y
        }
        // gate strip
        s.text(0, 45, 'G', g ? P.lime : P.dim)
        for (let i = 0; i < N; i++) { if (hG[i]) s.rect(TX + i, 46, 1, 4, P.lime); else if (i % 2 === 0) s.px(TX + i, 49, P.dim) }
        const tag = live ? 'LIVE' : 'MODEL'
        if (live || blink) s.text(s.w - 1 - s.textW(tag), 1, tag, live ? P.teal : P.ink)
        if (drag) { const m = (drag.id === 'thr' ? 'THR ' : 'BIAS ') + volts(G(drag.id)); s.text(TX + 2, 1, m, P.gold) }

        // ---- bifurcation diagram with the CHAOS cursor
        b.clear(P.void)
        const cc = colOf(r)
        const SH = [null, P.a1, P.a2, P.a3]
        for (let c = 0; c < b.w; c++) for (let y = 0; y < b.h; y++) { const d = BIF[c][y]; if (d) b.px(c, y, SH[d]) }
        for (let y = 0; y < b.h; y += 2) b.px(cc, y, bdrag ? P.gold : P.ink)
        b.rect(cc - 1, 0, 3, 1, bdrag ? P.gold : P.ink); b.rect(cc - 1, b.h - 1, 3, 1, bdrag ? P.gold : P.ink)
        const lc = colOf(h.live('chaos')), ey = R((1 - (live ? eye : sy)) * (b.h - 1)) // lc: where the CHAOS CV has r
        if (lc !== cc) for (let y = 1; y < b.h; y += 2) b.px(lc, y, '#ff7a1a')
        b.rect(lc - 1, ey - 1, 3, 3, live ? P.teal : P.a3)

        lcd.set(live ? volts(flux) : 'MODEL')
        gate.set(g)
        k.status(live ? 'LIVE' : 'SIM')
      }, 20)
    },
  } },
}
`;export{n as default};
