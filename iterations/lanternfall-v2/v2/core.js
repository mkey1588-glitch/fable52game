'use strict';
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LF_V2 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const STORAGE_KEYS = {
    save: 'lanternfall.v2.save',
    records: 'lanternfall.v2.records',
    lang: 'lanternfall.v2.lang',
    quality: 'lanternfall.v2.quality',
    formation: 'lanternfall.v2.formation'
  };

  function finiteNum(v, fallback, min, max) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  }

  function safeParseJSON(str, fallback) {
    if (typeof str !== 'string' || !str) return fallback;
    try {
      const parsed = JSON.parse(str);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function escapeHTML(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ----- Graphics Quality Presets & Adaptive Scaling ----- */
  const QUALITY_ORDER = ['high', 'balanced', 'performance'];
  const QUALITY_PRESETS = {
    high: {
      id: 'high',
      msaa: 4,
      cap: 2.1e6,
      dprMax: 2.0,
      ao: 1.0,
      bloom: 0.5,
      bloomPass: true,
      apertureMul: 1.0,
      shadows: true
    },
    balanced: {
      id: 'balanced',
      msaa: 2,
      cap: 1.35e6,
      dprMax: 1.35,
      ao: 0.65,
      bloom: 0.42,
      bloomPass: true,
      apertureMul: 0.0,
      shadows: true
    },
    performance: {
      id: 'performance',
      msaa: 0,
      cap: 0.85e6,
      dprMax: 1.0,
      ao: 0.0,
      bloom: 0.0,
      bloomPass: false,
      apertureMul: 0.0,
      shadows: false
    }
  };

  function getQualityPreset(id) {
    return QUALITY_PRESETS[id] || QUALITY_PRESETS.balanced;
  }

  function computeRenderScale(cw, ch, dpr, presetId, adaptiveScale) {
    const p = getQualityPreset(presetId);
    const safeW = Math.max(2, finiteNum(cw, 1280, 2, 16384));
    const safeH = Math.max(2, finiteNum(ch, 720, 2, 16384));
    const safeDpr = finiteNum(dpr, 1, 0.5, 4);
    const adapt = finiteNum(adaptiveScale, 1.0, 0.65, 1.0);
    let s = Math.min(safeDpr, p.dprMax) * adapt;
    if (safeW * safeH * s * s > p.cap) {
      s = Math.sqrt(p.cap / (safeW * safeH));
    }
    s = Math.max(0.5, s);
    return {
      width: Math.max(2, Math.round(safeW * s)),
      height: Math.max(2, Math.round(safeH * s)),
      scale: s,
      cw: safeW,
      ch: safeH
    };
  }

  function stepAdaptiveScale(currentScale, fps, presetId) {
    let s = finiteNum(currentScale, 1.0, 0.7, 1.0);
    if (!Number.isFinite(fps) || fps <= 0) return s;
    if (presetId === 'performance') return 1.0;
    if (fps < 48) {
      s = Math.max(0.75, +(s - 0.08).toFixed(2));
    } else if (fps >= 58 && s < 1.0) {
      s = Math.min(1.0, +(s + 0.04).toFixed(2));
    }
    return s;
  }

  /* ----- Tactical Squad Formations ----- */
  const FORMATION_ORDER = ['wedge', 'circle', 'spread'];
  const FORMATIONS = {
    wedge: {
      id: 'wedge',
      meleeDmgMul: 1.12,
      rangedDmgMul: 1.03,
      speedMul: 1.1,
      atkSpeedMul: 1.0,
      armorBonus: 0.0,
      regenMul: 1.0,
      aoeTakenMul: 1.0
    },
    circle: {
      id: 'circle',
      meleeDmgMul: 1.0,
      rangedDmgMul: 1.0,
      speedMul: 0.96,
      atkSpeedMul: 1.0,
      armorBonus: 0.14,
      regenMul: 1.4,
      aoeTakenMul: 0.92
    },
    spread: {
      id: 'spread',
      meleeDmgMul: 1.0,
      rangedDmgMul: 1.06,
      speedMul: 1.04,
      atkSpeedMul: 1.1,
      armorBonus: 0.0,
      regenMul: 0.9,
      aoeTakenMul: 0.75
    }
  };

  function getFormationConfig(id) {
    return FORMATIONS[id] || FORMATIONS.wedge;
  }

  function getFormationModifiers(formationId, heroCls, isRanged) {
    const f = getFormationConfig(formationId);
    return {
      dmgMul: isRanged ? f.rangedDmgMul : f.meleeDmgMul,
      speedMul: f.speedMul,
      atkSpeedMul: f.atkSpeedMul,
      armorBonus: f.armorBonus,
      regenMul: f.regenMul,
      aoeTakenMul: f.aoeTakenMul
    };
  }

  function computeFormationSlot(hero, heroes, anchorX, pathZFn, rally, formationId) {
    const fid = FORMATIONS[formationId] ? formationId : 'wedge';
    const list = Array.isArray(heroes) ? heroes : [];
    const idx = Math.max(0, list.indexOf(hero));
    const axBase = rally ? rally.x : anchorX;
    const azBase = rally ? rally.z : pathZFn(axBase);

    if (fid === 'circle') {
      // Carrier/Lamplighter anchors the center; companions guard the perimeter.
      const carrier = list.find(u => u.cls === 'lamplighter') || list[list.length - 1];
      if (hero === carrier) {
        return [axBase - 0.1, azBase];
      }
      const guards = list.filter(u => u !== carrier);
      const gi = Math.max(0, guards.indexOf(hero));
      const angles = [0, 2.05, -2.05, Math.PI];
      const ang = angles[gi % angles.length];
      const rad = 2.05;
      const sx = axBase + Math.cos(ang) * rad;
      const sz = (rally ? azBase : pathZFn(sx)) + Math.sin(ang) * rad;
      return [sx, sz];
    }

    if (fid === 'spread') {
      const melees = list.filter(u => !u.C.ranged);
      const rangeds = list.filter(u => u.C.ranged);
      let ox = 0;
      let oz = 0;
      if (!hero.C.ranged) {
        const mi = Math.max(0, melees.indexOf(hero));
        const span = melees.length <= 1 ? [0] : melees.map((_, k) => (k - (melees.length - 1) / 2) * 3.1);
        ox = 1.4;
        oz = span[mi] || 0;
      } else {
        const ri = Math.max(0, rangeds.indexOf(hero));
        const span = rangeds.length <= 1 ? [0] : rangeds.map((_, k) => (k - (rangeds.length - 1) / 2) * 3.4);
        ox = -1.9;
        oz = span[ri] || 0;
      }
      const sx = axBase + ox;
      const sz = (rally ? azBase : pathZFn(sx)) + oz;
      return [sx, sz];
    }

    // 'wedge' (Spearhead)
    const melees = list.filter(u => !u.C.ranged);
    const rangeds = list.filter(u => u.C.ranged);
    let ox = 0;
    let oz = 0;
    if (!hero.C.ranged) {
      const mi = Math.max(0, melees.indexOf(hero));
      if (mi === 0) {
        ox = 2.4;
        oz = 0.0;
      } else {
        const side = mi % 2 === 1 ? -1 : 1;
        ox = 1.0 - Math.floor((mi - 1) / 2) * 0.8;
        oz = side * (1.35 + Math.floor((mi - 1) / 2) * 0.7);
      }
    } else {
      const ri = Math.max(0, rangeds.indexOf(hero));
      const side = ri % 2 === 0 ? 1 : -1;
      const ring = Math.floor(ri / 2);
      ox = -1.45 - ring * 0.9;
      oz = rangeds.length === 1 ? 0 : side * (1.65 + ring * 0.85);
    }
    const sx = axBase + ox;
    const sz = (rally ? azBase : pathZFn(sx)) + oz;
    return [sx, sz];
  }

  /* ----- Inter-Stage Campfire 3-Pick-1 Relic / Blessing Draft ----- */
  const CAMPFIRE_BLESSINGS = [
    { id: 'bl_cinder_oil', cat: 'fire', max: 3, fx: { fireDmgMul: 0.22, dmgMul: 0.04 } },
    { id: 'bl_peat_brand', cat: 'fire', max: 3, fx: { fireDmgMul: 0.18, flarePowMul: 0.12 } },
    { id: 'bl_ash_brand', cat: 'fire', max: 3, fx: { fireDmgMul: 0.15, dmgMul: 0.08 } },
    { id: 'bl_bright_wick', cat: 'flare', max: 3, fx: { flareGainMul: 0.25, lightMul: 0.15 } },
    { id: 'bl_sun_tallow', cat: 'flare', max: 3, fx: { flarePowMul: 0.35, flareHealBonus: 0.08 } },
    { id: 'bl_beacon_lens', cat: 'flare', max: 3, fx: { lightMul: 0.18, flareGainMul: 0.18, powerBonus: 0.12 } },
    { id: 'bl_moor_rations', cat: 'stamina', max: 3, fx: { hpMul: 0.16, regenMul: 0.35 } },
    { id: 'bl_iron_stride', cat: 'stamina', max: 3, fx: { moveMul: 0.12, hasteMul: 0.10, reviveReduce: 0.18 } },
    { id: 'bl_hearth_brew', cat: 'stamina', max: 3, fx: { hpMul: 0.10, maxTonicBonus: 1, regenMul: 0.18 } },
    { id: 'bl_hawkeye_charm', cat: 'crit', max: 3, fx: { critChance: 0.10, critDmgBonus: 0.25 } },
    { id: 'bl_cold_iron', cat: 'crit', max: 3, fx: { critChance: 0.08, dmgMul: 0.08, hasteMul: 0.05 } },
    { id: 'bl_grim_tally', cat: 'crit', max: 3, fx: { critDmgBonus: 0.35, dmgMul: 0.07 } }
  ];

  function offerCampfireBlessings(rngFn, existing) {
    const r = typeof rngFn === 'function' ? rngFn : Math.random;
    const owned = existing || {};
    const avail = CAMPFIRE_BLESSINGS.filter(b => finiteNum(owned[b.id], 0, 0, 10) < b.max);
    if (!avail.length) return [];
    const cats = ['fire', 'flare', 'stamina', 'crit'];
    const shuffledCats = cats.slice().sort(() => r() - 0.5);
    const out = [];
    for (const cat of shuffledCats) {
      if (out.length >= 3) break;
      const inCat = avail.filter(b => b.cat === cat && !out.includes(b));
      if (inCat.length) out.push(inCat[Math.floor(r() * inCat.length)]);
    }
    const rem = avail.filter(b => !out.includes(b));
    while (out.length < 3 && rem.length) {
      out.push(rem.splice(Math.floor(r() * rem.length), 1)[0]);
    }
    return out;
  }

  function aggregateBlessingStats(blessingsMap) {
    const s = {
      fireDmgMul: 1,
      flareGainMul: 1,
      flarePowMul: 1,
      flareHealBonus: 0,
      lightMul: 1,
      hpMul: 1,
      regenMul: 1,
      hasteMul: 1,
      moveMul: 1,
      reviveReduce: 0,
      critChance: 0,
      critDmgBonus: 0,
      dmgMul: 1,
      powerBonus: 0,
      maxTonicBonus: 0
    };
    if (!blessingsMap || typeof blessingsMap !== 'object') return s;
    for (const b of CAMPFIRE_BLESSINGS) {
      const stacks = finiteNum(blessingsMap[b.id], 0, 0, b.max);
      if (stacks <= 0) continue;
      const fx = b.fx;
      if (fx.fireDmgMul) s.fireDmgMul += fx.fireDmgMul * stacks;
      if (fx.flareGainMul) s.flareGainMul += fx.flareGainMul * stacks;
      if (fx.flarePowMul) s.flarePowMul += fx.flarePowMul * stacks;
      if (fx.flareHealBonus) s.flareHealBonus += fx.flareHealBonus * stacks;
      if (fx.lightMul) s.lightMul += fx.lightMul * stacks;
      if (fx.hpMul) s.hpMul += fx.hpMul * stacks;
      if (fx.regenMul) s.regenMul += fx.regenMul * stacks;
      if (fx.hasteMul) s.hasteMul += fx.hasteMul * stacks;
      if (fx.moveMul) s.moveMul += fx.moveMul * stacks;
      if (fx.reviveReduce) s.reviveReduce = Math.min(0.65, s.reviveReduce + fx.reviveReduce * stacks);
      if (fx.critChance) s.critChance += fx.critChance * stacks;
      if (fx.critDmgBonus) s.critDmgBonus += fx.critDmgBonus * stacks;
      if (fx.dmgMul) s.dmgMul += fx.dmgMul * stacks;
      if (fx.powerBonus) s.powerBonus += fx.powerBonus * stacks;
      if (fx.maxTonicBonus) s.maxTonicBonus += fx.maxTonicBonus * stacks;
    }
    return s;
  }

  function pickStewardBlessing(offer, existing) {
    if (!Array.isArray(offer) || !offer.length) return 0;
    const owned = existing || {};
    let best = 0;
    let bestScore = -1;
    offer.forEach((b, i) => {
      const priority = b.cat === 'flare' ? 1.15 : b.cat === 'stamina' ? 1.12 : b.cat === 'fire' ? 1.08 : 1.05;
      const newBonus = (owned[b.id] || 0) === 0 ? 0.15 : 0;
      const score = priority + newBonus;
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    });
    return best;
  }

  /* ----- Persistent Run Chronicle & Best Depth (lanternfall.v2.records) ----- */
  function createDefaultRecords() {
    return {
      version: 2,
      bestDepth: 0,
      bestLevel: 0,
      bestTime: 0,
      totalRuns: 0,
      totalKills: 0,
      totalWaylights: 0,
      chronicle: []
    };
  }

  function sanitizeChronicleEntry(e) {
    if (!e || typeof e !== 'object') return null;
    const stage = Math.floor(finiteNum(e.stage, 0, 0, 9999));
    const level = Math.floor(finiteNum(e.level, 1, 1, 9999));
    const time = Math.floor(finiteNum(e.time, 0, 0, 1e7));
    const kills = Math.floor(finiteNum(e.kills, 0, 0, 1e7));
    const lit = Math.floor(finiteNum(e.lit, 0, 0, 9999));
    const embers = Math.floor(finiteNum(e.embers, 0, 0, 1e6));
    const ts = finiteNum(e.ts, Date.now(), 0, 1e15);
    const party = Array.isArray(e.party) ? e.party.slice(0, 4).map(x => String(x || '')).filter(Boolean) : [];
    const blessings = Array.isArray(e.blessings) ? e.blessings.slice(0, 24).map(x => String(x || '')).filter(Boolean) : [];
    const formation = FORMATIONS[e.formation] ? e.formation : 'wedge';
    const reason = e.reason === 'retired' ? 'retired' : 'fallen';
    const reach = typeof e.reach === 'string' ? e.reach.slice(0, 40) : 'LOW MOOR';
    return {
      id: typeof e.id === 'string' ? e.id.slice(0, 40) : ('run-' + Math.round(ts)),
      ts,
      stage,
      reach,
      level,
      time,
      kills,
      lit,
      embers,
      party,
      blessings,
      formation,
      reason
    };
  }

  function normalizeRecords(raw) {
    const def = createDefaultRecords();
    if (!raw || typeof raw !== 'object') return def;
    const chronicle = Array.isArray(raw.chronicle)
      ? raw.chronicle.map(sanitizeChronicleEntry).filter(Boolean).slice(0, 25)
      : [];
    return {
      version: 2,
      bestDepth: Math.floor(finiteNum(raw.bestDepth, 0, 0, 9999)),
      bestLevel: Math.floor(finiteNum(raw.bestLevel, 0, 0, 9999)),
      bestTime: Math.floor(finiteNum(raw.bestTime, 0, 0, 1e7)),
      totalRuns: Math.floor(finiteNum(raw.totalRuns, 0, 0, 1e7)),
      totalKills: Math.floor(finiteNum(raw.totalKills, 0, 0, 1e9)),
      totalWaylights: Math.floor(finiteNum(raw.totalWaylights, 0, 0, 1e7)),
      chronicle
    };
  }

  function updateBestDepth(records, stage, level, time) {
    const rec = normalizeRecords(records);
    rec.bestDepth = Math.max(rec.bestDepth, Math.floor(finiteNum(stage, 0, 0, 9999)));
    rec.bestLevel = Math.max(rec.bestLevel, Math.floor(finiteNum(level, 0, 0, 9999)));
    rec.bestTime = Math.max(rec.bestTime, Math.floor(finiteNum(time, 0, 0, 1e7)));
    return rec;
  }

  function recordRunEntry(records, entry) {
    const rec = normalizeRecords(records);
    const clean = sanitizeChronicleEntry(entry);
    if (!clean) return rec;
    rec.bestDepth = Math.max(rec.bestDepth, clean.stage);
    rec.bestLevel = Math.max(rec.bestLevel, clean.level);
    rec.bestTime = Math.max(rec.bestTime, clean.time);
    rec.totalRuns += 1;
    rec.totalKills += clean.kills;
    rec.totalWaylights += clean.lit;
    rec.chronicle.unshift(clean);
    if (rec.chronicle.length > 25) rec.chronicle.length = 25;
    return rec;
  }

  function loadRecords(storage) {
    const st = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!st) return createDefaultRecords();
    try {
      const raw = st.getItem(STORAGE_KEYS.records);
      if (!raw) return createDefaultRecords();
      return normalizeRecords(safeParseJSON(raw, null));
    } catch (e) {
      return createDefaultRecords();
    }
  }

  function saveRecords(storage, records) {
    const st = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const clean = normalizeRecords(records);
    if (!st) return clean;
    try {
      st.setItem(STORAGE_KEYS.records, JSON.stringify(clean));
    } catch (e) { }
    return clean;
  }

  /* ----- Bilingual EN / 中文 Dictionary ----- */
  const I18N = {
    en: {
      ui: {
        titleTagline: 'CARRY THE LAST LIGHT ACROSS THE MOOR',
        begin: 'BEGIN',
        continueBtn: 'CONTINUE',
        newRun: 'NEW RUN',
        newRunSub: 'abandon the saved road',
        stageShort: 'STAGE {n}',
        levelShort: 'LEVEL {n}',
        waylightLabel: 'WAYLIGHT {n}',
        bestRunTitle: 'BEST DEPTH: WAYLIGHT {stage} · LEVEL {level} · EMBERS {embers}',
        clickForSound: 'CLICK FOR SOUND',
        autoBeginIn: 'THE ROAD BEGINS ON ITS OWN IN {s}',
        menu: 'MENU',
        soundOn: 'SOUND',
        muted: 'MUTED',
        soundStatusOn: 'SOUND ON',
        pushDefaultOn: 'DEFAULT: PUSH',
        pushDefaultOff: 'DEFAULT: HOLD',
        stewardOn: 'STEWARD ON',
        stewardOff: 'STEWARD OFF',
        flare: 'FLARE',
        tonics: 'TONICS',
        deadly: 'DEADLY',
        risky: 'RISKY',
        safe: 'SAFE',
        pause: 'PAUSE',
        resume: 'RESUME',
        pausedTitle: 'ROAD PAUSED',
        pausedSub: 'Press P or click Resume to carry the lantern onward',
        visPausedToast: 'PAUSED WHILE HIDDEN',
        lostTitle: 'THE LANTERN WENT OUT',
        lostBody: 'The graphics context was lost. Reload the page to relight it.',
        chooseOne: 'CHOOSE ONE',
        wholeParty: 'WHOLE PARTY',
        rankOf: 'RANK {r} OF 3',
        stewardOffTip: 'THE STEWARD IS OFF: TAKE YOUR TIME',
        yourChoice: 'YOUR CHOICE',
        stewardChooses: 'THE STEWARD CHOOSES',
        pushingOn: 'PUSHING ON',
        holding: 'HOLDING',
        newRunBegins: 'A NEW RUN BEGINS',
        walkingOn: 'WALKING ON',
        inSec: '{label} IN {s}',
        waylightRelitTitle: 'WAYLIGHT {n} RELIT',
        roadAheadLooks: '{reach} · THE ROAD AHEAD LOOKS ',
        pushOn: 'PUSH ON',
        pushOnSub: 'STAGE {n}: HARDER, RICHER [1]',
        holdHere: 'HOLD HERE',
        holdHereSub: 'PICKED-OVER GROUND: 80% REWARDS [2]',
        lanternFallsTitle: 'THE LANTERN FALLS',
        lanternFallsSub: 'THE MOOR TAKES BACK THE DARK',
        furthestWaylight: 'FURTHEST WAYLIGHT',
        levelLabel: 'LEVEL',
        timeOnRoad: 'TIME ON THE ROAD',
        foesUnmade: 'FOES UNMADE',
        embersGathered: 'EMBERS GATHERED',
        bestEver: 'BEST EVER',
        spendEmbers: 'SPEND EMBERS · YOU HOLD {n}',
        lightAgain: 'LIGHT THE LANTERN AGAIN',
        done: 'DONE',
        embersCost: '{n} EMBERS',
        awayTitle: 'WHILE YOU WERE AWAY',
        awayHeld: 'THE PARTY HELD THE ROAD FOR {dur}',
        silverLabel: 'SILVER',
        levelsLabel: 'LEVELS',
        walkOn: 'WALK ON',
        menuPartyTitle: 'THE PARTY',
        menuGearTitle: 'GEAR',
        menuCampTitle: 'CAMP',
        menuBoonsTitle: 'BOONS',
        menuChronicleTitle: 'CHRONICLE',
        menuSoundTitle: 'SOUND & DISPLAY',
        tabParty: 'PARTY',
        tabGear: 'GEAR',
        tabCamp: 'CAMP',
        tabBoons: 'BOONS',
        tabChronicle: 'CHRONICLE',
        tabSound: 'DISPLAY & SOUND',
        partySub: 'FOUR WALK THE ROAD. A CHANGE OF PARTY BEGINS THE STAGE AGAIN.',
        joinsAt: 'JOINS AT WAYLIGHT {n}, OR CALL WITH EMBERS',
        inParty: 'IN PARTY',
        resting: 'RESTING',
        locked: 'LOCKED',
        setOutParty: 'SET OUT WITH THIS PARTY',
        chooseMore: 'CHOOSE {n} MORE',
        statLife: 'life',
        statDamage: 'damage',
        statPerSec: '/s',
        statSkillPower: 'skill power',
        slotNone: '{slot}: NONE',
        nothingFound: 'nothing found yet',
        betterGearTip: 'BETTER GEAR IS WORN AT ONCE. THE REST IS BROKEN DOWN FOR SILVER.',
        cardsTaken: 'CARDS TAKEN',
        blessingsTaken: 'CAMPFIRE BLESSINGS',
        silverInHand: 'SILVER IN HAND: {n}',
        carriedCount: '{n} carried',
        silverCost: '{n} SILVER',
        boonsSub: 'EMBERS ARE GATHERED WHEN THE LANTERN FALLS. YOU HOLD {have}. THIS RUN WOULD PAY {pay}.',
        giveUpBtn: 'LET THE LANTERN FALL',
        giveUpSub: 'END THIS RUN NOW AND TAKE THE EMBERS',
        musicLabel: 'MUSIC',
        effectsLabel: 'EFFECTS',
        muteLabel: 'MUTE',
        qualityLabel: 'GRAPHICS QUALITY',
        qualitySub: 'Switch presets if FPS dips on software or mobile GPUs.',
        formationLabel: 'SQUAD FORMATION',
        silenceGroup: 'SILENCE A GROUP',
        silenceTip: 'Tick a group to silence it. F8 shows a live list of every sound as it plays.',
        controlsHint: 'SPACE: LANTERN FLARE · F: FORMATION · P: PAUSE · CLICK FOE: FOCUS · CLICK GROUND: MOVE · 1 2 3: CHOICES · M: MENU · C: CLOSE VIEW · ESC: CLOSE',
        langSwitchLabel: 'EN / 中文',
        tooltipSilver: 'Silver',
        tooltipEmbers: 'Embers',
        tooltipFlames: 'Lantern flames',
        tooltipVolume: 'Volume',
        tooltipPush: 'What the party does after a waylight when you do not choose',
        tooltipSteward: 'The Steward makes choices for you when a countdown runs out',
        tooltipFlare: 'Lantern Flare (Space)',
        tooltipQuality: 'Cycle Graphics Quality Preset',
        tooltipFormation: 'Cycle Squad Formation (F)',
        tooltipLanguage: 'Switch Language (EN / 中文)',
        tooltipPause: 'Pause / Resume (P)',
        campfireTitle: 'CAMPFIRE BLESSING',
        campfireSub: 'GATHER BY THE RELIT WAYLIGHT · CHOOSE 1 OF 3 RELICS',
        campfireBadge: 'RANK {r} OF {m}',
        chronicleEmpty: 'No fallen lanterns recorded yet. Walk the moor to forge your chronicle.',
        chronicleStats: 'BEST DEPTH: WAYLIGHT {depth} · RUNS: {runs} · FOES: {kills} · WAYLIGHTS: {lit}',
        chronicleClear: 'CLEAR RECORDS',
        chronicleCleared: 'CHRONICLE CLEARED',
        reasonFallen: 'FALLEN',
        reasonRetired: 'RETIRED',
        toastFocus: 'FOCUS',
        toastHoldLine: 'HOLD THE LINE',
        toastQuicksilver: 'QUICKSILVER',
        toastRiposte: 'RIPOSTE',
        toastRises: 'RISES',
        toastTonic: 'TONIC',
        toastFlare: 'LANTERN FLARE',
        toastEnraged: '{name} IS ENRAGED',
        toastHeroDown: '{name} HAS FALLEN',
        toastFlameOut: 'A FLAME GUTTERS OUT',
        toastLastFlame: 'THE LAST FLAME GUTTERS',
        toastRelic: 'RELIC: {name}',
        toastGilded: 'GILDED {name}',
        toastCamp: 'CAMP: {name} {lv}',
        toastJoins: '{name} JOINS THE ROAD',
        toastFallsBack: 'THE PARTY FALLS BACK TO STAGE {n}',
        toastWaylightRelit: 'WAYLIGHT {n} RELIT',
        toastBlessing: 'BLESSING: {name}',
        toastFormation: 'FORMATION: {name}',
        toastQuality: 'QUALITY: {name}',
        slotNames: { weapon: 'WEAPON', armour: 'ARMOUR', trinket: 'TRINKET' },
        audioCats: {
          swords: 'swords', shields: 'shields', bows: 'bows', arrowhits: 'arrow & weapon impacts',
          spellcasts: 'spell casts', spellhits: 'spell hits', creatures: 'creatures',
          ui: 'ui', footsteps: 'footsteps', music: 'music', campfire: 'campfire', wind: 'wind'
        }
      },
      qualities: {
        high: { name: 'HIGH HDR', short: 'HDR', desc: '4x MSAA · AO · Bloom · 22-tap DOF · Shadows' },
        balanced: { name: 'BALANCED', short: 'BAL', desc: '2x MSAA · AO · Bloom · No DOF · 60 FPS lock' },
        performance: { name: 'PERFORMANCE', short: 'PERF', desc: 'No MSAA/AO/DOF/Shadows · Low-res scale' }
      },
      formations: {
        wedge: { name: 'WEDGE', desc: 'Spearhead advance: +12% melee damage, +10% move speed' },
        circle: { name: 'CIRCLE', desc: 'Guard the carrier: +14% damage reduction, +40% light regen' },
        spread: { name: 'SPREAD', desc: 'Skirmish line: +10% attack speed, -25% AoE damage taken' }
      },
      blessingCats: {
        fire: 'FIRE RELIC',
        flare: 'FLARE RELIC',
        stamina: 'STAMINA RELIC',
        crit: 'CRIT RELIC'
      },
      blessings: {
        bl_cinder_oil: { name: 'CINDER OIL', desc: '+22% Fire damage and +4% squad damage' },
        bl_peat_brand: { name: 'PEAT BRAND', desc: '+18% Fire damage and +12% Lantern Flare power' },
        bl_ash_brand: { name: 'ASHEN BRAND', desc: '+15% Fire damage and +8% squad damage' },
        bl_bright_wick: { name: 'BRIGHT WICK', desc: '+25% Flare charge speed and +15% Lantern light radius' },
        bl_sun_tallow: { name: 'SUN-TALLOW', desc: '+35% Lantern Flare damage and +8% Flare heal' },
        bl_beacon_lens: { name: 'BEACON LENS', desc: '+18% light radius, +18% Flare charge, +12% skill power' },
        bl_moor_rations: { name: 'MOOR RATIONS', desc: '+16% squad max HP and +35% light regeneration' },
        bl_iron_stride: { name: 'IRON STRIDE', desc: '+12% move speed, +10% attack speed, 18% faster revival' },
        bl_hearth_brew: { name: 'HEARTH BREW', desc: '+10% squad max HP, +18% light regen, +1 max tonic' },
        bl_hawkeye_charm: { name: 'HAWKEYE CHARM', desc: '+10% crit chance and +25% crit damage' },
        bl_cold_iron: { name: 'COLD-IRON EDGE', desc: '+8% crit chance, +8% squad damage, +5% attack speed' },
        bl_grim_tally: { name: 'GRIM TALLY', desc: '+35% crit damage and +7% squad damage' }
      },
      reaches: {
        'LOW MOOR': 'LOW MOOR',
        'DROWNED FEN': 'DROWNED FEN',
        'BARROW DOWNS': 'BARROW DOWNS',
        'THORNWOOD': 'THORNWOOD',
        'ASHEN TOR': 'ASHEN TOR'
      },
      heroes: {
        warden: { name: 'WARDEN', role: 'TANK', blurb: 'Draws the gloam onto a scarred shield.' },
        reaver: { name: 'REAVER', role: 'HEAVY MELEE', blurb: 'A greatsword and the weight to use it.' },
        fletcher: { name: 'FLETCHER', role: 'RANGED', blurb: 'A longbow as tall as the archer.' },
        lamplighter: { name: 'LAMPLIGHTER', role: 'FIRE CASTER', blurb: 'Carries the last lit lantern.' },
        apothecary: { name: 'APOTHECARY', role: 'SUPPORT', blurb: 'Tonics, firepots and quick hands.' },
        rimebinder: { name: 'RIMEBINDER', role: 'FROST CASTER', blurb: 'Binds the cold of the moor to a pale shard.' }
      },
      skills: {
        bash: { name: 'SHIELD BASH', d: 'staggers a target' },
        hold: { name: 'HOLD THE LINE', d: 'taunts, takes less harm' },
        riposte: { name: 'RIPOSTE', d: 'counter-cut after a blow' },
        cleave: { name: 'CLEAVE', d: 'a wide arc' },
        sunder: { name: 'SUNDER', d: 'shakes the ground in a line' },
        wind: { name: 'SECOND WIND', d: 'hits harder when hurt' },
        aimed: { name: 'AIMED SHOT', d: 'one heavy arrow' },
        volley: { name: 'VOLLEY', d: 'arrows fall on a group' },
        pin: { name: 'PINNING SHOT', d: 'slows a target' },
        flare: { name: 'FLARE', d: 'a bolt that bursts' },
        kindle: { name: 'KINDLE', d: 'warm light mends the party' },
        cinder: { name: 'CINDERFALL', d: 'embers rain on an area' },
        tonic: { name: 'TONIC', d: 'heals the most hurt' },
        firepot: { name: 'FIREPOT', d: 'leaves a burning patch' },
        quick: { name: 'QUICKSILVER', d: 'speeds the party' },
        lance: { name: 'FROST LANCE', d: 'pierces a line' },
        hoar: { name: 'HOARFROST', d: 'ground that slows' },
        shatter: { name: 'SHATTER', d: 'chilled foes burst' }
      },
      grades: {
        0: 'WORN', 1: 'TEMPERED', 2: 'GILDED', 3: 'RELIC'
      },
      itemNames: {
        'Arming Sword': 'Arming Sword', 'Greatsword': 'Greatsword', 'Longbow': 'Longbow',
        'Lantern Pole': 'Lantern Pole', 'Flask Belt': 'Flask Belt', 'Shard Staff': 'Shard Staff',
        'Hauberk': 'Hauberk', 'Mail Shirt': 'Mail Shirt', 'Padded Jack': 'Padded Jack',
        'Waxed Coat': 'Waxed Coat', 'Apron Coat': 'Apron Coat', 'Winter Robe': 'Winter Robe',
        'Wayfarer\u2019s Token': 'Wayfarer\u2019s Token', 'Iron Ring': 'Iron Ring', 'Tin Whistle': 'Tin Whistle',
        'Knucklebone': 'Knucklebone', 'Sprig of Heather': 'Sprig of Heather', 'Flint and Steel': 'Flint and Steel', 'Lead Charm': 'Lead Charm'
      },
      relicPrefixes: {
        Wickfall: 'Wickfall', Gloamrend: 'Gloamrend', Barrowkeeper: 'Barrowkeeper', 'Ashen Vow': 'Ashen Vow',
        Moorwarden: 'Moorwarden', 'Last Light': 'Last Light', Peatborn: 'Peatborn', Stormcrow: 'Stormcrow',
        Emberwake: 'Emberwake', Longnight: 'Longnight', Cairnsong: 'Cairnsong', Hearthward: 'Hearthward'
      },
      relicSpecials: {
        haste: '+12% attack speed',
        cdr: 'skills return 12% sooner',
        leech: 'mends 3% of damage dealt',
        ward: 'takes 10% less harm',
        silver: '+20% silver found',
        crit: '+10% heavy blows'
      },
      bossTitles: {
        'THE BARROW KING': 'THE BARROW KING',
        'THE KING UNDER RUST': 'THE KING UNDER RUST',
        'THE CROWNLESS': 'THE CROWNLESS',
        'LORD OF THE LONG DARK': 'LORD OF THE LONG DARK',
        'OLD MOSSJAW': 'OLD MOSSJAW',
        'THE WALKING CAIRN': 'THE WALKING CAIRN',
        'GRANDFATHER STONE': 'GRANDFATHER STONE',
        'THE TOR THAT WOKE': 'THE TOR THAT WOKE',
        'THE HOLLOW STAG': 'THE HOLLOW STAG',
        'THE ANTLERED GLOAM': 'THE ANTLERED GLOAM',
        'WINTER\u2019S HART': 'WINTER\u2019S HART',
        'THE WHITE RUN': 'THE WHITE RUN'
      },
      cards: {
        w_hp: { name: 'OAKEN HEART', d: 'Warden: +25% life' },
        w_hold: { name: 'WALL OF IRON', d: 'Hold the Line lasts 2s longer and blocks more' },
        w_bash: { name: 'BROAD BOSS', d: 'Shield Bash strikes every foe in reach, +25% damage' },
        w_rip: { name: 'OLD SOLDIER', d: 'Riposte strikes more often and harder' },
        r_cleave: { name: 'WIDE ARC', d: 'Cleave: +30% damage and reach' },
        r_sunder: { name: 'EARTHSHAKER', d: 'Sunder returns 20% sooner and runs further' },
        r_wind: { name: 'BLOOD UP', d: 'Second Wind wakes sooner and bites deeper' },
        r_dmg: { name: 'WHETTED EDGE', d: 'Reaver: +18% damage' },
        f_volley: { name: 'FULL QUIVER', d: 'Volley: +3 arrows' },
        f_aimed: { name: 'HAWK EYE', d: 'Aimed Shot: +40% damage' },
        f_pin: { name: 'BARBED HEADS', d: 'Pinned foes stay slowed longer and take +15% harm' },
        f_haste: { name: 'STEADY HANDS', d: 'Fletcher: +15% attack speed' },
        l_flare: { name: 'LINGERING FLAME', d: 'Flare leaves burning ground' },
        l_kindle: { name: 'WARM HEARTH', d: 'Kindle mends 30% more' },
        l_cinder: { name: 'EMBER STORM', d: 'Cinderfall: wider and 25% hotter' },
        l_dmg: { name: 'TRIMMED WICK', d: 'Lamplighter: +18% damage' },
        a_tonic: { name: 'STRONG TONIC', d: 'Tonic mends 30% more and splashes nearby allies' },
        a_fire: { name: 'WILDFIRE', d: 'Firepot burns 2s longer and 25% hotter' },
        a_quick: { name: 'DOUBLE DOSE', d: 'Quicksilver lasts 2s longer' },
        a_kit: { name: 'FIELD KIT', d: 'Fallen heroes rise 25% sooner' },
        b_lance: { name: 'SPLINTER', d: 'Frost Lance: +25% damage, chills longer' },
        b_hoar: { name: 'DEEP COLD', d: 'Hoarfrost: wider and slows more' },
        b_shatter: { name: 'BRITTLE', d: 'Shatter: +35% damage' },
        b_rime: { name: 'NUMBING RIME', d: 'Chilled foes deal 10% less harm' },
        p_dmg: { name: 'KEEN EDGES', d: 'Whole party: +10% damage' },
        p_hp: { name: 'HARDENED', d: 'Whole party: +12% life' },
        p_light: { name: 'BRIGHT LANTERN', d: 'Lantern radius +15%' },
        p_haste: { name: 'QUICK MARCH', d: 'Whole party: +7% attack speed' },
        p_silver: { name: 'SCAVENGERS', d: '+25% silver found' },
        p_flare: { name: 'FULL RESERVOIR', d: 'Lantern Flare fills 30% faster and burns 30% hotter' },
        p_xp: { name: 'HARD LESSONS', d: '+15% experience' }
      },
      camp: {
        whet: { name: 'WHETSTONE', d: 'party damage' },
        dress: { name: 'FIELD DRESSING', d: 'party life, healing between packs' },
        oil: { name: 'LAMP OIL', d: 'lantern radius, mending in the light' },
        tonic: { name: 'TONICS', d: 'tonics carried and their strength' }
      },
      boons: {
        dmg: { name: 'EMBER OF WRATH', d: '+6% damage, every run' },
        hp: { name: 'EMBER OF ENDURANCE', d: '+6% life, every run' },
        silver: { name: 'EMBER OF PLENTY', d: '+10% silver, every run' },
        xp: { name: 'EMBER OF MEMORY', d: '+8% experience, every run' },
        start: { name: 'EMBER OF THE ROAD', d: 'begin one stage further on' },
        apothecary: { name: 'CALL THE APOTHECARY', d: 'unlocks the Apothecary now' },
        rimebinder: { name: 'CALL THE RIMEBINDER', d: 'unlocks the Rimebinder now' }
      }
    },
    zh: {
      ui: {
        titleTagline: '携最后的微光穿越荒原',
        begin: '启程',
        continueBtn: '继续征程',
        newRun: '重新开始',
        newRunSub: '放弃当前存档进度',
        stageShort: '第 {n} 程',
        levelShort: '等级 {n}',
        waylightLabel: '路灯 {n}',
        bestRunTitle: '最深纪录：路灯 {stage} · 等级 {level} · 余烬 {embers}',
        clickForSound: '点击开启音效',
        autoBeginIn: '{s} 秒后自动启程',
        menu: '菜单',
        soundOn: '音效',
        muted: '静音',
        soundStatusOn: '音效开启',
        pushDefaultOn: '默认：推进',
        pushDefaultOff: '默认：驻守',
        stewardOn: '管家开启',
        stewardOff: '管家关闭',
        flare: '耀斑',
        tonics: '药剂',
        deadly: '致命',
        risky: '凶险',
        safe: '安全',
        pause: '暂停',
        resume: '继续',
        pausedTitle: '征途已暂停',
        pausedSub: '按 P 键或点击继续，携灯前行',
        visPausedToast: '切出标签页已自动暂停',
        lostTitle: '提灯熄灭',
        lostBody: '图形上下文已丢失，请刷新页面重新点亮。',
        chooseOne: '择一强化',
        wholeParty: '全队通用',
        rankOf: '第 {r} 阶（共 3 阶）',
        stewardOffTip: '管家已关闭：请从容抉择',
        yourChoice: '请自行选择',
        stewardChooses: '管家即将代选',
        pushingOn: '即将推进',
        holding: '即将驻守',
        newRunBegins: '新征程即将开始',
        walkingOn: '即将继续前行',
        inSec: '{label}（{s}秒）',
        waylightRelitTitle: '第 {n} 盏路灯已重燃',
        roadAheadLooks: '{reach} · 前方路途看似',
        pushOn: '继续推进',
        pushOnSub: '第 {n} 程：更凶险，更丰厚 [1]',
        holdHere: '驻守此地',
        holdHereSub: '反复搜刮之地：80% 收益 [2]',
        lanternFallsTitle: '提灯陨落',
        lanternFallsSub: '荒原重新吞没了黑暗',
        furthestWaylight: '最远路灯',
        levelLabel: '队伍等级',
        timeOnRoad: '征途耗时',
        foesUnmade: '斩杀妖邪',
        embersGathered: '收获余烬',
        bestEver: '历史最佳',
        spendEmbers: '熔铸余烬 · 当前持有 {n}',
        lightAgain: '再次点亮提灯',
        done: '已满阶',
        embersCost: '{n} 余烬',
        awayTitle: '离线期间',
        awayHeld: '小队在荒原中坚守了 {dur}',
        silverLabel: '银币',
        levelsLabel: '提升等级',
        walkOn: '继续行进',
        menuPartyTitle: '小队整备',
        menuGearTitle: '装备圣物',
        menuCampTitle: '营地补给',
        menuBoonsTitle: '余烬恩赐',
        menuChronicleTitle: '征程编年史',
        menuSoundTitle: '画质与声音',
        tabParty: '队伍',
        tabGear: '装备',
        tabCamp: '营地',
        tabBoons: '恩赐',
        tabChronicle: '编年史',
        tabSound: '画质与声音',
        partySub: '四人同行荒原。更换队员将重新开始当前路程。',
        joinsAt: '抵达第 {n} 盏路灯加入，或以余烬提前呼唤',
        inParty: '出战中',
        resting: '待命',
        locked: '未解锁',
        setOutParty: '以此阵容出发',
        chooseMore: '还需选择 {n} 名',
        statLife: '生命',
        statDamage: '攻击',
        statPerSec: '/秒',
        statSkillPower: '技能强度',
        slotNone: '{slot}：无',
        nothingFound: '尚未寻得',
        betterGearTip: '更优装备会自动穿戴，其余折算为银币。',
        cardsTaken: '已选战技卡',
        blessingsTaken: '篝火赐福圣物',
        silverInHand: '持有银币：{n}',
        carriedCount: '携带 {n} 瓶',
        silverCost: '{n} 银币',
        boonsSub: '提灯熄灭后可带回余烬。当前持有 {have}，本局结算可得 {pay}。',
        giveUpBtn: '熄灯结算',
        giveUpSub: '立即结束本局并带走当前余烬',
        musicLabel: '音乐音量',
        effectsLabel: '音效音量',
        muteLabel: '全局静音',
        qualityLabel: '图形画质预设',
        qualitySub: '低性能或集显设备可切换预设以锁定 60 FPS。',
        formationLabel: '战术阵型',
        silenceGroup: '屏蔽指定音效分组',
        silenceTip: '勾选可静音对应音效组。按 F8 查看实时音频触发监控。',
        controlsHint: '空格：提灯耀斑 · F：切换阵型 · P：暂停 · 点击敌人：集火 · 点击地面：移动 · 1 2 3：选择 · M：菜单 · C：近景视角 · ESC：关闭',
        langSwitchLabel: '中文 / EN',
        tooltipSilver: '银币',
        tooltipEmbers: '余烬',
        tooltipFlames: '提灯火种',
        tooltipVolume: '音量',
        tooltipPush: '重燃路灯后未操作时的默认行为',
        tooltipSteward: '倒计时结束时由管家自动做出抉择',
        tooltipFlare: '提灯耀斑（空格键）',
        tooltipQuality: '切换画质预设',
        tooltipFormation: '切换战术阵型（F 键）',
        tooltipLanguage: '切换语言（EN / 中文）',
        tooltipPause: '暂停 / 继续（P 键）',
        campfireTitle: '篝火赐福',
        campfireSub: '围坐于重燃的路灯火旁 · 从 3 件圣物中择 1 赐福',
        campfireBadge: '第 {r} 阶（上限 {m}）',
        chronicleEmpty: '暂无陨落记录。深入荒原以书写你的编年史。',
        chronicleStats: '最深深度：路灯 {depth} · 总出征：{runs} · 斩杀：{kills} · 点亮路灯：{lit}',
        chronicleClear: '清除记录',
        chronicleCleared: '编年史已清除',
        reasonFallen: '提灯陨落',
        reasonRetired: '主动撤离',
        toastFocus: '集火',
        toastHoldLine: '坚守阵线',
        toastQuicksilver: '水银疾行',
        toastRiposte: '反击斩',
        toastRises: '重整起身',
        toastTonic: '饮下药剂',
        toastFlare: '提灯耀斑',
        toastEnraged: '{name} 陷入狂暴',
        toastHeroDown: '{name} 力竭倒下',
        toastFlameOut: '一缕火种熄灭',
        toastLastFlame: '最后一缕火种熄灭',
        toastRelic: '圣物：{name}',
        toastGilded: '鎏金装备：{name}',
        toastCamp: '营地强化：{name} {lv}',
        toastJoins: '{name} 加入了行伍',
        toastFallsBack: '小队撤退至第 {n} 程',
        toastWaylightRelit: '第 {n} 盏路灯已重燃',
        toastBlessing: '篝火赐福：{name}',
        toastFormation: '切换阵型：{name}',
        toastQuality: '画质预设：{name}',
        slotNames: { weapon: '武器', armour: '护甲', trinket: '饰品' },
        audioCats: {
          swords: '刀剑', shields: '盾牌', bows: '弓弩', arrowhits: '箭矢与打击',
          spellcasts: '施法吟唱', spellhits: '法术命中', creatures: '怪物声效',
          ui: '界面音效', footsteps: '脚步声', music: '背景音乐', campfire: '篝火声', wind: '风声'
        }
      },
      qualities: {
        high: { name: '高画质 HDR', short: 'HDR', desc: '4x MSAA · AO · 泛光 · 22采样景深 · 阴影' },
        balanced: { name: '均衡 60帧', short: '均衡', desc: '2x MSAA · AO · 泛光 · 关景深 · 稳60帧' },
        performance: { name: '极速性能', short: '性能', desc: '关MSAA/AO/景深/阴影 · 低分辨率缩放' }
      },
      formations: {
        wedge: { name: '楔形突击', desc: '锋矢阵：近战伤害 +12%，移动速度 +10%' },
        circle: { name: '护卫圆阵', desc: '拱卫持灯人：免伤 +14%，灯火回血 +40%' },
        spread: { name: '散开游击', desc: '散兵线：攻击速度 +10%，受范围伤害 -25%' }
      },
      blessingCats: {
        fire: '烈焰圣物',
        flare: '耀斑圣物',
        stamina: '体魄圣物',
        crit: '暴击圣物'
      },
      blessings: {
        bl_cinder_oil: { name: '烬火灯油', desc: '火焰伤害 +22%，全队攻击伤害 +4%' },
        bl_peat_brand: { name: '泥炭火烙', desc: '火焰伤害 +18%，提灯耀斑伤害 +12%' },
        bl_ash_brand: { name: '灰烬印记', desc: '火焰伤害 +15%，全队攻击伤害 +8%' },
        bl_bright_wick: { name: '炽亮灯芯', desc: '耀斑充能速度 +25%，提灯照亮半径 +15%' },
        bl_sun_tallow: { name: '烈阳灯脂', desc: '提灯耀斑伤害 +35%，耀斑额外治疗 +8%' },
        bl_beacon_lens: { name: '聚光透镜', desc: '照亮半径 +18%，耀斑充能 +18%，技能强度 +12%' },
        bl_moor_rations: { name: '荒原干粮', desc: '全队最大生命 +16%，灯下自然回复 +35%' },
        bl_iron_stride: { name: '铁履行军', desc: '移速 +12%，攻速 +10%，倒地复苏快 18%' },
        bl_hearth_brew: { name: '炉火药剂', desc: '全队生命 +10%，灯下回复 +18%，药剂上限 +1' },
        bl_hawkeye_charm: { name: '鹰眼护符', desc: '暴击率 +10%，暴击伤害 +25%' },
        bl_cold_iron: { name: '寒铁锋芒', desc: '暴击率 +8%，全队伤害 +8%，攻速 +5%' },
        bl_grim_tally: { name: '严酷刻痕', desc: '暴击伤害 +35%，全队伤害 +7%' }
      },
      reaches: {
        'LOW MOOR': '荒原低地',
        'DROWNED FEN': '沉溺泽地',
        'BARROW DOWNS': '古冢丘陵',
        'THORNWOOD': '荆棘幽林',
        'ASHEN TOR': '灰烬岩山'
      },
      heroes: {
        warden: { name: '守望者', role: '前排坦克', blurb: '以伤痕累累的重盾吸引幽暗侵袭。' },
        reaver: { name: '掠阵者', role: '重装近战', blurb: '双手巨剑与倾尽全力的重劈。' },
        fletcher: { name: '造箭师', role: '远程射手', blurb: '与身等高的长弓，百步穿杨。' },
        lamplighter: { name: '持灯人', role: '火焰法师', blurb: '托举着荒原中最后一盏长明提灯。' },
        apothecary: { name: '炼金医官', role: '辅助支援', blurb: '伤药、火瓶与疾如星火的手法。' },
        rimebinder: { name: '缚霜师', role: '冰霜法师', blurb: '将荒原寒霜凝成苍白冰晶长矛。' }
      },
      skills: {
        bash: { name: '盾击', d: '震晕并击退目标' },
        hold: { name: '坚守阵线', d: '嘲讽敌群并大幅减伤' },
        riposte: { name: '反击斩', d: '受击后顺势劈砍反击' },
        cleave: { name: '顺劈斩', d: '横扫前方扇形敌群' },
        sunder: { name: '裂地斩', d: '震裂前方直线地面' },
        wind: { name: '回光战意', d: '生命越低攻击越凶猛' },
        aimed: { name: '精准狙击', d: '射出一支破甲重箭' },
        volley: { name: '箭雨齐射', d: '密集箭矢倾泻敌群' },
        pin: { name: '钉足箭', d: '减速敌方目标' },
        flare: { name: '烈焰弹', d: '爆裂燃烧的火球' },
        kindle: { name: '温煦燃灯', d: '暖光持续治疗全队' },
        cinder: { name: '余烬天降', d: '在目标区域降下火雨' },
        tonic: { name: '急救药剂', d: '治疗最危急的队友' },
        firepot: { name: '火油瓶', d: '留下持续燃烧的火域' },
        quick: { name: '水银加速', d: '大幅提升全队攻速与移速' },
        lance: { name: '冰霜长矛', d: '穿透直线敌人并致冷' },
        hoar: { name: '白霜领域', d: '制造减速敌人的霜冻地面' },
        shatter: { name: '碎冰爆裂', d: '引爆所有受寒目标' }
      },
      grades: {
        0: '陈旧', 1: '精锻', 2: '鎏金', 3: '圣物'
      },
      itemNames: {
        'Arming Sword': '武装长剑', 'Greatsword': '双手巨剑', 'Longbow': '紫杉长弓',
        'Lantern Pole': '提灯长杖', 'Flask Belt': '药瓶腰带', 'Shard Staff': '霜晶法杖',
        'Hauberk': '锁子甲', 'Mail Shirt': '链甲衫', 'Padded Jack': '厚棉皮甲',
        'Waxed Coat': '蜡布大衣', 'Apron Coat': '炼金皮袍', 'Winter Robe': '御寒长袍',
        'Wayfarer\u2019s Token': '旅者信物', 'Iron Ring': '铁戒', 'Tin Whistle': '锡哨',
        'Knucklebone': '距骨护符', 'Sprig of Heather': '石楠枝', 'Flint and Steel': '火镰火石', 'Lead Charm': '铅制吊坠'
      },
      relicPrefixes: {
        Wickfall: '落芯', Gloamrend: '裂幽', Barrowkeeper: '守冢', 'Ashen Vow': '灰烬誓约',
        Moorwarden: '荒原守望', 'Last Light': '残光', Peatborn: '泥炭之子', Stormcrow: '风暴渡鸦',
        Emberwake: '余烬觉醒', Longnight: '漫长永夜', Cairnsong: '石堆挽歌', Hearthward: '炉火守卫'
      },
      relicSpecials: {
        haste: '攻击速度 +12%',
        cdr: '技能冷却缩减 12%',
        leech: '造成伤害的 3% 转化为治疗',
        ward: '受到伤害 -10%',
        silver: '银币掉落 +20%',
        crit: '暴击几率 +10%'
      },
      bossTitles: {
        'THE BARROW KING': '古冢之王',
        'THE KING UNDER RUST': '锈蚀君王',
        'THE CROWNLESS': '无冕之主',
        'LORD OF THE LONG DARK': '长夜领主',
        'OLD MOSSJAW': '古苔巨颚',
        'THE WALKING CAIRN': '行进石堆',
        'GRANDFATHER STONE': '太古顽石',
        'THE TOR THAT WOKE': '苏醒岩山',
        'THE HOLLOW STAG': '空洞白鹿',
        'THE ANTLERED GLOAM': '角冠幽影',
        'WINTER\u2019S HART': '凛冬雄鹿',
        'THE WHITE RUN': '苍白奔袭'
      },
      cards: {
        w_hp: { name: '橡木之心', d: '守望者：最大生命 +25%' },
        w_hold: { name: '铁壁之墙', d: '坚守阵线持续时间 +2秒且减伤更高' },
        w_bash: { name: '宽面盾突', d: '盾击命中范围内所有敌人，伤害 +25%' },
        w_rip: { name: '老兵本色', d: '反击斩触发更频繁且威力更强' },
        r_cleave: { name: '大弧横扫', d: '顺劈斩：伤害与范围 +30%' },
        r_sunder: { name: '震地猛击', d: '裂地斩冷却缩减 20% 且冲击更远' },
        r_wind: { name: '血涌战意', d: '回光战意更早触发且伤害更高' },
        r_dmg: { name: '锋利刃口', d: '掠阵者：攻击伤害 +18%' },
        f_volley: { name: '满筒箭矢', d: '箭雨齐射：额外 +3 支箭' },
        f_aimed: { name: '鹰眼聚焦', d: '精准狙击：伤害 +40%' },
        f_pin: { name: '倒刺箭镞', d: '被钉足的敌人减速更久且受伤害 +15%' },
        f_haste: { name: '稳健之手', d: '造箭师：攻击速度 +15%' },
        l_flare: { name: '余焰不息', d: '烈焰弹命中后留下燃烧地面' },
        l_kindle: { name: '暖心炉火', d: '温煦燃灯治疗量 +30%' },
        l_cinder: { name: '余烬风暴', d: '余烬天降：范围更大且伤害 +25%' },
        l_dmg: { name: '修剪灯芯', d: '持灯人：攻击伤害 +18%' },
        a_tonic: { name: '浓效药剂', d: '急救药剂治疗 +30% 并溅射附近队友' },
        a_fire: { name: '野火蔓延', d: '火油瓶燃烧多 2秒且伤害 +25%' },
        a_quick: { name: '双倍剂量', d: '水银加速持续时间 +2秒' },
        a_kit: { name: '战地急救箱', d: '倒下英雄复苏速度加快 25%' },
        b_lance: { name: '冰晶碎裂', d: '冰霜长矛：伤害 +25%，冰冻更久' },
        b_hoar: { name: '深寒凛冽', d: '白霜领域：范围更广，减速更强' },
        b_shatter: { name: '极寒脆化', d: '碎冰爆裂：伤害 +35%' },
        b_rime: { name: '麻木寒霜', d: '受寒敌人造成的伤害降低 10%' },
        p_dmg: { name: '锋锐刃甲', d: '全队：伤害 +10%' },
        p_hp: { name: '百战之躯', d: '全队：最大生命 +12%' },
        p_light: { name: '明亮提灯', d: '提灯照亮范围 +15%' },
        p_haste: { name: '急行军', d: '全队：攻击速度 +7%' },
        p_silver: { name: '战利搜寻', d: '银币获取 +25%' },
        p_flare: { name: '满溢油壶', d: '提灯耀斑充能快 30% 且伤害高 30%' },
        p_xp: { name: '深刻教训', d: '经验获取 +15%' }
      },
      camp: {
        whet: { name: '磨刀石', d: '全队伤害' },
        dress: { name: '战地绷带', d: '全队生命与战间回复' },
        oil: { name: '灯油补给', d: '提灯半径与灯下回复' },
        tonic: { name: '随身药剂', d: '药剂上限与治疗量' }
      },
      boons: {
        dmg: { name: '狂怒余烬', d: '每局全队伤害 +6%' },
        hp: { name: '坚韧余烬', d: '每局全队生命 +6%' },
        silver: { name: '丰饶余烬', d: '每局银币收益 +10%' },
        xp: { name: '铭记余烬', d: '每局经验收益 +8%' },
        start: { name: '启程余烬', d: '开局多推进一程' },
        apothecary: { name: '召请炼金医官', d: '立即解锁炼金医官' },
        rimebinder: { name: '召请缚霜师', d: '立即解锁缚霜师' }
      }
    }
  };

  function getDict(lang) {
    return I18N[lang === 'zh' ? 'zh' : 'en'];
  }

  function t(lang, key, vars) {
    const dict = getDict(lang);
    let str = dict.ui[key];
    if (str === undefined) str = I18N.en.ui[key];
    if (str === undefined) return key;
    if (vars) {
      for (const k in vars) {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      }
    }
    return str;
  }

  function tHero(lang, cls, fallback) {
    const d = getDict(lang).heroes[cls];
    return d || fallback || { name: cls, role: '', blurb: '' };
  }

  function tSkill(lang, skillId, fallback) {
    const d = getDict(lang).skills[skillId];
    return d || fallback || { name: skillId, d: '' };
  }

  function tReach(lang, reachName) {
    const dict = getDict(lang).reaches;
    for (const k in dict) {
      if (reachName === k || reachName.startsWith(k + ' ')) {
        const suffix = reachName.slice(k.length);
        return dict[k] + suffix;
      }
    }
    return reachName;
  }

  function tBossTitle(lang, rawTitle) {
    return getDict(lang).bossTitles[rawTitle] || rawTitle;
  }

  function tGrade(lang, gIdx) {
    return getDict(lang).grades[gIdx] || I18N.en.grades[gIdx] || '';
  }

  function tItemName(lang, rawName) {
    if (!rawName) return '';
    const d = getDict(lang);
    const parts = String(rawName).split(', ');
    if (parts.length === 2) {
      const pref = d.relicPrefixes[parts[0]] || parts[0];
      const base = d.itemNames[parts[1]] || parts[1];
      return lang === 'zh' ? pref + '·' + base : pref + ', ' + base;
    }
    return d.itemNames[rawName] || rawName;
  }

  function tRelicSpecial(lang, spKey, fallback) {
    return getDict(lang).relicSpecials[spKey] || fallback || '';
  }

  function tCard(lang, card) {
    const d = getDict(lang).cards[card.id];
    return d || { name: card.name, d: card.d };
  }

  function tCamp(lang, campItem) {
    const d = getDict(lang).camp[campItem.id];
    return d || { name: campItem.name, d: campItem.d };
  }

  function tBoon(lang, boon) {
    const d = getDict(lang).boons[boon.id];
    return d || { name: boon.name, d: boon.d };
  }

  function tBlessing(lang, b) {
    const d = getDict(lang);
    const info = d.blessings[b.id] || { name: b.id, desc: '' };
    const catName = d.blessingCats[b.cat] || b.cat;
    return { name: info.name, desc: info.desc, catName };
  }

  function tFormation(lang, id) {
    return getDict(lang).formations[id] || getDict(lang).formations.wedge;
  }

  function tQuality(lang, id) {
    return getDict(lang).qualities[id] || getDict(lang).qualities.balanced;
  }

  function tDanger(lang, dangerKey) {
    const k = String(dangerKey || 'SAFE').toLowerCase();
    return t(lang, k);
  }

  return {
    STORAGE_KEYS,
    finiteNum,
    safeParseJSON,
    escapeHTML,
    QUALITY_ORDER,
    QUALITY_PRESETS,
    getQualityPreset,
    computeRenderScale,
    stepAdaptiveScale,
    FORMATION_ORDER,
    FORMATIONS,
    getFormationConfig,
    getFormationModifiers,
    computeFormationSlot,
    CAMPFIRE_BLESSINGS,
    offerCampfireBlessings,
    aggregateBlessingStats,
    pickStewardBlessing,
    createDefaultRecords,
    normalizeRecords,
    updateBestDepth,
    recordRunEntry,
    loadRecords,
    saveRecords,
    I18N,
    t,
    tHero,
    tSkill,
    tReach,
    tBossTitle,
    tGrade,
    tItemName,
    tRelicSpecial,
    tCard,
    tCamp,
    tBoon,
    tBlessing,
    tFormation,
    tQuality,
    tDanger
  };
});
