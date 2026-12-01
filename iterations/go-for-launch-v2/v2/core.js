(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.GFLCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_PREFIX = 'goforlaunch.v2.';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cloneSafe(obj, fallback) {
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (e) {
      return fallback !== undefined ? fallback : null;
    }
  }

  function sanitizeSettings(raw, browserLang) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const defLang = typeof browserLang === 'string' && /^zh/i.test(browserLang) ? 'zh' : 'en';
    const diff = Number.isInteger(r.diff) ? clamp(r.diff, 0, 2) : clamp(Math.round(fin(r.diff, 1)), 0, 2);
    const voice = r.voice === 'speech' || r.voice === 'off' || r.voice === 'synth' ? r.voice : 'synth';
    const lang = r.lang === 'zh' || r.lang === 'en' ? r.lang : defLang;
    const quality = r.quality === 'high' || r.quality === 'med' || r.quality === 'low' || r.quality === 'auto' ? r.quality : 'auto';
    return {
      diff,
      sound: r.sound === undefined ? true : Boolean(r.sound),
      voice,
      lang,
      cadet: r.cadet === undefined ? null : Boolean(r.cadet),
      injectFaults: Boolean(r.injectFaults),
      quality,
    };
  }

  function sanitizeBest(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    for (const id of ['cadet', 'pilot', 'commander']) {
      const e = raw[id];
      if (e && typeof e === 'object') {
        const score = Math.max(0, Math.round(fin(e.score, -1)));
        if (score >= 0 && Number.isFinite(e.score)) {
          out[id] = {
            score,
            grade: typeof e.grade === 'string' ? e.grade.slice(0, 32) : 'NOMINAL',
            rank: typeof e.rank === 'string' && /^[SABCF]$/.test(e.rank) ? e.rank : 'B',
            when: typeof e.when === 'string' ? e.when.slice(0, 16) : '',
          };
        }
      }
    }
    return out;
  }

  function sanitizeRecord(r) {
    if (!r || typeof r !== 'object') return null;
    const rank = typeof r.rank === 'string' && /^[SABCF]$/.test(r.rank) ? r.rank : 'C';
    const tdvRaw = r.tdv;
    const tdv = typeof tdvRaw === 'number' && Number.isFinite(tdvRaw) ? Math.max(0, +tdvRaw.toFixed(2)) : null;
    return {
      id: typeof r.id === 'string' && r.id ? r.id.slice(0, 40) : 'rec_' + Math.round(fin(r.ts, Date.now())),
      ts: Math.max(0, Math.round(fin(r.ts, Date.now()))),
      date: typeof r.date === 'string' ? r.date.slice(0, 24) : '',
      diff: r.diff === 'cadet' || r.diff === 'pilot' || r.diff === 'commander' ? r.diff : 'pilot',
      stage: clamp(Math.round(fin(r.stage, 0)), 0, 7),
      mode: r.mode === 'drill' || r.mode === 'stage' ? r.mode : 'mission',
      fault: typeof r.fault === 'string' ? r.fault.slice(0, 24) : '',
      rank,
      grade: typeof r.grade === 'string' ? r.grade.slice(0, 32) : 'NOMINAL',
      score: Math.max(0, Math.round(fin(r.score, 0))),
      flightTimeSec: Math.max(0, +fin(r.flightTimeSec, 0).toFixed(1)),
      fuelMarginPct: clamp(Math.round(fin(r.fuelMarginPct, 0)), 0, 100),
      alarmCount: Math.max(0, Math.round(fin(r.alarmCount, 0))),
      tdv,
      hit: Math.max(0, Math.round(fin(r.hit, 0))),
      total: Math.max(0, Math.round(fin(r.total, 0))),
      outcome: r.outcome === 'failed' ? 'failed' : 'landed',
    };
  }

  function sanitizeRecords(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const item of raw) {
      const clean = sanitizeRecord(item);
      if (clean) out.push(clean);
      if (out.length >= 30) break;
    }
    return out;
  }

  function createStore(storageRef) {
    const getStorage = () => {
      if (storageRef) return storageRef;
      try {
        return typeof localStorage !== 'undefined' ? localStorage : null;
      } catch (e) {
        return null;
      }
    };
    return {
      prefix: STORAGE_PREFIX,
      get(key, fallback) {
        try {
          const s = getStorage();
          if (!s) return fallback;
          const v = s.getItem(STORAGE_PREFIX + key);
          if (v == null) return fallback;
          return JSON.parse(v);
        } catch (e) {
          return fallback;
        }
      },
      set(key, val) {
        try {
          const s = getStorage();
          if (!s) return false;
          s.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
          return true;
        } catch (e) {
          return false;
        }
      },
      getRecords() {
        return sanitizeRecords(this.get('records', []));
      },
      appendRecord(rec) {
        const clean = sanitizeRecord(rec);
        if (!clean) return this.getRecords();
        const list = this.getRecords();
        list.unshift(clean);
        const trimmed = list.slice(0, 30);
        this.set('records', trimmed);
        return trimmed;
      },
      clearRecords() {
        this.set('records', []);
        return [];
      },
    };
  }

  // ── Adaptive Performance / Quality Scaling ──
  function createPerfMonitor(initialTier) {
    return {
      tier: initialTier == null ? 2 : clamp(Math.round(initialTier), 0, 2),
      samples: [],
      cooldown: 0,
      fps: 60,
      dprCap() {
        return this.tier === 2 ? 1.6 : this.tier === 1 ? 1.2 : 0.9;
      },
      particleScale() {
        return this.tier === 2 ? 1.0 : this.tier === 1 ? 0.65 : 0.4;
      },
      recordFrame(dt, qualityMode) {
        if (!(dt > 0 && dt < 0.25)) return false;
        this.samples.push(dt);
        if (this.samples.length > 60) this.samples.shift();
        if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);
        const avgDt = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
        this.fps = avgDt > 0 ? Math.round(1 / avgDt) : 60;
        if (qualityMode && qualityMode !== 'auto') {
          const target = qualityMode === 'high' ? 2 : qualityMode === 'med' ? 1 : 0;
          if (target !== this.tier) { this.tier = target; return true; }
          return false;
        }
        if (this.samples.length >= 45 && this.cooldown <= 0) {
          if (this.fps < 38 && this.tier > 0) {
            this.tier--;
            this.cooldown = 4;
            this.samples.length = 0;
            return true;
          }
          if (this.fps > 56 && this.tier < 2) {
            this.tier++;
            this.cooldown = 8;
            this.samples.length = 0;
            return true;
          }
        }
        return false;
      },
    };
  }

  // ── Blackbox Telemetry & S/A/B/C Astronaut Rating ──
  function computeRating(metrics) {
    const outcome = metrics.outcome || 'landed';
    if (outcome === 'failed') return 'F';
    const hitRate = clamp(fin(metrics.hitRate, 0), 0, 1);
    const resAvg = clamp(fin(metrics.resAvg, 0), 0, 1);
    const landQ = clamp(fin(metrics.landQ, 0), 0, 1);
    const tdv = fin(metrics.tdv, 9);
    const retries = Math.max(0, Math.round(fin(metrics.retries, 0)));
    const alarms = Math.max(0, Math.round(fin(metrics.alarmCount, 0)));
    const comp = 0.5 * hitRate + 0.3 * resAvg + 0.2 * landQ - retries * 0.08;
    if (comp >= 0.87 && retries === 0 && tdv <= 2.4 && alarms <= 8) return 'S';
    if (comp >= 0.72) return 'A';
    if (comp >= 0.54) return 'B';
    return 'C';
  }

  function computeBlackboxReport(input) {
    const ts = Array.isArray(input.tasks) ? input.tasks : [];
    const hit = ts.filter(t => t && t.ok);
    const miss = ts.filter(t => t && !t.ok);
    const timed = hit.filter(t => t.timed);
    const avgRt = timed.length ? timed.reduce((a, t) => a + fin(t.rt, 0), 0) / timed.length : 0;
    const bestRt = timed.length ? Math.min(...timed.map(t => fin(t.rt, 0))) : 0;
    const marks = ts.filter(t => (t.kind === 'mark' || t.kind === 'hold') && t.err != null && t.ok);
    const avgErr = marks.length ? marks.reduce((a, t) => a + Math.abs(fin(t.err, 0)), 0) / marks.length : null;
    const byKind = {};
    for (const t of ts) {
      const b = byKind[t.kind] || (byKind[t.kind] = [0, 0]);
      b[1]++;
      if (t.ok) b[0]++;
    }
    const res = input.resources || { hull: 100, o2: 100, fuel: 100, course: 100 };
    const hull = clamp(fin(res.hull, 0), 0, 100);
    const o2 = clamp(fin(res.o2, 0), 0, 100);
    const fuel = clamp(fin(res.fuel, 0), 0, 100);
    const course = clamp(fin(res.course, 0), 0, 100);
    const Ld = input.landing || { tdv: 9, tdx: 1, haz: 1, cutOk: false, off: true };
    const outcome = input.outcome === 'failed' ? 'failed' : 'landed';
    const landQ = outcome === 'failed'
      ? 0
      : clamp(1 - (fin(Ld.tdv, 9) - 1.2) / 4, 0, 1) * (Ld.off ? 0.6 : 1) * (fin(Ld.haz, 0) > 0.4 ? 0.7 : 1) * (Ld.cutOk ? 1 : 0.8);
    const pts = hit.reduce((a, t) => a + 60 + 140 * clamp(fin(t.q, 0), 0, 1), 0);
    const resPts = (hull + o2 + fuel + course) * 6;
    const landPts = 1500 * landQ;
    const diffScore = fin(input.diff && input.diff.score, 1);
    const retries = Math.max(0, Math.round(fin(input.retries, 0)));
    const score = Math.max(0, Math.round((pts + resPts + landPts) * diffScore - retries * 500));
    const hitRate = ts.length ? hit.length / ts.length : 0;
    const resAvg = (hull + o2 + fuel + course) / 400;
    const comp = 0.5 * hitRate + 0.3 * resAvg + 0.2 * landQ;
    const grade = outcome === 'failed'
      ? 'ABORTED'
      : comp >= 0.88 ? 'TEXTBOOK' : comp >= 0.74 ? 'NOMINAL' : comp >= 0.58 ? 'ROUGH BUT DOWN' : 'WALKED AWAY';
    const alarmCount = Math.max(0, Math.round(fin(input.alarmCount, 0)));
    const flightTimeSec = Math.max(0, +fin(input.flightTimeSec, 0).toFixed(1));
    const tdv = outcome === 'landed' ? +fin(Ld.tdv, 0).toFixed(2) : null;
    const rank = computeRating({
      outcome,
      hitRate,
      resAvg,
      landQ,
      tdv: tdv == null ? 9 : tdv,
      retries,
      alarmCount,
    });
    return {
      score,
      grade,
      rank,
      hit: hit.length,
      miss: miss.length,
      total: ts.length,
      hitRate,
      avgRt,
      bestRt,
      avgErr,
      byKind,
      retries,
      landQ,
      tdv,
      flightTimeSec,
      fuelMarginPct: Math.round(fuel),
      alarmCount,
      outcome,
    };
  }

  // ── Stage & Fault Drill Metadata ──
  const STAGE_META = [
    { id: 'board', idx: 0, enName: 'BOARDING', zhName: '登舱检查', enCap: 'Pre-launch checks', zhCap: '发射前检查' },
    { id: 'count', idx: 1, enName: 'COUNTDOWN', zhName: '倒计时升空', enCap: 'Countdown and liftoff', zhCap: '倒计时与点火升空' },
    { id: 'climb', idx: 2, enName: 'ASCENT', zhName: '上升入轨', enCap: 'Climb to orbit', zhCap: '爬升入轨' },
    { id: 'orbit', idx: 3, enName: 'ORBIT', zhName: '地球轨道', enCap: 'Earth orbit and the burn for the Moon', zhCap: '地球停泊轨道与地月转移点火' },
    { id: 'coast', idx: 4, enName: 'COAST', zhName: '地月滑行', enCap: 'Translunar coast', zhCap: '地月转移滑行段' },
    { id: 'descent', idx: 5, enName: 'DESCENT', zhName: '环月下降', enCap: 'Lunar orbit and descent', zhCap: '环月轨道与动力下降' },
    { id: 'landing', idx: 6, enName: 'LANDING', zhName: '月面着陆', enCap: 'Final approach', zhCap: '最终进近与着陆' },
    { id: 'touch', idx: 7, enName: 'SURFACE', zhName: '月面确认', enCap: 'Touchdown', zhCap: '月面着陆确认' },
  ];

  const FAULT_DEFS = [
    { id: 'random', enName: 'RANDOMIZED ANOMALY', zhName: '随机故障注入', enDesc: 'Injects a randomized bus drop, cabin leak, or stuck thruster.', zhDesc: '随机触发总线掉电、座舱泄漏或推力器卡滞。' },
    { id: 'bus_drop', enName: 'BUS B DROP', zhName: 'B总线掉电', enDesc: 'Bus B voltage collapse: catch sync needle [N], then cycle ELEC [4].', zhDesc: 'B总线欠压掉电：在绿区锁定同步指针 [N]，再切换电源开关 [4]。' },
    { id: 'cabin_leak', enName: 'CABIN LEAK', zhName: '座舱失压泄漏', enDesc: 'Rapid pressure drop: pump sealant [P] rapidly to seal the hull.', zhDesc: '座舱压力骤降：快速按压手动密封泵 [P] 止住泄漏。' },
    { id: 'thruster_stuck', enName: 'THRUSTER STUCK', zhName: '推力器卡滞', enDesc: 'RCS valve stuck open: reset alarm [M], null drift [←↑→↓], isolate valve [QWEASD].', zhDesc: '姿控阀卡滞喷流：消除主警报 [M]，稳住姿态 [←↑→↓]，输入隔离码。' },
  ];

  // ── Bilingual I18N Dictionary (100% EN / ZH Key Alignment) ──
  const I18N = {
    en: {
      'ui.kicker': 'KESTREL · ONE SEAT · EARTH TO THE MOON',
      'ui.title': 'GO FOR LAUNCH',
      'ui.sub': 'Mission control will talk you all the way there. When they call it, your hands have about a second.',
      'ui.begin': 'BEGIN MISSION',
      'ui.soundOn': 'SOUND: ON',
      'ui.soundOff': 'SOUND: OFF',
      'ui.voiceSynth': 'RADIO VOICE: RADIO MURMUR',
      'ui.voiceSpeech': 'RADIO VOICE: SPOKEN',
      'ui.voiceOff': 'RADIO VOICE: TEXT ONLY',
      'ui.controls': 'CONTROLS',
      'ui.drillBtn': 'STAGE JUMP / FAULT DRILL',
      'ui.recordsBtn': 'BLACKBOX LOG',
      'ui.langLabel': '中文',
      'ui.cadetBtnTitle': 'Cadet Instrument Spotlight (?)',
      'ui.hint': '◄ ► CHOOSE DIFFICULTY · ESC PAUSES IN FLIGHT · ? TOGGLES CADET SPOTLIGHT',
      'ui.diff.cadet.name': 'CADET',
      'ui.diff.cadet.desc': 'Longer windows. Lit switches. One thing at a time.',
      'ui.diff.pilot.name': 'PILOT',
      'ui.diff.pilot.desc': 'The flight as written. Two calls at once late on.',
      'ui.diff.commander.name': 'COMMANDER',
      'ui.diff.commander.desc': 'Short windows. No hints. Mistakes cost more.',
      'ui.notFlown': 'NOT FLOWN',
      'ui.best': 'BEST',
      'ui.newBest': 'NEW BEST',
      'ui.helpTitle': 'CONTROLS',
      'ui.help.k1': 'Flip a systems switch when control calls it',
      'ui.help.k2': 'Engine button: press on the mark, hold for a timed burn, cut at touchdown',
      'ui.help.k3': 'Proceed: staging, jettison, confirm',
      'ui.help.k4': 'Master alarm reset',
      'ui.help.k5': 'Guidance computer keys, pressed in the order shown',
      'ui.help.k6': 'Manual pump: tap fast',
      'ui.help.k7': 'Latch the sweeping needle inside the green',
      'ui.help.k8': 'Antenna slew: hold, release in the green',
      'ui.help.k9': 'Hand controller: keep the marker in the ring',
      'ui.help.k10': 'Descent thrust during the landing',
      'ui.help.k11': 'Toggle Cadet interactive instrument spotlight',
      'ui.help.k12': 'Pause',
      'ui.helpNote': 'On a phone or tablet, hold it sideways and touch the instrument itself: the switch, the button, the pump handle, the hand controller. Every call lights up the instrument it belongs to, with the time you have left running down along its top edge.',
      'ui.close': 'CLOSE',
      'ui.pauseTitle': 'HOLD · MISSION PAUSED',
      'ui.resume': 'RESUME',
      'ui.pauseRetry': 'RESTART THIS STAGE',
      'ui.pauseRestart': 'RESTART MISSION',
      'ui.pauseDrill': 'INJECT FAULT DRILL',
      'ui.pauseCadetOn': 'CADET SPOTLIGHT: ON',
      'ui.pauseCadetOff': 'CADET SPOTLIGHT: OFF',
      'ui.pauseQuit': 'QUIT TO TITLE',
      'ui.failTitle': 'MISSION FAILED',
      'ui.failWhyTitle': 'WHAT USED IT UP',
      'ui.retryStage': 'RETRY STAGE',
      'ui.newMission': 'NEW MISSION',
      'ui.quitTitle': 'TITLE',
      'ui.repTitle': 'MISSION REPORT · KESTREL IS ON THE MOON',
      'ui.repReact': 'REACTION',
      'ui.repTasks': 'TASKS',
      'ui.repShip': 'THE SHIP',
      'ui.repLogTitle': 'FLIGHT LOG · WHAT IT COST',
      'ui.repCleanLog': 'Nothing to log. Flight is framing this one.',
      'ui.repAvgReact': 'average reaction',
      'ui.repFastest': 'Fastest',
      'ui.repHits': 'Tasks hit',
      'ui.repMisses': 'Tasks missed',
      'ui.repErr': 'Off the mark by',
      'ui.repRetries': 'Stage retries',
      'ui.repFlyAgain': 'FLY AGAIN',
      'ui.rotate': 'TURN YOUR PHONE SIDEWAYS\nTHE COCKPIT IS WIDE',

      'drill.title': 'FLIGHT SIMULATOR · STAGE JUMP & FAULT DRILL',
      'drill.stageHead': 'SELECT MISSION PHASE (1–8)',
      'drill.faultHead': 'EMERGENCY FAULT DRILL',
      'drill.injectToggle': 'RANDOMIZE ANOMALIES DURING FLIGHT',
      'drill.launchStage': 'LAUNCH STAGE',
      'drill.runFault': 'START FAULT DRILL',
      'drill.desc': 'Jump directly to any of the 8 mission phases, or launch an immediate Emergency Fault Drill to train recovery under pressure.',
      'drill.complete': 'FAULT DRILL COMPLETE',
      'drill.passed': 'ANOMALY CONTAINED · VEHICLE STABLE',
      'drill.failed': 'RECOVERY INCOMPLETE · MARGIN LOST',

      'records.title': 'BLACKBOX TELEMETRY & FLIGHT RECORDS',
      'records.empty': 'No blackbox telemetry recorded yet. Complete a flight or fault drill to save your astronaut rating.',
      'records.clear': 'CLEAR LOG',
      'records.export': 'EXPORT JSON',
      'records.rank': 'ASTRONAUT RATING',
      'records.time': 'FLIGHT TIME',
      'records.fuel': 'FUEL MARGIN',
      'records.alarms': 'MASTER ALARMS',
      'records.tdv': 'TOUCHDOWN VEL',
      'records.na': 'N/A',
      'records.modeMission': 'MISSION',
      'records.modeStage': 'STAGE',
      'records.modeDrill': 'DRILL',

      'rating.S': 'CLASS S · RIGHT STUFF',
      'rating.A': 'CLASS A · MISSION READY',
      'rating.B': 'CLASS B · FLIGHT QUALIFIED',
      'rating.C': 'CLASS C · SURVIVED ON MARGIN',
      'rating.F': 'ABORT / LOST VEHICLE',

      'cockpit.cw': 'CAUTION / WARNING',
      'cockpit.fd': 'FLIGHT DATA',
      'cockpit.sys': 'SYSTEMS',
      'cockpit.att': 'ATTITUDE',
      'cockpit.psi': 'CABIN PSI',
      'cockpit.volts': 'BUS VOLTS',
      'cockpit.eng': 'ENGINE',
      'cockpit.pro': 'PROCEED',
      'cockpit.thr': 'THR',
      'cockpit.hdot': 'H-DOT',
      'cockpit.sync': 'SYNC',
      'cockpit.comp': 'GUIDANCE COMPUTER',
      'cockpit.master': 'MASTER',
      'cockpit.alarm': 'ALARM',
      'cockpit.noCall': 'NO CALL',
      'cockpit.press': 'PRESS',
      'cockpit.tapFast': 'TAP FAST',
      'cockpit.tap': 'TAP',
      'cockpit.holdSite': 'HOLD OVER SITE  ← →',
      'cockpit.nullDrift': 'NULL DRIFT  ← →',
      'cockpit.keepRing': 'KEEP MARKER IN RING',
      'cockpit.sband': 'S-BAND 2287.5',
      'cockpit.losFar': 'LOS · FAR SIDE',
      'cockpit.noCarrier': 'NO CARRIER',
      'cockpit.omniWeak': 'OMNI · WEAK',
      'cockpit.hgaLock': 'HGA LOCK',
      'cockpit.losCard': '■ LOSS OF SIGNAL ■',
      'cockpit.antLost': 'ANTENNA LOST LOCK',
      'cockpit.holdH': 'HOLD [H] · RELEASE IN GREEN',
      'cockpit.slew': 'SLEW',
      'cockpit.keySeq': 'KEY SEQUENCE',
      'cockpit.keyErr': 'KEY ERROR · RESTART',
      'cockpit.enterN': 'ENTER',
      'cockpit.latch': 'LATCH',
      'cockpit.relGreen': 'RELEASE IN GREEN',
      'cockpit.thrust': 'THRUST',
      'cockpit.burnBtn': 'BURN',
      'cockpit.engBtn': 'ENG',
      'cockpit.proBtn': 'PRO',
      'cockpit.mfdPad': 'VEHICLE STATUS',
      'cockpit.mfdAsc': 'ASCENT PROFILE',
      'cockpit.mfdOrb': 'GROUND TRACK',
      'cockpit.mfdSys': 'SYSTEMS',
      'cockpit.mfdDesc': 'POWERED DESCENT',
      'cockpit.mfdSitePick': 'SELECT LANDING SITE',
      'cockpit.mfdSiteLock': 'LANDING POINT',
      'cockpit.clear': 'CLEAR',
      'cockpit.fair': 'FAIR',
      'cockpit.rock': 'ROCK',
      'cockpit.pickHint': '◄ ► SELECT · ENTER',
      'cockpit.contact': 'CONTACT',
      'cockpit.cutEng': 'CUT ENGINE [SPACE]',
      'cockpit.holdUp': 'HOLD ↑ = THRUST',
      'cockpit.holdTag': ' · HOLD',
      'cockpit.stageOf': 'STAGE {0} OF 8',

      'sw.GUID': 'Guidance',
      'sw.COMM': 'Comms',
      'sw.PROP': 'Propulsion',
      'sw.ELEC': 'Electrical',
      'sw.LIFE': 'Life support',
      'sw.HYD': 'Hydraulics',
      'sw.RCS': 'RCS',
      'sw.RADAR': 'Radar',

      'kind.switch': 'Switch calls',
      'kind.press': 'Single keys',
      'kind.mark': 'On the mark',
      'kind.sequence': 'Key sequences',
      'kind.hold': 'Timed holds',
      'kind.pump': 'Manual pump',
      'kind.needle': 'Needle catches',
      'kind.track': 'Hand flying',
      'kind.site': 'Site selection',
      'kind.descent': 'The landing',

      'res.hull': 'HULL',
      'res.o2': 'OXYGEN',
      'res.fuel': 'FUEL',
      'res.course': 'COURSE',

      'grade.TEXTBOOK': 'TEXTBOOK',
      'grade.NOMINAL': 'NOMINAL',
      'grade.ROUGH BUT DOWN': 'ROUGH BUT DOWN',
      'grade.WALKED AWAY': 'WALKED AWAY',
      'grade.ABORTED': 'ABORTED',

      'flash.TOO SLOW': 'TOO SLOW',
      'flash.MISSED': 'MISSED',
      'flash.WRONG SWITCH': 'WRONG SWITCH',
      'flash.LATE': 'LATE',
      'flash.EARLY': 'EARLY',
      'flash.TOO LONG': 'TOO LONG',
      'flash.TOO SHORT': 'TOO SHORT',
      'flash.PRESSURE LOW': 'PRESSURE LOW',
      'flash.OUT OF BAND': 'OUT OF BAND',
      'flash.NO SELECTION': 'NO SELECTION',
      'flash.ROUGH GROUND': 'ROUGH GROUND',

      'cadet.badge': 'CADET SPOTLIGHT [?]',
      'cadet.standbyTitle': 'CADET ASSIST ACTIVE',
      'cadet.standbyBody': 'Standing by for Mission Control. Active instrument panels will spotlight automatically.',
      'cadet.switch': 'SYSTEMS SWITCH #{n} ({name}) · Press [{n}] or click switch',
      'cadet.press': 'KEY PRESS · Press [{key}] or click highlighted control',
      'cadet.mark': 'TIMED MARK · Press [{key}] right when bars align at zero',
      'cadet.sequence': 'GUIDANCE COMPUTER · Key in [Q W E A S D] in shown order',
      'cadet.hold': 'TIMED HOLD · Hold [{key}], release inside green band',
      'cadet.pump': 'MANUAL PUMP · Tap [P] or pump handle fast to build pressure',
      'cadet.needle': 'SYNC NEEDLE · Press [N] when needle enters the green arc',
      'cadet.track': 'HAND CONTROLLER · Use [← ↑ → ↓] or drag stick to center marker',
      'cadet.site': 'LANDING RADAR MFD · Use [◄ ►] + [ENTER] or tap a CLEAR site',
      'cadet.descent': 'LUNAR DESCENT · Hold [↑] for thrust, [← →] to align, [SPACE] on CONTACT',
    },
    zh: {
      'ui.kicker': '红隼号 · 单人座舱 · 地月远征',
      'ui.title': '准予发射',
      'ui.sub': '地面任务控制中心将全程为你领航。指令下达之时，你的双手只有约一秒的反应窗口。',
      'ui.begin': '开始任务',
      'ui.soundOn': '音效：开',
      'ui.soundOff': '音效：关',
      'ui.voiceSynth': '无线电语音：合成电台声',
      'ui.voiceSpeech': '无线电语音：系统朗读',
      'ui.voiceOff': '无线电语音：仅字幕',
      'ui.controls': '操作说明',
      'ui.drillBtn': '关卡直选 / 应急故障演练',
      'ui.recordsBtn': '黑匣子飞行档案',
      'ui.langLabel': 'EN',
      'ui.cadetBtnTitle': '学员仪表聚光引导 (?)',
      'ui.hint': '◄ ► 选择难度 · 飞行中按 ESC 暂停 · 按 ? 开关学员引导聚光灯',
      'ui.diff.cadet.name': '学员 (CADET)',
      'ui.diff.cadet.desc': '充裕操作窗口，开关高亮提示，一次只处理一项指令。',
      'ui.diff.pilot.name': '飞行员 (PILOT)',
      'ui.diff.pilot.desc': '标准航天流程，任务后段将出现双线并行应急处置。',
      'ui.diff.commander.name': '指令长 (COMMANDER)',
      'ui.diff.commander.desc': '极短窗口，无任何辅助提示，失误代价更高。',
      'ui.notFlown': '尚未执飞',
      'ui.best': '最佳',
      'ui.newBest': '新纪录',
      'ui.helpTitle': '驾驶舱操作说明',
      'ui.help.k1': '控制中心呼号时拨动对应的系统开关',
      'ui.help.k2': '引擎按钮：倒计时归零点火、按住定长燃烧、触月瞬间关机',
      'ui.help.k3': '推进确认：级间分离、逃逸塔抛离、程序确认',
      'ui.help.k4': '主警报复位按钮',
      'ui.help.k5': '制导计算机按键，按屏幕显示顺序输入指令码',
      'ui.help.k6': '手动增压/密封泵：快速连击',
      'ui.help.k7': '在指针扫过绿色区间时锁定同步表',
      'ui.help.k8': '高增益天线扫描：按住直到进入绿区松开',
      'ui.help.k9': '姿态操纵杆：将光标保持在目标圆环内',
      'ui.help.k10': '月面着陆阶段控制下降发动机推力',
      'ui.help.k11': '开关学员仪表聚光高亮引导层',
      'ui.help.k12': '暂停任务',
      'ui.helpNote': '在手机或平板上请横屏握持，直接点击座舱仪表本身：拨动开关、按下按钮、拉动泵柄或拖动操纵杆。每次指令都会点亮对应仪表，顶部进度条实时倒数剩余时间。',
      'ui.close': '关闭',
      'ui.pauseTitle': '任务暂停 · 保持待命',
      'ui.resume': '继续任务',
      'ui.pauseRetry': '重飞本阶段',
      'ui.pauseRestart': '从头开始任务',
      'ui.pauseDrill': '立即注入随机故障演练',
      'ui.pauseCadetOn': '学员聚光引导：开',
      'ui.pauseCadetOff': '学员聚光引导：关',
      'ui.pauseQuit': '返回主菜单',
      'ui.failTitle': '任务终止',
      'ui.failWhyTitle': '余量损耗原因',
      'ui.retryStage': '重飞阶段',
      'ui.newMission': '重新开始任务',
      'ui.quitTitle': '主菜单',
      'ui.repTitle': '任务报告 · 红隼号已着陆月球',
      'ui.repReact': '响应表现',
      'ui.repTasks': '指令统计',
      'ui.repShip': '飞船状态',
      'ui.repLogTitle': '飞行日志 · 损耗明细',
      'ui.repCleanLog': '零失误完美飞行，控制中心将这份记录裱进了相框。',
      'ui.repAvgReact': '平均反应时间',
      'ui.repFastest': '最快反应',
      'ui.repHits': '指令成功',
      'ui.repMisses': '指令失误',
      'ui.repErr': '正点/时长误差',
      'ui.repRetries': '阶段重飞次数',
      'ui.repFlyAgain': '再次升空',
      'ui.rotate': '请横屏握持设备\n驾驶舱仪表需要宽屏视野',

      'drill.title': '飞行模拟器 · 关卡直选与应急故障演练',
      'drill.stageHead': '选择任务阶段 (1–8)',
      'drill.faultHead': '应急故障注入演练',
      'drill.injectToggle': '全程飞行中随机注入额外突发故障',
      'drill.launchStage': '进入所选阶段',
      'drill.runFault': '立即启动故障演练',
      'drill.desc': '可直接跳转至 8 个飞行阶段中的任意阶段进行专项练习，或立即注入总线掉电、座舱失压、推力器卡滞等应急故障进行高压演练。',
      'drill.complete': '故障演练完成',
      'drill.passed': '异常已受控 · 飞行器恢复稳定',
      'drill.failed': '处置未完成 · 余量出现损失',

      'records.title': '黑匣子遥测数据与宇航员评级档案',
      'records.empty': '暂无黑匣子飞行记录。完成登月任务或故障演练后将自动保存宇航员评级与黑匣子数据。',
      'records.clear': '清空记录',
      'records.export': '导出 JSON',
      'records.rank': '宇航员综合评级',
      'records.time': '任务总耗时',
      'records.fuel': '剩余燃料余量',
      'records.alarms': '主警报触发',
      'records.tdv': '触月垂直速度',
      'records.na': '无',
      'records.modeMission': '完整任务',
      'records.modeStage': '阶段练习',
      'records.modeDrill': '故障演练',

      'rating.S': 'S 级 · 王牌宇航员',
      'rating.A': 'A 级 · 资深指令长',
      'rating.B': 'B 级 · 合格飞行员',
      'rating.C': 'C 级 · 惊险生还',
      'rating.F': '任务中止 / 坠毁',

      'cockpit.cw': '告警 / 警告面板',
      'cockpit.fd': '飞行数据',
      'cockpit.sys': '系统开关',
      'cockpit.att': '姿态仪',
      'cockpit.psi': '座舱气压 PSI',
      'cockpit.volts': '总线电压',
      'cockpit.eng': '发动机',
      'cockpit.pro': '确认推进',
      'cockpit.thr': '推力',
      'cockpit.hdot': '垂速',
      'cockpit.sync': '同步锁',
      'cockpit.comp': '制导计算机',
      'cockpit.master': '主警报',
      'cockpit.alarm': '复位',
      'cockpit.noCall': '无待命指令',
      'cockpit.press': '压力',
      'cockpit.tapFast': '快速连按',
      'cockpit.tap': '按压',
      'cockpit.holdSite': '保持在着陆点上方 ← →',
      'cockpit.nullDrift': '消除横向漂移 ← →',
      'cockpit.keepRing': '将光标保持在绿环内',
      'cockpit.sband': 'S波段 2287.5',
      'cockpit.losFar': '失联 · 月球背面',
      'cockpit.noCarrier': '无载波信号',
      'cockpit.omniWeak': '全向天线 · 弱信号',
      'cockpit.hgaLock': '高增益锁定',
      'cockpit.losCard': '■ 通讯信号丢失 ■',
      'cockpit.antLost': '天线失去锁定',
      'cockpit.holdH': '按住 [H] · 绿区松开',
      'cockpit.slew': '追踪',
      'cockpit.keySeq': '按键序列',
      'cockpit.keyErr': '键序错误 · 请重输',
      'cockpit.enterN': '已输入',
      'cockpit.latch': '锁定',
      'cockpit.relGreen': '进入绿区松开',
      'cockpit.thrust': '推力',
      'cockpit.burnBtn': '燃烧',
      'cockpit.engBtn': '点火',
      'cockpit.proBtn': '确认',
      'cockpit.mfdPad': '发射台状态',
      'cockpit.mfdAsc': '上升剖面',
      'cockpit.mfdOrb': '星下点轨迹',
      'cockpit.mfdSys': '系统遥测',
      'cockpit.mfdDesc': '动力下降剖面',
      'cockpit.mfdSitePick': '选择月面着陆点',
      'cockpit.mfdSiteLock': '着陆瞄准点',
      'cockpit.clear': '平坦',
      'cockpit.fair': '较平',
      'cockpit.rock': '乱石',
      'cockpit.pickHint': '◄ ► 选择 · ENTER 确认',
      'cockpit.contact': '触月灯',
      'cockpit.cutEng': '立即关机 [SPACE]',
      'cockpit.holdUp': '按住 ↑ = 推力',
      'cockpit.holdTag': ' · 保持',
      'cockpit.stageOf': '第 {0} / 8 阶段',

      'sw.GUID': '制导',
      'sw.COMM': '通讯',
      'sw.PROP': '推进',
      'sw.ELEC': '供电',
      'sw.LIFE': '环控生保',
      'sw.HYD': '液压',
      'sw.RCS': '姿控RCS',
      'sw.RADAR': '雷达',

      'kind.switch': '系统开关',
      'kind.press': '单键响应',
      'kind.mark': '准点口令',
      'kind.sequence': '计算机键序',
      'kind.hold': '定长按住',
      'kind.pump': '手动增压泵',
      'kind.needle': '指针同步',
      'kind.track': '手控姿态',
      'kind.site': '选点着陆',
      'kind.descent': '月面降落',

      'res.hull': '船体',
      'res.o2': '氧气',
      'res.fuel': '燃料',
      'res.course': '航线',

      'grade.TEXTBOOK': '教科书级',
      'grade.NOMINAL': '标称正常',
      'grade.ROUGH BUT DOWN': '惊险着陆',
      'grade.WALKED AWAY': '死里逃生',
      'grade.ABORTED': '任务中止',

      'flash.TOO SLOW': '超时未响应',
      'flash.MISSED': '未完成',
      'flash.WRONG SWITCH': '开关错误',
      'flash.LATE': '偏晚',
      'flash.EARLY': '过早',
      'flash.TOO LONG': '按压过长',
      'flash.TOO SHORT': '按压过短',
      'flash.PRESSURE LOW': '压力不足',
      'flash.OUT OF BAND': '超出绿区',
      'flash.NO SELECTION': '未选定点位',
      'flash.ROUGH GROUND': '地形崎岖',

      'cadet.badge': '学员引导 [?]',
      'cadet.standbyTitle': '学员聚光引导已开启',
      'cadet.standbyBody': '正在等待控制中心指令，需要操作的仪表面板将自动高亮聚焦。',
      'cadet.switch': '系统面板 · {n}号开关 ({name}) · 按 [{n}] 或点击开关',
      'cadet.press': '单键指令 · 按 [{key}] 或点击高亮按钮',
      'cadet.mark': '准点口令 · 游标归零时精准按下 [{key}]',
      'cadet.sequence': '制导计算机 · 按屏幕顺序输入 [Q W E A S D]',
      'cadet.hold': '定长按住 · 按住 [{key}]，进度进入绿区后松开',
      'cadet.pump': '手动泵 · 快速连按 [P] 或点击泵柄建压',
      'cadet.needle': '同步仪表 · 指针进入绿弧瞬间按 [N]',
      'cadet.track': '姿态手控 · 使用 [← ↑ → ↓] 或拖动摇杆将光标保持在绿环内',
      'cadet.site': '着陆雷达屏 · 用 [◄ ►] + [ENTER] 或直接点击平坦落点',
      'cadet.descent': '动力着陆 · 按住 [↑] 控速，[← →] 修正横偏，触月亮灯立即按 [SPACE] 关机',
    },
  };

  // ── Exact bilingual dialogue & event lookup (EN -> ZH) ──
  const RADIO_ZH = {
    "Copy.": "收到。",
    "Good.": "很好。",
    "That's got it.": "就是这样。",
    "Harbor copies.": "港湾中心收到。",
    "Clean.": "干脆利落。",
    "Thank you, Kestrel.": "收到，红隼号。",
    "Looks good from here.": "地面遥测正常。",
    "Right on the numbers.": "分毫不差。",
    "We see it.": "我们看到状态了。",
    "Nominal.": "状态标称。",
    "That was quick.": "反应真快。",
    "Faster than the sim, Kestrel.": "比模拟器里还快，红隼号。",
    "You've done this before.": "你以前飞过这型船吧。",
    "Didn't even finish my sentence. Good.": "我话音未落你就操作好了，漂亮。",
    "Okay. Good. Keep it there.": "好，稳住，保持这个节奏。",
    "That's better.": "这就对了。",
    "Good. Stay with me.": "不错，继续跟上。",
    "There you go. Like that.": "对，就是那样。",
    "…That was close.": "……好险。",
    "Cutting it fine, Kestrel.": "卡在最后一刻了，红隼号。",
    "Got it. Barely. We'll take barely.": "勉强赶上了，但算你过关。",
    "Let's not make a habit of that.": "下次别这么惊险了。",
    "Oh, thank— uh. EECOM copies.": "哦谢天——呃，环控电工收到。",
    "Flight, that was — it's okay. It's okay now.": "指挥，刚才差点——没事了，现在稳住了。",
    "Kestrel, we missed that one.": "红隼号，这条指令错过了。",
    "No joy on that.": "未收到操作响应。",
    "That one got away from us.": "这一步没跟上。",
    "Didn't get it. Moving on.": "未完成，继续下一项。",
    "Kestrel, we need you faster than that.": "红隼号，动作必须再快点。",
    "That's another one. Focus up.": "又漏了一个，集中注意力。",
    "We're spending margin we don't have.": "我们在挥霍所剩无几的安全余量。",
    "Stay ahead of it, Kestrel.": "抢在故障前头，红隼号。",
    "Kestrel, Flight. I need you sharp. Right now.": "红隼号，这里是飞行指挥。立刻振作起来。",
    "Kestrel, Flight. No more of those.": "红隼号，指挥呼叫。不能再失误了。",
    "Every one counts now, Kestrel.": "现在每一次操作都生死攸关，红隼号。",

    // Stage 1: Boarding
    "Kestrel, Harbor. Hatch is closed and locked. Comm check — how do you read?": "红隼号，这里是港湾中心。舱门已关闭锁紧。通讯测试——抄收如何？",
    "Kestrel, Harbor, nothing heard. COMM switch — number two on your systems panel.": "红隼号，港湾呼叫，未听到回音。请打开系统面板 2 号通讯开关（COMM）。",
    "Still nothing, Kestrel. Switch two. It's the one that's lit.": "还是没收到，红隼号。2 号开关，就是亮着提示灯那个。",
    "Harbor, Kestrel. Loud and clear.": "港湾中心，红隼号收到，清晰洪亮。",
    "There you are. Closeout crew is off the tower. It's you and three thousand tons of propellant now.": "总算连上了。封舱小组已撤离发射塔。现在只剩你和三千吨推进剂了。",
    "We'll run the board nice and slow. I call the system, you give me the switch.": "我们慢慢过一遍仪表板。我念系统名，你拨动对应开关。",
    "Guidance?": "制导系统？",
    "Propulsion?": "推进系统？",
    "Electrical?": "供电系统？",
    "Life support?": "生命保障？",
    "Hydraulics?": "液压系统？",
    "R-C-S?": "姿控 RCS？",
    "Radar?": "雷达系统？",
    "Go.": "正常。",
    "Go, Harbor.": "正常，港湾中心。",
    "Never mind — we've commanded it from here. Stay with me, Kestrel.": "算了——我们从地面遥控切入了。跟紧节奏，红隼号。",
    "Flight, EECOM. Cabin's tight, oxygen's good. I checked it twice. Three times.": "指挥，环控电工报告。座舱气密性极佳，供氧充足。我复查了两遍……三遍。",
    "Once is plenty, EECOM.": "查一遍就够了，环控电工。",
    "Computer. Load the launch program — key it in as it's shown.": "制导计算机。载入发射程序——按屏幕上显示的键序输入。",
    "Program's in.": "程序已载入。",
    "We'll uplink it from here. It costs us a minute of window.": "地面已强行上行注入程序。这消耗了我们一分钟发射窗口。",
    "Master alarm test. It'll light. Punch it out.": "主警报测试。警报灯马上会亮，按下复位消警。",
    "Reset.": "已复位。",
    "That's the big red one, top left. We've silenced it. You'll want to know where it is.": "就是左上角那个大红按钮。地面先帮你静音了，待会儿你得记住它的位置。",
    "Gimbal check. Stick's live — hold the marker inside the ring.": "发动机万向节自检。操纵杆已解锁——把光标稳在绿环内。",
    "Engines are following you. Good.": "喷管随动正常，很好。",
    "Loose on the stick. It gets harder when she's moving.": "杆量太散了，等火箭升空后只会更难控制。",
    "Bus sync. Catch the needle in the green.": "母线并网同步。在指针扫进绿区时按下锁定。",
    "Sync.": "已同步。",
    "Missed it. Ground's got the tie. Watch the needle, not the clock.": "错过了，地面已代为并网。盯住指针，别光看表。",
    "Last one. Manual pump — give me cabin pressure up to the line. Fast strokes.": "最后一项。手动增压泵——快速抽动，把座舱气压打到绿线。",
    "That's the board. You'd be surprised how many people skip the pump.": "全盘检查完毕。说出来你可能不信，总有人漏掉手动泵。",
    "That's the board. Mostly. Faster on the pump next time — if there's a next time, it'll matter.": "检查基本完成。下次手动泵再快点——万一真漏气了，手速就是命。",
    "Kestrel, Flight. Good checks. We're coming out of the hold.": "红隼号，飞行指挥呼叫。自检通过，解除待命，准备进入终端倒计时。",

    // Stage 2: Countdown
    "All stations, Flight. Go, no-go for launch.": "各岗位注意，飞行指挥点名：汇报发射放行状态。",
    "Booster?": "推进组？",
    "Booster is go.": "推进组放行。",
    "Go, Flight.": "正常，指挥。",
    "EECOM?": "环控电工？",
    "Uh — go. EECOM is go.": "呃——正常，环控电工放行。",
    "CAPCOM?": "通讯官？",
    "We're go.": "通讯组放行。",
    "Kestrel, Flight. You are go for launch.": "红隼号，飞行指挥。准予发射！",
    "Go for launch.": "准予发射！",
    "Swing arm's coming back. Go to internal power — ELEC.": "摆臂正在收回。切换至船载内部电源——拨动供电开关 ELEC。",
    "We held two seconds for that. It comes out of the window.": "为此延误了两秒，这会扣除你的发射窗口余量。",
    "Internal.": "已切至内部供电。",
    "Guidance release. PROCEED.": "制导系统解锁释放。按确认键 PROCEED。",
    "Sequencer released it. Late. Stay with the count, Kestrel.": "时序器代为释放了，但慢了半拍。跟紧倒计时，红隼号。",
    "Guidance is internal.": "制导已切至自主模式。",
    "Negative, Kestrel — that's early. Sequencer's holding the light.": "不行，红隼号——按早了！时序器正在重新接管点火。",
    "Sequencer has ignition.": "时序器已触发点火。",
    "Ignition. All five lit.": "点火成功！五台发动机全部起燃。",
    "Late light, Kestrel. Guidance will have to chase the window.": "点火偏晚，红隼号。制导系统得拼命追回弹道窗口了。",
    "Liftoff. We have liftoff.": "升空！我们离地升空了！",
    "Clock is running.": "任务计时开始。",
    "Kestrel, Harbor. Tower clear.": "红隼号，港湾中心报告。已越过发射塔。",
    "Roll program. PROCEED.": "执行滚转程序。按 PROCEED 确认。",
    "Roll program.": "滚转程序启动。",
    "Flight, Guidance. No roll. We're heading wide.": "指挥，制导报告。未执行滚转，航向正在偏离。",
    "Backup has it. Kestrel, stay ahead of the vehicle.": "备用通道已接管。红隼号，别被箭体甩在后头。",

    // Stage 3: Climb
    "Flight, Booster. All five burning clean.": "指挥，推进组报告。五台发动机工作平稳。",
    "Good first stage, Kestrel. You're right down the middle.": "一级飞行很稳，红隼号，正中标准弹道。",
    "Coming up on max Q. She's going to fight you — hold her on the line.": "即将进入最大动压区。箭体会剧烈抖动对抗你——死死稳住航线！",
    "Through max Q. Nice hands.": "已穿过最大动压区，好手艺！",
    "You're through max Q. The worst of the air is behind you.": "最大动压已过，最颠簸的大气层就在身后了。",
    "Flight, Guidance. We're outside the corridor.": "指挥，制导报告。我们偏出了安全走廊！",
    "She got away from you, Kestrel. Loads were high and we're wide of the line.": "失控了，红隼号。过载极高，航线也偏离了不少。",
    "Flight — uh, engine three, chamber pressure's oscillating. It's — that's a lot of oscillation.": "指挥——呃，3号发动机燃烧室室压剧烈震荡！震荡幅度非常大！",
    "Kestrel, master alarm. Kill it.": "红隼号，主警报响了，立刻按掉它！",
    "Now trim engine three. Catch the needle in the green.": "现在微调 3 号发动机，把指针锁进绿区。",
    "Three's steady, Flight.": "3号发动机稳住了，指挥。",
    "Okay. Okay, that's — it's fine. It's fine now.": "好了……好了，没事了，现在恢复正常了。",
    "Engine three is out.": "3号发动机熄火了。",
    "We lost three, Kestrel. The other four burn long to cover it. That comes out of your margins.": "3号机停摆了，红隼号。其余四台必须延长燃烧时间来补偿，这会消耗你的燃料余量。",
    "Coming up on staging. On my mark.": "准备级间分离。听我口令。",
    "Staging. Clean separation.": "分离完成，级间分离干净利落。",
    "Second stage is burning.": "二级发动机点火工作。",
    "Flight, I've got a hull strain flag. It's small. It's probably small.": "指挥，收到船体应力告警。数值不大……应该不大。",
    "Two for you. Tower jettison — PROCEED. And PROP switch to crossfeed.": "两项并行指令：按 PROCEED 抛离逃逸塔，同时拨动 PROP 开关开启交叉供油。",
    "Tower jettison. PROCEED.": "抛离逃逸塔，按 PROCEED。",
    "Now PROP switch to crossfeed.": "现在拨动 PROP 开关开启交叉供油。",
    "Tower's gone. Crossfeed open.": "逃逸塔已抛离，交叉供油开启。",
    "Tower went late. That's dead weight we hauled uphill. It cost propellant.": "逃逸塔抛晚了，我们白白多扛了一路死重，白烧了不少推进剂。",
    "Crossfeed was late. We left some in the tank we can't get back.": "交叉供油切晚了，有一部分燃料被锁死在副箱抽不出来了。",
    "Kestrel, Surgeon says your heart rate is one-forty. He also says that's the correct heart rate.": "红隼号，航医说你的心率飙到了 140。他还说这才是人类坐火箭时正常的心率。",
    "Flight, Guidance. I need the insertion program loaded.": "指挥，制导组需要立刻载入入轨程序。",
    "Kestrel, load the insertion program. Key it in.": "红隼号，输入入轨程序代码。",
    "Program's in. Thank you.": "程序已载入，多谢。",
    "Flight, we steered on the old program for ten seconds. We're off the insertion line.": "指挥，我们按旧程序盲飞了十秒，入轨航线偏了。",
    "Last bit of steering. Small hands — keep her centered.": "最后一段入轨修正。动作轻柔——稳在中心。",
    "We drifted on that, Kestrel. Guidance is eating the error.": "这波漂出去了，红隼号，制导计算机正勉强修正偏差。",
    "That's the line.": "正是这条线。",
    "Standing by for cutoff. On the mark.": "准备二级发动机关机，听口令！",
    "Kestrel, Harbor. Cutoff on the number. You are in orbit.": "红隼号，港湾中心。关机分秒不差，你已成功进入地球轨道！",
    "You're in orbit, Kestrel. A lopsided one. We'll fix it with the burn.": "入轨了，红隼号，只是轨道有点扁，我们靠后续点火修正。",
    "Welcome to space.": "欢迎来到太空。",

    // Stage 4: Orbit
    "Take a second, Kestrel. Look out the window. That's an order.": "歇一口气吧，红隼号。往舷窗外看一眼，这是命令。",
    "…It's something, Harbor.": "……真是太美了，港湾中心。",
    "They all say that. Nobody's ever done better.": "每个飞上去的人都这么说，从没人形容得更好过。",
    "Kestrel, Flight. Not one late call on the way up. Keep doing that.": "红隼号，飞行指挥。上升段零失误，继续保持这种水准。",
    "That was a rough ride uphill, Kestrel. Shake it off. Up here is the easy part.": "爬升过程挺惊险，红隼号。抖擞精神，太空段才是轻松的时候。",
    "Flight, I'd like to run the hull numbers again. Just to have them.": "指挥，我想再复核一遍船体结构数据，留个底。",
    "Do it.": "准许。",
    "By the way. My daughter folded you something. Closeout crew taped it inside the hatch.": "对了，我女儿给你折了个小玩意，封舱员贴在舱门内侧了。",
    "It's flying, Harbor. A paper crane, doing laps of the cabin.": "它在飞呢，港湾中心。一只纸鹤，正在座舱里绕圈飘呢。",
    "I'll tell her it made orbit.": "我会告诉她，她的纸鹤也进轨道了。",
    "Flight, EECOM. All my numbers are green. Every one of them. I keep waiting for one of them not to be.": "指挥，环控电工报告。所有参数全绿，一个不差。我反而有点心慌，总觉得哪个要出事。",
    "Let me know if it happens, EECOM.": "真出事了再告诉我，环控电工。",
    "Okay, Kestrel. One rev, then we go for the Moon. Let's get the stack ready. R-C-S to enable.": "好了，红隼号。绕地一圈后我们就奔月去。准备整备箭体，打开 RCS 姿控开关。",
    "Load the burn program.": "载入地月转移点火程序。",
    "Burn program is in. Looks good.": "点火程序已就绪，参数良好。",
    "Ullage. Settle the tanks — hold the engine button two seconds, then let go.": "沉底推进：按住引擎按钮整整两秒后松开，让失重燃料沉回箱底。",
    "Tanks are settled.": "推进剂沉底完成。",
    "No ullage. The engine will start rough. That costs propellant.": "未执行沉底！主发动机启动会剧烈喘振，浪费大量燃料。",
    "All stations, Flight. Go, no-go for translunar injection.": "各岗位注意，地月转移点火（TLI）最终放行确认。",
    "Go, Flight. …Go.": "正常，指挥……放行。",
    "Kestrel, Flight. You are go for TLI. Go for the Moon.": "红隼号，飞行指挥。准予地月转移点火——向月球出发！",
    "Go for the Moon.": "向月球出发！",
    "Ignition on my mark.": "听口令点火。",
    "Good light. Hold her steady through the burn.": "点火顺利！加速期间死死稳住姿态。",
    "Light was off the mark. We'll steer it out. Hold her steady.": "点火时机偏了，我们会修正误差。稳住姿态！",
    "You're wandering, Kestrel. That's the Moon you're aiming at.": "你在乱飘，红隼号！你瞄准的可是月球啊！",
    "Cutoff at three-one-five-zero. Watch your counter.": "速度增量达到 3150 时关机，盯紧计数器！",
    "Flight, Guidance. Residuals are basically nothing.": "指挥，制导报告。残余速度误差几乎为零。",
    "Kestrel, you're on your way. Next stop is three hundred eighty thousand kilometers out.": "红隼号，你正式踏上征途了。下一站，三十八万公里之外。",
    "We'll need a bigger correction out there, Kestrel. It comes out of your landing fuel.": "中途需要更大幅度的轨道修正，红隼号，这会直接吃掉你的着陆燃料。",
    "Harbor, the whole planet fits in the window now.": "港湾中心，整颗地球现在都能装进我的舷窗了。",
    "Copy. Wave. Somebody's looking.": "收到。挥挥手吧，下面有亿万人正仰望着你。",

    // Stage 5: Coast + Moments + Problems
    "Shift change down here. Somebody brought doughnuts. I won't describe them to you.": "地面刚交接完班，有人带了甜甜圈。我就不馋你了。",
    "Appreciated, Harbor.": "谢你手下留情，港湾中心。",
    "My daughter wants to know if you can see our house.": "我女儿问你，在上面能不能看到我们家房子。",
    "Tell her I can see all of them at once.": "告诉她，我一眼能看到地球上所有的房子。",
    "…I'll tell her that.": "……我会转告她的。",
    "EECOM, Flight. When did you last sleep?": "环控电工，指挥问你：你上次合眼是什么时候？",
    "I'm fine, Flight. There was a nap. Tuesday.": "我没事，指挥。周二眯过一会儿。",
    "It's Thursday.": "今天已经是周四了。",
    "Then I'm due.": "那我是该补个觉了。",
    "By our math the Earth is about the size of your thumbnail now. Hold one up.": "按轨道计算，地球现在在你眼里大概只有大拇指指甲盖那么大。伸手比比看？",
    "Covered it.": "刚好挡住了。",
    "Everybody you ever met, behind your thumb. Anyway. How's the food?": "你这辈子认识的所有人，都在你的大拇指后面。说起来，太空餐味道如何？",
    "Beige.": "米糊味的。",
    "Telemetry has a pen drifting through your cabin camera. Just so you know we're watching it. It's the most exciting thing on the board.": "遥测画面里看到有支笔正飘过你的舱内摄像头。跟你说一声，大屏幕前全盯着它呢，这是值班以来最刺激的事了。",
    "I'll tell it you said so.": "我会转达给那支笔的。",
    "Kestrel, Harbor. No traffic for you. Just checking you're still out there.": "红隼号，港湾中心。没有调度指令，就是确认一下你还在那儿。",
    "Still here.": "还在呢。",
    "Good. So are we.": "好，我们也一直都在。",
    "Flight just put her feet up on the console. First time since launch. Take it as a compliment.": "飞行指挥刚才把脚翘到控制台上了，发射以来头一回。就当是夸你飞得好吧。",
    "I heard that.": "我听见了啊。",
    "There's a ball game on in the back room. Nobody's watching it. First time in the history of this building.": "休息室里正转播球赛，可全楼没一个人去看，这大楼建成以来头一遭。",
    "Who's winning?": "哪队领先？",
    "Honestly? Nobody knows.": "说实话？谁也不知道。",
    "Kestrel, EECOM. Uh — they said I could talk to you directly. Your number two fuel cell is the best-behaved one I've ever monitored. That's all.": "红隼号，环控电工。呃——他们准许我直接跟你通话。你的 2 号燃料电池是我监测过最乖的一台。汇报完毕。",
    "I'll pass that along to the fuel cell.": "我会把夸奖转达给燃料电池的。",
    "Thank you. EECOM out. Sorry.": "谢谢，环控电工通话完毕。打扰了。",
    "Kestrel, get some sleep. We'll watch the store.": "红隼号，睡会儿吧，我们给你盯着仪表盘。",
    "…You're not sleeping. I can see your heart rate.": "……你根本没睡，我能从遥测看到你的心率。",
    "Looking out the window.": "在看窗外呢。",
    "Yeah. I would be too.": "嗯……换我我也睡不着。",

    // Coast Problems
    "Flight! Cabin pressure. It's dropping — five point one, five point oh — that's a leak. That's a real leak.": "指挥！座舱气压在掉——5.1、5.0——真的发生泄漏了！",
    "Kestrel, manual pump! Push sealant into that line. Pump it.": "红隼号，快拉手动泵！把密封胶压进管路里，使劲泵！",
    "Pressure's holding. Four point nine and holding. Oh, thank God. Sorry. EECOM copies.": "气压稳住了！停在 4.9 PSI。老天保佑……抱歉失态了，环控确认正常。",
    "Good work, Kestrel. You lost a little oxygen. You've got plenty.": "干得漂亮，红隼号。只漏了一点点氧气，余量还很充沛。",
    "It's slower, Kestrel, but it's still leaking. Get on that pump again.": "漏速减缓了，但还在泄压！继续拉动手动泵！",
    "That's — okay. It's sealed. It's sealed. We lost more than I wanted.": "总算……封住了，彻底堵死了。不过氧气掉得比预期多。",
    "Flight, it's not going to seal. It's slow, but it's not going to seal. I'll run the numbers on what's left.": "指挥，彻底堵不上了！虽然漏得慢，但一直在泄。我来核算剩余氧气能撑多久。",
    "Run them twice. Kestrel, you're on a clock now. We'll get you down before it matters.": "算两遍。红隼号，你在和氧气余量赛跑了，我们会在耗尽前把你安全送下去。",
    "Uh, Flight, bus B undervolt. Fuel cell two is wandering. It shouldn't — it doesn't do that.": "呃，指挥，B 总线欠压！2 号燃料电池电压在乱跳，不该这样的……",
    "Kestrel, sync the bus. Needle in the green.": "红隼号，同步供电总线！把指针锁进绿区！",
    "That's got it. Now cycle ELEC to tie it back in.": "锁住了！现在拨动 ELEC 供电开关重新并网。",
    "Bus B is back. Twenty-eight volts. I'd like it noted that I don't know why it did that.": "B 总线恢复 28 伏供电。请记录在案：我完全不知道它刚才为什么抽风。",
    "Noted.": "已记录。",
    "Tie was late. The platform drifted while it was dark. Guidance took a small hit.": "并网太晚，断电期间惯导平台发生漂移，航线精度受了点影响。",
    "Bus B is gone, Kestrel. You're on one bus. The lights will be ugly and guidance took a hit.": "B 总线彻底离线了，红隼号。你只剩单路供电，灯光会闪烁，制导也受损了。",
    "I can keep one bus alive. I can. I'm almost sure.": "我能保住剩下这一路总线的。我能……至少我几乎确定。",
    "Kestrel, Harbor, we're showing your high-gain antenna starting to wander off its—": "红隼号，港湾呼叫，遥测显示你的高增益天线正在偏离锁定——",
    "—strel, Harbor, comm check. Kestrel, Harbor, how do you read?": "——隼号，港湾呼叫，通讯测试！红隼号，抄收请回答！",
    "Read you, Harbor. Antenna lost lock. I walked it back.": "收到，港湾中心。天线刚刚失锁，我手动摇回对准了。",
    "There you are. You went quiet for a minute. Don't do that to EECOM.": "终于回来了！你整整静默了一分钟，别把环控吓出心脏病。",
    "I was fine.": "我没事。",
    "Kestrel… Harbor… on the backup antenna. You're weak but readable.": "红隼号……港湾呼叫……正通过备用全向天线通话，信号微弱但能听清。",
    "We'll take weak.": "能听见就行。",
    "Flight! Something hit us — pressure spike in RCS quad B and the rates are — we're tumbling.": "指挥！有东西撞上我们了——RCS B 象限压力骤升，角速度暴涨——我们在翻滚！",
    "Kestrel, you took a hit. Null the rates on the stick, and key the isolation code for quad B.": "红隼号，你被碎片击中了！用操纵杆稳住翻滚角速度，并在计算机输入 B 象限隔离码！",
    "Kestrel, you took a hit. Null the rates on the stick.": "红隼号，飞船中弹翻滚！用操纵杆消除姿态角速度！",
    "Now key the isolation code for quad B.": "现在在制导计算机输入 RCS B 象限隔离指令！",
    "Rates are zero. Quad's isolated. …You all right?": "角速度归零，B 象限已隔离……你人没事吧？",
    "There's a chip in my window.": "舷窗玻璃被崩出个小豁口。",
    "We'll bill somebody.": "回头找人赔玻璃钱。",
    "Quad B is venting. That's propellant going overboard, Flight, that's — I'm watching it go.": "B 象限正在向外喷泄燃料！指挥，燃料正排进太空——我眼睁睁看着它漏掉！",
    "How long?": "要漏多久？",
    "Fifteen seconds until the tank's dry. Then it stops. On its own.": "十五秒后该分箱就会排空，然后自行停止。",
    "That tumble cost RCS propellant and some of the line. But you're stable.": "刚才的翻滚消耗了姿控燃料和航线精度，但好在姿态稳住了。",
    "Flight, Guidance. Kestrel just crossed the halfway mark.": "指挥，制导报告。红隼号刚刚跨过地月半程点。",
    "And the midcourse correction is cancelled. There's nothing to correct. That never happens.": "并且——中途轨道修正取消！航线零偏差无需修正，这简直前所未闻。",
    "Kestrel, you flew it so clean we've got nothing to fix. Take the afternoon off.": "红隼号，你飞得太完美了，没地方可修。今天下午给你放假吧。",
    "Good burn. We're back in the corridor.": "点火精准，航线已回到目标走廊。",
    "Residuals are ugly, Flight.": "残余速度误差很糟糕，指挥。",
    "We'll live with it, Kestrel. It makes the landing tighter.": "只能先凑合了，红隼号，这会让后续着陆窗口变得很紧。",
    "Kestrel, you're in the long quiet now. Three days of falling uphill.": "红隼号，你进入漫长的静默滑行段了——三天“往上坡坠落”的旅途。",
    "Four problems, four fixes. EECOM has stopped pacing. First time today.": "四次险情，四次完美化解。环控电工今天头一次坐下来不再踱步了。",
    "Kestrel, Flight. We've used up the slack. From here on I need every call.": "红隼号，飞行指挥。我们的安全余量已经见底了，接下来每一个口令都不容有失。",
    "Harbor, the Moon isn't a light in the sky anymore. It's a place.": "港湾中心，月亮不再是夜空里的一点光了……它变成了一个真实的地方。",
    "Copy, Kestrel. You've crossed over. It's the Moon's gravity pulling you now, not ours.": "收到，红隼号。你已越过引力平衡点，现在拉着你的已经是月球了。",

    // Stage 6: Lunar Approach & Descent
    "Kestrel, Harbor. That's the Moon in your window. Don't stare, you've got a burn to fly.": "红隼号，港湾中心。窗外就是月球了。别光顾着发呆，你还有一次制动点火要飞。",
    "You'll go around the back and we lose you. The braking burn is yours alone. Ignition and cutoff, on the clock.": "飞进月球背面后我们将彻底失联。近月制动只能靠你自己——严格按表点火和关机。",
    "Kestrel, Flight. You are go for lunar orbit insertion. See you on the other side.": "红隼号，飞行指挥。准予执行环月入轨制动，月球另一侧见。",
    "See you on the other side.": "月球另一侧见。",
    "Thirty seconds to loss of signal. Kestrel, we'll be right he—": "还有三十秒进入背面失联区。红隼号，我们一直守在——",
    "Kestrel, Harbor. Kestrel, Harbor, standing by.": "红隼号，港湾中心呼叫。红隼号，港湾中心在听，请回答。",
    "Harbor, Kestrel. Burn complete. I'm in orbit. And the Earth just came up over the edge.": "港湾中心，我是红隼号。制动完成，已进入环月轨道……而且地球刚从月平线升起。",
    "Roger that. Good to hear your voice. It was a quiet room down here.": "收到！很高兴再次听到你的声音，刚才控制大厅里安静得一根针掉地上都听得见。",
    "You're lighter on fuel than we planned, Kestrel. The landing is going to be tight. We'll fly it tight.": "燃料比原计划少，红隼号，降落余量会非常吃紧，必须分毫不差地飞。",
    "Fuel is right where we want it. Let's go put her down.": "燃料余量正合适！我们下去落月吧。",
    "All stations. Go, no-go for powered descent.": "各岗位注意，汇报动力下降放行状态。",
    "Go. It's not pretty. But go.": "放行。虽然航线不算漂亮，但可以下降。",
    "Go. Oxygen's thin. But go.": "放行。氧气不多了，但可以下降。",
    "Kestrel, Flight. You are go for powered descent.": "红隼号，飞行指挥。准予动力下降！",
    "RADAR on.": "打开着陆雷达 RADAR。",
    "Radar's late. We fly the first part of this blind.": "雷达开晚了，前一段下降只能盲飞。",
    "Descent ignition on my mark.": "听口令进行下降发动机点火。",
    "Descent engine is burning. Fifteen thousand meters.": "下降发动机起燃，当前高度一万五千米。",
    "Program alarm. Thirty-one oh-five.": "计算机程序警报！代码 3105！",
    "…Stand by.": "……稍等。",
    "Guidance. Talk to me.": "制导组，立刻汇报情况！",
    "We're go on that alarm, Flight. Computer's overloaded. Tell it to restart.": "指挥，这个警报允许继续飞行！是计算机算力过载，让它重启程序。",
    "Kestrel, we're go on that alarm. Punch it out and key the restart.": "红隼号，警报放行！按下主警报消音，然后输入计算机重启序列。",
    "Computer's back with us.": "制导计算机恢复运行。",
    "Flight, we lost guidance for six seconds. We're long.": "指挥，制导丢了六秒，我们的落点偏远了。",
    "Pitchover. Hold attitude through it — and RADAR to landing mode.": "俯仰翻转！稳住姿态角——同时把 RADAR 切至着陆模式！",
    "Pitchover. Hold attitude through it.": "俯仰翻转！稳住飞船姿态！",
    "RADAR to landing mode.": "将 RADAR 切换至着陆模式！",
    "I have the surface. It's all craters.": "我看到月面了……全是大大小小的陨石坑。",
    "That was ragged, Kestrel. We're wide of the ellipse. Tighten it up.": "姿态太糙了，红隼号，已偏离预设着陆椭圆区，快收紧控制！",
    "Flight, helium regulator just failed closed. Fuel pressure's falling off—": "指挥！氦气调压阀卡死关闭，燃料输送压力正在暴跌——",
    "Manual pump, Kestrel! Keep that engine fed!": "红隼号，快拉手动泵！别让发动机断油！",
    "Pressure's back. Regulator two is holding. I'm watching it. I'm watching all of them.": "压力恢复了！2号调压阀顶住了，我正死盯着所有阀门。",
    "Engine ran lean, Kestrel. That burned fuel we don't have.": "刚才发动机富氧贫油燃烧，白白损耗了宝贵燃料。",
    "Alarm again, same type — punch it. And catch the throttle-down, needle in the green.": "同类过载警报再现——消掉警报！同时抓住节流降推时机，指针锁在绿区！",
    "Alarm again, same type. Punch it.": "同类程序警报再现，立刻消警！",
    "Throttle-down. Needle in the green.": "节流降推！把指针锁进绿区！",
    "Throttle hung up high. That's more fuel gone.": "节流阀卡在高推力位，又多烧了不少燃料。",
    "Throttle-down on time.": "节流降推准时完成。",
    "Last two before low gate. Key the landing program, and LIFE to suit loop.": "低门前最后两步！输入着陆程序，并把 LIFE 切至航天服闭环供氧！",
    "LIFE to suit loop.": "将 LIFE 开关切至航天服闭环！",
    "Landing program was late. You'll be hunting for the site.": "着陆程序载入偏晚，你等下得靠肉眼在乱石堆里找落点了。",
    "Suit loop was late. You vented cabin oxygen.": "闭环切晚了，部分座舱氧气白白泄掉了。",
    "You're configured for landing.": "着陆构型全部就绪。",

    // Stage 7: Landing
    "Low gate. Kestrel, the computer's taking you into a boulder field. Pick a clear spot. Quick.": "已过低门！红隼号，计算机正带你飞向乱石区，快在雷达屏挑一块平坦落点！",
    "No selection. You're going where the computer points. It's rough.": "未选落点！你正朝计算机默认点下落，下面全是石头！",
    "That's rough ground, Kestrel. Careful with it.": "那块地面很不平整，红隼号，千万小心着陆！",
    "Throttle's yours. Keep the rate in the band, keep her over the spot.": "油门完全交给你了！把下降率保持在绿带内，水平稳在落点上方！",
    "Ten meters.": "高度十米。",
    "Three.": "三米。",
    "Picking up dust.": "卷起月尘了。",
    "Flight, the tanks are dry. The tanks are dry.": "指挥，燃料箱彻底空了！燃料耗尽！",
    "Contact light.": "触月灯亮！",
    "Engine stop.": "发动机关机。",

    // Stage 8: Touchdown
    "Harbor… Kestrel is on the surface.": "港湾中心……红隼号已触及月球表面。",
    "…Kestrel, Harbor. We copy you down. That was as pretty as they come.": "……红隼号，港湾中心收到着陆！这是教科书般完美的着陆！",
    "…Kestrel, Harbor. We copy you down. Firm. But down.": "……红隼号，港湾中心收到着陆！落地有点重，但稳稳着陆了！",
    "…Kestrel, Harbor. We copy you down. Bent, maybe. But down.": "……红隼号，港湾中心收到着陆！起落架可能弯了，但总算安全落地了！",
    "There's a room full of people here who forgot how to breathe. They're starting again.": "大厅里一屋子人刚才全都屏住了呼吸……现在大家终于敢喘气了。",
    "Flight, EECOM. All my numbers are… I can't actually read my numbers right now. Sorry. Give me a minute.": "指挥，环控电工……我所有数据都在……抱歉，我现在眼眶湿得看不清数字，让我缓一分钟。",
    "Take your minute, EECOM.": "慢慢缓，环控电工。",
    "Kestrel, Flight. Outstanding. That's all. Outstanding.": "红隼号，飞行指挥。无与伦比。只有四个字：无与伦比。",
    "Kestrel, Flight. Not how we drew it. You got her down anyway. Well done.": "红隼号，飞行指挥。虽然过程不按剧本，但你把飞船稳稳带下去了，干得漂亮。",
    "Kestrel, Flight. You walked away from it. Some days that's the job.": "红隼号，飞行指挥。只要能活着走出舱门，有些日子这就是满分任务。",
    "Kestrel, when you're ready — tell us what it looks like.": "红隼号，等你准备好了——告诉我们月球看起来是什么样的。",
    "It looks like nobody's ever been here.": "它看起来……像是从古至今从未有人踏足过。",
    "Somebody has now.": "现在已经有人来过了。",

    // Fail / Abort sequences
    "All stations, Flight. We are scrubbed for today. Safe the vehicle.": "各岗位注意，飞行指挥宣布：今日发射取消，执行飞船安全化锁定。",
    "Sorry, Kestrel. Sit tight. Closeout crew is coming back up the tower.": "抱歉，红隼号。原地待命，封舱小组正返回发射塔为你开舱。",
    "Kestrel, Harbor. …Kestrel, Harbor.": "红隼号，港湾呼叫……红隼号，请回答。",
    "Abort. Abort. Abort.": "中止！中止发射！紧急逃逸！",
    "Kestrel, Harbor. Chutes. We see three good chutes.": "红隼号，港湾报告。降落伞正常！我们看到三具主伞全部张开！",
    "Flight, I've lost cabin pressure. I've lost all of it.": "指挥，座舱气压彻底归零……全漏光了。",
    "Kestrel, Harbor. Kestrel, Harbor, do you read.": "红隼号，港湾呼叫。红隼号，听到请回答。",
    "Kestrel, Harbor. Your oxygen is below the line. Kestrel, talk to me.": "红隼号，港湾呼叫。你的氧气低于极限线了，红隼号，说句话啊！",
    "Kestrel. …Kestrel, Harbor.": "红隼号……红隼号，港湾中心在呼叫你。",
    "Flight, Guidance. Propellant is below what the Moon needs. I can't close the loop.": "指挥，制导报告。燃料已不足以支撑奔月轨道，无法解算闭合弹道。",
    "Kestrel, Flight. We're cancelling the translunar burn. You're staying in Earth orbit. I'm sorry.": "红隼号，飞行指挥。我们取消地月转移点火，你只能留在地球轨道再转几圈返航了。很抱歉。",
    "Flight, Guidance. Propellant is below what the braking burn needs. I don't have a solution.": "指挥，制导报告。燃料已不足以完成近月制动，无入轨解。",
    "Kestrel, Flight. We're scrubbing the landing. You'll swing around the Moon and come home. I'm sorry.": "红隼号，飞行指挥。着陆任务取消。你将借自由返回轨道绕月返航。很抱歉。",
    "Flight, the tanks are dry. Descent engine is out.": "指挥，推进剂耗尽，下降发动机熄火！",
    "Abort. Kestrel, abort. Fire the ascent motor.": "中止着陆！红隼号，紧急点火上升级发动机拉起！",
    "Range safety, Flight. We're outside the corridor. Abort.": "靶场安全官，飞行指挥。箭体已偏出安全走廊，执行自毁逃逸！",
    "Flight, Guidance. I don't have a trajectory that reaches the Moon anymore.": "指挥，制导报告。现有航向已无法抵达月球捕获区。",
    "Kestrel, Flight. We're bringing you home.": "红隼号，飞行指挥。我们改道接你回家。",
    "Flight, we've diverged. I can't hold the landing ellipse.": "指挥，制导发散！已无法维持安全着陆区域！",
    "Abort. Kestrel, abort. Climb out.": "中止降落！红隼号，立即拉起返回轨道！",
    "Flight, fuel is — we're at the low-level light.": "指挥，燃料余量——燃料低位告警灯亮了！",
    "Copy low level. Kestrel, it's yours.": "收到低燃料告警。红隼号，抓紧落地。",
    "Flight, cabin oxygen is under twenty-five percent. I need Kestrel on the ground.": "指挥，座舱氧气不足百分之二十五！红隼号必须立刻着陆！",
    "Flight, the hull's seeping air. It's small. I'm adding it to the list.": "指挥，船体正在微量漏气。渗漏很小，但已在监控列表里了。",
    "Flight, Guidance. We're near the edge of what I can steer back.": "指挥，制导报告。航向误差已接近可控极限。",

    // Fail titles & bodies (static)
    "LAUNCH SCRUBBED": "发射取消",
    "HULL BREACH": "船体失压破裂",
    "OXYGEN DEPLETED": "氧气耗尽",
    "PROPELLANT DEPLETED": "推进剂耗尽",
    "DESCENT ABORTED": "着陆中止拉起",
    "RANGE SAFETY ABORT": "航线越界中止",
    "OFF COURSE": "严重偏离航线",
    "GUIDANCE DIVERGED": "制导发散中止",
    "IMPACT": "硬着陆撞击",
    "LAUNCH ABORT": "发射紧急逃逸",
    "VEHICLE LOST": "运载箭体解体",
    "The count slipped past the end of the launch window. The Moon will not be in the right place again for a month. The hatch opens, and somebody hands you a coffee you did not want.": "倒计时延误错过了本次发射窗口。月球下一次到达理想相位要等一个月。舱门缓缓打开，有人递给你一杯你此刻根本喝不下的咖啡。",
    "Cabin oxygen fell below limits with the hatch sealed. Flight scrubbed the launch and the closeout crew opened you up. Next window is in a month.": "封舱后座舱氧气低于发射下限。指挥中心取消了发射，封舱小组重新打开了舱门。下一个窗口期在一个月后。",
    "Propellant fell below the launch minimum while you sat on the pad. Flight scrubbed for the day. Next window is in a month.": "待发期间推进剂余量跌破最低标准。今日发射中止，下个发射窗口在一个月后。",
    "The cabin air thinned so gently that you never noticed the checklist drifting out of your hand. The last thing on the tape is Harbor, calling your name.": "座舱空气悄无声息地变得稀薄，你甚至没察觉检查单正从手中滑落。录音带上的最后一段声音，是港湾中心一遍遍呼唤你的代号。",
    "There is not enough propellant left to reach the Moon and stop there. Flight cancels the burn. You get three orbits of the best view there is, and then you come home.": "剩余推进剂已不足以支持地月转移并环月制动。指挥中心取消了点火。你在地球轨道欣赏了三圈绝美风景，随后踏上返航之路。",
    "There is not enough left to brake into lunar orbit. Kestrel loops behind the Moon on a free return and falls back toward Earth. You will see the surface from a hundred kilometres up, and never touch it.": "燃料已不足以在月球制动入轨。红隼号沿着自由返回轨道绕过月背再落回地球——你在一百公里高空凝望过月面，却终究未能踏足。",
    "Too many small errors, all in the same direction. Kestrel will miss the Moon by nine thousand kilometres. The last of the propellant goes on bending the path back toward Earth.": "无数微小偏差朝同一个方向不断累加。红隼号将与月球擦肩而过九千公里，最后的燃料只能用于修正轨道返回地球。",

    // Static event log reasons
    "Held the count on the pad": "发射台倒计时拖延",
    "Launch program loaded by the ground": "由地面代为上行载入发射程序",
    "Slow to internal power — the count slipped": "切至内部电源过慢导致倒计时延误",
    "Missed guidance release": "错过制导解锁释放指令",
    "Missed the ignition mark — launched off the window": "错过点火准点窗口",
    "Missed the roll program": "错过滚转程序确认",
    "Lost the line at max Q": "最大动压区姿态偏离走廊",
    "Overloads at max Q": "最大动压区过载损伤船体",
    "Engine three shut down early": "3号发动机提前关机",
    "Engine three vibration": "3号发动机剧烈震动损伤",
    "Rough stage separation": "级间分离碰撞受损",
    "Carried the escape tower too long": "逃逸塔抛离延迟增加死重",
    "Crossfeed opened late": "交叉供油开启偏晚损失燃料",
    "Insertion program loaded late": "入轨程序载入延迟",
    "Wandered during second-stage steering": "二级飞行阶段航向漂移",
    "Engine cut early — orbit low": "发动机关机过早导致轨道偏低",
    "Engine cut late — orbit high": "发动机关机过晚导致轨道偏高",
    "RCS enabled late": "RCS姿控启用偏晚",
    "Burn program loaded late": "地月转移点火程序载入延迟",
    "Sloppy ullage burn": "沉底推进操作失准",
    "TLI ignition off the mark": "TLI点火时机偏离",
    "Wandered during the TLI burn": "TLI加速段姿态漂移",
    "Short TLI burn — bigger corrections later": "TLI提前关机，后续修正耗油增加",
    "Long TLI burn — bigger corrections later": "TLI关机偏晚，后续修正耗油增加",
    "Cabin leak never sealed — oxygen draining for the rest of the flight": "座舱泄漏未能完全堵住——氧气持续外泄",
    "Bus tie late — guidance platform drifted": "总线并网偏晚导致惯导平台漂移",
    "Lost bus B — guidance platform degraded": "B总线永久丢失导致制导精度下降",
    "High-gain antenna lost — comms weak for the rest of the flight": "高增益天线失锁——全程只能使用弱信号备用天线",
    "Debris strike": "空间碎片撞击",
    "RCS propellant spent stopping the tumble": "抑制翻滚消耗了额外RCS燃料",
    "Tumbled after the debris strike": "遭撞击翻滚导致航向偏离",
    "RCS quad B vented overboard": "RCS B象限推进剂外泄",
    "Midcourse correction burn": "中途轨道修正点火消耗",
    "Botched midcourse correction": "中途轨道修正失误",
    "LOI ignition off the mark": "近月制动点火时机偏离",
    "Short LOI burn": "近月制动关机过早",
    "Long LOI burn": "近月制动关机偏晚",
    "Landing radar on late": "着陆雷达开启偏晚",
    "Descent ignition off the mark": "动力下降点火时机偏离",
    "Guidance dropped out during descent": "下降过程中制导计算机中断",
    "Attitude excursion at pitchover": "俯仰翻转阶段姿态大幅偏离",
    "Radar mode switched late": "雷达着陆模式切换偏晚",
    "Engine ran lean on low feed pressure": "供油压力不足导致发动机贫油损燃料",
    "Throttle hung high through throttle-down": "节流阀卡在高位多耗燃料",
    "Landing program loaded late": "着陆程序载入偏晚",
    "Suit loop opened late — cabin oxygen dumped": "航天服闭环开启偏晚导致座舱氧气泄漏",
    "Came down on rocks": "降落在崎岖乱石区",
    "Engine left running on the surface": "触月后未及时关机",
    "Rough touchdown": "粗糙硬着陆",

    // New V2 Fault Drill Lines
    "DRILL: Bus B undervolt injected! Sync the bus needle [N], then cycle ELEC [4].": "演练注入：B总线欠压故障！先锁定同步指针 [N]，再拨动供电开关 ELEC [4]。",
    "DRILL: Cabin pressure leak injected! Pump sealant [P] fast to seal it.": "演练注入：座舱泄漏故障！快速连按手动泵 [P] 注入密封胶！",
    "DRILL: Thruster valve stuck open! Reset alarm [M], null attitude drift, and isolate the valve.": "演练注入：RCS推力器阀门卡滞！消除主警报 [M]，稳住姿态并输入隔离序列！",
    "Thruster valve isolated. Attitude nominal.": "推力器阀门已成功隔离，姿态恢复平稳。",
    "Thruster stuck open — propellant bled before auto-cutoff": "推力器卡滞喷流——自动切断前损失部分燃料",
    "Stuck thruster caused attitude drift": "推力器卡滞引起姿态偏离",
    "Thruster valve stuck open": "推力器阀门卡滞",
    "Bus B drill cleared cleanly.": "B总线掉电处置演练完美通过。",
    "Cabin leak drill cleared cleanly.": "座舱失压处置演练完美通过。",
    "Thruster stuck drill cleared cleanly.": "推力器卡滞处置演练完美通过。",

    // Report static ship summary lines
    "Missed the chosen spot. One footpad is on a boulder.": "未能落入预定平地，有一条着陆腿压在巨石上。",
    "Down in the rocks. Listing a few degrees.": "降落在乱石堆里，船体略微倾斜。",
    "Engine cut before the contact light. She dropped the last of it.": "触月灯亮前提前关机，最后一段自由坠落砸向月面。",
    "Engine left running on the surface. Bell is scorched.": "触月后未及时关机，发动机喷管烧蚀。",
    "Hull intact.": "船体结构完好无损。",
    "Hull scarred but sound.": "船体略有擦伤，整体依然坚固。",
    "Hull compromised. It will hold for the trip home. Probably.": "船体结构受损，返航途中应该还能撑住……大概吧。",
    "Hull barely holding. EECOM has stopped blinking.": "船体濒临极限，环控电工盯着屏幕大气都不敢喘。",
    "Oxygen nominal.": "氧气余量正常。",
    "Running on one electrical bus.": "当前仅靠单路供电总线维持运行。",
    "Comms on the backup antenna.": "当前仅依赖备用全向天线保持通讯。",
    "One chip in the window.": "舷窗玻璃上留着一处撞击豁口。",
  };

  function trText(text, lang) {
    if (lang !== 'zh' || typeof text !== 'string' || !text) return text;
    if (Object.prototype.hasOwnProperty.call(RADIO_ZH, text)) return RADIO_ZH[text];

    let m;
    if ((m = /^Still need (.+), Kestrel\. Every hold comes out of the launch window\.$/.exec(text))) {
      const sysMap = { guidance: '制导', comms: '通讯', propulsion: '推进', electrical: '供电', 'life support': '环控生保', hydraulics: '液压', rcs: 'RCS姿控', radar: '雷达' };
      const nm = sysMap[m[1].toLowerCase()] || m[1];
      return '还需要打开 ' + nm + ' 开关，红隼号。每次等待都在消耗发射窗口。';
    }
    if ((m = /^(.+) is go\.$/.exec(text))) {
      const key = Object.keys(I18N.en).find(k => k.startsWith('sw.') && I18N.en[k] === m[1]);
      return (key ? I18N.zh[key] : m[1]) + '正常。';
    }
    if ((m = /^That sep was (early|late)\. The stages touched on the way apart\.$/.exec(text))) {
      return '级间分离' + (m[1] === 'early' ? '过早' : '过晚') + '，两级箭体分离时发生了擦碰。';
    }
    if ((m = /^Flight, Guidance\. We're (sixty meters a second short|forty meters a second hot)\.$/i.exec(text))) {
      return '指挥，制导报告。入轨速度' + (m[1].includes('short') ? '偏低 60 米/秒。' : '偏高 40 米/秒。');
    }
    if ((m = /^That was (long|short), Kestrel\. Tanks are sloshing\. It'll cost a little propellant\.$/.exec(text))) {
      return '按住时间太' + (m[1] === 'long' ? '长' : '短') + '了，红隼号。推进剂在箱内晃荡，会多耗一点燃料。';
    }
    if ((m = /^Flight, we're (nine meters a second short|eleven meters a second over)\.$/i.exec(text))) {
      return '指挥，速度' + (m[1].includes('short') ? '差了 9 米/秒。' : '超了 11 米/秒。');
    }
    if ((m = /^Midcourse solution is up\. Burn time ([\d.]+) seconds\.$/.exec(text))) {
      return '中途修正解算完毕，点火时长 ' + m[1] + ' 秒。';
    }
    if ((m = /^Kestrel, midcourse correction\. Hold the engine for ([\d.]+) seconds\. No more, no less\.$/.exec(text))) {
      return '红隼号，执行中途轨道修正。按住引擎按钮 ' + m[1] + ' 秒，分毫不差。';
    }
    if ((m = /^Flight, telemetry's back\. Fuel (\d+) percent, oxygen (\d+), hull (\d+)\.(.*)$/.exec(text))) {
      const tail = m[4].includes('love') ? ' 情况不太妙。' : ' 全部在安全线内。';
      return '指挥，遥测恢复！燃料 ' + m[1] + '%，氧气 ' + m[2] + '%，船体 ' + m[3] + '%。' + tail;
    }
    if ((m = /^(.+) meters\. You're go\.$/.exec(text))) {
      return '高度 ' + m[1].replace(' thousand', ' 千') + ' 米，状态正常。';
    }
    if ((m = /^(.+) meters\. Fuel (\d+) percent\.$/.exec(text))) {
      return '高度 ' + m[1].replace(' thousand', ' 千') + ' 米，剩余燃料 ' + m[2] + '%。';
    }
    if ((m = /^Site (\d+)\. Good eyes\. Take her down\.$/.exec(text))) {
      return m[1] + ' 号落点，好眼力！控制她降下去！';
    }
    if ((m = /^One hundred meters\. Down at (\d+)\.$/.exec(text))) {
      return '高度一百米，下降率 ' + m[1] + ' 米/秒。';
    }
    if ((m = /^Sixty meters\. Fuel (\d+) percent\.$/.exec(text))) {
      return '高度六十米，剩余燃料 ' + m[1] + '%。';
    }
    if ((m = /^Thirty meters\. Down at (\d+)\.$/.exec(text))) {
      return '高度三十米，下降率 ' + m[1] + ' 米/秒。';
    }
    if ((m = /^Hard landing at ([\d.]+) m\/s$/.exec(text))) {
      return '以 ' + m[1] + ' 米/秒速度重着陆';
    }
    if ((m = /^Touched down at ([\d.]+) m\/s\. (Soft\.|Firm, inside limits\.)$/.exec(text))) {
      return '触月速度 ' + m[1] + ' 米/秒。' + (m[2] === 'Soft.' ? '极其轻柔。' : '略重但在安全限度内。');
    }
    if ((m = /^Hit at ([\d.]+) m\/s\. Landing gear stroked to the stops\.$/.exec(text))) {
      return '以 ' + m[1] + ' 米/秒砸向月面，起落架缓冲器压缩到极限。';
    }
    if ((m = /^Level, on clear ground, ([\d.]+) km from the target\.$/.exec(text))) {
      return '姿态平稳，停在平坦月面上，距预定靶心 ' + m[1] + ' 公里。';
    }
    if ((m = /^(\d+)% propellant left in the tanks\.$/.exec(text))) {
      return '燃料箱尚余 ' + m[1] + '% 推进剂。';
    }
    if ((m = /^(\d+)% propellant left\. Thin\.$/.exec(text))) {
      return '燃料箱仅剩 ' + m[1] + '% 推进剂，非常紧张。';
    }
    if ((m = /^Tanks at (\d+)%\. That was about (\d+) seconds of engine\.$/.exec(text))) {
      return '燃料箱只剩 ' + m[1] + '%，差不多仅够再烧 ' + m[2] + ' 秒。';
    }
    if ((m = /^Oxygen at (\d+)%\. Enough\.$/.exec(text))) {
      return '氧气余量 ' + m[1] + '%，勉强够用。';
    }
    if ((m = /^Oxygen at (\d+)%\. Suit loop only from here\.$/.exec(text))) {
      return '氧气余量 ' + m[1] + '%，此后只能靠航天服闭环维生。';
    }
    if ((m = /^Kestrel met the surface at ([\d.]+) metres per second(.*)$/.exec(text))) {
      return '红隼号以每秒 ' + m[1] + ' 米的速度撞上月面。着陆腿承受极限只有 3 米/秒……港湾中心在无线电里呼唤了很久很久。';
    }
    if ((m = /^The stack came apart (.+)\. The escape tower fired/.exec(text))) {
      return '运载火箭在半空解体，逃逸塔及时点火将你的返回舱拽离险境。你全身湿透地获救了，只是今天去不了月球了。';
    }
    if ((m = /^The second stage shook itself apart at (\d+) kilometres\./.exec(text))) {
      return '二级火箭在 ' + m[1] + ' 公里高空解体。返回舱紧急分离并承受 11G 过载弹道再入，搜救队在海面找到了生还的你。';
    }
    if ((m = /^The pressure hull had taken one hit too many\. It let go (.+), all at once\./.exec(text))) {
      return '承压船体终因累积损伤过多而骤然破裂。港湾中心对着失联的频道呼叫了整整十一个小时。';
    }
    if ((m = /^The descent engine starved (\d+) metres above the surface\./.exec(text))) {
      return '下降发动机在距月面仅 ' + m[1] + ' 米处断油熄火。飞行指挥下令中止着陆，上升级应急发动机把你推回了环月轨道。';
    }
    if ((m = /^Kestrel wandered out of the launch corridor/.exec(text))) {
      return '红隼号偏离发射安全走廊太远，靶场安全官没有丝毫犹豫。箭体在高空被切断推力，逃逸舱十一分钟后溅落大洋。';
    }
    if ((m = /^The computer no longer knew where the ground was\./.exec(text))) {
      return '制导计算机已失去月面高度基准。指挥中心在低空下令中止降落，你乘上升级飞回轨道，俯瞰着原本属于你的落点。';
    }
    return text;
  }

  function t(lang, key, vars) {
    const dict = I18N[lang === 'zh' ? 'zh' : 'en'] || I18N.en;
    let str = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : (I18N.en[key] || key);
    if (vars) {
      for (const k of Object.keys(vars)) {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      }
    }
    return str;
  }

  return {
    STORAGE_PREFIX,
    I18N,
    RADIO_ZH,
    STAGE_META,
    FAULT_DEFS,
    clamp,
    fin,
    escapeHtml,
    cloneSafe,
    sanitizeSettings,
    sanitizeBest,
    sanitizeRecords,
    createStore,
    createPerfMonitor,
    computeRating,
    computeBlackboxReport,
    t,
    trText,
  };
});
