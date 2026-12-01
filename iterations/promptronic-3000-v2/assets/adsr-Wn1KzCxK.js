const e=`// ADSR — the drawn envelope. No faders: the curve is the control. Three nodes ride the curve (attack peak, decay/sustain
// knee, release end) on a log time axis; a running light follows the live level. Segment shapes match the DSP.
const LN5 = Math.log(5)
export default {
  id: 'adsr', name: 'ADSR', category: 'modulation', hp: 12, height: 340, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir',
  art: '/skins/adsr.webp', material: 'blueberry', accent: '#4a6bff',
  description: 'Analog-curve envelope generator. Gate in, 0-10V out. Retrigger restarts the attack from the current level.',
  inputs: [{ id: 'gate', name: 'GATE', kind: 'gate' }, { id: 'retrig', name: 'RETRIG', kind: 'trig' }],
  outputs: [{ id: 'env', name: 'ENV' }, { id: 'inv', name: 'INV' }, { id: 'eoc', name: 'EOC', kind: 'gate' }],
  params: [
    { id: 'a', name: 'A', min: 0.001, max: 10, default: 0.005, curve: 'exp', unit: 's', widget: 'fader' },
    { id: 'd', name: 'D', min: 0.001, max: 10, default: 0.3, curve: 'exp', unit: 's', widget: 'fader' },
    { id: 's', name: 'S', min: 0, max: 1, default: 0.5, widget: 'fader' },
    { id: 'r', name: 'R', min: 0.001, max: 10, default: 0.5, curve: 'exp', unit: 's', widget: 'fader' },
  ],
  displays: [{ id: 'lvl', type: 'meter', source: 'level' }],
  publish: ['level', 'stage'],
  init(sr) { return { sr, stage: 0, level: 0, g: 0, t: 0, eoc: 0 } },
  coef(t, sr) { return 1 - Math.exp(-4.6 / (t * sr)) },
  tick(i, o, p, s) {
    const gate = i[0] > 1, trig = i[1] > 1
    if ((gate && !s.g) || (trig && !s.t && gate)) s.stage = 1
    if (!gate && s.g) s.stage = 4
    s.g = gate; s.t = trig
    let l = s.level
    if (s.stage === 1) {
      // aims at 1.25 and stops at 1: from zero that takes exactly A (ln 5 time constants), the curve the panel draws
      l += (1.25 - l) * (1 - Math.exp(-LN5 / (p[0] * s.sr)))
      if (l >= 1) { l = 1; s.stage = 2 }
    } else if (s.stage === 2) {
      l += (p[2] - l) * this.coef(p[1], s.sr)
    } else if (s.stage === 4) {
      l += (0 - l) * this.coef(p[3], s.sr)
      if (l < 1e-4) { l = 0; s.stage = 0; s.eoc = s.sr * 0.002 }
    }
    s.level = l
    o[0] = l * 10
    o[1] = 10 - l * 10
    o[2] = s.eoc > 0 ? (s.eoc--, 10) : 0
  },
  css: \`\`,

  // SVGA look: a flight-profile chart. The envelope is a four-leg route over a log time axis (climb, descent, cruise,
  // landing) with square waypoints you drag; the leg being flown fills in behind a live position cursor.
  looks: { svga: {
    chrome: 'none', height: 340,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id)
      const fmtT = t => t < 1 ? (t * 1000).toFixed(t < 0.0995 ? 1 : 0) + 'MS' : t.toFixed(t < 9.995 ? 2 : 1) + 'S'
      const fmtS = v => R(v * 100) + '%'
      k.frame({ sub: 'ENV·GEN PROFILE' })
      const s = k.screen(8, 30, 224, 150) // 110 × 73 logical
      k.slider('a', 8, 186, 108, { label: 'ATTACK', format: fmtT })
      k.slider('d', 124, 186, 108, { label: 'DECAY', format: fmtT })
      k.slider('s', 8, 220, 108, { label: 'SUSTAIN', format: fmtS })
      k.slider('r', 124, 220, 108, { label: 'RELEASE', format: fmtT })
      k.bay(6, 258, 228, 76)
      k.jackRow([['gate', 'in'], ['retrig', 'in']], 6, 276, 228)
      k.jackRow([['env', 'out'], ['inv', 'out'], ['eoc', 'out']], 6, 312, 228)

      const txt = (x, y, str, c, size = 1) => s.text(x, y, String(str), c, size)

      // ---- geometry, in logical pixels: three log-time legs (1 ms … 10 s each) and a fixed cruise for the sustain
      const PX0 = 10, PX1 = 107, PY0 = 14, PY1 = 59, HOLD = 13, SEG = (PX1 - PX0 - HOLD) / 3
      const tx = t => SEG * Math.log10(clamp(t, 0.001, 10) / 0.001) / 4
      const tinv = x => 0.001 * Math.pow(10, 4 * clamp(x, 0, SEG) / SEG)
      const ly = l => R(PY1 - l * (PY1 - PY0))
      let xA = 0, xD = 0, xS = 0, xR = 0
      const build = () => { xA = PX0 + tx(G('a')); xD = xA + tx(G('d')); xS = xD + HOLD; xR = xS + tx(G('r')) }
      /** the level drawn at column x (segment shapes match the DSP) */
      const lvl = x => {
        const S = G('s')
        if (x <= PX0) return 0
        if (x < xA) return Math.min(1, 1.25 * (1 - Math.exp(-LN5 * (x - PX0) / (xA - PX0))))
        if (x < xD) return S + (1 - S) * Math.exp(-4.6 * (x - xA) / (xD - xA))
        if (x <= xS) return S
        if (x < xR) return S * Math.exp(-4.6 * (x - xS) / (xR - xS))
        return 0
      }
      const NODES = [['a'], ['d', 's'], ['s'], ['r']]
      const nodePos = n => n === 0 ? [R(xA), ly(1)] : n === 1 ? [R(xD), ly(G('s'))] : n === 2 ? [R(xS), ly(G('s'))] : [R(xR), ly(0)]

      // ---- live state
      let level = 0, stage = 0, lastFrame = -1e9, relFrom = 0, susT = 0, prevStage = 0, tPrev = 0, drag = null
      h.on('frame', d => {
        if (typeof d.level !== 'number') return
        level = d.level; stage = d.stage | 0; lastFrame = performance.now()
        if (stage === 4 && prevStage !== 4) relFrom = Math.max(level, 1e-3)
        if (stage === 2 && prevStage !== 2) susT = 0
        prevStage = stage
      })
      h.on('power', on => { if (!on) { level = 0; stage = 0; prevStage = 0 } })

      // ---- gestures: drag a waypoint (peak = A, knee = D + S, cruise end = S, touchdown = R); ⇧ fine; double-click resets
      const hit = (x, y) => {
        build()
        let best = -1, bd = 6.5
        for (let n = 0; n < 4; n++) { const [nx, ny] = nodePos(n), d = Math.hypot(nx - x, ny - y); if (d < bd) { bd = d; best = n } }
        return best
      }
      s.on({
        cursor: 'crosshair', fine: true, // ⇧ ×0.1 / ⌘ ×0.01 without a jump
        down(x, y) {
          const n = hit(x, y)
          if (n < 0) return false
          drag = { n, x0: x, y0: y, s: G('s'), wA: xA - PX0, wD: xD - xA, wR: xR - xS }
        },
        move(x, y, e) {
          if (!drag) return
          const dx = x - drag.x0, dy = y - drag.y0
          if (drag.n === 0) h.set('a', tinv(drag.wA + dx))
          else if (drag.n === 3) h.set('r', tinv(drag.wR + dx))
          else {
            if (drag.n === 1) h.set('d', tinv(drag.wD + dx))
            h.set('s', clamp(drag.s - dy / (PY1 - PY0), 0, 1))
          }
        },
        up() { if (drag) for (const id of NODES[drag.n]) h.set(id, G(id), true); drag = null },
        dbl(x, y) { const n = hit(x, y); if (n >= 0) for (const id of NODES[n]) h.set(id, h.param(id).default, true) },
      })

      const WORD = ['IDLE', 'ATTACK', 'DECAY', 'SUSTAIN', 'RELEASE'], SHORT = ['IDLE', 'ATK', 'DEC', 'SUS', 'REL']
      k.tick(t => {
        const dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t
        if (stage === 2) susT += dt
        build()
        const S = G('s'), act = drag ? NODES[drag.n] : []
        const live = h.powered && performance.now() - lastFrame < 300 && (stage !== 0 || level > 1e-3)
        s.clear(P.void)

        // chart: level rules with a scale, a ruled time base
        for (const [l, name] of [[1, '10'], [0.5, '5'], [0, '0']]) {
          const y = ly(l)
          txt(PX0 - 2 - s.textW(name), y - 2, name, P.dim)
          if (l) for (let x = PX0; x <= PX1; x += 2) s.px(x, y, P.a0)
        }
        s.rect(PX0, PY1 + 1, PX1 - PX0 + 1, 1, P.dim)
        s.rect(PX0 - 1, PY0 - 2, 1, PY1 - PY0 + 4, P.dim)
        for (let i = 0; i <= 12; i++) s.px(PX0 + R(i * (PX1 - PX0) / 12), PY1 + 2, P.dim)

        // where the envelope is on the route
        let cx = -1
        if (live) {
          if (stage === 1) cx = PX0 + Math.min(1, -Math.log(Math.max(1e-6, 1 - level / 1.25)) / LN5) * (xA - PX0)
          else if (stage === 2) {
            const u = level > S + 1e-4 && S < 0.9999 ? Math.min(1, -Math.log((level - S) / (1 - S)) / 4.6) : 1
            cx = u < 0.995 ? xA + u * (xD - xA) : xD + (1 - Math.exp(-susT * 0.8)) * HOLD
          } else if (stage === 4) cx = xS + Math.min(1, Math.max(0, -Math.log(Math.max(1e-6, level / relFrom)) / 4.6)) * (xR - xS)
          else cx = xR
          cx = R(cx)
        }

        // the profile: dithered body (the part already flown in teal), leg boundaries, then the line
        const xe = R(xR)
        for (let x = PX0; x <= xe; x++) {
          const y = ly(lvl(x))
          if (y < PY1) s.dither(x, y, 1, PY1 - y + 1, x <= cx ? P.teal : P.a1, x <= cx ? 0.25 : 0.375)
        }
        for (const x of [xA, xD, xS, xR]) for (let y = PY0 - 3; y <= PY1; y += 3) s.px(R(x), y, P.a1)
        const pts = [[PX0, ly(0)]]
        for (let x = PX0 + 1; x < R(xA); x++) pts.push([x, ly(lvl(x))])
        pts.push([R(xA), ly(1)])
        for (let x = R(xA) + 1; x < R(xD); x++) pts.push([x, ly(lvl(x))])
        pts.push([R(xD), ly(S)], [R(xS), ly(S)])
        for (let x = R(xS) + 1; x < xe; x++) pts.push([x, ly(lvl(x))])
        pts.push([xe, ly(0)])
        s.path(pts, P.a3)
        for (let x = R(xD) + 1; x < R(xS); x += 2) s.px(x, ly(S), P.void) // the cruise is held, not timed: dashed

        // leg letters under the base line
        const legs = [['A', PX0, xA, 'a'], ['D', xA, xD, 'd'], ['S', xD, xS, 's'], ['R', xS, xR, 'r']]
        let lastX = -9
        for (const [name, x0, x1, id] of legs) {
          const x = Math.max(lastX + 5, R((x0 + x1) / 2) - 1); lastX = x
          txt(x, PY1 + 5, name, act.includes(id) ? P.gold : P.dim)
        }

        // live cursor: a dashed plumb line, the level tick on the scale and a square marker
        if (live) {
          const y = ly(level)
          for (let yy = PY0 - 3; yy <= PY1; yy += 2) s.px(cx, yy, P.teal)
          s.rect(PX0 - 3, y, 3, 1, P.teal)
          s.rect(cx - 1, y - 1, 3, 3, P.teal); s.px(cx, y, P.white)
        }

        // waypoints
        for (let n = 0; n < 4; n++) {
          const [x, y] = nodePos(n), on = drag && drag.n === n
          s.rect(x - 2, y - 2, 5, 5, on ? P.gold : P.black)
          s.box(x - 2, y - 2, 5, 5, on ? P.gold : n === 2 ? P.a2 : P.ink)
          if (on) s.px(x, y, P.black)
        }

        // header: what is being edited, else the stage and the level
        if (drag) {
          const ed = drag.n === 0 ? 'A ' + fmtT(G('a')) : drag.n === 1 ? 'D ' + fmtT(G('d')) + ' S ' + fmtS(S) : drag.n === 2 ? 'S ' + fmtS(S) : 'R ' + fmtT(G('r'))
          txt(1, 2, ed, P.gold)
        } else {
          s.rect(1, 2, 5, 5, live ? (stage === 4 ? P.a2 : P.lime) : P.a0)
          txt(9, 2, live ? WORD[stage] : h.powered ? 'IDLE' : 'STANDBY', live ? P.ink : P.dim)
        }
        const right = live ? (level * 10).toFixed(1) + 'V' : 'T ' + fmtT(G('a') + G('d') + G('r'))
        txt(s.w - 1 - s.textW(right), 2, right, live ? P.teal : P.dim)
        k.status(live ? SHORT[stage] : '')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, dpr = Math.max(1, devicePixelRatio || 1)
    const ACC = h.accent, LIT = '#a9b9ff'
    const mk = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; return c }
    const cv = mk()
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    try { Promise.all([document.fonts.load('20px VT323'), document.fonts.load('10px Michroma'), document.fonts.load('8px Silkscreen')]).then(() => h.wake(), () => {}) } catch {} // repaint once the faces arrive (the loop may be asleep)

    // geometry
    const BX = 12, BY = 50, BW = W - 24, BH = 168
    const PX0 = BX + 12, PX1 = BX + BW - 12, PY0 = BY + 16, PY1 = BY + BH - 24
    const HOLD = 34, SEG = ((PX1 - PX0) - HOLD) / 3
    const tx = t => SEG * Math.log10(t / 0.001) / 4
    const tinv = x => 0.001 * Math.pow(10, 4 * Math.max(0, Math.min(SEG, x)) / SEG)
    const ly = l => PY1 - l * (PY1 - PY0)
    const CY = 236, CW = BW / 4 // readout cells
    const JY = 304

    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('gate', 'in', 34, JY); place('retrig', 'in', 78, JY)
    place('env', 'out', 132, JY); place('inv', 'out', 174, JY); place('eoc', 'out', 216, JY)

    // static layer: glass slab, display well, trays, grid
    const art = new Image(); let artOk = false
    const cover = (c, sx, sy, sw, sh, dx, dy, dw, dh) => { const s = Math.max(dw / sw, dh / sh), cw = dw / s, ch = dh / s; c.drawImage(art, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, dx, dy, dw, dh) }
    const bg = mk(), b = bg.getContext('2d')
    function buildBg() {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sl = b.createLinearGradient(0, 0, 0, H); sl.addColorStop(0, '#1d2333f4'); sl.addColorStop(0.55, '#0e111bf5'); sl.addColorStop(1, '#080a11f7')
      b.fillStyle = sl; b.fill()
      if (artOk) { b.save(); b.clip(); cover(b, 0, 0, 640, 680, 0, 0, W, H); b.fillStyle = 'rgba(4,5,9,0.42)'; b.fillRect(0, 0, W, H); b.restore(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16) }
      const gl = b.createRadialGradient(W / 2, H + 20, 0, W / 2, H + 20, H * 0.8); gl.addColorStop(0, ACC + '30'); gl.addColorStop(1, ACC + '00')
      b.fillStyle = gl; b.fill()
      const sh = b.createLinearGradient(0, 0, W * 0.7, H * 0.45); sh.addColorStop(0, '#ffffff16'); sh.addColorStop(1, '#ffffff00')
      b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff26'; b.lineWidth = 1; b.stroke()
      b.strokeStyle = '#000000aa'; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 16.5); b.stroke()
      // display well
      b.beginPath(); b.roundRect(BX, BY, BW, BH, 9)
      const dw = b.createLinearGradient(0, BY, 0, BY + BH); dw.addColorStop(0, '#05081a'); dw.addColorStop(1, '#02030a')
      b.fillStyle = dw; b.fill()
      b.strokeStyle = '#000'; b.lineWidth = 2; b.stroke(); b.strokeStyle = '#ffffff1a'; b.lineWidth = 1
      b.beginPath(); b.roundRect(BX - 1, BY - 1, BW + 2, BH + 2, 10); b.stroke()
      // level grid
      b.strokeStyle = '#4a6bff22'; b.lineWidth = 1
      for (let k = 0; k <= 4; k++) { const y = Math.round(ly(k / 4)) + 0.5; b.beginPath(); b.moveTo(PX0, y); b.lineTo(PX1, y); b.stroke() }
      b.fillStyle = '#7f90d066'; b.font = '6px Silkscreen, monospace'; b.textAlign = 'right'
      ;['0', '', '5V', '', '10V'].forEach((t, k) => t && b.fillText(t, PX0 - 2, ly(k / 4) + 2))
      // scanlines
      b.fillStyle = '#ffffff05'; for (let y = BY + 2; y < BY + BH; y += 2) b.fillRect(BX + 2, y, BW - 4, 1)
      // readout cells
      for (let k = 0; k < 4; k++) {
        b.beginPath(); b.roundRect(BX + k * CW + 2, CY, CW - 4, 36, 6)
        b.fillStyle = '#04060fdd'; b.fill(); b.strokeStyle = '#ffffff14'; b.stroke()
      }
      // jack trays
      for (const [x0, x1] of [[14, 98], [110, 236]]) {
        b.beginPath(); b.roundRect(x0, JY - 26, x1 - x0, 52, 10)
        b.fillStyle = '#00000059'; b.fill(); b.strokeStyle = '#ffffff12'; b.stroke()
      }
    }
    buildBg()
    // ridge sprite: the bottom strip of the artwork, feathered at the top and sides (built once)
    const RK = 0.42, RS0 = 730 // peak of the mountain (157, 740) follows the attack node; its foot (y 890) sits on 0 V
    const ridge = document.createElement('canvas')
    function buildRidge() {
      const w = Math.round(640 * RK * dpr), hh = Math.round((960 - RS0) * RK * dpr)
      ridge.width = w; ridge.height = hh
      const c = ridge.getContext('2d'); c.drawImage(art, 0, RS0, 640, 960 - RS0, 0, 0, w, hh)
      c.globalCompositeOperation = 'destination-in'
      const v = c.createLinearGradient(0, 0, 0, hh); v.addColorStop(0, '#0000'); v.addColorStop(0.12, '#000f'); v.addColorStop(0.75, '#000f'); v.addColorStop(1, '#0000')
      c.fillStyle = v; c.fillRect(0, 0, w, hh)
      const s = c.createLinearGradient(0, 0, w, 0); s.addColorStop(0, '#0000'); s.addColorStop(0.08, '#000f'); s.addColorStop(0.9, '#000f'); s.addColorStop(1, '#0000')
      c.fillStyle = s; c.fillRect(0, 0, w, hh)
    }
    if (h.art) { art.onload = () => { buildRidge(); artOk = true; buildBg(); h.wake() }; art.src = h.art }
    const fill = g.createLinearGradient(0, PY0, 0, PY1); fill.addColorStop(0, ACC + '70'); fill.addColorStop(1, ACC + '05')

    // curve sampling (reused buffer)
    const NS = 28, pts = new Float32Array(4 * NS * 2 + 4)
    let npts = 0, xA = 0, xD = 0, xS = 0, xR = 0
    function build() {
      const A = h.get('a'), D = h.get('d'), S = h.get('s'), R = h.get('r')
      xA = PX0 + tx(A); xD = xA + tx(D); xS = xD + HOLD; xR = xS + tx(R)
      let n = 0
      const push = (x, l) => { pts[n++] = x; pts[n++] = ly(l) }
      push(PX0, 0)
      for (let k = 1; k <= NS; k++) { const u = k / NS; push(PX0 + u * (xA - PX0), 1.25 * (1 - Math.exp(-LN5 * u))) }
      for (let k = 1; k <= NS; k++) { const u = k / NS; push(xA + u * (xD - xA), S + (1 - S) * Math.exp(-4.6 * u)) }
      push(xS, S)
      for (let k = 1; k <= NS; k++) { const u = k / NS; push(xS + u * (xR - xS), S * Math.exp(-4.6 * u)) }
      npts = n / 2
    }

    // live state
    let level = 0, stage = 0, lastFrame = -1e9, relFrom = 0, susT = 0, prevStage = 0
    h.on('frame', d => {
      if (typeof d.level !== 'number') return
      level = d.level; stage = d.stage | 0; lastFrame = performance.now()
      if (stage === 4 && prevStage !== 4) relFrom = Math.max(level, 1e-3)
      if (stage === 2 && prevStage !== 2) susT = 0
      prevStage = stage
    })
    const trail = new Float32Array(32), trailN = { i: 0, n: 0 }

    const fmtT = t => t < 1 ? (t * 1000).toFixed(t < 0.0995 ? 1 : 0) + 'ms' : t.toFixed(t < 9.995 ? 2 : 1) + 's'
    const fmt = id => id === 's' ? (h.get('s') * 100).toFixed(0) + '%' : fmtT(h.get(id))
    const NAMES = { a: 'ATTACK', d: 'DECAY', s: 'SUSTAIN', r: 'RELEASE' }

    let drag = null, hover = null, raf = 0, last = performance.now()
    function frame(_s, dt) {
      if (stage === 2) susT += dt
      draw(performance.now())
    }

    function nodePos(k) { return k === 0 ? [xA, ly(1)] : k === 1 ? [xD, ly(h.get('s'))] : [xR, ly(0)] }

    function draw(now) {
      build()
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      // title
      g.letterSpacing = '5px'; g.fillStyle = '#e8edff'; g.font = '13px Michroma, sans-serif'; g.textAlign = 'left'
      g.fillText('ADSR', 16, 26)
      g.letterSpacing = '1px'; g.fillStyle = LIT + 'aa'; g.font = '6px Silkscreen, monospace'
      g.fillText('ENV·GEN ▸ ANALOG CURVE', 16, 39)
      g.textAlign = 'right'; g.fillStyle = '#ffffff55'; g.fillText('POLY · EXP SEG', W - 14, 26)
      g.letterSpacing = '0px'

      // segment boundaries
      g.strokeStyle = '#4a6bff30'; g.setLineDash([1, 3]); g.lineWidth = 1
      for (const x of [xA, xD, xS]) { g.beginPath(); g.moveTo(Math.round(x) + 0.5, PY0 - 6); g.lineTo(Math.round(x) + 0.5, PY1); g.stroke() }
      g.setLineDash([])
      // segment letters + times along the base
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'
      const segs = [['A', PX0, xA, 'a'], ['D', xA, xD, 'd'], ['S', xD, xS, 's'], ['R', xS, xR, 'r']]
      for (const [l, x0, x1, id] of segs) {
        const act = (drag && drag.ids.includes(id)) || (hover && hover.ids && hover.ids.includes(id))
        g.fillStyle = act ? LIT : '#7f90d088'
        g.fillText(l, Math.max(PX0 + 3, (x0 + x1) / 2), PY1 + 12)
      }
      // the ridge: the artwork's mountain is an envelope too — its peak rides under the attack node
      if (artOk) {
        g.save(); g.beginPath(); g.roundRect(BX, BY, BW, BH, 9); g.clip()
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75
        g.drawImage(ridge, xA - 157 * RK, PY1 - (890 - RS0) * RK, 640 * RK, (960 - RS0) * RK)
        g.restore()
      }
      // filled curve
      g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 1; k < npts; k++) g.lineTo(pts[2 * k], pts[2 * k + 1])
      g.lineTo(xR, PY1); g.closePath(); g.fillStyle = fill; g.fill()
      g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 1; k < npts; k++) g.lineTo(pts[2 * k], pts[2 * k + 1])
      g.shadowColor = ACC; g.shadowBlur = 8; g.strokeStyle = LIT; g.lineWidth = 1.6; g.stroke(); g.shadowBlur = 0
      // sustain hold: dashed over the flat
      const S = h.get('s')
      g.strokeStyle = '#ffffffaa'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(xD, ly(S)); g.lineTo(xS, ly(S)); g.stroke(); g.setLineDash([])

      // running light
      const live = h.powered && now - lastFrame < 300 && (stage !== 0 || level > 1e-3)
      if (live) {
        const A = h.get('a')
        let x
        if (stage === 1) x = PX0 + Math.min(1, -Math.log(Math.max(1e-6, 1 - level / 1.25)) / LN5) * (xA - PX0)
        else if (stage === 2) {
          const u = level > S + 1e-4 && S < 0.9999 ? Math.min(1, -Math.log((level - S) / (1 - S)) / 4.6) : 1
          x = u < 0.995 ? xA + u * (xD - xA) : xD + (1 - Math.exp(-susT * 0.8)) * HOLD
        } else if (stage === 4) x = xS + Math.min(1, Math.max(0, -Math.log(Math.max(1e-6, level / relFrom)) / 4.6)) * (xR - xS)
        else x = xR
        void A
        const y = ly(level)
        trail[(trailN.i % 16) * 2] = x; trail[(trailN.i % 16) * 2 + 1] = y; trailN.i++; trailN.n = Math.min(16, trailN.n + 1)
        // level line
        g.strokeStyle = ACC + '66'; g.beginPath(); g.moveTo(PX0, Math.round(y) + 0.5); g.lineTo(PX1, Math.round(y) + 0.5); g.stroke()
        g.fillStyle = LIT; g.font = '13px VT323, monospace'; g.textAlign = 'right'; g.fillText((level * 10).toFixed(1) + 'V', PX1, Math.max(PY0 + 4, y - 3))
        for (let k = 0; k < trailN.n; k++) {
          const j = ((trailN.i - 1 - k) % 16 + 16) % 16
          g.fillStyle = \`rgba(169,185,255,\${0.5 * (1 - k / trailN.n)})\`
          g.beginPath(); g.arc(trail[2 * j], trail[2 * j + 1], 2.5 * (1 - k / 16) + 0.5, 0, 6.2832); g.fill()
        }
        const o = g.createRadialGradient(x, y, 0, x, y, 10); o.addColorStop(0, '#ffffff'); o.addColorStop(0.3, LIT); o.addColorStop(1, ACC + '00')
        g.fillStyle = o; g.beginPath(); g.arc(x, y, 10, 0, 6.2832); g.fill()
        g.strokeStyle = '#ffffff40'; g.beginPath(); g.moveTo(Math.round(x) + 0.5, PY0); g.lineTo(Math.round(x) + 0.5, PY1); g.stroke()
      } else trailN.n = 0

      // nodes
      for (let k = 0; k < 3; k++) {
        const [x, y] = nodePos(k), act = (drag && drag.node === k) || (hover && hover.node === k)
        g.fillStyle = '#02030a'; g.beginPath(); g.arc(x, y, act ? 7 : 5.5, 0, 6.2832); g.fill()
        const o = g.createRadialGradient(x - 1.5, y - 2, 0.3, x, y, act ? 7 : 5.5)
        o.addColorStop(0, '#fff'); o.addColorStop(0.45, LIT); o.addColorStop(1, ACC)
        g.fillStyle = o; g.beginPath(); g.arc(x, y, act ? 6 : 4.5, 0, 6.2832); g.fill()
        if (act) { g.strokeStyle = LIT + '88'; g.beginPath(); g.arc(x, y, 10, 0, 6.2832); g.stroke() }
      }

      // readout cells
      const ids = ['a', 'd', 's', 'r']
      for (let k = 0; k < 4; k++) {
        const id = ids[k], cx = BX + k * CW + CW / 2
        const act = (drag && drag.ids.includes(id)) || (hover && hover.ids && hover.ids.includes(id))
        g.textAlign = 'center'; g.font = '6px Silkscreen, monospace'; g.fillStyle = act ? LIT : '#ffffff70'
        g.fillText(NAMES[id], cx, CY + 11)
        g.font = '20px VT323, monospace'; g.fillStyle = act ? '#ffffff' : LIT
        if (act) { g.shadowColor = ACC; g.shadowBlur = 8 }
        g.fillText(fmt(id), cx, CY + 29); g.shadowBlur = 0
      }
      // tray labels
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'left'; g.fillStyle = '#ffffff60'; g.fillText('IN', 20, JY - 17)
      g.fillStyle = LIT; g.fillText('OUT', 116, JY - 17)
      g.textAlign = 'center'; g.fillStyle = '#ffffff30'; g.fillText('HRN/ENV-12 · 0–10 V', W / 2, H - 6)

      // drag readout bubble
      if (drag && drag.node >= 0) {
        const [x, y] = nodePos(drag.node)
        const txt = drag.node === 1 ? \`D \${fmt('d')} · S \${fmt('s')}\` : drag.node === 0 ? \`A \${fmt('a')}\` : \`R \${fmt('r')}\`
        g.font = '14px VT323, monospace'; const tw = g.measureText(txt).width + 10
        let bx = Math.min(BX + BW - tw - 4, Math.max(BX + 4, x - tw / 2)), by = y - 26 < BY + 2 ? y + 12 : y - 26
        g.fillStyle = '#000000d0'; g.beginPath(); g.roundRect(bx, by, tw, 15, 4); g.fill(); g.strokeStyle = ACC; g.stroke()
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(txt, bx + 5, by + 11)
      }
    }

    // ---- gestures
    const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
    function hit(x, y) {
      build()
      let best = -1, bd = 13
      for (let k = 0; k < 3; k++) { const [nx, ny] = nodePos(k), d = Math.hypot(nx - x, ny - y); if (d < bd) { bd = d; best = k } }
      if (best >= 0) return { node: best, ids: [['a'], ['d', 's'], ['r']][best] }
      if (y > CY && y < CY + 36 && x > BX && x < BX + BW) { const k = Math.min(3, Math.floor((x - BX) / CW)); return { node: -1, ids: [['a', 'd', 's', 'r'][k]] } }
      return null
    }
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation(); e.preventDefault(); cv.setPointerCapture(e.pointerId)
      drag = { ...t, x0: x, y0: y, lx: x, ly: y, fx: x, fy: y, a: h.get('a'), d: h.get('d'), s: h.get('s'), r: h.get('r'), xA, xD, xS, xR }
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (!drag) { hover = hit(x, y); cv.style.cursor = hover ? (hover.node >= 0 ? 'grab' : 'ns-resize') : 'default'; return }
      if (drag.ctl) return // a contract control (h.control) is handling it
      e.stopPropagation()
      const fine = e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1 // the rack's fine drag, incremental: no jump when ⇧ changes
      drag.fx += (x - drag.lx) * fine; drag.fy += (y - drag.ly) * fine; drag.lx = x; drag.ly = y
      const dx = drag.fx - drag.x0, dy = drag.fy - drag.y0
      if (drag.node === 0) h.set('a', tinv(drag.xA - PX0 + dx))
      else if (drag.node === 1) { h.set('d', tinv(drag.xD - drag.xA + dx)); h.set('s', drag.s - dy / (PY1 - PY0)) }
      else if (drag.node === 2) h.set('r', tinv(drag.xR - drag.xS + dx))
    })
    // the A / D / S / R readout cells are one-parameter controls: the rack's contract (claims its region first)
    const cellAt = (x, y) => y > CY && y < CY + 36 && x > BX && x < BX + BW ? ['a', 'd', 's', 'r'][Math.min(3, Math.floor((x - BX) / CW))] : null
    for (const id of ['a', 'd', 's', 'r']) h.control(cv, id, { hit: (x, y) => cellAt(x, y) === id, active: on => { drag = on ? { node: -1, ids: [id], ctl: true } : drag && drag.ctl ? null : drag } })
    const end = e => {
      if (!drag || drag.ctl) return
      e.stopPropagation()
      for (const id of drag.ids) h.set(id, h.get(id), true)
      drag = null
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
    cv.addEventListener('pointerleave', () => { if (!drag) hover = null })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation()
      for (const id of t.ids) h.set(id, h.def.params.find(p => p.id === id).default, true)
    })

    const stop = h.tick(frame, 30) // the shared scheduler: culled off screen, asleep while the engine is off and idle
    return { destroy() { stop(); art.onload = null } }
  },
}
`;export{e as default};
