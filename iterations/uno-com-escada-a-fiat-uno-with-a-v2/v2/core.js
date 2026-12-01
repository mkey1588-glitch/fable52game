(function (root) {
  'use strict';

  const STORAGE_KEY_LAPS = 'unoescada.v2.laps';
  const STORAGE_KEY_PREFS = 'unoescada.v2.prefs';
  const LEGACY_KEY_BEST = 'uno-melhor';
  const SUPPORTED_LANGS = ['pt', 'zh', 'en'];
  const CONDITIONS = ['dry', 'wet'];
  const RIVAL_MODES = ['off', 'ai', 'ghost'];
  const QUALITY_MODES = ['auto', 'high', 'eco'];

  const LADDER_DRAG_SHARE = 0.145;
  const TOTAL_CDA = 0.62;
  const LADDER_CDA = TOTAL_CDA * LADDER_DRAG_SHARE;

  const I18N = {
    pt: {
      pageTitle: 'Uno com Escada V2 — Circuito',
      title: 'Uno com escada',
      subtitle: 'Fiat Uno Mille EP 1996 · circuito · V2',
      loading: 'carregando…',
      genTrack: 'gerando circuito…',
      genSky: 'gerando céu…',
      genScene: 'gerando cenário…',
      hint: 'W acelera · S freia/ré · A/D faz curvas · Espaço freio de mão · C câmera · R volta à pista',
      kbTitle: 'Teclado',
      padTitle: 'Controle',
      toolsTitle: 'Ferramentas',
      kbRows: [
        ['W ou ↑', 'acelera'],
        ['S ou ↓', 'freia e dá ré'],
        ['A D ou ← →', 'faz curvas'],
        ['Espaço', 'freio de mão'],
        ['C', 'troca a câmera'],
        ['V (segurar)', 'olha para trás'],
        ['R', 'devolve o carro à pista'],
        ['Esc', 'pausa e abre este menu'],
      ],
      padRows: [
        ['Gatilho direito', 'acelera'],
        ['Gatilho esquerdo', 'freia e dá ré'],
        ['Analógico esquerdo', 'faz curvas'],
        ['A', 'freio de mão'],
        ['Y', 'troca a câmera'],
        ['RB (segurar)', 'olha para trás'],
        ['X', 'devolve o carro à pista'],
        ['Start', 'abre este menu'],
      ],
      toolsRows: [
        ['M', 'liga e desliga o som'],
        ['H', 'estatísticas de desempenho'],
        ['B', 'benchmark (volta roteirizada de 60 s)'],
        ['F', 'assistir à volta roteirizada'],
        ['1 a 6', 'poses fixas'],
      ],
      autoGearNote: 'Câmbio automático · a volta conta ao cruzar a linha de largada',
      btnStart: 'Começar',
      btnContinue: 'Continuar',
      btnDrive: 'Voltar a dirigir',
      btnBench: 'Benchmark',
      btnBenchRepeat: 'Repetir benchmark',
      btnReplay: 'Volta Fita',
      btnPause: 'Menu',
      btnReset: 'Pista',
      btnCam: 'Câm',
      btnMute: 'Som',
      btnMuted: 'Mudo',
      tagBench: 'Benchmark: volta roteirizada de 60 s · Esc cancela',
      tagReplay: 'Volta roteirizada · R assume o volante · Esc menu',
      tagPose: 'Pose {n} · {name} · 1 a 6 trocam · Esc volta a dirigir',
      hudSpeed: 'VEL',
      hudGear: 'MARCHA',
      hudRpm: 'RPM',
      hudLap: 'VOLTA',
      hudLast: 'ÚLTIMA',
      hudBest: 'MELHOR',
      hudLadder: 'ESCADA +14,5% ARRASTO',
      hudLadderSub: '{n} N aero',
      hudCondLabel: 'Pista',
      hudCondDry: 'Asfalto Seco',
      hudCondWet: 'Pós-Chuva',
      hudRivalLabel: 'Oponente',
      hudRivalOff: 'Solo',
      hudRivalAi: 'Rival IA',
      hudRivalGhost: 'Fantasma',
      hudGapLabel: 'DIF',
      hudQualityLabel: 'Qualidade',
      hudQualityAuto: 'Auto',
      hudQualityHigh: 'Alta',
      hudQualityEco: 'Eco',
      hudTouchToggle: 'Controles Toque',
      hudPaused: 'PAUSA',
      stripLap: 'VOLTA',
      stripLast: 'ÚLTIMA',
      stripBest: 'MELHOR',
      stripFps: 'QPS',
      stripFrame: 'QUADRO',
      stripGpu: 'GPU',
      recTitle: 'Recordes por Condição de Pista',
      recDry: 'Asfalto Seco',
      recWet: 'Pós-Chuva (Molhado)',
      recBestLap: 'Melhor Volta',
      recTopSpeed: 'Velocidade Máx.',
      recLapsCount: 'Voltas',
      recNone: '-:--.--',
      recNewBest: 'Novo Recorde de Volta!',
      recNewTop: 'Nova Máxima!',
      touchLeft: '◄',
      touchRight: '►',
      touchGas: 'ACEL',
      touchBrake: 'FREIO',
      touchHb: 'MÃO',
      touchCam: 'CÂM',
      touchReset: 'PISTA',
      benchCalc: 'Benchmark · calculando…',
      benchTitle: 'Benchmark · volta roteirizada de 60 s · {res}',
      benchFrame: 'Tempo de quadro',
      benchGpu: 'Tempo de GPU',
      benchAvg: 'média (ms)',
      benchP99: 'percentil 99 (ms)',
      benchMax: 'máximo (ms)',
      benchUnavail: 'indisponível neste navegador',
      benchSummary: '{over} de {total} quadros passaram de 16,7 ms · {fps} QPS',
      gpuTitle: 'WebGPU necessário para o circuito 3D',
      gpuBadge: 'Diagnóstico de Hardware',
      gpuReasonNoApi: 'Este navegador ou perfil atual não expõe a API navigator.gpu (WebGPU).',
      gpuReasonNoAdapter: 'Nenhum adaptador gráfico WebGPU compatível foi encontrado neste dispositivo.',
      gpuReasonNoFeature: 'A GPU atual não possui o recurso obrigatório float32-filterable para o renderizador diferido.',
      gpuReasonUnknown: 'Falha ao inicializar o contexto gráfico WebGPU: {msg}',
      gpuGuideTitle: 'Como iniciar com WebGPU completo',
      gpuGuideSteps: [
        'Use Google Chrome ou Microsoft Edge 113+ com aceleração por hardware ativada, ou Safari 26+.',
        'Em Linux / Chromium flags, ative chrome://flags/#enable-unsafe-webgpu se necessário.',
        'Garanta que a guia não esteja em modo de economia extrema sem GPU dedicada.',
      ],
      gpuRetry: 'Tentar WebGPU novamente',
      gpuSimBtn: 'Abrir Simulador de Telemetria Offline',
      gpuSimHide: 'Ocultar Simulador Offline',
      gpuSimDesc: 'Prévia física offline (120 Hz): arrasto da escada no teto, aderência Seco vs Pós-Chuva e recordes locais.',
      gpuSimAccel: 'Acelerar / Frear',
    },
    zh: {
      pageTitle: '车顶架梯的菲亚特 Uno V2 — 赛道计时',
      title: '车顶架梯的 Uno',
      subtitle: 'Fiat Uno Mille EP 1996 · 赛道计时 · V2',
      loading: '加载中…',
      genTrack: '正在生成赛道…',
      genSky: '正在烘焙天空大气…',
      genScene: '正在生成场景…',
      hint: 'W 加速 · S 刹车/倒车 · A/D 转向 · 空格 手刹 · C 切换视角 · R 复位赛道',
      kbTitle: '键盘操作',
      padTitle: '手柄操作',
      toolsTitle: '工具快捷键',
      kbRows: [
        ['W 或 ↑', '油门加速'],
        ['S 或 ↓', '刹车与倒车'],
        ['A D 或 ← →', '左右转向'],
        ['空格 Space', '手刹漂移'],
        ['C', '切换视角（追尾/引擎盖/电视转播）'],
        ['V（按住）', '向后回看'],
        ['R', '重置车辆回赛道'],
        ['Esc', '暂停并打开菜单'],
      ],
      padRows: [
        ['右扳机 RT', '油门加速'],
        ['左扳机 LT', '刹车与倒车'],
        ['左摇杆', '左右转向'],
        ['A 键', '手刹'],
        ['Y 键', '切换视角'],
        ['RB（按住）', '向后回看'],
        ['X 键', '重置回赛道'],
        ['Start 键', '打开菜单'],
      ],
      toolsRows: [
        ['M', '静音 / 开启引擎声浪'],
        ['H', '显示性能帧率统计'],
        ['B', '60 秒脚本基准测试'],
        ['F', '观看官方脚本回放圈'],
        ['1 至 6', '切换固定摄影机位'],
      ],
      autoGearNote: '自动变速箱 · 越过起跑线即开始有效计时',
      btnStart: '开始驾驶',
      btnContinue: '继续驾驶',
      btnDrive: '重新发车',
      btnBench: '性能基准测试',
      btnBenchRepeat: '重测基准',
      btnReplay: '脚本回放',
      btnPause: '菜单',
      btnReset: '复位',
      btnCam: '视角',
      btnMute: '声音',
      btnMuted: '静音',
      tagBench: '性能基准测试：60 秒脚本圈 · Esc 取消',
      tagReplay: '脚本回放模式 · 按 R 接管方向盘 · Esc 打开菜单',
      tagPose: '摄影机位 {n} · {name} · 1-6 切换 · Esc 返回驾驶',
      hudSpeed: '时速',
      hudGear: '挡位',
      hudRpm: '转速',
      hudLap: '当前圈',
      hudLast: '上一圈',
      hudBest: '最佳圈',
      hudLadder: '车顶铝梯 +14.5% 风阻',
      hudLadderSub: '{n} N 气动阻力',
      hudCondLabel: '路况',
      hudCondDry: '干燥柏油',
      hudCondWet: '雨后湿滑',
      hudRivalLabel: '对手模式',
      hudRivalOff: '单人计时',
      hudRivalAi: 'AI 对手',
      hudRivalGhost: '幽灵车',
      hudGapLabel: '差距',
      hudQualityLabel: '画质',
      hudQualityAuto: '自适应',
      hudQualityHigh: '高画质',
      hudQualityEco: '节能帧',
      hudTouchToggle: '触屏按键',
      hudPaused: '已暂停',
      stripLap: '当前',
      stripLast: '上圈',
      stripBest: '最佳',
      stripFps: '帧率',
      stripFrame: '帧时',
      stripGpu: 'GPU',
      recTitle: '分路况赛道纪录',
      recDry: '干燥柏油',
      recWet: '雨后湿滑',
      recBestLap: '最佳圈速',
      recTopSpeed: '最高极速',
      recLapsCount: '完成圈数',
      recNone: '-:--.--',
      recNewBest: '刷新最佳圈速！',
      recNewTop: '刷新最高极速！',
      touchLeft: '◄',
      touchRight: '►',
      touchGas: '油门',
      touchBrake: '刹车',
      touchHb: '手刹',
      touchCam: '视角',
      touchReset: '复位',
      benchCalc: '性能基准测试 · 计算中…',
      benchTitle: '基准测试 · 60 秒脚本圈 · {res}',
      benchFrame: '帧耗时',
      benchGpu: 'GPU 耗时',
      benchAvg: '均值 (ms)',
      benchP99: 'P99 (ms)',
      benchMax: '峰值 (ms)',
      benchUnavail: '当前浏览器不支持',
      benchSummary: '{over} / {total} 帧超过 16.7 ms · 平均 {fps} FPS',
      gpuTitle: '3D 渲染引擎需要浏览器 WebGPU 支持',
      gpuBadge: '图形能力检测',
      gpuReasonNoApi: '当前浏览器或无头环境未暴露 navigator.gpu (WebGPU) 接口。',
      gpuReasonNoAdapter: '当前设备未找到可用的 WebGPU 图形适配器。',
      gpuReasonNoFeature: '当前 GPU 缺少延迟渲染管线必需的 float32-filterable 特性。',
      gpuReasonUnknown: 'WebGPU 图形上下文初始化失败：{msg}',
      gpuGuideTitle: '启用完整 WebGPU 渲染指引',
      gpuGuideSteps: [
        '请使用 Chrome / Edge 113+ 并确保开启硬件加速，或使用 Safari 26+。',
        '若在 Linux / 特定内核下，可在 chrome://flags/#enable-unsafe-webgpu 开启实验支持。',
        '支持 WebGPU 的环境下将自动保留完整延迟渲染、阴影级联与体积天空管线。',
      ],
      gpuRetry: '重新检测 WebGPU',
      gpuSimBtn: '打开离线遥测与物理模拟器',
      gpuSimHide: '收起离线模拟器',
      gpuSimDesc: '离线物理预览：实时计算车顶铝梯气动阻力、干/湿路面抓地力差异与本地纪录保存。',
      gpuSimAccel: '油门 / 刹车',
    },
    en: {
      pageTitle: 'Uno com Escada V2 — Circuit Time Trial',
      title: 'Uno with a Ladder',
      subtitle: 'Fiat Uno Mille EP 1996 · race circuit · V2',
      loading: 'loading…',
      genTrack: 'generating circuit…',
      genSky: 'baking sky atmosphere…',
      genScene: 'building scenery…',
      hint: 'W accelerate · S brake/reverse · A/D steer · Space handbrake · C camera · R reset to track',
      kbTitle: 'Keyboard',
      padTitle: 'Gamepad',
      toolsTitle: 'Tools',
      kbRows: [
        ['W or ↑', 'accelerate'],
        ['S or ↓', 'brake & reverse'],
        ['A D or ← →', 'steer'],
        ['Space', 'handbrake'],
        ['C', 'switch camera'],
        ['V (hold)', 'look back'],
        ['R', 'reset car to track'],
        ['Esc', 'pause & open menu'],
      ],
      padRows: [
        ['Right Trigger', 'accelerate'],
        ['Left Trigger', 'brake & reverse'],
        ['Left Stick', 'steer'],
        ['A', 'handbrake'],
        ['Y', 'switch camera'],
        ['RB (hold)', 'look back'],
        ['X', 'reset car to track'],
        ['Start', 'open menu'],
      ],
      toolsRows: [
        ['M', 'mute / unmute audio'],
        ['H', 'performance telemetry'],
        ['B', 'benchmark (60 s scripted lap)'],
        ['F', 'watch scripted lap replay'],
        ['1 to 6', 'fixed camera poses'],
      ],
      autoGearNote: 'Automatic gearbox · laps count when crossing the start/finish line',
      btnStart: 'Start Race',
      btnContinue: 'Continue',
      btnDrive: 'Drive Again',
      btnBench: 'Benchmark',
      btnBenchRepeat: 'Repeat Benchmark',
      btnReplay: 'Watch Replay',
      btnPause: 'Menu',
      btnReset: 'Reset',
      btnCam: 'Cam',
      btnMute: 'Audio',
      btnMuted: 'Muted',
      tagBench: 'Benchmark: 60 s scripted lap · Esc cancels',
      tagReplay: 'Scripted Replay · R takes the wheel · Esc menu',
      tagPose: 'Pose {n} · {name} · 1-6 switch · Esc return to drive',
      hudSpeed: 'SPD',
      hudGear: 'GEAR',
      hudRpm: 'RPM',
      hudLap: 'LAP',
      hudLast: 'LAST',
      hudBest: 'BEST',
      hudLadder: 'LADDER +14.5% DRAG',
      hudLadderSub: '{n} N aero',
      hudCondLabel: 'Track',
      hudCondDry: 'Dry Asphalt',
      hudCondWet: 'Wet Post-Rain',
      hudRivalLabel: 'Opponent',
      hudRivalOff: 'Solo',
      hudRivalAi: 'AI Rival',
      hudRivalGhost: 'Ghost Lap',
      hudGapLabel: 'GAP',
      hudQualityLabel: 'Quality',
      hudQualityAuto: 'Auto',
      hudQualityHigh: 'High',
      hudQualityEco: 'Eco',
      hudTouchToggle: 'Touch Pad',
      hudPaused: 'PAUSED',
      stripLap: 'LAP',
      stripLast: 'LAST',
      stripBest: 'BEST',
      stripFps: 'FPS',
      stripFrame: 'FRAME',
      stripGpu: 'GPU',
      recTitle: 'Records by Track Condition',
      recDry: 'Dry Asphalt',
      recWet: 'Wet Post-Rain',
      recBestLap: 'Best Lap',
      recTopSpeed: 'Top Speed',
      recLapsCount: 'Laps',
      recNone: '-:--.--',
      recNewBest: 'New Best Lap!',
      recNewTop: 'New Top Speed!',
      touchLeft: '◄',
      touchRight: '►',
      touchGas: 'GAS',
      touchBrake: 'BRK',
      touchHb: 'HB',
      touchCam: 'CAM',
      touchReset: 'RST',
      benchCalc: 'Benchmark · calculating…',
      benchTitle: 'Benchmark · 60 s scripted lap · {res}',
      benchFrame: 'Frame time',
      benchGpu: 'GPU time',
      benchAvg: 'avg (ms)',
      benchP99: 'p99 (ms)',
      benchMax: 'max (ms)',
      benchUnavail: 'unavailable in this browser',
      benchSummary: '{over} of {total} frames exceeded 16.7 ms · {fps} FPS',
      gpuTitle: 'WebGPU required for the 3D circuit',
      gpuBadge: 'Capability Check',
      gpuReasonNoApi: 'This browser profile does not expose navigator.gpu (WebGPU).',
      gpuReasonNoAdapter: 'No compatible WebGPU graphics adapter was found on this device.',
      gpuReasonNoFeature: 'The active GPU lacks the required float32-filterable feature for deferred lighting.',
      gpuReasonUnknown: 'Failed to initialize WebGPU context: {msg}',
      gpuGuideTitle: 'How to launch with full WebGPU',
      gpuGuideSteps: [
        'Use Google Chrome or Microsoft Edge 113+ with hardware acceleration enabled, or Safari 26+.',
        'On Linux / Chromium flags, enable chrome://flags/#enable-unsafe-webgpu if needed.',
        'When WebGPU is supported, the full deferred renderer, 3-cascade shadows & sky pipeline run untouched.',
      ],
      gpuRetry: 'Retry WebGPU Check',
      gpuSimBtn: 'Open Offline Telemetry Simulator',
      gpuSimHide: 'Hide Offline Simulator',
      gpuSimDesc: 'Offline 120 Hz telemetry preview: roof-ladder aero drag, Dry vs Wet grip & local record persistence.',
      gpuSimAccel: 'Throttle / Brake',
    },
  };

  function normalizeLang(lang) {
    if (typeof lang !== 'string') return 'pt';
    const l = lang.toLowerCase().slice(0, 2);
    return SUPPORTED_LANGS.indexOf(l) >= 0 ? l : 'pt';
  }

  function detectDefaultLang(navLang) {
    if (typeof navLang !== 'string' || !navLang) return 'pt';
    const l = navLang.toLowerCase();
    if (l.startsWith('zh')) return 'zh';
    if (l.startsWith('en')) return 'en';
    if (l.startsWith('pt')) return 'pt';
    return 'en';
  }

  function t(lang, key, vars) {
    const l = normalizeLang(lang);
    const dict = I18N[l] || I18N.pt;
    let val = dict[key];
    if (val === undefined) val = I18N.pt[key];
    if (typeof val !== 'string') return val;
    if (vars) {
      for (const k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          val = val.split('{' + k + '}').join(String(vars[k]));
        }
      }
    }
    return val;
  }

  function createEmptyRecords() {
    return {
      dry: { bestLap: 0, topSpeed: 0, lapsCount: 0 },
      wet: { bestLap: 0, topSpeed: 0, lapsCount: 0 },
    };
  }

  function sanitizeRecEntry(raw) {
    const out = { bestLap: 0, topSpeed: 0, lapsCount: 0 };
    if (!raw || typeof raw !== 'object') return out;
    const bl = Number(raw.bestLap);
    if (Number.isFinite(bl) && bl > 15 && bl < 3600) out.bestLap = Math.round(bl * 1000) / 1000;
    const ts = Number(raw.topSpeed);
    if (Number.isFinite(ts) && ts > 0 && ts < 400) out.topSpeed = Math.round(ts * 10) / 10;
    const lc = Number(raw.lapsCount);
    if (Number.isFinite(lc) && lc >= 0 && lc < 1000000) out.lapsCount = Math.floor(lc);
    return out;
  }

  function loadRecords(storage) {
    const base = createEmptyRecords();
    if (!storage || typeof storage.getItem !== 'function') return base;
    try {
      const raw = storage.getItem(STORAGE_KEY_LAPS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          base.dry = sanitizeRecEntry(parsed.dry);
          base.wet = sanitizeRecEntry(parsed.wet);
          return base;
        }
      }
      // Safe migration from legacy 'uno-melhor' key
      const legacy = Number(storage.getItem(LEGACY_KEY_BEST));
      if (Number.isFinite(legacy) && legacy > 20 && legacy < 600) {
        base.dry.bestLap = Math.round(legacy * 1000) / 1000;
      }
    } catch (_err) {
      return createEmptyRecords();
    }
    return base;
  }

  function saveRecords(storage, records) {
    if (!storage || typeof storage.setItem !== 'function') return false;
    try {
      const clean = {
        dry: sanitizeRecEntry(records && records.dry),
        wet: sanitizeRecEntry(records && records.wet),
      };
      storage.setItem(STORAGE_KEY_LAPS, JSON.stringify(clean));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function recordLapAndSpeed(records, condition, sample) {
    const cond = condition === 'wet' ? 'wet' : 'dry';
    const next = {
      dry: sanitizeRecEntry(records && records.dry),
      wet: sanitizeRecEntry(records && records.wet),
    };
    const entry = next[cond];
    let isNewBestLap = false;
    let isNewTopSpeed = false;
    if (sample && typeof sample === 'object') {
      const lap = Number(sample.lapTime);
      if (Number.isFinite(lap) && lap > 15 && lap < 3600) {
        entry.lapsCount += 1;
        if (entry.bestLap === 0 || lap < entry.bestLap) {
          entry.bestLap = Math.round(lap * 1000) / 1000;
          isNewBestLap = true;
        }
      }
      const spd = Number(sample.topSpeedKmh);
      if (Number.isFinite(spd) && spd > 0 && spd < 400 && spd > entry.topSpeed) {
        entry.topSpeed = Math.round(spd * 10) / 10;
        isNewTopSpeed = true;
      }
    }
    return { records: next, isNewBestLap, isNewTopSpeed };
  }

  function defaultPrefs(navLang) {
    return {
      lang: detectDefaultLang(navLang),
      condition: 'dry',
      rivalMode: 'off',
      quality: 'auto',
      touchOverride: null,
    };
  }

  function loadPrefs(storage, navLang) {
    const base = defaultPrefs(navLang);
    if (!storage || typeof storage.getItem !== 'function') return base;
    try {
      const raw = storage.getItem(STORAGE_KEY_PREFS);
      if (!raw) return base;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return base;
      if (SUPPORTED_LANGS.indexOf(p.lang) >= 0) base.lang = p.lang;
      if (CONDITIONS.indexOf(p.condition) >= 0) base.condition = p.condition;
      if (RIVAL_MODES.indexOf(p.rivalMode) >= 0) base.rivalMode = p.rivalMode;
      if (QUALITY_MODES.indexOf(p.quality) >= 0) base.quality = p.quality;
      if (typeof p.touchOverride === 'boolean') base.touchOverride = p.touchOverride;
    } catch (_err) {
      return defaultPrefs(navLang);
    }
    return base;
  }

  function savePrefs(storage, prefs) {
    if (!storage || typeof storage.setItem !== 'function') return false;
    try {
      const clean = {
        lang: SUPPORTED_LANGS.indexOf(prefs && prefs.lang) >= 0 ? prefs.lang : 'pt',
        condition: CONDITIONS.indexOf(prefs && prefs.condition) >= 0 ? prefs.condition : 'dry',
        rivalMode: RIVAL_MODES.indexOf(prefs && prefs.rivalMode) >= 0 ? prefs.rivalMode : 'off',
        quality: QUALITY_MODES.indexOf(prefs && prefs.quality) >= 0 ? prefs.quality : 'auto',
        touchOverride: typeof (prefs && prefs.touchOverride) === 'boolean' ? prefs.touchOverride : null,
      };
      storage.setItem(STORAGE_KEY_PREFS, JSON.stringify(clean));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function computeLadderDrag(speedMs) {
    const v = Number.isFinite(speedMs) ? Math.max(0, speedMs) : 0;
    const totalDragN = 0.5 * 1.2 * TOTAL_CDA * v * v;
    const ladderDragN = 0.5 * 1.2 * LADDER_CDA * v * v;
    return {
      totalDragN,
      ladderDragN,
      ladderPct: Math.round(LADDER_DRAG_SHARE * 1000) / 10,
      cdALadder: LADDER_CDA,
    };
  }

  function computeTrackGripMultiplier(condition, localWetness) {
    if (condition !== 'wet') return 1.0;
    const w = Number.isFinite(localWetness) ? Math.max(0, Math.min(1, localWetness)) : 0;
    const eff = Math.max(w, 0.78);
    return Math.max(0.72, Math.min(1.0, 1.0 - 0.24 * eff));
  }

  function formatLapTime(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '-:--.--';
    let cs = Math.round(sec * 100);
    if (cs > 59999) cs = 59999;
    const m = Math.floor(cs / 6000);
    const s = Math.floor(cs / 100) % 60;
    const c = cs % 100;
    return m + ':' + (s < 10 ? '0' + s : s) + '.' + (c < 10 ? '0' + c : c);
  }

  function formatGapTime(deltaSec) {
    if (!Number.isFinite(deltaSec)) return '--';
    const clamped = Math.max(-99.99, Math.min(99.99, deltaSec));
    const sign = clamped > 0.005 ? '+' : clamped < -0.005 ? '-' : '±';
    return sign + Math.abs(clamped).toFixed(2) + 's';
  }

  function diagnoseWebGpuError(err, hasNavigatorGpu) {
    const msg = err && err.message ? String(err.message) : String(err || '');
    if (!hasNavigatorGpu || /indispon[ií]vel|not supported|no navigator\.gpu/i.test(msg)) {
      return { code: 'no_api', key: 'gpuReasonNoApi', message: msg };
    }
    if (/adaptador|adapter/i.test(msg)) {
      return { code: 'no_adapter', key: 'gpuReasonNoAdapter', message: msg };
    }
    if (/float32-filterable/i.test(msg)) {
      return { code: 'missing_feature', key: 'gpuReasonNoFeature', message: msg };
    }
    return { code: 'unknown', key: 'gpuReasonUnknown', message: msg };
  }

  function createAdaptivePerf(mode) {
    return {
      mode: QUALITY_MODES.indexOf(mode) >= 0 ? mode : 'auto',
      ecoActive: mode === 'eco',
      emaMs: 16.67,
      slowStreak: 0,
      fastStreak: 0,
    };
  }

  function stepAdaptivePerf(state, frameMs) {
    if (!state) return false;
    if (state.mode === 'high') { state.ecoActive = false; return false; }
    if (state.mode === 'eco') { state.ecoActive = true; return true; }
    const dt = Number.isFinite(frameMs) && frameMs > 0 && frameMs < 200 ? frameMs : 16.67;
    state.emaMs = state.emaMs * 0.92 + dt * 0.08;
    if (state.emaMs > 24.5) {
      state.slowStreak += 1;
      state.fastStreak = 0;
      if (state.slowStreak >= 45) state.ecoActive = true;
    } else if (state.emaMs < 15.2) {
      state.fastStreak += 1;
      state.slowStreak = 0;
      if (state.fastStreak >= 120) state.ecoActive = false;
    } else {
      state.slowStreak = Math.max(0, state.slowStreak - 1);
      state.fastStreak = Math.max(0, state.fastStreak - 1);
    }
    return state.ecoActive;
  }

  const api = {
    STORAGE_KEY_LAPS,
    STORAGE_KEY_PREFS,
    LEGACY_KEY_BEST,
    SUPPORTED_LANGS,
    CONDITIONS,
    RIVAL_MODES,
    QUALITY_MODES,
    LADDER_DRAG_SHARE,
    LADDER_CDA,
    I18N,
    normalizeLang,
    detectDefaultLang,
    t,
    createEmptyRecords,
    loadRecords,
    saveRecords,
    recordLapAndSpeed,
    loadPrefs,
    savePrefs,
    computeLadderDrag,
    computeTrackGripMultiplier,
    formatLapTime,
    formatGapTime,
    diagnoseWebGpuError,
    createAdaptivePerf,
    stepAdaptivePerf,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.UNO_V2 = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
