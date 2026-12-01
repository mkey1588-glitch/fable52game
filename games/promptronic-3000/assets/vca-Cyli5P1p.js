const e=`// VCA — a light gate. Two beams fall from their inputs onto one shutter plate; a shared rod (the CV) opens both irises
// at once. What gets through is the gain. Drag the plate to set GAIN; the small curve glyph toggles lin/exp response.
export default {
  id: 'vca', name: 'VCA', category: 'utility', hp: 6, height: 360, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir', art: '/skins/vca.webp',
  material: 'graphite', accent: '#8fe9ff',
  description: 'Dual voltage-controlled amplifier sharing one CV (stereo-friendly). CV is normalled to 10V. Linear or exponential response.',
  inputs: [{ id: 'in1', name: 'IN 1' }, { id: 'in2', name: 'IN 2' }, { id: 'cv', name: 'CV', kind: 'cv', default: 10 }],
  outputs: [{ id: 'out1', name: 'OUT 1' }, { id: 'out2', name: 'OUT 2' }],
  params: [
    { id: 'gain', name: 'GAIN', min: 0, max: 1.5, default: 1 },
    { id: 'exp', name: 'EXP', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
  ],
  // c: clamped CV (0–1.5, before curve) · g: applied gain · a1/a2: input peaks (volts) — visualization only
  publish: ['g', 'c', 'a1', 'a2'],
  live: { gain: 'g' }, // the gain the CV leaves: the GAIN slider marks it
  init() { return { g: 1, c: 1, a1: 0, a2: 0 } },
  tick(i, o, p, s) {
    let c = i[2] * 0.1
    c = c < 0 ? 0 : c > 1.5 ? 1.5 : c
    s.c = c
    if (p[1] > 0.5) c = c * c * c
    const g = c * p[0]
    o[0] = i[0] * g
    o[1] = i[1] * g
    s.g = g
    let v = i[0] < 0 ? -i[0] : i[0]; s.a1 = v > s.a1 ? v : s.a1 * 0.9996
    v = i[1] < 0 ? -i[1] : i[1]; s.a2 = v > s.a2 ? v : s.a2 * 0.9996
  },

  // SVGA look: a gain cell on a test bench — the transfer curve (CV → gain, linear or cubic) with the live operating
  // point, and four bargraphs under it: control voltage, resulting gain (gold = the GAIN you set), and both channels
  // (dithered = what comes in, solid = what gets through).
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame()
      const s = k.screen(8, 30, 104, 164) // 50 × 80 logical
      k.slider('gain', 8, 200, 104, { label: 'GAIN', format: v => 'X' + v.toFixed(2) })
      const lcd = k.readout(8, 238, 62, 'CV IN')
      k.label(76, 240, 'CURVE', { size: 8 })
      const tg = k.toggle('exp', 76, 250, 36, 18, 'EXP')
      k.bay(6, 280, 108, 74)
      k.jackRow([['in1', 'in'], ['cv', 'in'], ['in2', 'in']], 6, 298, 108)
      k.jackRow([['out1', 'out'], ['out2', 'out']], 6, 334, 108)

      const live = { g: 1, c: 1, a1: 0, a2: 0 }
      h.on('frame', d => { for (const f in live) if (typeof d[f] === 'number') live[f] = d[f] })
      // geometry (logical px): plot box, then four bars
      const PX = 4, PW = 44, PT = 9, PB = 43, PH = PB - PT, BX = 11, BW = 38, BY = [49, 57, 65, 73], OFF = '#18223f'
      let mode = ''
      const barGain = x => clamp((x - BX) / BW, 0, 1) * 1.5
      const inBar = y => y >= BY[1] - 2 && y < BY[2] - 1
      // the plot and the CV / channel bars are one GAIN control on the rack's contract (drag, ⇧ fine, wheel, dbl, right-click)
      h.control(s.canvas, 'gain', { hit: (x, y) => y / s.scale >= 8 && !inBar(y / s.scale), active: on => { mode = on ? 'plot' : '' } })
      s.on({
        cursor: 'ns-resize', fine: true,
        down(x, y) {
          if (y < 8) { h.set('exp', h.get('exp') > 0.5 ? 0 : 1, true); return } // the LIN/EXP caption is a switch
          if (inBar(y)) { mode = 'bar'; h.set('gain', barGain(x)); return } // the gain bar: put the marker where you press
          return false
        },
        move(x) { if (mode === 'bar') h.set('gain', barGain(x)) },
        up() { if (mode) h.set('gain', h.get('gain'), true); mode = '' },
        dbl(x, y) { if (y >= 8) h.set('gain', h.param('gain').default, true) },
      })

      k.tick(t => {
        const gain = h.get('gain'), exp = h.get('exp') > 0.5, on = h.powered
        const c = on ? live.c : 1, g = on ? live.g : gain, a = on ? [live.a1, live.a2] : [0, 0] // CV is normalled to 10 V
        const edit = mode !== ''
        s.clear(P.void)
        // caption: response law (click) and the gain being applied
        s.text(1, 2, exp ? 'EXP' : 'LIN', exp ? P.gold : P.ink)
        const gt = 'X' + g.toFixed(2); s.text(s.w - 1 - s.textW(gt), 2, gt, g > 1.5 ? P.red : P.teal)
        // transfer plot: x = CV 0…15 V, y = gain 0…1.5
        const X = cc => PX + R(clamp(cc, 0, 1.5) / 1.5 * PW), Y = gg => PB - R(clamp(gg, 0, 1.5) / 1.5 * PH)
        s.dither(PX, PT, PW + 1, PH + 1, P.a0, 0.25)
        for (let y = PT; y <= PB; y += 2) s.px(X(1), y, P.dim)        // 10 V
        for (let x = PX; x <= PX + PW; x += 2) s.px(x, Y(1), P.dim)   // unity
        s.line(PX - 1, PT, PX - 1, PB + 1, P.dim); s.line(PX - 1, PB + 1, PX + PW, PB + 1, P.dim)
        const pts = []
        for (let i = 0; i <= PW; i++) { const cc = i / PW * 1.5, y = Y((exp ? cc * cc * cc : cc) * gain); pts.push([PX + i, y]); if (y < PB) s.dither(PX + i, y + 1, 1, PB - y, P.a1, 0.5) }
        s.path(pts, edit ? P.gold : P.a3)
        // operating point: where the patch's CV sits on the curve
        const ox = X(c), oy = Y(g), oc = g > 1.5 ? P.red : P.teal
        for (let y = PB; y > oy; y -= 2) s.px(ox, y, oc)
        for (let x = PX; x < ox; x += 2) s.px(x, oy, oc)
        s.rect(ox - 1, oy - 1, 3, 3, oc); s.px(ox, oy, P.black)
        // bargraphs
        const bar = (row, name, col) => { s.text(1, BY[row], name, col); s.rect(BX, BY[row], BW, 5, OFF); for (const m of [1, 2]) s.px(BX + R(m / 3 * BW), BY[row] + 4, P.dim) }
        const fill = (row, v, col) => { const w = R(clamp(v, 0, 1.5) / 1.5 * BW); if (w > 0) { s.rect(BX, BY[row], w, 5, col); s.rect(BX, BY[row], w, 1, P.white) } if (v > 1.5) s.rect(BX + BW - 2, BY[row], 2, 5, P.red) }
        bar(0, 'CV', P.teal); fill(0, c, P.teal)
        bar(1, 'G', edit ? P.gold : P.ink); fill(1, g, P.a2)
        const mx = BX + R(gain / 1.5 * (BW - 1)); s.rect(mx, BY[1] - 1, 1, 7, P.gold); s.rect(mx - 1, BY[1] - 2, 3, 1, P.gold); s.rect(mx - 1, BY[1] + 6, 3, 1, P.gold)
        for (let n = 0; n < 2; n++) {
          bar(2 + n, String(n + 1), P.dim)
          const vin = a[n] / 5, w = R(clamp(vin, 0, 1.5) / 1.5 * BW)
          if (w > 0) s.dither(BX, BY[2 + n], w, 5, P.teal, 0.5)
          fill(2 + n, vin * g, P.teal)
        }
        lcd.set((c * 10).toFixed(1) + ' V')
        k.status('X' + g.toFixed(2))
        const lbl = exp ? 'EXP' : 'LIN'; if (tg.textContent !== lbl) tg.textContent = lbl
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, A = h.accent, dpr = devicePixelRatio || 1
    const cv = document.createElement('canvas')
    cv.width = W * dpr; cv.height = H * dpr
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    const BX = [30, 90], CX = 60, PY = 172, PH = 34, JY = 66, OY = 322
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('in1', 'in', BX[0], JY); place('cv', 'in', CX, JY); place('in2', 'in', BX[1], JY)
    place('out1', 'out', BX[0], OY); place('out2', 'out', BX[1], OY)

    const live = { g: 1, c: 1, a1: 0, a2: 0 }
    let drag = false, hover = '', open = -1
    h.on('frame', d => { for (const k in live) if (typeof d[k] === 'number') live[k] = d[k] })

    const bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr
    let art = null
    const ART = [0, -108, 385, 577], VEIL = '#06080d80'
    const buildBg = () => {
      const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a24f0'); gr.addColorStop(0.5, '#0a0e15f2'); gr.addColorStop(1, '#05070cf5')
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
      // beam channels (recessed grooves)
      for (const x of BX) { const gg = b.createLinearGradient(x - 15, 0, x + 15, 0); gg.addColorStop(0, '#00000000'); gg.addColorStop(0.5, '#00000070'); gg.addColorStop(1, '#00000000'); b.fillStyle = gg; b.fillRect(x - 15, JY + 22, 30, OY - JY - 46) }
    }
    buildBg()
    if (h.art) { const im = new Image(); im.onload = () => { art = im; buildBg(); h.wake() }; im.src = h.art }

    function draw(now = performance.now()) {
      const stale = !h.powered
      const gain = h.get('gain'), exp = h.get('exp') > 0.5
      if (stale) { live.c = 1; live.g = gain; live.a1 *= 0.9; live.a2 *= 0.9 } // CV normalled to 10 V → c = 1
      const target = Math.min(1, live.g / 1.5), over = Math.max(0, Math.min(1, (live.g - 1.5) / 0.75))
      open = open < 0 ? target : open + (target - open) * 0.35
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.textAlign = 'center'; g.fillStyle = '#ffffffdd'; g.font = '11px Michroma, sans-serif'
      g.letterSpacing = '5px'; g.fillText('VCA', CX + 2, 24); g.letterSpacing = '0px'
      g.fillStyle = '#ffffff55'; g.font = '6px Silkscreen, monospace'; g.fillText('GATE·Ø2 ▸ ONE ROD', CX, 36)

      // CV rod: a light column from the CV jack down to the plate
      const cl = Math.min(1, live.c / 1.5)
      const rg = g.createLinearGradient(0, JY + 16, 0, PY)
      rg.addColorStop(0, A + '10'); rg.addColorStop(1, A + Math.round(40 + cl * 180).toString(16).padStart(2, '0'))
      g.fillStyle = rg; g.fillRect(CX - 1.5, JY + 18, 3, PY - JY - 18)
      g.fillStyle = '#ffffff40'; g.font = '6px Silkscreen, monospace'; g.fillText((live.c * 10).toFixed(1) + 'V', CX, PY - 8)

      g.globalCompositeOperation = 'lighter'
      for (let k = 0; k < 2; k++) {
        const x = BX[k], a = Math.min(1, (k ? live.a2 : live.a1) / 5)
        // incoming beam: thin, brightness = input
        const ia = 0.18 + a * 0.7
        g.fillStyle = \`rgba(220,248,255,\${ia})\`; g.fillRect(x - 0.75, JY + 18, 1.5, PY - JY - 18)
        g.fillStyle = \`rgba(143,233,255,\${ia * 0.25})\`; g.fillRect(x - 3, JY + 18, 6, PY - JY - 18)
        // outgoing beam: width = aperture, brightness = input × gain
        const w = 1.5 + open * 22, oa = (0.12 + a * 0.75) * Math.min(1.4, open * 1.3 + over)
        const top = PY + PH, bot = OY - 24
        const og = g.createLinearGradient(0, top, 0, bot); og.addColorStop(0, \`rgba(143,233,255,\${oa})\`); og.addColorStop(1, \`rgba(143,233,255,\${oa * 0.25})\`)
        g.fillStyle = og; g.beginPath(); g.moveTo(x - w * 0.35, top); g.lineTo(x + w * 0.35, top); g.lineTo(x + w * 0.6, bot); g.lineTo(x - w * 0.6, bot); g.fill()
        g.fillStyle = \`rgba(255,255,255,\${Math.min(0.9, oa * 1.1)})\`; g.fillRect(x - 0.75, top, 1.5, bot - top)
      }
      g.globalCompositeOperation = 'source-over'

      // the shutter plate with two irises
      const pg = g.createLinearGradient(0, PY, 0, PY + PH); pg.addColorStop(0, '#3a4452'); pg.addColorStop(0.45, '#1a2029'); pg.addColorStop(1, '#0c1016')
      g.fillStyle = pg; g.beginPath(); g.roundRect(8, PY, W - 16, PH, 5); g.fill()
      g.strokeStyle = drag || hover === 'plate' ? A + 'cc' : '#ffffff33'; g.lineWidth = 1; g.stroke()
      g.strokeStyle = '#ffffff10'; for (let y = PY + 5; y < PY + PH - 2; y += 4) { g.beginPath(); g.moveTo(12, y + 0.5); g.lineTo(W - 12, y + 0.5); g.stroke() }
      // shared rod across the plate
      g.fillStyle = A + '55'; g.fillRect(BX[0], PY + PH / 2 - 0.5, BX[1] - BX[0], 1)
      for (let k = 0; k < 2; k++) {
        const x = BX[k], hw = 1 + open * 12, hh = PH / 2 - 4, y = PY + PH / 2
        g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, 13.5, hh + 1, 0, 0, 6.2832); g.fill()
        g.strokeStyle = '#ffffff26'; g.stroke()
        const ig = g.createRadialGradient(x, y, 0, x, y, hw + 3)
        ig.addColorStop(0, '#ffffff'); ig.addColorStop(0.4, A); ig.addColorStop(1, A + '00')
        g.fillStyle = ig; g.beginPath(); g.moveTo(x, y - hh)
        g.quadraticCurveTo(x + hw * 1.6, y, x, y + hh); g.quadraticCurveTo(x - hw * 1.6, y, x, y - hh); g.fill()
        // blade edges
        g.strokeStyle = '#7f8a99'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y - hh)
        g.quadraticCurveTo(x + hw * 1.6, y, x, y + hh); g.quadraticCurveTo(x - hw * 1.6, y, x, y - hh); g.stroke()
        g.fillStyle = '#ffffff60'; g.font = '6px Silkscreen, monospace'; g.fillText(String(k + 1), x, PY - 3)
      }
      // gain setpoint ticks (scale 0 … 1.5) along the plate's lower lip
      for (let j = 0; j <= 6; j++) { const x = 14 + j / 6 * (W - 28); g.fillStyle = '#ffffff30'; g.fillRect(x, PY + PH + 2, 1, j % 2 ? 2 : 4) }
      const sx = 14 + gain / 1.5 * (W - 28)
      g.fillStyle = A; g.beginPath(); g.moveTo(sx, PY + PH + 2); g.lineTo(sx - 3, PY + PH + 8); g.lineTo(sx + 3, PY + PH + 8); g.fill()

      // readouts
      g.fillStyle = drag ? '#fff' : '#ffffffcc'; g.font = '20px VT323, monospace'
      g.fillText('×' + live.g.toFixed(2), CX, 246)
      g.fillStyle = drag ? A : '#ffffff60'; g.font = '6px Silkscreen, monospace'
      g.fillText(drag ? 'GAIN ' + gain.toFixed(2) : stale ? 'GAIN · CV 10V' : 'GAIN ' + gain.toFixed(2) + ' × CV', CX, 257)

      // EXP glyph
      const ex = CX - 15, ey = 270, ew = 30, eh = 20
      g.fillStyle = exp ? A + '2a' : '#00000066'; g.strokeStyle = exp ? A : hover === 'exp' ? '#ffffffaa' : '#ffffff40'
      g.beginPath(); g.roundRect(ex, ey, ew, eh, 5); g.fill(); g.stroke()
      g.strokeStyle = exp ? A : '#ffffffbb'; g.lineWidth = 1.3; g.beginPath()
      for (let j = 0; j <= 12; j++) { const t = j / 12, y = exp ? t * t * t : t; g[j ? 'lineTo' : 'moveTo'](ex + 6 + t * (ew - 12), ey + eh - 5 - y * (eh - 10)) }
      g.stroke()
      g.fillStyle = exp ? A : '#ffffff60'; g.font = '6px Silkscreen, monospace'; g.fillText(exp ? 'EXP' : 'LIN', CX, ey + eh + 9)
      g.lineWidth = 1
    }

    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const hit = (x, y) => (x > CX - 18 && x < CX + 18 && y > 266 && y < 300) ? 'exp' : (y > PY - 14 && y < PY + PH + 30 && x > 6 && x < W - 6) ? 'plate' : ''
    // the plate is the GAIN control, on the rack's contract (drag, ⇧/⌘ fine, double-click, rested wheel, right-click)
    h.control(cv, 'gain', { hit: (x, y) => hit(x, y) === 'plate', active: on => { drag = on } })
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e)
      if (hit(x, y) !== 'exp') return
      e.stopPropagation(); e.preventDefault()
      h.set('exp', h.get('exp') > 0.5 ? 0 : 1, true)
    })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e); if (hit(x, y) !== 'exp') return
      e.stopPropagation(); h.set('exp', 0, true)
    })
    cv.addEventListener('pointermove', e => { const [x, y] = local(e); hover = hit(x, y); cv.style.cursor = hover === 'plate' ? 'ns-resize' : hover ? 'pointer' : 'default' })
    cv.addEventListener('pointerleave', () => { hover = '' })

    const stop = h.tick(t => draw(t * 1000), 30)
    return { destroy() { stop() } }
  },
}
`;export{e as default};
