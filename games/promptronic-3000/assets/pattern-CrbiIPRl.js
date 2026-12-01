const n=`// Serge-lineage pingable resonant filter: trapezoidal state-variable topology
// with soft-saturated integrator states. A trigger into PING kicks the bandpass
// integrator and the filter rings like a struck tine — FREQ sets the pitch
// (1 V/oct), Q sets the decay time (seconds). Audio in filters normally; crank
// Q for singing resonance, crank DRIVE for warm overdrive. Three outs at once.
export default {
  id: 'pattern', name: 'RESONATOR', category: 'filter', hp: 10, poly: true, version: '1.0.0', author: 'hronir',
  art: '/skins/pattern.webp',
  description: 'Serge-lineage pingable resonant filter. Trapezoidal state-variable with soft-saturated feedback. Trigger PING and the filter rings like a struck tine — FREQ sets the pitch, Q the decay. Also a studio-grade SVF for audio: 1 V/oct, through-zero FM, LP/BP/HP out.',
  inputs: [
    { id: 'in', name: 'IN', kind: 'audio', default: 0 },
    { id: 'ping', name: 'PING', kind: 'trig', default: 0 },
    { id: 'voct', name: 'V/OCT', kind: 'pitch', default: 0 },
    { id: 'fm', name: 'FM', kind: 'audio', default: 0 },
  ],
  outputs: [
    { id: 'lp', name: 'LP' },
    { id: 'bp', name: 'BP' },
    { id: 'hp', name: 'HP' },
  ],
  params: [
    { id: 'freq', name: 'FREQ', min: 20, max: 12000, default: 220, curve: 'exp', unit: 'Hz', size: 'l' },
    { id: 'q', name: 'Q', min: 0.5, max: 60, default: 28, curve: 'exp', size: 'l' },
    { id: 'fm', name: 'FM', min: 0, max: 1, default: 0 },
    { id: 'drive', name: 'DRIVE', min: 1, max: 20, default: 2, curve: 'exp' },
    { id: 'strike', name: 'STRIKE', min: 0, max: 10, default: 6 },
  ],
  displays: [{ id: 'ring', type: 'meter', source: 'level' }],
  publish: ['level'],
  live: { freq: 'fc' }, // after V/OCT (and FM, when its amount is up)
  init(sr) { return { sr, s1: 0, s2: 0, lastPing: 0, level: 0, fc: 220, dn: 1e-20 } },
  tick(i, o, p, s) {
    const sr = s.sr, nyq = sr * 0.45
    // 1 V/oct cutoff with through-zero-ish exponential FM
    let fc = p[0] * Math.pow(2, i[2] + i[3] * p[2] * 0.5)
    fc = fc < 10 ? 10 : fc > nyq ? nyq : fc
    s.fc = fc
    let q = p[1]
    q = q < 0.5 ? 0.5 : q > 60 ? 60 : q
    // Trapezoidal / zero-delay-feedback SVF (Zavalishin). Unconditionally stable.
    const w = Math.tan(Math.PI * fc / sr)
    const R = 1 / (2 * q)
    const denom = 1 + 2 * R * w + w * w
    const drive = p[3]
    s.dn = -s.dn // ±1e-20 keeps a dying ring out of denormals
    const x = i[0] * drive + s.dn
    // ping: kick the bandpass integrator state → clean decaying sinusoid
    const ping = i[1] > 1 ? 1 : 0
    if (ping && !s.lastPing) s.s1 += p[4]
    s.lastPing = ping
    const hp = (x - (2 * R + w) * s.s1 - s.s2) / denom
    const bp = w * hp + s.s1
    const lp = w * bp + s.s2
    // soft-saturate the integrator states → bounded, analog-flavoured feedback
    const bps = Math.tanh(bp * 0.2) * 5
    const lps = Math.tanh(lp * 0.2) * 5
    s.s1 = 2 * bps - s.s1
    s.s2 = 2 * lps - s.s2
    o[0] = lps
    o[1] = bps
    o[2] = Math.tanh(hp * 0.2) * 2.5
    const a = bps < 0 ? -bps : bps
    s.level = a * 0.12 > s.level ? a * 0.12 : s.level * 0.9994
  },
  css: \`
    /* Serge '76 paper panel: cream card stock, dymo labels, orange banana jacks */
    --panel: linear-gradient(168deg, #eee2c4e8 0%, #ddceabe4 48%, #b8a278e4 100%);
    --ink: #22190a;
    --accent: #c74a18;
    --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 34% 26%, #fff 0 7%, #fcf4df 22%, #c6b58b 62%, #45371e 94%);
    --knob-dot: #c74a18;
    --jack: radial-gradient(circle at 32% 28%, #ffd4a0 0 12%, #ff8a44 34%, #c74a18 60%, #4a1702 95%);
    --jack-ring: #22190a66;
    --label-size: 7px;

    background-image:
      repeating-linear-gradient(90deg, #00000008 0 1px, transparent 1px 3px),
      repeating-linear-gradient(0deg, #00000006 0 1px, transparent 1px 4px),
      radial-gradient(ellipse 60% 35% at 85% 15%, #c74a1812, transparent 70%),
      radial-gradient(ellipse 40% 30% at 15% 90%, #22190a0f, transparent 70%),
      var(--panel);

    & .mod-head { padding-bottom: 5px; border-bottom: 1px dashed #22190a40; }
    & .mod-name {
      color: #22190a; font-size: 14px; letter-spacing: .5em;
      text-shadow: 0 1px 0 #ffffff70;
    }
    & .mod-sub { display: none; }
    & .mod-head::after {
      content: 'VCF·Q ▸ PINGABLE ▸ STATE-VARIABLE ▸ 1976';
      display: block; font: 6px 'Silkscreen'; letter-spacing: .28em;
      color: #c74a18; opacity: .78; margin-top: 5px;
    }

    & .ctl-label {
      color: #22190a;
      font: 7px 'Silkscreen'; letter-spacing: .25em;
    }
    & .ctl-value {
      color: #5c421e;
      font: 7px 'JetBrains Mono', monospace;
      opacity: .7; letter-spacing: 0;
    }

    /* knob chrome bezel softened to match paper panel */
    & .knob { filter: drop-shadow(0 1px 1px #22190a40); }

    /* Dymo-strip meter: blind-embossed black tape with hot-foil highlight */
    & .mod-displays {
      background: linear-gradient(180deg, #1a140a, #0e0a04);
      padding: 4px 8px; margin: 6px 2px;
      border-radius: 2px;
      box-shadow:
        inset 0 1px 2px #000a,
        inset 0 -1px 0 #ffffff10,
        0 1px 0 #ffffff50,
        0 -1px 0 #00000030;
      border: 1px solid #00000080;
      position: relative;
    }
    & .mod-displays::before {
      content: 'RING'; position: absolute; left: 10px; top: 50%;
      transform: translateY(-50%);
      font: 7px 'Silkscreen'; letter-spacing: .3em;
      color: #c74a18; opacity: .85; text-shadow: 0 0 4px #c74a1888;
    }
    & .disp-meter {
      margin-left: 44px; height: 5px;
      background: #050302aa; border-radius: 1px;
      box-shadow: inset 0 1px 1px #000;
    }
    & .disp-meter .fill {
      background: linear-gradient(90deg, #c74a18 0%, #ff8a44 70%, #ffd4a0 100%);
      box-shadow: 0 0 8px #c74a18cc, 0 0 2px #ffd4a0;
    }

    /* banana jacks on cream — tiny red saucers in a schematic nest */
    & .mod-jacks { margin-top: auto; padding-top: 8px; border-top: 1px dashed #22190a40; }
    & .jack-group {
      background: #22190a10; border-radius: 2px; padding: 4px 6px;
      box-shadow: inset 0 1px 1px #22190a20;
      border: 1px solid #22190a1a;
    }
    & .jack-group.outs {
      background: #22190a1a;
      box-shadow: inset 0 1px 2px #22190a30;
    }
    & .jack-label {
      color: #22190a; font-size: 7px; letter-spacing: .28em;
      font-family: 'Silkscreen', monospace; opacity: .9;
    }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#c74a18',
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round, TAU = Math.PI * 2
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id)
      k.frame({ sub: 'SVF' })
      const p = k.screen(8, 30, W - 16, 104) // 90 × 50 logical: the three responses
      const r = k.screen(8, 138, W - 16, 62) // 90 × 29 logical: the tine and its ring-down
      const hz = v => v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 1 : 2) + 'K' : R(v) + 'HZ'
      k.slider('freq', 8, 206, W - 16, { label: 'FREQ', format: hz })
      k.slider('q', 8, 240, W - 16, { label: 'Q', format: v => v.toFixed(v < 10 ? 2 : 1) })
      k.slider('fm', 8, 274, 54, { label: 'FM', format: v => R(v * 100) + '%' })
      k.slider('drive', 73, 274, 54, { label: 'DRIVE', format: v => 'X' + v.toFixed(1) })
      k.slider('strike', 138, 274, 54, { label: 'STRIKE', format: v => v.toFixed(1) })
      k.bay(6, 314, W - 12, 80)
      k.jackRow([['in', 'in'], ['ping', 'in'], ['voct', 'in'], ['fm', 'in']], 6, 332, W - 12)
      k.jackRow([['lp', 'out'], ['bp', 'out'], ['hp', 'out']], 6, 370, W - 12)

      const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
      const fS = v => v < 0.001 ? (v * 1000).toFixed(1) + 'MS' : v < 1 ? R(v * 1000) + 'MS' : v.toFixed(1) + 'S'
      const WIN = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10]

      // ---- live feedback: the published ring level of voice 1; without the engine the tine is struck for show
      let level = 0, lastFrame = -1e9, tNow = 0, tPing = -1e9, sim = false, frameN = 0
      h.on('frame', d => {
        if (typeof d.level !== 'number') return
        if (d.level > level * 1.3 + 0.02) { tPing = tNow; sim = false }
        level = d.level; lastFrame = performance.now()
      })

      // ---- gestures. Response: drag the peak sideways = FREQ, up/down = Q. Ring-down: drag up/down = STRIKE; a tap strikes it (on screen only — the sound needs a trigger at PING).
      let pg = false, rg = false, moved = false, x0 = 0, y0 = 0, n0 = 0, n1 = 0
      p.on({
        cursor: 'move', fine: true, // ⇧ ×0.1 / ⌘ ×0.01
        down(x, y) { pg = true; x0 = x; y0 = y; n0 = h.norm('freq'); n1 = h.norm('q') },
        move(x, y, ev) {
          const f = 1
          h.set('freq', h.fromNorm('freq', clamp(n0 + (x - x0) / (p.w - 1) * f, 0, 1)))
          h.set('q', h.fromNorm('q', clamp(n1 - (y - y0) / 36 * f, 0, 1)))
        },
        up() { pg = false; h.set('freq', G('freq'), true); h.set('q', G('q'), true) },
        dbl() { for (const id of ['freq', 'q']) h.set(id, h.param(id).default, true) },
      })
      // STRIKE keeps its own drag (a tap strikes the tine), at the rack's rate: 200 px = full range, ⇧ ×0.1 / ⌘ ×0.01;
      // wheel after a rest, double-click = default and right-click = typed value come from the shared contract
      h.control(r.canvas, 'strike', { drag: false })
      r.on({
        cursor: 'ns-resize', fine: true,
        down(_x, y) { rg = true; moved = false; y0 = y; n0 = G('strike') },
        move(_x, y, ev) { if (Math.abs(y - y0) > 1) moved = true; if (moved) h.set('strike', clamp(n0 - (y - y0) * r.scale / 200 * 10, 0, 10)) },
        up() { rg = false; if (moved) h.set('strike', G('strike'), true); else { tPing = tNow; sim = true } },
        dbl() { h.set('strike', h.param('strike').default, true) },
      })

      const PT = 8, PB = 48, DT = 48, DR = 84 // plot rows and dB span (+48 … −36 dB, DRIVE included)
      const dy = db => PT + R(clamp((DT - db) / DR, 0, 1) * (PB - PT))
      const lp = [], bp = [], hp = []
      k.tick(t => {
        tNow = t; frameN++
        const fc0 = G('freq'), fc = clamp(h.live('freq'), 20, 12000), q = G('q'), fm = G('fm'), drive = G('drive'), strike = G('strike')
        const t60 = 2.2 * q / fc
        const live = h.powered && performance.now() - lastFrame < 300
        const Tw = WIN.find(v => v >= t60 * 0.5) || 10
        if (!live && !sim && t - tPing > Math.max(Tw, 0.8) + 0.7) tPing = t // engine off: strike again
        const age = Math.max(0, t - tPing), A0 = Math.tanh(0.2 * strike) / Math.tanh(2)
        const ringNow = A0 * Math.exp(-6.908 * age / t60)
        if (sim && age > Math.max(Tw, 0.8)) sim = false
        const model = !live || sim, amp = model ? ringNow : clamp(level * 1.7, 0, 1)

        // ---- small-signal gain of the three outputs (DRIVE included); the red line is where a 1 V input meets the soft ceiling
        p.clear(P.void)
        for (let x = 0; x < p.w; x += 3) p.px(x, dy(0), P.a0)
        let clip = false
        for (let x = 0; x < p.w; x++) {
          const xr = h.fromNorm('freq', x / (p.w - 1)) / fc, den = Math.sqrt((1 - xr * xr) * (1 - xr * xr) + (xr / q) * (xr / q)) || 1e-9
          const o = g => 20 * Math.log10(drive * g + 1e-9)
          lp[x] = [x, dy(o(1 / den))]; bp[x] = [x, dy(o(xr / den))]; hp[x] = [x, dy(o(xr * xr / den * 0.5))]
          if (drive * xr / den > 5) clip = true
          if (bp[x][1] < PB) p.dither(x, bp[x][1] + 1, 1, PB - bp[x][1], P.a1, 0.25)
        }
        for (const [f, name] of [[100, '100'], [1000, '1K'], [10000, '10K']]) {
          const x = R(h.norm('freq', f) * (p.w - 1))
          for (let y = PT; y <= PB; y += 3) p.px(x, y, P.a1)
          p.text(x + 2 + p.textW(name) > p.w ? x - 1 - p.textW(name) : x + 2, PT, name, P.a2)
        }
        for (let x = 0; x < p.w; x += 2) p.px(x, dy(14), clip ? P.red : P.a1)
        p.text(1, dy(14) - 6, 'SAT', clip ? P.red : P.a1)
        p.path(lp, P.dim); p.path(hp, P.a2); p.path(bp, P.a3)
        p.text(1, Math.min(PB - 5, lp[0][1] + 2), 'LP', P.dim); p.text(p.w - 8, Math.min(PB - 5, hp[p.w - 1][1] + 2), 'HP', P.a2)
        // FM reach for a ±5 V modulator (teal = it comes from the patch)
        const xc = R(h.norm('freq', fc) * (p.w - 1)), xs = R(h.norm('freq') * (p.w - 1))
        if (fm > 0.005) {
          const xa = R(h.norm('freq', clamp(fc * Math.pow(2, -2.5 * fm), 20, 12000)) * (p.w - 1)), xb = R(h.norm('freq', clamp(fc * Math.pow(2, 2.5 * fm), 20, 12000)) * (p.w - 1))
          p.rect(xa, PB, xb - xa + 1, 1, P.teal); p.rect(xa, PB - 2, 1, 3, P.teal); p.rect(xb, PB - 2, 1, 3, P.teal)
        }
        // the peak you drag
        const yp = bp[xc][1], mc = pg ? P.white : P.gold
        if (xs !== xc) for (let y = PT + 7; y <= PB; y += 3) p.px(xs, y, P.dim) // where the slider has FREQ
        for (let y = yp + 3; y <= PB; y += 2) p.px(xc, y, mc)
        p.box(xc - 2, yp - 2, 5, 5, mc)
        p.text(1, 1, hz(fc0), pg ? P.gold : P.a3)
        const qt = 'Q ' + q.toFixed(q < 10 ? 1 : 0); p.text(p.w - 1 - p.textW(qt), 1, qt, pg ? P.gold : P.dim)

        // ---- the struck tine (left) and its ring-down over one window (right)
        r.clear(P.void)
        const TY = 16, tip = R(amp * 6) * (frameN & 1 ? 1 : -1)
        r.rect(1, TY - 6, 4, 13, P.dim); r.rect(1, TY - 6, 4, 1, P.ink)
        let py = TY
        for (let x = 5; x <= 19; x++) { const u = (x - 5) / 14, y = TY + R(tip * u * u); r.rect(x, Math.min(y, py), 1, Math.abs(y - py) + 1, amp > 0.03 ? (live && !sim ? P.teal : P.a3) : P.ink); py = y }
        if (amp > 0.1) { for (let x = 9; x <= 19; x += 2) { const u = (x - 5) / 14; r.px(x, TY - R(Math.abs(tip) * u * u), P.a1); r.px(x, TY + R(Math.abs(tip) * u * u), P.a1) } }
        // hammer: rests higher the harder STRIKE is, drops on the ping
        const hy = age < 0.08 ? TY - 4 : TY - 6 - R(strike / 10 * 4), hc = rg ? P.gold : P.ink
        r.rect(16, hy, 4, 3, hc); r.rect(20, hy + 1, 2, 1, hc)
        for (let y = 8; y < r.h; y += 2) r.px(23, y, P.a1)
        const X0 = 25, XW = r.w - 2 - X0, CY = 18, AH = 9, cyc = fc * Tw
        for (let x = 0; x <= XW; x += 2) r.px(X0 + x, CY, P.a0)
        let ly = CY
        for (let x = 0; x <= XW; x++) {
          const tt = x / XW * Tw, e = A0 * Math.exp(-6.908 * tt / t60), eh = R(e * AH)
          if (cyc > 16) { if (eh > 0) { r.dither(X0 + x, CY - eh, 1, 2 * eh + 1, P.a2, 0.5); r.px(X0 + x, CY - eh, P.a3); r.px(X0 + x, CY + eh, P.a3) } }
          else { const y = CY - R(e * AH * Math.sin(TAU * fc * tt)); r.rect(X0 + x, Math.min(y, ly), 1, Math.abs(y - ly) + 1, P.a3); ly = y; if (x % 3 === 0 && eh > 0) { r.px(X0 + x, CY - eh, P.a1); r.px(X0 + x, CY + eh, P.a1) } }
        }
        if (age < Tw && (model || amp > 0.02)) r.rect(X0 + R(age / Tw * XW), CY - AH, 1, 2 * AH + 1, live && !sim ? P.teal : P.white)
        r.text(1, 1, rg ? 'STRIKE ' + strike.toFixed(1) : 'RING', rg ? P.gold : P.dim)
        const rt = 'T60 ' + fS(t60); r.text(r.w - 1 - r.textW(rt), 1, rt, P.ink)
        const wt = fS(Tw); r.text(r.w - 1 - r.textW(wt), r.h - 6, wt, P.a1)

        const m = R(69 + 12 * Math.log2(fc0 / 440))
        k.status(NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1))
      }, 20)
    },
  } },
}
`;export{n as default};
