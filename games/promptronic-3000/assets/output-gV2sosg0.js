const e=`// OUTPUT — the breathing orb. Whatever leaves the rack passes through this glass: it swells and glows with the
// stereo level (left half-ring = L, right = R), its inner liquid is the VOLUME (drag it up or down), and its rim
// flushes red when the limiter is working hard.
export default {
  id: 'output', name: 'OUTPUT', category: 'io', hp: 7, height: 360, chrome: 'none', poly: false, sink: true, version: '1.0.0', author: 'hronir', art: '/skins/output.webp',
  material: 'graphite', accent: '#8e5ad8',
  description: 'Stereo audio interface. R is normalled to L. At the default volume ±5 V sits at −6 dBFS; the master is linear, DC-blocked and ends in a transparent look-ahead peak limiter with a −1 dBFS ceiling.',
  inputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R', default: NaN }],
  outputs: [{ id: 'l', name: 'L' }, { id: 'r', name: 'R' }],
  params: [{ id: 'vol', name: 'VOLUME', min: 0, max: 1, default: 0.7, size: 'l' }],
  displays: [{ id: 'meter', type: 'meter', source: 'peak' }],
  // peak (max of L/R) · pl / pr per side · clip: 1 while the limiter takes more than 2 dB off, then fades
  publish: ['peak', 'pl', 'pr', 'clip'],
  // Master chain per sample: linear gain (0.2·vol² per volt) → DC blocker (5 Hz) → stereo-linked look-ahead peak limiter.
  // Limiter: the gain each sample needs (ceiling / peak) goes through a sliding minimum over the look-ahead window,
  // an instant-attack / 60 ms release smoother and two box filters, while the audio is delayed by the same window.
  // The boxes turn every gain step into a smooth S-curve that has fully arrived before the peak leaves the delay, so
  // the output never exceeds the ceiling, and below it the chain is exactly linear (no distortion, no aliasing).
  init(sr) {
    const N = Math.max(2, Math.round(sr * 0.00075)) // each box filter ≈ 0.75 ms → ≈ 1.5 ms look-ahead
    const H = 2 * N - 1, D = 2 * N - 2 // sliding-min window and audio delay that make the ceiling exact
    return {
      peak: 0, pl: 0, pr: 0, clip: 0,
      dcR: Math.exp(-2 * Math.PI * 5 / sr), xl: 0, xr: 0, yl: 0, yr: 0,
      rel: 1 - Math.exp(-1 / (0.06 * sr)), env: 1,
      N, H, D, t: 0,
      qv: new Float64Array(H + 1), qt: new Float64Array(H + 1), qh: 0, qn: 0, // monotonic deque: sliding min of the needed gain
      b1: new Float64Array(N).fill(1), b2: new Float64Array(N).fill(1), s1: N, s2: N, bi: 0,
      dl: new Float64Array(D + 1), dr: new Float64Array(D + 1), di: 0,
    }
  },
  tick(i, o, p, s) {
    // sanitize: a NaN/Inf from upstream must never poison the master state
    let l = i[0], r = i[1] !== i[1] ? l : i[1]
    l = l > 1e3 ? 1e3 : l < -1e3 ? -1e3 : l === l ? l : 0
    r = r > 1e3 ? 1e3 : r < -1e3 ? -1e3 : r === r ? r : 0
    const g = 0.2 * p[0] * p[0]
    l *= g; r *= g
    // DC blocker, normalized to unity gain at Nyquist
    const R = s.dcR, a0 = (1 + R) * 0.5
    let yl = (l - s.xl) * a0 + R * s.yl, yr = (r - s.xr) * a0 + R * s.yr
    if (yl < 1e-20 && yl > -1e-20) yl = 0 // flush denormals in silence
    if (yr < 1e-20 && yr > -1e-20) yr = 0
    s.xl = l; s.xr = r; s.yl = yl; s.yr = yr
    // gain this sample needs to stay under the ceiling (−1 dBFS), stereo-linked
    const al = yl < 0 ? -yl : yl, ar = yr < 0 ? -yr : yr, pk = al > ar ? al : ar
    const need = pk > 0.8912509 ? 0.8912509 / pk : 1
    // sliding minimum over the last H samples (monotonic deque, O(1) amortized)
    const t = s.t++, H = s.H, cap = H + 1, qv = s.qv, qt = s.qt
    let qh = s.qh, qn = s.qn
    while (qn > 0) { const b = (qh + qn - 1) % cap; if (qv[b] >= need) qn--; else break }
    const w = (qh + qn) % cap; qv[w] = need; qt[w] = t; qn++
    if (qt[qh] <= t - H) { qh = qh + 1 === cap ? 0 : qh + 1; qn-- }
    s.qh = qh; s.qn = qn
    const held = qv[qh]
    // instant attack, smooth release (always ≤ held, so the ceiling holds)
    let env = s.env
    env = held < env ? held : env + (held - env) * s.rel
    s.env = env
    // two cascaded box filters: the gain ramps in as an S-curve over the look-ahead window
    const N = s.N, b1 = s.b1, b2 = s.b2
    let bi = s.bi
    let s1 = s.s1 + env - b1[bi]; b1[bi] = env
    const m1 = s1 / N
    let s2 = s.s2 + m1 - b2[bi]; b2[bi] = m1
    if (++bi === N) { // wrap: re-sum exactly so rounding never drifts
      bi = 0; s1 = 0; s2 = 0
      for (let k = 0; k < N; k++) { s1 += b1[k]; s2 += b2[k] }
    }
    s.bi = bi; s.s1 = s1; s.s2 = s2
    const gain = s2 / N
    // look-ahead delay
    const dl = s.dl, dr = s.dr, D = s.D
    let di = s.di
    dl[di] = yl; dr[di] = yr
    di = di === D ? 0 : di + 1
    s.di = di
    const ol = dl[di] * gain, or = dr[di] * gain
    o[0] = ol; o[1] = or
    // meters (post limiter)
    const l0 = ol < 0 ? -ol : ol, r0 = or < 0 ? -or : or
    const a = l0 > r0 ? l0 : r0
    s.peak = a > s.peak ? a : s.peak * 0.9998
    s.pl = l0 > s.pl ? l0 : s.pl * 0.9998
    s.pr = r0 > s.pr ? r0 : s.pr * 0.9998
    s.clip = gain < 0.7943 ? 1 : s.clip * 0.9997
  },

  // SVGA look: a stereo bargraph in whole pixels — segmented L/R columns with peak-hold caps, a dB scale and a clip lamp.
  looks: { svga: {
    chrome: 'none', height: 360,
    ui(root, h) {
      const k = h.svga, P = k.pal
      k.frame({ sub: 'DAC' })
      const s = k.screen(8, 30, 124, 168), lcd = k.readout(8, 204, 84, 'LEVEL'), clip = k.led(104, 216, P.red)
      k.label(100, 206, 'CLIP', { size: 8 })
      k.slider('vol', 8, 242, 124, { label: 'VOLUME', format: v => Math.round(v * 100) + '%' })
      k.bay(6, 280, 128, 74)
      k.jackRow([['l', 'in'], ['r', 'in']], 6, 298, 128)
      k.jackRow([['l', 'out'], ['r', 'out']], 6, 334, 128)
      // the two rows look alike: say which one the patch feeds (IN) and which one passes it on (OUT)
      k.label(52, 293, 'IN', { size: 8, w: 36, align: 'center', color: P.dim }); k.label(52, 329, 'OUT', { size: 8, w: 36, align: 'center', color: P.dim })
      const live = { pl: 0, pr: 0, clip: 0 }, hold = [0, 0], held = [0, 0]
      h.on('frame', d => { live.pl = d.pl ?? 0; live.pr = d.pr ?? 0; live.clip = d.clip ?? 0 })
      h.on('power', on => { if (!on) { live.pl = live.pr = live.clip = 0 } })
      const SEG = 26, top = 6, sh = 3 // 26 segments, 3 px pitch (2 lit + 1 gap)
      const db = v => (v > 1e-5 ? 20 * Math.log10(v) : -99)
      const segOf = v => Math.max(0, Math.min(SEG, Math.round((db(v) + 48) / 48 * SEG)))
      k.tick(t => {
        s.clear(P.void)
        s.dither(0, 0, s.w, s.h, P.a0, 0.25)
        // scale
        for (const [d, name] of [[0, '0'], [-6, '6'], [-12, '12'], [-24, '24'], [-36, '36'], [-48, '48']]) {
          const y = top + Math.round(-d / 48 * SEG) * sh
          s.text(Math.round(s.w / 2 - s.textW(name) / 2), y - 1, name, d === 0 ? P.red : P.dim)
        }
        ;[live.pl, live.pr].forEach((v, c) => {
          const x = c ? 37 : 7, n = segOf(v)
          if (n >= hold[c]) { hold[c] = n; held[c] = t } else if (t - held[c] > 0.8) hold[c] = Math.max(n, hold[c] - 1)
          for (let i = 0; i < SEG; i++) {
            const y = top + (SEG - 1 - i) * sh, lit = i < n
            const col = i >= SEG - 2 ? P.red : i >= SEG - 7 ? P.gold : P.lime
            s.rect(x, y, 16, 2, lit ? col : '#18223f')
            if (lit) s.rect(x, y, 16, 1, i >= SEG - 2 ? '#ff9a8a' : i >= SEG - 7 ? '#fff3b0' : '#d6ff8a')
          }
          if (hold[c] > 0) s.rect(x, top + (SEG - hold[c]) * sh, 16, 1, P.white)
          s.text(x + 6, top + SEG * sh + 2, c ? 'R' : 'L', P.ink)
        })
        const pk = Math.max(live.pl, live.pr)
        lcd.set(h.powered ? (pk > 1e-4 ? db(pk).toFixed(1) + ' dB' : '-INF dB') : 'OFF')
        clip.set(live.clip > 0.5)
        k.status(Math.round(h.get('vol') * 100) + '%')
      }, 24)
    },
  } },

  ui(root, h) {
    const W = h.width, H = h.height, A = h.accent, dpr = devicePixelRatio || 1
    const cv = document.createElement('canvas')
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
    Object.assign(cv.style, { width: W + 'px', height: H + 'px', position: 'absolute', left: 0, top: 0, touchAction: 'none' })
    root.appendChild(cv)
    const g = cv.getContext('2d')
    const CX = W / 2, CY = 168, R0 = 36, RING = 56
    const place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
    place('l', 'in', 26, 72); place('r', 'in', W - 26, 72)
    place('l', 'out', 42, 322); place('r', 'out', W - 42, 322)

    const live = { pl: 0, pr: 0, clip: 0 }
    let drag = false, hover = false, lvl = 0, slosh = 0
    h.on('frame', d => { for (const k in live) if (typeof d[k] === 'number') live[k] = d[k] })

    const bg = document.createElement('canvas'); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr)
    let art = null
    const ART = [-50, 0, 240, 360], VEIL = '#06080d80'
    const buildBg = () => {
      const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H)
      const gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#161a26f0'); gr.addColorStop(0.5, '#0b0d16f2'); gr.addColorStop(1, '#06070df5')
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
      // feed lines from the inputs into the orb, and from the orb down to the outputs
      b.strokeStyle = '#ffffff1e'; b.lineWidth = 1.2
      for (const s of [-1, 1]) {
        const jx = CX + s * (CX - 26)
        b.beginPath(); b.moveTo(jx, 90); b.bezierCurveTo(jx, 125, CX + s * 46, CY - 46, CX + s * Math.cos(Math.PI / 4) * RING, CY - Math.sin(Math.PI / 4) * RING); b.stroke()
        b.beginPath(); b.moveTo(CX + s * Math.cos(Math.PI / 4) * RING, CY + Math.sin(Math.PI / 4) * RING); b.bezierCurveTo(CX + s * 46, CY + 70, CX + s * (CX - 42), 270, CX + s * (CX - 42), 304); b.stroke()
      }
      // level ring graduations
      for (let j = 0; j <= 20; j++) {
        const a = Math.PI / 2 + j / 20 * Math.PI
        for (const s of [-1, 1]) {
          const ca = s < 0 ? a : Math.PI - a, r1 = RING + 4, r2 = RING + (j % 5 ? 7 : 10)
          b.strokeStyle = j % 5 ? '#ffffff22' : '#ffffff55'; b.lineWidth = 1
          b.beginPath(); b.moveTo(CX + Math.cos(ca) * r1, CY + Math.sin(ca) * r1); b.lineTo(CX + Math.cos(ca) * r2, CY + Math.sin(ca) * r2); b.stroke()
        }
      }
    }
    buildBg()
    if (h.art) { const im = new Image(); im.onload = () => { art = im; buildBg(); h.wake() }; im.src = h.art }

    function arc(frac, side, col, w) { // side -1 = left half (L), +1 = right half (R); grows from the bottom upwards
      if (frac <= 0.002) return
      g.strokeStyle = col; g.lineWidth = w; g.beginPath()
      if (side < 0) g.arc(CX, CY, RING, Math.PI / 2, Math.PI / 2 + frac * Math.PI)
      else g.arc(CX, CY, RING, Math.PI / 2, Math.PI / 2 - frac * Math.PI, true)
      g.stroke()
    }

    function draw(t) {
      const vol = h.get('vol')
      if (!h.powered) { live.pl *= 0.9; live.pr *= 0.9; live.clip *= 0.9 }
      const pk = Math.max(live.pl, live.pr)
      lvl += (pk - lvl) * 0.3
      slosh += ((drag ? 1 : 0) - slosh) * 0.08
      const breath = 0.5 + 0.5 * Math.sin(t * 1.3)
      const R = R0 + lvl * 9 + breath * 0.8

      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.textAlign = 'center'; g.fillStyle = '#ffffffdd'; g.font = '11px Michroma, sans-serif'
      g.letterSpacing = '4px'; g.fillText('OUTPUT', CX + 2, 26); g.letterSpacing = '0px'
      g.fillStyle = '#ffffff55'; g.font = '6px Silkscreen, monospace'; g.fillText('DAC·2CH ▸ THE LAST GLASS', CX, 38)

      // halo
      const halo = g.createRadialGradient(CX, CY, R * 0.6, CX, CY, R + 18 + lvl * 26)
      halo.addColorStop(0, A + Math.round(60 + lvl * 150).toString(16).padStart(2, '0')); halo.addColorStop(1, A + '00')
      g.fillStyle = halo; g.beginPath(); g.arc(CX, CY, R + 18 + lvl * 26, 0, 6.2832); g.fill()

      // stereo level half-rings
      g.lineCap = 'round'
      arc(1, -1, '#ffffff10', 3); arc(1, 1, '#ffffff10', 3)
      arc(Math.min(1, live.pl), -1, A, 3); arc(Math.min(1, live.pr), 1, A, 3)
      g.lineCap = 'butt'

      // orb body
      g.save(); g.beginPath(); g.arc(CX, CY, R, 0, 6.2832); g.clip()
      const body = g.createRadialGradient(CX - R * 0.3, CY - R * 0.4, 2, CX, CY, R)
      body.addColorStop(0, '#2b2340'); body.addColorStop(0.7, '#120e1c'); body.addColorStop(1, '#07060b')
      g.fillStyle = body; g.fillRect(CX - R, CY - R, 2 * R, 2 * R)
      // inner liquid = volume
      const sy = CY + R - vol * 2 * R, wob = 1 + slosh * 2.5 + lvl * 2
      g.beginPath(); g.moveTo(CX - R, CY + R)
      for (let x = -R; x <= R; x += 3) g.lineTo(CX + x, sy + Math.sin(x * 0.12 + t * 2.2) * wob)
      g.lineTo(CX + R, CY + R); g.closePath()
      const lq = g.createLinearGradient(0, sy, 0, CY + R)
      lq.addColorStop(0, '#d9c4ff'); lq.addColorStop(0.12, A + 'ee'); lq.addColorStop(1, '#2a1048')
      g.fillStyle = lq; g.fill()
      // inner glow with level
      const ig = g.createRadialGradient(CX, CY + R * 0.2, 0, CX, CY, R)
      ig.addColorStop(0, \`rgba(235,220,255,\${0.08 + lvl * 0.55})\`); ig.addColorStop(1, 'rgba(142,90,216,0)')
      g.globalCompositeOperation = 'lighter'; g.fillStyle = ig; g.fillRect(CX - R, CY - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over'
      g.restore()
      // specular + rim
      const sp = g.createRadialGradient(CX - R * 0.35, CY - R * 0.45, 0, CX - R * 0.35, CY - R * 0.45, R * 0.55)
      sp.addColorStop(0, '#ffffffcc'); sp.addColorStop(0.3, '#ffffff33'); sp.addColorStop(1, '#ffffff00')
      g.fillStyle = sp; g.beginPath(); g.arc(CX, CY, R, 0, 6.2832); g.fill()
      g.strokeStyle = drag || hover ? '#ffffff88' : '#ffffff40'; g.lineWidth = 1; g.beginPath(); g.arc(CX, CY, R, 0, 6.2832); g.stroke()
      if (live.clip > 0.03) {
        g.strokeStyle = \`rgba(255,60,60,\${Math.min(1, live.clip)})\`; g.lineWidth = 2 + live.clip * 3
        g.shadowColor = '#ff2a2a'; g.shadowBlur = 12 * live.clip
        g.beginPath(); g.arc(CX, CY, R + 1, 0, 6.2832); g.stroke(); g.shadowBlur = 0
      }
      g.lineWidth = 1

      // labels
      g.fillStyle = '#ffffff70'; g.font = '7px Silkscreen, monospace'
      g.fillText('L', CX - RING - 16, CY + 3); g.fillText('R', CX + RING + 16, CY + 3)
      // the two jack pairs look alike: which pair the patch feeds and which one passes it on
      g.font = '6px Silkscreen, monospace'; g.letterSpacing = '2px'; g.fillStyle = '#ffffff66'
      g.fillText('◂ IN ▸', CX + 1, 76); g.fillText('◂ OUT ▸', CX + 1, 326); g.letterSpacing = '0px'
      g.fillStyle = drag ? '#fff' : '#ffffffdd'; g.font = '24px VT323, monospace'
      g.fillText(Math.round(vol * 100) + '%', CX, CY + RING + 34)
      g.fillStyle = live.clip > 0.3 ? '#ff5050' : '#ffffff55'; g.font = '6px Silkscreen, monospace'
      const db = pk > 0.0005 ? (20 * Math.log10(pk)).toFixed(1) + ' dBFS' : '— SILENCE —'
      g.fillText(live.clip > 0.3 ? 'LIMITING' : drag ? 'VOLUME' : db, CX, CY + RING + 46)
    }

    const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
    const hit = (x, y) => Math.hypot(x - CX, y - CY) < RING + 6 || (Math.abs(x - CX) < 30 && y > CY + RING + 14 && y < CY + RING + 50)
    // the orb is the VOLUME control, on the rack's contract (drag 200 px = full range, ⇧/⌘ fine, double-click, wheel, right-click)
    h.control(cv, 'vol', { hit, active: on => { drag = on } })
    cv.addEventListener('pointermove', e => { const [x, y] = local(e); hover = hit(x, y); cv.style.cursor = hover ? 'ns-resize' : 'default' })
    cv.addEventListener('pointerleave', () => { hover = false })

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => h.wake())
    const stop = h.tick(t => draw(t), 30)
    return { destroy() { stop() } }
  },
}
`;export{e as default};
