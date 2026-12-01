const n=`const HH_FREQS = new Float64Array([205, 304, 369, 522, 540, 800])
const TWO_PI = 6.283185307179586
// Fixed internals — the real 808 doesn't expose these to the front panel
const BD_PUNCH = 0.55       // kick pitch-env depth (the "thump")
const HH_TUNE  = 1          // hat metallic pitch
const SD_NOISE_DECAY = 0.22 // snare noise snap — fast crack, fixed character

export default {
  id: '808', name: 'RHYTHM', category: 'source', hp: 20, poly: false, version: '1.2.0', author: 'hronir',
  art: '/skins/808.webp',
  material: 'graphite', accent: '#ff5a3a',
  description: 'TR-808 drum voice bank. Each voice has its own amp envelope (DECAY) plus voicing controls: BD tone/decay, SD tone/decay/snappy, CH decay, OH decay, CP decay, individual levels, and a shared ACCENT boost driven by the ACC gate. Five triggers in, mono mix out.',
  inputs: [
    { id: 'bd', name: 'BD', kind: 'trig' },
    { id: 'sd', name: 'SD', kind: 'trig' },
    { id: 'ch', name: 'CH', kind: 'trig' },
    { id: 'oh', name: 'OH', kind: 'trig' },
    { id: 'cp', name: 'CP', kind: 'trig' },
    { id: 'acc', name: 'ACC', kind: 'gate', default: 0 },
  ],
  outputs: [{ id: 'mix', name: 'MIX' }],
  params: [
    // BASS DRUM — TONE, DECAY, LEVEL
    { id: 'bdTone', name: 'BD TONE', min: 30, max: 160, default: 55, curve: 'exp', unit: 'Hz', size: 'l' },
    { id: 'bdDecay', name: 'BD DECAY', min: 0.08, max: 2, default: 0.75, curve: 'exp', unit: 's' },
    { id: 'bdLvl', name: 'BD LVL', min: 0, max: 1.5, default: 1 },
    // SNARE — TONE, DECAY (body), SNAPPY (noise balance), LEVEL
    { id: 'sdTone', name: 'SD TONE', min: 100, max: 400, default: 200, curve: 'exp', unit: 'Hz' },
    { id: 'sdDecay', name: 'SD DECAY', min: 0.04, max: 1.2, default: 0.18, curve: 'exp', unit: 's' },
    { id: 'sdSnap', name: 'SNAPPY', min: 0, max: 1, default: 0.55 },
    { id: 'sdLvl', name: 'SD LVL', min: 0, max: 1.5, default: 0.8 },
    // CLOSED HAT — DECAY, LEVEL
    { id: 'chDecay', name: 'CH DECAY', min: 0.02, max: 0.4, default: 0.07, curve: 'exp', unit: 's' },
    { id: 'chLvl', name: 'CH LVL', min: 0, max: 1.5, default: 0.5 },
    // OPEN HAT — DECAY, LEVEL
    { id: 'ohDecay', name: 'OH DECAY', min: 0.08, max: 1.5, default: 0.45, curve: 'exp', unit: 's' },
    { id: 'ohLvl', name: 'OH LVL', min: 0, max: 1.5, default: 0.5 },
    // CLAP — DECAY (sustain tail), LEVEL
    { id: 'cpDecay', name: 'CP DECAY', min: 0.08, max: 1.2, default: 0.3, curve: 'exp', unit: 's' },
    { id: 'cpLvl', name: 'CP LVL', min: 0, max: 1.5, default: 0.9 },
    // ACCENT — one shared boost that lifts any voice whose ACC gate is high at trigger time
    { id: 'accent', name: 'ACCENT', min: 0, max: 1, default: 0.4 },
  ],
  displays: [{ id: 'lvl', type: 'meter', source: 'level' }],
  publish: ['level'],
  init(sr) {
    return {
      sr,
      bdPh: 0, bdAmp: 0, bdPEnv: 0, bdLast: 0, bdAccent: 1,
      sdPh1: 0, sdPh2: 0, sdAmp: 0, sdNoise: 0, sdBpL: 0, sdBpB: 0, sdLast: 0, sdAccent: 1,
      hhPh: new Float64Array(6),
      hhHpL: 0, hhLpL: 0,
      chAmp: 0, chLast: 0, chAccent: 1,
      ohAmp: 0, ohLast: 0, ohAccent: 1,
      cpAmp: 0, cpBurstN: 0, cpBurstT: 0, cpBpL: 0, cpBpB: 0, cpLast: 0, cpAccent: 1,
      nz: 2463534242 | 0,
      btPh: 0, btAmp: 0, btF: 0, stPh1: 0, stPh2: 0, stAmp: 0, fade: Math.exp(-1 / (0.003 * sr)),
      level: 0,
    }
  },
  noise(s) {
    let n = s.nz
    n ^= n << 13
    n ^= n >>> 17
    n ^= n << 5
    s.nz = n | 0
    return (n | 0) / 2147483648
  },
  tick(i, o, p, s) {
    const sr = s.sr
    // Accent is sampled per trigger: whichever voice fires while ACC is high gets a boost for THIS hit.
    const accHi = i[5] > 1
    const accBoost = 1 + p[13]
    const nz = this.noise(s)
    let out = 0

    // KICK — sine with fast pitch envelope ("thump" from pitch drop) + amp envelope
    if (s.bdLast <= 0 && i[0] > 0) {
      // a retrigger while the kick still rings: the old ring fades out over ~3 ms under the new hit instead of being cut
      if (s.bdAmp > 1e-4) { s.btPh = s.bdPh; s.btAmp = s.bdAmp * s.bdAccent; s.btF = p[0] * (1 + s.bdPEnv * (1 + BD_PUNCH * 3)) }
      s.bdAmp = 1; s.bdPEnv = 1; s.bdPh = 0; s.bdAccent = accHi ? accBoost : 1
    }
    s.bdLast = i[0]
    if (s.bdAmp > 1e-7) {
      s.bdPEnv *= Math.exp(-25 / sr)
      s.bdAmp *= Math.exp(-1 / (p[1] * sr))
      const freq = p[0] * (1 + s.bdPEnv * (1 + BD_PUNCH * 3))
      s.bdPh += freq / sr
      if (s.bdPh > 1) s.bdPh -= 1
      out += Math.sin(TWO_PI * s.bdPh) * s.bdAmp * p[2] * 2 * s.bdAccent
    }
    if (s.btAmp > 1e-5) {
      s.btPh += s.btF / sr; if (s.btPh > 1) s.btPh -= 1
      out += Math.sin(TWO_PI * s.btPh) * s.btAmp * p[2] * 2
      s.btAmp *= s.fade
    }

    // SNARE — two detuned sines (body, DECAY-controlled) + bandpassed noise (SNAPPY, fast fixed snap)
    if (s.sdLast <= 0 && i[1] > 0) {
      if (s.sdAmp > 1e-4) { s.stPh1 = s.sdPh1; s.stPh2 = s.sdPh2; s.stAmp = s.sdAmp * s.sdAccent * (1 - p[5] * 0.8) } // same for the snare's body
      s.sdAmp = 1; s.sdNoise = 1; s.sdPh1 = 0; s.sdPh2 = 0; s.sdAccent = accHi ? accBoost : 1
    }
    if (s.stAmp > 1e-5) {
      s.stPh1 += p[3] / sr; if (s.stPh1 > 1) s.stPh1 -= 1
      s.stPh2 += p[3] * 1.4 / sr; if (s.stPh2 > 1) s.stPh2 -= 1
      out += (Math.sin(TWO_PI * s.stPh1) + Math.sin(TWO_PI * s.stPh2)) * 0.5 * s.stAmp * p[6]
      s.stAmp *= s.fade
    }
    s.sdLast = i[1]
    if (s.sdAmp + s.sdNoise > 1e-7) {
      s.sdAmp *= Math.exp(-1 / (p[4] * sr))
      s.sdNoise *= Math.exp(-1 / (SD_NOISE_DECAY * sr))
      s.sdPh1 += p[3] / sr; if (s.sdPh1 > 1) s.sdPh1 -= 1
      s.sdPh2 += p[3] * 1.4 / sr; if (s.sdPh2 > 1) s.sdPh2 -= 1
      const tone = (Math.sin(TWO_PI * s.sdPh1) + Math.sin(TWO_PI * s.sdPh2)) * 0.5
      const f = 2 * Math.sin(Math.PI * 1800 / sr)
      s.sdBpL += f * s.sdBpB
      const hp = nz - s.sdBpL - 0.6 * s.sdBpB
      s.sdBpB += f * hp
      out += (tone * s.sdAmp * (1 - p[5] * 0.8) + s.sdBpB * s.sdNoise * p[5] * 2.5) * p[6] * s.sdAccent
    }

    // HATS — six XOR'd squares + a dash of noise, HPF then LPF. CH & OH share the metallic voice
    // (real 808 wires them to one VCA): the dominant envelope wins and its decay/level drive the mix.
    if (s.chLast <= 0 && i[2] > 0) { s.chAmp = 1; s.chAccent = accHi ? accBoost : 1 }
    s.chLast = i[2]
    if (s.ohLast <= 0 && i[3] > 0) { s.ohAmp = 1; s.ohAccent = accHi ? accBoost : 1 }
    s.ohLast = i[3]
    s.chAmp *= Math.exp(-1 / (p[7] * sr))
    s.ohAmp *= Math.exp(-1 / (p[9] * sr))
    let metal = 1
    for (let k = 0; k < 6; k++) {
      s.hhPh[k] += HH_FREQS[k] * HH_TUNE / sr
      if (s.hhPh[k] > 1) s.hhPh[k] -= 1
      metal *= (s.hhPh[k] < 0.5 ? 1 : -1)
    }
    const chDominant = s.chAmp >= s.ohAmp
    const hhEnv = chDominant ? s.chAmp : s.ohAmp
    const hhLvl = chDominant ? p[8] : p[10]
    const hhAcc = chDominant ? s.chAccent : s.ohAccent
    if (hhEnv > 1e-7) {
      const mix = metal * 0.7 + nz * 0.3
      const hpc = 1 - Math.exp(-TWO_PI * 7500 / sr)
      s.hhHpL += hpc * (mix - s.hhHpL)
      const hpSig = mix - s.hhHpL
      const lpc = 1 - Math.exp(-TWO_PI * 12000 / sr)
      s.hhLpL += lpc * (hpSig - s.hhLpL)
      out += s.hhLpL * hhEnv * hhLvl * 3 * hhAcc
    }

    // CLAP — three fast noise bursts (~11ms apart, fixed) then a DECAY-controlled sustained tail
    if (s.cpLast <= 0 && i[4] > 0) { s.cpAmp = 1; s.cpBurstN = 0; s.cpBurstT = 0; s.cpAccent = accHi ? accBoost : 1 }
    s.cpLast = i[4]
    if (s.cpBurstN < 3) {
      s.cpBurstT += 1 / sr
      s.cpAmp *= Math.exp(-180 / sr)
      if (s.cpBurstT >= 0.011) {
        s.cpBurstT = 0
        s.cpBurstN++
        s.cpAmp = 1
      }
    } else {
      s.cpAmp *= Math.exp(-1 / (p[11] * sr))
    }
    if (s.cpAmp > 1e-7) {
      const f = 2 * Math.sin(Math.PI * 1100 / sr)
      s.cpBpL += f * s.cpBpB
      const hp = nz - s.cpBpL - 0.5 * s.cpBpB
      s.cpBpB += f * hp
      out += s.cpBpB * s.cpAmp * p[12] * 2.5 * s.cpAccent
    }

    // Output stage — gentle tanh (the real 808's output amp has its own warm limit)
    o[0] = 5 * Math.tanh(out * 0.3)
    const a = Math.abs(o[0]) * 0.2
    s.level = a > s.level ? a : s.level * 0.9995
  },
  css: \`
    background-image:
      radial-gradient(circle at 50% -10%, #ff5a3a22 0%, transparent 42%),
      linear-gradient(90deg, transparent 0 46%, #ff5a3a1a 46% 54%, transparent 54% 100%),
      linear-gradient(180deg, #2b2521cc 0%, #1a1512e6 50%, #0d0908f0 100%);
    & .mod-head::after { content: 'RHYTHM·808 ── ENVELOPED · BD · SD · CH · OH · CP + ACCENT'; display: block;
      font: 7px 'Silkscreen'; letter-spacing: .14em; color: #ff8a5a; opacity: .85; margin-top: 4px;
      text-shadow: 0 0 4px #ff5a3a44; }
    & .mod-head .mod-name { color: #ffcbae; text-shadow: 0 0 10px #ff5a3a55; }
    & .mod-params .ctl-label { color: #ffb08a; letter-spacing: .2em; }
    & .mod-params .ctl[data-param$="Decay"] .ctl-label { color: #ffd88a; text-shadow: 0 0 4px #ffb84055; }
    & .mod-jacks .jack-wrap[data-port="bd"] .jack-label,
    & .mod-jacks .jack-wrap[data-port="sd"] .jack-label,
    & .mod-jacks .jack-wrap[data-port="ch"] .jack-label,
    & .mod-jacks .jack-wrap[data-port="oh"] .jack-label,
    & .mod-jacks .jack-wrap[data-port="cp"] .jack-label { color: #ffb08a; letter-spacing: .24em; }
    & .mod-jacks .jack-wrap[data-port="acc"] .jack-label { color: #ffd88a; letter-spacing: .24em; text-shadow: 0 0 6px #ffb84088; }
    & .mod-displays { position: absolute; right: 14px; top: 16px; }
    & .disp-meter { width: 8px; height: 32px; border-radius: 4px; background: #0d0908; box-shadow: inset 0 0 6px #000, inset 0 1px 0 #ffffff14; }
    & .disp-meter .fill { background: linear-gradient(180deg, #ffb08a, #ff5a3a 60%, #c93d1f); box-shadow: 0 0 8px #ff5a3a88; }
  \`,
  looks: { svga: {
    chrome: 'none', height: 400, accent: '#ff5a3a',
    ui(root, h) {
      const k = h.svga, P = k.pal, R = Math.round
      const clamp = (v, a, b) => v < a ? a : v > b ? b : v
      const G = id => h.get(id), set = (id, v, fin) => { h.set(id, v, fin); k.sync(id) }
      const pct = v => R(v * 100) + '%', ms = v => v < 0.9995 ? R(v * 1000) + 'MS' : v.toFixed(2) + 'S', hz = v => R(v) + 'HZ'
      const V = [
        { n: 'BD', l: 'bdLvl', d: 'bdDecay', t: 'bdTone' }, { n: 'SD', l: 'sdLvl', d: 'sdDecay', t: 'sdTone', sn: 'sdSnap' },
        { n: 'CH', l: 'chLvl', d: 'chDecay' }, { n: 'OH', l: 'ohLvl', d: 'ohDecay' }, { n: 'CP', l: 'cpLvl', d: 'cpDecay' },
      ]
      k.frame({ sub: 'TR-808 VOICE BANK' })
      const s = k.screen(8, 30, 384, 150) // 190 × 73 logical: five voice cells of 32 + the mix column
      V.forEach((v, i) => {
        const x = 12 + i * 64
        k.slider(v.l, x, 186, 56, { label: 'LVL', format: pct })
        k.slider(v.d, x, 218, 56, { label: 'DEC', format: ms })
        if (v.t) k.slider(v.t, x, 250, 56, { label: 'TONE', format: v => R(v) + '' })
        if (v.sn) k.slider(v.sn, x, 282, 56, { label: 'SNAP', format: pct })
      })
      k.slider('accent', 332, 186, 56, { label: 'ACC', format: v => '+' + pct(v) })
      const lcd = k.readout(332, 218, 56, 'MIX OUT')
      const ledHit = k.led(14, 286, P.lime), ledSat = k.led(14, 300, P.red)
      k.label(28, 286, 'HIT', { size: 9 }); k.label(28, 300, 'SAT', { size: 9 })
      const tr = k.screen(140, 250, 252, 62) // 124 × 29 logical: scrolling mix level
      k.bay(6, 318, 388, 74)
      k.jackRow([['bd', 'in'], ['sd', 'in'], ['ch', 'in'], ['oh', 'in'], ['cp', 'in'], ['acc', 'in']], 6, 336, 388)
      k.jackRow([['mix', 'out']], 6, 372, 388)

      // live: the module publishes only its mix level, so hits are read off its rising edges
      let lvl = 0, pk = 0, prev = 0, hit = 0, onset = false
      const hist = new Array(tr.w).fill(0), marks = new Array(tr.w).fill(false)
      h.on('frame', d => {
        if (typeof d.level !== 'number') return
        lvl = d.level; if (lvl > pk) pk = lvl
        if (lvl > prev + 0.04) { hit = 3; onset = true }
        prev = lvl
      })
      h.on('power', on => { if (!on) { lvl = pk = prev = 0 } })

      // ---- geometry, in logical pixels
      const CW = 32, BASE = 58, EH = 48, MX = 160, SEG = 16, OFF = '#18223f'
      const cellAt = x => x >= MX ? 5 : clamp(Math.floor(x / CW), 0, 4)
      let drag = null, hover = -1
      // the mix column is one param: the rack's control contract (drag 200 px, ⇧/⌘ fine, wheel after a rest, right-click to type)
      h.control(s.canvas, 'accent', { hit: x => cellAt(x / s.scale) === 5, active: on => { drag = on ? { c: 5 } : null } })
      s.on({
        fine: true, // ⇧ ×0.1 / ⌘ ×0.01 on the voice cells' level / decay drags
        down(x, y) { const c = cellAt(x); drag = c === 5 ? { c, y0: y, v0: G('accent') } : { c, x0: x, y0: y, v0: G(V[c].l), n0: h.norm(V[c].d), ax: null } },
        move(x, y, e) {
          if (!drag) return
          const f = 1
          if (drag.c === 5) { set('accent', clamp(drag.v0 + (drag.y0 - y) / EH * f, 0, 1)); return }
          const dx = x - drag.x0, dy = drag.y0 - y, v = V[drag.c]
          if (!drag.ax && Math.max(Math.abs(dx), Math.abs(dy)) > 2) drag.ax = Math.abs(dx) > Math.abs(dy) ? 'd' : 'l'
          if (drag.ax === 'l') set(v.l, clamp(drag.v0 + dy / EH * 1.5 * f, 0, 1.5))
          else if (drag.ax === 'd') set(v.d, h.fromNorm(v.d, clamp(drag.n0 + dx / 28 * f, 0, 1)))
        },
        up() {
          const d = drag; drag = null
          if (!d) return
          if (d.c === 5) set('accent', G('accent'), true)
          else if (d.ax) { const id = d.ax === 'l' ? V[d.c].l : V[d.c].d; set(id, G(id), true) }
        },
        dbl(x) {
          const c = cellAt(x)
          for (const id of c === 5 ? ['accent'] : [V[c].l, V[c].d]) set(id, h.param(id).default, true)
        },
      })
      s.canvas.addEventListener('pointermove', e => {
        if (drag) return
        const r = s.canvas.getBoundingClientRect(); hover = cellAt((e.clientX - r.left) / r.width * s.w)
        s.canvas.style.cursor = hover === 5 ? 'ns-resize' : 'move'
      })
      s.canvas.addEventListener('pointerleave', () => { if (!drag) hover = -1 })
      const speck = (x, y, i) => (((x * 7 + y * 13 + i * 5) * 2654435761) >>> 0) % 100

      k.tick(t => {
        const on = h.powered, blink = Math.floor(t * 3) % 2
        s.clear(P.void)
        s.dither(0, 0, s.w, s.h, P.a0, 0.25)
        const uy = BASE - R(EH / 1.5)
        for (let x = 1; x < MX; x += 2) s.px(x, uy, P.dim) // unity
        V.forEach((v, i) => {
          const x0 = i * CW, ed = drag && drag.c === i, hot = ed || hover === i
          const L = G(v.l), dn = h.norm(v.d), A = R(L / 1.5 * EH), tau = 1.5 + dn * 14
          if (i) for (let y = 1; y < s.h; y += 2) s.px(x0, y, P.a1)
          // header
          if (hot) s.rect(x0 + 1, 0, CW - 1, 7, ed ? P.gold : P.a2)
          s.text(x0 + 3, 1, v.n, hot ? P.black : P.a3)
          if (v.t) { const tt = hz(G(v.t)); s.text(x0 + CW - 1 - s.textW(tt), 1, tt, hot ? P.black : P.dim) }
          // the voice: its amplitude envelope, pitched voices striped at their tone, noise voices speckled
          const per = v.t ? 7 - 4 * h.norm(v.t) : 0, nz = v.sn ? G(v.sn) * 60 : v.t ? 0 : 38
          for (let c = 0; c < 28; c++) {
            const x = x0 + 3 + c, hg = R(A * Math.exp(-c / tau))
            if (hg < 1) { if (c % 2 === 0) s.px(x, BASE, P.a1); continue }
            if (per && Math.floor(c / per * 2) % 2 === 0) s.rect(x, BASE - hg + 1, 1, hg, P.a2)
            else s.dither(x, BASE - hg + 1, 1, hg, P.a1, per ? 0.5 : 0.75)
            if (nz) for (let y = BASE - hg + 2; y <= BASE; y++) if (speck(c, y, i) < nz) s.px(x, y, P.a3)
            s.px(x, BASE - hg + 1, ed && drag.ax ? P.gold : P.ink)
          }
          s.rect(x0 + 3, BASE + 1, 28, 1, P.a1)
          const lt = pct(L), dt = ms(G(v.d))
          s.text(x0 + 3, BASE + 3, lt, ed && drag.ax === 'l' ? P.gold : L > 1.0005 ? P.ink : P.dim)
          s.text(x0 + 3, BASE + 9, dt, ed && drag.ax === 'd' ? P.gold : P.dim)
        })
        // mix column: output meter + the shared accent boost
        const ea = drag && drag.c === 5, ha = ea || hover === 5, acc = G('accent')
        s.rect(MX, 0, 1, s.h, P.a1)
        if (ha) s.rect(MX + 1, 0, s.w - MX - 1, 7, ea ? P.gold : P.a2)
        s.text(MX + 3, 1, 'MIX', ha ? P.black : P.a3); s.text(MX + 17, 1, 'ACC', ha ? P.black : P.a3)
        const n = on ? clamp(R(lvl * SEG), 0, SEG) : 0
        for (let j = 0; j < SEG; j++) {
          const y = BASE - (j + 1) * 3 + 1, lit = j < n, col = j >= SEG - 2 ? P.red : j >= SEG - 5 ? P.gold : P.lime
          s.rect(MX + 3, y, 11, 2, lit ? col : OFF)
          if (lit) s.rect(MX + 3, y, 11, 1, j >= SEG - 2 ? '#ff9a8a' : j >= SEG - 5 ? '#fff3b0' : '#d6ff8a')
        }
        const ah = R(acc * EH)
        s.box(MX + 17, BASE - EH, 11, EH + 1, P.a1)
        if (ah > 0) { s.dither(MX + 18, BASE - ah + 1, 9, ah - 1, P.a2, 0.5); s.rect(MX + 17, BASE - ah, 11, 1, ea ? P.gold : P.ink) }
        s.rect(MX + 3, BASE + 1, 25, 1, P.a1)
        const db = lvl > 0.003 ? R(20 * Math.log10(lvl)) + 'DB' : '-INF'
        s.text(MX + 3, BASE + 3, on ? db : 'OFF', on ? P.teal : P.dim)
        s.text(MX + 3, BASE + 9, '+' + pct(acc), ea ? P.gold : P.dim)

        // scrolling mix level
        hist.shift(); hist.push(on ? pk : 0); marks.shift(); marks.push(on && onset); pk = on ? lvl : 0; onset = false
        tr.clear(P.void)
        tr.dither(0, 0, tr.w, tr.h, P.a0, 0.25)
        for (let x = 0; x < tr.w; x += 2) tr.px(x, tr.h - 1, P.dim)
        for (let x = 0; x < tr.w; x++) {
          const hg = clamp(R(hist[x] * 19), 0, 19)
          if (hg > 0) { tr.dither(x, tr.h - 1 - hg, 1, hg, P.teal, 0.5); tr.px(x, tr.h - 1 - hg, P.teal) }
          if (marks[x]) tr.rect(x, 7, 1, 2, P.lime)
        }
        tr.text(2, 1, 'MIX LEVEL', P.dim)
        if (!on) { if (blink) tr.text(tr.w - 2 - tr.textW('ENGINE OFF'), 1, 'ENGINE OFF', P.ink) }
        else tr.text(tr.w - 2 - tr.textW(db), 1, db, P.teal)

        ledHit.set(on && hit > 0); if (hit > 0) hit--
        ledSat.set(on && lvl > 0.92)
        lcd.set(on ? db : 'OFF')
        k.status(drag ? (drag.c === 5 ? 'ACCENT' : V[drag.c].n + (drag.ax === 'd' ? ' DECAY' : ' LEVEL')) : on ? db : 'OFF')
      }, 20)
    },
  } },
}
`;export{n as default};
