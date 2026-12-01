const n=`export default {
  id: 'atten',
  art: '/skins/atten.webp',
  name: 'ATTEN',
  category: 'utility',
  hp: 7,
  poly: true,
  version: '1.0.0',
  author: 'hronir',
  material: 'platinum',
  accent: '#3d5afe',
  chrome: 'none',
  height: 400,
  description: 'Quad attenuverter: knob scales each channel by −1..+1 (centre is zero, left inverts). Unpatched inputs read 0.',

  inputs: [
    { id: 'in1', name: 'IN 1' },
    { id: 'in2', name: 'IN 2' },
    { id: 'in3', name: 'IN 3' },
    { id: 'in4', name: 'IN 4' },
  ],
  outputs: [
    { id: 'out1', name: 'OUT 1' },
    { id: 'out2', name: 'OUT 2' },
    { id: 'out3', name: 'OUT 3' },
    { id: 'out4', name: 'OUT 4' },
  ],
  params: [
    { id: 'g1', name: 'G1', min: -1, max: 1, default: 1 },
    { id: 'g2', name: 'G2', min: -1, max: 1, default: 1 },
    { id: 'g3', name: 'G3', min: -1, max: 1, default: 1 },
    { id: 'g4', name: 'G4', min: -1, max: 1, default: 1 },
  ],

  init() { return {} },

  tick(i, o, p) {
    o[0] = i[0] * p[0]
    o[1] = i[1] * p[1]
    o[2] = i[2] * p[2]
    o[3] = i[3] * p[3]
  },

  looks: { svga: {
    chrome: 'none', height: 400, accent: '#3d5afe',
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'ATV' })
      const s = k.screen(8, 30, 124, 174) // 60 × 85 logical: one bipolar bar per channel, top to bottom like the jack rows
      const lcd = k.readout(8, 210, 124, 'CHANNEL 1')
      k.bay(6, 246, 128, 148)
      for (let n = 1; n <= 4; n++) {
        const y = 264 + (n - 1) * 36
        k.jackRow([['in' + n, 'in'], ['out' + n, 'out']], 6, y, 128)
        k.label(56, y - 5, n + ' ►', { size: 10, w: 28, align: 'center' })
      }

      const ids = ['g1', 'g2', 'g3', 'g4'], ROW = 21, ZX = 30, SEG = 9, SPAN = SEG * 3 + 1, OFF = '#18223f' // 9 segments each way: right = pass, left = invert
      const sg = v => (v < 0 ? '-' : '+') + Math.abs(v).toFixed(2)
      const db = v => (v = Math.abs(v)) < 0.0005 ? 'MUTE' : (20 * Math.log10(v)).toFixed(1) + ' DB'
      const hit = y => clamp(Math.floor((y - 1) / ROW), 0, 3)
      const at = x => clamp((x - ZX - 0.5) / SPAN, -1, 1)
      let sel = 0, drag = -1, x0 = 0, v0 = 0
      s.on({
        cursor: 'ew-resize', fine: true, // ⇧ ×0.1 / ⌘ ×0.01 while nudging
        down(x, y, e) {
          drag = sel = hit(y); x0 = x
          if (e.shiftKey) v0 = h.get(ids[sel]); else { v0 = at(x); h.set(ids[sel], v0) } // press = put the bar there; ⇧ = nudge
        },
        move(x, y, e) { if (drag >= 0) h.set(ids[drag], clamp(v0 + (x - x0) / SPAN, -1, 1)) },
        up() { if (drag >= 0) h.set(ids[drag], h.get(ids[drag]), true); drag = -1 },
        dbl(x, y) { sel = hit(y); h.set(ids[sel], 0, true) }, // centre = zero
      })
      // each channel's printed gain (right of its caption) is a readout control on the rack's contract (drag up/down,
      // wheel, double-click, right-click to type)
      ids.forEach((id, i) => h.control(s.canvas, id, { readout: true, active: on => { if (on) sel = i },
        hit: (x, y) => { x /= s.scale; y /= s.scale; const top = 1 + i * ROW; return y >= top - 1 && y < top + 7 && x >= s.w - 24 } }))

      k.tick(() => {
        s.clear(P.void)
        s.dither(0, 0, s.w, s.h, P.a0, 0.25)
        for (let i = 0; i < 4; i++) {
          const top = 1 + i * ROW, by = top + 9, v = h.get(ids[i]), hot = drag === i, neg = v < 0, n = R(Math.abs(v) * SEG), sc = sel === i
          // caption: channel, polarity, gain
          if (sc) s.rect(0, top, 7, 7, P.gold)
          s.text(2, top + 1, String(i + 1), sc ? P.black : P.ink)
          if (neg) s.text(10, top + 1, 'INV', P.a3)
          const vt = sg(v); s.text(s.w - 1 - s.textW(vt), top + 1, vt, hot ? P.gold : neg ? P.a3 : P.ink)
          // the bar: lit from the centre line out to the gain
          for (let j = 0; j < SEG; j++) {
            const xr = ZX + 2 + 3 * j, xl = ZX - 3 - 3 * j
            if (!neg && j < n) { s.rect(xr, by, 2, 7, P.a2); s.rect(xr, by, 2, 1, P.a3) } else s.rect(xr, by, 2, 7, OFF)
            if (neg && j < n) { s.rect(xl, by, 2, 7, P.a1); s.dither(xl, by, 2, 7, P.ink, 0.5) } else s.rect(xl, by, 2, 7, OFF)
          }
          s.rect(ZX, by - 1, 1, 9, P.dim)
          for (const q of [-1, -0.5, 0.5, 1]) s.px(ZX + R(q * SPAN), by + 8, P.dim)
          // the handle: a gold bar with ears at the exact gain
          const hx = ZX + R(v * SPAN)
          s.rect(hx, by - 2, 1, 11, P.gold); s.rect(hx - 1, by - 2, 3, 2, P.gold); s.rect(hx - 1, by + 7, 3, 2, P.gold)
          if (hot) s.rect(hx + 1, by, 1, 7, P.white)
          if (i) for (let x = 0; x < s.w; x += 2) s.px(x, top - 1, P.a1)
        }
        const v = h.get(ids[sel])
        lcd.el.querySelector('i').textContent = 'CHANNEL ' + (sel + 1) + (v < 0 ? ' · INVERT' : '')
        lcd.set('X' + sg(v) + '  ' + db(v))
        k.status(sg(v))
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, A = h.accent

    const panel = document.createElement('div')
    Object.assign(panel.style, {
      position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px',
      background: 'linear-gradient(180deg, #d8dade 0%, #a8acb4 60%, #78787f 100%)',
      borderRadius: '14px',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -2px 4px rgba(0,0,0,0.3)',
      overflow: 'hidden',
    })
    // skin artwork (glif series) under a veil that keeps the controls legible
    if (h.art) panel.style.background = \`radial-gradient(120% 80% at 50% 45%, rgba(216,218,222,0.86) 0%, rgba(216,218,222,0.62) 60%, rgba(216,218,222,0.3) 100%), url("\${h.art}") center / cover, \` + panel.style.background
    root.appendChild(panel)

    const nm = document.createElement('div')
    nm.textContent = 'ATTEN'
    Object.assign(nm.style, {
      position: 'absolute', left: '0', right: '0', top: '14px',
      textAlign: 'center',
      fontFamily: 'Michroma, sans-serif',
      fontSize: '9px', letterSpacing: '0.35em',
      color: '#1a1c20', textShadow: '0 1px 0 rgba(255,255,255,0.5)',
      pointerEvents: 'none',
    })
    panel.appendChild(nm)

    const sub = document.createElement('div')
    sub.textContent = 'UT·ATV ▸ QUAD ATTENUVERTER'
    Object.assign(sub.style, {
      position: 'absolute', left: '0', right: '0', top: '28px',
      textAlign: 'center',
      fontFamily: 'Silkscreen, monospace',
      fontSize: '6px', letterSpacing: '0.08em',
      color: '#1a1c20aa',
      pointerEvents: 'none',
    })
    panel.appendChild(sub)

    const ROW_H = 72
    const ROW_TOP = 52
    const KNOB_X = 28, KNOB_SZ = 36
    const IN_X = 72, OUT_X = 112

    const dpr = Math.min(3, devicePixelRatio || 1)
    const cv = document.createElement('canvas')
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
    Object.assign(cv.style, {
      position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px',
      touchAction: 'none', pointerEvents: 'auto',
    })
    panel.appendChild(cv)
    const g = cv.getContext('2d')

    const place = (id, dir, x, y) => {
      const j = h.jack(id, dir); if (!j) return
      panel.appendChild(j)
      j.style.position = 'absolute'
      j.style.left = x + 'px'
      j.style.top = y + 'px'
    }

    const knobs = []
    for (let ch = 0; ch < 4; ch++) {
      const cy = ROW_TOP + ROW_H * ch + 24
      knobs.push({ ch, cx: KNOB_X, cy, id: 'g' + (ch + 1) })
      place('in' + (ch + 1), 'in', IN_X - 14, cy - 14)
      place('out' + (ch + 1), 'out', OUT_X - 14, cy - 14)
    }

    // each knob is one param on the rack's control contract (drag 200 px, ⇧/⌘ fine, double-click = default, wheel after a rest, right-click to type)
    let active = null
    for (const k of knobs) h.control(cv, k.id, {
      hit: (x, y) => Math.hypot(x - k.cx, y - k.cy) < KNOB_SZ / 2 + 4,
      active: on => { active = on ? k : null; draw() }, change: () => draw(),
    })

    // nothing here moves on its own: redraw only when a value changes
    const draw = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)

      for (let ch = 0; ch < 4; ch++) {
        const k = knobs[ch]
        const v = h.get(k.id)

        g.fillStyle = '#00000012'
        g.beginPath(); g.roundRect(8, ROW_TOP + ROW_H * ch + 4, W - 16, ROW_H - 8, 8); g.fill()

        const r = KNOB_SZ / 2
        const kg = g.createRadialGradient(k.cx - 5, k.cy - 5, 2, k.cx, k.cy, r)
        kg.addColorStop(0, '#ffffff')
        kg.addColorStop(0.4, '#d8dade')
        kg.addColorStop(1, '#484c54')
        g.fillStyle = kg
        g.beginPath(); g.arc(k.cx, k.cy, r, 0, Math.PI * 2); g.fill()
        g.strokeStyle = '#20232a'; g.lineWidth = 1
        g.beginPath(); g.arc(k.cx, k.cy, r, 0, Math.PI * 2); g.stroke()

        g.strokeStyle = '#00000080'; g.lineWidth = 1
        g.beginPath(); g.moveTo(k.cx, k.cy - r - 3); g.lineTo(k.cx, k.cy - r - 7); g.stroke()

        const ang = -Math.PI / 2 + v * Math.PI * 0.75
        const ix = k.cx + Math.cos(ang) * (r - 4)
        const iy = k.cy + Math.sin(ang) * (r - 4)
        g.strokeStyle = v < 0 ? '#ff3f6c' : A
        g.lineWidth = 2.5
        g.lineCap = 'round'
        g.shadowColor = v < 0 ? '#ff3f6c' : A
        g.shadowBlur = 6
        g.beginPath(); g.moveTo(k.cx, k.cy); g.lineTo(ix, iy); g.stroke()
        g.shadowBlur = 0
        g.lineCap = 'butt'

        g.font = 'bold 9px Michroma, sans-serif'; g.textAlign = 'center'
        g.fillStyle = '#1a1c20'
        g.fillText(String(ch + 1), k.cx, k.cy + r + 10)

        g.strokeStyle = '#1a1c2066'
        g.lineWidth = 1
        const ax = (IN_X + OUT_X) / 2 + 4, ay = k.cy
        g.beginPath(); g.moveTo(ax - 5, ay); g.lineTo(ax + 5, ay); g.stroke()
        g.beginPath(); g.moveTo(ax + 2, ay - 3); g.lineTo(ax + 5, ay); g.lineTo(ax + 2, ay + 3); g.stroke()

        g.font = '12px VT323, monospace'; g.textAlign = 'center' // 9 px VT323 was unreadable
        g.fillStyle = active && active.ch === ch ? A : '#1a1c20aa'
        const s = (v >= 0 ? '+' : '') + v.toFixed(2)
        g.fillText(s, k.cx, k.cy + r + 22)
      }
    }
    draw()
    h.on('param', () => draw())
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw())

    return { destroy() {} }
  },
}`;export{n as default};
