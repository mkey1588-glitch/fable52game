const n=`export default {
  id: 'panner', name: 'PANNER', category: 'effect', hp: 6, poly: false, version: '1.2.0', author: 'hronir',
  art: '/skins/panner.webp',
  description: 'Auto-panner. A mono signal divided, in equal-power sine, between two speakers that may not exist. WIDTH scales the stereo spread.',
  inputs: [
    { id: 'in', name: 'IN' },
    { id: 'rcv', name: 'RATE', kind: 'cv', default: 0 },
  ],
  outputs: [
    { id: 'l', name: 'L' },
    { id: 'r', name: 'R' },
  ],
  params: [
    { id: 'rate', name: 'RATE', min: 0.02, max: 20, default: 1, curve: 'exp', unit: 'Hz', size: 's' },
    { id: 'depth', name: 'DEPTH', min: 0, max: 1, default: 0.85, size: 's' },
    { id: 'width', name: 'WIDTH', min: 0, max: 1.5, default: 1, size: 's' },
  ],
  displays: [
    { id: 'lm', type: 'meter', source: 'lLvl' },
    { id: 'rm', type: 'meter', source: 'rLvl' },
  ],
  publish: ['lLvl', 'rLvl'],
  live: { rate: 'rl' },
  init(sr) { return { sr, ph: 0, lLvl: 0, rLvl: 0, rl: 1 } },
  tick(i, o, p, s) {
    const rate = p[0] * Math.pow(2, i[1] * 0.2)
    s.rl = rate // RATE after its CV, for the display
    let np = s.ph + rate / s.sr
    if (np >= 1) np -= 1
    else if (np < 0) np += 1
    s.ph = np
    // pure sine LFO
    const sine = Math.sin(6.283185307 * np)
    const pan = sine * p[1]
    const angle = (pan + 1) * 0.7853981634
    const x = i[0]
    // equal-power pan, then WIDTH scales the stereo spread around the mono sum
    const lc = x * Math.cos(angle), rc = x * Math.sin(angle)
    const mid = (lc + rc) * 0.5, side = (lc - rc) * 0.5 * p[2]
    const l = mid + side, r = mid - side
    o[0] = l; o[1] = r
    const la = l < 0 ? -l : l, ra = r < 0 ? -r : r
    s.lLvl = la * 0.2 > s.lLvl ? la * 0.2 : s.lLvl * 0.9995
    s.rLvl = ra * 0.2 > s.rLvl ? ra * 0.2 : s.rLvl * 0.9995
  },
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff7a1a',
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame()
      const s = k.screen(8, 30, 104, 186) // 50 × 91 logical
      k.slider('rate', 8, 222, 104, { label: 'RATE', format: v => (v < 1 ? v.toFixed(2) : v.toFixed(1)) + ' HZ' })
      k.slider('depth', 8, 254, 104, { label: 'DEPTH', format: v => R(v * 100) + '%' })
      k.slider('width', 8, 286, 104, { label: 'WIDTH', format: v => R(v * 100) + '%' })
      k.bay(6, 320, 108, 74)
      k.jackRow([['in', 'in'], ['rcv', 'in']], 6, 338, 108)
      k.jackRow([['l', 'out'], ['r', 'out']], 6, 374, 108)

      // geometry (logical px): the field is a half-dome seen from above, listener at its foot; L/R bars; width rail; pan chart
      const CX = 25, CY = 34, RAD = 22, HALF = Math.PI / 2
      const MX = 6, MSEG = 14, MY = [47, 55], WY = 38, WR = 22, HY = 65, HN = 25, OFF = '#18223f'
      const live = { l: 0, r: 0 }
      h.on('frame', d => { if (typeof d.lLvl === 'number') live.l = d.lLvl; if (typeof d.rLvl === 'number') live.r = d.rLvl })
      h.on('power', on => { if (!on) live.l = live.r = 0 })
      const hist = new Int8Array(HN).fill(CX)
      const arc = []; for (let a = -90; a <= 90; a += 5) arc.push([CX + R(Math.sin(a * Math.PI / 180) * RAD), CY - R(Math.cos(a * Math.PI / 180) * RAD)])
      const tip = (p, r) => [CX + R(Math.sin(p * HALF) * r), CY - R(Math.cos(p * HALF) * r)]
      let ph = 0, last = 0, prev = 0, mode = ''
      const dAt = (x, y) => clamp(Math.abs(Math.atan2(x - CX - 0.5, Math.max(0, CY - y))) / HALF, 0, 1)
      const wAt = x => clamp(Math.abs(x - CX - 0.5) / WR, 0, 1) * 1.5
      s.on({
        cursor: 'crosshair', fine: true, // absolute pointing; ⇧ / ⌘ slow the pointer ×0.1 / ×0.01 for fine settings
        down(x, y) {
          if (y < CY + 2) { mode = 'depth'; h.set('depth', dAt(x, y)) } // open or close the swept sector
          else if (y < WY + 7) { mode = 'width'; h.set('width', wAt(x)) } // pull the speakers apart
          else return false
        },
        move(x, y) { if (mode === 'depth') h.set('depth', dAt(x, y)); else if (mode === 'width') h.set('width', wAt(x)) },
        up() { if (mode) h.set(mode, h.get(mode), true); mode = '' },
        dbl(x, y) { const id = y < CY + 2 ? 'depth' : y < WY + 7 ? 'width' : ''; if (id) h.set(id, h.param(id).default, true) },
      })

      k.tick(t => {
        const dt = clamp(t - last, 0, 0.1); last = t
        const on = h.powered, rate = h.live('rate'), depth = h.get('depth'), width = h.get('width')
        // the pan actually sounding, read back from the two output levels; without signal, a free-running copy of the LFO
        const sum = live.l + live.r, heard = on && sum > 0.004 && width > 0.05
        let pan
        if (heard) {
          pan = clamp(-Math.atan((live.l - live.r) / sum / width) / (HALF / 2), -1, 1)
          if (depth > 0.02) { const a = Math.asin(clamp(pan / depth, -1, 1)) / (2 * Math.PI); ph = (((pan >= prev ? a : 0.5 - a) % 1) + 1) % 1 }
        } else {
          if (on) ph = (ph + rate * dt) % 1
          pan = Math.sin(2 * Math.PI * ph) * depth
        }
        prev = pan
        hist.copyWithin(1, 0); hist[0] = CX + R(pan * RAD)

        s.clear(P.void)
        // ---- field
        const lim = depth * HALF
        for (let y = CY - RAD; y < CY; y++) for (let x = CX - RAD; x <= CX + RAD; x++) {
          const dx = x - CX, dy = CY - y
          if (dx * dx + dy * dy < RAD * RAD && Math.abs(Math.atan2(dx, dy)) <= lim) s.dither(x, y, 1, 1, P.a1, 0.5)
        }
        s.path(arc, P.dim)
        for (let x = CX - RAD; x <= CX + RAD; x += 2) s.px(x, CY, P.dim)
        for (let y = CY - RAD + 2; y < CY; y += 3) s.px(CX, y, P.a0)
        for (const e of [-1, 1]) { const [ex, ey] = tip(e * depth, RAD); s.line(CX, CY, ex, ey, mode === 'depth' ? P.gold : P.a2) }
        const bc = !on ? P.dim : heard ? P.teal : P.a3, [bx, by] = tip(pan, RAD - 1)
        s.line(CX, CY, bx, by, bc); s.rect(bx - 1, by - 1, 3, 3, bc)
        s.rect(CX - 1, CY - 1, 3, 3, P.ink)
        const pt = Math.abs(pan) < 0.03 ? 'CTR' : (pan < 0 ? 'L' : 'R') + R(Math.abs(pan) * 100)
        s.text(1, 1, 'L', P.ink); s.text(s.w - 4, 1, 'R', P.ink)
        s.text(CX - R(s.textW(pt) / 2) + 1, 1, pt, bc)

        // ---- output levels (10 segments = 5 V)
        ;[live.l, live.r].forEach((v, c) => {
          const y = MY[c], n = on ? clamp(R(v * 10), 0, MSEG) : 0
          s.text(1, y, c ? 'R' : 'L', P.ink)
          for (let j = 0; j < MSEG; j++) {
            const x = MX + j * 3, lit = j < n
            s.rect(x, y, 2, 5, lit ? (j >= 10 ? P.red : P.teal) : OFF)
            if (lit) s.rect(x, y, 2, 1, j >= 10 ? '#ff9a8a' : '#b8fff6')
          }
        })

        // ---- width rail under the stage: two speakers pulled apart from mono (centre) to 150 % (the dome's rim)
        const wx = R(width / 1.5 * WR), wc = mode === 'width' ? P.gold : P.a3
        for (let x = CX - WR; x <= CX + WR; x += 2) s.px(x, WY + 2, P.a1)
        for (const e of [-1, 1]) s.rect(CX + e * R(WR / 1.5), WY + 5, 1, 2, P.dim) // 100 %
        s.rect(CX - wx, WY + 2, 2 * wx + 1, 1, P.a2)
        for (const e of [-1, 1]) { s.rect(CX + e * wx - 1, WY, 3, 5, wc); s.px(CX + e * wx, WY + 2, P.black) }

        // ---- pan chart: newest on top, the sweep limits dotted
        for (let j = 0; j < HN; j += 2) { s.px(CX, HY + j, P.a0); for (const e of [-1, 1]) s.px(CX + e * R(depth * RAD), HY + j, P.a1) }
        for (let j = 0; j < HN; j++) {
          const a = hist[j], b = j + 1 < HN ? hist[j + 1] : a
          s.rect(Math.min(a, b), HY + j, Math.abs(a - b) + 1, 1, j === 0 ? P.white : j < 8 ? bc : on ? P.a2 : P.a1)
        }
        k.status(pt)
      }, 20)
    },
  } },
  css: \`
    /* tangerine G3: translucent orange plastic, slender column meters */
    --panel: linear-gradient(165deg, #ffb066e6 0%, #ff7a1ad9 45%, #c84f00e6 100%);
    --ink: #2b1100; --accent: #fff4e6; --font: 'Michroma', sans-serif;
    --knob-cap: radial-gradient(circle at 34% 28%, #fff 0 8%, #fff3e6 20%, #ffc48a 55%, #b85400 90%);
    --knob-dot: #ff3f00; --jack-ring: #7a2f00aa; --label-size: 7px;
    background-image:
      radial-gradient(70% 40% at 28% 0%, #ffffff55, transparent 70%),
      repeating-linear-gradient(0deg, #ffffff14 0 1px, transparent 1px 4px),
      var(--panel);
    & .mod-name { color: #fff; font-size: 12px; letter-spacing: .45em; text-shadow: 0 1px 0 #7a2f00, 0 0 10px #ffeedd88; }
    & .mod-sub { display: none; }
    & .mod-head { padding-bottom: 4px; }
    & .mod-head::after { content: 'PAN·Ø2 ─ EQUAL POWER · WIDTH'; display: block; font: 6px 'Silkscreen'; letter-spacing: .22em; color: #5a2200; opacity: .85; margin-top: 4px; }
    & .mod-displays { display: flex; gap: 6px; justify-content: center; padding: 4px 0 6px; }
    & .disp-meter { width: 5px; height: 36px; border-radius: 3px; background: #3a1600aa; box-shadow: inset 0 0 3px #000a, inset 0 0 0 1px #ffffff22; }
    & .disp-meter .fill { background: linear-gradient(0deg, #fff4e6, #ffb066 55%, #ffffff); box-shadow: 0 0 8px #ffd9b0cc; }
    & .ctl-label { color: #3a1600; letter-spacing: .2em; }
    & .ctl-value { color: #2b1100; font-family: 'Silkscreen', monospace; }
    & .jack-label { color: #fff; }
    & .jack-group.outs { background: #ffffff38; box-shadow: inset 0 1px 0 #fff8, inset 0 -1px 2px #7a2f0055; border-radius: 10px; }
    & .jack-group.ins { background: #7a2f0033; border-radius: 10px; }
  \`,
}
`;export{n as default};
