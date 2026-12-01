const t=`// CHORD — one voltage in, a whole chord out on a single polyphonic cable. The root (1 V/oct) is fanned into up to
// eight voices: quality → inversion → voicing, optionally bent to a key so every chord is diatonic to the incoming
// root. STRUM delays each voice's gate (up or down the chord), so one VCO → one filter → one VCA after it is strummed
// like an instrument. The panel is a pitch-class clock: the chord is the polygon its notes draw on twelve points.
const TAU = Math.PI * 2
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const QUAL = [ // label, name suffix, intervals (null = the custom set, params k0..k11)
  ['MAJ', '', [0, 4, 7]], ['MIN', 'm', [0, 3, 7]], ['7', '7', [0, 4, 7, 10]], ['MAJ7', 'maj7', [0, 4, 7, 11]], ['MIN7', 'm7', [0, 3, 7, 10]], ['SUS2', 'sus2', [0, 2, 7]],
  ['SUS4', 'sus4', [0, 5, 7]], ['DIM', 'dim', [0, 3, 6]], ['AUG', 'aug', [0, 4, 8]], ['9', '9', [0, 4, 7, 10, 14]], ['MIN9', 'm9', [0, 3, 7, 10, 14]], ['6/9', '6/9', [0, 4, 7, 9, 14]],
  ['6', '6', [0, 4, 7, 9]], ['M7♭5', 'm7♭5', [0, 3, 6, 10]], ['DIM7', 'dim7', [0, 3, 6, 9]], ['ADD9', 'add9', [0, 4, 7, 14]], ['5', '5', [0, 7]], ['CUSTOM', '', null],
]
const QN = QUAL.length, CUSTOM = QN - 1
const QMASK = QUAL.map(q => q[2] ? q[2].reduce((m, k) => m | (1 << (k % 12)), 0) : -1)
const SCALES = [
  ['OFF', null], ['MAJOR', [0, 2, 4, 5, 7, 9, 11]], ['MINOR', [0, 2, 3, 5, 7, 8, 10]], ['DORIAN', [0, 2, 3, 5, 7, 9, 10]], ['PHRYGIAN', [0, 1, 3, 5, 7, 8, 10]],
  ['LYDIAN', [0, 2, 4, 6, 7, 9, 11]], ['MIXOLYD', [0, 2, 4, 5, 7, 9, 10]], ['LOCRIAN', [0, 1, 3, 5, 6, 8, 10]], ['HARM MIN', [0, 2, 3, 5, 7, 8, 11]], ['MEL MIN', [0, 2, 3, 5, 7, 9, 11]],
]
const VOICINGS = ['CLOSE', 'OPEN', 'DROP 2', 'DROP 3', 'DROP 2+4', 'WIDE']
const DEG = [0, 1, 1, 2, 2, 3, 4, 4, 4, 5, 6, 6] // chromatic interval → scale steps (a third is two steps, whatever its size)
const FAN = [0, 1, -1, 0.5, -0.5, 0.75, -0.75, 0.25] // static detune pattern per voice

// The chord, as semitone offsets from the root, ascending → out[0..n-1]. No allocation: shared by the DSP and the UI.
// Returns how far the root itself was moved to land on the scale (0 when SCALE is off).
function build(out, tmp, q, mask, n, inv, vc, sc, key, root) {
  let m = 0, base = 0
  const iv = QUAL[q][2]
  if (iv) { m = iv.length; for (let k = 0; k < m; k++) tmp[k] = iv[k] }
  else { for (let k = 0; k < 12; k++) if (mask >> k & 1) tmp[m++] = k; if (!m) tmp[m++] = 0 }
  if (sc > 0) {
    const S = SCALES[sc][1], rel = root - key, oct = Math.floor(rel / 12), pc = rel - oct * 12
    let d = 0, bd = 99
    for (let k = 0; k < 7; k++) { const e = Math.abs(S[k] - pc); if (e < bd) { bd = e; d = k } }
    let snapped = S[d]
    if (12 - pc < bd) { d = 0; snapped = 12 }
    base = key + oct * 12 + snapped - root
    if (iv) { // the quality gives the shape (triad, seventh, sus…), the scale decides the actual intervals
      let w = 0
      for (let k = 0; k < m; k++) {
        const x = tmp[k], dg = d + DEG[x % 12] + 7 * Math.floor(x / 12)
        const semis = 12 * Math.floor(dg / 7) + S[dg % 7] - S[d]
        if (!w || semis !== tmp[w - 1]) tmp[w++] = semis
      }
      m = w
    }
  }
  const span = tmp[m - 1] >= 12 ? 24 : 12
  for (let k = 0; k < n; k++) out[k] = tmp[k % m] + span * Math.floor(k / m)
  for (let r = 0; r < inv; r++) { // inversion up: the lowest note climbs over the top
    let x = out[0]; const top = out[n - 1]
    do x += 12; while (x <= top)
    for (let k = 0; k < n - 1; k++) out[k] = out[k + 1]
    out[n - 1] = x
  }
  for (let r = 0; r > inv; r--) { // …and down: the highest drops below the bass
    let x = out[n - 1]; const bot = out[0]
    do x -= 12; while (x >= bot)
    for (let k = n - 1; k > 0; k--) out[k] = out[k - 1]
    out[0] = x
  }
  if (vc === 1) { for (let k = 1; k < n; k += 2) out[k] += 12 }
  else if (vc === 2) { if (n >= 2) out[n - 2] -= 12 }
  else if (vc === 3) { if (n >= 3) out[n - 3] -= 12 }
  else if (vc === 4) { if (n >= 2) out[n - 2] -= 12; if (n >= 4) out[n - 4] -= 12 }
  else if (vc === 5) { for (let k = 1; k < n; k++) out[k] += 12 * (k >> 1); out[0] -= 12 }
  for (let a = 1; a < n; a++) { const x = out[a]; let b = a - 1; while (b >= 0 && out[b] > x) { out[b + 1] = out[b]; b-- } out[b + 1] = x }
  return base
}

export default {
  id: 'chord', name: 'CHORD', category: 'utility', hp: 20, height: 400, chrome: 'none', poly: 'manual', version: '1.0.0', author: 'hronir',
  material: 'graphite', accent: '#b48cff',
  description: 'Polyphonic chord generator: a mono root (1 V/oct) + gate become a polyphonic V/OCT cable and a polyphonic GATE cable, one voice per chord note (NOTES 1–8), so a single VCO → filter → VCA plays the whole chord. Quality, inversion, voicing (close/open/drop/wide), optional key + scale (chords become diatonic to the incoming root), STRUM (ms between successive voices, + up / − down), static detune and humanise. Click the pitch-class clock to build a custom chord. BASS is the root an octave down (same voice count as the poly cables). Quality and inversion CV: 1 V per step; strum CV: 20 ms per volt.',
  channels: (p) => p[1],
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' }, { id: 'gate', name: 'GATE', kind: 'gate', default: NaN }, // unpatched gate → voices always on
    { id: 'qual', name: 'QUAL', kind: 'cv' }, { id: 'inv', name: 'INV', kind: 'cv' }, { id: 'strum', name: 'STRUM', kind: 'cv' },
  ],
  outputs: [{ id: 'voct', name: 'P·V/OCT', kind: 'pitch' }, { id: 'gate', name: 'P·GATE', kind: 'gate' }, { id: 'bass', name: 'BASS', kind: 'pitch' }],
  params: [
    { id: 'quality', name: 'QUALITY', min: 0, max: QN - 1, default: 3, step: 1, widget: 'select', options: QUAL.map(q => q[0]) },
    { id: 'notes', name: 'NOTES', min: 1, max: 8, default: 4, step: 1 },
    { id: 'inv', name: 'INVERSION', min: -4, max: 4, default: 0, step: 1 },
    { id: 'voicing', name: 'VOICING', min: 0, max: VOICINGS.length - 1, default: 0, step: 1, widget: 'select', options: VOICINGS },
    { id: 'strum', name: 'STRUM', min: -200, max: 200, default: 30, unit: 'ms' },
    { id: 'detune', name: 'DETUNE', min: 0, max: 50, default: 0, unit: 'ct' },
    { id: 'human', name: 'HUMAN', min: 0, max: 1, default: 0 },
    { id: 'scale', name: 'SCALE', min: 0, max: SCALES.length - 1, default: 0, step: 1, widget: 'select', options: SCALES.map(s => s[0]) },
    { id: 'key', name: 'KEY', min: 0, max: 11, default: 0, step: 1, widget: 'select', options: NAMES },
    ...NAMES.map((_, k) => ({ id: 'k' + k, name: 'IV ' + k, min: 0, max: 1, default: [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1][k], step: 1, widget: 'toggle' })), // custom set, as intervals above the root
  ],
  // gt: per-voice gates · root: incoming root in semitones (unsnapped) · qe / ie: quality and inversion after CV
  publish: ['gt', 'root', 'qe', 'ie'],
  live: { quality: 'qe', inv: 'ie', strum: 'sm' }, // sm: STRUM after its CV (ms)
  init(sr) {
    return {
      sr, off: new Float64Array(8), tmp: new Float64Array(16), v: new Float64Array(8), gt: new Float32Array(8), hd: new Float64Array(8),
      rise: new Int32Array(8).fill(-1), fall: new Int32Array(8).fill(-1), dly: new Int32Array(8), live: new Uint8Array(8),
      g: false, q: -1, n: 0, inv: 0, vc: 0, sc: 0, key: 0, mask: 0, rkey: 0, base: 0, seed: 48271, root: 0, qe: 0, ie: 0, sm: 0,
    }
  },
  tick(i, o, p, s) {
    let n = Math.round(p[1]); n = n < 1 ? 1 : n > 8 ? 8 : n
    let rv = i[0]; rv = rv > 10 ? 10 : rv < -10 ? -10 : rv
    let q = Math.round(p[0] + i[2]); q = q < 0 ? 0 : q > CUSTOM ? CUSTOM : q
    let inv = Math.round(p[2] + i[3]); inv = inv < -4 ? -4 : inv > 4 ? 4 : inv
    const vc = p[3] | 0, sc = p[7] | 0, key = p[8] | 0, rs = Math.round(rv * 12), rkey = sc > 0 ? rs : 0
    let mask = 0
    for (let k = 0; k < 12; k++) if (p[9 + k] > 0.5) mask |= 1 << k
    if (q !== s.q || n !== s.n || inv !== s.inv || vc !== s.vc || sc !== s.sc || key !== s.key || mask !== s.mask || rkey !== s.rkey) {
      s.base = build(s.off, s.tmp, q, mask, n, inv, vc, sc, key, rs)
      s.q = q; s.n = n; s.inv = inv; s.vc = vc; s.sc = sc; s.key = key; s.mask = mask; s.rkey = rkey
    }
    const root = sc > 0 ? rs + s.base : rv * 12 // a scale snaps the root; otherwise it passes through (glides and all)
    const free = i[1] !== i[1], gin = free || i[1] > 1, sm = p[4] + i[4] * 20
    s.sm = sm
    if (gin && !s.g) { // a new chord: schedule every voice's onset
      let st = sm * 0.001; st = st > 0.5 ? 0.5 : st < -0.5 ? -0.5 : st
      const a = (st < 0 ? -st : st) * s.sr, hu = p[6]
      for (let k = 0; k < n; k++) {
        let d = (st >= 0 ? k : n - 1 - k) * a
        if (hu > 0) {
          s.seed = (s.seed * 1103515245 + 12345) & 0x7fffffff; d += s.seed / 0x7fffffff * hu * 0.03 * s.sr
          s.seed = (s.seed * 1103515245 + 12345) & 0x7fffffff; s.hd[k] = (s.seed / 0x3fffffff - 1) * hu * 0.12
        } else s.hd[k] = 0
        s.dly[k] = d | 0; s.rise[k] = s.dly[k]; s.live[k] = 0
        // the last chord's release for this voice is still pending (a short gate gap + humanize): let it fall ≥ 1 ms
        // before the new onset, else the onset came first and the pending fall then muted the voice for the whole chord
        if (s.fall[k] >= 0 && s.fall[k] + 48 > s.rise[k]) { s.fall[k] = s.rise[k] - 48 > 0 ? s.rise[k] - 48 : 0; if (s.rise[k] < s.fall[k] + 48) s.rise[k] = s.fall[k] + 48 }
      }
    } else if (!gin && s.g) for (let k = 0; k < n; k++) s.fall[k] = s.dly[k] // every voice keeps the full gate length
    s.g = gin
    const det = p[5] * 0.01, bass = root / 12 - 1
    for (let k = 0; k < n; k++) {
      if (s.rise[k] >= 0) { if (s.rise[k] === 0) { s.gt[k] = 1; s.live[k] = 1 } s.rise[k]-- }
      else if (free) { s.gt[k] = 1; s.live[k] = 1 }
      if (s.fall[k] >= 0) { if (s.fall[k] === 0) s.gt[k] = 0; s.fall[k]-- }
      // a voice follows the root only once it has been struck; before and after, it holds (release tails keep their chord)
      if (s.live[k] && gin) s.v[k] = (root + s.off[k] + det * FAN[k] + s.hd[k]) / 12
      o[k] = s.v[k]; o[16 + k] = s.gt[k] ? 10 : 0; o[32 + k] = bass
    }
    s.root = rv * 12; s.qe = q; s.ie = inv
  },

  // SVGA: a voice map. A linear twelve-key keyboard along the bottom of the screen (click a key to add or remove that
  // note — a custom chord), every voice a numbered block above its key (higher = higher), and a strum chart beside it:
  // one bar per voice, staggered in the order they are struck (drag it sideways to set STRUM).
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal
      const mod12 = x => ((x % 12) + 12) % 12
      const flat = s => s.replace(/♭/g, 'b')
      const BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0]
      k.frame({ sub: 'HARM·05 VOICE MAP' })
      const s = k.screen(8, 30, 384, 146) // 190 × 71 logical
      const lcdName = k.readout(8, 180, 110, 'CHORD'), lcdNotes = k.readout(122, 180, 186, 'NOTES LOW > HIGH'), lcdMode = k.readout(312, 180, 80, 'SOURCE')
      const C0 = 8, C1 = 139, C2 = 269, CW = 123
      k.stepper('quality', C0, 214, CW, { label: 'QUALITY', format: v => flat(QUAL[Math.round(v)][0]) })
      k.stepper('notes', C1, 214, CW, { label: 'VOICES', wrap: false, format: v => Math.round(v) + (Math.round(v) === 1 ? ' VOICE' : ' VOICES') })
      k.stepper('inv', C2, 214, CW, { label: 'INVERSION', wrap: false, format: v => { v = Math.round(v); return v === 0 ? 'ROOT POS' : (v > 0 ? '+' : '-') + Math.abs(v) + (v > 0 ? ' UP' : ' DOWN') } })
      k.stepper('voicing', C0, 248, CW, { label: 'VOICING' })
      k.stepper('scale', C1, 248, CW, { label: 'SCALE', format: v => Math.round(v) === 0 ? 'OFF·PARALLEL' : SCALES[Math.round(v)][0] })
      k.stepper('key', C2, 248, CW, { label: 'KEY' })
      const fStrum = v => Math.abs(v) < 0.5 ? 'BLOCK' : (v > 0 ? 'UP ' : 'DOWN ') + Math.abs(v).toFixed(0) + ' MS'
      k.slider('strum', C0, 282, CW, { label: 'STRUM', bipolar: true, format: fStrum })
      k.slider('detune', C1, 282, CW, { label: 'DETUNE', format: v => v.toFixed(0) + ' CT' })
      k.slider('human', C2, 282, CW, { label: 'HUMAN', format: v => Math.round(v * 100) + '%' })
      k.bay(6, 320, 388, 74)
      k.jackRow([['voct', 'in'], ['gate', 'in'], ['qual', 'in'], ['inv', 'in'], ['strum', 'in']], 6, 338, 388)
      k.jackRow([['voct', 'out'], ['gate', 'out'], ['bass', 'out']], 6, 374, 388)

      // ---- live state (the engine's gates and root when it runs; a preview strum from the params when it does not)
      const off = new Float64Array(8), tmp = new Float64Array(16), gates = new Float32Array(8), lit = new Uint8Array(8)
      let fRoot = 0, fq = -1, fi = 0, lastFrame = -1e9, lastGate = -1e9, simT = 0, tPrev = 0, mode = null
      h.on('frame', d => {
        if (!d.gt) return
        for (let v = 0; v < 8; v++) { if (d.gt[v] !== gates[v]) lastGate = performance.now(); gates[v] = d.gt[v] }
        fRoot = d.root; fq = d.qe; fi = d.ie; lastFrame = performance.now()
      })
      h.on('param', () => { simT = 0 })
      const live = () => h.powered && performance.now() - lastFrame < 400
      const C = { n: 0, q: 0, rootS: 0, rootPc: 0, pcs: 0, set: 0, name: '', notes: '' }
      function compute() {
        const lv = live(), n = Math.round(h.get('notes')), sc = h.get('scale') | 0
        const q = lv && fq >= 0 ? fq : h.get('quality') | 0, inv = lv ? fi : h.get('inv') | 0, rt = lv ? fRoot : 0
        let mask = 0; for (let i = 0; i < 12; i++) if (h.get('k' + i) > 0.5) mask |= 1 << i
        const base = build(off, tmp, q, mask, n, inv, h.get('voicing') | 0, sc, h.get('key') | 0, Math.round(rt))
        const rootS = Math.round(sc > 0 ? Math.round(rt) + base : rt)
        let pcs = 0, set = 0
        for (let v = 0; v < n; v++) { pcs |= 1 << mod12(rootS + off[v]); set |= 1 << mod12(off[v]) }
        C.n = n; C.q = q; C.rootS = rootS; C.rootPc = mod12(rootS); C.pcs = pcs; C.set = set
        let suf = null
        if (q !== CUSTOM && QMASK[q] === set) suf = QUAL[q][1]
        else for (let i = 0; i < CUSTOM; i++) if (QMASK[i] === set) { suf = QUAL[i][1]; break }
        if (suf === null) suf = set === 1 ? '' : q !== CUSTOM && sc === 0 ? QUAL[q][1] : '*'
        const lowPc = mod12(rootS + off[0])
        C.name = flat(NAMES[C.rootPc] + suf + (lowPc !== C.rootPc ? '/' + NAMES[lowPc] : ''))
        let str = ''; for (let v = 0; v < n; v++) str += (v ? ' ' : '') + NAMES[mod12(rootS + off[v])]
        C.notes = str
      }
      function togglePc(pc) { // keys edit the custom set; the first click copies the chord that is sounding
        compute()
        if ((h.get('quality') | 0) !== CUSTOM) { for (let i = 0; i < 12; i++) h.set('k' + i, C.set >> i & 1); h.set('quality', CUSTOM); k.sync('quality') }
        const iv = mod12(pc - C.rootPc), on = h.get('k' + iv) > 0.5
        let cnt = 0; for (let i = 0; i < 12; i++) if (h.get('k' + i) > 0.5) cnt++
        if (on && cnt <= 1) return
        h.set('k' + iv, on ? 0 : 1, true)
        h.set('notes', Math.max(1, Math.min(8, cnt + (on ? -1 : 1))), true); k.sync('notes')
      }

      // ---- geometry, in logical pixels
      const KX = 2, KW = 10, KY = 50, KH = 21, LT = 10, LB = 40, DIV = 125, SX = 129, SR = 188, RY = 8, RH = 6, SB = 56
      // the strum lane is STRUM on the rack's control contract (drag along it, magnetic BLOCK, ⇧/⌘ fine, dbl, wheel, right-click)
      h.control(s.canvas, 'strum', { axis: 'x', hit: (x, y) => x / s.scale >= SX - 2 && y / s.scale < SB, snap: v => Math.abs(v) < 6 ? 0 : Math.round(v), active: on => { mode = on ? 'strum' : null } })
      s.on({
        cursor: 'pointer',
        down(x, y) {
          if (x >= KX && x < KX + 12 * KW && y >= LT - 2) { togglePc(Math.floor((x - KX) / KW)); simT = 0; return }
          return false
        },
      })

      k.tick(t => {
        const dt = Math.min(0.2, Math.max(0, t - tPrev)); tPrev = t
        compute()
        const n = C.n, lv = live(), strum = h.get('strum'), sl = Math.max(-500, Math.min(500, h.live('strum'))), sim = !lv || performance.now() - lastGate > 3000 // sl: STRUM after its CV, drawn
        if (sim) { // nothing is gating the chord: strum it slowly as a preview
          simT += dt; if (simT > 2.6) simT = 0
          const stp = Math.abs(sl) / 1000
          for (let v = 0; v < 8; v++) lit[v] = v < n && simT >= (sl >= 0 ? v : n - 1 - v) * stp + 0.05 && simT < 1.5 ? 1 : 0
        } else for (let v = 0; v < 8; v++) lit[v] = v < n && gates[v] ? 1 : 0
        const hot = sim ? P.white : P.lime
        const sc = h.get('scale') | 0, key = h.get('key') | 0
        s.clear(P.void)

        // ---- header
        s.text(KX, 1, 'VOICE MAP', P.dim)
        const vt = VOICINGS[h.get('voicing') | 0]
        s.text(DIV - 3 - s.textW(vt), 1, vt, P.a2)
        s.rect(DIV, 0, 1, s.h, P.a0)

        // ---- lattice: one column per pitch class, voices as numbered blocks, low at the bottom
        for (let pc = 0; pc < 12; pc++) {
          const x = KX + pc * KW
          if (BLACK[pc]) s.dither(x, LT - 1, KW - 1, LB + 6 - LT, P.a0, 0.25)
          for (let y = LT; y < LB + 5; y += 4) s.px(x + 4, y, C.pcs >> pc & 1 ? P.a1 : P.a0)
        }
        const lo = off[0], range = Math.max(12, off[n - 1] - lo)
        const vx = v => KX + mod12(C.rootS + off[v]) * KW, vy = v => LB - Math.round((off[v] - lo) / range * (LB - LT))
        for (let v = 1; v < n; v++) { // the thread, in strum order (dotted)
          const x0 = vx(v - 1) + 4, y0 = vy(v - 1) + 2, x1 = vx(v) + 4, y1 = vy(v) + 2, m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1
          for (let i = 0; i <= m; i += 2) s.px(x0 + Math.round((x1 - x0) * i / m), y0 + Math.round((y1 - y0) * i / m), P.dim)
        }
        for (let v = 0; v < n; v++) {
          const x = vx(v), y = vy(v)
          s.rect(x - 1, y - 2, 11, 9, P.void); s.rect(x, y - 1, 9, 7, lit[v] ? hot : P.a2)
          if (!lit[v]) s.rect(x, y - 1, 9, 1, P.a3)
          s.text(x + 3, y, String(v + 1), P.black)
        }

        // ---- scale line and keyboard
        for (let pc = 0; pc < 12; pc++) {
          const x = KX + pc * KW, on = C.pcs >> pc & 1, isRoot = pc === C.rootPc
          let l = 0; for (let v = 0; v < n; v++) if (lit[v] && mod12(C.rootS + off[v]) === pc) l = 1
          if (sc > 0 && SCALES[sc][1].includes(mod12(pc - key))) s.rect(x, KY - 2, 9, 1, pc === key ? P.ink : P.a1)
          if (BLACK[pc]) {
            s.rect(x, KY, 9, 13, on ? (l ? hot : P.a2) : P.black); s.box(x, KY, 9, 13, on ? P.a3 : P.a1)
            if (!on) s.dither(x + 1, KY + 1, 7, 11, P.a0, 0.5)
          } else {
            s.rect(x, KY, 9, KH, on ? (l ? hot : P.a2) : P.ink)
            if (on && !l) s.rect(x, KY, 9, 1, P.a3)
            if (!on) s.rect(x, KY + KH - 2, 9, 2, P.dim)
            s.text(x + 3, KY + 13, NAMES[pc], on ? P.black : P.lo)
          }
          if (isRoot) { s.box(x - 1, KY - 1, 11, BLACK[pc] ? 15 : KH + 1, lv ? P.teal : P.a3); s.rect(x + 3, KY + (BLACK[pc] ? 9 : 7), 3, 3, P.black) }
        }

        // ---- strum chart: one bar per voice, staggered in the order they are struck
        const ed = mode === 'strum'
        s.text(SX, 1, 'STRUM', ed ? P.gold : P.dim)
        s.text(SR + 1 - s.textW(lv ? (sim ? 'IDLE' : 'LIVE') : 'PREVIEW'), 1, lv ? (sim ? 'IDLE' : 'LIVE') : 'PREVIEW', lv && !sim ? P.lime : P.dim)
        for (let v = 0; v < 8; v++) {
          const y = RY + (7 - v) * RH
          if (v >= n) { for (let x = SX + 6; x <= SR; x += 4) s.px(x, y + 2, P.a0); s.text(SX, y, String(v + 1), P.a0); continue }
          const ord = Math.abs(sl) < 0.5 ? 0 : sl > 0 ? v : n - 1 - v, x0 = SX + 6 + ord * 5
          s.text(SX, y, String(v + 1), lit[v] ? hot : P.a2)
          for (let x = SX + 6; x < x0; x += 2) s.px(x, y + 2, P.a1)
          s.rect(x0, y, SR + 1 - x0, 5, lit[v] ? hot : P.a1); s.rect(x0, y, 1, 5, lit[v] ? P.white : ed ? P.gold : P.a3)
        }
        const span = Math.abs(strum) * (n - 1)
        s.rect(SX, SB, SR + 1 - SX, 1, P.a0)
        s.text(SX, 58, flat(fStrum(strum)), ed ? P.gold : P.ink)
        if (span >= 0.5) { const sp = '=' + span.toFixed(0); s.text(SR + 1 - s.textW(sp), 58, sp, P.dim) }
        const qp = h.get('quality') | 0, qn = flat(QUAL[C.q][0]).replace('/', '-')
        s.text(SX, 64, 'Q ' + qn, C.q !== qp ? P.teal : P.a2) // teal: the QUAL input moved it
        const iv = (lv ? fi : h.get('inv') | 0), it = 'INV' + (iv > 0 ? '+' : iv < 0 ? '' : ' ') + iv
        s.text(SR + 1 - s.textW(it), 64, it, lv && iv !== (h.get('inv') | 0) ? P.teal : P.a2)

        lcdName.set(C.name); lcdNotes.set(C.notes); lcdMode.set(lv ? (sim ? 'IDLE' : 'LIVE') : 'PREVIEW')
        k.status(C.name)
      }, 20)
    },
  } },

  // The interface: a pitch-class clock. Lit stations are the chord's notes, joined into its polygon; inside, every
  // voice is a bead on its note's spoke (further out = higher), threaded in strum order. Click a station to add or
  // remove that note (a custom chord). The right column is the catalogue: quality chips and stepped rows.
  ui(root, h) {
    const W = h.width, H = h.height, A = h.accent
    const { canvas: cv, ctx: g, dpr } = h.canvas()
    const CX = 126, CY = 184, RS = 86, RB = 106, RP = RS - 15 // stations, bezel, polygon
    const X0 = 258, CW = 130                                   // right column
    const GY = 60, GH = 13, GW = (CW - 4) / 3                  // quality grid
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    ;['voct', 'gate', 'qual', 'inv', 'strum'].forEach((id, k) => place(id, 'in', 34 + k * 44, 364))
    ;['voct', 'gate', 'bass'].forEach((id, k) => place(id, 'out', 274 + k * 46, 364))
    const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
    const [ar, ag, ab] = rgb(A)
    const micro = (s, x, y, color = '#ffffff70', align = 'left') => { g.textAlign = align; g.fillStyle = color; g.font = '6px Silkscreen, monospace'; g.fillText(s, x, y) }
    const ang = pc => pc / 12 * TAU - Math.PI / 2
    const mod12 = x => ((x % 12) + 12) % 12
    const rows = [ // stepped rows: id, label, y, cells, first value
      { id: 'notes', label: 'VOICES', y: 160, n: 8, v0: 1 }, { id: 'inv', label: 'INVERSION', y: 182, n: 9, v0: -4 },
      { id: 'voicing', label: 'VOICING', y: 204, n: 6, v0: 0 }, { id: 'scale', label: 'SCALE', y: 270, n: 10, v0: 0 }, { id: 'key', label: 'KEY', y: 292, n: 12, v0: 0 },
    ]
    const sliders = [{ id: 'strum', label: 'STRUM', x: X0, y: 232, w: CW }, { id: 'detune', label: 'DETUNE', x: X0, y: 254, w: 60 }, { id: 'human', label: 'HUMAN', x: X0 + 70, y: 254, w: 60 }]

    // ---- static layer
    const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height
    function buildBg() {
      const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#23222ef0'); gr.addColorStop(0.45, '#11111af4'); gr.addColorStop(1, '#08080df6')
      b.fillStyle = gr; b.beginPath(); b.roundRect(0, 0, W, H, 14); b.fill()
      b.save(); b.beginPath(); b.roundRect(0, 0, W, H, 14); b.clip()
      const sky = b.createRadialGradient(CX - 40, CY - 70, 10, CX, CY, 230) // a violet dusk behind the dial
      sky.addColorStop(0, \`rgba(\${ar},\${ag},\${ab},0.26)\`); sky.addColorStop(0.5, \`rgba(\${ar},\${ag},\${ab},0.07)\`); sky.addColorStop(1, \`rgba(\${ar},\${ag},\${ab},0)\`)
      b.fillStyle = sky; b.fillRect(0, 0, W, H)
      b.fillStyle = '#ffffff05'; for (let y = 3; y < H; y += 3) b.fillRect(0, y, W, 1)
      const sh = b.createLinearGradient(0, 0, 0, 46); sh.addColorStop(0, '#ffffff16'); sh.addColorStop(1, '#ffffff00'); b.fillStyle = sh; b.fillRect(0, 0, W, 46)
      b.restore()
      b.strokeStyle = '#ffffff1c'; b.lineWidth = 1; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 14); b.stroke()
      b.fillStyle = A; b.globalAlpha = 0.6; b.fillRect(14, 0.5, W - 28, 1); b.globalAlpha = 1
      b.fillStyle = A; b.font = '11px Michroma, sans-serif'; b.letterSpacing = '4px'; b.fillText('CHORD', 16, 25); b.letterSpacing = '0px'
      b.fillStyle = '#ffffff66'; b.font = '6px Silkscreen, monospace'; b.fillText('HARM·Ø5 ▸ ONE VOLTAGE, MANY VOICES', 16, 37)
      b.fillText('POLY·16 ── THE SHAPE OF AN AGREEMENT', 16, 46)
      // the dial: a dark glass lens
      const lens = b.createRadialGradient(CX - 36, CY - 50, 6, CX, CY, RB + 4)
      lens.addColorStop(0, '#2c2a40'); lens.addColorStop(0.55, '#0d0d16'); lens.addColorStop(1, '#040408')
      b.fillStyle = lens; b.beginPath(); b.arc(CX, CY, RB + 4, 0, TAU); b.fill()
      b.strokeStyle = '#ffffff26'; b.lineWidth = 1; b.beginPath(); b.arc(CX, CY, RB + 3.5, 0, TAU); b.stroke()
      b.strokeStyle = '#000000aa'; b.lineWidth = 2; b.beginPath(); b.arc(CX, CY, RB + 1.5, 0, TAU); b.stroke()
      b.lineWidth = 0.5
      for (let r = 22; r <= RP; r += 12.25) { b.strokeStyle = '#ffffff10'; b.beginPath(); b.arc(CX, CY, r, 0, TAU); b.stroke() } // octave rings
      for (let k = 0; k < 12; k++) { const a = ang(k); b.strokeStyle = '#ffffff0c'; b.beginPath(); b.moveTo(CX + Math.cos(a) * 12, CY + Math.sin(a) * 12); b.lineTo(CX + Math.cos(a) * (RS - 12), CY + Math.sin(a) * (RS - 12)); b.stroke() }
      const sp = b.createRadialGradient(CX - 40, CY - 62, 0, CX - 40, CY - 62, 60); sp.addColorStop(0, '#ffffff22'); sp.addColorStop(1, '#ffffff00')
      b.fillStyle = sp; b.beginPath(); b.ellipse(CX - 36, CY - 60, 62, 30, -0.6, 0, TAU); b.fill()
      // LCD
      const lcd = b.createLinearGradient(0, 10, 0, 50); lcd.addColorStop(0, '#171230'); lcd.addColorStop(1, '#07050f')
      b.fillStyle = lcd; b.beginPath(); b.roundRect(X0, 10, CW, 42, 7); b.fill()
      b.strokeStyle = '#000'; b.lineWidth = 2; b.stroke(); b.lineWidth = 1; b.strokeStyle = A + '40'; b.beginPath(); b.roundRect(X0 + 1, 11, CW - 2, 40, 6); b.stroke()
      // jack rail
      b.fillStyle = '#00000060'; b.beginPath(); b.roundRect(6, 334, W - 12, 60, 10); b.fill(); b.strokeStyle = '#ffffff10'; b.stroke()
      b.font = '6px Silkscreen, monospace'; b.fillStyle = '#ffffff66'; b.fillText('IN', 12, 344); b.fillStyle = A; b.fillText('OUT · POLY', 252, 344)
      b.strokeStyle = '#ffffff1a'; b.setLineDash([2, 3]); b.beginPath(); b.moveTo(244.5, 340); b.lineTo(244.5, 388); b.stroke(); b.setLineDash([])
    }
    let dead = false
    buildBg(); document.fonts?.ready.then(() => { if (!dead) { buildBg(); h.wake() } })

    // ---- live state
    const off = new Float64Array(8), tmp = new Float64Array(16), gates = new Float32Array(8), glow = new Float32Array(8), prevG = new Float32Array(8)
    let fRoot = 0, fq = -1, fi = 0, lastFrame = -1e9, lastGate = -1e9, simT = 0
    h.on('frame', d => {
      if (!d.gt) return
      for (let k = 0; k < 8; k++) { if (d.gt[k] !== gates[k]) lastGate = performance.now(); gates[k] = d.gt[k] }
      fRoot = d.root; fq = d.qe; fi = d.ie; lastFrame = performance.now()
    })
    const live = () => performance.now() - lastFrame < 400
    const C = { n: 0, q: 0, rootS: 0, rootPc: 0, pcs: 0, set: 0, name: '', notes: '' } // the chord as it sounds right now
    function compute() {
      const lv = live(), n = Math.round(h.get('notes')), sc = h.get('scale') | 0
      const q = lv && fq >= 0 ? fq : h.get('quality') | 0, inv = lv ? fi : h.get('inv') | 0, rt = lv ? fRoot : 0
      let mask = 0; for (let k = 0; k < 12; k++) if (h.get('k' + k) > 0.5) mask |= 1 << k
      const base = build(off, tmp, q, mask, n, inv, h.get('voicing') | 0, sc, h.get('key') | 0, Math.round(rt))
      const rootS = Math.round(sc > 0 ? Math.round(rt) + base : rt)
      let pcs = 0, set = 0
      for (let k = 0; k < n; k++) { pcs |= 1 << mod12(rootS + off[k]); set |= 1 << mod12(off[k]) }
      C.n = n; C.q = q; C.rootS = rootS; C.rootPc = mod12(rootS); C.pcs = pcs; C.set = set
      // its name: look the sounding set up in the catalogue (a scale may have turned MAJ into something else)
      let suf = null
      if (q !== CUSTOM && QMASK[q] === set) suf = QUAL[q][1]
      else for (let k = 0; k < CUSTOM; k++) if (QMASK[k] === set) { suf = QUAL[k][1]; break }
      if (suf === null) suf = set === 1 ? '' : q !== CUSTOM && sc === 0 ? QUAL[q][1] : '*'
      const lowPc = mod12(rootS + off[0])
      C.name = NAMES[C.rootPc] + suf + (lowPc !== C.rootPc ? '/' + NAMES[lowPc] : '')
      let s = ''; for (let k = 0; k < n; k++) s += (k ? ' ' : '') + NAMES[mod12(rootS + off[k])]
      C.notes = s
    }

    // ---- gestures
    let active = null, hover = null
    const cellAt = (r, x) => Math.max(0, Math.min(r.n - 1, Math.floor((x - X0) / (CW / r.n))))
    function zoneAt(x, y) {
      for (let pc = 0; pc < 12; pc++) { const a = ang(pc); if (Math.hypot(x - CX - Math.cos(a) * RS, y - CY - Math.sin(a) * RS) < 12) return { id: 'pc', pc, cursor: 'pointer' } }
      if (x >= X0 && x <= X0 + CW && y >= GY && y < GY + 6 * (GH + 2)) {
        const k = Math.floor((y - GY) / (GH + 2)) * 3 + Math.min(2, Math.floor((x - X0) / (GW + 2)))
        return { id: 'q', k, cursor: 'pointer' }
      }
      for (const r of rows) if (x >= X0 - 4 && x <= X0 + CW + 4 && y >= r.y - 1 && y <= r.y + 13) return { id: r.id, row: r, cursor: 'pointer' }
      for (const s of sliders) if (x >= s.x - 4 && x <= s.x + s.w + 4 && y >= s.y - 9 && y <= s.y + 9) return { id: s.id, sl: s, cursor: 'ew-resize' }
      return null
    }
    function apply(z, x) { if (z.row) h.set(z.id, z.row.v0 + cellAt(z.row, x)) }
    function togglePc(pc) { // stations edit the custom set; the first click copies the chord that is sounding
      compute()
      if ((h.get('quality') | 0) !== CUSTOM) { for (let k = 0; k < 12; k++) h.set('k' + k, C.set >> k & 1); h.set('quality', CUSTOM) }
      const iv = mod12(pc - C.rootPc), on = h.get('k' + iv) > 0.5
      let cnt = 0; for (let k = 0; k < 12; k++) if (h.get('k' + k) > 0.5) cnt++
      if (on && cnt <= 1) return
      h.set('k' + iv, on ? 0 : 1, true)
      h.set('notes', Math.max(1, Math.min(8, cnt + (on ? -1 : 1))), true) // one voice per chosen note
    }
    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    // the three rails are on the rack's control contract (drag along either axis 200 px = full range, ⇧/⌘ fine, magnetic
    // BLOCK for STRUM, double-click = default, rested wheel, right-click = typed value)
    for (const sl of sliders) h.control(cv, sl.id, { axis: 'x', hit: (x, y) => zoneAt(x, y)?.id === sl.id && !!zoneAt(x, y).sl,
      snap: sl.id === 'strum' ? v => Math.abs(v) < 6 ? 0 : Math.round(v) : undefined, active: on => { active = on ? { id: sl.id, sl } : null; simT = 0 } })
    // stepped rows: press / slide across the cells (direct); they share the wheel, double-click and typed entry
    for (const r of rows) h.control(cv, r.id, { drag: false, hit: (x, y) => zoneAt(x, y)?.row === r })
    h.control(cv, 'quality', { drag: false, dbl: false, hit: (x, y) => zoneAt(x, y)?.id === 'q' }) // the grid: click picks; wheel steps, right-click types a name
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), z = zoneAt(x, y); if (!z || z.sl) return
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
      active = z; simT = 0
      if (z.id === 'pc') togglePc(z.pc)
      else if (z.id === 'q') h.set('quality', z.k, true)
      else apply(z, x)
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (active) { if (active.row) apply(active, x) }
      else { hover = zoneAt(x, y); cv.style.cursor = hover ? hover.cursor : 'default' }
    })
    const end = () => { if (!active || active.sl) return; const z = active; active = null; if (z.row) h.set(z.id, h.get(z.id), true) }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end)
    cv.addEventListener('pointerleave', () => { hover = null })
    h.on('param', () => { simT = 0 })

    function rowValue(id) {
      const v = h.get(id)
      if (id === 'notes') return v + (v === 1 ? ' VOICE' : ' VOICES')
      if (id === 'inv') return v === 0 ? 'ROOT POSITION' : (v > 0 ? '+' : '−') + Math.abs(v) + (v > 0 ? ' UP' : ' DOWN')
      if (id === 'voicing') return VOICINGS[v]
      if (id === 'scale') return v === 0 ? 'OFF · PARALLEL' : SCALES[v][0]
      return (h.get('scale') | 0) === 0 ? NAMES[v] + ' · IDLE' : NAMES[v]
    }

    function draw(t, dt) {
      const now = t * 1000; dt = Math.min(0.05, dt)
      compute()
      const n = C.n, lv = live(), strum = Math.max(-500, Math.min(500, h.live('strum'))) // STRUM after its CV
      // which voices are sounding: the engine's gates, or (engine off / no gate activity) a slow preview strum
      const sim = !lv || now - lastGate > 3000
      if (sim) {
        simT += dt; if (simT > 2.6) simT = 0
        const stp = Math.abs(strum) / 1000
        for (let k = 0; k < n; k++) { const on = simT >= (strum >= 0 ? k : n - 1 - k) * stp + 0.05 && simT < 1.5; glow[k] = on ? Math.min(1, glow[k] + dt * 14) : glow[k] * Math.pow(0.03, dt) }
      } else for (let k = 0; k < n; k++) glow[k] = gates[k] ? Math.min(1, glow[k] + dt * 22) : glow[k] * Math.pow(0.02, dt)
      for (let k = n; k < 8; k++) glow[k] = 0

      g.clearRect(0, 0, W, H); g.drawImage(bg, 0, 0, W, H)

      // ---- bezel: the key's scale tones, when a scale is on
      const sc = h.get('scale') | 0, key = h.get('key') | 0
      for (let pc = 0; pc < 12; pc++) {
        const a = ang(pc), inScale = sc > 0 && SCALES[sc][1].includes(mod12(pc - key))
        g.strokeStyle = inScale ? \`rgba(\${ar},\${ag},\${ab},0.8)\` : '#ffffff22'; g.lineWidth = inScale ? 3 : 1.5; g.lineCap = 'round'
        g.beginPath(); g.arc(CX, CY, RB - 3, a - 0.2, a + 0.2); g.stroke()
        if (sc > 0 && pc === key) { g.fillStyle = '#fff'; g.beginPath(); g.arc(CX + Math.cos(a) * (RB - 3), CY + Math.sin(a) * (RB - 3), 2.2, 0, TAU); g.fill() }
      }
      g.lineCap = 'butt'

      // ---- the polygon of the chord
      let cnt = 0, sum = 0
      for (let k = 0; k < n; k++) sum += glow[k]
      const lit = n ? sum / n : 0
      g.beginPath()
      for (let pc = 0; pc < 12; pc++) if (C.pcs >> pc & 1) { const a = ang(pc), x = CX + Math.cos(a) * RP, y = CY + Math.sin(a) * RP; cnt++ ? g.lineTo(x, y) : g.moveTo(x, y) }
      if (cnt > 1) {
        g.closePath()
        const pf = g.createRadialGradient(CX, CY, 4, CX, CY, RP)
        pf.addColorStop(0, \`rgba(\${ar},\${ag},\${ab},\${0.08 + lit * 0.2})\`); pf.addColorStop(1, \`rgba(\${ar},\${ag},\${ab},\${0.22 + lit * 0.3})\`)
        g.fillStyle = pf; g.fill()
        g.strokeStyle = A; g.lineWidth = 1.5; g.lineJoin = 'round'; g.shadowColor = A; g.shadowBlur = 4 + lit * 12; g.stroke(); g.shadowBlur = 0
      }

      // ---- voices: beads on the spokes, threaded low → high
      const lo = off[0], range = Math.max(12, off[n - 1] - lo), R1 = 22, R2 = RP - 9
      g.strokeStyle = '#ffffff50'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath()
      for (let k = 0; k < n; k++) { const a = ang(mod12(C.rootS + off[k])), r = R1 + (off[k] - lo) / range * (R2 - R1), x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y) }
      g.stroke(); g.setLineDash([])
      for (let k = 0; k < n; k++) {
        const a = ang(mod12(C.rootS + off[k])), r = R1 + (off[k] - lo) / range * (R2 - R1), x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r, gl = glow[k]
        const bead = g.createRadialGradient(x - 1, y - 1.2, 0.2, x, y, 4.5)
        bead.addColorStop(0, '#fff'); bead.addColorStop(0.5, gl > 0.3 ? '#efe4ff' : A); bead.addColorStop(1, '#0a0812')
        g.fillStyle = bead; g.shadowColor = A; g.shadowBlur = gl * 12; g.beginPath(); g.arc(x, y, 3.2 + gl * 1.6, 0, TAU); g.fill(); g.shadowBlur = 0
        micro(String(k + 1), x + Math.cos(a + 1.1) * 8, y + Math.sin(a + 1.1) * 8 + 2, \`rgba(255,255,255,\${0.45 + gl * 0.5})\`, 'center')
      }

      // ---- stations
      for (let pc = 0; pc < 12; pc++) {
        const a = ang(pc), x = CX + Math.cos(a) * RS, y = CY + Math.sin(a) * RS, on = C.pcs >> pc & 1, isRoot = pc === C.rootPc
        let gl = 0; for (let k = 0; k < n; k++) if (mod12(C.rootS + off[k]) === pc && glow[k] > gl) gl = glow[k]
        const hot = hover?.id === 'pc' && hover.pc === pc
        const orb = g.createRadialGradient(x - 3, y - 4, 0.5, x, y, 10)
        if (on) { orb.addColorStop(0, '#fff'); orb.addColorStop(0.35, \`rgba(\${Math.min(255, ar + 40 * gl)},\${Math.min(255, ag + 60 * gl)},\${ab},1)\`); orb.addColorStop(1, \`rgba(\${ar >> 2},\${ag >> 2},\${ab >> 2},1)\`) }
        else { orb.addColorStop(0, hot ? '#8a8aa0' : '#55556a'); orb.addColorStop(0.5, '#1c1c28'); orb.addColorStop(1, '#07070c') }
        g.fillStyle = orb; g.shadowColor = A; g.shadowBlur = on ? 4 + gl * 16 : 0
        g.beginPath(); g.arc(x, y, on ? 9.5 : 8, 0, TAU); g.fill(); g.shadowBlur = 0
        g.strokeStyle = on ? '#ffffff90' : hot ? '#ffffff70' : '#ffffff28'; g.lineWidth = 1; g.stroke()
        if (isRoot) { g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 12.5, 0, TAU); g.stroke() }
        micro(NAMES[pc], x + 0.5, y + 2.5, on ? '#0a0614' : '#ffffff90', 'center')
      }
      // hub: the root
      const hub = g.createRadialGradient(CX - 3, CY - 4, 0.5, CX, CY, 11)
      hub.addColorStop(0, '#fff'); hub.addColorStop(0.4, '#cfc4e8'); hub.addColorStop(1, '#3a3350')
      g.fillStyle = hub; g.beginPath(); g.arc(CX, CY, 9, 0, TAU); g.fill()
      micro(NAMES[C.rootPc], CX + 0.5, CY + 2.5, '#0a0614', 'center')

      // ---- LCD: the chord's name
      g.textAlign = 'left'; g.font = '27px VT323, monospace'; g.fillStyle = '#efe6ff'; g.shadowColor = A; g.shadowBlur = 9
      let nm = C.name; while (nm.length > 3 && g.measureText(nm).width > CW - 14) nm = nm.slice(0, -1)
      g.fillText(nm, X0 + 8, 35); g.shadowBlur = 0
      micro(C.notes, X0 + 8, 46, \`rgba(\${ar},\${ag},\${ab},0.95)\`)
      micro(lv ? (sim ? 'IDLE' : 'LIVE') : 'PREVIEW', X0 + CW - 7, 21, lv && !sim ? '#fff' : '#ffffff55', 'right')

      // ---- quality chips
      const qp = h.get('quality') | 0
      for (let k = 0; k < QN; k++) {
        const x = X0 + (k % 3) * (GW + 2), y = GY + Math.floor(k / 3) * (GH + 2), on = k === qp, eff = k === C.q && !on, hot = hover?.id === 'q' && hover.k === k
        const cg = g.createLinearGradient(0, y, 0, y + GH)
        if (on) { cg.addColorStop(0, '#e2d2ff'); cg.addColorStop(1, A) } else { cg.addColorStop(0, hot ? '#3b3a4c' : '#2a2936'); cg.addColorStop(1, '#14141c') }
        g.fillStyle = cg; if (on) { g.shadowColor = A; g.shadowBlur = 8 }
        g.beginPath(); g.roundRect(x, y, GW, GH, 6.5); g.fill(); g.shadowBlur = 0
        g.strokeStyle = eff ? '#fff' : on ? '#ffffff80' : '#ffffff1c'; g.lineWidth = 1; g.beginPath(); g.roundRect(x + 0.5, y + 0.5, GW - 1, GH - 1, 6); g.stroke()
        micro(QUAL[k][0], x + GW / 2, y + 9, on ? '#120a22' : k === CUSTOM ? \`rgba(\${ar},\${ag},\${ab},0.95)\` : '#ffffffb0', 'center')
      }

      // ---- stepped rows
      for (const r of rows) {
        const v = h.get(r.id), sel = Math.round(v - r.v0), cw = CW / r.n, on = active?.id === r.id || hover?.id === r.id
        const idle = r.id === 'key' && sc === 0
        micro(r.label, X0, r.y + 4, on ? A : '#ffffff80'); micro(rowValue(r.id), X0 + CW, r.y + 4, on ? '#fff' : '#ffffff60', 'right')
        for (let c = 0; c < r.n; c++) {
          const x = X0 + c * cw, y = r.y + 7
          let fillc = '#ffffff12', glowc = 0
          if (r.id === 'notes') { if (c < n) { fillc = \`rgba(\${ar},\${ag},\${ab},\${0.4 + 0.6 * glow[c]})\`; glowc = glow[c] } }
          else if (r.id === 'inv') { const lo2 = Math.min(4, sel), hi2 = Math.max(4, sel); if (c >= lo2 && c <= hi2) fillc = c === sel ? A : \`rgba(\${ar},\${ag},\${ab},0.4)\`; if (c === 4 && sel !== 4) fillc = '#ffffff60' }
          else if (r.id === 'key') { const black = [1, 3, 6, 8, 10].includes(c); fillc = c === sel ? (idle ? '#ffffff50' : A) : black ? '#00000080' : '#ffffff1e' }
          else if (c === sel) fillc = A
          g.fillStyle = fillc; g.shadowColor = A; g.shadowBlur = glowc * 8
          g.beginPath(); g.roundRect(x + 0.5, y, cw - 1.5, 6, 2); g.fill(); g.shadowBlur = 0
        }
        if (r.id === 'inv' && lv && fi !== v) { g.fillStyle = '#ff7a1a'; g.fillRect(X0 + (fi - r.v0) * cw + cw / 2 - 2, r.y + 14, 4, 2) } // where the INV CV has it
      }

      // ---- sliders
      for (const s of sliders) {
        const t = h.norm(s.id), on = active?.id === s.id || hover?.id === s.id, v = h.get(s.id)
        const txt = s.id === 'strum' ? (Math.abs(v) < 0.5 ? 'BLOCK' : (v > 0 ? '↑ UP ' : '↓ DOWN ') + Math.abs(v).toFixed(0) + ' MS') : s.id === 'detune' ? v.toFixed(0) + ' CT' : Math.round(v * 100) + '%'
        micro(s.label, s.x, s.y - 5, on ? A : '#ffffff80'); micro(txt, s.x + s.w, s.y - 5, on ? '#fff' : '#ffffff60', 'right')
        g.fillStyle = '#ffffff18'; g.fillRect(s.x, s.y, s.w, 3)
        g.fillStyle = \`rgba(\${ar},\${ag},\${ab},0.75)\`
        if (s.id === 'strum') { const zx = s.x + s.w / 2, cx = s.x + s.w * t; g.fillRect(Math.min(zx, cx), s.y, Math.abs(cx - zx), 3); g.fillStyle = '#ffffff70'; g.fillRect(zx - 0.5, s.y - 2, 1, 7) }
        else g.fillRect(s.x, s.y, s.w * t, 3)
        g.fillStyle = on ? '#fff' : '#d8dde4'; g.shadowColor = A; g.shadowBlur = on ? 8 : 3
        g.beginPath(); g.roundRect(s.x + s.w * t - 2.5, s.y - 4, 5, 11, 2.5); g.fill(); g.shadowBlur = 0
        if (s.id === 'strum') { const lt = Math.max(0, Math.min(1, h.norm('strum', h.live('strum')))); if (Math.abs(lt - t) * s.w > 1) { g.fillStyle = '#ff7a1a'; g.fillRect(s.x + s.w * lt - 1, s.y - 2, 2, 7) } } // where the STRUM CV has it
      }
      g.textAlign = 'left'
    }
    const stop = h.tick(draw, 30)
    return { destroy() { dead = true; stop() } }
  },
}
`;export{t as default};
