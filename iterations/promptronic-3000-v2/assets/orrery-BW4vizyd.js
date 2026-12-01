const t=`// ORRERY — a modulation source with no knobs. Four planets orbit a sun; Kepler's third law (T² ∝ r³) ties each
// planet's speed to its orbit, so one gesture — drag a planet in or out — sets both. Drag the sun to scale time.
// Each planet emits its horizontal position as CV; SUM is the system's centre of mass; ALIGN fires on conjunctions.
const N = 4
export default {
  id: 'orrery', name: 'ORRERY', category: 'modulation', hp: 17, height: 360, chrome: 'none', poly: false,
  version: '1.1.0', author: 'hronir', accent: '#ffb86b', art: '/skins/orrery.webp',
  description: 'Keplerian modulation: four orbiting planets output CV, their centre of mass gives a fifth, conjunctions fire triggers. No knobs — drag planets to change orbit (and therefore speed), drag the sun to scale time.',
  inputs: [{ id: 'time', name: 'TIME', kind: 'pitch' }, { id: 'reset', name: 'RESET', kind: 'trig' }],
  outputs: [
    { id: 'p1', name: 'I', kind: 'cv' }, { id: 'p2', name: 'II', kind: 'cv' }, { id: 'p3', name: 'III', kind: 'cv' }, { id: 'p4', name: 'IV', kind: 'cv' },
    { id: 'sum', name: 'MASS', kind: 'cv' }, { id: 'align', name: 'ALIGN', kind: 'trig' },
  ],
  params: [
    { id: 'r1', name: 'ORBIT I', min: 0.12, max: 1, default: 0.26 },
    { id: 'r2', name: 'ORBIT II', min: 0.12, max: 1, default: 0.44 },
    { id: 'r3', name: 'ORBIT III', min: 0.12, max: 1, default: 0.66 },
    { id: 'r4', name: 'ORBIT IV', min: 0.12, max: 1, default: 0.92 },
    { id: 'time', name: 'TIME', min: 0.01, max: 8, default: 0.2, curve: 'exp', unit: 'Hz' },
    { id: 'window', name: 'CONJUNCTION', min: 0.004, max: 0.08, default: 0.018 },
  ],
  publish: ['phases', 'flash'],
  live: { time: 'tm' },
  init(sr) {
    const ph = new Float64Array(N); for (let k = 0; k < N; k++) ph[k] = k * 0.23
    return { sr, ph, phases: new Float32Array(N), near: new Uint8Array(6), trig: 0, flash: 0, r: 0, cnt: 0, tm: 0.2 }
  },
  tick(i, o, p, s) {
    if (i[1] > 1 && !s.r) for (let k = 0; k < N; k++) s.ph[k] = k * 0.23
    s.r = i[1] > 1
    const base = p[4] * Math.pow(2, i[0])
    s.tm = base
    let mx = 0, my = 0, mr = 0
    for (let k = 0; k < N; k++) {
      const r = p[k], w = base * Math.pow(r, -1.5) // Kepler III
      let ph = s.ph[k] + w / s.sr
      ph -= Math.floor(ph); s.ph[k] = ph
      const a = 6.283185307 * ph
      o[k] = 5 * r * Math.cos(a)
      mx += r * Math.cos(a); my += r * Math.sin(a); mr += r
    }
    o[4] = 10 * Math.sqrt(mx * mx + my * my) / mr
    if (++s.cnt >= 32) { // conjunction check at sr/32 is plenty
      s.cnt = 0
      let pair = 0
      for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++, pair++) {
        let d = Math.abs(s.ph[a] - s.ph[b]); d = d > 0.5 ? 1 - d : d
        const near = d < p[5] ? 1 : 0
        if (near && !s.near[pair]) { s.trig = s.sr * 0.003; s.flash = 1 }
        s.near[pair] = near
      }
      for (let k = 0; k < N; k++) s.phases[k] = s.ph[k]
      s.flash *= 0.97
    }
    o[5] = s.trig > 0 ? (s.trig--, 10) : 0
  },

  // SVGA: a plotting-room star chart. The four bodies are tracked blips on dotted orbits (drag a blip in or out to move
  // its orbit, drag the sun up or down to scale time); the solid arc riding with each blip is the conjunction window,
  // the cross is the centre of mass, and the strip underneath meters the five CV outputs.
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal, TAU = 6.283185307, ROM = ['I', 'II', 'III', 'IV']
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'KEPLER III PLOT' })
      const s = k.screen(8, 30, 208, 242) // 102 × 119 logical
      const X = 222, SW = 110, ids = ['r1', 'r2', 'r3', 'r4']
      ids.forEach((id, i) => k.slider(id, X, 30 + i * 34, SW, { label: 'ORBIT ' + ROM[i], format: v => 'R ' + v.toFixed(2) }))
      k.slider('time', X, 166, SW, { label: 'TIME', format: v => (v < 1 ? v.toFixed(2) : v.toFixed(1)) + ' HZ' })
      k.slider('window', X, 200, SW, { label: 'CONJUNCT', format: v => (v * 360).toFixed(1) + ' DEG' })
      const lcdM = k.readout(X, 238, 66, 'MASS'), led = k.led(X + 86, 244, P.lime)
      k.label(X + 70, 257, 'ALIGN', { size: 8, w: 40, align: 'center' })
      k.bay(6, 280, 328, 74)
      k.jackRow([['time', 'in'], ['reset', 'in']], 6, 298, 328)
      k.jackRow([['p1', 'out'], ['p2', 'out'], ['p3', 'out'], ['p4', 'out'], ['sum', 'out'], ['align', 'out']], 6, 334, 328)

      // ---- live state: the engine's phases when it runs, a local Kepler clock between frames and when it does not
      const ph = Float64Array.from({ length: N }, (_, i) => i * 0.23), trails = Array.from({ length: N }, () => [])
      let flash = 0, tPrev = 0, drag = -2 // drag: -2 none · -1 the sun · 0…3 a planet
      h.on('frame', d => { if (d.phases) for (let i = 0; i < N; i++) ph[i] = d.phases[i]; if (typeof d.flash === 'number') flash = Math.max(flash, d.flash) })
      const CX = 51, CY = 52, R = 47
      const rad = i => h.get(ids[i]) * R
      const pos = i => { const a = TAU * ph[i], r = rad(i); return [Math.round(CX + Math.cos(a) * r), Math.round(CY + Math.sin(a) * r)] }
      const hitPlanet = (x, y) => { let best = -1, bd = 7; for (let i = 0; i < N; i++) { const [px, py] = pos(i), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i } } return best }
      const setR = (i, x, y, fin) => { h.set(ids[i], clamp(Math.hypot(x - CX, y - CY) / R, 0.12, 1), fin); k.sync(ids[i]) }
            // the sun is the TIME control on the rack's contract (vertical drag, ⇧/⌘ fine, wheel after a rest, dbl, right-click)
      h.control(s.canvas, 'time', { hit: (x, y) => { x /= s.scale; y /= s.scale; return Math.hypot(x - CX, y - CY) < 6 && hitPlanet(x, y) < 0 }, active: on => { drag = on ? -1 : -2 } })
      // planets: drag a body to set its orbit (⇧/⌘ slow the motion)
      s.on({
        cursor: 'grab', fine: true,
        down(x, y) {
          const p = hitPlanet(x, y)
          if (p >= 0) { drag = p; return }
          return false // let the board drag the module
        },
        move(x, y) { if (drag >= 0) setR(drag, x, y) },
        up() { if (drag >= 0) h.set(ids[drag], h.get(ids[drag]), true); drag = -2 },
        dbl(x, y) {
          const p = hitPlanet(x, y)
          if (p >= 0) { h.set(ids[p], h.param(ids[p]).default, true); k.sync(ids[p]) }
        },
      })
      const dots = (r, c) => { const n = Math.max(8, Math.round(r * TAU / 3)); for (let j = 0; j < n; j++) { const a = j / n * TAU; s.px(CX + Math.cos(a) * r, CY + Math.sin(a) * r, c) } }

      k.tick(t => {
        const dt = Math.min(0.2, Math.max(0, t - tPrev)); tPrev = t
        const base = h.get('time'), win = h.get('window'), blink = Math.floor(t * 4) % 2, lb = h.live('time') // the planets run at the modulated rate
        for (let i = 0; i < N; i++) { ph[i] += lb * Math.pow(h.get(ids[i]), -1.5) * dt; ph[i] -= Math.floor(ph[i]) }
        const hot = flash > 0.3
        s.clear(P.void)

        // ---- chart: graticule, orbits, conjunction windows
        for (let x = CX - R; x <= CX + R; x += 4) s.px(x, CY, P.a0)
        for (let y = CY - R; y <= CY + R; y += 4) s.px(CX, y, P.a0)
        s.circle(CX, CY, R + 2, hot ? P.lime : P.a1)
        for (let q = 0; q < 24; q++) { const a = q / 24 * TAU, r1 = R + (q % 6 ? 3 : 5); s.px(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1, hot ? P.lime : P.dim) }
        for (let i = 0; i < N; i++) {
          const r = rad(i)
          if (drag === i) s.circle(CX, CY, r, P.gold); else dots(r, P.a1)
          const n = Math.max(1, Math.round(win * TAU * r)), a0 = TAU * ph[i]
          for (let j = -n; j <= n; j++) { const a = a0 + j / r; s.px(CX + Math.cos(a) * r, CY + Math.sin(a) * r, drag === i ? P.white : P.a2) }
        }
        // ---- sun
        s.circle(CX, CY, 2, drag === -1 ? P.gold : P.a3, true); s.px(CX, CY, P.white)
        const ray = blink ? 4 : 5
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.px(CX + dx * ray, CY + dy * ray, drag === -1 ? P.gold : P.a2)
        // ---- centre of mass
        let mx = 0, my = 0, mr = 0
        for (let i = 0; i < N; i++) { const r = h.get(ids[i]), a = TAU * ph[i]; mx += r * Math.cos(a); my += r * Math.sin(a); mr += r }
        const gx = Math.round(CX + mx / mr * R), gy = Math.round(CY + my / mr * R), gm = Math.max(Math.abs(gx - CX), Math.abs(gy - CY)) || 1
        for (let j = 6; j <= gm; j += 2) s.px(CX + Math.round((gx - CX) * j / gm), CY + Math.round((gy - CY) * j / gm), P.dim)
        // ---- bodies: trail, blip, designation
        for (let i = 0; i < N; i++) {
          const [x, y] = pos(i), tr = trails[i], c = drag === i ? P.gold : P.a3
          if (drag === i) tr.length = 0
          if (!tr.length || tr[tr.length - 1][0] !== x || tr[tr.length - 1][1] !== y) { tr.push([x, y]); if (tr.length > 7) tr.shift() }
          for (let j = 0; j < tr.length - 1; j++) s.px(tr[j][0], tr[j][1], j < 3 ? P.a1 : P.a2)
          s.rect(x - 1, y - 1, 3, 3, c); s.px(x, y, P.white)
          if (hot || drag === i) s.box(x - 3, y - 3, 7, 7, hot ? P.lime : P.gold)
          const lw = s.textW(ROM[i]), lx = x + 5 + lw > s.w - 1 ? x - 4 - lw : x + 5
          s.text(lx, clamp(y - 2, 1, 96), ROM[i], drag === i ? P.gold : P.ink)
        }
        s.rect(gx - 2, gy, 5, 1, P.teal); s.rect(gx, gy - 2, 1, 5, P.teal)
        // ---- corner notes
        s.text(1, 1, (base < 1 ? base.toFixed(2) : base.toFixed(1)) + 'HZ', drag === -1 ? P.gold : P.dim)
        if (drag >= 0) { const per = Math.pow(h.get(ids[drag]), 1.5) / base, pt = (per < 10 ? per.toFixed(1) : per.toFixed(0)) + 'S'; s.text(s.w - 1 - s.textW(pt), 1, pt, P.gold) }
        else if (hot) s.text(s.w - 21, 1, 'ALIGN', P.lime)
        else s.text(s.w - 21, 1, 'T2=R3', P.a2)

        // ---- output strip: I…IV bipolar, M (centre of mass) unipolar
        s.rect(0, 103, s.w, 1, P.a0)
        const mass = Math.sqrt(mx * mx + my * my) / mr
        for (let i = 0; i < 5; i++) {
          const x = 1 + i * 20, w = 19, v = i < N ? h.get(ids[i]) * Math.cos(TAU * ph[i]) : mass, name = i < N ? ROM[i] : 'MASS'
          s.text(x, 106, name, drag === i ? P.gold : P.ink)
          s.rect(x, 113, w, 5, P.black); s.box(x, 113, w, 5, P.a0)
          if (i < N) { const c = x + 9, e = c + Math.round(v * 8); s.rect(Math.min(c, e), 114, Math.abs(e - c) + 1, 3, P.teal); s.rect(c, 113, 1, 5, P.dim) }
          else s.rect(x + 1, 114, Math.round(v * (w - 2)), 3, P.teal)
        }

        lcdM.set((10 * mass).toFixed(2) + ' V'); led.set(hot)
        k.status((base < 1 ? base.toFixed(2) : base.toFixed(1)) + ' HZ')
        flash *= 0.75
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, cx = W / 2, cy = 168, R = 150
    const dpr = devicePixelRatio || 1
    const cv = document.createElement('canvas')
    cv.width = W * dpr; cv.height = H * dpr
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, cursor: 'default', touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    // jacks around the rim: outputs on the lower arc, inputs at the top corners
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    ;['p1', 'p2', 'p3', 'p4', 'sum', 'align'].forEach((id, k) => { const a = Math.PI * (0.18 + k * 0.128); place(id, 'out', cx + Math.cos(a) * (R + 2), cy + Math.sin(a) * (R + 2)) })
    place('time', 'in', 26, 26); place('reset', 'in', W - 26, 26)

    // skin: the planetarium dome, clipped into the orbit disc, quiet under the planets
    let art = null
    if (h.art) { const im = new Image(); im.onload = () => { art = im; h.wake() }; im.src = h.art }
    const ph = Float64Array.from({ length: N }, (_, k) => k * 0.23)
    let flash = 0, drag = -1, winHot = false
    const trails = Array.from({ length: N }, () => [])
    h.on('frame', d => { if (d.phases) for (let k = 0; k < N; k++) ph[k] = d.phases[k]; if (typeof d.flash === 'number') flash = Math.max(flash, d.flash) })

    const pos = k => { const a = 6.283185307 * ph[k], r = h.get('r' + (k + 1)) * (R - 18); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] }
    function frame(t, dt) {
      dt = Math.min(0.05, dt)
      const base = h.live('time') // the planets run at the modulated rate
      for (let k = 0; k < N; k++) { ph[k] += base * Math.pow(h.get('r' + (k + 1)), -1.5) * dt; ph[k] -= Math.floor(ph[k]) } // local sim between frames
      draw()
    }
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      // the void: a glass disc with a faint horizon
      const disc = g.createRadialGradient(cx - 40, cy - 60, 10, cx, cy, R + 8)
      disc.addColorStop(0, '#1b2233f0'); disc.addColorStop(0.7, '#0a0d16f2'); disc.addColorStop(1, '#05070cf5')
      g.fillStyle = disc; g.beginPath(); g.arc(cx, cy, R + 8, 0, 6.2832); g.fill()
      if (art) {
        g.save(); g.beginPath(); g.arc(cx, cy, R + 8, 0, 6.2832); g.clip()
        const s = (2 * R + 16) / Math.min(art.width, art.height * 0.66)
        g.globalAlpha = 0.55; g.drawImage(art, cx - art.width * s / 2, cy - art.height * s * 0.5, art.width * s, art.height * s)
        g.globalAlpha = 1; const veil = g.createRadialGradient(cx, cy, 10, cx, cy, R + 8); veil.addColorStop(0, '#05070cd0'); veil.addColorStop(0.75, '#05070c80'); veil.addColorStop(1, '#05070c30')
        g.fillStyle = veil; g.fillRect(cx - R - 8, cy - R - 8, 2 * R + 16, 2 * R + 16); g.restore()
      }
      g.strokeStyle = '#ffffff22'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R + 8, 0, 6.2832); g.stroke()
      g.strokeStyle = '#ffb86b' + (flash > 0.05 ? Math.round(40 + flash * 180).toString(16).padStart(2, '0') : '18'); g.lineWidth = 2 + flash * 6
      g.beginPath(); g.arc(cx, cy, R + 8, 0, 6.2832); g.stroke()
      flash *= 0.94
      // orbits
      for (let k = 0; k < N; k++) {
        const r = h.get('r' + (k + 1)) * (R - 18)
        g.setLineDash([2, 5]); g.strokeStyle = drag === k ? '#ffb86baa' : '#8fe9ff30'; g.lineWidth = 1
        g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.stroke(); g.setLineDash([])
      }
      // sun
      const sun = g.createRadialGradient(cx - 5, cy - 6, 1, cx, cy, 22)
      sun.addColorStop(0, '#fff'); sun.addColorStop(0.25, '#ffe0b0'); sun.addColorStop(0.6, '#ffb86b'); sun.addColorStop(1, '#ff7a1a00')
      g.fillStyle = sun; g.beginPath(); g.arc(cx, cy, 22, 0, 6.2832); g.fill()
      // centre of mass
      let mx = 0, my = 0, mr = 0
      for (let k = 0; k < N; k++) { const r = h.get('r' + (k + 1)); const [x, y] = pos(k); mx += (x - cx) * r; my += (y - cy) * r; mr += r }
      g.strokeStyle = '#ffffff55'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + mx / mr, cy + my / mr); g.stroke()
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + mx / mr, cy + my / mr, 2.5, 0, 6.2832); g.fill()
      // planets: glass orbs with trails
      const hues = ['#8fe9ff', '#b48cff', '#ff7aa0', '#a6e22e']
      for (let k = 0; k < N; k++) {
        const [x, y] = pos(k), t = trails[k]
        t.push([x, y]); if (t.length > 24) t.shift()
        for (let j = 1; j < t.length; j++) { g.strokeStyle = hues[k] + Math.round(j / t.length * 120).toString(16).padStart(2, '0'); g.lineWidth = 2; g.beginPath(); g.moveTo(t[j - 1][0], t[j - 1][1]); g.lineTo(t[j][0], t[j][1]); g.stroke() }
        const orb = g.createRadialGradient(x - 2.5, y - 3, 0.5, x, y, 9)
        orb.addColorStop(0, '#fff'); orb.addColorStop(0.35, hues[k]); orb.addColorStop(1, '#05070c')
        g.fillStyle = orb; g.beginPath(); g.arc(x, y, drag === k ? 10 : 8, 0, 6.2832); g.fill()
        g.fillStyle = '#ffffffaa'; g.font = '7px Silkscreen, monospace'; g.fillText(['I', 'II', 'III', 'IV'][k], x + 11, y + 3)
      }
      // the conjunction window, under the rim at the top (its readout control)
      g.fillStyle = winHot ? '#ffb86b' : '#ffffff66'; g.font = '7px Silkscreen, monospace'; g.textAlign = 'center'
      g.fillText(\`CONJUNCTION \${(h.get('window') * 360).toFixed(1)}°\`, cx, cy - R + 14)
      // microtype
      g.fillStyle = '#ffb86bcc'; g.font = '11px Michroma, sans-serif'; g.textAlign = 'center'; g.fillText('O R R E R Y', cx, cy + R + 34)
      g.fillStyle = '#ffffff66'; g.font = '7px Silkscreen, monospace'
      g.fillText(\`KEPLER III · T² ∝ r³ · \${h.get('time').toFixed(2)} HZ\`, cx, cy + R + 48)
      g.textAlign = 'start'
    }

    // gestures: grab a planet to move its orbit; grab the sun to scale time (vertical)
    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const planetAt = (x, y) => { let best = -1, bd = 16; for (let k = 0; k < N; k++) { const [px, py] = pos(k); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = k } } return best }
    // the sun is the TIME control on the rack's contract (vertical drag, ⇧/⌘ fine, wheel after a rest, dbl, right-click)
    h.control(cv, 'time', { hit: (x, y) => Math.hypot(x - cx, y - cy) < 24 && planetAt(x, y) < 0 })
    // each planet also takes the wheel and a typed orbit (right-click), its drag unchanged; the CONJUNCTION line under the
    // title is the window's readout control on the rack's contract (drag up/down, wheel, double-click, right-click)
    for (let k = 0; k < N; k++) h.control(cv, 'r' + (k + 1), { drag: false, dbl: false, hit: (x, y) => planetAt(x, y) === k })
    h.control(cv, 'window', { readout: true, hit: (x, y) => Math.abs(x - cx) < 50 && y > cy - R + 6 && y < cy - R + 17 && planetAt(x, y) < 0, active: on => { winHot = on } })
    // planets: drag a body in or out to set its orbit; the radius follows the pointer's motion (⇧ ×0.1, ⌘ ×0.01, no jump)
    cv.addEventListener('pointerdown', e => {
      if (e.button) return
      const [x, y] = local(e), best = planetAt(x, y)
      if (best < 0) return // let the board drag the module
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch { /* synthetic events */ }
      drag = best
      const id = 'r' + (drag + 1), p = h.param(id)
      let d0 = Math.hypot(x - cx, y - cy), r = h.get(id)
      const move = ev => {
        const [mx, my] = local(ev), d = Math.hypot(mx - cx, my - cy), f = ev.metaKey || ev.ctrlKey ? 0.01 : ev.shiftKey ? 0.1 : 1
        r = Math.min(p.max, Math.max(p.min, r + (d - d0) / (R - 18) * f)); d0 = d
        h.set(id, r)
      }
      const up = () => {
        cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up)
        h.set(id, h.get(id), true)
        drag = -1
      }
      cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    })
    cv.addEventListener('dblclick', e => { const [x, y] = local(e), k = planetAt(x, y); if (k < 0) return; e.stopPropagation(); h.set('r' + (k + 1), h.param('r' + (k + 1)).default, true) })
    cv.addEventListener('pointermove', e => { const [x, y] = local(e); cv.style.cursor = Math.hypot(x - cx, y - cy) < 24 || [0, 1, 2, 3].some(k => { const [px, py] = pos(k); return Math.hypot(px - x, py - y) < 16 }) ? 'grab' : 'default' })

    const stop = h.tick(frame, 30)
    return { destroy() { stop() } }
  },
}
`;export{t as default};
