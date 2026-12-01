const e=`// LOOPER — a loop of tape drawn as what it is: a ring. Whatever is patched in is recorded inside the DSP (30 s per
// channel, allocated once). The first recording sets the loop length; every later REC is an overdub that lets the old
// layer decay by FDBK. Varispeed runs from −2× to +2× through zero (reverse, stopped) and tracks 1 V/oct, so a loop can
// be played as a melody. A start/length window is dragged directly on the ring; every jump of the playhead (window
// seam, reset, a moved window) is crossfaded against the old head, and the recording's own seam is baked with pre-roll.
const TAU = Math.PI * 2, MAXS = 30, NB = 512
const sat = x => x > 6 ? 6 + 6 * Math.tanh((x - 6) / 6) : x < -6 ? -6 - 6 * Math.tanh((-x - 6) / 6) : x

export default {
  id: 'looper', name: 'LOOPER', category: 'effect', hp: 18, height: 400, chrome: 'none', poly: false, version: '1.1.0', author: 'hronir',
  material: 'graphite', accent: '#b6f23c',
  description: 'Stereo tape looper, recorded inside the module (up to 30 s). First REC sets the loop length, later REC overdubs while the old layer decays by FDBK. Varispeed −2×…+2× through reverse and stop, 1 V/oct speed input for melodic loops, a start/length window with click-free seams, wow & flutter. REC by toggle or gate; EOL fires at each loop end. Drop an audio file on the ring to load it as the loop.',
  inputs: [
    { id: 'l', name: 'IN L', kind: 'audio' }, { id: 'r', name: 'IN R', kind: 'audio', default: NaN }, // R unpatched → normalled to L
    { id: 'rec', name: 'REC', kind: 'gate' }, { id: 'voct', name: 'V/OCT', kind: 'pitch' },
    { id: 'start', name: 'START', kind: 'cv' }, { id: 'reset', name: 'RESET', kind: 'trig' },
  ],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }, { id: 'eol', name: 'EOL', kind: 'trig' }],
  params: [
    { id: 'rec', name: 'REC', min: 0, max: 1, default: 0, step: 1, widget: 'toggle' },
    { id: 'play', name: 'PLAY', min: 0, max: 1, default: 1, step: 1, widget: 'toggle' },
    { id: 'clear', name: 'CLEAR', min: 0, max: 1, default: 0, step: 1, widget: 'button' },
    { id: 'speed', name: 'SPEED', min: -2, max: 2, default: 1, unit: '×', size: 'l' },
    { id: 'start', name: 'START', min: 0, max: 1, default: 0 },
    { id: 'len', name: 'LENGTH', min: 0.005, max: 1, default: 1 },
    { id: 'fdbk', name: 'FDBK', min: 0, max: 1, default: 0.9 },   // how much of the old layer survives an overdub pass
    { id: 'wow', name: 'WOW', min: 0, max: 1, default: 0 },
    { id: 'mon', name: 'MONITOR', min: 0, max: 1, default: 1 },   // input passed through to the outputs
    { id: 'level', name: 'LEVEL', min: 0, max: 2, default: 1 },
  ],
  // mode: 0 empty · 1 recording · 2 play · 3 overdub · 4 stopped
  publish: ['pk', 'mode', 'ph', 'secs', 'bins', 'ws', 'wl', 'rate'],
  live: { speed: 'sv' }, // START follows through its own published ws
  init(sr) {
    const N = Math.round(sr * MAXS), XF = Math.max(16, Math.round(sr * 0.01))
    return {
      sr, sv: 1, N, XF, bl: new Float32Array(N), br: new Float32Array(N), preL: new Float32Array(XF), preR: new Float32Array(XF), pw: 0,
      pk: new Float32Array(NB), L: 0, st: 0, n: 0, C: 64, sh: 6, bin: 0, acc: 0, cc: 0,
      pos: 0, rel: 0, bpos: 0, brate: 0, xf: 0, xfN: 1, wi: 0, od: 0, ob: -1, oacc: 0, g: 0, run: 0,
      kr: 1 - Math.exp(-1 / (0.05 * sr)), ko: 1 - Math.exp(-1 / (0.004 * sr)), kg: 1 - Math.exp(-1 / (0.003 * sr)),
      recP: false, clrP: false, clrReq: 0, keep: 0, rstP: false, trig: 0, wp: 0, fp: 0, drift: 0, seed: 12345, src: null, rl: 0, rr: 0,
      mode: 0, ph: 0, secs: 0, bins: 0, ws: 0, wl: 1, rate: 0, cnt: 0,
    }
  },
  // the interface saves the tape with the patch: it announces the save (keep), pulls a copy, and stores it with h.data
  onMessage(s, msg) { if (msg === 'keep') s.keep = 1 },
  onPull(s, key) {
    if (key !== 'loop' || s.L < 64) return null
    const n = s.L, l = new Float32Array(n), r = new Float32Array(n)
    for (let k = 0; k < n; k++) { l[k] = s.bl[k] * 0.2; r[k] = s.br[k] * 0.2 }
    return { channels: [l, r], sampleRate: s.sr, name: 'tape · ' + (n / s.sr).toFixed(1) + ' s' }
  },
  // a dropped / stored audio file becomes the loop (copied into the preallocated tape, never reallocated)
  onData(s, key, v) {
    if ((key !== 'loop' && key !== 'sample') || !v?.channels?.length) return
    if (v.channels[0] === s.src) return // the engine re-sends data after every patch edit: don't wipe overdubs
    if (s.keep) { s.keep = 0; s.src = v.channels[0]; return } // our own tape coming back from the interface after it was saved
    s.src = v.channels[0]
    const a = v.channels[0], b = v.channels[1] ?? a, n = Math.min(a.length, s.N)
    if (n < 64) return
    let C = 64, sh = 6
    while (n > NB * C) { C *= 2; sh++ }
    s.pk.fill(0)
    for (let k = 0; k < n; k++) {
      const x = a[k] * 5, y = b[k] * 5
      s.bl[k] = x; s.br[k] = y
      const m = Math.max(x < 0 ? -x : x, y < 0 ? -y : y), q = k >> sh
      if (m > s.pk[q]) s.pk[q] = m
    }
    s.C = C; s.sh = sh; s.L = n; s.st = 2; s.pos = 0; s.rel = 0; s.xf = 0; s.g = 0; s.od = 0; s.wi = 0; s.ob = -1; s.clrReq = 0
  },
  // 4-point Hermite read on the circular loop → s.rl / s.rr
  read(s, pos) {
    const L = s.L, bl = s.bl, br = s.br
    let i1 = pos | 0
    const f = pos - i1
    if (i1 >= L) i1 -= L
    let i0 = i1 - 1; if (i0 < 0) i0 += L
    let i2 = i1 + 1; if (i2 >= L) i2 -= L
    let i3 = i2 + 1; if (i3 >= L) i3 -= L
    let y0 = bl[i0], y1 = bl[i1], y2 = bl[i2], y3 = bl[i3]
    s.rl = ((((0.5 * (y3 - y0) + 1.5 * (y1 - y2)) * f + (y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3)) * f + 0.5 * (y2 - y0)) * f) + y1
    y0 = br[i0]; y1 = br[i1]; y2 = br[i2]; y3 = br[i3]
    s.rr = ((((0.5 * (y3 - y0) + 1.5 * (y1 - y2)) * f + (y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3)) * f + 0.5 * (y2 - y0)) * f) + y1
  },
  // end of the first recording: the loop length is fixed and its tail is blended into the pre-roll (what was heard
  // just before REC), so the last sample leads into the first one — the raw ring has no seam
  finish(s, p) {
    const L = s.n
    if (L < 64) { s.st = 0; s.L = 0; return }
    let xf = s.XF; if (xf > L >> 1) xf = L >> 1
    for (let k = 0; k < xf; k++) {
      const f = (k + 1) / (xf + 1), j = L - xf + k
      let q = s.pw - xf + k; if (q < 0) q += s.XF
      s.bl[j] += (s.preL[q] - s.bl[j]) * f
      s.br[j] += (s.preR[q] - s.br[j]) * f
    }
    if (s.cc > 0 && s.bin < NB) s.pk[s.bin] = s.acc
    s.L = L; s.st = 2; s.pos = 0; s.rel = 0; s.xf = 0; s.g = 0; s.run = p[1] > 0.5 ? 1 : 0; s.od = 0; s.wi = 0; s.ob = -1
  },
  tick(i, o, p, s) {
    const inL = i[0], inR = i[1] === i[1] ? i[1] : inL
    const bl = s.bl, br = s.br
    const recOn = p[0] > 0.5 || i[2] > 1, rise = recOn && !s.recP, fall = !recOn && s.recP
    s.recP = recOn
    const clr = p[2] > 0.5
    if (clr && !s.clrP) { if (s.st === 1) { s.st = 0; s.L = 0; s.pk.fill(0) } else if (s.st === 2) s.clrReq = 1 }
    s.clrP = clr
    let ol = 0, or = 0, eol = 0

    if (s.st === 0 && rise) { s.st = 1; s.n = 0; s.C = 64; s.sh = 6; s.bin = 0; s.acc = 0; s.cc = 0; s.pk.fill(0); s.src = null }
    if (s.st === 1) {
      if ((fall && s.n > 0) || s.n >= s.N) this.finish(s, p)
      else {
        const x = sat(inL), y = sat(inR), n = s.n
        bl[n] = x; br[n] = y; s.n = n + 1
        const m = Math.max(x < 0 ? -x : x, y < 0 ? -y : y)
        if (m > s.acc) s.acc = m
        if (++s.cc >= s.C) {
          s.pk[s.bin++] = s.acc; s.acc = 0; s.cc = 0
          if (s.bin >= NB) { // the ring is full of peaks: halve its resolution and carry on
            const pk = s.pk, hb = NB >> 1
            for (let k = 0; k < hb; k++) { const a = pk[2 * k], b = pk[2 * k + 1]; pk[k] = a > b ? a : b }
            pk.fill(0, hb); s.bin = hb; s.C *= 2; s.sh++
          }
        }
      }
    } else { s.preL[s.pw] = inL; s.preR[s.pw] = inR; if (++s.pw >= s.XF) s.pw = 0 }

    if (s.st === 2) {
      const L = s.L, playOn = p[1] > 0.5
      s.run += ((playOn ? 1 : 0) - s.run) * s.kr // tape inertia: PLAY off coasts to a stop
      let v = i[3]; v = v > 5 ? 5 : v < -5 ? -5 : v
      let rate = p[3] * (v === 0 ? 1 : Math.pow(2, v))
      s.sv = rate // SPEED after V/OCT, for the display
      const wow = p[7]
      if (wow > 0.001) {
        s.wp += 0.63 / s.sr; if (s.wp >= 1) s.wp -= 1
        s.fp += 7.1 / s.sr; if (s.fp >= 1) s.fp -= 1
        s.seed = (s.seed * 1103515245 + 12345) & 0x7fffffff
        s.drift += ((s.seed / 0x3fffffff - 1) - s.drift) * 0.0004
        rate *= 1 + wow * (0.022 * Math.sin(TAU * s.wp) + 0.0045 * Math.sin(TAU * s.fp) + 0.8 * s.drift)
      }
      rate *= s.run
      if (!(rate === rate)) rate = 0
      rate = rate > 8 ? 8 : rate < -8 ? -8 : rate
      // window
      let st = p[4] + i[4] * 0.1; st -= Math.floor(st); if (!(st >= 0 && st < 1)) st = 0
      const ws = st * L, mn = L < 512 ? L : 512
      let wl = p[5] >= 0.999 ? L : p[5] * L; if (wl < mn) wl = mn
      // advance
      let pos = s.pos + rate
      if (pos >= L) pos -= L; else if (pos < 0) pos += L
      if (!(pos >= 0 && pos < L)) pos = 0
      let rel = pos - ws; if (rel < 0) rel += L
      const rst = i[5] > 1
      let jump = 0
      if (rst && !s.rstP) jump = 2
      else if (wl < L) { if (rel >= wl) jump = 1 }
      else if (rate > 0 ? s.rel - rel > L * 0.5 : rate < 0 ? rel - s.rel > L * 0.5 : false) eol = 1
      s.rstP = rst
      if (jump) { // the old head keeps running (and fades out) while the new one fades in
        s.bpos = pos; s.brate = rate
        const ar = rate < 0 ? -rate : rate
        let xn = ar > 0.001 ? (0.45 * wl / ar) | 0 : s.XF; if (xn > s.XF) xn = s.XF; if (xn < 1) xn = 1
        s.xf = s.xfN = xn
        let nr = rate >= 0 ? 0 : wl - 1
        if (jump === 1 && s.rel < wl) { // a natural wrap: keep the fractional overshoot so the loop period stays exact
          eol = 1
          const t = rate >= 0 ? rel - wl : wl - (L - rel)
          if (t >= 0 && t < wl) nr = t
        }
        rel = nr; pos = ws + rel; if (pos >= L) pos -= L
        s.wi = pos | 0
      }
      s.pos = pos; s.rel = rel
      // read (old content), then overdub
      this.read(s, pos)
      let al = s.rl, ar = s.rr
      if (s.xf > 0) {
        this.read(s, s.bpos)
        const f = s.xf / s.xfN
        al += (s.rl - al) * f; ar += (s.rr - ar) * f
        let b = s.bpos + s.brate; if (b >= L) b -= L; else if (b < 0) b += L
        s.bpos = b; s.xf--
      }
      s.od += ((recOn && playOn && !s.clrReq ? 1 : 0) - s.od) * s.ko
      const tgt = pos | 0
      if (s.od > 0.001) {
        const od = s.od, keep = 1 - od * (1 - p[6]), dir = rate >= 0 ? 1 : -1, pk = s.pk, sh = s.sh
        let j = s.wi, c = 0
        while (j !== tgt && c < 9) { // every tape sample the head passed over this tick
          j += dir; if (j >= L) j = 0; else if (j < 0) j = L - 1
          const x = sat(bl[j] * keep + inL * od), y = sat(br[j] * keep + inR * od)
          bl[j] = x; br[j] = y
          const q = j >> sh, m = Math.max(x < 0 ? -x : x, y < 0 ? -y : y)
          if (q !== s.ob) { s.ob = q; s.oacc = 0 }
          if (m > s.oacc) s.oacc = m
          if (q < NB) pk[q] = s.oacc
          c++
        }
      } else s.ob = -1
      s.wi = tgt
      // a stopped tape is silent; CLEAR fades out before it erases
      const ab = rate < 0 ? -rate : rate
      let gt = s.clrReq ? 0 : ab * 40; if (gt > 1) gt = 1
      s.g += (gt - s.g) * s.kg
      ol = al * s.g; or = ar * s.g
      s.rate = rate; s.ws = st; s.wl = wl / L
      if (s.clrReq && s.g < 0.002) { s.L = 0; s.st = 0; s.clrReq = 0; s.g = 0; s.od = 0; s.pk.fill(0); s.src = null }
    }

    o[0] = ol * p[9] + inL * p[8]
    o[1] = or * p[9] + inR * p[8]
    if (eol) s.trig = (s.sr * 0.002) | 0
    o[2] = s.trig > 0 ? (s.trig--, 10) : 0

    if (++s.cnt >= 256) {
      s.cnt = 0
      if (s.st === 1) { s.mode = 1; s.ph = 1; s.secs = s.n / s.sr; s.bins = s.bin + s.cc / s.C; if (s.bin < NB) s.pk[s.bin] = s.acc }
      else if (s.st === 2) { s.mode = s.od > 0.5 ? 3 : p[1] > 0.5 ? 2 : 4; s.ph = s.pos / s.L; s.secs = s.L / s.sr; s.bins = s.L / s.C }
      else { s.mode = 0; s.ph = 0; s.secs = 0; s.bins = 0; s.rate = 0 }
    }
  },

  // SVGA look: a tape-deck transport. The loop lies flat as a strip of peaks that fills in while it records, the
  // start/length window is a pair of gold brackets dragged on the strip, and the transport is three big buttons.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, W = h.width, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      k.frame({ sub: 'TAPE DECK 30 SEC' })
      const s = k.screen(8, 30, W - 16, 160) // 170 × 78 logical
      const ledRec = k.led(10, 207, P.red), bRec = k.toggle('rec', 22, 197, 74, 28, 'REC')
      const ledPlay = k.led(104, 207, P.lime); k.toggle('play', 116, 197, 74, 28, 'PLAY')
      const bClr = k.button(198, 197, 60, 28, 'CLEAR')
      const lcd = k.readout(266, 196, 86, 'TAPE')
      const fSpeed = v => Math.abs(v) < 0.005 ? 'HELD' : 'X' + Math.abs(v).toFixed(2) + (v < 0 ? ' REV' : ' FWD')
      k.slider('speed', 8, 232, 220, { label: 'VARISPEED', bipolar: true, format: fSpeed })
      k.label(236, 233, 'PRESETS', { size: 9 })
      const presets = [[-1, 'REV'], [0, 'STOP'], [1, 'FWD']].map(([v, name], i) => [v, k.button(236 + i * 39, 246, 38, 16, name, () => h.set('speed', v, true))])
      const pct = v => R(v * 100) + '%'
      k.slider('fdbk', 8, 268, 80, { label: 'FDBK', format: v => v >= 0.999 ? 'INF' : pct(v) })
      k.slider('wow', 96, 268, 80, { label: 'WOW', format: pct })
      k.slider('mon', 184, 268, 80, { label: 'MONITOR', format: pct })
      k.slider('level', 272, 268, 80, { label: 'LEVEL', format: pct })
      k.bay(6, 304, W - 12, 90)
      k.label(11, 320, 'IN', { size: 8 }); k.label(11, 361, 'OUT', { size: 8 })
      k.jackRow(['l', 'r', 'rec', 'voct', 'start', 'reset'].map(id => [id, 'in']), 28, 325, W - 36)
      k.jackRow(['l', 'r', 'eol'].map(id => [id, 'out']), 28, 366, W - 36)

      // ---- live state (from the DSP ~30×/s, advanced locally in between)
      let mode = 0, ph = 0, secs = 0, bins = 0, rate = 0, pk = null, fws = -1, lastFrame = -1e9, busy = '', hoverDrop = false, saveT = 0, tPrev = 0
      const saveTape = async () => {
        try { const v = await h.pull('loop'); if (!v) return; h.send('keep'); await h.data('loop', v) } catch {}
      }
      h.on('frame', d => {
        if (typeof d.mode !== 'number') return
        // recordings survive reloads: when a take or an overdub ends, pull the tape from the DSP and store it with the patch
        if ((mode === 1 || mode === 3) && (d.mode === 2 || d.mode === 4)) { clearTimeout(saveT); saveT = setTimeout(saveTape, 1200) }
        if (mode >= 2 && d.mode === 0 && h.dataInfo('loop')) h.clearData('loop') // CLEAR also forgets the stored tape
        mode = d.mode; ph = d.ph; secs = d.secs; bins = d.bins; rate = d.rate; pk = d.pk; fws = d.ws; lastFrame = performance.now()
      })
      h.on('power', on => { if (!on) { mode = 0; pk = null; bins = 0; fws = -1 } })
      const live = () => performance.now() - lastFrame < 400

      // ---- geometry (logical pixels): the tape strip, one column per pixel
      const X0 = 3, TW = s.w - 6, TY0 = 11, TY1 = 57, MID = 34, AMP = 22, RY = 62
      const col = new Float32Array(TW), stored = new Float32Array(TW)
      let storedSrc = null, storedSecs = 0
      // engine off: the tape saved with the patch is still shown
      const readStored = () => {
        const v = h.dataValue('loop'), a = v?.channels?.[0]
        if (!a || a.length < 64) { storedSrc = null; storedSecs = 0; return }
        if (a === storedSrc) return
        storedSrc = a; storedSecs = a.length / (v.sampleRate || h.sampleRate || 48000)
        const b = v.channels[1] ?? a, n = a.length
        stored.fill(0)
        for (let i = 0; i < n; i++) { const c = Math.min(TW - 1, Math.floor(i / n * TW)), m = Math.max(Math.abs(a[i]), Math.abs(b[i])) * 5; if (m > stored[c]) stored[c] = m }
      }
      const winL = () => { const l = h.get('len'); return l >= 0.999 ? 1 : l }
      const endT = () => { const e = h.get('start') + winL(); return e > 1.0001 ? e - 1 : e }
      const tx = t => X0 + R(clamp(t, 0, 1) * TW)
      const tOf = x => clamp((x - X0) / TW, 0, 1)
      const fmtT = v => v < 10 ? v.toFixed(2) : v.toFixed(1)

      // ---- gestures: pull a bracket (end = LENGTH, start = START with the end held), drag the tape to slide the window
      let grab = null, t0 = 0, s0 = 0, e0 = 0
      const hit = x => Math.abs(x - tx(endT())) <= 3 ? 'end' : Math.abs(x - tx(h.get('start'))) <= 3 ? 'start' : 'win'
      const setLen = l => { l -= Math.floor(l); h.set('len', l > 0.985 || l < 0.004 ? 1 : Math.max(0.005, l)) }
      s.on({
        fine: true, // ⇧ ×0.1 / ⌘ ×0.01 slow the brackets and the window without a jump
        down(x) { grab = hit(x); t0 = tOf(x); s0 = h.get('start'); e0 = s0 + winL() },
        move(x) {
          const t = tOf(x)
          if (grab === 'win') { let v = s0 + (t - t0); v -= Math.floor(v); h.set('start', v) }
          else if (grab === 'end') setLen(t - h.get('start'))
          else if (grab === 'start') { const v = t >= 1 ? 0 : t; h.set('start', v); setLen(e0 - v) }
        },
        up() { grab = null; h.set('start', h.get('start'), true); h.set('len', h.get('len'), true) },
        dbl() { h.set('start', 0, true); h.set('len', 1, true) },
      })
      // the 'START n%  LEN n%' line under the tape is two readout controls on the rack's contract (drag up/down, wheel,
      // double-click, right-click to type)
      const stW = () => s.textW('START ' + R(h.get('start') * 100) + '%')
      const lineAt = (x, y, which) => { x /= s.scale; y /= s.scale; if (y < s.h - 9 || grab) return false
        const a = X0 + stW() + 4; return which ? x >= a && x <= a + s.textW('LEN 100%') + 2 : x >= X0 - 2 && x < a }
      h.control(s.canvas, 'start', { readout: true, hit: (x, y) => lineAt(x, y, 0) })
      h.control(s.canvas, 'len', { readout: true, hit: (x, y) => lineAt(x, y, 1) })
      s.canvas.addEventListener('pointermove', e => {
        if (grab) return
        const r = s.canvas.getBoundingClientRect(), z = hit((e.clientX - r.left) / r.width * s.w)
        s.canvas.style.cursor = z === 'win' ? 'grab' : 'col-resize'
      })
      // CLEAR is momentary: held while pressed, like the Y2K pill
      let clrDown = false
      bClr.addEventListener('pointerdown', () => {
        clrDown = true; bClr.set(true); h.set('clear', 1)
        if (h.get('rec') > 0.5) h.set('rec', 0, true)
        if (!h.powered && h.dataInfo('loop')) h.clearData('loop') // engine off: there is only the stored tape to forget
      })
      const clrUp = () => { if (!clrDown) return; clrDown = false; bClr.set(false); h.set('clear', 0, true) }
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) bClr.addEventListener(ev, clrUp)
      // a dropped audio file becomes the loop (stored with the patch)
      root.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); hoverDrop = true })
      root.addEventListener('dragleave', () => { hoverDrop = false })
      root.addEventListener('drop', async e => {
        e.preventDefault(); e.stopPropagation(); hoverDrop = false
        const f = [...(e.dataTransfer?.files ?? [])].find(f => f.type.startsWith('audio/') || /\\.(wav|aiff?|mp3|flac|ogg|m4a)$/i.test(f.name))
        if (!f) return
        busy = 'THREADING'
        try { await h.data('loop', await h.decodeAudio(f)); busy = '' } catch { busy = 'CANNOT DECODE'; setTimeout(() => { busy = ''; h.wake() }, 1500) }
      })

      k.tick(t => {
        const dt = clamp(t - tPrev, 0, 0.1); tPrev = t
        const isLive = live(), m = isLive ? mode : 0, blink = Math.floor(t * 4) & 1
        if (isLive && m >= 2 && secs > 0) { ph += rate * dt / secs; ph -= Math.floor(ph) }
        if (isLive && m === 1) secs += dt
        if (!isLive) readStored()
        const off = !isLive && storedSrc != null
        const liveTape = m >= 1 && pk && bins > 0, has = liveTape || off
        const fill = m === 1 ? secs / (secs + 1.5) : 1, fw = clamp(R(fill * TW), 1, TW) // while recording the strip fills in
        const tape = off ? storedSecs : m ? secs : 0
        const st0 = h.get('start'), st = isLive && m >= 2 && fws >= 0 ? fws : st0, l = winL(), recording = m === 1 || m === 3 // the window where START's CV has it
        if (liveTape) {
          col.fill(0)
          for (let c = 0; c < fw; c++) {
            const b0 = Math.floor(c * bins / fw), b1 = Math.max(b0, Math.ceil((c + 1) * bins / fw) - 1)
            let v = 0
            for (let b = b0; b <= b1 && b < pk.length; b++) if (pk[b] > v) v = pk[b]
            col[c] = v
          }
        }
        const src = liveTape ? col : stored

        s.clear(P.void)
        // the tape bed
        s.rect(X0, TY0 - 1, TW, TY1 - TY0 + 3, P.black)
        s.dither(X0, TY0 - 1, TW, TY1 - TY0 + 3, P.a0, 0.25)
        for (let x = X0; x < X0 + TW; x += 2) s.px(x, MID, has ? P.a1 : hoverDrop ? P.gold : P.dim)
        if (has) {
          for (let c = 0; c < (liveTape ? fw : TW); c++) {
            const v = Math.min(1, Math.pow(src[c] / 5.5, 0.6)), a = R(v * AMP)
            let rel = (c + 0.5) / TW - st; rel -= Math.floor(rel)
            const inside = m === 1 || l >= 1 || rel < l // outside the window the oxide goes dull
            s.rect(X0 + c, MID - a, 1, 2 * a + 1, m === 1 ? P.red : inside ? P.a2 : P.a0)
            if (inside && a > 1) { s.px(X0 + c, MID - a, m === 1 ? '#ff9a8a' : P.a3); s.px(X0 + c, MID + a, m === 1 ? '#ff9a8a' : P.a3) }
          }
        } else {
          const msg = hoverDrop ? 'DROP AUDIO FILE HERE' : 'NO TAPE - REC OR DROP A FILE'
          s.text(R(s.w / 2 - s.textW(msg) / 2), MID - 9, msg, hoverDrop ? P.gold : P.dim)
        }
        // ruler: sixteenths of the loop
        for (let j = 0; j <= 16; j++) s.rect(X0 + R(j / 16 * TW) - (j === 16 ? 1 : 0), RY, 1, j % 4 ? 1 : 3, j % 4 ? P.a1 : P.dim)
        // the window: gold brackets where START's CV puts it right now (teal tick = where the knob is set)
        if (m !== 1) {
          const eT = st + l > 1.0001 ? st + l - 1 : st + l, xs = tx(st), xe = tx(eT), top = TY0 - 2, hgt = TY1 - TY0 + 5
          const cs = grab === 'start' || grab === 'win' ? P.white : P.gold, ce = grab === 'end' || grab === 'win' ? P.white : P.gold
          s.rect(xs, top, 1, hgt, cs); s.rect(xs, top, 4, 1, cs); s.rect(xs, top + hgt - 1, 4, 1, cs); s.rect(xs, top, 2, 3, cs); s.rect(xs, top + hgt - 3, 2, 3, cs)
          s.rect(xe, top, 1, hgt, ce); s.rect(xe - 3, top, 4, 1, ce); s.rect(xe - 3, top + hgt - 1, 4, 1, ce); s.rect(xe - 1, top, 2, 3, ce); s.rect(xe - 1, top + hgt - 3, 2, 3, ce)
          if (l < 1) { // the window on the ruler
            const a = tx(st), b = tx(eT)
            if (b >= a) s.rect(a, RY + 4, b - a + 1, 1, P.gold); else { s.rect(a, RY + 4, X0 + TW - a, 1, P.gold); s.rect(X0, RY + 4, b - X0 + 1, 1, P.gold) }
          }
          if (Math.abs(st0 - st) > 0.004) { const x = tx(st0); s.rect(x, top - 1, 1, 5, P.teal); s.rect(x - 1, top - 1, 3, 1, P.teal) }
        }
        // play / write head
        if (liveTape) {
          const x = clamp(X0 + (m === 1 ? fw : Math.floor(ph * TW)), X0, X0 + TW - 1), c = recording ? P.red : P.white
          s.rect(x, TY0 - 1, 1, TY1 - TY0 + 3, c)
          s.rect(x - 2, TY0 - 4, 5, 1, c); s.rect(x - 1, TY0 - 3, 3, 1, c); s.px(x, TY0 - 2, c)
          if (m === 1) for (let xx = x + 3; xx < X0 + TW; xx += 4) s.px(xx, MID, P.dim) // tape not yet written
        }
        // status line
        const word = busy || (hoverDrop ? 'DROP FILE' : off ? 'STOPPED' : ['EMPTY', 'RECORDING', 'PLAY', 'OVERDUB', 'STOPPED'][m])
        const wc = recording ? P.red : m === 2 ? P.lime : busy || hoverDrop ? P.gold : P.dim
        if (!recording || blink) s.rect(X0, 2, 5, 5, wc)
        s.text(X0 + 8, 2, word, recording || m === 2 ? P.ink : wc)
        const sp = isLive && m >= 2 ? rate : h.get('speed')
        const spT = Math.abs(sp) < 0.005 ? 'HELD' : (sp < 0 ? 'REV X' : 'FWD X') + Math.abs(sp).toFixed(2)
        s.text(R(s.w / 2 - s.textW(spT) / 2), 2, spT, sp < 0 ? P.red : P.a2)
        const tt = tape ? fmtT(tape) + ' S' : '--.-- S'
        s.text(s.w - X0 - s.textW(tt), 2, tt, tape ? P.ink : P.dim)
        const wt = grab === 'end' || grab === 'start' ? 'LENGTH ' + R(l * 100) + '%' : grab === 'win' ? 'START ' + R(st0 * 100) + '%' : 'START ' + R(st0 * 100) + '%  LEN ' + R(l * 100) + '%'
        s.text(X0, s.h - 7, wt, grab ? P.gold : P.dim)
        const rt = m === 1 ? 'PASS 1' : tape ? 'WIN ' + fmtT(tape * l) + ' S' : ''
        s.text(s.w - X0 - s.textW(rt), s.h - 7, rt, m === 1 ? P.red : l < 1 ? P.gold : P.dim)

        // panel parts
        ledRec.set(recording ? blink || m === 3 : h.get('rec') > 0.5)
        ledPlay.set(m === 2 || m === 3)
        const rl = m >= 2 ? 'OVERDUB' : 'REC'; if (bRec.textContent !== rl) bRec.textContent = rl
        const spd = h.get('speed'); for (const [v, b] of presets) b.set(Math.abs(spd - v) < 0.005)
        lcd.set(tape ? fmtT(tape) + ' S' : '--.--')
        k.status(word)
      }, 20)
    },
  } },

  // The interface: the tape is a ring. Peaks fill it in while it records (the open arc closes when REC ends), a
  // playhead runs round it, the lit outer arc is the start/length window — drag it to turn the window, pull its
  // hollow end to shorten it. The glass core is the REC button and shows the state in plain words.
  ui(root, h) {
    const W = h.width, H = h.height, A = h.accent, RED = '#ff4a5e'
    const { canvas: cv, ctx: g, dpr } = h.canvas()
    const CX = 126, CY = 168, R0 = 82, RA = 19, RWIN = 112, RC = 50 // ring centre, mid radius, peak swing, window arc, core
    const BX = 252, BW = 94                                        // right column
    const SX0 = 22, SX1 = W - 22, SY = 306                          // varispeed ruler
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    ;['l', 'r', 'rec', 'voct', 'start', 'reset'].forEach((id, k) => place(id, 'in', 30 + k * 38, 364))
    ;['l', 'r', 'eol'].forEach((id, k) => place(id, 'out', 262 + k * 38, 364))
    const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
    const [ar, ag, ab] = rgb(A)
    const micro = (s, x, y, color = '#ffffff70', align = 'left') => { g.textAlign = align; g.fillStyle = color; g.font = '6px Silkscreen, monospace'; g.fillText(s, x, y) }

    // ---- static layer: slab, grooves, title, rails
    const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height
    function buildBg() {
      const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#222830f0'); gr.addColorStop(0.45, '#0f1318f4'); gr.addColorStop(1, '#07090cf6')
      b.fillStyle = gr; b.beginPath(); b.roundRect(0, 0, W, H, 14); b.fill()
      b.save(); b.beginPath(); b.roundRect(0, 0, W, H, 14); b.clip()
      // a lime sky behind the ring, and the grooves of a pressed disc
      const sky = b.createRadialGradient(CX - 30, CY - 50, 10, CX, CY, 210)
      sky.addColorStop(0, \`rgba(\${ar},\${ag},\${ab},0.20)\`); sky.addColorStop(0.5, \`rgba(\${ar},\${ag},\${ab},0.06)\`); sky.addColorStop(1, \`rgba(\${ar},\${ag},\${ab},0)\`)
      b.fillStyle = sky; b.fillRect(0, 0, W, H)
      b.lineWidth = 0.5
      for (let r = 126; r < 330; r += 5) { b.strokeStyle = \`rgba(255,255,255,\${0.05 * (1 - (r - 126) / 204)})\`; b.beginPath(); b.arc(CX, CY, r, 0, TAU); b.stroke() }
      b.fillStyle = '#ffffff05'; for (let y = 3; y < H; y += 3) b.fillRect(0, y, W, 1) // plastic ribbing
      const sh = b.createLinearGradient(0, 0, 0, 46); sh.addColorStop(0, '#ffffff16'); sh.addColorStop(1, '#ffffff00'); b.fillStyle = sh; b.fillRect(0, 0, W, 46)
      b.restore()
      b.strokeStyle = '#ffffff1c'; b.lineWidth = 1; b.beginPath(); b.roundRect(0.5, 0.5, W - 1, H - 1, 14); b.stroke()
      b.fillStyle = A; b.globalAlpha = 0.6; b.fillRect(14, 0.5, W - 28, 1); b.globalAlpha = 1
      b.fillStyle = A; b.font = '11px Michroma, sans-serif'; b.letterSpacing = '4px'; b.fillText('LOOPER', 16, 25); b.letterSpacing = '0px'
      b.fillStyle = '#ffffff66'; b.font = '6px Silkscreen, monospace'; b.fillText('LOOP·Ø3 ▸ A RIVER THAT RETURNS TO ITS SOURCE', 16, 37)
      // the tape bed
      const bed = b.createRadialGradient(CX, CY, R0 - RA - 8, CX, CY, R0 + RA + 8)
      bed.addColorStop(0, '#020405'); bed.addColorStop(0.5, '#0a1108'); bed.addColorStop(1, '#020405')
      b.strokeStyle = bed; b.lineWidth = 2 * RA + 14; b.beginPath(); b.arc(CX, CY, R0, 0, TAU); b.stroke()
      b.lineWidth = 1; b.strokeStyle = '#ffffff1e'
      b.beginPath(); b.arc(CX, CY, R0 + RA + 7.5, 0, TAU); b.stroke(); b.beginPath(); b.arc(CX, CY, R0 - RA - 7.5, 0, TAU); b.stroke()
      for (let k = 0; k < 48; k++) { // hour marks round the bed
        const a = k / 48 * TAU - Math.PI / 2, r1 = R0 + RA + 9, r2 = r1 + (k % 12 === 0 ? 5 : k % 4 === 0 ? 3 : 1.5)
        b.strokeStyle = k % 12 === 0 ? '#ffffff70' : '#ffffff30'
        b.beginPath(); b.moveTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1); b.lineTo(CX + Math.cos(a) * r2, CY + Math.sin(a) * r2); b.stroke()
      }
      // jack rail
      b.fillStyle = '#00000060'; b.beginPath(); b.roundRect(6, 334, W - 12, 60, 10); b.fill(); b.strokeStyle = '#ffffff10'; b.stroke()
      b.font = '6px Silkscreen, monospace'; b.fillStyle = '#ffffff66'; b.fillText('IN', 12, 344); b.fillStyle = A; b.fillText('OUT', 246, 344)
      b.strokeStyle = '#ffffff1a'; b.setLineDash([2, 3]); b.beginPath(); b.moveTo(240.5, 340); b.lineTo(240.5, 388); b.stroke(); b.setLineDash([])
    }
    let dead = false
    buildBg(); document.fonts?.ready.then(() => { if (!dead) { buildBg(); h.wake() } })

    // ---- live state (from the DSP ~30×/s, animated locally in between)
    let mode = 0, ph = 0, secs = 0, bins = 0, rate = 0, pk = null, fws = -1, fwl = 1, lastFrame = -1e9, fill = 1, flashEol = 0, busy = '', hoverDrop = false
    let saveT = 0
    const saveTape = async () => {
      try { const v = await h.pull('loop'); if (!v) return; h.send('keep'); await h.data('loop', v) } catch {}
    }
    h.on('frame', d => {
      if (typeof d.mode !== 'number') return
      if (d.mode !== 1 && mode === 1) fill = Math.min(fill, secs / (secs + 1.5)) // the open arc starts closing
      if (d.mode >= 2 && typeof d.ph === 'number' && Math.abs(d.ph - ph) > 0.5 && mode >= 2) flashEol = 1
      // recordings survive reloads: when a take or an overdub ends, pull the tape from the DSP and store it with the patch
      if ((mode === 1 || mode === 3) && (d.mode === 2 || d.mode === 4)) { clearTimeout(saveT); saveT = setTimeout(saveTape, 1200) }
      if (mode >= 2 && d.mode === 0 && h.dataInfo('loop')) h.clearData('loop') // CLEAR also forgets the stored tape
      mode = d.mode; ph = d.ph; secs = d.secs; bins = d.bins; rate = d.rate; pk = d.pk; fws = d.ws; fwl = d.wl; lastFrame = performance.now()
    })
    h.on('power', on => { if (!on) { mode = 0; pk = null; bins = 0; fws = -1 } })
    const live = () => performance.now() - lastFrame < 400
    const winS = () => live() && mode >= 2 ? fws : h.get('start')
    const winL = () => { const l = h.get('len'); return l >= 0.999 ? 1 : l }
    const ang = t => t * TAU - Math.PI / 2
    const P = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r]

    // ---- zones
    const sliders = [['fdbk', 'FDBK', 172], ['wow', 'WOW·FLUTTER', 200], ['mon', 'MONITOR', 228], ['level', 'LEVEL', 256]]
    const pills = [['rec', 54], ['play', 84], ['clear', 114]]
    const pct = id => Math.round(h.get(id) * 100) + '%'
    let active = null, hover = null, press = 0
    const polar = (x, y) => { const dx = x - CX, dy = y - CY; let t = (Math.atan2(dy, dx) + Math.PI / 2) / TAU; t -= Math.floor(t); return [Math.hypot(dx, dy), t] }
    const adist = (a, b) => { let d = a - b; d -= Math.round(d); return Math.abs(d) }
    function zoneAt(x, y) {
      const [r, t] = polar(x, y)
      if (r < RC) return { id: 'core', cursor: 'pointer' }
      if (r > R0 - RA - 10 && r < RWIN + 12) {
        const s = h.get('start'), l = winL(), e = s + l
        if (r > RWIN - 12 && adist(t, e) * TAU * RWIN < 11) return { id: 'end', cursor: 'col-resize' }
        return { id: 'win', cursor: 'grab', t0: t, s0: s }
      }
      for (const [id, py] of pills) if (x >= BX && x <= BX + BW && y >= py && y <= py + 24) return { id, cursor: 'pointer' }
      for (const [id, , sy] of sliders) if (x >= BX - 6 && x <= BX + BW + 6 && y >= sy - 13 && y <= sy + 9) return { id, slider: 1, cursor: 'ew-resize' }
      if (x >= SX0 - 8 && x <= SX1 + 8 && y >= SY - 12 && y <= SY + 16) return { id: 'speed', cursor: 'ew-resize' }
      return null
    }
    // magnetic speeds (skipped while ⇧/⌘ fine-drag)
    const snapSpeed = v => { for (const d of [-2, -1, -0.5, 0, 0.5, 1, 2]) if (Math.abs(v - d) < 0.045) return d; return v }
    // the window and its end handle follow the pointer round the ring; ⇧ ×0.1 / ⌘ ×0.01 slow them without a jump
    const fineOf = e => e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
    function apply(z, x, y, e) {
      const [, t] = polar(x, y); let d = t - z.t; d -= Math.round(d); z.t = t; z.v += d * fineOf(e)
      if (z.id === 'win') { let s = z.v; s -= Math.floor(s); h.set('start', s) }
      else if (z.id === 'end') { let l = z.v; l -= Math.floor(l); h.set('len', l > 0.985 || l < 0.004 ? 1 : Math.max(0.005, l)) }
    }
    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    // the four rails and the VARISPEED ruler are one-parameter controls on the rack's contract (drag along either axis,
    // 200 px = full range, ⇧/⌘ fine, magnetic ±2 / ±1 / ±½ / 0 speeds, double-click = default, rested wheel, right-click)
    // the window on the ring also takes the wheel and a typed value (right-click), its drag unchanged: the window = START,
    // the end handle = LENGTH
    h.control(cv, 'start', { drag: false, dbl: false, hit: (x, y) => zoneAt(x, y)?.id === 'win' })
    h.control(cv, 'len', { drag: false, dbl: false, hit: (x, y) => zoneAt(x, y)?.id === 'end' })
    for (const id of [...sliders.map(s => s[0]), 'speed'])
      h.control(cv, id, { axis: 'x', hit: (x, y) => zoneAt(x, y)?.id === id, snap: id === 'speed' ? snapSpeed : undefined, active: on => { active = on ? { id, slider: id !== 'speed' } : null } })
    cv.addEventListener('pointerdown', e => {
      const [x, y] = local(e), z = zoneAt(x, y); if (!z) return
      e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
      active = z; press = performance.now()
      if (z.id === 'core' || z.id === 'rec') h.set('rec', h.get('rec') > 0.5 ? 0 : 1, true)
      else if (z.id === 'play') h.set('play', h.get('play') > 0.5 ? 0 : 1, true)
      else if (z.id === 'clear') { h.set('clear', 1); if (h.get('rec') > 0.5) h.set('rec', 0, true) }
      else if (z.id === 'win') { z.t = polar(x, y)[1]; z.v = h.get('start') }
      else if (z.id === 'end') { z.t = polar(x, y)[1]; z.v = h.get('start') + winL(); apply(z, x, y, e) }
    })
    cv.addEventListener('pointermove', e => {
      const [x, y] = local(e)
      if (active) { if (active.id === 'win' || active.id === 'end') apply(active, x, y, e) }
      else { hover = zoneAt(x, y); cv.style.cursor = hover ? hover.cursor : 'default' }
    })
    const end = () => {
      if (!active || active.slider || active.id === 'speed') return // contract controls commit themselves
      const z = active; active = null
      if (z.id === 'clear') h.set('clear', 0, true)
      else if (z.id === 'win') h.set('start', h.get('start'), true)
      else if (z.id === 'end') h.set('len', h.get('len'), true)
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end)
    cv.addEventListener('pointerleave', () => { hover = null })
    cv.addEventListener('dblclick', e => {
      const [x, y] = local(e), z = zoneAt(x, y); if (!z) return
      e.stopPropagation()
      if (z.id === 'win' || z.id === 'end') { h.set('start', 0, true); h.set('len', 1, true) }
    })
    // a dropped file becomes the loop (stored with the patch — live recordings are not)
    root.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); hoverDrop = true })
    root.addEventListener('dragleave', () => { hoverDrop = false })
    root.addEventListener('drop', async e => {
      e.preventDefault(); e.stopPropagation(); hoverDrop = false
      const f = [...(e.dataTransfer?.files ?? [])].find(f => f.type.startsWith('audio/') || /\\.(wav|aiff?|mp3|flac|ogg|m4a)$/i.test(f.name))
      if (!f) return
      busy = 'THREADING…'
      try { await h.data('loop', await h.decodeAudio(f)); busy = '' } catch { busy = 'CANNOT DECODE'; setTimeout(() => { busy = ''; h.wake() }, 1500) }
    })

    const fmtT = s => s < 10 ? s.toFixed(2) : s.toFixed(1)
    function pill(id, y, label, on, color, glyph) {
      const hot = hover?.id === id || active?.id === id
      const gr = g.createLinearGradient(0, y, 0, y + 24)
      if (on) { const [r, gg, b] = rgb(color); gr.addColorStop(0, \`rgba(\${r},\${gg},\${b},0.95)\`); gr.addColorStop(1, \`rgba(\${r >> 1},\${gg >> 1},\${b >> 1},0.95)\`) }
      else { gr.addColorStop(0, hot ? '#3a424d' : '#2a3038'); gr.addColorStop(1, '#12161b') }
      g.fillStyle = gr; if (on) { g.shadowColor = color; g.shadowBlur = 12 }
      g.beginPath(); g.roundRect(BX, y, BW, 24, 12); g.fill(); g.shadowBlur = 0
      g.strokeStyle = on ? '#ffffff66' : '#ffffff22'; g.lineWidth = 1; g.beginPath(); g.roundRect(BX + 0.5, y + 0.5, BW - 1, 23, 12); g.stroke()
      const hl = g.createLinearGradient(0, y, 0, y + 12); hl.addColorStop(0, '#ffffff3a'); hl.addColorStop(1, '#ffffff00')
      g.fillStyle = hl; g.beginPath(); g.roundRect(BX + 4, y + 2, BW - 8, 10, 6); g.fill() // gel highlight
      const ink = on ? '#06080a' : color
      g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 1.6
      const gx = BX + 17, gy = y + 12
      g.beginPath()
      if (glyph === 'dot') { g.arc(gx, gy, 4.5, 0, TAU); g.fill() }
      else if (glyph === 'tri') { g.moveTo(gx - 3.5, gy - 5); g.lineTo(gx + 5, gy); g.lineTo(gx - 3.5, gy + 5); g.closePath(); g.fill() }
      else { g.moveTo(gx - 4, gy - 4); g.lineTo(gx + 4, gy + 4); g.moveTo(gx + 4, gy - 4); g.lineTo(gx - 4, gy + 4); g.stroke() }
      g.font = '7px Michroma, sans-serif'; g.textAlign = 'left'; g.fillStyle = on ? '#06080a' : '#e6ecf2'
      for (let ls = 2; ls >= 0; ls -= 0.5) { g.letterSpacing = ls + 'px'; if (g.measureText(label).width <= BW - 40) break } // fit the pill
      g.fillText(label, BX + 31, y + 14.5); g.letterSpacing = '0px'
    }

    function draw(t, dt) {
      const now = t * 1000; dt = Math.min(0.05, dt)
      const isLive = live(), m = isLive ? mode : 0
      // local motion between frames
      if (isLive && m >= 2 && secs > 0) { ph += rate * dt / secs; ph -= Math.floor(ph) }
      if (isLive && m === 1) secs += dt
      const fT = m === 1 ? secs / (secs + 1.5) : 1
      fill += (fT - fill) * Math.min(1, dt * (m === 1 ? 30 : 7))
      flashEol *= Math.pow(0.004, dt)
      const stateCol = m === 1 || m === 3 ? RED : m === 2 ? A : '#8a949e'

      g.clearRect(0, 0, W, H); g.drawImage(bg, 0, 0, W, H)
      const s = winS(), l = winL(), has = m >= 1 && pk && bins > 0

      // ---- the tape
      if (has) {
        const nb = Math.ceil(bins), lw = Math.max(0.9, Math.min(3, TAU * R0 * fill / bins * 0.72))
        g.lineWidth = lw; g.lineCap = 'butt'
        g.strokeStyle = m === 1 ? RED : A; g.shadowColor = m === 1 ? RED : A; g.shadowBlur = 5
        g.beginPath()
        for (let b = 0; b < nb && b < pk.length; b++) {
          const a = ang((b + 0.5) / bins * fill), v = Math.min(1, Math.pow(pk[b] / 5.5, 0.6)), c = Math.cos(a), sn = Math.sin(a)
          const r1 = R0 - 0.8 - v * RA, r2 = R0 + 0.8 + v * RA
          g.moveTo(CX + c * r1, CY + sn * r1); g.lineTo(CX + c * r2, CY + sn * r2)
        }
        g.stroke(); g.shadowBlur = 0
        if (m === 1) { // the part of the ring not yet written
          g.setLineDash([1, 5]); g.strokeStyle = '#ffffff40'; g.lineWidth = 1
          g.beginPath(); g.arc(CX, CY, R0, ang(fill) + 0.03, ang(1) - 0.03); g.stroke(); g.setLineDash([])
        } else if (l < 1) { // outside the window the oxide goes dull
          g.strokeStyle = '#070a0cc8'; g.lineWidth = 2 * RA + 6
          g.beginPath(); g.arc(CX, CY, R0, ang(s + l), ang(s + 1)); g.stroke()
        }
      } else {
        g.setLineDash([1, 5]); g.strokeStyle = hoverDrop ? A : '#ffffff40'; g.lineWidth = 1
        g.beginPath(); g.arc(CX, CY, R0, 0, TAU); g.stroke(); g.setLineDash([])
      }

      // ---- window arc + handles
      g.lineCap = 'round'
      g.strokeStyle = '#ffffff16'; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, RWIN, 0, TAU); g.stroke()
      const wHot = active?.id === 'win' || active?.id === 'end' || hover?.id === 'win' || hover?.id === 'end'
      g.strokeStyle = has || wHot ? A : \`rgba(\${ar},\${ag},\${ab},0.45)\`; g.lineWidth = wHot ? 4 : 3; g.shadowColor = A; g.shadowBlur = wHot ? 10 : 4
      g.beginPath(); g.arc(CX, CY, RWIN, ang(s) + 0.01, ang(s + l) - (l >= 1 ? 0.06 : 0.01)); g.stroke(); g.shadowBlur = 0
      g.lineCap = 'butt'
      { // start: a solid wedge pointing at the tape
        const a = ang(s), [x0, y0] = P(a, RWIN - 9), [x1, y1] = P(a - 0.055, RWIN + 6), [x2, y2] = P(a + 0.055, RWIN + 6)
        g.fillStyle = '#fff'; g.shadowColor = A; g.shadowBlur = 6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.closePath(); g.fill(); g.shadowBlur = 0
        const [ex, ey] = P(ang(s + l) - (l >= 1 ? 0.1 : 0), RWIN) // end: a hollow bead you can pull
        g.fillStyle = '#0b0e12'; g.strokeStyle = hover?.id === 'end' || active?.id === 'end' ? '#fff' : A; g.lineWidth = 2
        g.beginPath(); g.arc(ex, ey, 5, 0, TAU); g.fill(); g.stroke()
      }

      // ---- playhead / write head
      if (has) {
        const a = ang((m === 1 ? 1 : ph) * fill), col = m === 1 || m === 3 ? RED : '#ffffff'
        const [x1, y1] = P(a, R0 - RA - 6), [x2, y2] = P(a, R0 + RA + 6)
        g.strokeStyle = col; g.lineWidth = 1.5; g.shadowColor = m === 2 || m === 4 ? A : RED; g.shadowBlur = 10
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke()
        const orb = g.createRadialGradient(x2 - 1, y2 - 1.5, 0.3, x2, y2, 5)
        orb.addColorStop(0, '#fff'); orb.addColorStop(0.45, m === 2 || m === 4 ? A : RED); orb.addColorStop(1, '#05070a')
        g.fillStyle = orb; g.beginPath(); g.arc(x2, y2, 4.5, 0, TAU); g.fill(); g.shadowBlur = 0
      }

      // ---- the core: a glass orb that says what is happening
      const [sr, sg, sb] = rgb(stateCol)
      const pulse = m === 1 || m === 3 ? 0.55 + 0.45 * Math.sin(now / 160) : m === 2 ? 0.5 + flashEol * 0.5 : 0.25
      const core = g.createRadialGradient(CX - 16, CY - 20, 2, CX, CY, RC)
      core.addColorStop(0, \`rgba(\${Math.min(255, sr + 90)},\${Math.min(255, sg + 90)},\${Math.min(255, sb + 90)},\${0.35 + pulse * 0.3})\`)
      core.addColorStop(0.4, \`rgba(\${sr >> 1},\${sg >> 1},\${sb >> 1},\${0.35 + pulse * 0.25})\`); core.addColorStop(1, '#04060899')
      g.fillStyle = '#05070a'; g.beginPath(); g.arc(CX, CY, RC, 0, TAU); g.fill()
      g.fillStyle = core; g.shadowColor = stateCol; g.shadowBlur = 6 + pulse * 16; g.beginPath(); g.arc(CX, CY, RC, 0, TAU); g.fill(); g.shadowBlur = 0
      g.strokeStyle = hover?.id === 'core' ? '#ffffffaa' : '#ffffff35'; g.lineWidth = 1; g.beginPath(); g.arc(CX, CY, RC - 0.5, 0, TAU); g.stroke()
      const spec = g.createRadialGradient(CX - 16, CY - 26, 0, CX - 16, CY - 26, 22); spec.addColorStop(0, '#ffffff55'); spec.addColorStop(1, '#ffffff00')
      g.fillStyle = spec; g.beginPath(); g.ellipse(CX - 14, CY - 26, 24, 12, -0.5, 0, TAU); g.fill()
      const word = busy || (hoverDrop ? 'DROP' : ['EMPTY', 'RECORDING', 'PLAY', 'OVERDUB', 'STOPPED'][m])
      g.textAlign = 'center'; g.fillStyle = m === 0 ? '#c8d0d8' : '#fff'; g.shadowColor = stateCol; g.shadowBlur = m ? 8 : 0
      g.font = (word.length > 7 ? '7.5px' : '10px') + ' Michroma, sans-serif'; g.letterSpacing = word.length > 7 ? '1px' : '2px'; g.fillText(word, CX + 1, CY - 12); g.letterSpacing = '0px'
      g.font = '26px VT323, monospace'; g.fillStyle = m === 0 ? '#ffffff40' : '#fff'
      g.fillText(m === 0 ? '--.--' : fmtT(secs), CX, CY + 12); g.shadowBlur = 0
      micro(m === 0 ? (isLive || h.powered ? 'PRESS TO RECORD' : 'NO TAPE') : m === 1 ? 'SECONDS · PRESS TO CLOSE' : 'SECONDS OF TAPE', CX, CY + 23, '#ffffff80', 'center')
      const sp = isLive && m >= 2 ? rate : h.get('speed')
      micro(Math.abs(sp) < 0.005 ? '■ HELD' : (sp < 0 ? '◂ REV ×' : '▸ FWD ×') + Math.abs(sp).toFixed(2), CX, CY + 34, stateCol === '#8a949e' ? '#ffffff70' : stateCol, 'center')

      // ---- transport
      pill('rec', 54, m >= 2 ? 'OVERDUB' : 'RECORD', h.get('rec') > 0.5 || m === 1 || m === 3, RED, 'dot')
      pill('play', 84, 'PLAY', h.get('play') > 0.5, A, 'tri')
      pill('clear', 114, 'CLEAR', active?.id === 'clear', '#d8dee6', 'x')
      micro('TRANSPORT', BX, 48, '#ffffff55'); micro(m === 1 ? 'PASS 1' : m >= 2 && l < 1 ? fmtT(secs * l) + ' S' : '', BX + BW, 48, m === 1 ? RED : A, 'right')

      // ---- slim sliders
      for (const [id, label, y] of sliders) {
        const t = h.norm(id), on = active?.id === id || hover?.id === id
        micro(label, BX, y - 5, on ? A : '#ffffff80'); micro(id === 'fdbk' && h.get(id) >= 0.999 ? '∞' : pct(id), BX + BW, y - 5, on ? '#fff' : '#ffffff60', 'right')
        g.fillStyle = '#ffffff18'; g.fillRect(BX, y, BW, 3); g.fillStyle = \`rgba(\${ar},\${ag},\${ab},0.7)\`; g.fillRect(BX, y, BW * t, 3)
        g.fillStyle = on ? '#fff' : '#d8dde4'; g.shadowColor = A; g.shadowBlur = on ? 8 : 3
        g.beginPath(); g.roundRect(BX + BW * t - 2.5, y - 4, 5, 11, 2.5); g.fill(); g.shadowBlur = 0
      }

      // ---- varispeed ruler: reverse ◂ 0 ▸ forward
      const spd = h.get('speed'), sOn = active?.id === 'speed' || hover?.id === 'speed', sx = SX0 + (spd + 2) / 4 * (SX1 - SX0), zx = (SX0 + SX1) / 2
      micro('VARISPEED', SX0, SY - 9, sOn ? A : '#ffffff80')
      micro(Math.abs(spd) < 0.005 ? 'TAPE HELD' : '×' + Math.abs(spd).toFixed(2) + (spd < 0 ? ' REVERSE' : ' FORWARD') + (Math.abs(spd) !== 1 ? ' · ' + (12 * Math.log2(Math.abs(spd)) >= 0 ? '+' : '−') + Math.abs(12 * Math.log2(Math.abs(spd))).toFixed(1) + ' ST' : ''), SX1, SY - 9, sOn ? '#fff' : '#ffffff60', 'right')
      g.fillStyle = '#000000aa'; g.beginPath(); g.roundRect(SX0 - 4, SY - 3, SX1 - SX0 + 8, 8, 4); g.fill()
      g.fillStyle = spd < 0 ? RED : A; g.globalAlpha = 0.75; g.fillRect(Math.min(zx, sx), SY - 1, Math.abs(sx - zx), 4); g.globalAlpha = 1
      for (let k = 0; k <= 16; k++) {
        const x = Math.round(SX0 + k / 16 * (SX1 - SX0)) + 0.5, major = k % 4 === 0
        g.strokeStyle = major ? '#ffffff80' : '#ffffff30'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, SY + 7); g.lineTo(x, SY + (major ? 12 : 9)); g.stroke()
        if (major) micro(['−2', '−1', '0', '+1', '+2'][k / 4], x, SY + 20, k === 8 ? '#ffffffa0' : '#ffffff60', 'center')
      }
      const cap = g.createLinearGradient(sx - 5, 0, sx + 5, 0); cap.addColorStop(0, '#9aa4ae'); cap.addColorStop(0.45, '#ffffff'); cap.addColorStop(1, '#5d6670')
      g.fillStyle = cap; g.shadowColor = spd < 0 ? RED : A; g.shadowBlur = sOn ? 10 : 4; g.beginPath(); g.roundRect(sx - 4.5, SY - 7, 9, 16, 3); g.fill(); g.shadowBlur = 0
      g.fillStyle = spd < 0 ? RED : '#3d5a00'; g.fillRect(sx - 0.5, SY - 5, 1, 12)
      { const sl = SX0 + (Math.max(-2, Math.min(2, h.live('speed'))) + 2) / 4 * (SX1 - SX0); if (Math.abs(sl - sx) > 1) { g.fillStyle = '#ff7a1a'; g.fillRect(Math.round(sl) - 1, SY - 6, 2, 14) } } // SPEED after V/OCT

      // ---- gesture readouts
      if (active?.id === 'win' || active?.id === 'end') {
        const txt = active.id === 'win' ? 'START ' + Math.round(h.get('start') * 100) + '%' : 'LENGTH ' + Math.round(l * 100) + '%' + (secs ? ' · ' + fmtT(secs * l) + ' S' : '')
        g.font = '15px VT323, monospace'; g.textAlign = 'center'
        const w = g.measureText(txt).width + 12
        g.fillStyle = '#020809ee'; g.beginPath(); g.roundRect(CX - w / 2, CY + RC + 3, w, 15, 4); g.fill(); g.strokeStyle = A + '99'; g.lineWidth = 1; g.stroke()
        g.fillStyle = '#fff'; g.fillText(txt, CX, CY + RC + 14)
      }
      g.textAlign = 'left'
    }
    const stop = h.tick(draw, 30)
    return { destroy() { dead = true; stop() } }
  },
}
`;export{e as default};
