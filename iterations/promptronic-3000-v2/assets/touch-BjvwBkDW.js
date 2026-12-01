const e=`export default {
  id: 'touch',
  art: '/skins/touch.webp',
  name: 'TOUCH',
  category: 'utility',
  hp: 8,
  poly: false,
  version: '2.0.0',
  author: 'hronir',
  material: 'graphite',
  accent: '#ff3f6c',
  chrome: 'none',
  height: 400,
  description: 'A Buchla-style kinesthetic plate. Press and drag — emits GATE, slew-shaped PRESSURE, and X/Y position CVs (0–10 V). An instrument for hands.',

  inputs: [],
  outputs: [
    { id: 'gate', name: 'GATE', kind: 'gate' },
    { id: 'press', name: 'PRESS', kind: 'cv' },
    { id: 'x', name: 'X', kind: 'cv' },
    { id: 'y', name: 'Y', kind: 'cv' },
  ],
  params: [
    { id: 'gate', name: 'GATE', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
    { id: 'x', name: 'X', min: 0, max: 1, default: 0.5 },
    { id: 'y', name: 'Y', min: 0, max: 1, default: 0.5 },
    { id: 'rise', name: 'RISE', min: 0.001, max: 2, default: 0.15, curve: 'exp', unit: 's' },
    { id: 'fall', name: 'FALL', min: 0.001, max: 4, default: 0.6, curve: 'exp', unit: 's' },
  ],
  publish: ['press'],

  init(sr) {
    return { sr, press: 0 }
  },

  tick(i, o, p, s) {
    const gate = p[0] > 0.5 ? 1 : 0
    const target = gate * 10
    const tc = gate ? p[3] : p[4]
    const coef = 1 - Math.exp(-1 / (tc * s.sr))
    s.press += coef * (target - s.press)
    o[0] = gate * 10
    o[1] = s.press
    o[2] = p[1] * 10
    o[3] = (1 - p[2]) * 10
  },

  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff3f6c',
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'KIN PLATE' })
      const s = k.screen(8, 30, 124, 240)  // the plate: 60 × 118 logical
      const m = k.screen(136, 30, 16, 240) // pressure column: 6 × 118
      // the volt readouts park X / Y on the rack's contract (drag up/down, wheel, double-click, right-click to type)
      const lcdX = k.readout(8, 276, 50, 'X VOLT', { param: 'x' }), lcdY = k.readout(62, 276, 50, 'Y VOLT', { param: 'y', invert: true })
      k.toggle('gate', 116, 276, 36, 30, 'GATE')
      const tm = v => v < 1 ? R(v * 1000) + 'MS' : v.toFixed(2) + 'S'
      k.slider('rise', 8, 310, 67, { label: 'RISE', format: tm })
      k.slider('fall', 85, 310, 67, { label: 'FALL', format: tm })
      k.bay(6, 344, 148, 50, 'CV OUT')
      k.jackRow([['gate', 'out'], ['press', 'out'], ['x', 'out'], ['y', 'out']], 6, 372, 148)

      const TRAIL_N = 48, trX = new Float32Array(TRAIL_N), trY = new Float32Array(TRAIL_N), trAge = new Float32Array(TRAIL_N).fill(999)
      let trI = 0, active = false, last = 0, lvl = 0, liveAt = -1e9
      h.on('frame', d => { if (typeof d.press === 'number') { lvl = d.press; liveAt = performance.now() } })
      const addTrail = (lx, ly) => { trX[trI] = lx; trY[trI] = ly; trAge[trI] = 0; trI = (trI + 1) % TRAIL_N }
      const press = (lx, ly) => { active = true; h.set('x', lx); h.set('y', ly); h.set('gate', 1); addTrail(lx, ly) } // committed once, on release
      const drag = (lx, ly) => { h.set('x', lx); h.set('y', ly); addTrail(lx, ly) }
      const release = () => { active = false; h.set('gate', 0, true); h.set('x', h.get('x'), true); h.set('y', h.get('y'), true) }
      // release before the panel's end-of-gesture commit (both are window capture listeners; this one is older), so a touch is one undo step that ends with the gate low
      const relWin = () => { if (active) release() }
      for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, relWin, true)
      const W1 = s.w - 1, H1 = s.h - 1
      const loc = (x, y) => [clamp(x / s.w, 0, 1), clamp(y / s.h, 0, 1)]
      s.on({
        cursor: 'crosshair', fine: true, // ⇧ / ⌘ slow the finger ×0.1 / ×0.01 for fine CV
        down(x, y) { const [lx, ly] = loc(x, y); press(lx, ly) },
        move(x, y) { if (active) { const [lx, ly] = loc(x, y); drag(lx, ly) } },
        up() { if (active) release() },
      })

      const SEG = 36, OFF = '#18223f'
      k.tick(t => {
        const dt = clamp(t - last, 0, 0.1); last = t
        const x = h.get('x'), y = h.get('y'), gate = h.get('gate') > 0.5
        const live = h.powered && performance.now() - liveAt < 500
        if (!live) { const tc = gate ? h.get('rise') : h.get('fall'); lvl += (1 - Math.exp(-dt / tc)) * ((gate ? 10 : 0) - lvl) } // engine off: the same slew, run here
        const blink = Math.floor(t * 6) % 2

        // ---- plate: tactical grid, 8 × 10 sectors
        s.clear(P.void)
        if (gate) s.dither(0, 0, s.w, s.h, P.a0, 0.5)
        for (let i = 0; i <= 8; i++) { const gx = R(i / 8 * W1); for (let yy = 0; yy < s.h; yy += i === 4 ? 2 : 4) s.px(gx, yy, i === 4 ? P.a2 : P.a1) }
        for (let j = 0; j <= 10; j++) { const gy = R(j / 10 * H1); for (let xx = 0; xx < s.w; xx += j === 5 ? 2 : 4) s.px(xx, gy, j === 5 ? P.a2 : P.a1) }
        s.text(2, H1 - 6, '0', P.dim); s.text(s.w - 9, H1 - 6, '10', P.dim); s.text(2, 2, '10', P.dim)
        const st = active ? 'HELD' : gate ? 'GATE' : 'IDLE'
        s.text(s.w - 2 - s.textW(st), 2, st, gate ? P.lime : P.dim)
        // idle: say what the plate is (a finger pad) until it is touched; the parked crosshair stays on top
        if (!gate && !(trAge[(trI + TRAIL_N - 1) % TRAIL_N] < 2)) {
          const cyH = R(y * H1) < s.h / 2 ? R(s.h * 0.72) : R(s.h * 0.24)
          s.dither(4, cyH - 4, s.w - 8, 22, P.void, 0.75)
          for (const [j, w] of [[0, 'TOUCH'], [1, 'PRESS + DRAG'], [2, 'X  Y  PRESS']]) s.text(R((s.w - s.textW(w)) / 2), cyH + j * 6, w, j ? P.dim : P.ink)
        }
        // the trail: fresh contacts are bright blocks that darken, then shrink to single pixels
        for (let i = 0; i < TRAIL_N; i++) trAge[i] += dt
        for (let n = 0; n < TRAIL_N; n++) {
          const i = (trI + n) % TRAIL_N, a = trAge[i]; if (a > 2) continue // oldest first
          const tx = R(trX[i] * W1), ty = R(trY[i] * H1)
          if (a < 0.4) s.rect(tx - 1, ty - 1, 3, 3, P.a3)
          else if (a < 0.9) s.rect(tx - 1, ty - 1, 3, 3, P.a2)
          else if (a < 1.4) s.rect(tx, ty, 2, 2, P.a1)
          else s.px(tx, ty, P.a1)
        }
        // crosshair: where X / Y are parked; gold and pulsing while a finger is down
        const cx = R(x * W1), cy = R(y * H1), cc = active ? P.gold : gate ? P.lime : P.ink, r = active && blink ? 4 : 3
        for (let xx = cx & 1; xx < s.w; xx += 2) if (Math.abs(xx - cx) > r + 1) s.px(xx, cy, cc)
        for (let yy = cy & 1; yy < s.h; yy += 2) if (Math.abs(yy - cy) > r + 1) s.px(cx, yy, cc)
        s.rect(cx - r + 1, cy - r + 1, 2 * r - 1, 2 * r - 1, P.black); s.box(cx - r, cy - r, 2 * r + 1, 2 * r + 1, active ? P.white : cc); s.px(cx, cy, cc)

        // ---- pressure column
        m.clear(P.void)
        const n = clamp(R(lvl / 10 * SEG), 0, SEG), pc = live ? P.teal : P.a2
        for (let j = 0; j < SEG; j++) {
          const yy = 108 - 3 * (j + 1) + 1, lit = j < n
          m.rect(0, yy, m.w, 2, lit ? pc : OFF)
          if (lit) m.rect(0, yy, m.w, 1, live ? '#b8fff6' : P.a3)
        }
        m.text(1, 112, 'P', gate ? P.lime : P.ink)

        lcdX.set((x * 10).toFixed(2)); lcdY.set(((1 - y) * 10).toFixed(2))
        k.status(st)
        if (trAge[(trI + TRAIL_N - 1) % TRAIL_N] < 2 || (!live && lvl > 0.05)) h.wake() // let the trail and the slew finish
      }, 20)
      return { destroy() { for (const ev of ['pointerup', 'pointercancel']) removeEventListener(ev, relWin, true); if (active) release() } }
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height
    const PAD_X = 10, PAD_Y = 60, PAD_W = W - 20, PAD_H = 240
    const A = h.accent

    const panel = document.createElement('div')
    Object.assign(panel.style, {
      position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px',
      background: 'linear-gradient(180deg, #2a1a28 0%, #15081a 50%, #0a040e 100%)',
      borderRadius: '14px',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 4px rgba(0,0,0,0.6)',
      overflow: 'hidden',
    })
    // skin artwork (glif series) under a veil that keeps the controls legible
    if (h.art) panel.style.background = \`radial-gradient(120% 80% at 50% 45%, rgba(10,4,14,0.78) 0%, rgba(10,4,14,0.55) 60%, rgba(10,4,14,0.25) 100%), url("\${h.art}") center / cover, \` + panel.style.background
    root.appendChild(panel)

    const nm = document.createElement('div')
    nm.textContent = 'TOUCH'
    Object.assign(nm.style, {
      position: 'absolute', left: '0', right: '0', top: '14px',
      textAlign: 'center',
      fontFamily: 'Michroma, sans-serif',
      fontSize: '10px', letterSpacing: '0.4em',
      color: A, textShadow: '0 0 8px ' + A + '66',
      pointerEvents: 'none',
    })
    panel.appendChild(nm)

    const sub = document.createElement('div')
    sub.textContent = 'UT·KIN ▸ KINESTHETIC PLATE'
    Object.assign(sub.style, {
      position: 'absolute', left: '0', right: '0', top: '28px',
      textAlign: 'center',
      fontFamily: 'Silkscreen, monospace',
      fontSize: '6px', letterSpacing: '0.1em',
      color: '#ffffff55', pointerEvents: 'none',
    })
    panel.appendChild(sub)

    const dpr = Math.min(3, devicePixelRatio || 1)
    const cv = document.createElement('canvas')
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
    Object.assign(cv.style, {
      position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px',
      touchAction: 'none', pointerEvents: 'auto', borderRadius: '14px',
    })
    panel.appendChild(cv)
    const g = cv.getContext('2d')

    const TRAIL_N = 48
    const trailX = new Float32Array(TRAIL_N)
    const trailY = new Float32Array(TRAIL_N)
    const trailAge = new Float32Array(TRAIL_N)
    for (let i = 0; i < TRAIL_N; i++) trailAge[i] = 999
    let trailI = 0

    let active = false
    const addTrail = (lx, ly) => { trailX[trailI] = lx; trailY[trailI] = ly; trailAge[trailI] = 0; trailI = (trailI + 1) % TRAIL_N }
    const press = (lx, ly) => { active = true; h.set('x', lx); h.set('y', ly); h.set('gate', 1); addTrail(lx, ly) } // committed once, on release
    const drag = (lx, ly) => { h.set('x', lx); h.set('y', ly); addTrail(lx, ly) }
    const release = () => { active = false; h.set('gate', 0, true); h.set('x', h.get('x'), true); h.set('y', h.get('y'), true) }
    // release before the panel's end-of-gesture commit (both are window capture listeners; this one is older), so a touch is one undo step that ends with the gate low
    const relWin = () => { if (active) release() }
    for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, relWin, true)

    const local = e => {
      const b = cv.getBoundingClientRect()
      const px = (e.clientX - b.left) * W / b.width
      const py = (e.clientY - b.top) * H / b.height
      return {
        px, py,
        lx: Math.max(0, Math.min(1, (px - PAD_X) / PAD_W)),
        ly: Math.max(0, Math.min(1, (py - PAD_Y) / PAD_H)),
        inside: px >= PAD_X && px <= PAD_X + PAD_W && py >= PAD_Y && py <= PAD_Y + PAD_H,
      }
    }

    // ⇧ / ⌘ slow the finger ×0.1 / ×0.01 (the rack's fine drag), without a jump
    let vx = 0, vy = 0, lpx = 0, lpy = 0
    const fineOf = e => e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
    cv.addEventListener('pointerdown', e => {
      const p = local(e); if (!p.inside) return
      e.stopPropagation(); e.preventDefault()
      try { cv.setPointerCapture(e.pointerId) } catch {}
      vx = lpx = p.px; vy = lpy = p.py
      press(p.lx, p.ly)
    })
    cv.addEventListener('pointermove', e => {
      if (!active) return
      e.stopPropagation(); const p = local(e), f = fineOf(e)
      vx += (p.px - lpx) * f; vy += (p.py - lpy) * f; lpx = p.px; lpy = p.py
      drag(Math.max(0, Math.min(1, (vx - PAD_X) / PAD_W)), Math.max(0, Math.min(1, (vy - PAD_Y) / PAD_H)))
    })
    const up = e => { if (!active) return; if (e) e.stopPropagation(); release() }
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', up)

    const place = (id, dir, x, y) => {
      const j = h.jack(id, dir); if (!j) return
      panel.appendChild(j)
      j.style.position = 'absolute'
      j.style.left = x + 'px'
      j.style.top = y + 'px'
    }
    const jy = PAD_Y + PAD_H + 30
    const slot = (W - 20) / 4
    const jSize = 28
    const centers = [slot * 0.5, slot * 1.5, slot * 2.5, slot * 3.5].map(c => 10 + c - jSize / 2)
    place('gate', 'out', centers[0], jy)
    place('press', 'out', centers[1], jy)
    place('x', 'out', centers[2], jy)
    place('y', 'out', centers[3], jy)

    // the volt readouts under the plate park X / Y, and RISE / FALL above it set the pressure slew, all on the rack's
    // contract (drag up/down, wheel, double-click, right-click to type)
    const RY0 = PAD_Y + PAD_H + 3, RY1 = PAD_Y + PAD_H + 18
    h.control(cv, 'x', { readout: true, hit: (x, y) => y > RY0 && y < RY1 && x > PAD_X && x < PAD_X + 62 })
    h.control(cv, 'y', { readout: true, invert: true, hit: (x, y) => y > RY0 && y < RY1 && x > PAD_X + PAD_W - 62 && x < PAD_X + PAD_W })
    const TY = 50, tm = v => v < 1 ? Math.round(v * 1000) + 'MS' : v.toFixed(2) + 'S'
    h.control(cv, 'rise', { readout: true, hit: (x, y) => y > TY - 9 && y < TY + 5 && x > PAD_X && x < W / 2 - 4 })
    h.control(cv, 'fall', { readout: true, hit: (x, y) => y > TY - 9 && y < TY + 5 && x > W / 2 + 4 && x < PAD_X + PAD_W })

    let pressLvl = 0
    const draw = (_t, dt0) => {
      const dt = Math.min(0.05, dt0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)

      pressLvl += Math.min(1, dt * 6) * ((active ? 1 : 0) - pressLvl)

      const gr = g.createRadialGradient(W / 2, PAD_Y + PAD_H / 2, 20, W / 2, PAD_Y + PAD_H / 2, PAD_H)
      gr.addColorStop(0, '#1a0d1e')
      gr.addColorStop(1, '#06030a')
      g.fillStyle = gr
      g.beginPath(); g.roundRect(PAD_X, PAD_Y, PAD_W, PAD_H, 12); g.fill()

      g.strokeStyle = '#ffffff0c'; g.lineWidth = 1
      for (let gx = 1; gx < 8; gx++) { const px = PAD_X + PAD_W * gx / 8; g.beginPath(); g.moveTo(px, PAD_Y + 8); g.lineTo(px, PAD_Y + PAD_H - 8); g.stroke() }
      for (let gy = 1; gy < 10; gy++) { const py = PAD_Y + PAD_H * gy / 10; g.beginPath(); g.moveTo(PAD_X + 8, py); g.lineTo(PAD_X + PAD_W - 8, py); g.stroke() }

      g.save()
      g.beginPath(); g.roundRect(PAD_X, PAD_Y, PAD_W, PAD_H, 12); g.clip()
      g.globalCompositeOperation = 'lighter'
      for (let i = 0; i < TRAIL_N; i++) trailAge[i] += dt
      for (let i = 0; i < TRAIL_N; i++) {
        const a = trailAge[i]; if (a > 2) continue
        const op = Math.max(0, 1 - a / 2)
        const cx = PAD_X + PAD_W * trailX[i], cy = PAD_Y + PAD_H * trailY[i]
        const r = 4 + 10 * op
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r)
        rg.addColorStop(0, A + 'ee'); rg.addColorStop(0.5, A + '55'); rg.addColorStop(1, A + '00')
        g.fillStyle = rg
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill()
      }
      g.globalCompositeOperation = 'source-over'
      g.restore()

      if (pressLvl > 0.01) {
        const x = h.get('x'), y = h.get('y')
        const cx = PAD_X + PAD_W * x, cy = PAD_Y + PAD_H * y
        g.strokeStyle = '#ffffff44'; g.lineWidth = 1
        g.setLineDash([1, 3])
        g.beginPath(); g.moveTo(PAD_X + 4, cy); g.lineTo(PAD_X + PAD_W - 4, cy); g.stroke()
        g.beginPath(); g.moveTo(cx, PAD_Y + 4); g.lineTo(cx, PAD_Y + PAD_H - 4); g.stroke()
        g.setLineDash([])
        const r0 = 6 + pressLvl * 4
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r0 + 12)
        rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.3, A + 'cc'); rg.addColorStop(1, A + '00')
        g.fillStyle = rg
        g.beginPath(); g.arc(cx, cy, r0 + 12, 0, Math.PI * 2); g.fill()
        g.fillStyle = '#fff'
        g.beginPath(); g.arc(cx, cy, 3, 0, Math.PI * 2); g.fill()
      }

      // idle: a faint parked crosshair and a hint that this is a finger plate, until it is touched
      const idle = 1 - Math.min(1, pressLvl * 4), fresh = trailAge[(trailI + TRAIL_N - 1) % TRAIL_N] < 2
      if (idle > 0.02 && !fresh) {
        const x = h.get('x'), y = h.get('y'), cx = PAD_X + PAD_W * x, cy = PAD_Y + PAD_H * y
        g.globalAlpha = idle
        g.strokeStyle = A + '40'; g.lineWidth = 1; g.setLineDash([2, 4])
        g.beginPath(); g.moveTo(PAD_X + 8, cy); g.lineTo(PAD_X + PAD_W - 8, cy); g.moveTo(cx, PAD_Y + 8); g.lineTo(cx, PAD_Y + PAD_H - 8); g.stroke()
        g.setLineDash([]); g.strokeStyle = A + '80'; g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.stroke()
        const hy = cy < PAD_Y + PAD_H / 2 ? PAD_Y + PAD_H * 0.72 : PAD_Y + PAD_H * 0.3
        g.textAlign = 'center'; g.font = '10px Michroma, sans-serif'; g.fillStyle = '#ffffff38'; g.fillText('T O U C H', W / 2, hy)
        g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff40'; g.fillText('PRESS + DRAG · GATE · PRESS · X · Y', W / 2, hy + 14)
        g.globalAlpha = 1
      }

      g.strokeStyle = active ? A : '#ffffff22'
      g.lineWidth = active ? 1.5 : 1
      g.shadowColor = A; g.shadowBlur = active ? 10 : 0
      g.beginPath(); g.roundRect(PAD_X + 0.5, PAD_Y + 0.5, PAD_W - 1, PAD_H - 1, 12); g.stroke()
      g.shadowBlur = 0

      const x = h.get('x'), y = h.get('y')
      g.font = '11px VT323, monospace'; g.textAlign = 'left'
      g.fillStyle = active ? A : '#ffffff55'
      g.fillText('X ' + (x * 10).toFixed(2) + 'V', PAD_X + 4, PAD_Y + PAD_H + 14)
      g.textAlign = 'right'
      g.fillText('Y ' + ((1 - y) * 10).toFixed(2) + 'V', PAD_X + PAD_W - 4, PAD_Y + PAD_H + 14)
      g.textAlign = 'center'; g.font = '8px Silkscreen, monospace'
      g.fillStyle = active ? A : '#ffffff40'
      g.fillText(active ? 'HELD' : 'IDLE', W / 2, PAD_Y + PAD_H + 14)
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff70'
      g.textAlign = 'left'; g.fillText('RISE ' + tm(h.get('rise')), PAD_X + 4, TY)
      g.textAlign = 'right'; g.fillText('FALL ' + tm(h.get('fall')), PAD_X + PAD_W - 4, TY)

      g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = '#ffffff80'
      ;['GATE', 'PRESS', 'X', 'Y'].forEach((lbl, i) => {
        g.fillText(lbl, 10 + slot * (i + 0.5), jy - 4)
      })
      if (pressLvl > 0.01 || trailAge[(trailI + TRAIL_N - 1) % TRAIL_N] < 2) h.wake() // let the trail fade out
    }
    // the shared scheduler: asleep while idle with the engine off, culled off screen
    const stop = h.tick(draw, 30)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => h.wake())

    return { destroy() { stop(); for (const ev of ['pointerup', 'pointercancel']) removeEventListener(ev, relWin, true); if (active) release() } }
  },
}`;export{e as default};
