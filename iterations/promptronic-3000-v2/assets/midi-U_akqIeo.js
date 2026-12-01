const e=`export default {
  id: 'midi', name: 'MIDI→CV', category: 'io', hp: 10, height: 400, chrome: 'none', poly: 'manual', version: '1.1.0', author: 'hronir',
  material: 'smoke', accent: '#00b8d9', art: '/skins/midi.webp',
  description: 'MIDI to CV. Mono by default (last-note priority) so any oscillator follows the keys; turn VOICES up for polyphony (up to 16, MPE-ready pressure) and give each voice an envelope + VCA so released voices fall silent. Receives Web MIDI devices and the on-screen / computer keyboard.',
  channels: (p) => p[0],
  inputs: [],
  outputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' }, { id: 'gate', name: 'GATE', kind: 'gate' }, { id: 'vel', name: 'VEL', kind: 'cv' },
    { id: 'press', name: 'PRESS', kind: 'cv' }, { id: 'mod', name: 'MOD', kind: 'cv' },
  ],
  params: [
    { id: 'voices', name: 'VOICES', min: 1, max: 16, default: 1, step: 1 },
    { id: 'bend', name: 'BEND', min: 0, max: 12, default: 2, step: 1, unit: 'st' },
    // appended (older patches keep their behaviour): mono legato (1 = overlapping notes only move the pitch, as before;
    // 0 = every new note retriggers the gate) and portamento time (constant-time glide on V/OCT, 0 = off)
    { id: 'legato', name: 'LEGATO', min: 0, max: 1, default: 1, step: 1, widget: 'toggle' },
    { id: 'glide', name: 'GLIDE', min: 0, max: 2, default: 0, unit: 's' },
  ],
  displays: [{ id: 'note', type: 'text', source: 'label' }],
  publish: ['label', 'note', 'gate', 'bend'], // note/gate: the preallocated per-voice arrays, copied by snapshot
  init(sr) {
    return {
      sr: sr || 48000, note: new Float64Array(16).fill(60), gate: new Float64Array(16), vel: new Float64Array(16), press: new Float64Array(16), age: new Float64Array(16), clock: 0,
      // key: the voice is held by its key (gate also stays up while only the sustain pedal holds it) · gap: samples the gate
      // is forced low before it rises again, so a retriggered or stolen voice re-fires its envelope even when note-off and
      // note-on land in the same audio block · pv: V/OCT after glide · stack: mono key stack (last-note priority)
      key: new Uint8Array(16), og: new Uint8Array(16), gap: new Float64Array(16), pv: new Float64Array(16).fill(NaN), stack: new Int16Array(128), sn: 0, sus: 0,
      bend: 0, mod: 0, bs: 0, ms: 0, ps: new Float64Array(16), nv: 0, label: '--', gl: -1, gk: 1, sk: 1 - Math.exp(-1 / (0.002 * (sr || 48000))),
    }
  },
  /** names for the readout */
  NAMES: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
  /** start (or restart) voice k on note n: a voice whose gate is (or was, at the end of the last block) up gets a 1 ms
   *  low gap first — also when its note-off arrived in this same block */
  strike(s, k, n, v) {
    if (s.gate[k] || s.og[k]) s.gap[k] = Math.round(s.sr * 0.001)
    s.note[k] = n; s.gate[k] = 1; s.key[k] = 1; s.vel[k] = v; s.age[k] = ++s.clock
  },
  release(s, k) { s.gate[k] = 0; s.key[k] = 0; s.age[k] = ++s.clock },
  allOff(s) { s.gate.fill(0); s.key.fill(0); s.gap.fill(0); s.sn = 0 }, // (og stays: a note right after still gets its gap)
  onMidi(s, d, p) {
    const st = d[0] & 0xf0, n = d[1], v = d[2]
    const nv = Math.max(1, Math.round(p[0]))
    if (nv !== s.nv) { if (s.nv) this.allOff(s); s.nv = nv } // a voice-count change mid-chord must not leave hidden voices gated
    if (st === 0x90 && v > 0) {
      s.label = this.NAMES[n % 12] + (Math.floor(n / 12) - 1)
      if (nv === 1) {
        let j = 0; for (let q = 0; q < s.sn; q++) if (s.stack[q] !== n) s.stack[j++] = s.stack[q]
        s.stack[j++] = n; s.sn = j
        if (s.gate[0] && p[2] > 0.5) { s.note[0] = n; s.vel[0] = v; s.key[0] = 1 } // legato: pitch only
        else this.strike(s, 0, n, v)
        return
      }
      // poly: the voice already playing this note (held, sustained or releasing) takes it again; else the free voice that
      // was released longest ago; else steal the voice whose note started longest ago
      let pick = -1, oldest = Infinity
      for (let k = 0; k < nv; k++) if (s.note[k] === n && (s.gate[k] || s.age[k] > 0)) { pick = k; break }
      if (pick < 0) for (let k = 0; k < nv; k++) if (!s.gate[k] && s.age[k] < oldest) { oldest = s.age[k]; pick = k }
      if (pick < 0) for (let k = 0; k < nv; k++) if (s.age[k] < oldest) { oldest = s.age[k]; pick = k }
      this.strike(s, pick, n, v)
    } else if (st === 0x80 || (st === 0x90 && v === 0)) {
      if (nv === 1) {
        let j = 0; for (let q = 0; q < s.sn; q++) if (s.stack[q] !== n) s.stack[j++] = s.stack[q]
        s.sn = j
        if (j) {
          const back = s.stack[j - 1]
          if (back !== s.note[0]) { if (p[2] > 0.5 || !s.gate[0]) { s.note[0] = back; s.gate[0] = 1 } else this.strike(s, 0, back, s.vel[0]) }
          s.key[0] = 1
        } else { s.key[0] = 0; if (!s.sus) this.release(s, 0) }
        return
      }
      for (let k = 0; k < nv; k++) if (s.note[k] === n && s.key[k]) { if (s.sus) s.key[k] = 0; else this.release(s, k) }
    } else if (st === 0xe0) s.bend = ((v << 7 | n) - 8192) / 8192
    else if (st === 0xb0) {
      if (n === 1) s.mod = v
      else if (n === 64) { // sustain pedal: while down, released keys keep their gate; lifting it releases them
        s.sus = v >= 64 ? 1 : 0
        if (!s.sus) for (let k = 0; k < nv; k++) if (s.gate[k] && !s.key[k]) this.release(s, k)
      } else if (n === 120 || n === 123) { this.allOff(s); s.sus = 0 } // all sound off / all notes off
      else if (n === 121) { s.bend = 0; s.mod = 0; s.sus = 0; s.press.fill(0) } // reset all controllers
    }
    else if (st === 0xd0) s.press.fill(n)
    else if (st === 0xa0) { for (let k = 0; k < nv; k++) if (s.note[k] === n) s.press[k] = v }
  },
  tick(i, o, p, s) {
    const nv = Math.max(1, Math.round(p[0]))
    if (nv !== s.nv) { if (s.nv) this.allOff(s); s.nv = nv }
    // wheel, bend and pressure arrive as 7/14-bit steps a few ms apart: a ~2 ms glide keeps them from zippering
    const sk = s.sk
    if (s.bs !== s.bend) { s.bs += (s.bend - s.bs) * sk; if (Math.abs(s.bend - s.bs) < 1e-7) s.bs = s.bend }
    if (s.ms !== s.mod) { s.ms += (s.mod - s.ms) * sk; if (Math.abs(s.mod - s.ms) < 1e-5) s.ms = s.mod }
    const b = s.bs * p[1] / 12, md = s.ms / 12.7
    if (p[3] !== s.gl) { s.gl = p[3]; s.gk = s.gl > 0.0005 ? 1 - Math.exp(-1 / (s.gl * 0.4 * s.sr)) : 1 } // GLIDE ≈ time to cover 92 % of the interval
    const gk = s.gk, NOTE = s.note, PV = s.pv, GAP = s.gap, G = s.gate, OG = s.og, VEL = s.vel, PR = s.press, PS = s.ps
    for (let k = 0; k < nv; k++) {
      const tv = (NOTE[k] - 60) / 12
      let pv = PV[k]
      if (pv !== tv) { pv = pv !== pv || gk === 1 ? tv : pv + (tv - pv) * gk; if (Math.abs(tv - pv) < 1e-9) pv = tv; PV[k] = pv }
      o[k] = pv + b
      if (GAP[k] > 0) { GAP[k]--; o[16 + k] = 0; OG[k] = 0 } else { o[16 + k] = G[k] ? 10 : 0; OG[k] = G[k] }
      o[32 + k] = VEL[k] / 12.7
      let ps = PS[k]
      if (ps !== PR[k]) { ps += (PR[k] - ps) * sk; if (Math.abs(PR[k] - ps) < 1e-5) ps = PR[k]; PS[k] = ps }
      o[48 + k] = ps / 12.7
      o[64 + k] = md
    }
  },
  // SVGA: a channel monitor. Sixteen voice-allocation lamps (click or drag across them to set the voice count), a
  // pitch-class × octave key matrix that lights the held notes and plays when pressed, and a pitch-wheel gauge.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal
      const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0]
      k.frame({ sub: 'IO·04 MONITOR' })
      const s = k.screen(8, 30, 184, 238) // 90 × 117 logical
      const lcdN = k.readout(8, 272, 64, 'LAST NOTE'), lcdV = k.readout(76, 272, 58, 'V/OCT')
      k.toggle('legato', 138, 279, 54, 16, 'LEGATO')
      k.stepper('voices', 8, 308, 60, { label: 'VOICES', wrap: false, format: v => Math.round(v) === 1 ? 'MONO' : Math.round(v) + ' POLY' })
      k.stepper('bend', 72, 308, 60, { label: 'BEND', wrap: false, format: v => '±' + Math.round(v) + ' ST' })
      k.slider('glide', 136, 308, 56, { label: 'GLIDE', format: v => v <= 0.0005 ? 'OFF' : v < 1 ? Math.round(v * 1000) + 'MS' : v.toFixed(2) + 'S' })
      k.bay(6, 344, 188, 50, 'CV OUT')
      k.jackRow([['voct', 'out'], ['gate', 'out'], ['vel', 'out'], ['press', 'out'], ['mod', 'out']], 6, 372, 188)

      const note = new Float64Array(16).fill(60), gate = new Float64Array(16)
      let label = '--', bend = 0, mode = null, play = -1, vel = 0
      h.on('frame', d => {
        if (d.note && d.gate) { note.set(d.note); gate.set(d.gate) }
        if (typeof d.label === 'string') label = d.label
        if (typeof d.bend === 'number') bend = d.bend
      })
      h.on('power', on => { if (!on) { gate.fill(0); bend = 0 } })
      const nv = () => Math.max(1, Math.min(16, Math.round(h.get('voices'))))

      // ---- geometry, in logical pixels
      const LX = 1, LY = 9, LW = 11, LH = 12            // voice lamps: 2 rows of 8
      const GX = 6, GY = 46, CW = 7, RH = 7, ROWS = 8   // key matrix: octaves 0..7, high on top
      const BX = 21, BW = 67, BY = 109                  // wheel gauge
      const lampAt = (x, y) => Math.max(0, Math.min(15, (y >= LY + LH ? 8 : 0) + Math.max(0, Math.min(7, Math.floor((x - LX) / LW)))))
      const cellAt = (x, y) => {
        if (x < GX || x >= GX + 12 * CW || y < GY || y >= GY + ROWS * RH) return null
        const c = Math.floor((x - GX) / CW), r = Math.floor((y - GY) / RH)
        return { n: (ROWS - r) * 12 + c, vel: Math.max(1, Math.min(127, Math.round(127 - (y - GY - r * RH) / RH * 90))) }
      }
      const noteOn = (n, v) => { play = n; vel = v; h.midi([0x90, n, v]) }
      const noteOff = () => { if (play >= 0) h.midi([0x80, play, 0]); play = -1 }
      const setVoices = (v, fin) => { h.set('voices', v, fin); k.sync('voices') }
      s.on({
        cursor: 'pointer',
        down(x, y) {
          const c = cellAt(x, y)
          if (c) { mode = 'grid'; noteOn(c.n, c.vel); return }
          if (y >= LY - 1 && y < LY + 2 * LH + 1) { mode = 'voices'; setVoices(lampAt(x, y) + 1); return }
          return false
        },
        move(x, y) {
          if (mode === 'grid') { const c = cellAt(x, y); if (!c) noteOff(); else if (c.n !== play) { noteOff(); noteOn(c.n, c.vel) } }
          else if (mode === 'voices') setVoices(lampAt(x, y) + 1)
        },
        up() { if (mode === 'grid') noteOff(); else if (mode === 'voices') setVoices(h.get('voices'), true); mode = null },
      })
      // the lamps also take the rack's wheel (after a rest), double-click = default and right-click = type a count
      h.control(s.canvas, 'voices', { drag: false, hit: (x, y) => { y /= s.scale; return y >= LY - 1 && y < LY + 2 * LH + 1 }, change: () => k.sync('voices') })

      k.tick(t => {
        const n = nv(), blink = Math.floor(t * 4) % 2
        let held = 0; for (let v = 0; v < n; v++) if (gate[v]) held++
        s.clear(P.void)

        // ---- header
        s.text(1, 1, n === 1 ? 'MONO·LAST' : 'POLY·' + n, mode === 'voices' ? P.gold : P.a3)
        const ht = held + ' HELD'
        s.text(s.w - 1 - s.textW(ht), 1, ht, held ? P.lime : P.dim)

        // ---- voice lamps
        for (let v = 0; v < 16; v++) {
          const x = LX + (v % 8) * LW, y = LY + (v >> 3) * LH, on = v < n, g = on && gate[v], num = String(v + 1)
          if (g) { s.rect(x, y, LW - 1, LH - 1, P.lime); s.rect(x, y, LW - 1, 1, P.white) }
          else if (on) { s.rect(x, y, LW - 1, LH - 1, P.a0); s.box(x, y, LW - 1, LH - 1, P.a2) }
          else s.box(x, y, LW - 1, LH - 1, P.a0)
          s.text(x + Math.round((LW - 1 - s.textW(num)) / 2), y + 3, num, g ? P.black : on ? P.a3 : P.a1)
          if (mode === 'voices' && v === n - 1) s.box(x, y, LW - 1, LH - 1, P.gold)
        }
        s.rect(0, LY + 2 * LH + 1, s.w, 1, P.a0)

        // ---- key matrix
        for (let c = 0; c < 12; c++) if (!BLACK[c]) s.text(GX + c * CW + 2, GY - 7, NAMES[c], P.dim)
        for (let r = 0; r < ROWS; r++) {
          const y = GY + r * RH, oct = ROWS - 1 - r
          s.text(1, y + 1, String(oct), oct === 4 ? P.ink : P.dim)
          for (let c = 0; c < 12; c++) {
            const x = GX + c * CW
            if (BLACK[c]) { s.box(x, y, CW - 1, RH - 1, P.a0) }
            else { s.rect(x, y, CW - 1, RH - 1, P.a0); s.dither(x, y, CW - 1, RH - 1, P.a1, 0.5) }
          }
        }
        s.box(GX - 1, GY + 3 * RH - 1, CW + 1, RH + 1, P.ink) // middle C: 0 V
        for (let v = 0; v < n; v++) {
          if (!gate[v]) continue
          const nn = Math.round(note[v]); let oct = Math.floor(nn / 12) - 1; const pc = ((nn % 12) + 12) % 12
          const out = oct < 0 || oct > ROWS - 1; oct = Math.max(0, Math.min(ROWS - 1, oct))
          const x = GX + pc * CW, y = GY + (ROWS - 1 - oct) * RH
          if (out && !blink) continue // off the map: blink at the edge
          s.rect(x, y, CW - 1, RH - 1, P.lime); s.rect(x, y, CW - 1, 1, P.white)
        }
        if (play >= 0) { // the key under the pointer
          const oct = Math.floor(play / 12) - 1, x = GX + (play % 12) * CW, y = GY + (ROWS - 1 - oct) * RH
          s.box(x - 1, y - 1, CW + 1, RH + 1, P.gold)
        }

        // ---- pitch wheel
        s.text(1, BY, 'BEND', Math.abs(bend) > 0.01 ? P.teal : P.dim)
        s.rect(BX, BY - 1, BW, 7, P.black); s.box(BX, BY - 1, BW, 7, P.a0)
        for (let q = 0; q <= 4; q++) s.rect(BX + 1 + Math.round(q * (BW - 3) / 4), BY + (q === 2 ? 3 : 4), 1, q === 2 ? 2 : 1, P.dim)
        const bc = BX + 1 + Math.round((BW - 3) / 2), bx = BX + 1 + Math.round((bend + 1) / 2 * (BW - 3))
        if (bx !== bc) s.dither(Math.min(bc, bx), BY + 1, Math.abs(bx - bc) + 1, 3, P.teal, 0.5)
        s.rect(bx, BY, 2, 5, Math.abs(bend) > 0.01 ? P.teal : P.dim)

        // ---- readouts
        lcdN.set(label)
        const m = /^([A-G]#?)(-?\\d+)$/.exec(label)
        if (m) { const v = (NAMES.indexOf(m[1]) + (+m[2] + 1) * 12 - 60) / 12 + bend * h.get('bend') / 12; lcdV.set((v >= 0 ? '+' : '-') + Math.abs(v).toFixed(2) + ' V') }
        else lcdV.set('-.-- V')
        k.status(held ? label : h.powered ? 'READY' : 'OFF')
      }, 20)
      return { destroy() { noteOff() } }
    },
  } },

  // "voice map": the last note large, a pitch-class × octave lattice where held notes light up by voice,
  // a row of voice slots (click one to set the count) and a slim bend ruler. Jacks sit in a well at the foot.
  ui(root, h) {
    const W = h.width, H = h.height, AC = h.accent, dpr = Math.min(3, window.devicePixelRatio || 1)
    const GX = 28, GX1 = W - 12, GY = 136, ROWS = 8, RH = 10, CW = (GX1 - GX) / 12, O0 = 0 // octaves 0..7, high on top
    const SY = 238, SH = 18, SX = 12, SW = (W - 24) / 16
    const BX0 = 16, BX1 = W - 16, BY = 290
    const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0]
    const mk = (w, ht) => { const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(ht * dpr); return c }
    const cv = mk(W, H)
    Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    ;['voct', 'gate', 'vel', 'press', 'mod'].forEach((id, k) => place(id, 'out', 26 + k * 37, 358))
    const def = id => h.def.params.find(p => p.id === id).default

    const bg = mk(W, H), bgg = bg.getContext('2d')
    function buildBg() {
      const b = bgg
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, 0, H)
      gr.addColorStop(0, '#16202af4'); gr.addColorStop(0.5, '#0b1117f2'); gr.addColorStop(1, '#06090df4')
      b.fillStyle = gr; b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.fill()
      if (art) { // glass keys dissolving into particles, bottom-right; veiled heavier at the top where the LCD reads
        b.save(); b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16); b.clip()
        const sc = Math.max(W / art.width, H / art.height), sw = W / sc, sh2 = H / sc
        b.drawImage(art, (art.width - sw) / 2, (art.height - sh2) / 2, sw, sh2, 0, 0, W, H)
        const v = b.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#06090de0'); v.addColorStop(0.55, '#06090dcc'); v.addColorStop(0.8, '#06090dc0'); v.addColorStop(1, '#06090d80')
        b.fillStyle = v; b.fillRect(0, 0, W, H); b.restore()
      }
      b.beginPath(); b.roundRect(1, 1, W - 2, H - 2, 16)
      const sh = b.createLinearGradient(0, 0, 0, 60); sh.addColorStop(0, '#ffffff12'); sh.addColorStop(1, '#ffffff00'); b.fillStyle = sh; b.fill()
      b.strokeStyle = '#ffffff22'; b.lineWidth = 1; b.beginPath(); b.roundRect(1.5, 1.5, W - 3, H - 3, 16); b.stroke()
      b.fillStyle = '#e2f7fc'; b.font = '12px Michroma, sans-serif'; b.letterSpacing = '4px'; b.fillText('MIDI→CV', 14, 26); b.letterSpacing = '0px'
      b.fillStyle = AC + 'bb'; b.font = '6px Silkscreen, monospace'; b.fillText('IO·Ø4 ▸ HANDS INTO VOLTAGE · THE GRID PLAYS', 14, 39)
      // LCD
      const lcd = b.createLinearGradient(0, 48, 0, 120); lcd.addColorStop(0, '#06222b'); lcd.addColorStop(1, '#020b0e')
      b.fillStyle = lcd; b.beginPath(); b.roundRect(12, 48, W - 24, 70, 8); b.fill()
      b.strokeStyle = '#000'; b.lineWidth = 2; b.stroke(); b.lineWidth = 1; b.strokeStyle = AC + '30'; b.beginPath(); b.roundRect(13, 49, W - 26, 68, 7); b.stroke()
      // lattice
      b.font = '6px Silkscreen, monospace'; b.textAlign = 'center'
      for (let c = 0; c < 12; c++) {
        if (!BLACK[c]) { b.fillStyle = '#ffffff55'; b.fillText(NAMES[c], GX + (c + 0.5) * CW, GY - 4) }
        for (let r = 0; r < ROWS; r++) {
          b.fillStyle = BLACK[c] ? '#04080b' : '#1a2a33'
          b.beginPath(); b.roundRect(GX + c * CW + 1, GY + r * RH + 1, CW - 2, RH - 2, 2); b.fill()
          b.strokeStyle = BLACK[c] ? '#ffffff0c' : '#8fe9ff14'; b.stroke()
        }
      }
      const c4y = GY + (ROWS - 1 - (4 - O0)) * RH // middle C: the origin of 0 V
      b.strokeStyle = AC + '90'; b.beginPath(); b.roundRect(GX + 0.5, c4y + 0.5, CW - 1, RH - 1, 2); b.stroke()
      b.fillStyle = AC + 'a0'; b.textAlign = 'start'; b.fillText('0V', GX + CW + 3, c4y + 7)
      b.textAlign = 'end'; b.fillStyle = '#ffffff45'
      for (let r = 0; r < ROWS; r++) b.fillText(String(O0 + ROWS - 1 - r), GX - 5, GY + r * RH + 7)
      b.textAlign = 'start'
      b.fillStyle = '#ffffff50'; b.fillText('OCT', 10, GY - 4)
      // jack well
      b.fillStyle = '#00000055'; b.beginPath(); b.roundRect(8, 330, W - 16, 60, 12); b.fill(); b.strokeStyle = '#ffffff10'; b.stroke()
      b.fillStyle = AC; b.fillText('OUT', 14, 340)
    }
    let dead = false, art = null
    buildBg()
    document.fonts?.ready.then(() => { if (!dead) { buildBg(); h.wake() } })
    if (h.art) { const im = new Image(); im.onload = () => { if (!dead) { art = im; buildBg(); h.wake() } }; im.src = h.art }

    const note = new Float64Array(16).fill(60), gate = new Float64Array(16), glow = new Float32Array(16)
    let label = '--', bend = 0, drag = null
    h.on('frame', d => {
      if (d.note && d.gate) { note.set(d.note); gate.set(d.gate) }
      if (typeof d.label === 'string') label = d.label
      if (typeof d.bend === 'number') bend = d.bend
    })
    const nv = () => Math.max(1, Math.round(h.get('voices')))
    // header, right of the name: LEGATO pill (click) and GLIDE cell (the rack's control contract)
    const LG = [120, 12, 32, 16], GL = [155, 12, 33, 16]
    const inBox = (b, x, y) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]
    let glideOn = false
    const glideTxt = v => v <= 0.0005 ? 'OFF' : v < 1 ? Math.round(v * 1000) + 'MS' : v.toFixed(2) + 'S'

    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = nv()
      let held = 0; for (let k = 0; k < n; k++) if (gate[k]) held++
      // LCD: last note, its voltage, mode
      g.font = '58px VT323, monospace'; g.fillStyle = label === '--' ? '#8fe9ff40' : '#bff4ff'
      g.shadowColor = AC; g.shadowBlur = label === '--' ? 0 : 12; g.fillText(label, 22, 104); g.shadowBlur = 0
      const m = /^([A-G]#?)(-?\\d+)$/.exec(label)
      g.textAlign = 'end'; g.font = '6px Silkscreen, monospace'; g.fillStyle = '#8fe9ff80'
      g.fillText(n === 1 ? 'MONO · LAST NOTE' : 'POLY · ' + n + ' VOICES', W - 20, 62)
      g.fillText('V/OCT', W - 20, 84)
      g.font = '20px VT323, monospace'; g.fillStyle = '#8fe9ff'
      if (m) { const mn = NAMES.indexOf(m[1]) + (+m[2] + 1) * 12, v = (mn - 60) / 12; g.fillText((v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2), W - 20, 101) }
      else g.fillText('—', W - 20, 101)
      g.font = '6px Silkscreen, monospace'; g.fillStyle = held ? AC : '#8fe9ff50'; g.fillText(held + ' HELD', W - 20, 112)
      g.textAlign = 'start'
      // lattice: lit cells per voice
      g.textAlign = 'center'; g.font = '6px Silkscreen, monospace'
      for (let k = 0; k < n; k++) {
        const a = glow[k]; if (a < 0.02) continue
        const nn = Math.round(note[k]); let oct = Math.floor(nn / 12) - 1, pc = ((nn % 12) + 12) % 12
        const off = oct < O0 || oct > O0 + ROWS - 1; oct = Math.max(O0, Math.min(O0 + ROWS - 1, oct))
        const x = GX + pc * CW, y = GY + (ROWS - 1 - (oct - O0)) * RH
        g.globalAlpha = a; g.fillStyle = AC; g.shadowColor = AC; g.shadowBlur = 8
        g.beginPath(); g.roundRect(x + 1, y + 1, CW - 2, RH - 2, 2); g.fill(); g.shadowBlur = 0
        g.fillStyle = '#02141a'; g.fillText(off ? '±' : String(k + 1), x + CW / 2, y + 7.5)
        g.globalAlpha = 1
      }
      if (play >= 0) { // on-screen key under the pointer
        const oct = Math.floor(play / 12) - 1, x = GX + (play % 12) * CW, y = GY + (ROWS - 1 - (oct - O0)) * RH
        g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x + 1, y + 1, CW - 2, RH - 2, 2); g.stroke(); g.lineWidth = 1
      }
      g.textAlign = 'start'
      // voice slots
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff70'; g.fillText('VOICES', 12, SY - 6)
      g.font = '16px VT323, monospace'; g.fillStyle = drag?.id === 'voices' ? '#fff' : '#bff4ff'; g.textAlign = 'end'; g.fillText(String(n).padStart(2, '0'), W - 12, SY - 4); g.textAlign = 'start'
      for (let k = 0; k < 16; k++) {
        const x = SX + k * SW + 1, on = k < n
        g.fillStyle = on ? (gate[k] ? AC : '#0c3440') : '#0a0e12'
        if (on && gate[k]) { g.shadowColor = AC; g.shadowBlur = 8 }
        g.beginPath(); g.roundRect(x, SY, SW - 2, SH, 2); g.fill(); g.shadowBlur = 0
        g.strokeStyle = on ? AC + '99' : '#ffffff18'; g.lineWidth = 1; g.beginPath(); g.roundRect(x + 0.5, SY + 0.5, SW - 3, SH - 1, 2); g.stroke()
        if ((k + 1) % 4 === 0 || k === 0) { g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff40'; g.textAlign = 'center'; g.fillText(String(k + 1), x + SW / 2 - 1, SY + SH + 8); g.textAlign = 'start' }
      }
      // bend ruler: 0..12 semitones, plus the live wheel position
      const br = h.get('bend'), bx = BX0 + br / 12 * (BX1 - BX0)
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff70'; g.fillText('BEND RANGE', 12, BY - 14)
      g.font = '16px VT323, monospace'; g.fillStyle = drag?.id === 'bend' ? '#fff' : '#bff4ff'; g.textAlign = 'end'; g.fillText('±' + br + ' st', W - 12, BY - 12); g.textAlign = 'start'
      g.strokeStyle = '#ffffff20'; g.beginPath(); g.moveTo(BX0, BY + 0.5); g.lineTo(BX1, BY + 0.5); g.stroke()
      g.strokeStyle = AC + 'cc'; g.lineWidth = 2; g.beginPath(); g.moveTo(BX0, BY + 0.5); g.lineTo(bx, BY + 0.5); g.stroke(); g.lineWidth = 1
      for (let s = 0; s <= 12; s++) { const x = Math.round(BX0 + s / 12 * (BX1 - BX0)) + 0.5, tall = s % 12 === 0 || s === 7 || s === 2; g.strokeStyle = s <= br ? AC + '99' : '#ffffff30'; g.beginPath(); g.moveTo(x, BY + 3); g.lineTo(x, BY + (tall ? 9 : 6)); g.stroke() }
      const cap = g.createLinearGradient(bx - 4, 0, bx + 4, 0); cap.addColorStop(0, '#9fdcea'); cap.addColorStop(0.4, '#ffffff'); cap.addColorStop(1, '#3a7d8c')
      g.fillStyle = cap; g.beginPath(); g.roundRect(bx - 3.5, BY - 7, 7, 14, 3.5); g.fill()
      // wheel
      const wc = (BX0 + BX1) / 2, ww = (BX1 - BX0) / 2, wx = wc + bend * ww
      g.strokeStyle = '#ffffff14'; g.beginPath(); g.moveTo(BX0, BY + 20.5); g.lineTo(BX1, BY + 20.5); g.moveTo(wc + 0.5, BY + 17); g.lineTo(wc + 0.5, BY + 24); g.stroke()
      g.fillStyle = Math.abs(bend) > 0.01 ? '#ffffff' : '#ffffff50'; g.beginPath(); g.moveTo(wx, BY + 17); g.lineTo(wx + 3, BY + 23); g.lineTo(wx - 3, BY + 23); g.closePath(); g.fill()
      g.font = '6px Silkscreen, monospace'; g.fillStyle = '#ffffff50'; g.fillText('WHEEL', 12, BY + 32)
      g.textAlign = 'end'; g.fillText((bend * br >= 0 ? '+' : '−') + Math.abs(bend * br).toFixed(2) + ' ST', W - 12, BY + 32); g.textAlign = 'start'
      // LEGATO pill + GLIDE cell
      const leg = h.get('legato') > 0.5, gv = h.get('glide')
      g.font = '6px Silkscreen, monospace'; g.textAlign = 'center'
      g.beginPath(); g.roundRect(LG[0] + 0.5, LG[1] + 0.5, LG[2] - 1, LG[3] - 1, 7.5)
      if (leg) { g.fillStyle = AC; g.shadowColor = AC; g.shadowBlur = 6; g.fill(); g.shadowBlur = 0 } else { g.fillStyle = '#00000066'; g.fill() }
      g.strokeStyle = leg ? AC : '#ffffff40'; g.stroke()
      g.fillStyle = leg ? '#02141a' : '#ffffff90'; g.fillText('LEGATO', LG[0] + LG[2] / 2, LG[1] + 10.5)
      g.beginPath(); g.roundRect(GL[0] + 0.5, GL[1] + 0.5, GL[2] - 1, GL[3] - 1, 4); g.fillStyle = '#020b0ecc'; g.fill()
      g.strokeStyle = glideOn ? '#ffffff' : gv > 0.0005 ? AC + 'cc' : '#ffffff30'; g.stroke()
      g.fillStyle = '#ffffff70'; g.fillText('GLIDE', GL[0] + GL[2] / 2, GL[1] + 7)
      g.fillStyle = glideOn ? '#ffffff' : gv > 0.0005 ? '#bff4ff' : '#8fe9ff60'; g.fillText(glideTxt(gv), GL[0] + GL[2] / 2, GL[1] + 14)
      g.textAlign = 'start'
    }

    function frame(t, dt) {
      dt = Math.min(0.05, dt)
      for (let k = 0; k < 16; k++) glow[k] = gate[k] ? Math.min(1, glow[k] + dt * 20) : glow[k] * Math.pow(0.02, dt)
      draw()
    }

    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const hit = (x, y) => y > SY - 16 && y < SY + SH + 8 && x > SX && x < W - SX ? 'voices' : y > BY - 22 && y < BY + 14 && x > 8 && x < W - 8 ? 'bend' : null
    const apply = (id, x) => {
      if (id === 'voices') h.set('voices', Math.max(1, Math.min(16, Math.floor((x - SX) / SW) + 1)))
      else h.set('bend', Math.round(Math.max(0, Math.min(1, (x - BX0) / (BX1 - BX0))) * 12))
    }
    // the lattice is a keyboard: press a cell for note on (top of the cell = loud), slide for legato, release = note off
    const cellAt = (x, y) => {
      if (x < GX || x >= GX1 || y < GY || y >= GY + ROWS * RH) return null
      const c = Math.floor((x - GX) / CW), r = Math.floor((y - GY) / RH)
      return { n: (O0 + ROWS - r) * 12 + c, vel: Math.max(1, Math.min(127, Math.round(127 - (y - GY - r * RH) / RH * 90))) }
    }
    let play = -1
    const noteOn = (n, v) => { play = n; h.midi([0x90, n, v]) }
    const noteOff = () => { if (play >= 0) h.midi([0x80, play, 0]); play = -1 }
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), cell = cellAt(x, y)
      if (cell) { e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}; drag = { id: 'grid' }; noteOn(cell.n, cell.vel); return }
      if (inBox(LG, x, y)) { e.stopPropagation(); e.preventDefault(); h.set('legato', h.get('legato') > 0.5 ? 0 : 1, true); h.wake(); return }
      const id = hit(x, y)
      if (!id) return
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
      drag = { id }; apply(id, x)
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (drag?.id === 'grid') { const c = cellAt(x, y); if (!c) noteOff(); else if (c.n !== play) { noteOff(); noteOn(c.n, c.vel) } }
      else if (drag) apply(drag.id, x)
      else cv.style.cursor = hit(x, y) || cellAt(x, y) || inBox(LG, x, y) ? 'pointer' : inBox(GL, x, y) ? 'ns-resize' : 'default'
    })
    const end = () => { if (!drag) return; if (drag.id === 'grid') noteOff(); else h.set(drag.id, h.get(drag.id), true); drag = null }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end)
    // slots and ruler are pressed to set (direct); they also take the rack's wheel after a rest, double-click = default and right-click = typed entry
    for (const id of ['voices', 'bend']) h.control(cv, id, { drag: false, hit: (x, y) => !cellAt(x, y) && hit(x, y) === id })
    h.control(cv, 'glide', { hit: (x, y) => inBox(GL, x, y), active: on => { glideOn = on } })

    const stop = h.tick(frame, 30)
    return { destroy() { dead = true; noteOff(); stop() } }
  },
}
`;export{e as default};
