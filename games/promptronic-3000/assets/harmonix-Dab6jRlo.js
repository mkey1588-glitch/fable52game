const n=`// HARMONIX — eight-harmonic additive oscillator in the Verbos tradition. A column of faders per partial, each with its
// own CV, plus a strip of jacks underneath. Four outputs: the full stack, the fundamental alone, the odd bank, the even
// bank. No pretence of being hardware — a glass slab, tangerine LEDs, the harmonic ladder drawn under the faders.

const PALE = '#ffd9b8'

export default {
  id: 'harmonix',
  name: 'HARMONIX',
  category: 'source',
  hp: 20,
  chrome: 'none',
  height: 400,
  poly: true,
  version: '1.0.0',
  author: 'hronir',
  material: 'tangerine',
  accent: '#ff7a1a',
  description: 'Eight sinusoidal partials, each with a fader and a CV input. Outputs ALL, FUND, ODD, EVEN. Drag a fader with Shift for fine, double-click to reset. A row of harmonic shortcuts under the stack: SAW, SQR, TRI, OCT, 5TH, RESET.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'c1', name: '1', kind: 'cv' },
    { id: 'c2', name: '2', kind: 'cv' },
    { id: 'c3', name: '3', kind: 'cv' },
    { id: 'c4', name: '4', kind: 'cv' },
    { id: 'c5', name: '5', kind: 'cv' },
    { id: 'c6', name: '6', kind: 'cv' },
    { id: 'c7', name: '7', kind: 'cv' },
    { id: 'c8', name: '8', kind: 'cv' },
  ],
  outputs: [
    { id: 'all', name: 'ALL' },
    { id: 'fund', name: 'FUND' },
    { id: 'odd', name: 'ODD' },
    { id: 'even', name: 'EVEN' },
  ],
  params: [
    { id: 'pitch', name: 'PITCH', min: -4, max: 4, default: -2, unit: 'oct', size: 'l' },
    { id: 'h1', name: '1', min: 0, max: 1, default: 1, widget: 'fader' },
    { id: 'h2', name: '2', min: 0, max: 1, default: 0, widget: 'fader' },
    { id: 'h3', name: '3', min: 0, max: 1, default: 0, widget: 'fader' },
    { id: 'h4', name: '4', min: 0, max: 1, default: 0, widget: 'fader' },
    { id: 'h5', name: '5', min: 0, max: 1, default: 0, widget: 'fader' },
    { id: 'h6', name: '6', min: 0, max: 1, default: 0, widget: 'fader' },
    { id: 'h7', name: '7', min: 0, max: 1, default: 0, widget: 'fader' },
    { id: 'h8', name: '8', min: 0, max: 1, default: 0, widget: 'fader' },
  ],
  publish: ['levels'],

  init(sr) {
    return { sr, ph: new Float64Array(8), levels: new Float32Array(8), cnt: 0 }
  },

  tick(i, o, p, s) {
    const f0 = 261.6256 * Math.pow(2, p[0] + i[0])
    const inv = 1 / s.sr
    const nyq = s.sr * 0.48
    let all = 0, fund = 0, odd = 0, even = 0, sumAmp = 0
    for (let k = 0; k < 8; k++) {
      const n = k + 1, f = f0 * n
      let amp = p[1 + k] + i[1 + k] * 0.1
      amp = amp < 0 ? 0 : amp > 1.5 ? 1.5 : amp
      sumAmp += amp
      if (f < nyq && amp > 1e-5) {
        const v = amp * Math.sin(6.283185307179586 * s.ph[k])
        all += v
        if (n === 1) fund = v
        if (n & 1) odd += v
        else even += v
        let np = s.ph[k] + f * inv
        np -= Math.floor(np)
        s.ph[k] = np
      }
    }
    // publish levels at ~30 Hz for the UI meter
    if (--s.cnt <= 0) {
      s.cnt = 1600
      for (let k = 0; k < 8; k++) {
        const a = p[1 + k] + i[1 + k] * 0.1
        s.levels[k] = a < 0 ? 0 : a > 1.5 ? 1.5 : a
      }
    }
    const norm = 5 / (sumAmp > 0.3 ? sumAmp : 0.3)
    o[0] = all * norm
    o[1] = fund * 5
    o[2] = odd * 1.6
    o[3] = even * 1.6
  },

  ui(root, h) {
    const W = h.width, H = h.height, ac = h.accent, LIT = PALE
    const dpr = Math.min(3, window.devicePixelRatio || 1)
    const TAU = Math.PI * 2
    const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v
    const A = (hex, a) => hex.slice(0, 7) + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0')
    const noteStr = oct => { const n = 60 + oct * 12, m = Math.round(n); const nn = NOTE[(m % 12 + 12) % 12] + (Math.floor(m / 12) - 1); const c = Math.round((n - m) * 100); return c ? \`\${nn} \${c > 0 ? '+' : ''}\${c}¢\` : nn }
    const hz = f => f >= 1000 ? (f / 1000).toFixed(2) + ' kHz' : f.toFixed(f < 100 ? 1 : 0) + ' Hz'

    const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); return c }
    const cv = mk(), bgc = mk()
    Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d'), bgg = bgc.getContext('2d')

    // --- geometry --------------------------------------------------------------
    // 8 fader columns
    const COL_X0 = 72, COL_W = 32  // left edge of column 0, column width
    const colCx = k => COL_X0 + COL_W * (k + 0.5)
    // fader well
    const FY = 56, FH = 188          // fader well top, height
    const FTOP = FY + 10, FBOT = FY + FH - 10
    const faderY = v => FBOT - v * (FBOT - FTOP)
    // CV jack row under faders
    const CV_Y = 266
    // bottom output bay
    const OUT_Y = 320
    // left pitch cluster
    const PITCH_CX = 36, PITCH_CY = 150

    // --- gesture state ---------------------------------------------------------
    const touched = new Set()
    const touch = (id, v) => { h.set(id, v); touched.add(id) }
    const commit = () => { for (const id of touched) h.set(id, h.get(id), true); touched.clear() }
    const zones = []
    const st = { active: null, hover: null, tip: { text: '', x: 0, y: 0, life: 0 } }
    const say = (text, x, y) => { st.tip.text = text; st.tip.x = x; st.tip.y = y; st.tip.life = 1 }

    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const find = (x, y) => { for (const z of zones) if (z.hit(x, y)) return z; return null }
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), z = find(x, y); if (!z) return
      e.stopPropagation(); e.preventDefault()
      try { cv.setPointerCapture(e.pointerId) } catch {}
      st.active = z.start(x, y, e) || {}; st.active.zone = z
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (st.active) { e.stopPropagation(); st.active.move && st.active.move(x, y, e); return }
      st.hover = find(x, y); cv.style.cursor = st.hover ? st.hover.cursor || 'pointer' : 'default'
    })
    const up = e => {
      if (!st.active) return
      e.stopPropagation()
      st.active.end && st.active.end()
      st.active = null; commit()
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    cv.addEventListener('pointerleave', () => { if (!st.active) st.hover = null })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), z = find(x, y); if (!z || !z.reset) return
      e.stopPropagation()
      for (const id of z.reset) h.set(id, h.param(id).default, true)
      say('DEFAULT', x, y - 16)
    })
    const isOn = z => st.active ? st.active.zone === z : st.hover === z

    // --- jacks: place by code --------------------------------------------------
    const placeJack = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    placeJack('voct', 'in', 22, CV_Y)
    for (let k = 0; k < 8; k++) placeJack('c' + (k + 1), 'in', colCx(k) - 16, CV_Y)
    ;['all', 'fund', 'odd', 'even'].forEach((id, i) => placeJack(id, 'out', 32 + i * 92, OUT_Y + 10))

    // --- fader zones -----------------------------------------------------------
    for (let k = 0; k < 8; k++) {
      const id = 'h' + (k + 1), cx = colCx(k)
      const z = {
        cursor: 'ns-resize',
        reset: [id],
        hit(x, y) { return Math.abs(x - cx) < COL_W / 2 - 1 && y > FY && y < FY + FH },
        start(x, y, e) {
          // jump directly on first click
          const v = clamp((FBOT - y) / (FBOT - FTOP), 0, 1)
          touch(id, v)
          say(id.toUpperCase() + ' ' + v.toFixed(2), cx, y - 12)
          return { move: (qx, qy, ev) => {
            const v = clamp((FBOT - qy) / (FBOT - FTOP), 0, 1)
            touch(id, v)
            say(\`H\${k + 1} · \${v.toFixed(2)}\`, cx, qy - 12)
          } }
        },
      }
      zones.push(z)
    }

    // --- pitch wheel (vertical drag) -------------------------------------------
    const pitchZ = {
      cursor: 'ns-resize', reset: ['pitch'],
      hit(x, y) { return Math.hypot(x - PITCH_CX, y - PITCH_CY) < 26 },
      start(x, y) { const v0 = h.get('pitch'); return { move(qx, qy, e) {
        const s = e.shiftKey ? 0.004 : 0.02
        let v = clamp(v0 - (qy - y) * s, -4, 4)
        if (!e.shiftKey) { const s12 = v * 12; const r = Math.round(s12); if (Math.abs(s12 - r) < 0.12) v = r / 12 }
        touch('pitch', v)
        say(noteStr(v), qx + 24, qy)
      } } },
    }
    zones.push(pitchZ)

    // --- preset buttons --------------------------------------------------------
    const presets = [
      { id: 'saw', name: 'SAW', set: () => { for (let k = 0; k < 8; k++) h.set('h' + (k + 1), 1 / (k + 1), true) } },
      { id: 'sqr', name: 'SQR', set: () => { for (let k = 0; k < 8; k++) h.set('h' + (k + 1), (k & 1) ? 0 : 1 / (k + 1), true) } },
      { id: 'tri', name: 'TRI', set: () => { for (let k = 0; k < 8; k++) h.set('h' + (k + 1), (k & 1) ? 0 : 1 / ((k + 1) * (k + 1)), true) } },
      { id: 'oct', name: 'OCT', set: () => { for (let k = 0; k < 8; k++) h.set('h' + (k + 1), [1, 2, 4, 8].includes(k + 1) ? 1 - (k / 10) : 0, true) } },
      { id: '5th', name: '5TH', set: () => { for (let k = 0; k < 8; k++) h.set('h' + (k + 1), [1, 3, 6].includes(k + 1) ? 0.8 : 0, true) } },
      { id: 'clr', name: '○', set: () => { for (let k = 0; k < 8; k++) h.set('h' + (k + 1), k === 0 ? 1 : 0, true) } },
    ]
    const PBY = 282, PBW = 44, PBH = 16, PBX0 = 68, PBGAP = 4
    presets.forEach((pr, i) => {
      const x = PBX0 + i * (PBW + PBGAP)
      const z = {
        cursor: 'pointer',
        hit(qx, qy) { return qx > x && qx < x + PBW && qy > PBY && qy < PBY + PBH },
        start() { pr.set(); say(pr.name, x + PBW / 2, PBY - 6); return {} },
      }
      pr._z = z; pr._x = x
      zones.push(z)
    })

    // --- level meters from DSP -------------------------------------------------
    const lvl = new Float32Array(8), lvlTarget = new Float32Array(8)
    h.on('frame', d => {
      if (d.levels && d.levels.length) for (let k = 0; k < 8; k++) lvlTarget[k] = d.levels[k] || 0
    })

    // --- drawing helpers -------------------------------------------------------
    const rr = (c, x, y, w, hh, r) => { c.beginPath(); c.roundRect(x, y, w, hh, r) }

    function bg(c) {
      c.clearRect(0, 0, W, H)
      // panel body — warm translucent tangerine glass
      rr(c, 0.5, 0.5, W - 1, H - 1, 16)
      const lg = c.createLinearGradient(0, 0, 0, H)
      lg.addColorStop(0, '#ff9a4af0')
      lg.addColorStop(0.35, '#e26a12ea')
      lg.addColorStop(0.75, '#8a3a08ea')
      lg.addColorStop(1, '#2a1004f2')
      c.fillStyle = lg; c.fill()
      // scanline ribbing
      c.save(); rr(c, 2, 2, W - 4, H - 4, 14); c.clip()
      c.fillStyle = '#ffffff09'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1)
      // bloom
      const bl = c.createRadialGradient(W * 0.2, -40, 4, W * 0.2, -40, W * 1.1)
      bl.addColorStop(0, '#fff4e088'); bl.addColorStop(0.5, '#ffd4a022'); bl.addColorStop(1, '#ffd4a000')
      c.fillStyle = bl; c.fillRect(0, 0, W, H)
      // top specular
      const sp = c.createLinearGradient(0, 0, 0, 44); sp.addColorStop(0, '#ffffff1e'); sp.addColorStop(1, '#ffffff00')
      c.fillStyle = sp; c.fillRect(0, 0, W, 44)
      c.restore()
      // panel borders
      rr(c, 0.5, 0.5, W - 1, H - 1, 16); c.strokeStyle = '#ffffff30'; c.lineWidth = 1; c.stroke()
      rr(c, 2, 2, W - 4, H - 4, 14.5); c.strokeStyle = A(ac, 0.3); c.stroke()

      // name
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'
      c.fillStyle = '#fff4e6'; c.font = '13px Michroma, sans-serif'; c.letterSpacing = '5px'
      c.shadowColor = A(ac, 0.75); c.shadowBlur = 10; c.fillText('HARMONIX', 14, 26); c.shadowBlur = 0
      c.letterSpacing = '1px'; c.font = '6px Silkscreen, monospace'; c.fillStyle = A(LIT, 0.85)
      c.fillText('OSC·Ø8 ▸ EIGHT-PARTIAL ADDITIVE', 14, 37)
      c.letterSpacing = '0px'

      // --- fader well ------------------------------------------------------------
      rr(c, 60, FY - 6, W - 72, FH + 12, 10)
      const wl = c.createLinearGradient(0, FY, 0, FY + FH)
      wl.addColorStop(0, '#11080399'); wl.addColorStop(1, '#0a04029e')
      c.fillStyle = wl; c.fill()
      c.strokeStyle = '#ffffff18'; c.stroke()
      // inner inset
      rr(c, 62, FY - 4, W - 76, FH + 8, 8); c.strokeStyle = '#00000080'; c.stroke()

      // horizontal dB-ish gridlines
      c.strokeStyle = '#ffffff10'; c.lineWidth = 1
      for (let t = 0; t <= 1.0001; t += 0.25) {
        const y = Math.round(faderY(t)) + 0.5
        c.beginPath(); c.moveTo(66, y); c.lineTo(W - 16, y); c.stroke()
        c.fillStyle = '#ffffff40'; c.font = '5px Silkscreen, monospace'; c.textAlign = 'right'
        c.fillText(t === 1 ? '0dB' : t === 0 ? '-∞' : Math.round(20 * Math.log10(t < 0.001 ? 0.001 : t)) + '', 60, y + 2)
      }

      // vertical column separators
      for (let k = 0; k <= 8; k++) {
        const x = COL_X0 + k * COL_W
        c.strokeStyle = k === 0 || k === 8 ? '#ffffff20' : '#ffffff0a'
        c.beginPath(); c.moveTo(x + 0.5, FY - 2); c.lineTo(x + 0.5, FY + FH + 2); c.stroke()
      }

      // harmonic number ladder under faders
      for (let k = 0; k < 8; k++) {
        const x = colCx(k), n = k + 1
        c.textAlign = 'center'
        c.font = '14px Syncopate, sans-serif'; c.letterSpacing = '0.1em'
        c.fillStyle = A(k & 1 ? ac : LIT, 0.9); c.fillText(String(n), x, FY - 10)
        c.letterSpacing = '0px'
        c.font = '5px Silkscreen, monospace'; c.fillStyle = A(LIT, 0.55); c.fillText(n === 1 ? 'f' : n + '·f', x, FY + FH + 14)
      }

      // --- pitch cluster ---------------------------------------------------------
      rr(c, 12, 56, 48, 196, 10); c.fillStyle = '#1a0e0888'; c.fill(); c.strokeStyle = '#ffffff18'; c.stroke()
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '7px Silkscreen, monospace'; c.letterSpacing = '2px'
      c.fillText('PITCH', 36, 70); c.letterSpacing = '0px'
      // deep well for the big knob
      rr(c, 18, 124, 36, 52, 6); c.fillStyle = '#0a0503'; c.fill(); c.strokeStyle = '#00000080'; c.stroke()

      // CV jack row backdrop
      rr(c, 12, CV_Y - 10, W - 24, 42, 10); c.fillStyle = '#0a04029c'; c.fill(); c.strokeStyle = '#ffffff12'; c.stroke()
      c.textAlign = 'left'; c.fillStyle = A(LIT, 0.7); c.font = '5px Silkscreen, monospace'; c.letterSpacing = '2px'
      c.fillText('CV · 1V = ±10%', 18, CV_Y + 28); c.letterSpacing = '0px'

      // preset tray
      rr(c, 62, PBY - 3, W - 76, PBH + 6, 7); c.fillStyle = '#1a0e0866'; c.fill(); c.strokeStyle = '#ffffff10'; c.stroke()
      c.font = '5px Silkscreen, monospace'; c.fillStyle = A(LIT, 0.7); c.letterSpacing = '1.5px'
      c.fillText('PRESETS', 66, PBY - 6); c.letterSpacing = '0px'

      // output bay
      rr(c, 12, OUT_Y, W - 24, 70, 10); c.fillStyle = '#0a04029c'; c.fill(); c.strokeStyle = A(ac, 0.3); c.stroke()
      c.textAlign = 'left'; c.fillStyle = A(ac, 0.9); c.font = '6px Silkscreen, monospace'; c.letterSpacing = '2.5px'
      c.fillText('OUT', 18, OUT_Y + 14); c.letterSpacing = '0px'

      // HRN serial microtype
      c.textAlign = 'right'; c.font = '5px Silkscreen, monospace'; c.fillStyle = A(LIT, 0.55); c.letterSpacing = '2px'
      c.fillText('HRN·OSC·Ø8', W - 14, H - 8); c.letterSpacing = '0px'
    }

    function drawPitchKnob(c, hot) {
      // glass orb
      const cx = 36, cy = 150, r = 20
      c.save()
      c.shadowColor = A(ac, hot ? 0.9 : 0.5); c.shadowBlur = hot ? 18 : 10
      c.fillStyle = '#000'; c.beginPath(); c.arc(cx, cy, r + 1, 0, TAU); c.fill()
      c.shadowBlur = 0
      const gr = c.createRadialGradient(cx - 6, cy - 7, 1, cx, cy, r)
      gr.addColorStop(0, '#fff6ea'); gr.addColorStop(0.3, '#ffae63'); gr.addColorStop(0.75, '#b8530f'); gr.addColorStop(1, '#2a1004')
      c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill()
      // bezel
      c.strokeStyle = '#000000aa'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r + 0.5, 0, TAU); c.stroke()
      c.strokeStyle = A(ac, 0.6); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, r - 1, 0, TAU); c.stroke()
      // indicator
      const v = h.get('pitch'), ang = -Math.PI * 0.75 + ((v + 4) / 8) * Math.PI * 1.5
      const dx = Math.cos(ang), dy = Math.sin(ang)
      c.strokeStyle = hot ? '#fff' : LIT; c.lineWidth = 2; c.shadowColor = ac; c.shadowBlur = hot ? 10 : 5
      c.beginPath(); c.moveTo(cx + dx * 4, cy + dy * 4); c.lineTo(cx + dx * (r - 3), cy + dy * (r - 3)); c.stroke()
      c.shadowBlur = 0
      // marks
      c.fillStyle = '#ffffff50'; c.font = '5px Silkscreen, monospace'; c.textAlign = 'center'
      for (const [m, lab] of [[-4, '-4'], [0, '0'], [4, '+4']]) {
        const a = -Math.PI * 0.75 + ((m + 4) / 8) * Math.PI * 1.5
        c.fillText(lab, cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6) + 2)
      }
      c.restore()
      // note readout
      c.textAlign = 'center'; c.font = '13px VT323, monospace'; c.fillStyle = hot ? '#fff' : LIT
      c.shadowColor = ac; c.shadowBlur = 6
      c.fillText(noteStr(v), 36, 196)
      c.shadowBlur = 0
      c.font = '5px Silkscreen, monospace'; c.fillStyle = A(LIT, 0.65); c.fillText(hz(261.6256 * Math.pow(2, v)), 36, 208)
    }

    function drawFader(c, k, hot) {
      const id = 'h' + (k + 1), v = h.get(id), x = colCx(k)
      const y = faderY(v)
      // track
      c.fillStyle = '#00000080'; c.fillRect(x - 2, FTOP - 2, 4, (FBOT - FTOP) + 4)
      c.strokeStyle = '#ffffff10'; c.strokeRect(x - 2, FTOP - 2, 4, (FBOT - FTOP) + 4)
      // lit portion
      const n = k + 1, col = n & 1 ? ac : LIT
      c.fillStyle = A(col, 0.75); c.fillRect(x - 1, y, 2, FBOT - y)
      // per-partial glowing bead
      c.shadowColor = col; c.shadowBlur = hot ? 12 : 5
      c.fillStyle = A(col, 0.3); c.fillRect(x - 10, y - 4, 20, 8)
      c.shadowBlur = 0
      // cap
      const cg = c.createLinearGradient(x - 11, y - 4, x - 11, y + 4)
      cg.addColorStop(0, '#fff8ec'); cg.addColorStop(0.45, hot ? '#ffcf9b' : '#e4a26a'); cg.addColorStop(0.55, '#7a3808'); cg.addColorStop(1, '#2a1004')
      c.fillStyle = cg
      c.beginPath(); c.roundRect(x - 11, y - 4, 22, 8, 2); c.fill()
      c.strokeStyle = '#00000088'; c.lineWidth = 1; c.stroke()
      // slit
      c.strokeStyle = A(col, 1); c.lineWidth = 1
      c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.stroke()

      // level meter: little orange rail beside track reflecting the DSP's actual amp (fader + CV)
      const meter = Math.min(1, lvl[k])
      const my = FBOT - meter * (FBOT - FTOP)
      c.fillStyle = A(col, 0.8)
      c.fillRect(x + 8, my, 2, FBOT - my)
      c.fillStyle = A(col, 0.3); c.fillRect(x + 8, FTOP, 2, FBOT - FTOP)

      // readout at bottom
      c.textAlign = 'center'; c.font = '6px Silkscreen, monospace'
      c.fillStyle = hot ? '#fff' : A(LIT, 0.75)
      c.fillText(v < 0.001 ? '—' : v.toFixed(2), x, FBOT + 24)
    }

    function drawPresets(c) {
      presets.forEach((pr) => {
        const hot = isOn(pr._z)
        rr(c, pr._x, PBY, PBW, PBH, 4)
        c.fillStyle = hot ? A(ac, 0.9) : '#1a0e08cc'; c.fill()
        c.strokeStyle = hot ? '#fff' : A(ac, 0.5); c.lineWidth = 1; c.stroke()
        c.textAlign = 'center'; c.font = '7px Silkscreen, monospace'; c.letterSpacing = '1.5px'
        c.fillStyle = hot ? '#2a1004' : LIT
        c.fillText(pr.name, pr._x + PBW / 2, PBY + 11)
        c.letterSpacing = '0px'
      })
    }

    function drawTip(c, dt) {
      if (st.active) st.tip.life = 1; else st.tip.life -= dt * 1.4
      if (st.tip.life <= 0 || !st.tip.text) return
      c.font = '13px VT323, monospace'
      const tw = c.measureText(st.tip.text).width + 12
      const x = clamp(st.tip.x - tw / 2, 4, W - tw - 4), y = clamp(st.tip.y - 10, 4, H - 24)
      c.globalAlpha = clamp(st.tip.life * 2, 0, 1)
      rr(c, x, y, tw, 16, 4); c.fillStyle = '#04070be6'; c.fill(); c.strokeStyle = A(ac, 0.9); c.lineWidth = 1; c.stroke()
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(st.tip.text, x + 6, y + 12)
      c.globalAlpha = 1
    }

    // --- build static background, loop ---------------------------------------
    bgg.setTransform(dpr, 0, 0, dpr, 0, 0); bg(bgg)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bgg.setTransform(dpr, 0, 0, dpr, 0, 0); bgg.clearRect(0, 0, W, H); bg(bgg) })

    let raf = 0, last = 0, dead = false
    function frame(now) {
      if (dead) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      // smooth meters
      for (let k = 0; k < 8; k++) lvl[k] += (lvlTarget[k] - lvl[k]) * Math.min(1, dt * 12)

      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bgc, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)

      drawPitchKnob(g, isOn(pitchZ))
      for (let k = 0; k < 8; k++) drawFader(g, k, isOn(zones[k]))
      drawPresets(g)

      // tiny resynthesis scope at top-right: one fundamental period
      const ox = W - 118, oy = 8, ow = 104, oh = 36
      rr(g, ox, oy, ow, oh, 6); g.fillStyle = '#0a04029c'; g.fill(); g.strokeStyle = A(ac, 0.4); g.stroke()
      let mx = 1e-6
      const samples = 72, buf = new Float32Array(samples)
      for (let j = 0; j < samples; j++) {
        let s = 0; const u = j / (samples - 1)
        for (let k = 0; k < 8; k++) s += h.get('h' + (k + 1)) * Math.sin(TAU * (k + 1) * u)
        buf[j] = s; if (Math.abs(s) > mx) mx = Math.abs(s)
      }
      g.strokeStyle = LIT; g.lineWidth = 1; g.shadowColor = ac; g.shadowBlur = 3; g.beginPath()
      for (let j = 0; j < samples; j++) {
        const x = ox + 2 + j / (samples - 1) * (ow - 4), y = oy + oh / 2 - buf[j] / mx * (oh / 2 - 3)
        j ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.stroke(); g.shadowBlur = 0
      g.fillStyle = A(LIT, 0.5); g.font = '5px Silkscreen, monospace'; g.textAlign = 'right'; g.letterSpacing = '1.5px'
      g.fillText('WAVE', ox + ow - 4, oy + 8); g.letterSpacing = '0px'

      drawTip(g, dt)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return { destroy() { dead = true; cancelAnimationFrame(raf) } }
  },
}
`;export{n as default};
