const n=`// LCD-64 — a four-track, sixteen-step Elektron-style sequencer. Each track has independent per-step
// trig and pitch; every track gets its own gate and pitch out. Pattern length is shared. Click a
// track tab to edit it: trigs are the big 2×8 LED button grid, pitches are the bars above them
// (drag up/down). Mute toggles per track. The LCD at top shows live playback position, pattern
// length and edit track. Classic amber-phosphor LCD on graphite, no knobs needed for operation.
const T = 4, S = 16
const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
const TRACKS = [1, 2, 3, 4]
const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

const DEFAULT_TRIGS = [
  [1,0,0,0, 1,0,0,1, 1,0,0,0, 1,0,1,0],
  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
  [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1],
  [0,0,1,0, 0,1,0,0, 0,0,1,0, 0,1,0,0],
]
const DEFAULT_PITCHES = [
  [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
  [7,7,7,7, 7,7,7,7, 7,7,7,7, 7,7,7,7],
  [12,12,12,12, 12,12,12,12, 12,12,12,12, 12,12,12,12],
  [0,0,3,0, 5,0,7,0, 10,0,12,0, 7,0,5,0],
]

const TRIG_COUNT = T * S
const PITCH_BASE = TRIG_COUNT
const MUTE_BASE = PITCH_BASE + TRIG_COUNT
const LEN_IDX = MUTE_BASE + T
const EDIT_IDX = LEN_IDX + 1
const GLEN_IDX = EDIT_IDX + 1

export default {
  id: 'lcd64',
  name: 'LCD-64',
  category: 'sequencing',
  hp: 22,
  height: 400,
  chrome: 'none',
  poly: false,
  version: '1.0.0',
  author: 'hronir',
  material: 'graphite',
  accent: '#ffb347',
  description: 'Four-track × sixteen-step Elektron-style LCD sequencer. Per-step trig + pitch per track, independent gate and pitch outs, shared pattern length, per-track mutes.',
  inputs: [
    { id: 'clock', name: 'CLK', kind: 'gate' },
    { id: 'reset', name: 'RST', kind: 'trig' },
  ],
  outputs: [
    { id: 'g1', name: 'G1', kind: 'gate' },
    { id: 'g2', name: 'G2', kind: 'gate' },
    { id: 'g3', name: 'G3', kind: 'gate' },
    { id: 'g4', name: 'G4', kind: 'gate' },
    { id: 'p1', name: 'P1', kind: 'pitch' },
    { id: 'p2', name: 'P2', kind: 'pitch' },
    { id: 'p3', name: 'P3', kind: 'pitch' },
    { id: 'p4', name: 'P4', kind: 'pitch' },
    { id: 'eoc', name: 'EOC', kind: 'trig' },
  ],
  params: [
    ...TRACKS.flatMap(t => STEPS.map(s => ({
      id: 't' + t + 's' + s, name: 'T' + t + '·' + s,
      min: 0, max: 1, default: DEFAULT_TRIGS[t - 1][s - 1], step: 1, widget: 'toggle',
    }))),
    ...TRACKS.flatMap(t => STEPS.map(s => ({
      id: 'p' + t + 's' + s, name: 'P' + t + '·' + s,
      min: -24, max: 24, default: DEFAULT_PITCHES[t - 1][s - 1], step: 1, unit: 'st',
    }))),
    ...TRACKS.map(t => ({ id: 'm' + t, name: 'MUTE' + t, min: 0, max: 1, default: 0, step: 1, widget: 'toggle' })),
    { id: 'len', name: 'LEN', min: 1, max: 16, default: 16, step: 1 },
    { id: 'edit', name: 'EDIT', min: 0, max: T - 1, default: 0, step: 1 },
    { id: 'glen', name: 'GATE', min: 0.05, max: 1, default: 0.5 },
  ],
  publish: ['step'],
  init(sr) {
    return {
      sr, step: -1, c: 0, r: 0, since: 1e9,
      lastStepSamples: Math.round(sr * 0.125),
      g1: 0, g2: 0, g3: 0, g4: 0,
      p1: 0, p2: 0, p3: 0, p4: 0,
      eoc: 0,
    }
  },
  tick(i, o, p, s) {
    const clk = i[0] > 1, rst = i[1] > 1
    const len_ = p[LEN_IDX] < 1 ? 1 : p[LEN_IDX] > 16 ? 16 : Math.round(p[LEN_IDX])
    const glen = p[GLEN_IDX]
    s.since++

    if (rst && !s.r) s.step = -1
    s.r = rst

    if (clk && !s.c) {
      if (s.step >= 0 && s.since < s.sr * 4) s.lastStepSamples = s.since < 100 ? 100 : s.since
      s.step = (s.step + 1) % len_
      s.since = 0
      if (s.step === 0) s.eoc = Math.round(s.sr * 0.002)
      const gl = Math.round(s.lastStepSamples * glen)
      const glHold = gl < 1 ? 1 : gl
      // track 1
      if (p[0 * S + s.step] > 0.5 && p[MUTE_BASE] < 0.5) {
        s.g1 = glHold; s.p1 = p[PITCH_BASE + 0 * S + s.step] / 12
      }
      // track 2
      if (p[1 * S + s.step] > 0.5 && p[MUTE_BASE + 1] < 0.5) {
        s.g2 = glHold; s.p2 = p[PITCH_BASE + 1 * S + s.step] / 12
      }
      // track 3
      if (p[2 * S + s.step] > 0.5 && p[MUTE_BASE + 2] < 0.5) {
        s.g3 = glHold; s.p3 = p[PITCH_BASE + 2 * S + s.step] / 12
      }
      // track 4
      if (p[3 * S + s.step] > 0.5 && p[MUTE_BASE + 3] < 0.5) {
        s.g4 = glHold; s.p4 = p[PITCH_BASE + 3 * S + s.step] / 12
      }
    }
    s.c = clk

    o[0] = s.g1 > 0 ? (s.g1--, 10) : 0
    o[1] = s.g2 > 0 ? (s.g2--, 10) : 0
    o[2] = s.g3 > 0 ? (s.g3--, 10) : 0
    o[3] = s.g4 > 0 ? (s.g4--, 10) : 0
    o[4] = s.p1
    o[5] = s.p2
    o[6] = s.p3
    o[7] = s.p4
    o[8] = s.eoc > 0 ? (s.eoc--, 10) : 0
  },

  ui(root, h) {
    const W = h.width, H = h.height
    const dpr = Math.max(1, devicePixelRatio || 1)
    const ACC = h.accent || '#ffb347'
    const LCD_BG0 = '#0a1a10'
    const LCD_BG1 = '#132617'
    const LCD_PHOS = '#9ef277'
    const LCD_HI = '#dfffb6'
    const LCD_DIM = '#4a7a3d'
    const LCD_RED = '#ff6a3c'

    const cv = document.createElement('canvas')
    cv.width = W * dpr; cv.height = H * dpr
    Object.assign(cv.style, {
      width: W + 'px', height: H + 'px',
      position: 'absolute', left: 0, top: 0, touchAction: 'none',
    })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    try {
      document.fonts.load('18px VT323')
      document.fonts.load('11px Michroma')
      document.fonts.load('8px Silkscreen')
    } catch {}

    // --- Layout
    const PAD = 10
    const HEADER_H = 36
    const LCD_X = PAD, LCD_Y = HEADER_H + 2, LCD_W = W - PAD * 2, LCD_H = 48
    const TAB_Y = LCD_Y + LCD_H + 8
    const TAB_H = 22
    const MUTE_PX = 32
    const TAB_AREA_W = LCD_W - T * (MUTE_PX + 2) - 6
    const TAB_W = Math.floor(TAB_AREA_W / T)
    const PITCH_Y = TAB_Y + TAB_H + 10
    const PITCH_H = 44
    const PITCH_X = LCD_X
    const PITCH_W = LCD_W
    const PITCH_BAR_W = (PITCH_W - 4) / S
    const GRID_Y = PITCH_Y + PITCH_H + 8
    const GRID_X = LCD_X
    const GRID_W = LCD_W
    const BTN_GAP = 2
    const BTN_W = (GRID_W - BTN_GAP * 7) / 8
    const BTN_H = 38
    const GRID_H = BTN_H * 2 + BTN_GAP + 10
    const JACK_Y = H - 40

    // --- Place jacks along the bottom
    const JACK_COUNT = 11 // clock + reset + 4 gates + 4 pitches + eoc
    const JACK_PAD = 8
    const JACK_GAP = (W - JACK_PAD * 2) / JACK_COUNT
    function place(port, dir, x, y) {
      const j = h.jack(port, dir)
      if (j) {
        root.appendChild(j)
        j.style.left = (x - 14) + 'px'
        j.style.top = y + 'px'
      }
    }
    let jx = JACK_PAD + JACK_GAP / 2
    place('clock', 'in', jx, JACK_Y); jx += JACK_GAP
    place('reset', 'in', jx, JACK_Y); jx += JACK_GAP
    place('g1', 'out', jx, JACK_Y); jx += JACK_GAP
    place('g2', 'out', jx, JACK_Y); jx += JACK_GAP
    place('g3', 'out', jx, JACK_Y); jx += JACK_GAP
    place('g4', 'out', jx, JACK_Y); jx += JACK_GAP
    place('p1', 'out', jx, JACK_Y); jx += JACK_GAP
    place('p2', 'out', jx, JACK_Y); jx += JACK_GAP
    place('p3', 'out', jx, JACK_Y); jx += JACK_GAP
    place('p4', 'out', jx, JACK_Y); jx += JACK_GAP
    place('eoc', 'out', jx, JACK_Y)

    // --- Live state (from publish)
    let step = -1, lastFrame = -1e9, flash = 0, prevStep = -1
    h.on('frame', d => {
      if (typeof d.step === 'number') {
        step = d.step
        lastFrame = performance.now()
        if (step !== prevStep) { flash = 1; prevStep = step }
      }
    })
    h.on('power', on => { if (!on) { step = -1; prevStep = -1 } })

    const noteName = st => NOTE[((st % 12) + 12) % 12] + (4 + Math.floor(st / 12))
    const editTrack = () => {
      const v = h.get('edit')
      const r = Math.round(v)
      return r < 0 ? 0 : r > T - 1 ? T - 1 : r
    }
    const trigAt = (t, s) => h.get('t' + (t + 1) + 's' + (s + 1)) > 0.5
    const pitchAt = (t, s) => Math.round(h.get('p' + (t + 1) + 's' + (s + 1)))
    const muteAt = t => h.get('m' + (t + 1)) > 0.5
    const lenVal = () => {
      const v = Math.round(h.get('len'))
      return v < 1 ? 1 : v > 16 ? 16 : v
    }

    // --- Hit test helpers
    function btnRect(k) {
      const row = k < 8 ? 0 : 1
      const col = k < 8 ? k : k - 8
      const x = GRID_X + col * (BTN_W + BTN_GAP)
      const y = GRID_Y + row * (BTN_H + BTN_GAP)
      return { x, y, w: BTN_W, h: BTN_H }
    }
    function pitchBarRect(k) {
      return { x: PITCH_X + 2 + k * PITCH_BAR_W, y: PITCH_Y + 2, w: PITCH_BAR_W - 1, h: PITCH_H - 4 }
    }
    function tabRect(t) {
      return { x: LCD_X + t * TAB_W + t * 2, y: TAB_Y, w: TAB_W, h: TAB_H }
    }
    function muteRect(t) {
      return { x: LCD_X + TAB_AREA_W + 6 + t * (MUTE_PX + 2), y: TAB_Y, w: MUTE_PX, h: TAB_H }
    }
    function lenHitRect() {
      return { x: LCD_X + LCD_W / 2 - 50, y: LCD_Y + 4, w: 100, h: LCD_H - 8 }
    }

    // --- Interaction
    let drag = null
    cv.addEventListener('pointerdown', e => {
      if (e.button) return
      const rect = cv.getBoundingClientRect()
      const x = (e.clientX - rect.left) * W / rect.width
      const y = (e.clientY - rect.top) * H / rect.height
      // Tabs
      for (let t = 0; t < T; t++) {
        const r = tabRect(t)
        if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          h.set('edit', t, true)
          e.stopPropagation(); e.preventDefault()
          return
        }
      }
      // Mute buttons
      for (let t = 0; t < T; t++) {
        const r = muteRect(t)
        if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          h.set('m' + (t + 1), muteAt(t) ? 0 : 1, true)
          e.stopPropagation(); e.preventDefault()
          return
        }
      }
      // Trig buttons (current edit track)
      const et = editTrack()
      for (let k = 0; k < S; k++) {
        const r = btnRect(k)
        if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          h.set('t' + (et + 1) + 's' + (k + 1), trigAt(et, k) ? 0 : 1, true)
          e.stopPropagation(); e.preventDefault()
          return
        }
      }
      // Pitch bars (click + drag)
      for (let k = 0; k < S; k++) {
        const r = pitchBarRect(k)
        if (x >= r.x - 1 && x < r.x + r.w + 1 && y >= r.y - 2 && y < r.y + r.h + 2) {
          const yy = y < r.y ? r.y : y > r.y + r.h ? r.y + r.h : y
          const v = Math.round(24 - (yy - r.y) / r.h * 48)
          drag = { kind: 'pitch', track: et, step: k, rect: r }
          const vv = v < -24 ? -24 : v > 24 ? 24 : v
          h.set('p' + (et + 1) + 's' + (k + 1), vv)
          try { cv.setPointerCapture(e.pointerId) } catch {}
          e.stopPropagation(); e.preventDefault()
          return
        }
      }
    })
    cv.addEventListener('pointermove', e => {
      const rect = cv.getBoundingClientRect()
      const x = (e.clientX - rect.left) * W / rect.width
      const y = (e.clientY - rect.top) * H / rect.height
      if (!drag) {
        let c = 'default'
        for (let k = 0; k < S; k++) {
          const r = pitchBarRect(k)
          if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) { c = 'ns-resize'; break }
          const br = btnRect(k)
          if (x >= br.x && x < br.x + br.w && y >= br.y && y < br.y + br.h) { c = 'pointer'; break }
        }
        cv.style.cursor = c
        return
      }
      const r = drag.rect
      const yy = y < r.y ? r.y : y > r.y + r.h ? r.y + r.h : y
      const v = Math.round(24 - (yy - r.y) / r.h * 48)
      const vv = v < -24 ? -24 : v > 24 ? 24 : v
      h.set('p' + (drag.track + 1) + 's' + (drag.step + 1), vv)
      e.stopPropagation()
    })
    const endDrag = e => {
      if (!drag) return
      const id = 'p' + (drag.track + 1) + 's' + (drag.step + 1)
      h.set(id, h.get(id), true)
      drag = null
      if (e) e.stopPropagation()
    }
    cv.addEventListener('pointerup', endDrag)
    cv.addEventListener('pointercancel', endDrag)
    cv.addEventListener('dblclick', e => {
      const rect = cv.getBoundingClientRect()
      const x = (e.clientX - rect.left) * W / rect.width
      const y = (e.clientY - rect.top) * H / rect.height
      const et = editTrack()
      for (let k = 0; k < S; k++) {
        const r = pitchBarRect(k)
        if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          const def = DEFAULT_PITCHES[et][k]
          h.set('p' + (et + 1) + 's' + (k + 1), def, true)
          e.stopPropagation()
          return
        }
      }
    })

    // LEN: wheel + right-click typed value on the centre of the LCD
    h.control(cv, 'len', {
      readout: true,
      hit: (x, y) => {
        const r = lenHitRect()
        return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h
      },
    })
    // GATE length: wheel/typed entry on the top-right of the LCD (small area)
    h.control(cv, 'glen', {
      readout: true,
      hit: (x, y) => x >= LCD_X + LCD_W - 72 && x < LCD_X + LCD_W - 6 && y >= LCD_Y + 2 && y < LCD_Y + 16,
    })

    // --- Draw
    function draw(t, dt) {
      flash *= Math.exp(-Math.min(0.05, dt) * 5)
      const now = performance.now()
      const live = h.powered && now - lastFrame < 400 && step >= 0
      const et = editTrack()
      const len_ = lenVal()
      const glen = h.get('glen')

      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)

      // Panel body: graphite
      g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 14)
      const pg = g.createLinearGradient(0, 0, 0, H)
      pg.addColorStop(0, '#2a2a2ff2')
      pg.addColorStop(0.6, '#1a1a1df4')
      pg.addColorStop(1, '#0d0d10f8')
      g.fillStyle = pg; g.fill()
      g.strokeStyle = '#ffffff0a'; g.stroke()
      g.strokeStyle = '#000000aa'
      g.beginPath(); g.roundRect(0.5, 0.5, W - 1, H - 1, 14.5); g.stroke()

      // Subtle glow behind LCD
      const lg = g.createRadialGradient(W / 2, LCD_Y + LCD_H / 2, 0, W / 2, LCD_Y + LCD_H / 2, LCD_W * 0.6)
      lg.addColorStop(0, ACC + '18'); lg.addColorStop(1, ACC + '00')
      g.fillStyle = lg; g.fillRect(0, LCD_Y - 10, W, LCD_H + 20)

      // Header
      g.letterSpacing = '4px'; g.fillStyle = '#ffe9c8'; g.font = '13px Michroma, sans-serif'; g.textAlign = 'left'
      g.fillText('LCD-64', PAD + 2, 24)
      g.letterSpacing = '1px'; g.fillStyle = ACC + 'bb'; g.font = '7px Silkscreen, monospace'
      g.fillText('ELKTRNC·4T·16S ▸ A GRID OF OCCASIONS', PAD + 2, 34)
      g.letterSpacing = '0'
      // Serial on right
      g.fillStyle = '#ffffff50'; g.font = '7px Silkscreen, monospace'; g.textAlign = 'right'
      g.fillText('HRN/LCD64·RV1', W - PAD - 2, 24)

      // --- LCD panel
      g.save()
      const lcdPath = new Path2D()
      lcdPath.roundRect(LCD_X, LCD_Y, LCD_W, LCD_H, 5)
      g.fillStyle = '#000'; g.fill(lcdPath)
      const lcdGrad = g.createLinearGradient(0, LCD_Y, 0, LCD_Y + LCD_H)
      lcdGrad.addColorStop(0, LCD_BG0); lcdGrad.addColorStop(1, LCD_BG1)
      g.fillStyle = lcdGrad; g.fill(lcdPath)
      // inner bevel
      g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(lcdPath); g.lineWidth = 1
      g.strokeStyle = '#2d4a30'
      const inner = new Path2D()
      inner.roundRect(LCD_X + 1.5, LCD_Y + 1.5, LCD_W - 3, LCD_H - 3, 4)
      g.stroke(inner)
      g.clip(lcdPath)
      // scanlines
      g.fillStyle = '#00000030'
      for (let y = LCD_Y + 1; y < LCD_Y + LCD_H; y += 2) g.fillRect(LCD_X, y, LCD_W, 1)
      // tiny grid dots
      g.fillStyle = LCD_DIM + '40'
      for (let x = LCD_X + 4; x < LCD_X + LCD_W; x += 8) for (let y = LCD_Y + 4; y < LCD_Y + LCD_H; y += 8) g.fillRect(x, y, 1, 1)

      // left: STEP + length
      g.font = '22px VT323, monospace'; g.textAlign = 'left'
      g.fillStyle = live ? LCD_HI : LCD_DIM
      if (live) { g.shadowColor = LCD_PHOS; g.shadowBlur = 6 }
      g.fillText(live ? String(step + 1).padStart(2, '0') : '--', LCD_X + 10, LCD_Y + 26)
      g.shadowBlur = 0
      g.font = '12px VT323, monospace'; g.fillStyle = LCD_PHOS
      g.fillText('/ ' + len_, LCD_X + 42, LCD_Y + 24)
      g.font = '7px Silkscreen, monospace'; g.fillStyle = LCD_DIM
      g.fillText('STEP', LCD_X + 10, LCD_Y + 40)

      // middle: pattern LEN control big
      g.font = '16px VT323, monospace'; g.textAlign = 'center'; g.fillStyle = LCD_PHOS
      g.fillText('LEN ' + len_, LCD_X + LCD_W / 2, LCD_Y + 24)
      g.font = '7px Silkscreen, monospace'; g.fillStyle = LCD_DIM
      g.fillText('WHEEL · RIGHTCLK TO SET', LCD_X + LCD_W / 2, LCD_Y + 40)

      // right: EDIT track + GATE length
      g.font = '22px VT323, monospace'; g.textAlign = 'right'; g.fillStyle = LCD_HI
      if (live) { g.shadowColor = LCD_PHOS; g.shadowBlur = 6 }
      g.fillText('T' + (et + 1), LCD_X + LCD_W - 10, LCD_Y + 26)
      g.shadowBlur = 0
      g.font = '7px Silkscreen, monospace'; g.fillStyle = LCD_DIM
      g.fillText('EDIT', LCD_X + LCD_W - 10, LCD_Y + 40)
      g.font = '10px VT323, monospace'; g.fillStyle = LCD_PHOS
      g.fillText('G ' + (glen * 100).toFixed(0) + '%', LCD_X + LCD_W - 10, LCD_Y + 12)

      // bottom: per-track playback dots across LCD
      const dotY = LCD_Y + LCD_H - 6
      for (let t = 0; t < T; t++) {
        const cnt = STEPS.reduce((a, s_) => a + (h.get('t' + (t + 1) + 's' + s_) > 0.5 ? 1 : 0), 0)
        const stripX = LCD_X + 76 + t * 48
        const stripW = 40
        const barX = stripX
        const barW = stripW
        g.fillStyle = muteAt(t) ? '#301010' : LCD_BG0
        g.fillRect(barX, dotY - 3, barW, 3)
        // show live-step dot or trig count
        if (live && !muteAt(t) && h.get('t' + (t + 1) + 's' + (step + 1)) > 0.5) {
          g.fillStyle = LCD_HI
          g.fillRect(barX, dotY - 3, barW * ((step + 1) / len_), 3)
        } else {
          g.fillStyle = muteAt(t) ? '#8a3838' : LCD_DIM
          g.fillRect(barX, dotY - 3, barW * ((cnt) / 16), 3)
        }
        g.font = '7px Silkscreen, monospace'; g.textAlign = 'left'
        g.fillStyle = muteAt(t) ? LCD_RED : LCD_DIM
        g.fillText('T' + (t + 1), barX, dotY - 5)
      }
      g.restore()

      // --- Track tabs
      for (let t = 0; t < T; t++) {
        const r = tabRect(t)
        const active = t === et
        g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 4)
        if (active) {
          const tg = g.createLinearGradient(0, r.y, 0, r.y + r.h)
          tg.addColorStop(0, '#ffd09a'); tg.addColorStop(1, ACC)
          g.fillStyle = tg
        } else {
          g.fillStyle = '#1e1e22'
        }
        g.fill()
        g.strokeStyle = active ? '#ffffff' : '#333'; g.stroke()
        g.font = '11px Michroma, sans-serif'; g.textAlign = 'center'
        g.fillStyle = active ? '#1a1004' : '#888'
        g.fillText('T' + (t + 1), r.x + r.w / 2, r.y + r.h / 2 + 4)
      }
      // --- Mute buttons
      for (let t = 0; t < T; t++) {
        const r = muteRect(t)
        const m = muteAt(t)
        g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 4)
        if (m) {
          const mg = g.createLinearGradient(0, r.y, 0, r.y + r.h)
          mg.addColorStop(0, '#ff6050'); mg.addColorStop(1, '#8a1a1a')
          g.fillStyle = mg
        } else {
          g.fillStyle = '#17171a'
        }
        g.fill()
        g.strokeStyle = m ? '#ff9080' : '#333'; g.stroke()
        g.font = '9px Michroma, sans-serif'; g.textAlign = 'center'
        g.fillStyle = m ? '#fff' : '#666'
        g.fillText('M' + (t + 1), r.x + r.w / 2, r.y + r.h / 2 + 3)
      }

      // --- Pitch bars (LCD-style)
      g.save()
      const pitchPath = new Path2D()
      pitchPath.roundRect(PITCH_X, PITCH_Y, PITCH_W, PITCH_H, 4)
      g.fillStyle = LCD_BG1; g.fill(pitchPath)
      g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(pitchPath); g.lineWidth = 1
      g.clip(pitchPath)
      // scanlines
      g.fillStyle = '#00000025'
      for (let y = PITCH_Y + 1; y < PITCH_Y + PITCH_H; y += 2) g.fillRect(PITCH_X, y, PITCH_W, 1)
      // zero line
      g.strokeStyle = LCD_DIM + '80'
      const zy = Math.round(PITCH_Y + PITCH_H / 2) + 0.5
      g.beginPath(); g.moveTo(PITCH_X + 2, zy); g.lineTo(PITCH_X + PITCH_W - 2, zy); g.stroke()
      // bars
      for (let k = 0; k < S; k++) {
        const r = pitchBarRect(k)
        const st = pitchAt(et, k)
        const on = trigAt(et, k) && k < len_ && !muteAt(et)
        const playing = live && step === k && k < len_
        const yOff = -st / 48 * r.h
        const by = PITCH_Y + PITCH_H / 2 + (yOff < 0 ? yOff : 0)
        const bh = Math.abs(yOff)
        g.fillStyle = on ? (playing ? LCD_HI : LCD_PHOS) : (playing ? LCD_DIM : '#2d4a30')
        g.fillRect(r.x + 1, by, r.w - 2, bh < 2 ? 2 : bh)
        // step num
        g.fillStyle = k < len_ ? LCD_DIM : '#301818'
        g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'
        g.fillText(String(k + 1), r.x + r.w / 2, PITCH_Y + PITCH_H - 2)
      }
      g.restore()

      // --- Trig button grid
      for (let k = 0; k < S; k++) {
        const r = btnRect(k)
        const on = trigAt(et, k)
        const playing = live && step === k
        const inLen = k < len_
        const m = muteAt(et)

        g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 4)
        if (on && !m) {
          const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h)
          grad.addColorStop(0, '#fff2d0')
          grad.addColorStop(0.5, ACC)
          grad.addColorStop(1, '#a04800')
          g.fillStyle = grad
        } else {
          const grad2 = g.createLinearGradient(0, r.y, 0, r.y + r.h)
          grad2.addColorStop(0, inLen ? '#1b1b1e' : '#0b0b0d')
          grad2.addColorStop(1, inLen ? '#0a0a0c' : '#050506')
          g.fillStyle = grad2
        }
        g.fill()
        // beveled frame
        if (playing && inLen) {
          g.shadowColor = on && !m ? ACC : LCD_PHOS; g.shadowBlur = 10 + flash * 20
          g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke(); g.lineWidth = 1
          g.shadowBlur = 0
        } else {
          g.strokeStyle = on && !m ? '#ffd890' : inLen ? '#333' : '#1a1a1c'; g.stroke()
        }
        // step number
        g.font = '13px Michroma, sans-serif'; g.textAlign = 'center'
        g.fillStyle = on && !m ? '#201510' : inLen ? '#999' : '#333'
        g.fillText(String(k + 1), r.x + r.w / 2, r.y + 16)
        // pitch note under
        const st = pitchAt(et, k)
        g.font = '9px VT323, monospace'
        g.fillStyle = on && !m ? '#2a1800' : inLen ? '#666' : '#2a2a2a'
        g.fillText(noteName(st), r.x + r.w / 2, r.y + r.h - 5)
        // small beat-group marker (every 4th)
        if (k % 4 === 0) {
          g.fillStyle = on && !m ? '#201510' : inLen ? ACC + '80' : '#444'
          g.fillRect(r.x + 3, r.y + 3, 3, 1)
        }
      }

      // --- Section labels
      g.font = '7px Silkscreen, monospace'; g.textAlign = 'left'; g.fillStyle = '#666'
      g.fillText('PITCH · T' + (et + 1), PAD, PITCH_Y - 3)
      g.fillText('TRIGS', PAD, GRID_Y - 3)
      g.textAlign = 'right'
      g.fillStyle = ACC + 'aa'
      g.fillText('DRAG UP/DOWN', PAD + LCD_W, PITCH_Y - 3)
      g.fillText('CLICK TO TOGGLE', PAD + LCD_W, GRID_Y - 3)
    }

    const stop = h.tick(draw, 30)
    return { destroy() { stop() } }
  },
}
`;export{n as default};
