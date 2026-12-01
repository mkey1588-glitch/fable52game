const t=`// QUANTIZER — the pitch-class ring. Twelve stations on a circle (chromatic, or the circle of fifths); lit stations are
// the notes a voltage may land on. Click a station to admit or banish it; drag the bezel to rotate the whole set
// (TRANSP). The note currently being emitted burns brightest; the set's name is looked up in a small catalogue.
const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const major = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1]
const SCALES = [ // UI-only catalogue, checked in this order
  ['MAJOR', [0, 2, 4, 5, 7, 9, 11]], ['MINOR', [0, 2, 3, 5, 7, 8, 10]], ['DORIAN', [0, 2, 3, 5, 7, 9, 10]],
  ['MIXOLYDIAN', [0, 2, 4, 5, 7, 9, 10]], ['LYDIAN', [0, 2, 4, 6, 7, 9, 11]], ['PHRYGIAN', [0, 1, 3, 5, 7, 8, 10]],
  ['LOCRIAN', [0, 1, 3, 5, 6, 8, 10]], ['HARMONIC MINOR', [0, 2, 3, 5, 7, 8, 11]], ['MELODIC MINOR', [0, 2, 3, 5, 7, 9, 11]],
  ['PENTATONIC', [0, 2, 4, 7, 9]], ['MINOR PENTATONIC', [0, 3, 5, 7, 10]], ['BLUES', [0, 3, 5, 6, 7, 10]],
  ['WHOLE TONE', [0, 2, 4, 6, 8, 10]], ['DIMINISHED', [0, 2, 3, 5, 6, 8, 9, 11]], ['CHROMATIC', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
  ['MAJOR TRIAD', [0, 4, 7]], ['MINOR TRIAD', [0, 3, 7]], ['FIFTH', [0, 7]], ['UNISON', [0]],
].map(([n, iv]) => [n, iv.reduce((m, k) => m | (1 << k), 0)])
export default {
  id: 'quant', name: 'QUANTIZER', category: 'utility', hp: 10, height: 360, chrome: 'none', poly: true, version: '1.0.0', author: 'hronir', art: '/skins/quant.webp',
  material: 'graphite', accent: '#ff3f6c',
  description: 'Snaps 1V/oct CV to the enabled notes of a scale. Trigger out fires on every note change.',
  inputs: [{ id: 'in', name: 'IN', kind: 'pitch' }, { id: 'transpose', name: 'TRANSP', kind: 'pitch' }],
  outputs: [{ id: 'out', name: 'OUT', kind: 'pitch' }, { id: 'trig', name: 'TRIG', kind: 'trig' }],
  params: [
    ...names.map((n, k) => ({ id: 'k' + k, name: n, min: 0, max: 1, default: major[k], step: 1, widget: 'key' })),
    { id: 'transpose', name: 'TRANSP', min: -12, max: 12, default: 0, step: 1, unit: 'st' },
  ],
  // pc: quantized pitch class before transposition · ct: semitones from the TRANSP input · n: note-change counter
  publish: ['pc', 'ct', 'n'],
  live: { transpose: 'tl' }, // the panels rotate by ct itself (whole semitones); tl is TRANSP after its CV
  init(sr) { return { sr, last: -999, trig: 0, pc: -1, ct: 0, n: 0, on: -1000, rg: 0, tl: 0 } },
  tick(i, o, p, s) {
    const semis = i[0] * 12
    // nearest enabled note by real distance (a disabled neighbour must not pull the result past a closer note)
    const fl = Math.floor(semis)
    let q = Math.round(semis), best = 99
    for (let d = 0; d <= 6; d++) {
      const up = fl + 1 + d, dn = fl - d
      if (dn - semis > -best && p[((dn % 12) + 12) % 12] > 0.5) { best = semis - dn; q = dn }
      if (up - semis < best && p[((up % 12) + 12) % 12] > 0.5) { best = up - semis; q = up }
      if (best <= d) break
    }
    // hysteresis: keep the current note until the new one is closer by 1/8 semitone (no chatter on a noisy CV)
    const l = s.last
    if (q !== l && l > -999 && p[((l % 12) + 12) % 12] > 0.5 && (semis > l ? semis - l : l - semis) < best + 0.125) q = l
    if (q !== s.last) { s.last = q; s.pc = ((q % 12) + 12) % 12; s.n++ }
    const ct = Math.round(i[1] * 12)
    s.ct = ct
    const tl = p[12] + ct
    s.tl = tl
    // TRIG fires on every change of the note that comes out (transposition included); a change while the last trigger is
    // still high drops it for one sample first, so a fast run of notes gives one edge per note
    const on = q + tl
    if (on !== s.on) { s.rg = s.trig > 0 ? 1 : 0; s.trig = s.sr * 0.002; s.on = on }
    o[0] = on / 12
    o[1] = s.rg ? (s.rg = 0, 0) : s.trig > 0 ? (s.trig--, 10) : 0
  },

  // SVGA look — a pixel keyboard of the notes that come OUT: lit keys are admitted, the lamp on a key burns teal while
  // that note sounds. Click (or sweep across) keys to admit / banish them; drag the gold index above the keys to
  // transpose the whole set. The strip underneath is the same set walked in fifths; the catalogue names it.
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal
      const mod = x => ((x % 12) + 12) % 12, clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id), set = (id, v, fin) => { h.set(id, v, fin); k.sync(id) }
      const sgn = v => (v > 0 ? '+' : '') + v
      k.frame({ sub: 'PCS-12' })
      const s = k.screen(8, 30, 184, 176) // 90 × 86 logical
      const lcdS = k.readout(8, 212, 184, 'SCALE')
      k.stepper('transpose', 8, 246, 112, { label: 'TRANSPOSE', wrap: false, format: v => sgn(Math.round(v)) + ' ST' })
      const lcdN = k.readout(126, 246, 66, 'NOTE OUT')
      k.bay(6, 280, 188, 74)
      k.jackRow([['in', 'in'], ['transpose', 'in']], 6, 298, 188)
      k.jackRow([['out', 'out'], ['trig', 'out']], 6, 334, 188)

      let pc = -1, ct = 0, n = -1, flash = 0
      h.on('frame', d => {
        if (typeof d.pc === 'number') pc = d.pc
        if (typeof d.ct === 'number') ct = d.ct
        if (typeof d.n === 'number') { if (n >= 0 && d.n !== n) flash = 3; n = d.n }
      })
      h.on('power', on => { if (!on) { pc = -1; ct = 0; n = -1 } })
      const rot = () => Math.round(G('transpose')) + (h.powered ? ct : 0)
      const enabled = (X, r) => G('k' + mod(X - r)) > 0.5
      const lookup = r => {
        let mask = 0; for (let X = 0; X < 12; X++) if (enabled(X, r)) mask |= 1 << X
        if (!mask) return 'SILENCE'
        for (let j = 0; j < 12; j++) {
          const rt = mod(r + j), m = ((mask >> rt) | (mask << (12 - rt))) & 4095
          for (const [nm, sm] of SCALES) if (sm === m) return names[rt] + ' ' + nm
        }
        return 'UNCATALOGUED'
      }

      // ---- geometry, in logical pixels: seven white keys of 12 px, five black keys over the joins
      const KX = 3, KY = 14, WK = 12, WH = 46, BW = 7, BH = 28, FY = 65, FW = 7, FH = 8
      const WHITE = [0, 2, 4, 5, 7, 9, 11], BLK = [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5]] // [pitch class, white key to its left]
      const bx = i => KX + (i + 1) * WK - 4
      const keyX = X => { const w = WHITE.indexOf(X); if (w >= 0) return KX + w * WK + 5; return bx(BLK.find(b => b[0] === X)[1]) + 3 } // centre column
      const hit = (x, y) => {
        if (y < KY - 1) return { t: 'idx' }
        if (y < KY + WH && x >= KX && x < KX + 7 * WK) {
          if (y < KY + BH) for (const [X, i] of BLK) if (x >= bx(i) && x < bx(i) + BW) return { t: 'key', X }
          return { t: 'key', X: WHITE[Math.floor((x - KX) / WK)] }
        }
        if (y >= FY - 1 && y < FY + FH + 1 && x >= KX && x < KX + 12 * FW) return { t: 'key', X: mod(Math.floor((x - KX) / FW) * 7) }
        return null
      }
      let drag = null, hover = null
      const paint = (X, v) => { const id = 'k' + mod(X - rot()); if ((G(id) > 0.5) !== v) set(id, v ? 1 : 0, true) }
      // the index rail is the TRANSPOSE control on the rack's contract (drag along it, wheel after a rest, dbl, right-click)
      h.control(s.canvas, 'transpose', { axis: 'x', hit: (x, y) => y / s.scale < KY - 1, active: on => { drag = on ? { t: 'idx' } : null } })
      // keys: press to flip a note, slide to paint the same state across
      s.on({
        down(x, y) {
          const t = hit(x, y)
          if (!t || t.t !== 'key') return false
          drag = { t: 'key', v: !enabled(t.X, rot()) }; paint(t.X, drag.v)
        },
        move(x, y) { if (drag && drag.t === 'key') { const t = hit(x, y); if (t && t.t === 'key') paint(t.X, drag.v) } },
        up() { drag = null },
        dbl(x, y) {
          const t = hit(x, y); if (!t || t.t !== 'key') return
          const q = mod(t.X - rot()); set('k' + q, major[q], true)
        },
      })
      s.canvas.addEventListener('pointermove', e => {
        if (drag) return
        const r = s.canvas.getBoundingClientRect(); hover = hit((e.clientX - r.left) / r.width * s.w, (e.clientY - r.top) / r.height * s.h)
        s.canvas.style.cursor = !hover ? 'default' : hover.t === 'idx' ? 'ew-resize' : 'pointer'
      })
      s.canvas.addEventListener('pointerleave', () => { if (!drag) hover = null })

      k.tick(() => {
        const live = h.powered, tr = Math.round(G('transpose')), r = rot(), lit = live && pc >= 0 ? mod(pc + r) : -1
        const idx = drag && drag.t === 'idx'
        let cnt = 0; for (let q = 0; q < 12; q++) if (G('k' + q) > 0.5) cnt++
        s.clear(P.void)

        // status line: a lamp that blinks on every note change, and the transposition
        if (flash > 0) { s.rect(1, 1, 5, 5, P.lime); s.rect(1, 1, 5, 1, P.white); flash-- } else s.box(1, 1, 5, 5, live ? P.lime : P.dim)
        s.text(9, 1, live ? (lit >= 0 ? 'TRACKING' : 'READY') : 'OFFLINE', live ? P.lime : P.dim)
        const tt = 'T' + sgn(tr)
        s.text(s.w - 1 - s.textW(tt), 1, tt, idx ? P.gold : tr ? P.ink : P.dim)

        // index rail: gold = where the stored C sits after TRANSPOSE, orange = where the CV pushed it
        for (let X = 0; X < 12; X++) s.px(keyX(X), 11, P.dim)
        s.rect(KX, 12, 7 * WK - 1, 1, P.a0)
        const mark = (X, c) => { const x = keyX(X); s.rect(x - 2, 8, 5, 1, c); s.rect(x - 1, 9, 3, 1, c); s.rect(x, 10, 1, 2, c) }
        mark(mod(tr), idx || (hover && hover.t === 'idx') ? P.white : P.gold)
        if (live && ct) mark(mod(r), '#ff7a1a')

        // white keys, then black keys on top
        const key = (X, x, y, w, hh, black) => {
          const on = enabled(X, r), cur = X === lit, hov = !drag && hover && hover.t === 'key' && hover.X === X
          if (black) {
            s.rect(x - 1, y, w + 2, hh + 1, P.void)
            s.rect(x, y, w, hh, on ? P.a1 : P.black); s.box(x, y, w, hh, hov ? P.white : on ? P.a2 : P.a0)
          } else {
            s.rect(x, y, w, hh, on ? P.ink : P.void)
            if (on) { s.rect(x + w - 1, y, 1, hh, P.dim); s.rect(x, y + hh - 2, w, 2, P.dim) } else { s.dither(x + 1, y + 1, w - 2, hh - 12, P.dim, 0.125); s.box(x, y, w, hh, P.a1) }
            if (hov) s.box(x, y, w, hh, P.white)
          }
          // the lamp
          const lx = x + Math.floor((w - 5) / 2), ly = y + hh - (black ? 8 : 16)
          if (cur) { s.rect(lx, ly, 5, 5, P.teal); s.rect(lx, ly, 5, 1, P.white) }
          else if (on) s.rect(lx, ly, 5, 5, P.a2)
          else s.box(lx, ly, 5, 5, black ? P.a0 : P.a1)
          if (!black) s.text(x + 4, y + hh - 8, names[X], on ? P.black : P.dim)
        }
        WHITE.forEach((X, i) => key(X, KX + i * WK, KY, WK - 1, WH, false))
        for (const [X, i] of BLK) key(X, bx(i), KY, BW, BH, true)

        // the same set in fifths: C G D A E B, then the five sharps
        for (let j = 0; j < 12; j++) {
          const X = mod(j * 7), x = KX + j * FW, on = enabled(X, r), cur = X === lit, nat = names[X].length === 1
          if (cur) s.rect(x, FY, FW - 1, FH, P.teal)
          else if (on) { s.rect(x, FY, FW - 1, FH, P.a2); s.rect(x, FY, FW - 1, 1, P.a3) }
          else s.box(x, FY, FW - 1, FH, P.a0)
          if (nat) s.text(x + 2, FY + 2, names[X], on || cur ? P.black : P.dim)
          else s.rect(x + 2, FY + 3, 2, 2, on || cur ? P.black : P.a1)
        }
        s.text(KX, 76, 'FIFTHS', P.dim)
        const ad = cnt + '/12 OPEN'
        s.text(s.w - 2 - s.textW(ad), 76, ad, cnt ? P.a3 : P.red)
        if (live && ct) s.text(KX, 82, 'TRANSP CV ' + sgn(ct), P.teal)

        lcdS.set(lookup(r))
        lcdN.set(lit >= 0 ? names[lit] : '--')
        k.status(lit >= 0 ? names[lit] : live ? 'READY' : 'IDLE')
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
    const CX = W / 2, CY = 166, RN = 66, RB0 = 82, RB1 = 96, NR = 10
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('in', 'in', 24, 58); place('transpose', 'in', W - 24, 58)
    place('out', 'out', 24, 322); place('trig', 'out', W - 24, 322)

    let fifths = h.store('layout') === 'fifths', pc = -1, ct = 0, n = -1, flash = 0, hover = '', drag = false, spin = 0
    h.on('frame', d => {
      if (typeof d.pc === 'number') pc = d.pc
      if (typeof d.ct === 'number') ct = d.ct
      if (typeof d.n === 'number') { if (n >= 0 && d.n !== n) flash = 1; n = d.n }
    })
    h.on('power', on => { if (!on) { pc = -1; ct = 0 } })
    const mod = x => ((x % 12) + 12) % 12
    const rot = () => h.get('transpose') + (h.powered ? ct : 0)
    const slot = X => fifths ? mod(X * 7) : X // output pitch class → ring position
    const ang = X => -Math.PI / 2 + slot(X) * Math.PI / 6
    const nodeXY = X => [CX + Math.cos(ang(X)) * RN, CY + Math.sin(ang(X)) * RN]
    const enabled = (X, r) => h.get('k' + mod(X - r)) > 0.5

    function lookup(r) {
      let mask = 0; for (let X = 0; X < 12; X++) if (enabled(X, r)) mask |= 1 << X
      if (!mask) return ['SILENCE', '']
      const found = []
      for (let j = 0; j < 12; j++) {
        const root = mod(r + j), m = ((mask >> root) | (mask << (12 - root))) & 4095
        for (const [nm, sm] of SCALES) if (sm === m) found.push(names[root] + ' ' + nm)
      }
      if (!found.length) return ['UNCATALOGUED', '']
      return [found[0], found.slice(1, 3).join(' · ')]
    }

    const bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr
    let art = null
    const ART = [-20, 0, 240, 360], VEIL = '#06080d80'
    const buildBg = () => {
      const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141922f0'); gr.addColorStop(0.5, '#0a0d14f2'); gr.addColorStop(1, '#05070cf5')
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
      // glass dial
      const d = b.createRadialGradient(CX - 30, CY - 40, 6, CX, CY, RB1 + 4)
      d.addColorStop(0, '#1d2433f2'); d.addColorStop(0.75, '#0b0e17f4'); d.addColorStop(1, '#05070cf8')
      b.fillStyle = d; b.beginPath(); b.arc(CX, CY, RB1 + 4, 0, 6.2832); b.fill()
      b.strokeStyle = '#ffffff22'; b.beginPath(); b.arc(CX, CY, RB1 + 4, 0, 6.2832); b.stroke()
    }
    buildBg()
    if (h.art) { const im = new Image(); im.onload = () => { art = im; buildBg(); h.wake() }; im.src = h.art }

    function draw(now = performance.now()) {
      const r = rot(), live = h.powered
      if (!drag) spin *= 0.8
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.textAlign = 'center'; g.fillStyle = '#ffffffdd'; g.font = '11px Michroma, sans-serif'
      g.letterSpacing = '3px'; g.fillText('QUANTIZER', CX + 1, 24); g.letterSpacing = '0px'
      g.fillStyle = '#ffffff55'; g.font = '6px Silkscreen, monospace'; g.fillText('PCS·12 ▸ ADMITTED NOTES ONLY', CX, 36)
      // layout toggle
      g.font = '6px Silkscreen, monospace'
      for (const [lbl, on, x] of [['CHROMA', !fifths, CX - 22], ['FIFTHS', fifths, CX + 22]]) {
        g.fillStyle = on ? A + '30' : '#00000060'; g.strokeStyle = on ? A + 'cc' : hover === 'layout' ? '#ffffff70' : '#ffffff30'
        g.beginPath(); g.roundRect(x - 20, 44, 40, 12, 6); g.fill(); g.stroke()
        g.fillStyle = on ? '#fff' : '#ffffff70'; g.fillText(lbl, x, 52.5)
      }

      // bezel: knurled ring with the transposition index
      g.strokeStyle = drag || hover === 'bezel' ? A + '70' : '#ffffff18'; g.lineWidth = RB1 - RB0
      g.beginPath(); g.arc(CX, CY, (RB0 + RB1) / 2, 0, 6.2832); g.stroke(); g.lineWidth = 1
      const t = h.get('transpose')
      for (let j = 0; j < 48; j++) {
        const a = -Math.PI / 2 + j * Math.PI / 24 + (fifths ? 0 : t * Math.PI / 6) + spin
        g.strokeStyle = j % 4 ? '#ffffff26' : '#ffffff60'
        g.beginPath(); g.moveTo(CX + Math.cos(a) * (RB0 + 3), CY + Math.sin(a) * (RB0 + 3)); g.lineTo(CX + Math.cos(a) * (RB1 - (j % 4 ? 5 : 2)), CY + Math.sin(a) * (RB1 - (j % 4 ? 5 : 2))); g.stroke()
      }
      { // index pip: where C of the stored scale has rotated to
        const a = ang(mod(r)), x = CX + Math.cos(a) * (RB0 + 7), y = CY + Math.sin(a) * (RB0 + 7)
        g.fillStyle = A; g.beginPath(); g.arc(x, y, 3, 0, 6.2832); g.fill()
        if (mod(r) !== mod(t)) { const b = ang(mod(t)); g.strokeStyle = '#ffffff70'; g.beginPath(); g.arc(CX + Math.cos(b) * (RB0 + 7), CY + Math.sin(b) * (RB0 + 7), 3, 0, 6.2832); g.stroke() } // where TRANSP is set
      }

      // the set as a polygon
      g.beginPath(); let first = true
      for (let s = 0; s < 12; s++) {
        const X = fifths ? mod(s * 7) : s // walk the ring in drawing order
        if (!enabled(X, r)) continue
        const [x, y] = nodeXY(X); if (first) { g.moveTo(x, y); first = false } else g.lineTo(x, y)
      }
      g.closePath(); g.fillStyle = A + '1a'; g.fill(); g.strokeStyle = A + '66'; g.stroke()
      // spokes + nodes
      const lit = pc >= 0 && live ? mod(pc + r) : -1
      flash *= 0.85
      for (let X = 0; X < 12; X++) {
        const [x, y] = nodeXY(X), on = enabled(X, r), cur = X === lit, black = [1, 3, 6, 8, 10].includes(X)
        if (cur) {
          const gl = g.createRadialGradient(x, y, 0, x, y, NR * 2.6 + flash * 6)
          gl.addColorStop(0, '#ffffffcc'); gl.addColorStop(0.35, A + 'aa'); gl.addColorStop(1, A + '00')
          g.fillStyle = gl; g.beginPath(); g.arc(x, y, NR * 2.6 + flash * 6, 0, 6.2832); g.fill()
          g.strokeStyle = A + 'aa'; g.beginPath(); g.moveTo(CX, CY); g.lineTo(x, y); g.stroke()
        }
        const orb = g.createRadialGradient(x - 3, y - 3.5, 0.5, x, y, NR)
        if (on) { orb.addColorStop(0, '#fff'); orb.addColorStop(0.35, cur ? '#ffd0dc' : A); orb.addColorStop(1, '#4a0818') }
        else { orb.addColorStop(0, black ? '#5a626e' : '#8a939f'); orb.addColorStop(0.5, black ? '#1b2028' : '#2e353f'); orb.addColorStop(1, '#07090d') }
        g.fillStyle = orb; g.beginPath(); g.arc(x, y, hover === 'n' + X ? NR + 1.5 : NR, 0, 6.2832); g.fill()
        g.strokeStyle = on ? A + 'cc' : '#ffffff30'; g.stroke()
        g.fillStyle = on ? '#fff' : '#ffffff90'; g.font = (names[X].length > 1 ? '6px' : '7px') + ' Silkscreen, monospace'
        g.fillText(names[X], x, y + 2.5)
      }
      // centre: the emitted note
      g.fillStyle = lit >= 0 ? '#fff' : '#ffffff30'; g.font = '30px VT323, monospace'
      g.fillText(lit >= 0 ? names[lit] : '··', CX, CY + 8)
      let cnt = 0; for (let k = 0; k < 12; k++) if (h.get('k' + k) > 0.5) cnt++
      g.fillStyle = '#ffffff55'; g.font = '6px Silkscreen, monospace'; g.fillText(cnt + '/12 ADMITTED', CX, CY + 20)

      // catalogue lookup
      const [nm, alt] = lookup(r)
      g.fillStyle = A; g.font = '8px Michroma, sans-serif'; g.letterSpacing = '1px'; g.fillText(nm, CX, 282); g.letterSpacing = '0px'
      g.fillStyle = '#ffffff50'; g.font = '6px Silkscreen, monospace'; g.fillText(alt ? '≡ ' + alt : ' ', CX, 294)
      // transpose control
      const ts = (t > 0 ? '+' : '') + t
      g.fillStyle = drag ? '#fff' : '#ffffffcc'; g.font = '18px VT323, monospace'; g.fillText(ts + ' st', CX, 320)
      g.fillStyle = '#ffffff55'; g.font = '6px Silkscreen, monospace'
      g.fillText(live && ct ? 'TRANSP · CV ' + (ct > 0 ? '+' : '') + ct : 'TRANSP', CX, 330)
      for (const [s, x] of [['‹', CX - 34], ['›', CX + 34]]) {
        g.fillStyle = hover === s ? A + '40' : '#00000060'; g.strokeStyle = hover === s ? A : '#ffffff40'
        g.beginPath(); g.arc(x, 316, 8, 0, 6.2832); g.fill(); g.stroke()
        g.fillStyle = '#ffffffcc'; g.font = '14px VT323, monospace'; g.fillText(s, x, 320)
      }
    }

    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const hit = (x, y) => {
      for (let X = 0; X < 12; X++) { const [nx, ny] = nodeXY(X); if (Math.hypot(nx - x, ny - y) < NR + 3) return 'n' + X }
      const d = Math.hypot(x - CX, y - CY)
      if (d > RB0 - 4 && d < RB1 + 6) return 'bezel'
      if (y > 42 && y < 58 && Math.abs(x - CX) < 44) return 'layout'
      if (Math.hypot(x - (CX - 34), y - 316) < 11) return '‹'
      if (Math.hypot(x - (CX + 34), y - 316) < 11) return '›'
      if (Math.abs(x - CX) < 22 && y > 304 && y < 334) return 'tval'
      return ''
    }
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), t = hit(x, y)
      if (!t) return
      e.stopPropagation(); e.preventDefault()
      if (t[0] === 'n') { const k = 'k' + mod(+t.slice(1) - rot()); h.set(k, h.get(k) > 0.5 ? 0 : 1, true); return }
      if (t === 'layout') { fifths = x > CX; h.store('layout', fifths ? 'fifths' : 'chroma'); return }
      if (t === '‹' || t === '›') { h.set('transpose', h.get('transpose') + (t === '›' ? 1 : -1), true); return }
      if (t !== 'bezel') return
      // the bezel turns like a dial: one semitone per 30°, a direct gesture (stepped, so no fine mode)
      try { cv.setPointerCapture(e.pointerId) } catch {}
      drag = true
      const a0 = Math.atan2(y - CY, x - CX), t0 = h.get('transpose')
      const move = ev => {
        const [mx, my] = local(ev)
        let da = Math.atan2(my - CY, mx - CX) - a0; da = Math.atan2(Math.sin(da), Math.cos(da))
        const st = Math.round(da / (Math.PI / 6)); spin = fifths ? 0 : da - st * Math.PI / 6
        h.set('transpose', t0 + st)
      }
      const up = () => { cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); h.set('transpose', h.get('transpose'), true); drag = false }
      cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    })
    // the readout is the TRANSPOSE control on the rack's contract; the bezel shares its wheel, double-click and typed entry
    h.control(cv, 'transpose', { hit: (x, y) => hit(x, y) === 'tval', active: on => { drag = on } })
    h.control(cv, 'transpose', { drag: false, hit: (x, y) => hit(x, y) === 'bezel' })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), t = hit(x, y); if (!t || t[0] !== 'n') return
      e.stopPropagation()
      const k = mod(+t.slice(1) - rot()); h.set('k' + k, major[k], true)
    })
    cv.addEventListener('pointermove', e => { const [x, y] = local(e); hover = hit(x, y); cv.style.cursor = hover === 'bezel' ? 'grab' : hover === 'tval' ? 'ns-resize' : hover ? 'pointer' : 'default' })
    cv.addEventListener('pointerleave', () => { hover = '' })

    const stop = h.tick(t => draw(t * 1000), 30)
    return { destroy() { stop() } }
  },
}
`;export{t as default};
