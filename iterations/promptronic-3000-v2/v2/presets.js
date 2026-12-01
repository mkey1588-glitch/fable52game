/**
 * Offline Curated Preset Patch Bank & Reference DSP Module Library
 * for Promptronic 3000 V2.
 */

export const CURATED_PATCHES = [
  {
    id: 'neon-berlin',
    category: { en: 'Arp / Berlin School', zh: '琶音 / 柏林学派' },
    name: { en: 'Neon Berlin Arp', zh: '柏林霓虹琶音' },
    about: {
      en: 'Driving 16th-note minor arp through resonant ladder filter, tape delay, and lush stereo hall reverb.',
      zh: '经典小调十六分音符琶音，经共鸣梯形滤波器、磁带延迟与宽广立体声混响调制。'
    },
    patch: {
      name: 'Neon Berlin Arp',
      about: 'Driving 16th-note minor arp through resonant ladder filter, tape delay, and lush reverb.',
      modules: [
        { id: 'clk', type: 'clock', x: 60, y: 60, params: { bpm: 118, run: 1, swing: 0.04 } },
        {
          id: 'seq',
          type: 'seq8',
          x: 300,
          y: 60,
          params: {
            s1: 0, s2: 7, s3: 10, s4: 12, s5: 15, s6: 12, s7: 10, s8: 3,
            g1: 1, g2: 1, g3: 1, g4: 1, g5: 1, g6: 0, g7: 1, g8: 1,
            len: 8, glide: 0.05
          }
        },
        { id: 'vco', type: 'vco', x: 700, y: 60, params: { freq: -1, fine: 0.002, pw: 0.35 } },
        { id: 'lfo', type: 'lfo', x: 700, y: 490, params: { rate: 0.18, uni: 1 } },
        { id: 'env', type: 'adsr', x: 300, y: 490, params: { a: 0.005, d: 0.24, s: 0.18, r: 0.22 } },
        { id: 'lpf', type: 'lpf', x: 960, y: 60, params: { cutoff: 420, res: 0.44, cvamt: 0.72, drive: 1.4 } },
        { id: 'vca', type: 'vca', x: 1200, y: 60, params: { gain: 1, exp: 0 } },
        { id: 'dly', type: 'delay', x: 1420, y: 60, params: { time: 0.381, fb: 0.42, tone: 3200, mix: 0.32 } },
        { id: 'rev', type: 'reverb', x: 1680, y: 60, params: { size: 0.65, decay: 0.52, damp: 0.45, mix: 0.28 } },
        { id: 'out', type: 'output', x: 1960, y: 60, params: { vol: 0.58 } }
      ],
      cables: [
        { from: ['clk', 'x4'], to: ['seq', 'clock'] },
        { from: ['seq', 'pitch'], to: ['vco', 'voct'] },
        { from: ['seq', 'gate'], to: ['env', 'gate'] },
        { from: ['lfo', 'tri'], to: ['vco', 'pwm'] },
        { from: ['env', 'env'], to: ['lpf', 'cv'] },
        { from: ['env', 'env'], to: ['vca', 'cv'] },
        { from: ['vco', 'saw'], to: ['lpf', 'in'] },
        { from: ['lpf', 'lp4'], to: ['vca', 'in1'] },
        { from: ['vca', 'out1'], to: ['dly', 'in'] },
        { from: ['dly', 'out'], to: ['rev', 'l'] },
        { from: ['dly', 'wet'], to: ['rev', 'r'] },
        { from: ['rev', 'l'], to: ['out', 'l'] },
        { from: ['rev', 'r'], to: ['out', 'r'] }
      ]
    }
  },
  {
    id: 'dub-chord-echo',
    category: { en: 'Dub Techno', zh: 'Dub 电子' },
    name: { en: 'Dub Chord Cavern', zh: 'Dub 回声洞穴' },
    about: {
      en: 'Euclidean rhythms triggering minor 9th chord stabs through Prism filter, delay, and deep chamber reverb.',
      zh: '欧几里得节奏驱动九和弦短音，经过 Prism 变形滤波与深邃厅堂混响。'
    },
    patch: {
      name: 'Dub Chord Cavern',
      about: 'Euclidean chord stabs into Prism filter, echo, and chamber reverb.',
      modules: [
        { id: 'clk', type: 'clock', x: 60, y: 60, params: { bpm: 122, run: 1, swing: 0.08 } },
        { id: 'euc', type: 'euclid4', x: 300, y: 60, params: { s1: 16, h1: 5, r1: 0, s2: 16, h2: 3, r2: 4 } },
        { id: 'chd', type: 'chord', x: 640, y: 60, params: { quality: 2 } },
        { id: 'vco', type: 'vco', x: 940, y: 60, params: { freq: -0.5, pw: 0.48 } },
        { id: 'env', type: 'adsr', x: 640, y: 490, params: { a: 0.008, d: 0.34, s: 0.05, r: 0.32 } },
        { id: 'lfo', type: 'lfo', x: 940, y: 490, params: { rate: 0.11, uni: 1 } },
        { id: 'prs', type: 'prism', x: 1200, y: 60, params: { cutoff: 760, res: 0.56, morph: 0.25, fm: 0.38, drive: 1.8 } },
        { id: 'vca', type: 'vca', x: 1480, y: 60, params: { gain: 0.9, exp: 0 } },
        { id: 'dly', type: 'delay', x: 1700, y: 60, params: { time: 0.368, fb: 0.62, tone: 1950, mix: 0.45 } },
        { id: 'chm', type: 'chamber', x: 1960, y: 60, params: { size: 0.78, decay: 0.64, damp: 0.55, mix: 0.4 } },
        { id: 'out', type: 'output', x: 2240, y: 60, params: { vol: 0.55 } }
      ],
      cables: [
        { from: ['clk', 'x4'], to: ['euc', 'clk'] },
        { from: ['euc', 'g1'], to: ['chd', 'gate'] },
        { from: ['euc', 'g1'], to: ['env', 'gate'] },
        { from: ['chd', 'voct'], to: ['vco', 'voct'] },
        { from: ['vco', 'saw'], to: ['prs', 'in'] },
        { from: ['env', 'env'], to: ['prs', 'fm'] },
        { from: ['lfo', 'sin'], to: ['prs', 'morph'] },
        { from: ['prs', 'morph'], to: ['vca', 'in1'] },
        { from: ['env', 'env'], to: ['vca', 'cv'] },
        { from: ['vca', 'out1'], to: ['dly', 'in'] },
        { from: ['dly', 'out'], to: ['chm', 'l'] },
        { from: ['dly', 'wet'], to: ['chm', 'r'] },
        { from: ['chm', 'l'], to: ['out', 'l'] },
        { from: ['chm', 'r'], to: ['out', 'r'] }
      ]
    }
  },
  {
    id: 'fm-glass-bells',
    category: { en: 'Generative FM', zh: '生成式 FM' },
    name: { en: 'FM Glass Bells', zh: 'FM 琉璃钟琴' },
    about: {
      en: 'Evolving Turing Machine shift-register melodies quantized to pentatonic scale driving a 4-op FM synth & LPG.',
      zh: '图灵机移位寄存器生成演化旋律，经音阶量化器驱动四算子 FM 合成器与低通门。'
    },
    patch: {
      name: 'FM Glass Bells',
      about: 'Turing Machine + Quantizer into 4-op FM bells and Low Pass Gate.',
      modules: [
        { id: 'clk', type: 'clock', x: 60, y: 60, params: { bpm: 94, run: 1, swing: 0 } },
        { id: 'tur', type: 'turing', x: 300, y: 60, params: { lock: 0.35, len: 8, range: 2.2, bipolar: 0 } },
        { id: 'qnt', type: 'quant', x: 620, y: 60, params: { k: 2 } },
        { id: 'fm4', type: 'fm4', x: 920, y: 60, params: { algo: 2, r1: 1, l1: 0.9, r2: 3.5, l2: 0.65, decay: 0.85, index: 1.9 } },
        { id: 'lpg', type: 'lpg', x: 1280, y: 60, params: { offset: 0.08, decay: 0.55, mode: 1 } },
        { id: 'dly', type: 'delay', x: 1520, y: 60, params: { time: 0.478, fb: 0.48, tone: 4200, mix: 0.35 } },
        { id: 'rev', type: 'reverb', x: 1780, y: 60, params: { size: 0.82, decay: 0.68, damp: 0.3, mix: 0.38 } },
        { id: 'out', type: 'output', x: 2060, y: 60, params: { vol: 0.6 } }
      ],
      cables: [
        { from: ['clk', 'x2'], to: ['tur', 'clock'] },
        { from: ['tur', 'cv'], to: ['qnt', 'in'] },
        { from: ['qnt', 'out'], to: ['fm4', 'voct'] },
        { from: ['qnt', 'trig'], to: ['fm4', 'gate'] },
        { from: ['qnt', 'trig'], to: ['lpg', 'strike'] },
        { from: ['fm4', 'out'], to: ['lpg', 'in'] },
        { from: ['lpg', 'out'], to: ['dly', 'in'] },
        { from: ['dly', 'out'], to: ['rev', 'l'] },
        { from: ['dly', 'wet'], to: ['rev', 'r'] },
        { from: ['rev', 'l'], to: ['out', 'l'] },
        { from: ['rev', 'r'], to: ['out', 'r'] }
      ]
    }
  },
  {
    id: 'electro-808-acid',
    category: { en: 'Acid / Drums', zh: '酸性 / 鼓机' },
    name: { en: 'Electro 808 & Acid', zh: '808 酸性电音' },
    about: {
      en: 'Euclidean 808 kick/snare/hat groove layered with a squelchy resonant acid bassline through analog overdrive.',
      zh: '欧几里得节奏驱动 808 鼓组，叠加带饱和过载的共振酸性低音贝斯线。'
    },
    patch: {
      name: 'Electro 808 & Acid',
      about: 'Euclidean 808 drums + squelchy acid bassline through overdrive.',
      modules: [
        { id: 'clk', type: 'clock', x: 60, y: 60, params: { bpm: 130, run: 1, swing: 0.1 } },
        { id: 'euc', type: 'euclid4', x: 300, y: 60, params: { s1: 16, h1: 4, r1: 0, s2: 16, h2: 2, r2: 4, s3: 16, h3: 11, r3: 0, s4: 16, h4: 3, r4: 2 } },
        { id: 'drm', type: '808', x: 640, y: 60, params: { bdLvl: 0.9, bdDecay: 0.45, sdLvl: 0.72, chLvl: 0.55, cpLvl: 0.65 } },
        {
          id: 'seq',
          type: 'seq8',
          x: 300,
          y: 500,
          params: {
            s1: 0, s2: 0, s3: 12, s4: 0, s5: 3, s6: 7, s7: 10, s8: 0,
            g1: 1, g2: 0, g3: 1, g4: 1, g5: 1, g6: 1, g7: 0, g8: 1,
            len: 8, glide: 0.25
          }
        },
        { id: 'vco', type: 'vco', x: 680, y: 500, params: { freq: -2, pw: 0.5 } },
        { id: 'env', type: 'adsr', x: 940, y: 500, params: { a: 0.002, d: 0.19, s: 0, r: 0.08 } },
        { id: 'prs', type: 'prism', x: 1180, y: 500, params: { cutoff: 340, res: 0.74, fm: 0.65, drive: 2.3 } },
        { id: 'drv', type: 'drive', x: 1460, y: 500, params: { drive: 2.2, bias: 0.1, tone: 0.68, level: 0.85 } },
        { id: 'mix', type: 'mixer', x: 1700, y: 60, params: { l1: 0.88, l2: 0.72, master: 0.9 } },
        { id: 'out', type: 'output', x: 1960, y: 60, params: { vol: 0.58 } }
      ],
      cables: [
        { from: ['clk', 'x4'], to: ['euc', 'clk'] },
        { from: ['clk', 'x4'], to: ['seq', 'clock'] },
        { from: ['euc', 'g1'], to: ['drm', 'bd'] },
        { from: ['euc', 'g2'], to: ['drm', 'sd'] },
        { from: ['euc', 'g3'], to: ['drm', 'ch'] },
        { from: ['euc', 'g4'], to: ['drm', 'cp'] },
        { from: ['seq', 'pitch'], to: ['vco', 'voct'] },
        { from: ['seq', 'gate'], to: ['env', 'gate'] },
        { from: ['vco', 'saw'], to: ['prs', 'in'] },
        { from: ['env', 'env'], to: ['prs', 'fm'] },
        { from: ['prs', 'lp'], to: ['drv', 'in'] },
        { from: ['drm', 'mix'], to: ['mix', 'in1'] },
        { from: ['drv', 'out'], to: ['mix', 'in2'] },
        { from: ['mix', 'out'], to: ['out', 'l'] },
        { from: ['mix', 'out'], to: ['out', 'r'] }
      ]
    }
  },
  {
    id: 'harmonic-sky-drone',
    category: { en: 'Ambient / Drone', zh: '氛围 / 持续音' },
    name: { en: 'Harmonic Sky Drone', zh: '泛音天穹氛围' },
    about: {
      en: 'Additive partial bank swept by dual slow LFOs into stereo Ensemble chorus and sprawling Reverb.',
      zh: '加法泛音合成器由双慢速 LFO 持续扫频，进入立体声合唱与广袤混响。'
    },
    patch: {
      name: 'Harmonic Sky Drone',
      about: 'Slow-evolving additive partials through Ensemble chorus and spacious Reverb.',
      modules: [
        { id: 'lfo1', type: 'lfo', x: 60, y: 60, params: { rate: 0.06, uni: 0 } },
        { id: 'lfo2', type: 'lfo', x: 60, y: 460, params: { rate: 0.09, uni: 1 } },
        { id: 'add', type: 'additive', x: 340, y: 60, params: { pitch: -1, n: 16, tilt: -0.35, odd: 0.55, stretch: 0.12 } },
        { id: 'cmp', type: 'complex', x: 340, y: 490, params: { pitch: -2, index: 0.35, timbre: 0.4, sym: 0.15 } },
        { id: 'mix', type: 'mixer', x: 740, y: 60, params: { l1: 0.65, l2: 0.42, master: 0.85 } },
        { id: 'ens', type: 'ensemble', x: 1020, y: 60, params: { mode: 1 } },
        { id: 'rev', type: 'reverb', x: 1280, y: 60, params: { size: 0.9, decay: 0.82, damp: 0.38, width: 0.95, mix: 0.55 } },
        { id: 'out', type: 'output', x: 1580, y: 60, params: { vol: 0.52 } }
      ],
      cables: [
        { from: ['lfo1', 'sin'], to: ['add', 'tilt'] },
        { from: ['lfo2', 'tri'], to: ['add', 'oddcv'] },
        { from: ['lfo1', 'tri'], to: ['cmp', 'timbre'] },
        { from: ['add', 'out'], to: ['mix', 'in1'] },
        { from: ['cmp', 'out'], to: ['mix', 'in2'] },
        { from: ['mix', 'out'], to: ['ens', 'in'] },
        { from: ['ens', 'l'], to: ['rev', 'l'] },
        { from: ['ens', 'r'], to: ['rev', 'r'] },
        { from: ['rev', 'l'], to: ['out', 'l'] },
        { from: ['rev', 'r'], to: ['out', 'r'] }
      ]
    }
  },
  {
    id: 'west-coast-pluck',
    category: { en: 'West Coast', zh: '西海岸合成' },
    name: { en: 'West Coast Pluck', zh: '西海岸低通门弹拨' },
    about: {
      en: 'Complex wavefolded FM oscillator struck through a vactrol-style Low Pass Gate into spring reverb.',
      zh: '复杂波形折叠 FM 振荡器触发光敏电阻低通门，再进入弹簧混响产生有机弹拨感。'
    },
    patch: {
      name: 'West Coast Pluck',
      about: 'Complex FM oscillator struck through Low Pass Gate and Spring reverb.',
      modules: [
        { id: 'clk', type: 'clock', x: 60, y: 60, params: { bpm: 104, run: 1, swing: 0.14 } },
        {
          id: 'seq',
          type: 'seq8',
          x: 300,
          y: 60,
          params: {
            s1: 0, s2: 5, s3: 7, s4: 12, s5: 7, s6: 10, s7: 5, s8: 2,
            g1: 1, g2: 1, g3: 0, g4: 1, g5: 1, g6: 1, g7: 1, g8: 0,
            len: 8, glide: 0.04
          }
        },
        { id: 'cmp', type: 'complex', x: 700, y: 60, params: { pitch: -0.5, mpitch: 0.5, lock: 1, index: 1.4, timbre: 0.65, sym: 0.2 } },
        { id: 'lfo', type: 'lfo', x: 700, y: 500, params: { rate: 0.28, uni: 1 } },
        { id: 'lpg', type: 'lpg', x: 1080, y: 60, params: { offset: 0.03, decay: 0.48, mode: 2 } },
        { id: 'spr', type: 'spring', x: 1320, y: 60, params: { tension: 0.52, decay: 0.58, boing: 0.35, mix: 0.36 } },
        { id: 'out', type: 'output', x: 1600, y: 60, params: { vol: 0.62 } }
      ],
      cables: [
        { from: ['clk', 'x4'], to: ['seq', 'clock'] },
        { from: ['seq', 'pitch'], to: ['cmp', 'voct'] },
        { from: ['seq', 'trig'], to: ['lpg', 'strike'] },
        { from: ['lfo', 'sin'], to: ['cmp', 'timbre'] },
        { from: ['cmp', 'out'], to: ['lpg', 'in'] },
        { from: ['lpg', 'out'], to: ['spr', 'l'] },
        { from: ['lpg', 'out'], to: ['spr', 'r'] },
        { from: ['spr', 'l'], to: ['out', 'l'] },
        { from: ['spr', 'r'], to: ['out', 'r'] }
      ]
    }
  }
];

export const REFERENCE_DSP_MODULES = [
  {
    id: 'v2-wavefolder',
    name: { en: 'Wavefolder (West Coast)', zh: '波形折叠器 (Wavefolder)' },
    description: {
      en: 'Multi-stage Buchla-style sine wavefolder with Fold amount, Symmetry bias, and soft output limiter.',
      zh: '西海岸多级正弦波形折叠器，带折叠深度、对称偏置与防削波限幅器。'
    },
    code: `export default {
  id: 'v2-wavefolder',
  name: 'WAVEFOLDER',
  category: 'effect',
  hp: 8,
  poly: true,
  accent: '#ff7a1a',
  description: 'Multi-stage sine wavefolder with Fold amount and Symmetry bias.',

  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'cv', name: 'FOLD CV', kind: 'cv' }
  ],
  outputs: [
    { id: 'out', name: 'OUT', kind: 'audio' }
  ],
  params: [
    { id: 'fold', name: 'FOLD', min: 1, max: 12, default: 3.5 },
    { id: 'sym', name: 'SYM', min: -1, max: 1, default: 0 },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 1 }
  ],
  live: { fold: '_fold' },

  init() {
    return { _fold: 3.5 };
  },

  tick(i, o, p, s) {
    const dry = i[0];
    const fold = Math.max(0.5, Math.min(18, p[0] + i[1] * 1.4));
    s._fold = fold;
    const x = Math.max(-10, Math.min(10, dry)) * 0.2 * fold + p[1] * 0.65;
    const folded = Math.sin(x * Math.PI * 0.5) * 4.8;
    const wet = Math.tanh(folded * 0.22) * 5.0;
    o[0] = dry * (1 - p[2]) + wet * p[2];
  },

  looks: {
    svga: {
      chrome: 'none',
      height: 400,
      accent: '#ff7a1a',
      ui(root, h) {
        const k = h.svga, P = k.pal, W = h.width;
        k.frame({ sub: 'FOLD' });
        const s = k.screen(8, 30, W - 16, 150);
        k.slider('fold', 8, 190, W - 16, { label: 'FOLD', format: (v) => v.toFixed(1) + 'X' });
        k.slider('sym', 8, 224, W - 16, { label: 'SYM', bipolar: true, format: (v) => v.toFixed(2) });
        k.slider('mix', 8, 258, W - 16, { label: 'MIX', format: (v) => Math.round(v * 100) + '%' });
        k.bay(6, 304, W - 12, 90);
        k.jackRow([['in', 'in'], ['cv', 'in']], 6, 326, W - 12);
        k.jackRow([['out', 'out']], 6, 366, W - 12);
        k.tick(() => {
          const fold = h.live('fold');
          const sym = h.get('sym');
          s.clear(P.void);
          s.text(2, 2, 'WAVEFOLD', P.dim);
          const cy = Math.floor(s.h / 2) + 4;
          for (let x = 2; x < s.w - 2; x++) {
            const nx = (x / (s.w - 4)) * 2 - 1;
            const yv = Math.tanh(Math.sin((nx * fold + sym * 0.65) * Math.PI * 0.5) * 1.1);
            const py = Math.max(12, Math.min(s.h - 4, Math.round(cy - yv * (s.h * 0.34))));
            s.px(x, py, P.gold);
          }
        });
      }
    }
  }
};`
  },
  {
    id: 'v2-bitcrush',
    name: { en: 'Lo-Fi Bitcrusher', zh: 'Lo-Fi 比特降采样器' },
    description: {
      en: 'Sample-and-hold decimation + bit-depth quantizer for crunchy retro digital grit.',
      zh: '采样保持降频与比特深度量化器，用于制造复古数字颗粒失真效果。'
    },
    code: `export default {
  id: 'v2-bitcrush',
  name: 'BITCRUSH',
  category: 'effect',
  hp: 8,
  poly: true,
  accent: '#00a9c9',
  description: 'Sample rate reducer and bit-depth quantizer.',

  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' },
    { id: 'ratecv', name: 'RATE CV', kind: 'cv' }
  ],
  outputs: [
    { id: 'out', name: 'OUT', kind: 'audio' }
  ],
  params: [
    { id: 'bits', name: 'BITS', min: 2, max: 16, default: 6, step: 1 },
    { id: 'div', name: 'HOLD', min: 1, max: 32, default: 4, step: 1 },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 0.85 }
  ],
  live: { div: '_div' },

  init() {
    return { count: 0, held: 0, _div: 4 };
  },

  tick(i, o, p, s) {
    const dry = Math.max(-12, Math.min(12, i[0]));
    const div = Math.max(1, Math.min(48, Math.round(p[1] + i[1] * 2)));
    s._div = div;
    s.count += 1;
    if (s.count >= div) {
      s.count = 0;
      const levels = Math.pow(2, Math.max(2, Math.min(16, p[0])));
      const norm = Math.max(-1, Math.min(1, dry / 5));
      s.held = (Math.round(norm * levels) / levels) * 5;
    }
    o[0] = dry * (1 - p[2]) + s.held * p[2];
  },

  looks: {
    svga: {
      chrome: 'none',
      height: 400,
      accent: '#00a9c9',
      ui(root, h) {
        const k = h.svga, P = k.pal, W = h.width;
        k.frame({ sub: 'CRUSH' });
        const s = k.screen(8, 30, W - 16, 150);
        k.slider('bits', 8, 190, W - 16, { label: 'BITS', format: (v) => Math.round(v) + ' BIT' });
        k.slider('div', 8, 224, W - 16, { label: 'HOLD', format: (v) => '1/' + Math.round(v) });
        k.slider('mix', 8, 258, W - 16, { label: 'MIX', format: (v) => Math.round(v * 100) + '%' });
        k.bay(6, 304, W - 12, 90);
        k.jackRow([['in', 'in'], ['ratecv', 'in']], 6, 326, W - 12);
        k.jackRow([['out', 'out']], 6, 366, W - 12);
        k.tick(() => {
          const bits = Math.round(h.get('bits'));
          const div = Math.max(1, Math.round(h.live('div')));
          const steps = Math.pow(2, Math.min(6, bits));
          s.clear(P.void);
          s.text(2, 2, bits + 'B /' + div, P.ink);
          const cy = Math.floor(s.h / 2) + 4;
          for (let x = 2; x < s.w - 2; x++) {
            const hx = Math.floor(x / Math.max(1, Math.round(div / 2))) * Math.max(1, Math.round(div / 2));
            const raw = Math.sin((hx / (s.w - 4)) * Math.PI * 2);
            const q = Math.round(raw * steps) / steps;
            const py = Math.max(12, Math.min(s.h - 4, Math.round(cy - q * (s.h * 0.34))));
            s.px(x, py, P.a2 || P.ink);
          }
        });
      }
    }
  }
};`
  },
  {
    id: 'v2-sub-osc',
    name: { en: 'Sub Octave Synth', zh: '次八度厚重低音振荡器' },
    description: {
      en: '1V/oct tracking analog-style oscillator blending fundamental saw/sine with -1 and -2 octave sub square.',
      zh: '精准 1V/oct 跟踪的低音振荡器，可混合基频与低八度/低两八度方波次低音。'
    },
    code: `export default {
  id: 'v2-sub-osc',
  name: 'SUB-OSC',
  category: 'source',
  hp: 8,
  poly: true,
  accent: '#a6e22e',
  description: '1V/oct oscillator blending fundamental with -1 and -2 octave sub waves.',

  inputs: [
    { id: 'voct', name: '1V/OCT', kind: 'pitch' },
    { id: 'fm', name: 'FM', kind: 'audio' }
  ],
  outputs: [
    { id: 'out', name: 'MIX OUT', kind: 'audio' },
    { id: 'sub', name: 'SUB -1', kind: 'audio' }
  ],
  params: [
    { id: 'tune', name: 'TUNE', min: -2, max: 2, default: 0 },
    { id: 'sub1', name: 'SUB -1', min: 0, max: 1, default: 0.6 },
    { id: 'sub2', name: 'SUB -2', min: 0, max: 1, default: 0.25 }
  ],

  init(sr) {
    return { sr, p0: 0, p1: 0, p2: 0 };
  },

  tick(i, o, p, s) {
    const v = Math.max(-5, Math.min(7, i[0] + p[0] + i[1] * 0.08));
    const hz = Math.min(14000, Math.max(8, 261.625565 * Math.pow(2, v)));
    const dt = hz / s.sr;
    s.p0 = (s.p0 + dt) % 1;
    s.p1 = (s.p1 + dt * 0.5) % 1;
    s.p2 = (s.p2 + dt * 0.25) % 1;
    const fund = Math.sin(s.p0 * Math.PI * 2);
    const sub1 = s.p1 < 0.5 ? 1 : -1;
    const sub2 = s.p2 < 0.5 ? 1 : -1;
    const mix = (fund + sub1 * p[1] * 0.7 + sub2 * p[2] * 0.5) / (1 + p[1] * 0.7 + p[2] * 0.5);
    o[0] = mix * 5;
    o[1] = sub1 * 5;
  },

  looks: {
    svga: {
      chrome: 'none',
      height: 400,
      accent: '#a6e22e',
      ui(root, h) {
        const k = h.svga, P = k.pal, W = h.width;
        k.frame({ sub: 'SUB' });
        const s = k.screen(8, 30, W - 16, 150);
        k.slider('tune', 8, 190, W - 16, { label: 'TUNE', bipolar: true, format: (v) => v.toFixed(2) + 'V' });
        k.slider('sub1', 8, 224, W - 16, { label: 'SUB -1', format: (v) => Math.round(v * 100) + '%' });
        k.slider('sub2', 8, 258, W - 16, { label: 'SUB -2', format: (v) => Math.round(v * 100) + '%' });
        k.bay(6, 304, W - 12, 90);
        k.jackRow([['voct', 'in'], ['fm', 'in']], 6, 326, W - 12);
        k.jackRow([['out', 'out'], ['sub', 'out']], 6, 366, W - 12);
        k.tick(() => {
          const s1 = h.get('sub1'), s2 = h.get('sub2');
          s.clear(P.void);
          s.text(2, 2, 'SUB STACK', P.dim);
          const cy = Math.floor(s.h / 2) + 4;
          for (let x = 2; x < s.w - 2; x++) {
            const ph = (x / (s.w - 4)) * 2;
            const f = Math.sin(ph * Math.PI * 2);
            const o1 = (ph * 0.5) % 1 < 0.5 ? 1 : -1;
            const o2 = (ph * 0.25) % 1 < 0.5 ? 1 : -1;
            const mix = (f + o1 * s1 * 0.7 + o2 * s2 * 0.5) / (1 + s1 * 0.7 + s2 * 0.5);
            const py = Math.max(12, Math.min(s.h - 4, Math.round(cy - mix * (s.h * 0.34))));
            s.px(x, py, P.gold);
          }
        });
      }
    }
  }
};`
  },
  {
    id: 'v2-stereo-chorus',
    name: { en: 'Dual BBD Stereo Chorus', zh: '双路 BBD 立体声合唱' },
    description: {
      en: 'Smooth dual modulated delay line creating lush analog stereo widening from mono or stereo signals.',
      zh: '双路调制的模拟延迟线合唱效果器，将单声道或立体声扩展为宽广温暖的模拟合唱。'
    },
    code: `export default {
  id: 'v2-stereo-chorus',
  name: 'CHORUS',
  category: 'effect',
  hp: 8,
  poly: false,
  accent: '#8e5ad8',
  description: 'Dual modulated BBD stereo chorus.',

  inputs: [
    { id: 'in', name: 'IN', kind: 'audio' }
  ],
  outputs: [
    { id: 'l', name: 'OUT L', kind: 'audio' },
    { id: 'r', name: 'OUT R', kind: 'audio' }
  ],
  params: [
    { id: 'rate', name: 'RATE', min: 0.05, max: 5, default: 0.65, curve: 'exp' },
    { id: 'depth', name: 'DEPTH', min: 0, max: 1, default: 0.55 },
    { id: 'mix', name: 'MIX', min: 0, max: 1, default: 0.5 }
  ],

  init(sr) {
    const len = Math.max(512, Math.ceil(sr * 0.06));
    return { sr, buf: new Float32Array(len), len, idx: 0, ph: 0 };
  },

  tick(i, o, p, s) {
    const x = Math.tanh((i[0] || 0) * 0.15) * 6.5;
    s.buf[s.idx] = x;
    s.ph = (s.ph + p[0] / s.sr) % 1;
    const lfoL = 0.5 + 0.5 * Math.sin(s.ph * Math.PI * 2);
    const lfoR = 0.5 + 0.5 * Math.cos(s.ph * Math.PI * 2);
    const baseMs = 0.008;
    const modMs = 0.012 * p[1];
    const read = (delaySec) => {
      const d = Math.max(1, Math.min(s.len - 2, delaySec * s.sr));
      let pos = s.idx - d;
      if (pos < 0) pos += s.len;
      const i0 = Math.floor(pos) % s.len;
      const i1 = (i0 + 1) % s.len;
      const f = pos - Math.floor(pos);
      return s.buf[i0] * (1 - f) + s.buf[i1] * f;
    };
    const wL = read(baseMs + lfoL * modMs);
    const wR = read(baseMs + lfoR * modMs);
    s.idx = (s.idx + 1) % s.len;
    o[0] = x * (1 - p[2]) + wL * p[2];
    o[1] = x * (1 - p[2]) + wR * p[2];
  },

  looks: {
    svga: {
      chrome: 'none',
      height: 400,
      accent: '#8e5ad8',
      ui(root, h) {
        const k = h.svga, P = k.pal, W = h.width;
        k.frame({ sub: 'BBD' });
        const s = k.screen(8, 30, W - 16, 150);
        k.slider('rate', 8, 190, W - 16, { label: 'RATE', format: (v) => v.toFixed(2) + 'HZ' });
        k.slider('depth', 8, 224, W - 16, { label: 'DEPTH', format: (v) => Math.round(v * 100) + '%' });
        k.slider('mix', 8, 258, W - 16, { label: 'MIX', format: (v) => Math.round(v * 100) + '%' });
        k.bay(6, 304, W - 12, 90);
        k.jackRow([['in', 'in']], 6, 326, W - 12);
        k.jackRow([['l', 'out'], ['r', 'out']], 6, 366, W - 12);
        k.tick((t) => {
          const rate = h.get('rate'), depth = h.get('depth');
          s.clear(P.void);
          s.text(2, 2, 'BBD L/R', P.dim);
          const cy = Math.floor(s.h / 2) + 4;
          for (let x = 2; x < s.w - 2; x++) {
            const ph = (x / (s.w - 4)) * 2 + t * rate * 0.25;
            const y1 = Math.round(cy - Math.sin(ph * Math.PI * 2) * depth * (s.h * 0.28));
            const y2 = Math.round(cy - Math.cos(ph * Math.PI * 2) * depth * (s.h * 0.28));
            s.px(x, Math.max(12, Math.min(s.h - 4, y1)), P.ink);
            s.px(x, Math.max(12, Math.min(s.h - 4, y2)), P.gold);
          }
        });
      }
    }
  }
};`
  }
];
