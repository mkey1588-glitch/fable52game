const t=`// TAPE ECHO — a tape loop you can see, now with CV for TIME, FDBK, TONE and MIX.
const TAU = Math.PI * 2
const nrm = (pd, v) => { const t = pd.curve === 'exp' ? Math.log(v / pd.min) / Math.log(pd.max / pd.min) : (v - pd.min) / (pd.max - pd.min); return t < 0 ? 0 : t > 1 ? 1 : t }
const dnm = (pd, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return pd.curve === 'exp' ? pd.min * Math.pow(pd.max / pd.min, t) : pd.min + t * (pd.max - pd.min) }
function kit(root, h) {
  const W = h.width, H = h.height, dpr = Math.min(3, devicePixelRatio || 1)
  const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
  Object.assign(cv.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', touchAction: 'none' })
  root.appendChild(cv)
  const g = cv.getContext('2d'), zones = [], k = { g, W, H, dpr, zones, active: null, hover: null }
  k.P = id => h.def.params.find(p => p.id === id)
  k.t = id => nrm(k.P(id), h.get(id))
  k.place = (port, dir, x, y) => { const j = h.jack(port, dir); if (j) { root.appendChild(j); j.style.left = x + 'px'; j.style.top = y + 'px' } }
  const local = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height] }
  const find = (x, y) => { for (let n = zones.length - 1; n >= 0; n--) if (zones[n].hit(x, y)) return zones[n]; return null }
  const fineOf = e => e.metaKey || e.ctrlKey ? 0.01 : e.shiftKey ? 0.1 : 1
  let tap = null
  cv.addEventListener('pointerdown', e => { if (e.button) { tap = null; return } const [x, y] = local(e); tap = { x, y, z: find(x, y) } }, true)
  cv.addEventListener('pointerup', e => { const t = tap; tap = null; if (!t || !t.z || !t.z.bound || !t.z.click) return; const [x, y] = local(e); if (Math.abs(x - t.x) + Math.abs(y - t.y) < 3) t.z.click(t.x, t.y) })
  const bind = z => {
    const dm = z.drag || (z.range ? 'v' : null)
    if (!z.id || z.own || !(z.ctl || dm === 'h' || dm === 'v' || dm === 'hv')) return
    z.bound = true
    h.control(cv, z.id, { axis: z.ctl ? (z.ctl === 'y' ? 'y' : 'x') : dm === 'v' ? 'y' : 'x', hit: (x, y) => find(x, y) === z,
      active: on => { if (on) k.active = z; else if (k.active === z) k.active = null } })
  }
  zones.push = (...zs) => { for (const z of zs) { Array.prototype.push.call(zones, z); bind(z) } return zones.length }
  cv.addEventListener('pointerdown', e => {
    const [x0, y0] = local(e), z = find(x0, y0); if (!z || z.bound) return
    e.stopPropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch {}
    const pd = k.P(z.id), dm = z.drag || (z.range ? 'v' : null); let moved = false, lx = x0, ly = y0, fx = x0, fy = y0
    k.active = z
    const move = ev => {
      const [x, y] = local(ev)
      const f = fineOf(ev); fx += (x - lx) * f; fy += (y - ly) * f; lx = x; ly = y
      if (!moved && Math.abs(x - x0) + Math.abs(y - y0) < 3) return
      moved = true
      if (typeof dm === 'function') h.set(z.id, dnm(pd, dm(fx, fy)))
    }
    const up = () => {
      cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up)
      if (moved && dm) h.set(z.id, h.get(z.id), true); else if (!moved && z.click) z.click(x0, y0)
      k.active = null
    }
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
  })
  cv.addEventListener('dblclick', e => { const [x, y] = local(e), z = find(x, y); if (!z || z.bound) return; e.stopPropagation(); if (z.drag || z.range) h.set(z.id, k.P(z.id).default, true) })
  cv.addEventListener('pointermove', e => { if (k.active) return; const [x, y] = local(e), z = find(x, y); k.hover = z; cv.style.cursor = z ? z.cursor || 'ns-resize' : 'default' })
  cv.addEventListener('pointerleave', () => { k.hover = null })
  k.fmt = (id, v = h.get(id)) => {
    const pd = k.P(id)
    if (pd.unit === 's') return v < 1 ? (v * 1000).toFixed(v < 0.01 ? 1 : 0) + ' ms' : v.toFixed(v < 10 ? 2 : 1) + ' s'
    if (pd.unit === 'Hz') return v >= 1000 ? (v / 1000).toFixed(v < 10000 ? 1 : 0) + ' kHz' : Math.round(v) + ' Hz'
    return Math.round(v * 100) + '%'
  }
  k.slab = (x, y, w, hh, r, accent) => {
    const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#20252fef'); gr.addColorStop(0.5, '#0e1117f2'); gr.addColorStop(1, '#06080bf5')
    g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, hh, r); g.fill()
    g.strokeStyle = '#ffffff1c'; g.lineWidth = 1; g.beginPath(); g.roundRect(x + 0.5, y + 0.5, w - 1, hh - 1, r); g.stroke()
    const sh = g.createLinearGradient(0, y, 0, y + 40); sh.addColorStop(0, '#ffffff14'); sh.addColorStop(1, '#ffffff00')
    g.fillStyle = sh; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, 40, r - 2); g.fill()
    g.fillStyle = accent; g.globalAlpha = 0.55; g.fillRect(x + r, y + 0.5, w - 2 * r, 1); g.globalAlpha = 1
  }
  k.title = (name, micro, accent, y = 20) => {
    const fit = (s, px) => { for (let ls = px; ls >= 0; ls -= 0.5) { g.letterSpacing = ls + 'px'; if (g.measureText(s).width <= W - 22) return ls } return 0 }
    if (k.artC) { const tb = g.createLinearGradient(0, 0, 0, y + 22); tb.addColorStop(0, '#07090ce0'); tb.addColorStop(0.7, '#07090cb0'); tb.addColorStop(1, '#07090c00'); g.fillStyle = tb; g.beginPath(); g.roundRect(1, 1, W - 2, y + 21, [13, 13, 0, 0]); g.fill() }
    g.textAlign = 'center'; g.fillStyle = accent; g.font = '10px Michroma, sans-serif'; const ls = fit(name, 3); g.fillText(name, W / 2 + ls / 2, y)
    g.fillStyle = '#ffffff66'; g.font = '6px Silkscreen, monospace'; fit(micro, 1); g.fillText(micro, W / 2, y + 11); g.letterSpacing = '0px'
  }
  k.micro = (s, x, y, color = '#ffffff70', align = 'left') => { g.textAlign = align; g.fillStyle = color; g.font = '6px Silkscreen, monospace'; g.fillText(s, x, y) }
  k.readout = (s, x, y, accent) => {
    g.font = '15px VT323, monospace'; g.textAlign = 'center'
    const w = g.measureText(s).width + 12; x = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x))
    g.fillStyle = '#020809ee'; g.beginPath(); g.roundRect(x - w / 2, y - 11, w, 15, 4); g.fill()
    g.strokeStyle = accent + '99'; g.lineWidth = 1; g.stroke()
    g.fillStyle = '#fff'; g.shadowColor = accent; g.shadowBlur = 6; g.fillText(s, x, y); g.shadowBlur = 0
  }
  k.slim = (id, x, y, w, label, accent, track) => {
    const t = k.t(id), on = k.active?.id === id || k.hover?.id === id
    k.micro(label, x, y - 5, on ? accent : '#ffffff80'); k.micro(k.fmt(id), x + w, y - 5, '#ffffff55', 'right')
    if (track) { g.fillStyle = track; g.fillRect(x, y, w, 3) } else { g.fillStyle = '#ffffff18'; g.fillRect(x, y, w, 3); g.fillStyle = accent + 'aa'; g.fillRect(x, y, w * t, 3) }
    const cx = x + w * t
    g.fillStyle = on ? '#fff' : '#d8dde4'; g.shadowColor = accent; g.shadowBlur = on ? 8 : 3
    g.beginPath(); g.roundRect(cx - 2.5, y - 4, 5, 11, 2.5); g.fill(); g.shadowBlur = 0
  }
  k.slimZone = (id, x, y, w, extra = {}) => zones.push({ id, hit: (px, py) => px > x - 6 && px < x + w + 6 && py > y - 12 && py < y + 10, ctl: 'x', cursor: 'ew-resize', ...extra })
  k.hexToRgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
  k.art = prep => {
    if (!h.art) return
    const img = new Image()
    img.onload = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); prep(x, img); k.artC = c; h.wake() }
    img.src = h.art
  }
  k.drawArt = (a = 1) => { if (!k.artC) return; g.globalAlpha = a; g.drawImage(k.artC, 0, 0, W, H); g.globalAlpha = 1 }
  k.maskRect = (x, x0, y0, w, hh, f) => {
    x.globalCompositeOperation = 'destination-in'
    const gx = x.createLinearGradient(x0, 0, x0 + w, 0); gx.addColorStop(0, '#0000'); gx.addColorStop(f / w, '#000f'); gx.addColorStop(1 - f / w, '#000f'); gx.addColorStop(1, '#0000')
    x.fillStyle = gx; x.fillRect(x0, y0, w, hh)
    const gy = x.createLinearGradient(0, y0, 0, y0 + hh); gy.addColorStop(0, '#0000'); gy.addColorStop(f / hh, '#000f'); gy.addColorStop(1 - f / hh, '#000f'); gy.addColorStop(1, '#0000')
    x.fillStyle = gy; x.fillRect(x0, y0, w, hh)
    x.globalCompositeOperation = 'source-over'
  }
  k.maskRadial = (x, cx, cy, r0, r1) => {
    x.globalCompositeOperation = 'destination-in'
    const gr = x.createRadialGradient(cx, cy, r0, cx, cy, r1); gr.addColorStop(0, '#000f'); gr.addColorStop(1, '#0000')
    x.fillStyle = gr; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'
  }
  k.run = (draw, fps = 30) => {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => h.wake())
    const stop = h.tick((t, dt) => { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); draw(dt) }, fps)
    return { destroy() { stop() } }
  }
  return k
}

export default {
  id: 'delay', name: 'TAPE ECHO', category: 'effect', hp: 8, poly: false, version: '1.1.0', author: 'hronir',
  material: 'graphite', accent: '#ffb066', chrome: 'none', art: '/skins/delay.webp',
  description: 'Tape-style delay up to 2s. Time changes pitch-bend like a real tape loop; saturating, darkening feedback can self-oscillate. CV bay for TIME, FDBK, TONE and MIX.',
  inputs: [
    { id: 'in', name: 'IN' },
    { id: 'time', name: 'TIME', kind: 'cv' },
    { id: 'fb', name: 'FDBK', kind: 'cv' },
    { id: 'tone', name: 'TONE', kind: 'cv', default: 0 },
    { id: 'mix', name: 'MIX', kind: 'cv', default: 0 },
  ],
  outputs: [{ id: 'out', name: 'OUT' }, { id: 'wet', name: 'WET' }],
  params: [
    { id: 'time', name: 'TIME', min: 0.001, max: 2, default: 0.375, curve: 'exp', unit: 's', size: 'l' },
    { id: 'fb', name: 'FDBK', min: 0, max: 1.1, default: 0.45 },
    { id: 'tone', name: 'TONE', min: 200, max: 16000, default: 3500, curve: 'exp', unit: 'Hz' },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 0.35 },
  ],
  live: { time: 't', fb: 'fbl', tone: 'to', mix: 'mx' },
  init(sr) { return { sr, buf: new Float32Array(Math.ceil(sr * 2.2)), w: 0, lp: 0, hp: 0, hc: 1 - Math.exp(-2 * Math.PI * 20 / sr), t: -1, fbl: 0, dn: 1e-20, to: 3500, mx: 0.35 } },
  tick(i, o, p, s) {
    const N = s.buf.length
    let t = p[0] * Math.pow(2, i[1] * 0.2)
    t = t < 0.0005 ? 0.0005 : t > 2.1 ? 2.1 : t
    if (s.t < 0) s.t = t
    s.t += (t - s.t) * 0.0005
    const d = s.t * s.sr
    let r = s.w - d; if (r < 0) r += N
    const i0 = Math.floor(r), fr = r - i0
    const a = s.buf[i0 % N], b = s.buf[(i0 + 1) % N]
    const wet = a + (b - a) * fr

    // TONE: ±5V → ×(0.25..4) exponential on top of knob
    let tone = p[2] * Math.pow(2, i[3] * 0.2)
    if (tone < 200) tone = 200; else if (tone > 16000) tone = 16000
    s.to = tone
    const g = 1 - Math.exp(-2 * Math.PI * tone / s.sr)
    s.lp += g * (wet - s.lp)

    const fb = p[1] + i[2] * 0.1
    s.fbl = fb
    s.dn = -s.dn
    s.hp += s.hc * (s.lp - s.hp)
    s.buf[s.w] = 5 * Math.tanh((i[0] + (s.lp - s.hp) * fb) * 0.2) + s.dn
    s.w = (s.w + 1) % N

    // MIX: ±5V → ±0.5 on top of knob
    let mix = p[3] + i[4] * 0.1
    if (mix < 0) mix = 0; else if (mix > 1) mix = 1
    s.mx = mix

    o[0] = i[0] * (1 - mix) + wet * mix
    o[1] = wet
  },

  looks: { svga: {
    chrome: 'none', height: 400,
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round, TAU = Math.PI * 2
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id)
      k.frame()
      const s = k.screen(8, 30, 144, 100)
      const e = k.screen(8, 134, 144, 54)
      const lcdT = k.readout(8, 196, 68, 'TIME'), lcdB = k.readout(84, 196, 68, '1/4 NOTE AT')
      const fT = v => v < 1 ? (v * 1000).toFixed(v < 0.01 ? 1 : 0) + 'MS' : v.toFixed(2) + 'S'
      const pct = v => R(v * 100) + '%'
      k.slider('time', 8, 230, 68, { label: 'TIME', format: fT })
      k.slider('fb', 84, 230, 68, { label: 'FDBK', format: pct })
      k.slider('tone', 8, 258, 68, { label: 'TONE', format: v => v >= 1000 ? (v / 1000).toFixed(1) + 'K' : R(v) + 'HZ' })
      k.slider('mix', 84, 258, 68, { label: 'MIX', format: pct })
      k.bay(6, 288, 148, 108)
      k.jackRow([['in', 'in'], ['time', 'in'], ['fb', 'in']], 6, 304, 148)
      k.jackRow([['tone', 'in'], ['mix', 'in']], 6, 336, 148)
      k.jackRow([['out', 'out'], ['wet', 'out']], 6, 368, 148)

      const LC = [16, 19], RC = [53, 19], RR = 11, TY = 35, REC = 9, PX0 = 15, PXW = 48, RUL = 44
      const playX = () => PX0 + R(h.norm('time') * PXW)
      let ang = 0, travel = 0, tPrev = 0, grabT = false, mode = ''
      const commit = ids => { for (const id of ids) h.set(id, G(id), true) }
      let x0 = 0, y0 = 0, n0 = 0, f0 = 0, m0 = 0, axis = 0
      s.canvas.style.cursor = 'ew-resize'
      h.control(s.canvas, 'time', { axis: 'x', active: on => { grabT = on } })
      e.on({
        cursor: 'move', fine: true,
        down(x, y) { mode = 'e'; axis = 0; x0 = x; y0 = y; f0 = G('fb'); m0 = G('mix') },
        move(x, y, ev) {
          const f = 1, dx = x - x0, dy = y - y0
          if (!axis && Math.hypot(dx, dy) > 2) axis = Math.abs(dy) >= Math.abs(dx) ? 1 : 2
          if (axis === 1) h.set('fb', clamp(f0 - dy / 22 * 1.1 * f, 0, 1.1))
          else if (axis === 2) h.set('mix', clamp(m0 + dx / 50 * f, 0, 1))
        },
        up() { mode = ''; commit(axis === 2 ? ['mix'] : ['fb']); axis = 0 },
        dbl() { for (const id of ['fb', 'mix']) h.set(id, h.param(id).default, true) },
      })

      const reel = (cx, cy, a, pack, tc) => {
        s.circle(cx, cy, RR, P.a0, true)
        s.circle(cx, cy, pack, tc, true); s.circle(cx, cy, RR, P.a2)
        for (let j = 0; j < 3; j++) {
          const b = a + j * TAU / 3, c = Math.cos(b), q = Math.sin(b)
          s.line(cx + c * 4, cy + q * 4, cx + c * 9, cy + q * 9, P.void)
          s.line(cx + c * 4 - q, cy + q * 4 + c, cx + c * 9 - q, cy + q * 9 + c, P.void)
        }
        s.circle(cx, cy, 3, P.ink, true); s.circle(cx, cy, 1, P.black, true)
      }

      k.tick(t => {
        const dt = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t
        const time = G('time'), fb = G('fb'), tn = h.norm('tone'), mix = G('mix')
        const lt = Math.max(0.001, h.live('time')), lf = Math.max(0, h.live('fb')), hot = lf >= 1
        const blink = Math.floor(t * 4) & 1
        const tc = tn < 0.34 ? P.a1 : tn < 0.67 ? P.a2 : P.a3
        ang += dt * clamp(1.2 / lt, 0.5, 9); travel += dt / lt
        const qa = R(ang / (TAU / 24)) * (TAU / 24)
        const px = PX0 + R(clamp(h.norm('time', lt), 0, 1) * PXW), px0 = playX(), gap = px - REC

        s.clear(P.void)
        s.text(1, 1, fT(time), grabT ? P.gold : P.a3)
        const bpm = 60 / time, bt = bpm < 1000 ? R(bpm) + 'BPM' : R(1 / time) + 'HZ'
        s.text(s.w - 1 - s.textW(bt), 1, bt, P.dim)
        s.rect(LC[0], LC[1] - RR, RC[0] - LC[0], 1, tc)
        s.rect(LC[0] - RR, LC[1], 1, TY - LC[1], tc); s.rect(RC[0] + RR, RC[1], 1, TY - RC[1], tc)
        s.rect(LC[0] - RR, TY, RC[0] - LC[0] + 2 * RR + 1, 2, tc)
        reel(LC[0], LC[1], qa, 9, tc); reel(RC[0], RC[1], qa, 7, tc)
        const cnt = String(Math.floor(travel) % 1000).padStart(3, '0')
        s.rect(28, 15, 14, 9, P.black); s.box(28, 15, 14, 9, P.a1); s.text(30, 17, cnt, P.dim)
        if (gap >= 4) {
          const fr = travel - Math.floor(travel)
          for (let j = 0; j < 14; j++) {
            const x = REC + R((fr + j) * gap); if (x > RC[0] + RR - 1) break
            const b = hot ? 1 : j === 0 ? 1 : Math.pow(lf, j)
            if (b < 0.04) break
            s.rect(x, TY - 1, 2, 4, j === 0 ? P.white : b > 0.5 ? P.a3 : b > 0.2 ? P.a2 : P.a1)
          }
        } else for (let x = REC + (blink ? 1 : 0); x < RC[0] + RR; x += 3) s.px(x, TY, P.white)
        for (let x = PX0; x <= PX0 + PXW; x += 2) s.px(x, RUL, P.a1)
        s.text(1, RUL + 3, 'MS', P.a2)
        for (const [v, name] of [[0.01, '10'], [0.1, '100'], [1, '1S']]) {
          const x = PX0 + R(h.norm('time', v) * PXW)
          s.rect(x, RUL - 1, 1, 3, P.dim); s.text(x - (s.textW(name) >> 1), RUL + 3, name, P.dim)
        }
        for (let x = REC + 4; x < px - 2; x += 2) s.px(x, TY + 5, P.gold)
        if (px0 !== px) s.rect(px0, TY + 9, 1, RUL - TY - 8, P.dim)
        s.rect(REC - 2, TY + 2, 5, 7, P.ink); s.text(REC - 1, TY + 3, 'R', P.black)
        s.rect(px - 2, TY + 2, 5, 7, grabT ? P.white : P.gold); s.text(px - 1, TY + 3, 'P', P.black)
        s.rect(px, TY + 9, 1, RUL - TY - 8, grabT ? P.white : P.gold)

        e.clear(P.void)
        const BASE = 24, EH = 16, lv = g => g <= 1e-4 ? 0 : EH * clamp(1 + 20 * Math.log10(g) / 48, 0, 1)
        for (const d of [12, 24, 36]) { const y = BASE - R(EH * (1 - d / 48)); for (let x = 1; x < e.w; x += 3) e.px(x, y, P.a0) }
        for (let x = 0; x < e.w; x += 2) e.px(x, BASE + 1, P.a1)
        const tk = 0.45 + 0.55 * tn
        for (let n = 0; n < 13; n++) {
          const x = 3 + n * 5
          if (n === 0) { const hh = R(lv(1 - mix)); if (hh > 0) { e.rect(x, BASE - hh + 1, 4, hh, P.dim); e.rect(x, BASE - hh + 1, 4, 1, P.ink) } continue }
          const hh = R(lv(mix * (hot ? 1 : Math.pow(lf, n - 1)))); if (hh <= 0) continue
          const br = R(hh * (hot ? 1 : Math.pow(tk, n)))
          e.rect(x, BASE - hh + 1, 4, hh, P.a1)
          if (br > 0) e.rect(x, BASE - br + 1, 4, br, n === 1 ? P.a3 : P.a2)
          e.rect(x, BASE - hh + 1, 4, 1, hot ? (blink ? P.red : P.gold) : mode && axis === 1 ? P.gold : P.a3)
        }
        e.text(1, 1, 'FB ' + pct(fb), mode && axis === 1 ? P.gold : P.ink)
        const rpt = fb < 0.02 ? 0 : fb >= 1 ? 99 : Math.min(99, R(Math.log(0.04) / Math.log(fb)))
        const rt = hot ? 'SELF-OSC' : mode && axis === 2 ? 'MIX ' + pct(mix) : rpt + ' RPT'
        if (!hot || blink) e.text(e.w - 1 - e.textW(rt), 1, rt, hot ? P.red : mode && axis === 2 ? P.gold : P.dim)

        lcdT.set(time < 1 ? (time * 1000).toFixed(time < 0.01 ? 1 : 0) + ' ms' : time.toFixed(2) + ' s')
        lcdB.set(bpm < 1000 ? bpm.toFixed(bpm < 100 ? 1 : 0) + ' BPM' : R(1 / time) + ' Hz')
        k.status(fT(time))
      }, 16)
    },
  } },

  ui(root, h) {
    const k = kit(root, h), { g, W, H } = k, A = h.accent
    const LC = [46, 88], RC = [114, 88], RP = 27, BY = 214
    const px = [], py = []
    const line = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))); for (let j = 0; j < n; j++) { px.push(x0 + (x1 - x0) * j / n); py.push(y0 + (y1 - y0) * j / n) } }
    const arc = (cx, cy, r, a0, a1) => { const n = Math.max(1, Math.round(r * Math.abs(a1 - a0))); for (let j = 0; j < n; j++) { const a = a0 + (a1 - a0) * j / n; px.push(cx + Math.cos(a) * r); py.push(cy + Math.sin(a) * r) } }
    line(LC[0], LC[1] - RP, RC[0], RC[1] - RP); arc(RC[0], RC[1], RP, -Math.PI / 2, 0)
    line(RC[0] + RP, RC[1], RC[0] + RP, BY - 12); arc(RC[0] + RP - 12, BY - 12, 12, 0, Math.PI / 2)
    const recAt = px.length + Math.round(RC[0] + RP - 12 - 104)
    line(RC[0] + RP - 12, BY, LC[0] - RP + 12, BY); arc(LC[0] - RP + 12, BY - 12, 12, Math.PI / 2, Math.PI)
    line(LC[0] - RP, BY - 12, LC[0] - RP, LC[1]); arc(LC[0], LC[1], RP, Math.PI, Math.PI * 1.5)
    const L = px.length, SP = 12
    let travel = 0, spin = 0

    k.art((x, img) => {
      const s = H / img.height, hw = img.width / 2 * s
      x.globalCompositeOperation = 'lighter'
      x.drawImage(img, 0, 0, img.width / 2, img.height, 0, 0, hw, H)
      x.drawImage(img, img.width / 2, 0, img.width / 2, img.height, W - hw, 0, hw, H)
      x.globalCompositeOperation = 'source-over'
      k.maskRect(x, 0, 0, W, H, 10)
    })
    // input + CV jacks across two rows, outputs at the bottom
    k.place('in', 'in', 28, 302); k.place('time', 'in', 80, 302); k.place('fb', 'in', 132, 302)
    k.place('tone', 'in', 55, 336); k.place('mix', 'in', 105, 336)
    k.place('out', 'out', 55, 370); k.place('wet', 'out', 105, 370)

    k.zones.push({ id: 'time', hit: (x, y) => Math.hypot(x - LC[0], y - LC[1]) < 32 || Math.hypot(x - RC[0], y - RC[1]) < 32, range: 320 })
    k.zones.push({ id: 'fb', hit: (x, y) => y > BY - 14 && y < BY + 18 && x > 12 && x < W - 12, drag: 'h', range: 130, cursor: 'ew-resize' })
    k.slimZone('tone', 44, 254, 104)
    k.zones.push({ id: 'mix', hit: (x, y) => x > 22 && x < W - 22 && y > 272 && y < 292, ctl: 'x', cursor: 'ew-resize' })

    const tapeRGB = t => [Math.round(46 + t * 170), Math.round(28 + t * 120), Math.round(16 + t * 60)]

    function reel(cx, cy, rot, tc) {
      const fl = g.createRadialGradient(cx - 9, cy - 11, 2, cx, cy, 32)
      fl.addColorStop(0, '#5b6370cc'); fl.addColorStop(0.6, '#262b33dd'); fl.addColorStop(1, '#0b0d11ee')
      g.fillStyle = fl; g.beginPath(); g.arc(cx, cy, 30, 0, TAU); g.fill()
      g.strokeStyle = '#ffffff2a'; g.lineWidth = 1; g.stroke()
      g.strokeStyle = \`rgba(\${tc[0]},\${tc[1]},\${tc[2]},0.85)\`; g.lineWidth = 15; g.beginPath(); g.arc(cx, cy, 19.5, 0, TAU); g.stroke()
      g.strokeStyle = '#00000055'; g.lineWidth = 0.6
      for (let r = 13; r < 27; r += 2.2) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke() }
      for (let j = 0; j < 3; j++) {
        const a = rot + j * TAU / 3
        g.fillStyle = '#0a0c10cc'; g.beginPath(); g.arc(cx, cy, 28, a - 0.42, a + 0.42); g.arc(cx, cy, 11, a + 0.7, a - 0.7, true); g.closePath(); g.fill()
        g.strokeStyle = '#ffffff22'; g.lineWidth = 0.8; g.stroke()
      }
      const hb = g.createRadialGradient(cx - 2, cy - 3, 0.5, cx, cy, 8)
      hb.addColorStop(0, '#fff'); hb.addColorStop(0.5, '#aab4bf'); hb.addColorStop(1, '#3b424b')
      g.fillStyle = hb; g.beginPath(); g.arc(cx, cy, 8, 0, TAU); g.fill()
      g.fillStyle = '#0b0d11'; g.beginPath(); g.arc(cx, cy, 3, 0, TAU); g.fill()
      for (let j = 0; j < 3; j++) { const a = rot + j * TAU / 3 + Math.PI / 3; g.fillRect(cx + Math.cos(a) * 4.6 - 1.2, cy + Math.sin(a) * 4.6 - 1.2, 2.4, 2.4) }
    }

    return k.run(dt => {
      const time = h.get('time'), fb = h.get('fb'), tt = k.t('tone'), mix = h.get('mix'), lf = Math.max(0, h.live('fb'))
      const v = Math.min(700, 56 / Math.max(0.001, h.live('time')))
      travel = (travel + v * dt) % SP; spin += v / RP * dt
      const tc = tapeRGB(tt), hot = lf >= 1

      k.slab(0, 0, W, H, 14, A)
      k.drawArt(0.62)
      k.title('TAPE ECHO', 'LOOP·Ø2 ▸ OXIDE ON MYLAR · CV', A)

      const lg = g.createLinearGradient(0, 124, 0, 192); lg.addColorStop(0, '#06161b'); lg.addColorStop(1, '#020809')
      g.fillStyle = lg; g.beginPath(); g.roundRect(32, 126, 96, 64, 6); g.fill()
      g.strokeStyle = '#ffffff12'; g.stroke()
      g.textAlign = 'center'; g.font = '30px VT323, monospace'; g.fillStyle = '#ffe2bd'; g.shadowColor = A; g.shadowBlur = 8
      const ms = time < 1 ? (time * 1000).toFixed(time < 0.01 ? 1 : 0) : time.toFixed(2)
      g.fillText(ms, 80, 160); g.shadowBlur = 0
      k.micro(time < 1 ? 'MS · TIME' : 'S · TIME', 80, 170, '#ffffff66', 'center')
      const rpt = fb >= 1 ? '∞' : fb < 0.02 ? '0' : String(Math.min(99, Math.round(Math.log(0.04) / Math.log(fb))))
      k.micro(fb >= 1 ? 'SELF-OSC ▸ ∞ RPT' : \`FDBK \${Math.round(fb * 100)}% · \${rpt} RPT\`, 80, 182, hot ? A : '#ffffff88', 'center')

      g.lineJoin = 'round'
      g.strokeStyle = \`rgb(\${tc[0]},\${tc[1]},\${tc[2]})\`; g.lineWidth = 3.2
      g.beginPath(); g.moveTo(px[0], py[0]); for (let j = 4; j < L; j += 4) g.lineTo(px[j], py[j]); g.closePath(); g.stroke()
      g.strokeStyle = \`rgba(255,240,220,\${0.08 + tt * 0.25})\`; g.lineWidth = 0.8; g.stroke()

      reel(LC[0], LC[1], spin, tc); reel(RC[0], RC[1], spin, tc)

      for (const [x, lab] of [[104, 'REC'], [56, 'PLAY']]) {
        const hg = g.createLinearGradient(x - 8, 0, x + 8, 0); hg.addColorStop(0, '#59616c'); hg.addColorStop(0.5, '#e6ebf0'); hg.addColorStop(1, '#59616c')
        g.fillStyle = hg; g.beginPath(); g.roundRect(x - 8, BY + 2, 16, 9, [0, 0, 3, 3]); g.fill()
        g.fillStyle = '#111'; g.fillRect(x - 0.5, BY + 2, 1, 4)
        k.micro(lab, x, BY + 20, '#ffffff66', 'center')
      }

      g.globalCompositeOperation = 'lighter'
      const [ar, ag, ab] = k.hexToRgb(A)
      for (let d = travel; d < L; d += SP) {
        const idx = Math.floor(d), dd = (idx - recAt + L) % L
        const b = hot ? 1 : lf <= 0.001 ? (dd < 44 ? 1 : 0) : Math.pow(lf, dd / 44)
        if (b < 0.03) continue
        const x = px[idx], y = py[idx], r = 1.8 + 2.8 * Math.sqrt(b)
        const gl = g.createRadialGradient(x, y, 0, x, y, r * 3)
        gl.addColorStop(0, \`rgba(255,\${hot ? 250 : 236},\${hot ? 230 : 200},\${b})\`); gl.addColorStop(0.35, \`rgba(\${ar},\${ag},\${ab},\${b * 0.7})\`); gl.addColorStop(1, \`rgba(\${ar},\${ag},\${ab},0)\`)
        g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 3, 0, TAU); g.fill()
      }
      g.globalCompositeOperation = 'source-over'

      const tr = g.createLinearGradient(44, 0, 148, 0)
      const c0 = tapeRGB(0), c1 = tapeRGB(1); tr.addColorStop(0, \`rgb(\${c0})\`); tr.addColorStop(1, \`rgb(\${c1})\`)
      k.slim('tone', 44, 254, 104, 'TONE', A, tr)
      k.micro('▸', 14, 249, '#ffffff40')

      const on = k.active?.id === 'mix' || k.hover?.id === 'mix'
      k.micro('DRY', 14, 285, '#ffffff70'); k.micro('WET', W - 14, 285, '#ffffff70', 'right')
      g.fillStyle = '#000000aa'; g.beginPath(); g.roundRect(38, 280, 84, 4, 2); g.fill()
      for (let j = 0; j <= 4; j++) { g.fillStyle = '#ffffff30'; g.fillRect(38 + j * 21, 287, 1, 3) }
      const mx = 38 + 84 * mix
      const cg = g.createLinearGradient(0, 275, 0, 290); cg.addColorStop(0, '#f2f4f7'); cg.addColorStop(1, '#7b848f')
      g.fillStyle = cg; g.shadowColor = A; g.shadowBlur = on ? 8 : 2; g.beginPath(); g.roundRect(mx - 5, 275, 10, 14, 2); g.fill(); g.shadowBlur = 0
      g.fillStyle = A; g.fillRect(mx - 0.5, 277, 1, 10)

      g.fillStyle = '#00000055'; g.beginPath(); g.roundRect(6, 294, W - 12, 96, 9); g.fill()
      g.strokeStyle = '#ffffff10'; g.stroke()
      k.micro('IN', 12, 300, '#ffffff66'); k.micro('CV', 12, 334, '#ffffff66'); k.micro('OUT', 12, 366, A)

      const z = k.active
      if (z?.id === 'time') k.readout('TIME ' + k.fmt('time'), 80, 48, A)
      else if (z?.id === 'fb') k.readout('FDBK ' + Math.round(fb * 100) + '%', 80, BY - 6, A)
      else if (z?.id === 'tone') k.readout('TONE ' + k.fmt('tone'), 44 + 104 * tt, 238, A)
      else if (z?.id === 'mix') k.readout('MIX ' + Math.round(mix * 100) + '%', mx, 268, A)
    })
  },
}
`;export{t as default};
