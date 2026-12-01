const e=`// VCFQ — a Serge-style variable-Q filter that rings when it is pinged, behind the face of a 1998 media player:
// a grooved title bar, a green LCD with a spectrum analyser, a scrolling title and a five-band "equalizer" for its faders.
const limit = x => 10 * Math.tanh(x / 10)
const BARS = 19, BAR_F = Array.from({ length: BARS }, (_, k) => 30 * Math.pow(600, k / (BARS - 1))) // 30 Hz … 18 kHz
const SLIDERS = [['freq', 'FREQ'], ['q', 'Q'], ['gain', 'GAIN'], ['fm', 'F·AV'], ['res', 'Q·AV']]

export default {
  id: 'vcfq-ping', name: 'VCFQ', category: 'filter', accent: '#00e800', hp: 16, poly: true, version: '1.1.0',
  description: 'Serge-style variable-Q filter. Pulse TRIG or tap PING. FREQ tunes the ring and Q sets its decay.',
  tags: ['serge', 'ping', 'resonator', 'state variable', 'winamp'],
  inputs: [{ id: 'in', name: 'IN' }, { id: 'aux', name: 'IN 2' }, { id: 'agc', name: 'AGC' }, { id: 'trig', name: 'TRIG', kind: 'trig' }, { id: 'pitch', name: '1V/OCT', kind: 'pitch' }, { id: 'fm', name: 'VC FREQ', kind: 'cv' }, { id: 'res', name: 'VC Q', kind: 'cv' }],
  outputs: [{ id: 'lp', name: 'LOW' }, { id: 'bp', name: 'BAND' }, { id: 'hp', name: 'HIGH' }, { id: 'notch', name: 'NOTCH' }],
  params: [
    { widget: 'fader', id: 'freq', name: 'FREQ', min: 16, max: 18000, default: 220, curve: 'exp', unit: 'Hz', size: 'l' },
    { widget: 'fader', id: 'q', name: 'Q', min: 0.5, max: 150, default: 48, curve: 'exp', size: 'l' },
    { widget: 'fader', id: 'gain', name: 'GAIN', min: 0, max: 1, default: 0.65 },
    { widget: 'fader', id: 'fm', name: 'FREQ AV', min: -1, max: 1, default: 0 },
    { widget: 'fader', id: 'res', name: 'Q AV', min: -1, max: 1, default: 0.5 },
    { id: 'low', name: 'LOW RANGE', min: 0, max: 1, step: 1, default: 0, widget: 'toggle' },
    { id: 'ping', name: 'PING', min: 0, max: 1, step: 1, default: 0, widget: 'button' },
  ],
  publish: ['meter'],
  live: { freq: 'frequency', q: 'quality' },
  init(sr) { return { sr, band: 0, low: 0, gate: false, frequency: 220, meter: 0, quality: 48 } },
  tick(i, o, p, s) {
    const frequency = s.frequency = Math.max(0.01, Math.min(s.sr * 0.44, p[0] * (p[5] ? 0.001 : 1) * 2 ** (i[4] + i[5] * p[3])))
    const quality = s.quality = Math.max(0.5, Math.min(180, p[1] * 2 ** (i[6] * p[4])))
    const gate = i[3] > 1 || p[6] > 0.5
    if (gate && !s.gate) s.band = limit(s.band + 3.8)
    s.gate = gate
    const input = limit(i[0] * p[2] + i[1] + i[2] / Math.sqrt(quality))
    const g = Math.tan(Math.PI * frequency / s.sr), damping = 1 / quality
    const band = (s.band + g * (input - s.low)) / (1 + g * (g + damping))
    const low = s.low + g * band, high = input - low - damping * band
    s.band = 2 * band - s.band; s.low = 2 * low - s.low
    s.meter = Math.max(Math.min(1, Math.abs(band) / 5), s.meter * 0.9998)
    o[0] = limit(low); o[1] = limit(band); o[2] = limit(high); o[3] = limit(low + high)
  },

  chrome: 'minimal',
  ui(root, h) {
    const W = h.width - 16, LH = 66, GREEN = '#00e800', DIM = '#0a5a12'
    root.innerHTML = \`<div class="wa">
      <div class="wa-title"><i></i><b>VCFQ</b><i></i><u></u><u></u><u></u></div>
      <canvas class="wa-lcd"></canvas>
      <div class="wa-title wa-sub"><i></i><b>VARIABLE Q EQUALIZER</b><i></i><u></u></div>
      <div class="wa-eq">
        <div class="wa-side"><button class="wa-btn" data-b="low"><s></s>LOW</button><button class="wa-btn" data-b="ping"><s></s>PING</button><em>+1<br>0<br>-1</em></div>
        \${SLIDERS.map(([id, label], k) => \`<div class="wa-sl\${k === 2 ? ' gap' : ''}" data-p="\${id}"><div class="slot"><span></span><div class="live"></div><div class="thumb"></div></div><label>\${label}</label></div>\`).join('')}
      </div></div>\`
    const cv = root.querySelector('canvas'), dpr = devicePixelRatio || 1, ctx = cv.getContext('2d')
    cv.width = Math.round(W * dpr); cv.height = Math.round(LH * dpr); cv.style.width = W + 'px'; cv.style.height = LH + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let level = 0, shown = 0, say = '', sayUntil = 0, now = 0
    h.on('frame', d => { if (typeof d.meter === 'number') level = d.meter })
    h.on('power', on => { if (!on) level = 0 })
    const tell = id => { say = \`\${h.param(id).name}: \${h.format(id)}\`; sayUntil = now + 1.5 }

    // the five faders: equalizer sliders on the rack's control contract (drag, wheel, double-click, typed entry)
    const sl = SLIDERS.map(([id]) => {
      const el = root.querySelector(\`.wa-sl[data-p="\${id}"]\`)
      h.control(el, id, { active: on => { el.classList.toggle('hot', on); if (on) tell(id) }, change: () => tell(id) })
      return { id, slot: el.querySelector('.slot'), thumb: el.querySelector('.thumb'), live: el.querySelector('.live') }
    })
    const low = root.querySelector('[data-b=low]'), ping = root.querySelector('[data-b=ping]')
    low.addEventListener('pointerdown', e => e.stopPropagation())
    low.addEventListener('click', e => { e.stopPropagation(); h.set('low', h.get('low') > 0.5 ? 0 : 1, true); tell('low') })
    const release = () => { if (h.get('ping') > 0.5) h.set('ping', 0, true) }
    ping.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); try { ping.setPointerCapture(e.pointerId) } catch {} h.set('ping', 1); say = 'PING'; sayUntil = now + 1 })
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) ping.addEventListener(ev, release)

    const box = (x, y, w, hh) => { // an inset black read-out
      ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, hh)
      ctx.fillStyle = '#14141f'; ctx.fillRect(x - 1, y - 1, w + 1, 1); ctx.fillRect(x - 1, y - 1, 1, hh + 1)
      ctx.fillStyle = '#8f93b0'; ctx.fillRect(x, y + hh, w + 1, 1); ctx.fillRect(x + w, y, 1, hh + 1)
    }
    const hz = f => f >= 10000 ? (f / 1000).toFixed(1) + 'k' : f >= 100 ? String(Math.round(f)) : f >= 10 ? f.toFixed(1) : f.toFixed(2)
    const peaks = new Float32Array(BARS)
    const stop = h.tick((t, dt) => {
      now = t
      const on = h.powered, lowR = h.get('low') > 0.5, q = h.live('q')
      const f = lowR ? h.get('freq') * 0.001 : h.live('freq') // LOW RANGE runs below the fader's scale: show the set value ÷ 1000
      shown += ((on ? level : 0) - shown) * 0.5
      ctx.clearRect(0, 0, W, LH)

      // ---- left: the big number (where a player shows the time) and the analyser under it
      box(3, 3, 92, 60)
      ctx.fillStyle = on && shown > 0.02 ? GREEN : DIM // ▶ while it rings
      ctx.beginPath(); ctx.moveTo(8, 9); ctx.lineTo(15, 13.5); ctx.lineTo(8, 18); ctx.fill()
      ctx.font = "30px 'VT323', monospace"; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'
      ctx.fillStyle = GREEN; ctx.shadowColor = '#00e80088'; ctx.shadowBlur = 5
      ctx.fillText(hz(f), 78, 27)
      ctx.shadowBlur = 0; ctx.font = "8px 'Silkscreen', monospace"; ctx.fillText('HZ', 92, 27)
      // the filter's own band response at each analyser frequency, lifted by how hard it is ringing
      const drive = Math.min(1, shown * 1.5)
      for (let k = 0; k < BARS; k++) {
        const r = BAR_F[k] / f, d = q * (r - 1 / r), db = -10 * Math.log10(1 + d * d)
        const v = Math.max(0, 1 + db / 42) * drive, rows = Math.round(v * 14), x = 9 + k * 4
        peaks[k] = Math.max(rows, peaks[k] - dt * 9)
        for (let j = 0; j < rows; j++) { ctx.fillStyle = \`hsl(\${120 - j * 9} 95% \${42 + j}%)\`; ctx.fillRect(x, 59 - j * 2, 3, 1.5) }
        if (peaks[k] >= 1) { ctx.fillStyle = '#c8cce0'; ctx.fillRect(x, 59 - Math.ceil(peaks[k]) * 2, 3, 1) }
        ctx.fillStyle = '#12301a'; ctx.fillRect(x, 61, 3, 1)
      }

      // ---- right: the scrolling title, two small read-outs, the two lamps and the level
      const RX = 102, RW = W - RX - 3
      box(RX, 3, RW, 15)
      ctx.save(); ctx.beginPath(); ctx.rect(RX + 2, 3, RW - 4, 15); ctx.clip()
      ctx.font = "15px 'VT323', monospace"; ctx.textAlign = 'left'; ctx.fillStyle = GREEN
      if (t < sayUntil) ctx.fillText(say.toUpperCase(), RX + 4, 15)
      else {
        const line = \`1. SERGE VARIABLE Q - \${h.get('low') > 0.5 ? 'LOW RANGE' : 'AUDIO RANGE'} (\${hz(f)} HZ, Q \${q.toFixed(q < 10 ? 1 : 0)})  ***  \`
        const cw = ctx.measureText('0').width, n = Math.floor(t * 5) % line.length
        ctx.fillText((line + line).slice(n, n + Math.ceil(RW / cw) + 1), RX + 4, 15)
      }
      ctx.restore()
      const small = (x, w, text, label) => {
        box(x, 24, w, 12)
        ctx.font = "13px 'VT323', monospace"; ctx.textAlign = 'right'; ctx.fillStyle = GREEN; ctx.fillText(text, x + w - 2, 34)
        ctx.font = "8px 'Silkscreen', monospace"; ctx.textAlign = 'left'; ctx.fillStyle = '#b5bbd6'; ctx.fillText(label, x + w + 4, 33)
      }
      small(RX, 30, q.toFixed(q < 10 ? 1 : 0), 'Q')
      small(RX + 52, 26, String(Math.round(h.get('gain') * 100)), 'GAIN')
      ctx.font = "8px 'Silkscreen', monospace"; ctx.textAlign = 'right'
      ctx.fillStyle = h.get('low') > 0.5 ? GREEN : '#4a4e6a'; ctx.fillText('LOW', W - 34, 33)
      ctx.fillStyle = h.get('ping') > 0.5 ? GREEN : '#4a4e6a'; ctx.fillText('PING', W - 4, 33)
      // level: a volume-slider groove that fills green → red
      box(RX, 46, RW, 7)
      const lw = Math.round(Math.min(1, shown) * (RW - 2))
      if (lw > 0) { const g = ctx.createLinearGradient(RX, 0, RX + RW, 0); g.addColorStop(0, '#18c818'); g.addColorStop(0.6, '#d8d818'); g.addColorStop(1, '#e83018'); ctx.fillStyle = g; ctx.fillRect(RX + 1, 47, lw, 5) }
      ctx.font = "8px 'Silkscreen', monospace"; ctx.textAlign = 'left'; ctx.fillStyle = '#b5bbd6'; ctx.fillText('BAND LEVEL', RX, 63)

      // ---- equalizer: thumbs at the set values, the groove tinted by position, an amber tick where the CV has it
      for (const s of sl) {
        const n = Math.max(0, Math.min(1, h.norm(s.id))), travel = s.slot.clientHeight - 11
        s.thumb.style.top = Math.round((1 - n) * travel) + 'px'
        s.slot.style.setProperty('--c', \`hsl(\${Math.round(120 - n * 120)} 90% 46%)\`)
        const lv = ((s.id === 'freq' && !lowR) || s.id === 'q') && on ? Math.max(0, Math.min(1, h.norm(s.id, h.live(s.id)))) : n
        s.live.style.display = Math.abs(lv - n) > 0.006 ? 'block' : 'none'
        s.live.style.top = Math.round((1 - lv) * travel + 5) + 'px'
      }
      low.classList.toggle('on', h.get('low') > 0.5); ping.classList.toggle('on', h.get('ping') > 0.5)
    }, 30)
    return { destroy() { stop() } }
  },

  css: \`
    --panel: linear-gradient(180deg, #4b4d6ae6 0%, #34364ee6 22%, #2a2b40e6 100%); --ink: #c9cee6; --accent: #00e800; --label-size: 7px;
    box-shadow: inset 1px 1px 0 #8286a8, inset -1px -1px 0 #12121c;
    & .wa { width: 100%; user-select: none; }
    /* title bars: gold grooves either side of the name, three tiny window buttons */
    & .wa-title { height: 13px; display: flex; align-items: center; gap: 5px; padding: 0 3px; background: linear-gradient(180deg, #1c1d38, #2c2e58 50%, #17182c); box-shadow: inset 1px 1px 0 #5a5e8c, inset -1px -1px 0 #0a0a14; }
    & .wa-title i { flex: 1; height: 7px; background: repeating-linear-gradient(180deg, #e6c878 0 1px, #6a5420 1px 2px, transparent 2px 3px); opacity: .9; }
    & .wa-title b { font: 8px 'Silkscreen', monospace; letter-spacing: .3em; color: #fff; text-shadow: 1px 1px 0 #000; padding-left: .3em; }
    & .wa-title u { width: 8px; height: 8px; background: linear-gradient(135deg, #dfe4f2, #7c84a2); box-shadow: inset -1px -1px 0 #2a2c44, inset 1px 1px 0 #fff; }
    & .wa-sub { margin-top: 5px; }
    & .wa-lcd { display: block; margin-top: 4px; }
    /* equalizer */
    & .wa-eq { display: flex; align-items: flex-start; gap: 0; height: 150px; margin-top: 3px; padding: 7px 4px 0; background: linear-gradient(180deg, #33354d, #26273a); box-shadow: inset 1px 1px 0 #6c7096, inset -1px -1px 0 #0e0e18; }
    & .wa-side { width: 50px; display: flex; flex-direction: column; gap: 5px; align-items: flex-start; }
    & .wa-side em { font: 7px 'Silkscreen', monospace; font-style: normal; color: #8f95b4; line-height: 44px; text-align: right; width: 40px; margin-top: -12px; }
    & .wa-btn { width: 42px; height: 14px; padding: 0 3px 0 0; border: 0; border-radius: 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between;
      font: 7px 'Silkscreen', monospace; color: #1a1c2c; background: linear-gradient(180deg, #e4e8f4, #a9afc6 55%, #8087a2);
      box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #3c3f5c, 0 0 0 1px #0a0a14; }
    & .wa-btn s { width: 9px; height: 5px; margin-left: 3px; background: #1c3a20; box-shadow: inset 0 0 0 1px #0008; }
    & .wa-btn.on { background: linear-gradient(180deg, #8f96b0, #b8bed4); box-shadow: inset 1px 1px 0 #3c3f5c, inset -1px -1px 0 #fff, 0 0 0 1px #0a0a14; }
    & .wa-btn.on s { background: #00e800; box-shadow: 0 0 5px #00e800; }
    & .wa-sl { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; cursor: ns-resize; }
    & .wa-sl.gap { margin-left: 10px; }
    & .wa-sl .slot { position: relative; width: 14px; height: 120px; background: #05050a; box-shadow: inset 1px 1px 0 #000, 1px 1px 0 #7d82a6, -1px -1px 0 #12121c; }
    & .wa-sl .slot span { position: absolute; left: 5px; top: 3px; bottom: 3px; width: 4px; background: var(--c, #18c818); box-shadow: 0 0 4px var(--c, #18c818); opacity: .9; }
    & .wa-sl .thumb { position: absolute; left: 0; width: 14px; height: 11px; background: linear-gradient(180deg, #f2f4fa, #b3b9cf 45%, #6f7693); box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #2e3048; }
    & .wa-sl .thumb::after { content: ''; position: absolute; left: 3px; right: 3px; top: 5px; height: 1px; background: #23253a; }
    & .wa-sl .live { position: absolute; left: -3px; right: -3px; height: 1px; background: #ffb030; box-shadow: 0 0 4px #ffb030; display: none; }
    & .wa-sl label { font: 7px 'Silkscreen', monospace; color: #b5bbd6; letter-spacing: .08em; pointer-events: none; }
    & .wa-sl.hot label { color: #00e800; }
    /* the patch bay as the playlist: black, green type */
    & .mod-jacks { margin-top: 6px; background: #000; box-shadow: inset 1px 1px 0 #0a0a14, 1px 1px 0 #7d82a6; border-radius: 0; }
    & .jack-group { background: none; }
    & .jack-label { color: #00e800; font-family: 'Silkscreen', monospace; }
    & .jack-group.outs .jack-label { color: #fff; }
  \`,
}
`;export{e as default};
