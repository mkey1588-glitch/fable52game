const n=`// FUNES — granular memory. Drop any audio file on it; it remembers every grain (Borges, "Funes the Memorious").
// Reference for the bulk-data channel: UI decodes the file (h.decodeAudio) and hands it to the DSP (h.data → onData);
// the patch stores it as an asset, so it survives reloads and reaches offline renders.
const MAXG = 32, WIN = 1024
export default {
  id: 'funes', name: 'FUNES', category: 'source', hp: 18, height: 400, chrome: 'none', poly: false,
  version: '1.1.0', author: 'hronir', accent: '#ffd38a', art: '/skins/funes.webp',
  description: 'Granular sampler: drop an audio file on it, then spray grains across it. Position, spray, size, density, pitch (1V/oct), pitch scatter, reverse chance and stereo spread. Stereo out.',
  inputs: [
    { id: 'voct', name: 'V/OCT', kind: 'pitch' }, { id: 'pos', name: 'POS', kind: 'cv' },
    { id: 'dens', name: 'DENS', kind: 'cv' }, { id: 'trig', name: 'GRAIN', kind: 'trig' },
  ],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }],
  params: [
    { id: 'pos', name: 'POSITION', min: 0, max: 1, default: 0.3 },
    { id: 'spray', name: 'SPRAY', min: 0, max: 1, default: 0.08 },
    { id: 'size', name: 'SIZE', min: 0.008, max: 1.2, default: 0.12, curve: 'exp', unit: 's' },
    { id: 'dens', name: 'DENSITY', min: 0.5, max: 200, default: 18, curve: 'exp', unit: 'Hz' },
    { id: 'pitch', name: 'PITCH', min: -24, max: 24, default: 0, unit: 'st' },
    { id: 'scatter', name: 'SCATTER', min: 0, max: 12, default: 0, unit: 'st' },
    { id: 'rev', name: 'REVERSE', min: 0, max: 1, default: 0 },
    { id: 'width', name: 'WIDTH', min: 0, max: 1, default: 0.6 },
    { id: 'level', name: 'LEVEL', min: 0, max: 2, default: 1 },
  ],
  publish: ['gpos', 'gamp', 'loaded'],
  live: { pos: 'pc', pitch: 'pt', dens: 'dl' }, // POSITION and PITCH as the last grain took them
  init(sr) {
    const win = new Float32Array(WIN + 1)
    for (let i = 0; i <= WIN; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / WIN)
    return {
      sr, win, pc: 0.3, pt: 0, dl: 18, L: null, R: null, n: 0, loaded: 0, ph: 0, seed: 22695477, t: 0,
      start: new Float64Array(MAXG), pos: new Float64Array(MAXG), inc: new Float64Array(MAXG), len: new Float64Array(MAXG),
      age: new Float64Array(MAXG), wph: new Float64Array(MAXG), dw: new Float64Array(MAXG), gl: new Float32Array(MAXG), gr: new Float32Array(MAXG), live: new Uint8Array(MAXG),
      gpos: new Float32Array(MAXG).fill(-1), gamp: new Float32Array(MAXG), cnt: 0,
    }
  },
  onData(s, key, v) {
    if (key !== 'sample' || !v?.channels?.length) return
    s.L = v.channels[0]; s.R = v.channels[1] ?? v.channels[0]; s.n = s.L.length
    // a different rate than the engine's would play transposed — compensate in the increment
    s.rate = (v.sampleRate || s.sr) / s.sr
    s.loaded = 1; s.live.fill(0)
  },
  rnd(s) { s.seed = (s.seed * 1103515245 + 12345) & 0x7fffffff; return s.seed / 0x7fffffff },
  spawn(s, p, i) {
    let g = -1
    for (let k = 0; k < MAXG; k++) if (!s.live[k]) { g = k; break }
    if (g < 0 || !s.n) return
    const pc = p[0] + i[1] * 0.1
    let pos = pc + (this.rnd(s) - 0.5) * 2 * p[1]
    pos -= Math.floor(pos)
    const pt = p[4] + i[0] * 12
    s.pc = pc; s.pt = pt // after their CVs, for the display
    const st = pt + (this.rnd(s) - 0.5) * 2 * p[5]
    const ratio = Math.pow(2, st / 12) * (s.rate || 1)
    const rev = this.rnd(s) < p[6]
    const len = Math.max(16, p[2] * s.sr)
    const pan = (this.rnd(s) - 0.5) * p[7]
    s.start[g] = pos * (s.n - 1); s.pos[g] = s.start[g]; s.inc[g] = rev ? -ratio : ratio
    s.len[g] = len; s.age[g] = 0; s.wph[g] = 0; s.dw[g] = WIN / len; s.live[g] = 1
    s.gl[g] = Math.cos((pan + 0.5) * Math.PI * 0.5); s.gr[g] = Math.sin((pan + 0.5) * Math.PI * 0.5)
  },
  tick(i, o, p, s) {
    let l = 0, r = 0
    if (s.loaded) {
      const dens = p[3] * Math.pow(2, i[2] * 0.5)
      s.dl = dens
      s.ph += dens / s.sr
      if (s.ph >= 1) { s.ph -= Math.floor(s.ph); this.spawn(s, p, i) }
      if (i[3] > 1 && !s.t) this.spawn(s, p, i)
      s.t = i[3] > 1
      const L = s.L, R = s.R, n = s.n, win = s.win, live = s.live, P = s.pos, INC = s.inc, WPH = s.wph, DW = s.dw, GL = s.gl, GR = s.gr
      for (let g = 0; g < MAXG; g++) {
        if (!live[g]) continue
        const wp = WPH[g]
        if (wp >= WIN) { live[g] = 0; continue }
        let x = P[g]
        if (x < 0 || x >= n) { x -= Math.floor(x / n) * n; if (!(x >= 0 && x < n)) x = 0 } // rare path; also catches NaN
        const k = x | 0, f = x - k, k1 = k + 1 < n ? k + 1 : 0
        const wi = wp | 0, w = win[wi] + (win[wi + 1 < WIN ? wi + 1 : WIN] - win[wi]) * (wp - wi) // interpolated: long grains get no amplitude steps
        const a = L[k], b = R[k]
        l += (a + (L[k1] - a) * f) * w * GL[g]
        r += (b + (R[k1] - b) * f) * w * GR[g]
        P[g] = x + INC[g]; WPH[g] = wp + DW[g]
      }
      if (++s.cnt >= 512) { // publish grain map for the UI
        s.cnt = 0
        for (let g = 0; g < MAXG; g++) { s.gpos[g] = live[g] ? P[g] / n : -1; s.gamp[g] = live[g] ? win[Math.min(WIN, WPH[g]) | 0] : 0 }
      }
    }
    // overlap-normalised: ~ grains in flight = density × size
    const norm = 1 / Math.sqrt(Math.max(1, p[3] * p[2] * 0.7))
    o[0] = 5 * Math.tanh(l * norm * p[8])
    o[1] = 5 * Math.tanh(r * norm * p[8])
  },

  // SVGA look: a sample-memory monitor. The screen is the whole recording as a peak overview; the gold cursor is POSITION,
  // the dithered band around it SPRAY (drag: x = position, y = spray), teal blips are the grains in flight.
  // Drop an audio file anywhere on the panel to load it.
  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const pct = v => R(v * 100) + '%', sg = v => (v >= 0 ? '+' : '-') + Math.abs(v).toFixed(1) + ' ST'
      const ms = v => v < 1 ? R(v * 1000) + ' MS' : v.toFixed(2) + ' S'
      k.frame({ sub: 'MEM·01 GRANULAR MEMORY' })
      const s = k.screen(8, 30, 344, 132) // 170 × 64 logical
      const rName = k.readout(8, 166, 208, 'MEMORY'), rLen = k.readout(220, 166, 64, 'LENGTH'), rGr = k.readout(288, 166, 64, 'GRAINS')
      const X = [8, 126, 244], SW = 108
      k.slider('pos', X[0], 202, SW, { label: 'POSITION', format: pct })
      k.slider('spray', X[1], 202, SW, { label: 'SPRAY', format: pct })
      k.slider('size', X[2], 202, SW, { label: 'SIZE', format: ms })
      k.slider('dens', X[0], 236, SW, { label: 'DENSITY', format: v => (v < 10 ? v.toFixed(1) : R(v)) + ' HZ' })
      k.slider('pitch', X[1], 236, SW, { label: 'PITCH', bipolar: true, format: sg })
      k.slider('scatter', X[2], 236, SW, { label: 'SCATTER', format: v => v.toFixed(1) + ' ST' })
      k.slider('rev', X[0], 270, SW, { label: 'REVERSE', format: pct })
      k.slider('width', X[1], 270, SW, { label: 'WIDTH', format: pct })
      k.slider('level', X[2], 270, SW, { label: 'LEVEL', format: v => v.toFixed(2) })
      k.bay(6, 306, 348, 88)
      k.jackRow([['voct', 'in'], ['pos', 'in'], ['dens', 'in'], ['trig', 'in']], 6, 327, 348)
      k.jackRow([['l', 'out'], ['r', 'out']], 6, 368, 348)

      // ---- the memory: peaks per screen column, recomputed whenever the sample changes
      const SWID = s.w, Y0 = 8, Y1 = 55, MID = 32, AMP = 23
      const lo = new Int8Array(SWID), hi = new Int8Array(SWID)
      let has = false, info = h.dataInfo('sample'), grains = null, grAt = -1e9, hover = false, busy = '', busyRed = false, grab = false
      const peaks = () => {
        const v = h.dataValue('sample'), L = v && v.channels && v.channels[0]
        has = false; if (!L || !L.length) return
        for (let c = 0; c < SWID; c++) {
          const a = Math.floor(c / SWID * L.length), b = Math.max(a + 1, Math.floor((c + 1) / SWID * L.length)), st = Math.max(1, (b - a) >> 6)
          let mn = 0, mx = 0
          for (let n = a; n < b; n += st) { const x = L[n]; if (x < mn) mn = x; if (x > mx) mx = x }
          lo[c] = R(clamp(mn, -1, 1) * AMP); hi[c] = R(clamp(mx, -1, 1) * AMP)
        }
        has = true
      }
      peaks()
      h.on('data', () => { peaks(); info = h.dataInfo('sample') ?? info })
      h.on('frame', d => { if (d.gpos) { grains = { p: d.gpos, a: d.gamp }; grAt = performance.now() } })
      h.on('power', on => { if (!on) grAt = -1e9 })

      // ---- drop a file onto the module → decode → DSP + patch
      root.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); hover = true })
      root.addEventListener('dragleave', () => { hover = false })
      root.addEventListener('drop', async e => {
        e.preventDefault(); e.stopPropagation(); hover = false
        const f = [...(e.dataTransfer?.files ?? [])].find(f => f.type.startsWith('audio/') || /\\.(wav|aiff?|mp3|flac|ogg|m4a)$/i.test(f.name))
        if (!f) return
        busy = 'REMEMBERING...'; busyRed = false
        try { const v = await h.decodeAudio(f); await h.data('sample', v); info = h.dataInfo('sample') ?? { name: f.name, length: v.channels[0].length, sampleRate: v.sampleRate, channels: v.channels.length, url: '' }; peaks() }
        catch { busy = 'CANNOT DECODE'; busyRed = true; setTimeout(() => { busy = ''; h.wake() }, 1500); return }
        busy = ''
      })

      // ---- gesture: the cursor goes where you press (x = POSITION), dragging up/down opens or closes SPRAY (⇧/⌘ fine)
      let s0 = 0, y0 = 0
      const aim = (x, y) => {
        h.set('pos', clamp(x / (SWID - 1), 0, 1))
        h.set('spray', clamp(s0 + (y0 - y) / 80, 0, 1))
      }
      s.on({
        fine: true,
        down(x, y, e) { grab = true; s0 = h.get('spray'); y0 = y; aim(x, y, e) },
        move: aim,
        up() { grab = false; h.set('pos', h.get('pos'), true); h.set('spray', h.get('spray'), true) },
      })

      k.tick(t => {
        const live = h.powered && performance.now() - grAt < 300, blink = Math.floor(t * 3) & 1
        const pos = h.get('pos'), spray = h.get('spray'), lp = h.live('pos'), px = R((lp - Math.floor(lp)) * (SWID - 1)), px0 = R(pos * (SWID - 1)) // drawn where the CV has it
        const len = info?.length ?? 0, sr = info?.sampleRate || 48000, dur = len / sr
        s.clear(P.void)
        if (hover) s.dither(0, Y0, SWID, Y1 - Y0 + 1, P.a1, 0.5)
        for (let q = 1; q < 8; q++) for (let y = Y0; y <= Y1; y += 3) s.px(R(q * SWID / 8), y, P.a0)
        for (let x = 0; x < SWID; x += 2) s.px(x, MID, P.a1)
        if (has) {
          for (let c = 0; c < SWID; c++) {
            const a = MID - hi[c], n = Math.max(1, hi[c] - lo[c])
            s.rect(c, a, 1, n, P.a1); s.px(c, a, P.a3); s.px(c, a + n - 1, P.a3)
          }
          // spray band, grain-length bar, position cursor
          const sw = R(spray * SWID), xa = Math.max(0, px - sw), xb = Math.min(SWID - 1, px + sw)
          if (sw > 0) { s.dither(xa, Y0, xb - xa + 1, Y1 - Y0 + 1, P.gold, 0.25); for (let y = Y0; y <= Y1; y += 2) { s.px(xa, y, P.gold); s.px(xb, y, P.gold) } }
          const gl = clamp(R(h.get('size') * sr / Math.max(1, len) * SWID), 2, SWID)
          s.rect(px, Y1 - 1, Math.min(gl, SWID - px), 2, P.white)
          s.rect(px, Y0, 1, Y1 - Y0 + 1, grab ? P.white : P.gold)
          if (Math.abs(px - px0) > 1) for (let y = Y0; y <= Y1; y += 4) s.px(px0, y, P.dim) // where POSITION is set
          // grains in flight
          let n = 0
          if (live && grains) for (let g = 0; g < grains.p.length; g++) {
            const gp = grains.p[g]; if (gp < 0) continue
            n++
            const x = R(gp * (SWID - 1)), y = MID + R(Math.sin(g * 12.9898) * AMP * 0.75), a = grains.a[g]
            if (a > 0.66) { s.rect(x - 1, y - 1, 3, 3, P.teal); s.px(x, y, P.white) }
            else if (a > 0.3) { s.rect(x - 1, y, 3, 1, P.teal); s.rect(x, y - 1, 1, 3, P.teal) }
            else s.px(x, y, P.teal)
          }
          rGr.set(live ? n + '/' + MAXG : 'OFF')
        } else {
          // nothing remembered yet: the drop target
          const c = hover ? P.gold : P.dim
          for (let x = 2; x < SWID - 2; x += 4) { s.rect(x, Y0 + 1, 2, 1, c); s.rect(x, Y1 - 1, 2, 1, c) }
          for (let y = Y0 + 1; y < Y1; y += 4) { s.rect(2, y, 1, 2, c); s.rect(SWID - 3, y, 1, 2, c) }
          const info1 = h.dataInfo('sample') ? 'LOADING MEMORY' : hover ? 'RELEASE TO REMEMBER' : 'DROP AN AUDIO FILE'
          s.text(R((SWID - s.textW(info1, 2)) / 2), MID - 9, info1, hover ? P.gold : blink ? P.ink : P.dim, 2)
          const fm = 'WAV AIFF MP3 FLAC OGG M4A'; s.text(R((SWID - s.textW(fm)) / 2), MID + 6, fm, P.a1)
          s.rect(px, Y0 + 3, 1, 3, P.gold); s.rect(px, Y1 - 5, 1, 3, P.gold)
          rGr.set(live ? '0/' + MAXG : 'OFF')
        }
        s.rect(px - 2, Y0 - 2, 5, 3, grab ? P.white : P.gold); s.px(px, Y0 + 1, grab ? P.white : P.gold)
        if (busy) { const w = s.textW(busy, 2); s.rect(R((SWID - w) / 2) - 3, MID - 8, w + 6, 16, P.black); s.box(R((SWID - w) / 2) - 3, MID - 8, w + 6, 16, busyRed ? P.red : P.gold); s.text(R((SWID - w) / 2), MID - 5, busy, busyRed ? P.red : P.gold, 2) }
        // top line and time ruler
        s.text(1, 0, 'POS ' + pct(pos), grab ? P.gold : P.ink); s.text(41, 0, 'SPRAY ' + pct(spray), grab ? P.gold : P.dim)
        const sz = 'GRAIN ' + ms(h.get('size')).replace(' ', ''); s.text(SWID - 1 - s.textW(sz), 0, sz, P.dim)
        for (let q = 0; q <= 40; q++) s.rect(Math.min(SWID - 1, R(q * SWID / 40)), Y1 + 2, 1, q % 5 ? 1 : 2, q % 5 ? P.a1 : P.dim)
        s.text(1, s.h - 5, '0', P.dim)
        const end = has ? dur.toFixed(2) + 'S' : '-.--S'; s.text(SWID - 1 - s.textW(end), s.h - 5, end, P.dim)
        const hint = 'DRAG <> POSITION | SPRAY'; s.text(R((SWID - s.textW(hint)) / 2), s.h - 5, hint, P.a1)

        rName.set(info ? String(info.name || 'UNTITLED').toUpperCase() : 'NO MEMORY')
        rLen.set(info ? dur.toFixed(2) + ' S' : '--')
        k.status(has ? (live ? 'RUN' : 'READY') : 'EMPTY')
      }, 20)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, A = h.accent
    const { canvas: cv, ctx: g } = h.canvas()
    const WX = 16, WY = 64, WW = W - 32, WH = 150 // waveform field
    let wave = null, info = h.dataInfo('sample'), grains = null, hover = false, drag = null, readout = null
    const peaks = () => {
      const v = h.dataValue('sample'); if (!v) return null
      const L = v.channels[0], cols = WW, out = new Float32Array(cols * 2)
      for (let c = 0; c < cols; c++) {
        let mn = 0, mx = 0
        const a = Math.floor(c / cols * L.length), b = Math.floor((c + 1) / cols * L.length)
        for (let k = a; k < b; k += Math.max(1, (b - a) >> 6)) { const x = L[k]; if (x < mn) mn = x; if (x > mx) mx = x }
        out[c * 2] = mn; out[c * 2 + 1] = mx
      }
      return out
    }
    let art = null
    if (h.art) { const im = new Image(); im.onload = () => { art = im; h.wake() }; im.src = h.art }
    wave = peaks()
    h.on('data', () => { wave = peaks(); info = h.dataInfo('sample') ?? info })
    h.on('frame', d => { if (d.gpos) grains = { p: d.gpos, a: d.gamp } })

    // jacks: inputs top-right, outputs bottom-right
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    ;['voct', 'pos', 'dens', 'trig'].forEach((id, k) => place(id, 'in', 30 + k * 44, H - 30))
    place('l', 'out', W - 74, H - 30); place('r', 'out', W - 30, H - 30)

    // slim rails for the secondary params
    const rails = [['size', 'SIZE'], ['dens', 'DENSITY'], ['pitch', 'PITCH'], ['scatter', 'SCATTER'], ['rev', 'REVERSE'], ['width', 'WIDTH'], ['level', 'LEVEL'], ['spray', 'SPRAY']]
    const RX = 16, RY = 228, RW = (W - 32 - 12) / 2, RH = 20
    const railAt = (x, y) => { for (let k = 0; k < rails.length; k++) { const cx = RX + (k % 2) * (RW + 12), cy = RY + Math.floor(k / 2) * (RH + 5); if (x >= cx && x <= cx + RW && y >= cy && y <= cy + RH) return { k, cx } } return null }

    function draw() {
      g.clearRect(0, 0, W, H)
      // slab
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1d1a14f2'); bg.addColorStop(1, '#0c0b09f5')
      g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, W, H, 14); g.fill()
      g.strokeStyle = '#ffffff1c'; g.lineWidth = 1; g.stroke()
      if (art) { // skin: golden grains at the edges, veiled so the field stays readable
        g.save(); g.beginPath(); g.roundRect(0, 0, W, H, 14); g.clip()
        const s = Math.max(W / art.width, H / art.height); g.globalAlpha = 0.85
        g.drawImage(art, (W - art.width * s) / 2, (H - art.height * s) / 2, art.width * s, art.height * s); g.globalAlpha = 1
        const v = g.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H * 0.45, Math.max(W, H) * 0.7); v.addColorStop(0, '#0c0b09d8'); v.addColorStop(0.6, '#0c0b09a0'); v.addColorStop(1, '#0c0b0940')
        g.fillStyle = v; g.fillRect(0, 0, W, H); g.restore()
      }
      g.fillStyle = A; g.font = '13px Michroma, sans-serif'; g.fillText('F U N E S', 16, 26)
      g.fillStyle = '#ffffff70'; g.font = '7px Silkscreen, monospace'
      g.fillText('MEM·01 ▸ HE REMEMBERED EVERY GRAIN', 16, 40)
      const name = info?.name ? info.name.slice(0, 28) : 'NO MEMORY'
      g.textAlign = 'right'; g.fillText(info ? \`\${name} · \${(info.length / (info.sampleRate || 48000)).toFixed(2)}S\` : 'DROP AN AUDIO FILE', W - 16, 40); g.textAlign = 'start'
      // waveform field
      g.fillStyle = hover ? '#2a2216' : '#0a0907'; g.beginPath(); g.roundRect(WX, WY, WW, WH, 8); g.fill()
      g.strokeStyle = hover ? A : '#ffffff18'; g.setLineDash(hover ? [4, 4] : []); g.stroke(); g.setLineDash([])
      const mid = WY + WH / 2
      if (wave) {
        g.fillStyle = '#ffd38a55'
        for (let c = 0; c < WW; c++) { const mn = wave[c * 2], mx = wave[c * 2 + 1]; g.fillRect(WX + c, mid - mx * WH * 0.45, 1, Math.max(1, (mx - mn) * WH * 0.45)) }
      } else {
        g.fillStyle = '#ffffff50'; g.font = '9px Michroma, sans-serif'; g.textAlign = 'center'
        g.fillText(hover ? 'RELEASE TO REMEMBER' : 'DROP AN AUDIO FILE HERE', WX + WW / 2, mid + 3); g.textAlign = 'start'
      }
      // position window + spray
      const lp = h.live('pos'), pos = lp - Math.floor(lp), spray = h.get('spray'), px = WX + pos * WW, px0 = WX + h.get('pos') * WW // drawn where the CV has it
      if (Math.abs(px - px0) > 2) { g.strokeStyle = '#ffffff50'; g.lineWidth = 1; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(px0, WY + 4); g.lineTo(px0, WY + WH - 4); g.stroke(); g.setLineDash([]) } // where POSITION is set
      g.fillStyle = '#ffd38a14'; g.fillRect(px - spray * WW, WY, spray * WW * 2, WH)
      g.strokeStyle = A; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, WY + 4); g.lineTo(px, WY + WH - 4); g.stroke()
      const sizePx = Math.min(WW, h.get('size') * 48000 / Math.max(1, info?.length ?? 48000 * 4) * WW)
      g.fillStyle = A + '55'; g.fillRect(px, WY + WH - 6, Math.max(2, sizePx), 3)
      // grains in flight
      if (grains) for (let k = 0; k < grains.p.length; k++) {
        const gp = grains.p[k]; if (gp < 0) continue
        const x = WX + gp * WW, y = mid + Math.sin(k * 12.9898) * WH * 0.35, a = grains.a[k]
        const rad = 2 + a * 5, glow = g.createRadialGradient(x, y, 0, x, y, rad * 2.4)
        glow.addColorStop(0, \`rgba(255,240,210,\${0.9 * a})\`); glow.addColorStop(1, 'rgba(255,211,138,0)')
        g.fillStyle = glow; g.beginPath(); g.arc(x, y, rad * 2.4, 0, 6.2832); g.fill()
      }
      // rails
      rails.forEach(([id, label], k) => {
        const cx = RX + (k % 2) * (RW + 12), cy = RY + Math.floor(k / 2) * (RH + 5), t = h.norm(id)
        g.fillStyle = '#ffffff0c'; g.beginPath(); g.roundRect(cx, cy, RW, RH, 5); g.fill()
        g.fillStyle = A + '40'; g.beginPath(); g.roundRect(cx, cy, Math.max(4, t * RW), RH, 5); g.fill()
        if (h.def.live[id]) { const tl = Math.max(0, Math.min(1, h.norm(id, h.live(id)))); if (Math.abs(tl - t) * RW > 1) { g.fillStyle = '#ff7a1a'; g.fillRect(Math.round(cx + tl * RW) - 1, cy + 2, 2, RH - 4) } } // the value after its CV
        g.fillStyle = '#ffffffb0'; g.font = '7px Silkscreen, monospace'; g.fillText(label, cx + 6, cy + 13)
        g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(h.format(id), cx + RW - 6, cy + 13); g.textAlign = 'start'
      })
      if (readout) { g.fillStyle = '#000c'; g.beginPath(); g.roundRect(W / 2 - 60, WY + 6, 120, 22, 5); g.fill(); g.fillStyle = A; g.font = '16px VT323, monospace'; g.textAlign = 'center'; g.fillText(readout, W / 2, WY + 22); g.textAlign = 'start' }
      g.fillStyle = '#ffffff40'; g.font = '6px Silkscreen, monospace'; g.fillText('IN', 16, H - 50); g.textAlign = 'right'; g.fillText('OUT', W - 16, H - 50); g.textAlign = 'start'
    }

    // drop a file onto the module → decode → DSP + patch
    root.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); hover = true })
    root.addEventListener('dragleave', () => { hover = false })
    root.addEventListener('drop', async e => {
      e.preventDefault(); e.stopPropagation(); hover = false
      const f = [...(e.dataTransfer?.files ?? [])].find(f => f.type.startsWith('audio/') || /\\.(wav|aiff?|mp3|flac|ogg|m4a)$/i.test(f.name))
      if (!f) return
      readout = 'REMEMBERING…'
      try { const v = await h.decodeAudio(f); await h.data('sample', v); info = h.dataInfo('sample') ?? { name: f.name, length: v.channels[0].length, sampleRate: v.sampleRate, channels: v.channels.length, url: '' }; wave = peaks() }
      catch (err) { readout = 'CANNOT DECODE' ; setTimeout(() => { readout = null; h.wake() }, 1500); return }
      readout = null
    })
    const fade = () => setTimeout(() => { if (!drag) { readout = null; h.wake() } }, 600)
    // rails: the rack's control contract (drag along either axis 200 px = full range, ⇧/⌘ fine, double-click = default,
    // rested wheel, right-click = typed value)
    rails.forEach(([id, label], k) => h.control(cv, id, {
      axis: 'x', hit: (x, y) => railAt(x, y)?.k === k,
      active: on => { if (on) { drag = { kind: 'rail', k }; readout = \`\${label} \${h.format(id)}\` } else { drag = null; fade() } },
      change: () => { readout = \`\${label} \${h.format(id)}\` },
    }))
    // the waveform also takes the wheel, a double-click (default) and a typed value (right-click) for POSITION; its drag is unchanged
    h.control(cv, 'pos', { drag: false, hit: (x, y) => x >= WX && x <= WX + WW && y >= WY && y <= WY + WH,
      change: () => { readout = \`POS \${(h.get('pos') * 100).toFixed(0)}% · SPRAY \${(h.get('spray') * 100).toFixed(0)}%\`; fade() } })
    // the waveform: the cursor goes where you press (POSITION), then follows the pointer's motion; up/down opens SPRAY.
    // ⇧ ×0.1 / ⌘ ×0.01 slow both without a jump
    let lx = 0, ly = 0
    h.drag(cv, {
      start(x, y) {
        if (!(x >= WX && x <= WX + WW && y >= WY && y <= WY + WH)) return false
        drag = { kind: 'wave' }; lx = x; ly = y
        h.set('pos', Math.min(1, Math.max(0, (x - WX) / WW)))
        readout = \`POS \${(h.get('pos') * 100).toFixed(0)}% · SPRAY \${(h.get('spray') * 100).toFixed(0)}%\`
      },
      move(dx, dy, x, y, e) {
        if (drag?.kind !== 'wave') return
        const f = e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
        h.set('pos', Math.min(1, Math.max(0, h.get('pos') + (x - lx) / WW * f)))
        h.set('spray', Math.min(1, Math.max(0, h.get('spray') + (ly - y) / 200 * f)))
        lx = x; ly = y
        readout = \`POS \${(h.get('pos') * 100).toFixed(0)}% · SPRAY \${(h.get('spray') * 100).toFixed(0)}%\`
      },
      end() {
        if (drag?.kind === 'wave') { h.set('pos', h.get('pos'), true); h.set('spray', h.get('spray'), true) }
        drag = null; fade()
      },
    })
    const stop = h.tick(draw, 30)
    return { destroy() { stop() } }
  },
}
`;export{n as default};
