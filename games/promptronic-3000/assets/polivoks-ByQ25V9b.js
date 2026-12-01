const n=`// POLIVOKS — Soviet-style triple-bandpass formant filter. Three parallel Chamberlin
// SVFs sit at the first three formant frequencies of five vowels (А·Е·И·О·У); MORPH
// linearly interpolates between them. A germanium-grade tanh soft-clip at the input
// gives the Formanta/Polivoks bite; shared REZ opens and closes all three bands.
// MALE/FEMALE presets swap the formant chart (classic Peterson & Barney 1952 means).
export default {
  id: 'polivoks',
  name: 'POLIVOKS',
  category: 'filter',
  description: 'Soviet-style triple-bandpass formant filter. Morph between five vowel resonances (А·Е·И·О·У) with shared resonance; germanium soft-clip at the input gives it the Polivoks bite. MALE/FEMALE swaps the formant chart.',
  hp: 10,
  material: 'smoke',
  accent: '#d13b3b',
  poly: true,
  version: '1.1.0',
  author: 'hronir',
  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'morphcv', name: 'MRPH·CV', kind: 'cv', default: 0 },
    { id: 'drvcv', name: 'DRV·CV', kind: 'cv', default: 0 },
  ],
  outputs: [{ id: 'out', name: 'OUT' }],
  params: [
    { id: 'morph', name: 'MORPH', min: 0, max: 4, default: 2, size: 'l' },
    { id: 'reso', name: 'REZ', min: 0, max: 1, default: 0.7 },
    { id: 'drive', name: 'DRIVE', min: 0, max: 60, default: 20, unit: 'dB' },
    { id: 'tilt', name: 'TILT', min: -1, max: 1, default: 0, size: 's' },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 1, size: 's' },
    { id: 'level', name: 'LEVEL', min: 0, max: 1.5, default: 0.7 },
    { id: 'mode', name: 'VOICE', min: 0, max: 1, default: 0, step: 1, widget: 'select', options: ['МУЖ', 'ЖЕН'] },
  ],
  displays: [
    { id: 'vowel', type: 'leds', source: 'vowelIdx', count: 5 },
    { id: 'lvl', type: 'meter', source: 'lvl' },
  ],
  publish: ['vowelIdx', 'lvl'],
  init(sr) {
    // Peterson-Barney 1952 mean formant frequencies (F1, F2, F3)
    const male = [
      [730, 1090, 2440], // А
      [530, 1840, 2480], // Е
      [270, 2290, 3010], // И
      [570,  840, 2410], // О
      [300,  870, 2240], // У
    ]
    const female = [
      [850, 1220, 2810], // А
      [610, 2330, 2990], // Е
      [310, 2790, 3310], // И
      [590,  920, 2710], // О
      [370,  950, 2670], // У
    ]
    return {
      sr,
      male, female,
      piSr: Math.PI / sr,
      lp1: 0, bp1: 0,
      lp2: 0, bp2: 0,
      lp3: 0, bp3: 0,
      dcx: 0, dcy: 0,
      dcCoef: Math.exp(-6.283185307 * 18 / sr),
      vowelIdx: 2,
      lvl: 0,
    }
  },
  tick(i, o, p, s) {
    const dry = i[0]
    const morphCV = i[1]
    const driveCV = i[2]

    let morph = p[0] + morphCV * 2
    if (morph < 0) morph = 0; else if (morph > 4) morph = 4
    const reso = p[1]
    const drive = p[2] + driveCV * 6
    const tilt = p[3]
    const mix = p[4]
    const level = p[5]
    const mode = p[6] | 0

    const vowels = mode === 0 ? s.male : s.female
    let idx = morph | 0
    if (idx > 4) idx = 4
    const nxt = idx < 4 ? idx + 1 : 4
    const frac = morph - idx
    const v0 = vowels[idx]
    const v1 = vowels[nxt]
    const f1 = v0[0] + (v1[0] - v0[0]) * frac
    const f2 = v0[1] + (v1[1] - v0[1]) * frac
    const f3 = v0[2] + (v1[2] - v0[2]) * frac

    // germanium-style softclip pre-drive — hotter input so harmonics reach F3
    const gain = Math.pow(10, drive * 0.05)
    const x = Math.tanh(dry * 0.32 * gain)

    // Chamberlin SVF coefficients (per sample so morph tracks smoothly)
    const piSr = s.piSr
    const f1n = 2 * Math.sin(f1 * piSr)
    const f2n = 2 * Math.sin(f2 * piSr)
    const f3n = 2 * Math.sin(f3 * piSr)
    // damping q — exponential curve so formants are AUDIBLE at all reso settings:
    //   reso=0 → q=0.45 (gain ~2.2, vowel colour)
    //   reso=0.5 → q=0.12 (gain ~8, clear vowel)
    //   reso=1 → q=0.030 (gain ~33, screaming formants)
    const q = 0.45 * Math.pow(0.067, reso)

    // Chamberlin band 1
    s.lp1 += f1n * s.bp1
    const hp1 = x - s.lp1 - q * s.bp1
    s.bp1 += f1n * hp1
    // band 2
    s.lp2 += f2n * s.bp2
    const hp2 = x - s.lp2 - q * s.bp2
    s.bp2 += f2n * hp2
    // band 3
    s.lp3 += f3n * s.bp3
    const hp3 = x - s.lp3 - q * s.bp3
    s.bp3 += f3n * hp3

    // Tilt skews F1 vs F3 balance; F2 is the anchor.
    const w1 = 1 - tilt * 0.5
    const w3 = 1 + tilt * 0.5
    // Mild level normalisation: higher Q means more peak gain, so damp the sum a bit
    // (stays audible but doesn't run away). The post tanh is the final safety.
    const norm = 0.55 + q * 1.5   // low Q → 0.55, high Q → ~0.6 — mostly constant
    let y = (s.bp1 * w1 + s.bp2 + s.bp3 * w3) * norm

    // DC block
    const yo = y - s.dcx + s.dcCoef * s.dcy
    s.dcx = y; s.dcy = yo

    // Output: soft safety limit, scale to ±5V, trim
    const wet = Math.tanh(yo * 0.8) * 5 * level
    const out = dry * (1 - mix) + wet * mix
    o[0] = out

    // Display state
    s.vowelIdx = (morph + 0.5) | 0
    if (s.vowelIdx > 4) s.vowelIdx = 4
    const absOut = out < 0 ? -out : out
    const target = absOut * 0.18
    if (target > s.lvl) s.lvl += (target - s.lvl) * 0.012
    else s.lvl += (target - s.lvl) * 0.0005
    if (s.lvl > 1) s.lvl = 1
  },
  css: \`
    /* military olive drab chassis with Soviet red accents and a Cyrillic stamp */
    --panel: linear-gradient(172deg, #3a3e2a 0%, #272a1c 48%, #15180e 100%);
    --ink: #d4d0a8; --accent: #d13b3b; --font: 'Michroma', sans-serif;
    --knob: #1a1c12;
    --knob-cap: radial-gradient(circle at 36% 28%, #8a8468 0%, #3a3828 55%, #0a0a05 100%);
    --knob-dot: #d13b3b;
    --jack: #0a0a05; --jack-ring: #3a382855;
    background-image:
      repeating-linear-gradient(0deg, #ffffff06 0 1px, transparent 1px 3px),
      radial-gradient(60% 30% at 85% 115%, #d13b3b1f, transparent 70%),
      radial-gradient(40% 20% at 12% -10%, #ffffff12, transparent 72%),
      var(--panel);
    & .mod-head { padding-bottom: 4px; }
    & .mod-name {
      color: #d4d0a8;
      text-shadow: 0 1px 0 #000, 0 0 10px #d13b3b55;
      font-size: 14px; letter-spacing: .45em; padding-left: .45em;
    }
    & .mod-name::after {
      content: ' // ПОЛИВОКС';
      color: #d13b3b;
      opacity: 0.75;
      font-weight: 500;
      font-size: 0.72em;
      letter-spacing: .25em;
      margin-left: 6px;
      text-shadow: 0 0 10px #d13b3baa;
    }
    & .mod-sub { color: #a8a080; font-size: 8px; opacity: .8; }
    & .mod-head::after {
      content: 'СФ-3М ── ФИЛЬТР ФОРМАНТ · 1983';
      display: block;
      font: 6px 'Silkscreen', monospace;
      letter-spacing: .22em;
      color: #d13b3b; opacity: .72;
      margin-top: 5px;
    }
    & .ctl-label { color: #a8a080; font-weight: 600; letter-spacing: .2em; }
    & .ctl-value { color: #d4d0a8; opacity: .88; }

    /* vowel row — glowing Cyrillic letters in a recessed phenolic strip */
    & .disp-leds {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      padding: 6px 6px;
      background: linear-gradient(180deg, #0a0a05, #141408);
      border: 1px solid #3a3828;
      border-radius: 3px;
      box-shadow: inset 0 2px 6px #000c, inset 0 -1px 2px #d13b3b18;
      gap: 4px;
      margin-bottom: 4px;
    }
    & .disp-leds .dot {
      width: auto;
      height: 24px;
      background: transparent;
      box-shadow: none;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    & .disp-leds .dot::after {
      font-family: 'Michroma', 'Arial', sans-serif;
      font-size: 14px;
      font-weight: 700;
      color: #3a3828;
      text-shadow: inset 0 1px 0 #000, 0 1px 0 #000;
      transition: none;
    }
    & .disp-leds .dot:nth-child(1)::after { content: 'А'; }
    & .disp-leds .dot:nth-child(2)::after { content: 'Е'; }
    & .disp-leds .dot:nth-child(3)::after { content: 'И'; }
    & .disp-leds .dot:nth-child(4)::after { content: 'О'; }
    & .disp-leds .dot:nth-child(5)::after { content: 'У'; }
    & .disp-leds .dot.on::after {
      color: #ffd4b8;
      text-shadow:
        0 0 4px #d13b3b,
        0 0 10px #d13b3baa,
        0 0 20px #d13b3b55;
    }

    & .disp-meter {
      background: linear-gradient(180deg, #0a0a05, #141408);
      border: 1px solid #3a3828;
      height: 6px;
      border-radius: 1px;
      box-shadow: inset 0 1px 3px #000c;
    }
    & .disp-meter .fill {
      background: linear-gradient(90deg, #8a9050 0%, #d13b3b 100%);
      box-shadow: 0 0 6px #d13b3b88;
    }

    & .sel {
      background: linear-gradient(180deg, #141408, #0a0a05);
      color: #ffd4b8;
      border: 1px solid #3a3828;
      font-family: 'Silkscreen', monospace;
      font-size: 8px;
      letter-spacing: .22em;
      text-align: center;
      box-shadow: inset 0 1px 2px #000c, 0 0 6px #d13b3b22;
    }
    & .sel:hover {
      color: #ffffff;
      box-shadow: inset 0 1px 2px #000c, 0 0 10px #d13b3b55;
    }

    & .jack-group.ins {
      background: #ffffff0c;
      box-shadow: inset 0 1px 0 #fff2, inset 0 -1px 2px #0008;
    }
    & .jack-group.outs {
      background: linear-gradient(180deg, #141408, #0a0a05);
      color: #ffd4b8;
      box-shadow: inset 0 1px 2px #000c, inset 0 0 0 1px #d13b3b22;
    }
    & .jack-label { color: #a8a080; font-size: 7px; letter-spacing: .18em; }
    & .jack-group.outs .jack-label { color: #d13b3b; }
  \`,
}
`;export{n as default};
