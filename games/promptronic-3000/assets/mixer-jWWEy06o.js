const t=`// MIXER — four liquids and one vessel. Each channel is a glass column whose liquid level is its gain (drag it up or
// down); the signal passing through shimmers inside the liquid. The master column holds the sum, tinted with the accent.
// Stereo: every channel has a left and a right input (the left one alone feeds both sides) and a PAN; MONO folds L and R.
// A patch that only uses the left inputs, centred, hears on L exactly what the mono mixer gave.
const DB = v => v <= 0.0005 ? '-∞' : ((v = 20 * Math.log10(v)) >= 0 ? '+' : '') + v.toFixed(1)
export default {
  id: 'mixer', name: 'MIXER', category: 'utility', hp: 13, height: 380, chrome: 'none', poly: true, version: '2.0.0', author: 'hronir', art: '/skins/mixer.webp',
  material: 'graphite', accent: '#ff3f6c',
  description: 'Four-channel stereo mixer, DC-coupled for audio or CV. Each channel has a left and a right input (the left alone feeds both sides) and a PAN; MONO folds the L and R outputs into one. Levels go past unity for overdrive into the next module.',
  tags: ['stereo', 'pan', 'balance', 'mono', 'sum'],
  inputs: [{ id: 'in1', name: '1' }, { id: 'in2', name: '2' }, { id: 'in3', name: '3' }, { id: 'in4', name: '4' },
    // right inputs: unpatched (NaN) they take what the left input has
    { id: 'r1', name: '1R', default: NaN }, { id: 'r2', name: '2R', default: NaN }, { id: 'r3', name: '3R', default: NaN }, { id: 'r4', name: '4R', default: NaN }],
  outputs: [{ id: 'out', name: 'L' }, { id: 'r', name: 'R' }, { id: 'inv', name: 'INV' }],
  params: [
    { id: 'l1', name: '1', min: 0, max: 1.5, default: 1, widget: 'fader' },
    { id: 'l2', name: '2', min: 0, max: 1.5, default: 1, widget: 'fader' },
    { id: 'l3', name: '3', min: 0, max: 1.5, default: 1, widget: 'fader' },
    { id: 'l4', name: '4', min: 0, max: 1.5, default: 1, widget: 'fader' },
    { id: 'master', name: 'MST', min: 0, max: 1.5, default: 1, widget: 'fader' },
    { id: 'p1', name: 'PAN 1', min: -1, max: 1, default: 0, size: 's' },
    { id: 'p2', name: 'PAN 2', min: -1, max: 1, default: 0, size: 's' },
    { id: 'p3', name: 'PAN 3', min: -1, max: 1, default: 0, size: 's' },
    { id: 'p4', name: 'PAN 4', min: -1, max: 1, default: 0, size: 's' },
    { id: 'mono', name: 'MONO', min: 0, max: 1, step: 1, default: 0, widget: 'toggle' },
  ],
  // pre-fader input peaks a1..a4, output peak am (volts) — visualization only
  publish: ['a1', 'a2', 'a3', 'a4', 'am'],
  init() { return { a1: 0, a2: 0, a3: 0, a4: 0, am: 0 } },
  tick(i, o, p, s) {
    // PAN is a balance: centre leaves both sides at unity (so CVs and old patches pass exactly), a turn fades the far side
    let l1 = i[0], r1 = i[4]; if (r1 !== r1) r1 = l1
    let l2 = i[1], r2 = i[5]; if (r2 !== r2) r2 = l2
    let l3 = i[2], r3 = i[6]; if (r3 !== r3) r3 = l3
    let l4 = i[3], r4 = i[7]; if (r4 !== r4) r4 = l4
    let L = (l1 * p[0] * (p[5] > 0 ? 1 - p[5] : 1) + l2 * p[1] * (p[6] > 0 ? 1 - p[6] : 1) + l3 * p[2] * (p[7] > 0 ? 1 - p[7] : 1) + l4 * p[3] * (p[8] > 0 ? 1 - p[8] : 1)) * p[4]
    let R = (r1 * p[0] * (p[5] < 0 ? 1 + p[5] : 1) + r2 * p[1] * (p[6] < 0 ? 1 + p[6] : 1) + r3 * p[2] * (p[7] < 0 ? 1 + p[7] : 1) + r4 * p[3] * (p[8] < 0 ? 1 + p[8] : 1)) * p[4]
    if (p[9] > 0.5) L = R = (L + R) * 0.5
    // ±12 V rails: exactly linear up to ±9 V (pitch CVs stay in tune, audio stays clean), then a soft knee into 12 V
    const al = L < 0 ? -L : L, ar = R < 0 ? -R : R
    const yl = al <= 9 ? L : (L < 0 ? -1 : 1) * (9 + 3 * Math.tanh((al - 9) * 0.3333333333))
    const yr = ar <= 9 ? R : (R < 0 ? -1 : 1) * (9 + 3 * Math.tanh((ar - 9) * 0.3333333333))
    o[0] = yl; o[1] = yr; o[2] = -yl
    let v = l1 < 0 ? -l1 : l1, w = r1 < 0 ? -r1 : r1; if (w > v) v = w; s.a1 = v > s.a1 ? v : s.a1 * 0.9996
    v = l2 < 0 ? -l2 : l2; w = r2 < 0 ? -r2 : r2; if (w > v) v = w; s.a2 = v > s.a2 ? v : s.a2 * 0.9996
    v = l3 < 0 ? -l3 : l3; w = r3 < 0 ? -r3 : r3; if (w > v) v = w; s.a3 = v > s.a3 ? v : s.a3 * 0.9996
    v = l4 < 0 ? -l4 : l4; w = r4 < 0 ? -r4 : r4; if (w > v) v = w; s.a4 = v > s.a4 ? v : s.a4 * 0.9996
    v = yl < 0 ? -yl : yl; w = yr < 0 ? -yr : yr; if (w > v) v = w; s.am = v > s.am ? v : s.am * 0.9996
  },

  // SVGA look: a four-channel console on one screen — every strip is a segmented column you drag: the gold marker is the
  // level you set, the teal fill the signal coming through it (a ±5 V signal reaches exactly up to its marker). The master
  // strip meters the summed output against the ±12 V rails.
  looks: { svga: {
    chrome: 'none', height: 380,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'MIX·04 DC CONSOLE' })
      const s = k.screen(8, 30, 244, 228) // 120 × 112 logical
      const panText = v => Math.abs(v) < 0.005 ? 'C' : (v < 0 ? 'L' : 'R') + R(Math.abs(v) * 100)
      ;[1, 2, 3, 4].forEach((n, i) => k.slider('p' + n, 8 + i * 49, 264, 44, { label: 'PAN' + n, bipolar: true, format: panText }))
      k.toggle('mono', 206, 270, 46, 20, 'MONO')
      k.bay(6, 300, 248, 74)
      k.jackRow([['in1', 'in'], ['in2', 'in'], ['in3', 'in'], ['in4', 'in'], ['out', 'out'], ['r', 'out']], 6, 318, 248)
      k.jackRow([['r1', 'in'], ['r2', 'in'], ['r3', 'in'], ['r4', 'in'], ['inv', 'out'], ['', 'out']], 6, 354, 248)

      const ids = ['l1', 'l2', 'l3', 'l4', 'master'], NAME = ['1', '2', '3', '4', 'MST'], F = ['a1', 'a2', 'a3', 'a4', 'am']
      const SX = [3, 25, 47, 69, 96], SW = [16, 16, 16, 16, 20] // strip left edge / width
      const SEG = 30, TOP = 10, BOT = TOP + SEG * 3, OFF = '#18223f' // 30 segments at 3 px pitch: 20 = unity, 30 = ×1.5
      const sig = [0, 0, 0, 0, 0], hold = [0, 0, 0, 0, 0], held = [0, 0, 0, 0, 0]
      h.on('frame', d => { F.forEach((f, i) => { if (typeof d[f] === 'number') sig[i] = d[f] }) })
      const db = v => v <= 0.0005 ? '-INF' : ((v = 20 * Math.log10(v)) >= 0 ? '+' : '') + v.toFixed(Math.abs(v) >= 10 ? 0 : 1)
      const hit = x => { for (let i = 4; i >= 0; i--) if (x >= SX[i] - 3) return i; return 0 }
      const lvlAt = y => clamp((BOT - y) / (SEG * 3), 0, 1) * 1.5
      let sel = clamp(R(h.store('sel') ?? 0), 0, 4), drag = -1, y0 = 0, v0 = 0
      // the desk is a direct surface (press = put that fader there, ⇧ = nudge from where it is; ⇧/⌘ drags are fine);
      // each strip also takes the rack's wheel, double-click and right-click entry
      ids.forEach((id, i) => h.control(s.canvas, id, { drag: false, hit: x => hit(x / s.scale) === i, change: () => { sel = i } }))
      s.on({
        cursor: 'ns-resize', fine: true,
        down(x, y, e) {
          drag = sel = hit(x); h.store('sel', sel); y0 = y
          if (e.shiftKey) v0 = h.get(ids[sel]); else { v0 = lvlAt(y); h.set(ids[sel], v0) } // press = put the fader there; ⇧ = nudge
        },
        move(x, y) { if (drag >= 0) h.set(ids[drag], v0 + (y0 - y) / (SEG * 3) * 1.5) },
        up() { if (drag >= 0) h.set(ids[drag], h.get(ids[drag]), true); drag = -1 },
        dbl(x) { const i = hit(x); sel = i; h.set(ids[i], 1, true) }, // unity
      })

      k.tick(t => {
        const on = h.powered
        s.clear(P.void)
        s.dither(0, 0, s.w, s.h, P.a0, 0.25)
        // unity line across the desk, and the fence before the master
        const uy = BOT - 20 * 3
        for (let x = 1; x < s.w; x += 2) s.px(x, uy - 1, P.dim)
        for (let y = 1; y < s.h; y += 2) s.px(90, y, P.a1)
        for (let i = 0; i < 5; i++) {
          const x = SX[i], w = SW[i], mst = i === 4, lvl = h.get(ids[i]), v = on ? sig[i] : 0, hot = drag === i
          const set = R(lvl / 1.5 * SEG)
          // live column: channels post-fader against 5 V, master against the 12 V rails
          const n = clamp(R(mst ? v / 12 * SEG : v / 5 * lvl * 20), 0, SEG)
          if (n >= hold[i]) { hold[i] = n; held[i] = t } else if (t - held[i] > 0.8) hold[i] = Math.max(n, hold[i] - 1)
          for (let j = 0; j < SEG; j++) {
            const y = BOT - (j + 1) * 3 + 1, lit = j < n
            const col = mst ? (j >= SEG - 3 ? P.red : j >= SEG - 9 ? P.gold : P.lime) : j >= 25 ? P.red : P.teal
            s.rect(x, y, w, 2, lit ? col : OFF)
            if (!lit && j < set) s.dither(x, y, w, 2, P.a2, 0.5)
            if (lit) s.rect(x, y, w, 1, mst ? (j >= SEG - 3 ? '#ff9a8a' : j >= SEG - 9 ? '#fff3b0' : '#d6ff8a') : j >= 25 ? '#ff9a8a' : '#b8fff6')
          }
          if (hold[i] > 0) s.rect(x, BOT - hold[i] * 3 + 1, w, 1, P.white)
          // the fader: a gold bar with ears, at the exact level
          const my = clamp(BOT - R(lvl / 1.5 * SEG * 3), TOP, BOT)
          s.rect(x - 2, my, w + 4, 1, P.gold); s.rect(x - 2, my - 1, 2, 3, P.gold); s.rect(x + w, my - 1, 2, 3, P.gold)
          if (hot) s.rect(x - 2, my + 1, w + 4, 1, P.white)
          // scale ticks, caption, level in dB
          for (const j of [0, 10, 20, 30]) s.px(x + w + 2, BOT - j * 3, j === 20 ? P.ink : P.dim)
          const dt = db(lvl), sc = sel === i
          s.text(x + R((w - s.textW(dt)) / 2), 2, dt, hot ? P.gold : lvl > 1.0005 ? P.ink : P.dim)
          if (sc) s.rect(x - 1, BOT + 2, w + 2, 9, mst ? P.a2 : P.gold)
          s.text(x + R((w - s.textW(NAME[i])) / 2) + (mst ? 0 : 1), BOT + 4, NAME[i], sc ? P.black : mst ? P.a3 : P.ink)
        }
        k.status(on && sig[4] > 10.8 ? 'CLIP' : (sel === 4 ? 'MST ' : 'CH' + (sel + 1) + ' ') + db(h.get(ids[sel])) + ' DB')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, A = h.accent, dpr = devicePixelRatio || 1
    const cv = document.createElement('canvas')
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    const ids = ['l1', 'l2', 'l3', 'l4', 'master']
    const X = [36, 82, 128, 174, 226], CW = [24, 24, 24, 24, 34]
    const Y0 = 70, Y1 = 258, CH = Y1 - Y0, PY = Y1 + 27, JA = 314, JB = 352, MONO = [229, JB - 10, 30, 18]
    const pans = ['p1', 'p2', 'p3', 'p4']
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    ;['in1', 'in2', 'in3', 'in4'].forEach((id, k) => { place(id, 'in', X[k], JA); place('r' + (k + 1), 'in', X[k], JB) })
    place('out', 'out', 210, JA); place('r', 'out', 244, JA); place('inv', 'out', 210, JB)

    const sig = [0, 0, 0, 0, 0]
    let drag = -1, hover = -1, pdrag = -1, phover = -1
    h.on('frame', d => { ['a1', 'a2', 'a3', 'a4', 'am'].forEach((f, k) => { if (typeof d[f] === 'number') sig[k] = d[f] }) })
    // bubbles: fixed pool per column (x offset, phase, size)
    const bub = X.map((_, k) => Array.from({ length: 7 }, (_, j) => [((j * 0.37 + k * 0.19) % 1) - 0.5, (j * 0.618 + k * 0.29) % 1, 0.8 + ((j * 7 + k * 3) % 5) * 0.3]))
    const phase = [0, 0, 0, 0, 0]

    // static slab, rendered once
    const bg = document.createElement('canvas'); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr)
    let art = null
    const ART = [0, -5, 260, 390], VEIL = '#06080d80'
    const buildBg = () => {
      const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#161c26f0'); gr.addColorStop(0.5, '#0b0f16f2'); gr.addColorStop(1, '#06080df5')
      b.fillStyle = gr; b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 14); b.fill()
      if (art) { // skin artwork, cover-fit inside the slab, under a dark veil
        b.save(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 14); b.clip()
        const [ax, ay, aw, ah] = ART; b.drawImage(art, ax, ay, aw, ah)
        b.fillStyle = VEIL; b.fillRect(0, 0, W, H)
        const vg = b.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.45, Math.max(W, H) * 0.7)
        vg.addColorStop(0, '#05070c99'); vg.addColorStop(0.6, '#05070c40'); vg.addColorStop(1, '#05070cb0')
        b.fillStyle = vg; b.fillRect(0, 0, W, H); b.restore()
      }
      b.save(); b.clip(); b.fillStyle = '#ffffff05'; for (let y = 0; y < H; y += 3) b.fillRect(0, y, W, 1); b.restore()
      b.strokeStyle = '#ffffff24'; b.lineWidth = 1; b.beginPath(); b.roundRect(1.5, 1.5, W - 3, H - 3, 14); b.stroke()
      // master bay
      b.fillStyle = '#ff3f6c0d'; b.beginPath(); b.roundRect(192, 50, 64, 322, 10); b.fill()
      b.strokeStyle = '#ff3f6c30'; b.stroke()
      // scale ticks beside each column
      for (let k = 0; k < 5; k++) {
        const x = X[k] + CW[k] / 2 + 3
        for (let j = 0; j <= 6; j++) { const y = Y1 - j / 6 * CH; b.fillStyle = j === 4 ? A : '#ffffff30'; b.fillRect(x, y, j === 4 ? 5 : 3, 1) }
      }
    }
    buildBg()
    if (h.art) { const im = new Image(); im.onload = () => { art = im; buildBg(); h.wake() }; im.src = h.art }

    function tube(k, t, dt) {
      const x = X[k], w = CW[k], l = x - w / 2, lvl = h.get(ids[k]), master = k === 4
      const s = Math.min(1, sig[k] / (master ? 8 : 5))
      // glass
      g.save(); g.beginPath(); g.roundRect(l, Y0, w, CH, w / 2); g.clip()
      g.fillStyle = '#03050999'; g.fillRect(l, Y0, w, CH)
      // liquid
      const top = Y1 - lvl / 1.5 * CH, amp = 0.7 + s * 3.2
      phase[k] += dt * (1.5 + s * 9)
      g.beginPath(); g.moveTo(l, Y1 + 2)
      for (let px = 0; px <= w; px += 2) g.lineTo(l + px, top + Math.sin(px * 0.35 + phase[k] + k) * amp + Math.sin(px * 0.9 - phase[k] * 1.7) * amp * 0.35)
      g.lineTo(l + w, Y1 + 2); g.closePath()
      const lg = g.createLinearGradient(0, top, 0, Y1)
      if (master) { lg.addColorStop(0, '#ffb3c4f0'); lg.addColorStop(0.15, '#ff3f6cd0'); lg.addColorStop(1, '#5a0a1ec0') }
      else { lg.addColorStop(0, '#f2f8ffe8'); lg.addColorStop(0.15, '#9fb6c8b8'); lg.addColorStop(1, '#1d2a37b0') }
      g.fillStyle = lg; g.fill()
      // shimmer: bubbles rise faster and brighter with signal; a bright band marks the post-fader level
      g.globalCompositeOperation = 'lighter'
      for (const bb of bub[k]) {
        bb[1] -= dt * (0.02 + s * 0.6) * bb[2]; if (bb[1] < 0) bb[1] += 1
        const by = top + 4 + bb[1] * (Y1 - top - 4)
        if (by > top + 3) { g.fillStyle = (master ? '#ff8fa8' : '#ffffff') + Math.round(20 + s * 160).toString(16).padStart(2, '0'); g.beginPath(); g.arc(x + bb[0] * (w - 8), by, bb[2], 0, 6.2832); g.fill() }
      }
      if (s > 0.01) {
        const sy = Y1 - Math.min(1, s * lvl / 1.5) * CH
        const sg = g.createLinearGradient(0, sy - 6, 0, Y1); sg.addColorStop(0, '#ff3f6c00'); sg.addColorStop(0.08, A + 'aa'); sg.addColorStop(0.3, A + '33'); sg.addColorStop(1, A + '00')
        g.fillStyle = sg; g.fillRect(l, sy - 6, w, Y1 - sy + 6)
      }
      g.globalCompositeOperation = 'source-over'
      // glass highlight
      g.fillStyle = '#ffffff1c'; g.fillRect(l + 3, Y0, 3, CH)
      g.restore()
      g.strokeStyle = drag === k || hover === k ? A + 'cc' : '#ffffff30'; g.lineWidth = 1
      g.beginPath(); g.roundRect(l + 0.5, Y0 + 0.5, w - 1, CH - 1, w / 2); g.stroke()
      // labels
      g.textAlign = 'center'
      g.fillStyle = drag === k ? '#fff' : '#ffffffaa'; g.font = '13px VT323, monospace'
      g.fillText(DB(lvl), x, Y0 - 8)
      g.fillStyle = master ? A : '#ffffff70'; g.font = '7px Silkscreen, monospace'
      g.fillText(master ? 'MST' : String(k + 1), x, Y1 + 13)
      if (!master) { // pan rail: centre tick, a bead where the channel sits between L and R
        const pv = h.get(pans[k]), hot = pdrag === k || phover === k
        g.fillStyle = '#ffffff30'; g.fillRect(x - 13, PY, 27, 1); g.fillRect(x, PY - 3, 1, 7)
        g.fillStyle = hot ? '#fff' : Math.abs(pv) > 0.005 ? A : '#ffffffaa'; g.beginPath(); g.arc(x + 0.5 + pv * 13, PY + 0.5, 3.5, 0, 6.2832); g.fill()
        if (pdrag === k) { g.fillStyle = '#fff'; g.font = '6px Silkscreen, monospace'; g.fillText(Math.abs(pv) < 0.005 ? 'C' : (pv < 0 ? 'L' : 'R') + Math.round(Math.abs(pv) * 100), x, PY + 12) }
      }
      if (drag === k) { // readout tag beside the meniscus
        const ty = Math.max(Y0 + 8, Math.min(Y1 - 8, top)), tx = k < 3 ? x + w / 2 + 8 : x - w / 2 - 50
        g.fillStyle = '#05070cee'; g.strokeStyle = A; g.beginPath(); g.roundRect(tx, ty - 9, 42, 18, 4); g.fill(); g.stroke()
        g.fillStyle = '#fff'; g.font = '12px VT323, monospace'; g.fillText('×' + lvl.toFixed(2), tx + 21, ty + 4)
      }
    }

    function draw(t, dt) {
      if (!h.powered) for (let k = 0; k < 5; k++) sig[k] *= 0.9
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.textAlign = 'left'; g.fillStyle = '#ffffffdd'; g.font = '11px Michroma, sans-serif'
      g.letterSpacing = '4px'; g.fillText('MIXER', 16, 26); g.letterSpacing = '0px'
      g.fillStyle = '#ffffff55'; g.font = '6px Silkscreen, monospace'; g.fillText('MIX·04 ▸ FOUR LIQUIDS, ONE VESSEL', 16, 38)
      g.textAlign = 'right'; g.fillStyle = A + 'aa'; g.fillText('HRN/MX-4', W - 14, 26)
      for (let k = 0; k < 5; k++) tube(k, t, dt)
      g.textAlign = 'center'; g.fillStyle = '#ffffff40'; g.font = '6px Silkscreen, monospace'
      g.textAlign = 'left'; g.fillText('PAN', 4, PY + 3)
      const mono = h.get('mono') > 0.5, [mx, my, mw, mh] = MONO
      g.fillStyle = mono ? A : '#05070ccc'; g.strokeStyle = mono ? '#fff' : A + '88'; g.lineWidth = 1
      g.beginPath(); g.roundRect(mx + 0.5, my + 0.5, mw, mh, 9); g.fill(); g.stroke()
      g.textAlign = 'center'; g.fillStyle = mono ? '#fff' : '#ffffff99'; g.fillText('MONO', mx + mw / 2 + 0.5, my + 12)
    }

    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const hit = (x, y) => { for (let k = 0; k < 5; k++) if (Math.abs(x - X[k]) < CW[k] / 2 + 7 && y > Y0 - 22 && y < Y1 + 16) return k; return -1 }
    // each tube is a fader on the rack's contract (drag 200 px = full range, ⇧/⌘ fine, double-click = unity, wheel, right-click)
    ids.forEach((id, k) => h.control(cv, id, { hit: (x, y) => hit(x, y) === k, active: on => { if (on) drag = k; else if (drag === k) drag = -1 } }))
    const phit = (x, y) => { for (let k = 0; k < 4; k++) if (Math.abs(x - X[k]) < 20 && y > Y1 + 17 && y < PY + 10) return k; return -1 }
    pans.forEach((id, k) => h.control(cv, id, { axis: 'x', hit: (x, y) => phit(x, y) === k, active: on => { if (on) pdrag = k; else if (pdrag === k) pdrag = -1 } }))
    const onMono = (x, y) => x >= MONO[0] - 2 && x <= MONO[0] + MONO[2] + 2 && y >= MONO[1] - 2 && y <= MONO[1] + MONO[3] + 2
    cv.addEventListener('pointerdown', e => { const [x, y] = local(e); if (e.button === 0 && onMono(x, y)) { e.stopPropagation(); e.preventDefault(); h.set('mono', h.get('mono') > 0.5 ? 0 : 1, true) } })
    cv.addEventListener('pointermove', e => { const [x, y] = local(e); hover = hit(x, y); phover = phit(x, y); cv.style.cursor = hover >= 0 ? 'ns-resize' : phover >= 0 ? 'ew-resize' : onMono(x, y) ? 'pointer' : 'default' })
    cv.addEventListener('pointerleave', () => { hover = phover = -1 })

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => h.wake())
    const stop = h.tick(draw, 30)
    return { destroy() { stop() } }
  },
}
`;export{t as default};
