const n=`// EUCLID 4 — four-channel Bjorklund rhythm with a real pattern display.
// Each row shows all STEPS as dots: filled = hit, hollow = rest, haloed = playhead.
// Custom ui() draws the matrix and manages knobs/jacks; DSP runs the four
// Euclidean sequences off one shared clock. ANY is the OR of all channels — a
// shared gate for a single envelope that fires whenever anything hits.
export default {
  id: 'euclid4',
  art: '/skins/euclid4.webp',
  name: 'EUCLID 4',
  category: 'sequencing',
  hp: 20,
  height: 400,
  chrome: 'none',
  poly: false,
  version: '1.3.2',
  author: 'hronir',
  description: 'Four-channel Euclidean rhythm generator. Each channel distributes HITS evenly across STEPS (Bjorklund) with independent ROTATION. The matrix shows the pattern of every row; a brighter dot tracks the current step. One shared clock drives all four; RESET returns each to step 1. ANY is the OR of every channel — a single gate for one shared envelope.',
  inputs: [
    { id: 'clk', name: 'CLOCK', kind: 'gate' },
    { id: 'rst', name: 'RESET', kind: 'trig' },
  ],
  outputs: [
    { id: 'g1', name: 'GATE 1', kind: 'gate' },
    { id: 'g2', name: 'GATE 2', kind: 'gate' },
    { id: 'g3', name: 'GATE 3', kind: 'gate' },
    { id: 'g4', name: 'GATE 4', kind: 'gate' },
    { id: 'any', name: 'ANY', kind: 'gate' },
  ],
  params: [
    { id: 's1', name: 'STEPS', min: 1, max: 32, default: 16, step: 1 },
    { id: 'h1', name: 'HITS',  min: 0, max: 32, default: 4,  step: 1 },
    { id: 'r1', name: 'ROT',   min: 0, max: 31, default: 0,  step: 1 },
    { id: 's2', name: 'STEPS', min: 1, max: 32, default: 16, step: 1 },
    { id: 'h2', name: 'HITS',  min: 0, max: 32, default: 7,  step: 1 },
    { id: 'r2', name: 'ROT',   min: 0, max: 31, default: 4,  step: 1 },
    { id: 's3', name: 'STEPS', min: 1, max: 32, default: 16, step: 1 },
    { id: 'h3', name: 'HITS',  min: 0, max: 32, default: 11, step: 1 },
    { id: 'r3', name: 'ROT',   min: 0, max: 31, default: 2,  step: 1 },
    { id: 's4', name: 'STEPS', min: 1, max: 32, default: 16, step: 1 },
    { id: 'h4', name: 'HITS',  min: 0, max: 32, default: 3,  step: 1 },
    { id: 'r4', name: 'ROT',   min: 0, max: 31, default: 6,  step: 1 },
  ],
  publish: ['p1', 'p2', 'p3', 'p4', 'f1', 'f2', 'f3', 'f4'],
  init(sr) {
    return { sr, a: -1, b: -1, c: -1, d: -1,
      p1: -1, p2: -1, p3: -1, p4: -1,
      f1: 0, f2: 0, f3: 0, f4: 0,
      lc: 0, lr: 0,
      flashDecay: Math.exp(-1 / (0.08 * sr)) }
  },
  hit(step, steps, hits, rot) {
    if (hits <= 0) return 0
    if (hits >= steps) return 1
    const k = ((step - rot) % steps + steps) % steps
    return ((k * hits) % steps) < hits ? 1 : 0
  },
  tick(i, o, p, s) {
    const clk = i[0] > 1 ? 1 : 0
    const rst = i[1] > 1 ? 1 : 0
    if (rst && !s.lr) { s.a = -1; s.b = -1; s.c = -1; s.d = -1 }
    s.lr = rst
    const S1 = p[0] | 0, H1 = p[1] | 0, R1 = p[2] | 0
    const S2 = p[3] | 0, H2 = p[4] | 0, R2 = p[5] | 0
    const S3 = p[6] | 0, H3 = p[7] | 0, R3 = p[8] | 0
    const S4 = p[9] | 0, H4 = p[10] | 0, R4 = p[11] | 0
    if (clk && !s.lc) {
      s.a = (s.a + 1) % (S1 || 1)
      s.b = (s.b + 1) % (S2 || 1)
      s.c = (s.c + 1) % (S3 || 1)
      s.d = (s.d + 1) % (S4 || 1)
      if (this.hit(s.a, S1, H1, R1)) s.f1 = 1
      if (this.hit(s.b, S2, H2, R2)) s.f2 = 1
      if (this.hit(s.c, S3, H3, R3)) s.f3 = 1
      if (this.hit(s.d, S4, H4, R4)) s.f4 = 1
    }
    s.lc = clk
    s.p1 = s.a; s.p2 = s.b; s.p3 = s.c; s.p4 = s.d
    s.f1 *= s.flashDecay; s.f2 *= s.flashDecay; s.f3 *= s.flashDecay; s.f4 *= s.flashDecay
    const sa = s.a < 0 ? 0 : s.a
    const sb = s.b < 0 ? 0 : s.b
    const sc = s.c < 0 ? 0 : s.c
    const sd = s.d < 0 ? 0 : s.d
    const h1 = clk && s.a >= 0 && this.hit(sa, S1, H1, R1) ? 1 : 0
    const h2 = clk && s.b >= 0 && this.hit(sb, S2, H2, R2) ? 1 : 0
    const h3 = clk && s.c >= 0 && this.hit(sc, S3, H3, R3) ? 1 : 0
    const h4 = clk && s.d >= 0 && this.hit(sd, S4, H4, R4) ? 1 : 0
    o[0] = h1 * 10
    o[1] = h2 * 10
    o[2] = h3 * 10
    o[3] = h4 * 10
    o[4] = (h1 || h2 || h3 || h4) ? 10 : 0
  },

  ui(root, h) {
    const W = h.width, H = h.height
    const COLORS = ['#ff2b2b', '#ffd82b', '#ff8a2b', '#4af5ff']
    const CHS = ['CH 1', 'CH 2', 'CH 3', 'CH 4']
    const PARAMS = ['s', 'h', 'r']
    const LABELS = ['STEPS', 'HITS', 'ROT']
    const ANY_COLOR = '#f4d9a8'
    const doc = root.ownerDocument || document

    root.style.cssText = \`position: absolute; inset: 0; background:
      linear-gradient(180deg, #1a120d 0%, #0a0604 48%, #120a06 100%);
      border-radius: 4px; overflow: hidden;
      box-shadow: inset 0 0 0 1px #3a2a1e, inset 0 -4px 14px #000a, 0 12px 40px #000c;
      color: #f4d9a8; font-family: 'Orbitron', sans-serif;\`

    const ambient = doc.createElement('div')
    ambient.style.cssText = \`position: absolute; inset: 0; pointer-events: none;
      background:
        radial-gradient(60% 30% at 15% 100%, #ff3b2e22, transparent),
        radial-gradient(50% 25% at 85% 0%, #ff8a2b1a, transparent),
        repeating-linear-gradient(90deg, transparent 0 59px, #ffffff05 59px 60px);\`
    root.appendChild(ambient)

    const head = doc.createElement('div')
    head.style.cssText = \`position: absolute; left: 0; right: 0; top: 0; height: 36px;
      padding: 8px 12px 4px; box-sizing: border-box; pointer-events: none;
      background: linear-gradient(180deg, #2a1f16, #120a06);
      border-bottom: 2px solid #ff3b2e;
      box-shadow: 0 2px 0 #ff3b2e55, 0 0 28px #ff3b2e22;\`
    head.innerHTML = \`
      <div style="font-weight:900;letter-spacing:0.34em;color:#ffe3a8;
        text-shadow:0 0 14px #ff8a3a99,0 1px 0 #000,0 0 2px #ff3b2e;font-size:13px;">
        EUCLID 4<span style="color:#ff3b2e;font-weight:500;letter-spacing:0.18em;
          font-size:0.78em;margin-left:6px;text-shadow:0 0 12px #ff3b2eaa;"> // リズム-4</span></div>
      <div style="font:7px 'Silkscreen',monospace;letter-spacing:.25em;color:#c89860;margin-top:2px;">
        SEQ·Ø4 ── BJORKLUND DISTRIBUTION</div>\`
    root.appendChild(head)

    const matrix = doc.createElement('div')
    matrix.style.cssText = \`position: absolute; left: 10px; right: 10px; top: 46px;
      padding: 8px 8px; background: linear-gradient(180deg, #050302, #0a0604);
      border: 1px solid #3a2a1e; border-radius: 3px; pointer-events: none;
      box-shadow: inset 0 3px 14px #000e, inset 0 -3px 10px #000c;
      display: grid; grid-template-rows: repeat(4, 1fr); gap: 4px;\`
    const rows = []
    for (let ch = 0; ch < 4; ch++) {
      const row = doc.createElement('div')
      row.style.cssText = \`display: grid; grid-template-columns: 28px repeat(32, 1fr); gap: 2px; align-items: center;\`
      const tag = doc.createElement('div')
      tag.textContent = CHS[ch]
      tag.style.cssText = \`font:7px 'Silkscreen',monospace;letter-spacing:.1em;color:\${COLORS[ch]};text-shadow:0 0 6px \${COLORS[ch]}66;\`
      row.appendChild(tag)
      const dots = []
      for (let step = 0; step < 32; step++) {
        const dot = doc.createElement('div')
        dot.style.cssText = \`height: 11px; border-radius: 2px; background: #1a0a08;
          box-shadow: inset 0 0 3px #000, inset 0 1px 0 #ffffff06; transition: none;\`
        row.appendChild(dot)
        dots.push(dot)
      }
      matrix.appendChild(row)
      rows.push(dots)
    }
    root.appendChild(matrix)

    const panel = doc.createElement('div')
    panel.style.cssText = \`position: absolute; left: 10px; right: 10px; top: 192px; height: 130px;
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding: 8px 6px; z-index: 5;\`
    root.appendChild(panel)

    // ---- knob factory: document-level pointer listeners so events don't get
    // stuck on the tiny knob body and the module board doesn't hijack the drag.
    const makeKnob = (id, color) => {
      const row = doc.createElement('div')
      row.style.cssText = \`display: grid; grid-template-columns: 34px 1fr; gap: 6px; align-items: center;\`
      const kw = doc.createElement('div')
      kw.style.cssText = \`width:32px;height:32px;border-radius:50%;
        background: radial-gradient(circle at 38% 28%, #5a4a3e 0%, #1c1410 55%, #000 100%);
        box-shadow: 0 0 0 2px #0a0604, 0 0 0 3px #4a3a2e, 0 0 0 4px #1a1210,
          0 3px 8px #000c, inset 0 2px 3px #ffffff10, inset 0 -2px 4px #000c;
        position: relative; cursor: ns-resize; touch-action: none; user-select: none;
        -webkit-user-select: none;\`
      const dot = doc.createElement('div')
      dot.style.cssText = \`position:absolute;left:50%;top:3px;width:3px;height:7px;
        margin-left:-1.5px;border-radius:1px;background:\${color};
        box-shadow:0 0 6px \${color},0 0 2px #fff;
        transform-origin: 1.5px 13px; pointer-events: none;\`
      kw.appendChild(dot)
      const text = doc.createElement('div')
      text.style.cssText = \`display:flex;flex-direction:column;gap:1px;pointer-events:none;\`
      const val = doc.createElement('div')
      val.style.cssText = \`font-family:'VT323',monospace;color:\${color};
        font-size:14px;line-height:1;text-shadow:0 0 6px \${color}aa;\`
      const lbl = doc.createElement('div')
      lbl.style.cssText = \`font:6px 'Silkscreen',monospace;letter-spacing:.14em;color:#c89860;\`
      text.appendChild(val); text.appendChild(lbl)
      row.appendChild(kw); row.appendChild(text)

      const def = h.param(id)
      const update = () => {
        const v = h.get(id)
        const t = (v - def.min) / (def.max - def.min)
        const angle = -135 + t * 270
        dot.style.transform = \`rotate(\${angle}deg)\`
        val.textContent = Math.round(v)
      }
      update()

      // --- drag: document-level move/up handlers survive leaving kw bounds
      let dragging = false
      let startY = 0
      let startV = 0
      const sens = (def.max - def.min) / 140
      const onMove = ev => {
        if (!dragging) return
        ev.preventDefault()
        const dy = ev.clientY - startY
        let v = startV - dy * sens
        if (v < def.min) v = def.min
        if (v > def.max) v = def.max
        if (def.step) v = Math.round(v / def.step) * def.step
        h.set(id, v)
        update()
      }
      const onUp = ev => {
        if (!dragging) return
        dragging = false
        doc.removeEventListener('pointermove', onMove, true)
        doc.removeEventListener('pointerup', onUp, true)
        doc.removeEventListener('pointercancel', onUp, true)
        h.set(id, h.get(id), true)
      }
      kw.addEventListener('pointerdown', e => {
        e.stopPropagation(); e.preventDefault()
        dragging = true
        startY = e.clientY
        startV = h.get(id)
        doc.addEventListener('pointermove', onMove, true)
        doc.addEventListener('pointerup', onUp, true)
        doc.addEventListener('pointercancel', onUp, true)
      })

      // dbl-click: reset to default
      kw.addEventListener('dblclick', e => {
        e.stopPropagation(); e.preventDefault()
        h.set(id, def.default, true)
        update()
      })

      // wheel: nudge by one step
      kw.addEventListener('wheel', e => {
        e.preventDefault(); e.stopPropagation()
        const stepSize = def.step || (def.max - def.min) / 100
        let v = h.get(id) - Math.sign(e.deltaY) * stepSize
        if (v < def.min) v = def.min
        if (v > def.max) v = def.max
        h.set(id, v, true)
        update()
      }, { passive: false })

      h.on('param', pid => { if (pid === id) update() })

      return { row, lbl }
    }

    for (let ch = 0; ch < 4; ch++) {
      const col = doc.createElement('div')
      col.style.cssText = \`display: grid; grid-template-rows: 10px repeat(3, 1fr); gap: 4px;\`
      const label = doc.createElement('div')
      label.textContent = CHS[ch]
      label.style.cssText = \`font:7px 'Silkscreen',monospace;letter-spacing:.14em;color:\${COLORS[ch]};
        text-align:center;text-shadow:0 0 6px \${COLORS[ch]}55;pointer-events:none;\`
      col.appendChild(label)
      for (let r = 0; r < 3; r++) {
        const id = PARAMS[r] + (ch + 1)
        const { row, lbl } = makeKnob(id, COLORS[ch])
        lbl.textContent = LABELS[r]
        col.appendChild(row)
      }
      panel.appendChild(col)
    }

    const jacks = doc.createElement('div')
    jacks.style.cssText = \`position: absolute; left: 0; right: 0; bottom: 0; height: 72px;
      background: linear-gradient(180deg, #0a0604, #1a120d); pointer-events: none;
      border-top: 2px solid #3a2a1e;
      box-shadow: inset 0 3px 10px #000, 0 -1px 0 #ff3b2e22;\`
    const stamp = doc.createElement('div')
    stamp.textContent = '東京 1983'
    stamp.style.cssText = \`position:absolute;right:10px;top:2px;font-family:'VT323',monospace;
      font-size:9px;color:#c8986033;letter-spacing:.15em;\`
    jacks.appendChild(stamp)
    root.appendChild(jacks)

    const placeJack = (port, dir, x, y, labelColor) => {
      const j = h.jack(port, dir)
      if (!j) return
      j.style.position = 'absolute'
      j.style.left = (x - 18) + 'px'
      j.style.top = (y - 18) + 'px'
      j.style.zIndex = '10'
      root.appendChild(j)
      const ring = j.querySelector('.jack')
      if (ring && labelColor) ring.style.boxShadow = \`inset 0 0 6px #000, 0 0 0 2px \${labelColor}66, 0 0 10px \${labelColor}55\`
    }
    const jy = H - 36
    placeJack('clk', 'in', 24, jy, '#c89860')
    placeJack('rst', 'in', 60, jy, '#c89860')
    const sep = doc.createElement('div')
    sep.style.cssText = \`position:absolute;left:88px;top:\${jy - 16}px;width:1px;height:32px;background:#3a2a1e;pointer-events:none;\`
    root.appendChild(sep)
    const outX = [112, 152, 192, 232, 282]
    const outColors = [...COLORS, ANY_COLOR]
    const outIds = ['g1', 'g2', 'g3', 'g4', 'any']
    outIds.forEach((id, k) => placeJack(id, 'out', outX[k], jy, outColors[k]))

    const anyMark = doc.createElement('div')
    anyMark.style.cssText = \`position:absolute;left:\${282 - 20}px;top:\${jy - 24}px;width:40px;height:6px;
      font:6px 'Silkscreen',monospace;letter-spacing:.18em;color:\${ANY_COLOR};
      text-align:center;text-shadow:0 0 6px \${ANY_COLOR}88;pointer-events:none;\`
    anyMark.textContent = '◆ ANY'
    root.appendChild(anyMark)

    const positions = [-1, -1, -1, -1]
    const flashes = [0, 0, 0, 0]
    const localPat = [new Uint8Array(32), new Uint8Array(32), new Uint8Array(32), new Uint8Array(32)]
    const hit = (step, steps, hits, rot) => {
      if (hits <= 0) return 0
      if (hits >= steps) return 1
      const k = ((step - rot) % steps + steps) % steps
      return ((k * hits) % steps) < hits ? 1 : 0
    }
    const refreshPatterns = () => {
      for (let ch = 0; ch < 4; ch++) {
        const S = Math.round(h.get('s' + (ch + 1)))
        const Hi = Math.round(h.get('h' + (ch + 1)))
        const R = Math.round(h.get('r' + (ch + 1)))
        for (let k = 0; k < 32; k++) localPat[ch][k] = k < S ? hit(k, S, Hi, R) : 2
      }
    }
    refreshPatterns()

    const render = () => {
      for (let ch = 0; ch < 4; ch++) {
        const pat = localPat[ch]
        const pos = positions[ch]
        const dots = rows[ch]
        const color = COLORS[ch]
        const flash = flashes[ch]
        const flashBoost = 0.5 + flash * 0.5
        for (let step = 0; step < 32; step++) {
          const p = pat[step]
          const dot = dots[step]
          if (p === 2) {
            dot.style.background = '#0a0404'
            dot.style.opacity = '0.4'
            dot.style.boxShadow = 'inset 0 0 3px #000'
          } else {
            const isHit = p === 1
            const isCur = step === pos
            dot.style.opacity = '1'
            if (isCur && isHit) {
              dot.style.background = color
              dot.style.boxShadow = \`0 0 10px \${color}, 0 0 22px \${color}, 0 0 36px \${color}, inset 0 0 3px #fffa\`
            } else if (isCur) {
              dot.style.background = '#2a1a14'
              dot.style.boxShadow = \`0 0 0 1px \${color}, 0 0 8px \${color}aa, inset 0 0 3px #000\`
            } else if (isHit) {
              const alpha = Math.round(flashBoost * 200 + 55).toString(16).padStart(2, '0')
              dot.style.background = color + alpha
              dot.style.boxShadow = \`0 0 6px \${color}66, inset 0 0 3px #000, inset 0 1px 0 #ffffff22\`
            } else {
              dot.style.background = '#1a0a08'
              dot.style.boxShadow = 'inset 0 0 3px #000, inset 0 1px 0 #ffffff06'
            }
          }
        }
      }
    }

    const offFrame = h.on('frame', data => {
      positions[0] = data.p1 ?? -1
      positions[1] = data.p2 ?? -1
      positions[2] = data.p3 ?? -1
      positions[3] = data.p4 ?? -1
      flashes[0] = data.f1 ?? 0
      flashes[1] = data.f2 ?? 0
      flashes[2] = data.f3 ?? 0
      flashes[3] = data.f4 ?? 0
      render()
    })
    const offParam = h.on('param', (id) => {
      if (id && (id[0] === 's' || id[0] === 'h' || id[0] === 'r')) {
        refreshPatterns()
        render()
      }
    })
    render()

    return {
      destroy() {
        offFrame && offFrame()
        offParam && offParam()
      }
    }
  },
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff3b2e',
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => R(h.get(id)), set = (id, v, fin) => { h.set(id, v, fin); k.sync(id) }
      const hitAt = (step, steps, hits, rot) => hits <= 0 ? 0 : hits >= steps ? 1 : ((((step - rot) % steps + steps) % steps) * hits) % steps < hits ? 1 : 0
      const num = v => R(v) + ''
      k.frame({ sub: 'BJORKLUND ×4' })
      const s = k.screen(8, 30, 384, 170) // 190 × 83 logical
      const caps = []
      for (let c = 0; c < 4; c++) {
        const x = 8 + c * 98, n = c + 1
        caps.push(k.label(x, 202, 'CH ' + n, { size: 9, color: P.a3 }))
        k.slider('s' + n, x, 215, 90, { label: 'STEPS', format: num })
        k.slider('h' + n, x, 247, 90, { label: 'HITS', format: num })
        k.slider('r' + n, x, 279, 90, { label: 'ROT', format: num })
      }
      k.bay(6, 318, 388, 74)
      k.jackRow([['clk', 'in'], ['rst', 'in']], 6, 336, 388)
      k.jackRow([['g1', 'out'], ['g2', 'out'], ['g3', 'out'], ['g4', 'out'], ['any', 'out']], 6, 372, 388)

      const pos = [-1, -1, -1, -1], lamp = [0, 0, 0, 0]
      let lastStep = -1e9
      h.on('frame', d => {
        for (let c = 0; c < 4; c++) {
          const p = d['p' + (c + 1)], f = d['f' + (c + 1)]
          if (typeof p !== 'number') continue
          if (p !== pos[c]) { pos[c] = p; lastStep = performance.now(); if (p >= 0 && hitAt(p, G('s' + (c + 1)), G('h' + (c + 1)), G('r' + (c + 1)))) lamp[c] = 2 }
          if (f > 0.2) lamp[c] = 2
        }
      })
      h.on('power', on => { if (!on) for (let c = 0; c < 4; c++) { pos[c] = -1; lamp[c] = 0 } })

      // ---- geometry, in logical pixels: four rows of 19, 32 cells of 5
      const X0 = 16, CW = 5, Y0 = 9, RP = 19, CY = 7, CH = 8
      const rowAt = y => clamp(Math.floor((y - Y0 + 1) / RP), 0, 3)
      const zone = (x, y) => {
        if (y < Y0 - 1) return null
        const c = rowAt(y), S = G('s' + (c + 1)), ex = X0 + S * CW
        if (x < X0 - 2 || x > X0 + 32 * CW + 3) return null
        return { c, t: x >= ex - 2 ? 'steps' : 'pat' }
      }
      const stepsAt = x => clamp(R((x - X0) / CW), 1, 32)
      let drag = null, hover = null
      s.on({
        down(x, y) {
          const z = zone(x, y)
          if (!z) return false
          const n = z.c + 1, S = G('s' + n)
          drag = { ...z, x0: x, y0: y, h0: Math.min(G('h' + n), S), r0: G('r' + n) % S, ax: null }
          if (z.t === 'steps' && Math.abs(x - (X0 + S * CW)) > 2) set('s' + n, stepsAt(x)) // press in the empty part: the loop ends there
        },
        move(x, y) {
          if (!drag) return
          const n = drag.c + 1, S = G('s' + n)
          if (drag.t === 'steps') { set('s' + n, stepsAt(x)); return }
          const dx = x - drag.x0, dy = drag.y0 - y
          if (!drag.ax && Math.max(Math.abs(dx), Math.abs(dy)) > 2) drag.ax = Math.abs(dx) > Math.abs(dy) ? 'r' : 'h'
          if (drag.ax === 'r') set('r' + n, (((drag.r0 + R(dx / CW)) % S) + S) % S)
          else if (drag.ax === 'h') set('h' + n, clamp(drag.h0 + R(dy / 3), 0, S))
        },
        up() {
          const d = drag; drag = null
          if (!d) return
          const id = (d.t === 'steps' ? 's' : d.ax || '') + (d.c + 1)
          if (id.length === 2) set(id, G(id), true)
        },
        dbl(x, y) { const z = zone(x, y); if (z) for (const q of 'shr') set(q + (z.c + 1), h.param(q + (z.c + 1)).default, true) },
      })
      s.canvas.addEventListener('pointermove', e => {
        if (drag) return
        const r = s.canvas.getBoundingClientRect(); hover = zone((e.clientX - r.left) / r.width * s.w, (e.clientY - r.top) / r.height * s.h)
        s.canvas.style.cursor = !hover ? 'default' : hover.t === 'steps' ? 'ew-resize' : 'move'
      })
      s.canvas.addEventListener('pointerleave', () => { if (!drag) hover = null })

      k.tick(t => {
        const now = performance.now(), on = h.powered, blink = Math.floor(t * 3) % 2
        const moving = on && now - lastStep < 1500
        s.clear(P.void)
        // status line
        if (moving) { s.rect(1, 1, 5, 5, P.lime); s.rect(1, 1, 5, 1, P.white); s.text(9, 1, 'RUN', P.lime) }
        else { s.box(1, 1, 5, 5, P.dim); if (on && pos[0] >= 0) s.text(9, 1, 'HOLD', P.teal); else if (blink) s.text(9, 1, 'AWAITING CLOCK', P.ink) }
        const info = drag ? 'CH' + (drag.c + 1) + (drag.t === 'steps' ? ' STEPS ' + G('s' + (drag.c + 1)) : drag.ax === 'r' ? ' ROTATE ' + G('r' + (drag.c + 1)) : drag.ax === 'h' ? ' HITS ' + G('h' + (drag.c + 1)) : ' <> ROTATE  UP/DN HITS')
          : hover && hover.t === 'steps' ? 'DRAG END = STEPS' : 'DRAG <> ROTATE  UP/DN HITS'
        s.text(s.w - 1 - s.textW(info), 1, info, drag ? P.gold : P.dim)

        for (let c = 0; c < 4; c++) {
          const n = c + 1, S = G('s' + n), H = Math.min(G('h' + n), S), Rt = G('r' + n), ro = Rt % S
          const y = Y0 + c * RP, cy = y + CY, ed = drag && drag.c === c, hot = ed || (hover && hover.c === c)
          const live = on && pos[c] >= 0, p = live ? pos[c] % S : -1
          s.dither(0, y + RP - 2, s.w, 1, P.a1, 0.5)
          // caption: E(hits,steps) + rotation, and where the playhead is
          if (hot) s.rect(1, cy, 13, CH - 1, ed ? P.gold : P.a2)
          s.text(2, cy + 1, 'CH' + n, hot ? P.black : P.a3)
          let tx = s.text(X0, y, 'E(', P.dim)
          tx = s.text(tx, y, String(H), ed && drag.ax === 'h' ? P.gold : P.ink); tx = s.text(tx, y, ',', P.dim)
          tx = s.text(tx, y, String(S), ed && drag.t === 'steps' ? P.gold : P.ink); tx = s.text(tx, y, ')', P.dim)
          s.text(tx + 4, y, 'ROT ' + ro, ed && drag.ax === 'r' ? P.gold : P.dim)
          if (live) { const st = 'STEP ' + (p + 1); s.text(X0 + 32 * CW - 1 - s.textW(st), y, st, P.lime) }
          // the ring, unrolled
          for (let q = 0; q < 32; q++) {
            const x = X0 + q * CW
            if (q >= S) { s.px(x + 1, cy + 4, P.a1); continue }
            const hit = hitAt(q, S, H, Rt), cur = q === p
            if (hit) { s.rect(x, cy, 4, CH, cur ? P.lime : P.a2); s.rect(x, cy, 4, 1, cur ? P.white : P.a3) }
            else { s.box(x, cy, 4, CH, cur ? P.lime : q % 4 ? P.a0 : P.a1); if (cur) s.dither(x + 1, cy + 1, 2, CH - 2, P.lime, 0.5) }
            if (q === ro) s.rect(x, cy + CH + 1, 4, 1, ed && drag.ax === 'r' ? P.gold : P.ink) // where the pattern starts
          }
          // loop end handle
          const ex = X0 + S * CW, ec = (ed && drag.t === 'steps') || (hover && hover.c === c && hover.t === 'steps') ? P.gold : P.dim
          s.rect(ex, cy - 1, 1, CH + 2, ec); s.rect(ex + 1, cy - 1, 2, 1, ec); s.rect(ex + 1, cy + CH, 2, 1, ec)
          // output lamp
          const lit = lamp[c] > 0; if (lamp[c] > 0) lamp[c]--
          s.rect(180, cy, 8, CH, lit ? P.lime : '#18223f'); if (lit) s.rect(180, cy, 8, 1, P.white)
          caps[c].textContent = 'CH ' + n + '  E(' + H + ',' + S + ')'
        }
        k.status(moving ? 'RUN' : on ? 'HOLD' : 'OFF')
      }, 20)
    },
  } },
}
`;export{n as default};
