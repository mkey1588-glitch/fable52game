const n=`// NOISE — "static field". Three colours of chance, each a living band of grain wired to its own jack:
// white is a fine sleet, pink clumps, brown drifts like weather. Below, the sample & hold drops a marker and keeps it.
export default {
  id: 'noise', name: 'NOISE', category: 'source', hp: 8, height: 400, chrome: 'none', poly: true, version: '1.1.0', author: 'hronir',
  material: 'platinum', accent: '#c9d4e0', art: '/skins/noise.webp',
  description: 'White, pink and brown noise plus a sample & hold clocked by any signal.',
  inputs: [{ id: 'sh', name: 'S&H IN' }, { id: 'clk', name: 'CLOCK', kind: 'trig' }],
  outputs: [{ id: 'white', name: 'WHITE' }, { id: 'pink', name: 'PINK' }, { id: 'brown', name: 'BROWN' }, { id: 'sh', name: 'S&H', kind: 'cv' }],
  params: [],
  publish: ['held'],
  init() { return { b0: 0, b1: 0, b2: 0, br: 0, held: 0, c: 0 } },
  tick(i, o, p, s) {
    const w = Math.random() * 2 - 1
    s.b0 = 0.99765 * s.b0 + w * 0.099046
    s.b1 = 0.963 * s.b1 + w * 0.2965164
    s.b2 = 0.57 * s.b2 + w * 1.0526913
    s.br = (s.br + w * 0.02) * 0.998
    if (i[1] > 1 && s.c <= 1) s.held = i[0] !== 0 ? i[0] : w * 5
    s.c = i[1]
    o[0] = w * 5
    o[1] = (s.b0 + s.b1 + s.b2 + w * 0.1848) * 1.1
    o[2] = s.br * 18
    o[3] = s.held
  },

  // SVGA look: a three-channel noise analyser. Each colour gets a patch of pixel static at its own grain and a row of
  // octave bars showing its spectral tilt; below, the sample & hold as a staircase of the last holds.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'GEN-3' })
      const s = k.screen(8, 30, W - 16, 184), sh = k.screen(8, 218, W - 16, 64) // 70 × 90 and 70 × 30 logical
      const lcd = k.readout(8, 286, 98, 'S/H HELD'), ledClk = k.led(118, 300, P.lime)
      k.label(112, 289, 'CLOCK', { size: 8 })
      k.bay(6, 320, W - 12, 74)
      k.jackRow([['sh', 'in'], ['clk', 'in']], 6, 338, W - 12)
      k.jackRow([['white', 'out'], ['pink', 'out'], ['brown', 'out'], ['sh', 'out']], 6, 374, W - 12)

      // three colours: [name, law, tint (the colour the noise is named after), cell size, dB per octave]
      const BANDS = [['WHITE', 'FLAT', P.ink, 1, 0], ['PINK', '-3DB/OCT', '#ff96b6', 2, 3], ['BROWN', '-6DB/OCT', '#ce8854', 4, 6]]
      const BH = 30, SX = 1, SW = 28, SH = 20, BX = 33, NB = 9
      const cells = BANDS.map(([, , , c]) => new Float32Array(Math.ceil(SW / c) * Math.ceil(SH / c)))
      const bars = BANDS.map(() => new Float32Array(NB))
      let frame = 0
      const grain = () => {
        BANDS.forEach(([, , , c], b) => {
          const a = cells[b], nx = Math.ceil(SW / c)
          if (b === 0) for (let i = 0; i < a.length; i++) a[i] = Math.random()               // white: every pixel new every frame
          else if (b === 1) { if (frame % 2 === 0) for (let i = 0; i < a.length; i++) a[i] = 0.5 * a[i] + 0.5 * (0.6 * Math.random() + 0.4 * (a[(i + 1) % a.length] || 0)) } // pink: clumps
          else for (let i = 0; i < a.length; i++) { const nb = a[(i + nx) % a.length]; a[i] = clamp(a[i] + (Math.random() - 0.5) * 0.16 + (nb - a[i]) * 0.08, 0, 1) } // brown: a slow walk
          // octave bars: the tilt of the spectrum, shivering like a real-time analyser
          for (let j = 0; j < NB; j++) { const t = 17 - j * BANDS[b][4] / 3 * (b === 2 ? 0.9 : 1) + (Math.random() - 0.5) * (b === 0 ? 3 : 2.4); bars[b][j] += (clamp(t, 1, 19) - bars[b][j]) * 0.6 }
        })
        frame++
      }
      for (let i = 0; i < cells[2].length; i++) cells[2][i] = 0.5 + 0.4 * Math.sin(i * 1.7) * Math.cos(i * 0.31)
      for (let i = 0; i < 6; i++) grain()

      // ---- S&H history (only real holds are plotted; the engine's when it runs)
      const HN = 22, hist = new Float32Array(HN)
      let held = 0, lastHeld = NaN, count = 0, flash = 0
      h.on('frame', d => {
        if (typeof d.held !== 'number') return
        if (d.held !== lastHeld) { if (lastHeld === lastHeld) { hist.copyWithin(0, 1); hist[HN - 1] = d.held; count = Math.min(HN, count + 1); flash = 3 } lastHeld = d.held; held = d.held }
      })
      h.on('power', on => { if (!on) { lastHeld = NaN; count = 0; hist.fill(0); held = 0 } })

      k.tick(() => {
        grain()
        s.clear(P.void)
        BANDS.forEach(([name, law, tint, c], b) => {
          const y0 = b * BH, a = cells[b], nx = Math.ceil(SW / c)
          if (b) for (let x = 0; x < s.w; x += 2) s.px(x, y0, P.a0)
          s.rect(1, y0 + 2, 3, 5, tint); s.text(6, y0 + 2, name, P.ink)
          s.text(s.w - 1 - s.textW(law), y0 + 2, law, P.dim)
          // static: four brightness steps, dithered
          const py = y0 + 9
          for (let j = 0; j * c < SH; j++) for (let i = 0; i < nx; i++) {
            const v = a[j * nx + i], lv = b === 0 ? (v > 0.72 ? 1 : v > 0.45 ? 0.5 : 0) : v > 0.7 ? 1 : v > 0.55 ? 0.5 : v > 0.42 ? 0.25 : 0
            const w = Math.min(c, SW - i * c), hh = Math.min(c, SH - j * c)
            if (lv >= 1) s.rect(SX + i * c, py + j * c, w, hh, tint); else if (lv > 0) s.dither(SX + i * c, py + j * c, w, hh, tint, lv)
          }
          s.box(SX - 1, py - 1, SW + 2, SH + 2, P.a1)
          // octave bars, low → high
          for (let j = 0; j < NB; j++) {
            const hgt = R(bars[b][j]), x = BX + j * 4
            s.rect(x, py + SH - 20, 3, 20, '#18223f'); s.dither(x, py + SH - 20, 3, 20, P.void, 0.5)
            s.rect(x, py + SH - hgt, 3, hgt, tint); s.rect(x, py + SH - hgt, 3, 1, P.white)
          }
          s.rect(BX, py + SH, NB * 4 - 1, 1, P.a1)
        })

        // sample & hold
        const live = h.powered, mid = 17, vy = v => mid - R(clamp(v, -5.5, 5.5) * 2)
        sh.clear(P.void)
        for (const v of [5, 0, -5]) for (let x = 1; x < 67; x += v ? 4 : 2) sh.px(x, vy(v), v ? P.a0 : P.a1)
        sh.text(1, 1, 'S/H', P.dim)
        if (count > 0) {
          const pts = []
          for (let j = HN - count; j < HN; j++) { const x = 1 + j * 3, y = vy(hist[j]); pts.push([x, y], [x + 2, y]) }
          sh.path(pts, P.teal)
          const y = vy(held); sh.rect(64, y - 1, 3, 3, flash > 0 ? P.white : P.teal); sh.px(68, y, P.teal); sh.px(69, y, P.teal)
        } else { const msg = live ? 'NO CLOCK' : 'ENGINE OFF'; sh.text(R(35 - sh.textW(msg) / 2), mid + 4, msg, P.dim) }
        sh.text(70 - 1 - sh.textW('+5'), 1, '+5', P.a1); sh.text(70 - 1 - sh.textW('-5'), sh.h - 6, '-5', P.a1)
        lcd.set(live && count > 0 ? (held >= 0 ? '+' : '-') + Math.abs(held).toFixed(2) + ' V' : live ? '0.00 V' : 'OFF')
        ledClk.set(flash > 0); if (flash > 0) flash--
        k.status(live && count > 0 ? (held >= 0 ? '+' : '-') + Math.abs(held).toFixed(1) + 'V' : '')
      }, 15)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, AC = h.accent, dpr = Math.min(3, window.devicePixelRatio || 1)
    const BX = 12, BW = 104, BH = 60, BY = [50, 116, 182], JX = 140
    const mk = (w, ht, scale = dpr) => { const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(ht * scale); return c }
    const cv = mk(W, H)
    Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('white', 'out', JX, BY[0] + 30); place('pink', 'out', JX, BY[1] + 30); place('brown', 'out', JX, BY[2] + 30)
    place('sh', 'in', 32, 366); place('clk', 'in', 82, 366); place('sh', 'out', JX, 366)

    // three textures, each at its own grain: [cells x, cells y, smoothing, tint]
    const bands = [
      { name: 'WHITE', law: '1/f⁰ · FLAT', cx: 104, cy: 60, smooth: false, tint: [226, 234, 244] },
      { name: 'PINK', law: '1/f · −3dB/OCT', cx: 52, cy: 30, smooth: false, tint: [255, 150, 182] },
      { name: 'BROWN', law: '1/f² · −6dB/OCT', cx: 18, cy: 11, smooth: true, tint: [206, 136, 84] },
    ].map(b => { const c = mk(b.cx, b.cy, 1); const x = c.getContext('2d'); return { ...b, c, x, img: x.createImageData(b.cx, b.cy) } })

    // lattice value noise
    const hash = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
    const sm = t => t * t * (3 - 2 * t)
    function vn(x, y, z) {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi)
      const l = (a, b, t) => a + (b - a) * t
      const p0 = l(l(hash(xi, yi, zi), hash(xi + 1, yi, zi), xf), l(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), xf), yf)
      const p1 = l(l(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), xf), l(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), xf), yf)
      return l(p0, p1, zf)
    }
    function paint(b, k, t) {
      const d = b.img.data, [r, gg, bb] = b.tint
      for (let y = 0, i = 0; y < b.cy; y++) for (let x = 0; x < b.cx; x++, i += 4) {
        let v
        if (k === 0) v = Math.random() ** 1.6
        else if (k === 1) { v = 0.55 * vn(x / 6, y / 6, t * 2.2) + 0.3 * vn(x / 2.5, y / 2.5, t * 7) + 0.15 * Math.random(); v = Math.max(0, (v - 0.28) * 2.1) ** 1.4 }
        else { v = 0.7 * vn(x / 4 + t * 0.35, y / 3.5, t * 0.18) + 0.3 * vn(x / 2 - t * 0.2, y / 1.8, t * 0.3); v = Math.max(0, (v - 0.25) * 1.9) ** 1.2 }
        if (v > 1) v = 1
        d[i] = r * v; d[i + 1] = gg * v; d[i + 2] = bb * v; d[i + 3] = 255
      }
      b.x.putImageData(b.img, 0, 0)
    }

    const bg = mk(W, H), bgg = bg.getContext('2d')
    function buildBg() {
      const b = bgg
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, W, H)
      gr.addColorStop(0, '#2a2f37f2'); gr.addColorStop(0.5, '#15181ef0'); gr.addColorStop(1, '#0b0d11f4')
      b.fillStyle = gr; b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.fill()
      if (art) { // static mist creeping in from the edges, veiled so the bands stay the brightest thing
        b.save(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.clip()
        const sc = Math.max(W / art.width, H / art.height), sw = W / sc, sh2 = H / sc
        b.drawImage(art, (art.width - sw) / 2, (art.height - sh2) / 2, sw, sh2, 0, 0, W, H)
        b.fillStyle = '#0b0d11a0'; b.fillRect(0, 0, W, H); b.restore()
      }
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sh = b.createLinearGradient(0, 0, 0, 60); sh.addColorStop(0, '#ffffff16'); sh.addColorStop(1, '#ffffff00'); b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff24'; b.lineWidth = 1; b.beginPath(); b.roundRect(1.5, 1.5, W - 3, H - 3, 16); b.stroke()
      b.fillStyle = '#eef3f8'; b.font = '12px Michroma, sans-serif'; b.letterSpacing = '5px'; b.fillText('NOISE', 14, 26); b.letterSpacing = '0px'
      b.fillStyle = '#ffffff70'; b.font = '6px Silkscreen, monospace'; b.fillText('GEN·Ø3 ▸ THREE COLOURS OF CHANCE', 14, 39)
      // band wells + leader lines to their jacks
      bands.forEach((bd, k) => {
        const y = BY[k]
        b.fillStyle = '#000'; b.beginPath(); b.roundRect(BX - 3, y - 3, BW + 6, BH + 6, 8); b.fill()
        const [r, gg, bb] = bd.tint
        b.strokeStyle = \`rgba(\${r},\${gg},\${bb},.45)\`; b.setLineDash([1, 2]); b.beginPath(); b.moveTo(BX + BW + 4, y + 30); b.lineTo(JX - 13, y + 30); b.stroke(); b.setLineDash([])
      })
      // S&H well
      b.fillStyle = '#02050799'; b.beginPath(); b.roundRect(BX - 3, 250, W - 2 * BX + 6, 88, 8); b.fill(); b.strokeStyle = '#ffffff14'; b.stroke()
      b.fillStyle = '#00000055'; b.beginPath(); b.roundRect(10, 344, W - 20, 48, 12); b.fill(); b.strokeStyle = '#ffffff10'; b.stroke()
      b.fillStyle = '#ffffff40'; b.font = '9px JetBrains Mono, monospace'; b.fillText('→', 102, 362)
    }
    let dead = false, art = null
    buildBg()
    document.fonts?.ready.then(() => { if (!dead) { buildBg(); h.wake() } })
    if (h.art) { const im = new Image(); im.onload = () => { if (!dead) { art = im; buildBg(); h.wake() } }; im.src = h.art }

    // ---- S&H: history staircase + a marker that falls to each new value and holds
    const HN = 26, hist = new Float32Array(HN)
    for (let k = 0; k < HN; k++) hist[k] = Math.sin(k * 2.39) * 3.1 + Math.sin(k * 0.71) * 1.2 // a plausible past for the still frame
    let held = hist[HN - 1], shown = held, lastHeld = NaN, powered = !!h.powered, simT = 0, flash = 0, t = 0.37
    const push = v => { hist.copyWithin(0, 1); hist[HN - 1] = v; held = v; flash = 1 }
    h.on('frame', d => {
      if (typeof d.held !== 'number') return
      if (d.held !== lastHeld) { if (lastHeld === lastHeld) push(d.held); lastHeld = d.held }
    })
    h.on('power', on => { powered = on; lastHeld = NaN })

    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      bands.forEach((b, k) => {
        const y = BY[k]
        g.save(); g.beginPath(); g.roundRect(BX, y, BW, BH, 6); g.clip()
        g.imageSmoothingEnabled = b.smooth; g.drawImage(b.c, BX, y, BW, BH); g.imageSmoothingEnabled = true
        const gl = g.createLinearGradient(0, y, 0, y + BH); gl.addColorStop(0, '#ffffff18'); gl.addColorStop(0.4, '#ffffff00'); gl.addColorStop(1, '#00000066')
        g.fillStyle = gl; g.fillRect(BX, y, BW, BH)
        g.fillStyle = '#000000b0'; g.fillRect(BX, y + BH - 13, BW, 13)
        const [r, gg, bb] = b.tint
        g.font = '7px Silkscreen, monospace'; g.fillStyle = \`rgb(\${r},\${gg},\${bb})\`; g.fillText(b.name, BX + 4, y + BH - 4)
        g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff80'; g.textAlign = 'end'; g.fillText(b.law, BX + BW - 4, y + BH - 4); g.textAlign = 'start'
        g.restore()
        g.strokeStyle = '#ffffff20'; g.beginPath(); g.roundRect(BX + 0.5, y + 0.5, BW - 1, BH - 1, 6); g.stroke()
      })
      // S&H field: ±5 V scale, staircase of past holds, current marker
      const X0 = BX + 2, X1 = W - BX - 30, Y0 = 268, Y1 = 330, mid = (Y0 + Y1) / 2, sc = (Y1 - Y0) / 2 / 5
      const vy = v => mid - Math.max(-6, Math.min(6, v)) * sc
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff70'; g.fillText('S&H · HELD', BX + 2, 260)
      g.strokeStyle = '#ffffff10'; g.beginPath()
      for (let v = -5; v <= 5; v += 2.5) { const y = Math.round(vy(v)) + 0.5; g.moveTo(X0, y); g.lineTo(X1, y) }
      g.stroke()
      g.fillStyle = '#ffffff40'; g.fillText('+5', X1 + 3, vy(5) + 2); g.fillText('0', X1 + 3, mid + 2); g.fillText('−5', X1 + 3, vy(-5) + 2)
      const sw = (X1 - X0) / HN
      g.strokeStyle = AC + '88'; g.lineWidth = 1; g.beginPath()
      for (let k = 0; k < HN; k++) { const y = vy(k === HN - 1 ? shown : hist[k]), x = X0 + k * sw; k ? g.lineTo(x, y) : g.moveTo(x, y); g.lineTo(x + sw, y) }
      g.stroke()
      for (let k = 0; k < HN - 1; k++) { g.fillStyle = \`rgba(201,212,224,\${0.08 + 0.5 * k / HN})\`; g.fillRect(X0 + k * sw + sw / 2 - 0.5, vy(hist[k]) - 0.5, 1.5, 1.5) }
      // marker
      const my = vy(shown)
      g.strokeStyle = '#ffffff'; g.globalAlpha = 0.35 + flash * 0.65; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(X0, my); g.lineTo(X1, my); g.stroke(); g.setLineDash([]); g.globalAlpha = 1
      g.fillStyle = '#fff'; g.shadowColor = AC; g.shadowBlur = 6 + flash * 10
      g.beginPath(); g.moveTo(X1 + 14, my); g.lineTo(X1 + 6, my - 4); g.lineTo(X1 + 6, my + 4); g.closePath(); g.fill(); g.shadowBlur = 0
      g.font = '20px VT323, monospace'; g.fillStyle = '#e9f1f8'; g.textAlign = 'end'
      g.fillText((held >= 0 ? '+' : '−') + Math.abs(held).toFixed(2) + 'V', W - BX - 2, 262); g.textAlign = 'start'
    }

    function frame(dt) {
      t += dt
      if (!powered) { simT += dt; if (simT > 0.75) { simT = 0; push((Math.random() * 2 - 1) * 4.6) } } // audio off: a slow local S&H
      shown += (held - shown) * Math.min(1, dt * 14); flash *= Math.pow(0.04, dt)
      bands.forEach((b, k) => paint(b, k, t))
      draw()
    }
    // the shared scheduler (h.tick): 30 fps while on screen and running; asleep while the engine is off and nobody touches it
    const stop = h.tick((_, dt) => frame(dt), 30)
    return { destroy() { dead = true; stop() } }
  },
}
`;export{n as default};
