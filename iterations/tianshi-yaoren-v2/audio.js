// 天师摇人 V2 · 声音与民俗法器合成器（零 404 回退 + visibilitychange 安全调度）
const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
const R = Math.random;

let ac = null;
let master = null;
let nbuf = null;
let nextBeat = 0;
let beat = 0;
let muted = false;
let simming = false;
let sayBusy = 0;

const lastSfx = {};
const clips = {};
const sayLast = {};

export function getClips() { return clips; }
export function isMuted() { return muted; }
export function setSimming(v) { simming = !!v; }
export function getAudioState() {
  return { hasContext: !!ac, state: ac ? ac.state : 'none', muted };
}

export function audio(paused = false) {
  if (simming || !AC) return;
  if (!ac) {
    ac = new AC();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ac.destination);
  }
  if (!paused && !muted && ac.state === 'suspended') {
    ac.resume().catch(() => {});
  }
}

export function setMuted(val, paused = false) {
  muted = !!val;
  if (master && ac) {
    master.gain.setValueAtTime(muted ? 0 : 0.9, ac.currentTime);
  }
  if (muted) {
    nextBeat = 0;
  } else if (!paused) {
    resumeAudio();
  }
  return muted;
}

export function pauseAudio() {
  nextBeat = 0;
  if (ac && ac.state === 'running') {
    ac.suspend().catch(() => {});
  }
}

export function resumeAudio() {
  nextBeat = 0;
  if (!simming && ac && ac.state === 'suspended' && !muted) {
    ac.resume().catch(() => {});
  }
}

export function rate(k, ms) {
  const n = performance.now();
  if (n - (lastSfx[k] || 0) < ms) return false;
  lastSfx[k] = n;
  return true;
}

export function tone(f1, f2, dur, type = 'sine', vol = 0.1, delay = 0) {
  if (!ac || simming || ac.state !== 'running') return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator();
  const gn = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(20, f1), t);
  if (f2 !== f1) {
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  }
  gn.gain.setValueAtTime(Math.max(0.001, vol), t);
  gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(gn);
  gn.connect(master);
  o.start(t);
  o.stop(t + dur + 0.025);
}

export function noise(dur, vol, freq, q = 1, delay = 0) {
  if (!ac || simming || ac.state !== 'running') return;
  if (!nbuf) {
    nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = nbuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
  }
  const t = ac.currentTime + delay;
  const s = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const gn = ac.createGain();
  s.buffer = nbuf;
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  gn.gain.setValueAtTime(Math.max(0.001, vol), t);
  gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f);
  f.connect(gn);
  gn.connect(master);
  s.start(t, R() * 0.45, dur + 0.05);
}

/* ---------------- 民俗法器原语（铜磬 / 三清铃 / 法钟 / 铜锣 / 木鱼） ---------------- */
function qing(freq = 660, dur = 0.72, vol = 0.11, delay = 0) {
  // 铜磬：基频 + 非谐泛音 2.756× 与 5.404×，带有空灵拍频余韵
  tone(freq, freq * 0.997, dur, 'sine', vol, delay);
  tone(freq * 2.756, freq * 2.75, dur * 0.55, 'sine', vol * 0.42, delay);
  tone(freq * 5.404, freq * 5.38, dur * 0.28, 'sine', vol * 0.18, delay);
}

function sanqingBell(delay = 0, vol = 0.09) {
  // 三清手铃：高频清脆三连微颤
  [0, 0.06, 0.12].forEach((d, idx) => {
    const f = 1980 + idx * 340;
    tone(f, f * 0.98, 0.24, 'sine', vol * (1 - idx * 0.18), delay + d);
    tone(f * 1.51, f * 1.5, 0.16, 'triangle', vol * 0.35, delay + d);
  });
}

function templeBell(freq = 146.8, dur = 0.95, vol = 0.16, delay = 0) {
  // 法钟：低沉浑厚大钟
  tone(freq, freq * 0.992, dur, 'triangle', vol, delay);
  tone(freq * 2.01, freq * 2.0, dur * 0.75, 'sine', vol * 0.6, delay);
  tone(freq * 3.12, freq * 3.1, dur * 0.45, 'sine', vol * 0.25, delay);
  noise(0.08, vol * 0.35, freq * 5, 2.5, delay);
}

function gong(delay = 0, vol = 0.17) {
  // 大铙铜锣：惊威低频下弯 + 金石噪声
  tone(175, 118, 0.85, 'sawtooth', vol * 0.45, delay);
  tone(260, 190, 0.7, 'triangle', vol * 0.55, delay);
  noise(0.65, vol * 0.75, 620, 0.8, delay);
  noise(0.45, vol * 0.5, 1450, 1.4, delay + 0.03);
}

function muyu(pitch = 1, delay = 0, vol = 0.18) {
  tone(440 * pitch, 255 * pitch, 0.085, 'triangle', vol, delay);
  noise(0.035, vol * 0.55, 1850 * pitch, 3.2, delay);
}

const MOTIFS = {
  open: () => {
    templeBell(164.8, 0.7, 0.14, 0);
    muyu(1.15, 0.08, 0.16);
    sanqingBell(0.18, 0.08);
  },
  win: () => {
    qing(587.3, 0.45, 0.09, 0);
    qing(880, 0.55, 0.1, 0.08);
    sanqingBell(0.14, 0.07);
  },
  zhongkui: () => {
    gong(0, 0.18);
    templeBell(130.8, 1.0, 0.18, 0.04);
    qing(1046.5, 0.8, 0.11, 0.18);
  },
  awake: () => {
    sanqingBell(0, 0.09);
    qing(659.2, 0.55, 0.1, 0.07);
    qing(987.8, 0.68, 0.11, 0.16);
    qing(1318.5, 0.85, 0.12, 0.26);
  },
  nogold: () => {
    muyu(0.75, 0, 0.14);
    muyu(0.65, 0.12, 0.14);
    qing(392, 0.35, 0.06, 0.22);
  },
  miss: () => {
    muyu(0.85, 0, 0.13);
    tone(293.7, 220, 0.2, 'triangle', 0.07, 0.08);
  },
  warn: () => {
    sanqingBell(0, 0.11);
    sanqingBell(0.18, 0.11);
    templeBell(196, 0.5, 0.14, 0.1);
  },
  boss: () => {
    gong(0, 0.19);
    templeBell(110, 1.1, 0.18, 0.12);
  },
  victory: () => {
    templeBell(196, 0.9, 0.15, 0);
    [523.3, 659.3, 784, 1046.5].forEach((f, i) => qing(f, 0.75, 0.09, 0.08 + i * 0.11));
    sanqingBell(0.55, 0.08);
  },
  defeat: () => {
    gong(0, 0.14);
    [440, 392, 329.6, 261.6].forEach((f, i) => templeBell(f * 0.5, 0.55, 0.11, 0.06 + i * 0.15));
  },
  tribulation: () => {
    gong(0, 0.2);
    noise(0.55, 0.16, 480, 0.7, 0.04);
    templeBell(123.5, 1.0, 0.17, 0.15);
    sanqingBell(0.32, 0.09);
  },
  twinboss: () => {
    gong(0, 0.18);
    qing(740, 0.6, 0.09, 0.08);
    templeBell(138.6, 0.9, 0.16, 0.2);
  },
  curse: () => {
    tone(240, 110, 0.4, 'sawtooth', 0.08, 0);
    qing(466.2, 0.55, 0.08, 0.08);
  },
};

export function playFolkMotif(motif = 'open') {
  if (!ac || muted || simming || ac.state !== 'running') return;
  const fn = MOTIFS[motif] || MOTIFS.open;
  fn();
}

export const sfx = {
  wood: (p = 1) => muyu(p, 0, 0.18),
  pull: () => {
    tone(160, 520, 0.22, 'sawtooth', 0.07);
    noise(0.25, 0.08, 900, 0.8);
  },
  stop: (c) => sfx.wood(0.9 + c * 0.16),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.01, 0.18, 'triangle', 0.13, i * 0.06)),
  jackpot: () => {
    [262, 330, 392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f * 1.03, 0.5, 'sawtooth', 0.06, i * 0.05));
    tone(90, 40, 0.7, 'sine', 0.3);
    noise(0.8, 0.2, 400, 0.5);
  },
  zap: () => {
    if (rate('zap', 60)) {
      tone(1500, 240, 0.1, 'sawtooth', 0.045);
      noise(0.08, 0.08, 3200, 2);
    }
  },
  thud: () => {
    if (rate('thud', 80)) {
      tone(150, 40, 0.24, 'sine', 0.22);
      noise(0.12, 0.1, 240, 1);
    }
  },
  coin: () => {
    if (rate('coin', 55)) tone(1320, 1860, 0.08, 'sine', 0.06);
  },
  hit: () => {
    if (rate('hit', 45)) noise(0.05, 0.06, 1400, 2);
  },
  crit: () => {
    if (rate('crit', 65)) {
      tone(1480, 2240, 0.11, 'triangle', 0.08);
      qing(1760, 0.18, 0.045, 0);
    }
  },
  mirror: () => {
    if (rate('mirror', 70)) {
      tone(1240, 1860, 0.14, 'sine', 0.06);
      tone(2480, 1960, 0.11, 'triangle', 0.04, 0.02);
    }
  },
  bellWave: () => {
    if (rate('bellWave', 110)) {
      sanqingBell(0, 0.085);
      qing(880, 0.38, 0.08, 0.04);
      tone(180, 75, 0.22, 'sine', 0.14, 0);
    }
  },
  brushSeal: () => {
    if (rate('brushSeal', 110)) {
      noise(0.12, 0.09, 2600, 1.8);
      tone(330, 620, 0.15, 'triangle', 0.08, 0.02);
    }
  },
  tribulation: () => {
    if (rate('tribulation', 300)) {
      MOTIFS.tribulation();
    }
  },
  silence: () => {
    if (rate('silence', 200)) {
      tone(280, 95, 0.32, 'sawtooth', 0.11);
      tone(370, 125, 0.28, 'square', 0.05, 0.04);
    }
  },
  merge: () => {
    tone(240, 900, 0.26, 'triangle', 0.14);
    tone(900, 1400, 0.2, 'sine', 0.1, 0.12);
  },
  awake: () => {
    [392, 523, 659, 784, 1046, 1568].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.1, i * 0.05));
    noise(0.5, 0.1, 2600, 1);
  },
  deny: () => tone(190, 90, 0.2, 'sawtooth', 0.12),
  hurt: () => {
    tone(120, 50, 0.3, 'square', 0.14);
    noise(0.2, 0.16, 300, 0.7);
  },
  lock: () => {
    tone(300, 80, 0.3, 'sawtooth', 0.12);
    tone(420, 110, 0.3, 'square', 0.06, 0.05);
  },
  boss: () => {
    tone(70, 50, 1.2, 'sawtooth', 0.16);
    tone(105, 74, 1.2, 'sawtooth', 0.1, 0.1);
    noise(1, 0.12, 200, 0.5);
  },
  over: (ok) => (ok ? [523, 659, 784, 1046, 1318] : [392, 349, 311, 262, 196]).forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.13, i * 0.16)),
};

// 背景：木鱼打点 + 五声音阶的拨弦
const TUNE = [0, null, 7, null, 5, null, 3, 5, 0, null, 10, null, 7, 5, 3, null, 0, null, 3, null, 5, 7, 5, null, 3, null, 0, null, -2, null, 0, null];

export function music(state, active, paused = false) {
  if (!ac || ac.state !== 'running' || state !== 'play' || muted || paused || (typeof document !== 'undefined' && document.hidden)) {
    nextBeat = 0;
    return;
  }
  if (!nextBeat || nextBeat < ac.currentTime - 0.1) {
    nextBeat = ac.currentTime + 0.08;
  }
  const step = active ? 0.21 : 0.27;
  let guard = 0;
  while (nextBeat < ac.currentTime + 0.15 && guard++ < 4) {
    const d = Math.max(0, nextBeat - ac.currentTime);
    const n = TUNE[beat % TUNE.length];
    if (n !== null) {
      const f = 220 * 2 ** (n / 12);
      tone(f, f, 0.5, 'triangle', 0.035, d);
      tone(f * 2, f * 2, 0.2, 'sine', 0.012, d);
    }
    if (beat % 4 === 0) {
      tone(430, 260, 0.07, 'triangle', 0.05, d);
    }
    if (beat % 8 === 0) {
      tone(55, 55, 0.9, 'sine', 0.07, d);
    }
    beat++;
    nextBeat += step;
  }
}

// 预置清单，防止首帧语音比 manifest fetch 更早到达
const DEFAULT_VOICE_MAP = {
  '开坛摇人': { id: 'v00', available: true, motif: 'open' },
  '中了中了': { id: 'v01', available: false, motif: 'win' },
  '天师来啦': { id: 'v02', available: false, motif: 'zhongkui' },
  '渡劫成功': { id: 'v03', available: false, motif: 'awake' },
  '香火不够啦': { id: 'v04', available: false, motif: 'nogold' },
  '又没中': { id: 'v05', available: false, motif: 'miss' },
  '顶住顶住': { id: 'v06', available: false, motif: 'warn' },
  '大家伙来啦': { id: 'v07', available: false, motif: 'boss' },
  '镇妖大捷': { id: 'v08', available: false, motif: 'victory' },
  '结界破啦': { id: 'v09', available: false, motif: 'defeat' },
  '天劫降临': { id: 'v10', available: false, motif: 'tribulation' },
  '黑白双煞': { id: 'v11', available: false, motif: 'twinboss' },
  '转轴受咒': { id: 'v12', available: false, motif: 'curse' },
};
for (const k in DEFAULT_VOICE_MAP) clips[k] = { ...DEFAULT_VOICE_MAP[k] };

if (typeof fetch === 'function') {
  fetch('voice/index.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((idx) => {
      if (!idx) return;
      for (const t in idx) {
        const entry = typeof idx[t] === 'string' ? { id: idx[t], available: false } : idx[t];
        const prev = clips[t] || {};
        clips[t] = {
          ...prev,
          id: entry.id || prev.id,
          dur: entry.dur || prev.dur,
          available: entry.available === true,
          motif: entry.motif || prev.motif || 'open',
        };
      }
    })
    .catch(() => {});
}

export function say(text, gap = 0, paused = false) {
  if (!ac || muted || simming || paused) return;
  const c = clips[text];
  const now = performance.now();
  if (!c || now < sayBusy || (gap && now - (sayLast[text] || 0) < gap)) return;
  sayLast[text] = now;
  sayBusy = now + 1100;

  const playNow = () => {
    if (!ac || muted || simming || ac.state !== 'running') return;
    if (c.available !== true) {
      playFolkMotif(c.motif || 'open');
      return;
    }

    const p = c.buf
      ? Promise.resolve(c.buf)
      : fetch('voice/' + c.id + '.mp3')
          .then((r) => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.arrayBuffer();
          })
          .then((a) => ac.decodeAudioData(a))
          .then((b) => (c.buf = b));

    p.then((b) => {
      if (muted || simming || !ac || ac.state !== 'running') return;
      const s = ac.createBufferSource();
      const gn = ac.createGain();
      s.buffer = b;
      gn.gain.value = 1.15;
      s.connect(gn);
      gn.connect(master);
      s.start();
    }).catch(() => {
      c.available = false;
      playFolkMotif(c.motif || 'open');
    });
  };

  if (ac.state === 'suspended') {
    ac.resume().then(() => playNow()).catch(() => {});
  } else {
    playNow();
  }
}
