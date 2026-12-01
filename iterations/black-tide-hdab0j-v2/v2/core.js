(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.BlackTideV2 = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const STORAGE_KEYS = Object.freeze({
    settings: "blacktide.v2.settings",
    records: "blacktide.v2.records",
    holdoutBest: "blacktide.v2.holdout.best",
    note: "blacktide.v2.note",
    lang: "blacktide.v2.lang"
  });

  const MAX_RAW_DT = 0.05;
  const FIXED_STEP = 1 / 60;

  /**
   * Clamp raw frame delta to 0.05s and split into bounded fixed substeps.
   * Ensures physics, recoil, and enemy updates remain stable on low FPS.
   */
  function clampAndSplitDt(rawDt, fixedStep = FIXED_STEP, maxDt = MAX_RAW_DT) {
    const clean = Number.isFinite(rawDt) && rawDt > 0 ? rawDt : 0;
    const dt = Math.min(clean, maxDt);
    if (dt <= 0) {
      return { dt: 0, substeps: 0, stepDt: 0 };
    }
    const safeFixed = Number.isFinite(fixedStep) && fixedStep > 0 ? fixedStep : FIXED_STEP;
    const substeps = Math.max(1, Math.min(4, Math.ceil(dt / safeFixed - 1e-6)));
    return {
      dt,
      substeps,
      stepDt: dt / substeps
    };
  }

  const QUALITY_UI_KEYS = Object.freeze(["low", "medium", "high"]);

  const QUALITY_PRESETS = Object.freeze({
    test: Object.freeze({
      name: "test",
      scale: 1,
      msaa: 0,
      shadow: 1024,
      tex: 256,
      volSteps: 10,
      ao: true,
      planar: 0.5,
      bloom: true,
      motionBlur: false,
      rain: 0.4,
      rainLoops: 1,
      armBump: true
    }),
    low: Object.freeze({
      name: "low",
      scale: 0.7,
      msaa: 0,
      shadow: 1024,
      tex: 512,
      volSteps: 8,
      ao: false,
      planar: 0,
      bloom: false,
      motionBlur: false,
      rain: 0.4,
      rainLoops: 1,
      armBump: false
    }),
    medium: Object.freeze({
      name: "medium",
      scale: 0.85,
      msaa: 2,
      shadow: 1536,
      tex: 1024,
      volSteps: 14,
      ao: true,
      planar: 0.5,
      bloom: true,
      motionBlur: false,
      rain: 0.75,
      rainLoops: 1,
      armBump: true
    }),
    high: Object.freeze({
      name: "high",
      scale: 1,
      msaa: 4,
      shadow: 2048,
      tex: 1024,
      volSteps: 20,
      ao: true,
      planar: 0.5,
      bloom: true,
      motionBlur: true,
      rain: 1,
      rainLoops: 2,
      armBump: true
    })
  });

  function resolveQualityPreset(name, autoPickFn) {
    if (name === "ultra") {
      return { ...QUALITY_PRESETS.high };
    }
    if (name && QUALITY_PRESETS[name]) {
      return { ...QUALITY_PRESETS[name] };
    }
    if (typeof autoPickFn === "function") {
      const picked = autoPickFn();
      if (picked && QUALITY_PRESETS[picked]) {
        return { ...QUALITY_PRESETS[picked] };
      }
    }
    return { ...QUALITY_PRESETS.high };
  }

  const GADGET_CONFIG = Object.freeze({
    cooldownByDifficulty: Object.freeze({
      standard: 14,
      hard: 16,
      brutal: 18
    }),
    smokeDuration: 6.0,
    stunDuration: 4.0,
    empRadius: 12.0,
    smokeRadius: 7.5
  });

  /**
   * Pure state container for Tactical EMP / Smoke Decoy Gadget (G key).
   */
  function createGadgetState(difficulty) {
    const getCooldownMax = (diff) =>
      GADGET_CONFIG.cooldownByDifficulty[diff] || GADGET_CONFIG.cooldownByDifficulty.hard;

    const state = {
      difficulty: difficulty || "hard",
      cooldown: 0,
      cooldownMax: getCooldownMax(difficulty),
      activeTime: 0,
      smokeActive: false,
      empPos: { x: 0, y: 0, z: 0 },
      uses: 0,
      enemiesStunned: 0,
      smokeTicks: 0
    };

    function setDifficulty(diff) {
      state.difficulty = diff || "hard";
      state.cooldownMax = getCooldownMax(state.difficulty);
    }

    function canActivate() {
      return state.cooldown <= 0;
    }

    function activate(pos) {
      if (!canActivate()) return false;
      state.cooldown = state.cooldownMax;
      state.activeTime = GADGET_CONFIG.smokeDuration;
      state.smokeActive = true;
      state.smokeTicks = 0;
      state.uses += 1;
      if (pos) {
        state.empPos.x = Number.isFinite(pos.x) ? pos.x : 0;
        state.empPos.y = Number.isFinite(pos.y) ? pos.y : 0;
        state.empPos.z = Number.isFinite(pos.z) ? pos.z : 0;
      }
      return true;
    }

    function recordStun(count) {
      const n = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
      state.enemiesStunned += n;
      return state.enemiesStunned;
    }

    function update(dt) {
      if (!Number.isFinite(dt) || dt <= 0) return;
      if (state.cooldown > 0) {
        state.cooldown = Math.max(0, state.cooldown - dt);
      }
      if (state.activeTime > 0) {
        state.activeTime = Math.max(0, state.activeTime - dt);
        if (state.activeTime <= 0) {
          state.smokeActive = false;
        }
      }
    }

    function isPointMasked(pos) {
      if (!state.smokeActive || !pos) return false;
      const dx = (pos.x || 0) - state.empPos.x;
      const dz = (pos.z || 0) - state.empPos.z;
      return dx * dx + dz * dz <= GADGET_CONFIG.smokeRadius * GADGET_CONFIG.smokeRadius;
    }

    function reset(diff) {
      if (diff) setDifficulty(diff);
      state.cooldown = 0;
      state.activeTime = 0;
      state.smokeActive = false;
      state.uses = 0;
      state.enemiesStunned = 0;
      state.smokeTicks = 0;
    }

    return {
      state,
      setDifficulty,
      canActivate,
      activate,
      recordStun,
      update,
      isPointMasked,
      reset
    };
  }

  /**
   * Compute remaining strongbox candidates and verified count from manifest fragments.
   */
  function computeCrateClues(boxes, frags, openedSet) {
    const list = Array.isArray(boxes) ? boxes : [];
    const f = Array.isArray(frags) ? frags : [];
    const opened = openedSet instanceof Set ? openedSet : new Set(openedSet || []);
    const candidates = [];
    const candidateCodes = [];

    for (let i = 0; i < list.length; i++) {
      const box = list[i];
      if (!box || !box.code || opened.has(i)) continue;
      const code = String(box.code);
      if (f[0] && code[0] !== f[0]) continue;
      if (f[1] && code[1] !== f[1]) continue;
      if (f[2] && code[2] !== f[2]) continue;
      candidates.push(i);
      candidateCodes.push(code);
    }

    const total = list.length || 6;
    const eliminated = Math.max(0, total - candidates.length);
    const verifiedCount = f.length > 0 ? Math.min(total, eliminated + 1) : Math.min(total, opened.size);
    const pattern = "KTW·" + (f[0] || "?") + " " + (f[1] || "?") + (f[2] || "?");

    return {
      candidates,
      candidateCodes,
      remainingCount: candidates.length,
      verifiedCount,
      totalCrates: total,
      pattern
    };
  }

  const GRADE_ORDER = Object.freeze({ S: 4, A: 3, B: 2, C: 1 });

  /**
   * Compute Post-Heist Tactical S/A/B/C rating, stealth score, and summary metrics.
   */
  function computeDebrief(input) {
    const data = input && typeof input === "object" ? input : {};
    const time = Number.isFinite(data.time) && data.time >= 0 ? data.time : 0;
    const accuracy =
      data.accuracy == null
        ? null
        : Math.min(1, Math.max(0, Number.isFinite(data.accuracy) ? data.accuracy : 0));
    const kills = Number.isFinite(data.kills) && data.kills >= 0 ? Math.round(data.kills) : 0;
    const retries = Number.isFinite(data.retries) && data.retries >= 0 ? Math.round(data.retries) : 0;
    const decoys = Number.isFinite(data.decoys) && data.decoys >= 0 ? Math.round(data.decoys) : 0;
    const haul = Number.isFinite(data.haul) && data.haul >= 0 ? Math.round(data.haul) : 0;
    const loot = Number.isFinite(data.loot) && data.loot >= 0 ? Math.round(data.loot) : 0;
    const lootTotal = Number.isFinite(data.lootTotal) && data.lootTotal >= 0 ? Math.round(data.lootTotal) : 0;
    const cratesVerified =
      Number.isFinite(data.cratesVerified) && data.cratesVerified >= 0
        ? Math.round(data.cratesVerified)
        : 1;
    const alerts = Number.isFinite(data.alerts) && data.alerts >= 0 ? Math.round(data.alerts) : 0;
    const damageTaken =
      Number.isFinite(data.damageTaken) && data.damageTaken >= 0 ? data.damageTaken : 0;
    const enemiesStunned =
      Number.isFinite(data.enemiesStunned) && data.enemiesStunned >= 0
        ? Math.round(data.enemiesStunned)
        : 0;
    const difficulty = ["standard", "hard", "brutal"].includes(data.difficulty)
      ? data.difficulty
      : "hard";
    const mode = data.mode === "holdout" ? "holdout" : "mission";

    const rawStealth =
      100 -
      alerts * 11 -
      decoys * 18 -
      retries * 20 -
      damageTaken * 0.12 +
      Math.min(16, enemiesStunned * 4);
    const stealthRating = Math.round(Math.min(100, Math.max(0, rawStealth)));

    const timeScore = time <= 210 ? 30 : time <= 300 ? 24 : time <= 420 ? 18 : 10;
    const stealthScore = stealthRating * 0.3;
    const accScore = accuracy == null ? 10 : Math.min(20, accuracy * 36);
    const verifyScore =
      (decoys === 0 ? 12 : Math.max(0, 8 - decoys * 4)) +
      (lootTotal > 0 ? Math.round((loot / lootTotal) * 8) : 4);
    const diffBonus = difficulty === "brutal" ? 6 : difficulty === "hard" ? 3 : 0;
    const retryPenalty = retries * 15;

    const score = Math.round(
      Math.min(100, Math.max(0, timeScore + stealthScore + accScore + verifyScore + diffBonus - retryPenalty))
    );

    let grade = "C";
    if (score >= 85 && retries === 0 && decoys === 0) {
      grade = "S";
    } else if (score >= 70) {
      grade = "A";
    } else if (score >= 50) {
      grade = "B";
    }

    const stealthBand =
      stealthRating >= 85
        ? "ghost"
        : stealthRating >= 60
        ? "covert"
        : stealthRating >= 35
        ? "contested"
        : "loud";

    return {
      grade,
      score,
      time,
      stealthRating,
      stealthBand,
      accuracy,
      cratesVerified,
      kills,
      retries,
      decoys,
      haul,
      loot,
      lootTotal,
      enemiesStunned,
      difficulty,
      mode,
      ts: Number.isFinite(data.ts) ? data.ts : Date.now()
    };
  }

  function sanitizeRecord(item) {
    if (!item || typeof item !== "object") return null;
    const grade = ["S", "A", "B", "C"].includes(item.grade) ? item.grade : "C";
    const time = Number.isFinite(item.time) && item.time >= 0 ? item.time : 0;
    const score = Number.isFinite(item.score) ? Math.min(100, Math.max(0, Math.round(item.score))) : 0;
    const stealthRating = Number.isFinite(item.stealthRating)
      ? Math.min(100, Math.max(0, Math.round(item.stealthRating)))
      : 0;
    const accuracy =
      item.accuracy == null
        ? null
        : Number.isFinite(item.accuracy)
        ? Math.min(1, Math.max(0, item.accuracy))
        : null;
    const cratesVerified = Number.isFinite(item.cratesVerified) && item.cratesVerified >= 0
      ? Math.round(item.cratesVerified)
      : 0;
    const kills = Number.isFinite(item.kills) && item.kills >= 0 ? Math.round(item.kills) : 0;
    const haul = Number.isFinite(item.haul) && item.haul >= 0 ? Math.round(item.haul) : 0;
    const decoys = Number.isFinite(item.decoys) && item.decoys >= 0 ? Math.round(item.decoys) : 0;
    const retries = Number.isFinite(item.retries) && item.retries >= 0 ? Math.round(item.retries) : 0;
    const difficulty = ["standard", "hard", "brutal"].includes(item.difficulty)
      ? item.difficulty
      : "hard";
    const mode = item.mode === "holdout" ? "holdout" : "mission";
    const ts = Number.isFinite(item.ts) && item.ts > 0 ? item.ts : 0;
    const id = typeof item.id === "string" && item.id ? item.id : `${ts}-${score}-${Math.round(time)}`;
    return {
      id,
      grade,
      score,
      time,
      stealthRating,
      accuracy,
      cratesVerified,
      kills,
      haul,
      decoys,
      retries,
      difficulty,
      mode,
      ts
    };
  }

  function sortRecords(records) {
    return records.slice().sort((a, b) => {
      const ga = GRADE_ORDER[a.grade] || 0;
      const gb = GRADE_ORDER[b.grade] || 0;
      if (gb !== ga) return gb - ga;
      if (b.score !== a.score) return b.score - a.score;
      if (a.time !== b.time) return a.time - b.time;
      return b.ts - a.ts;
    });
  }

  function loadRecords(storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store || typeof store.getItem !== "function") return [];
    try {
      const raw = store.getItem(STORAGE_KEYS.records);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const valid = [];
      for (let i = 0; i < parsed.length; i++) {
        const clean = sanitizeRecord(parsed[i]);
        if (clean) valid.push(clean);
      }
      return sortRecords(valid).slice(0, 10);
    } catch {
      return [];
    }
  }

  function saveRecord(entry, storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const clean = sanitizeRecord(entry);
    const current = loadRecords(store);
    if (!clean) return { records: current, rank: -1, id: null };
    const next = sortRecords(current.concat([clean])).slice(0, 10);
    const rank = next.findIndex((r) => r.id === clean.id);
    if (store && typeof store.setItem === "function") {
      try {
        store.setItem(STORAGE_KEYS.records, JSON.stringify(next));
      } catch {}
    }
    return { records: next, rank, id: clean.id };
  }

  function clearRecords(storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (store && typeof store.removeItem === "function") {
      try {
        store.removeItem(STORAGE_KEYS.records);
      } catch {}
    }
    return [];
  }

  const DEFAULT_SETTINGS = Object.freeze({
    quality: "auto",
    sens: 1,
    invertY: false,
    volume: 0.8,
    fov: 74,
    difficulty: "hard",
    mode: "mission",
    view: 1,
    lang: "en",
    muted: false
  });

  function loadSettings(storage, defaults) {
    const base = { ...DEFAULT_SETTINGS, ...(defaults || {}) };
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store || typeof store.getItem !== "function") return base;
    try {
      const raw = store.getItem(STORAGE_KEYS.settings);
      const t = raw ? JSON.parse(raw) : null;
      if (t && typeof t === "object") {
        if (t.quality === "auto" || QUALITY_UI_KEYS.includes(t.quality)) {
          base.quality = t.quality;
        } else if (t.quality === "ultra") {
          base.quality = "high";
        }
        if (Number.isFinite(t.sens)) base.sens = Math.min(3, Math.max(0.2, t.sens));
        base.invertY = !!t.invertY;
        if (Number.isFinite(t.volume)) base.volume = Math.min(1, Math.max(0, t.volume));
        if (Number.isFinite(t.fov)) base.fov = Math.min(95, Math.max(60, t.fov));
        if (["standard", "hard", "brutal"].includes(t.difficulty)) base.difficulty = t.difficulty;
        if (["mission", "holdout"].includes(t.mode)) base.mode = t.mode;
        if ([1, 2, 3].includes(t.view)) base.view = t.view;
        if (t.lang === "en" || t.lang === "zh") base.lang = t.lang;
        base.muted = !!t.muted;
      }
    } catch {}
    return base;
  }

  function saveSettings(settings, storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store || typeof store.setItem !== "function") return false;
    try {
      store.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
      return true;
    } catch {
      return false;
    }
  }

  const I18N = Object.freeze({
    en: {
      bootSub: "Running dark",
      crewTag: "Tidecutter Crew",
      terminalStamp: "Saltline Terminal · 03:10",
      locationTitle: "Saltline Terminal · Bonded Row · 03:10",
      premise: "Six sealed boxes. One strongbox. Read the manifest, crack it, hold the ladder.",
      deploy: "Deploy",
      settings: "Settings",
      controls: "Controls",
      language: "Language",
      langEn: "EN",
      langZh: "中文",
      mode: "Mode",
      modeMission: "Mission",
      modeHoldout: "Holdout",
      modeNoteMission: "Tap 3 relays to decode the strongbox manifest, crack it, and hold the launch ladder.",
      modeNoteHoldout: "Hold the Saltline berth against escalating machine waves.",
      difficulty: "Difficulty",
      diffStandard: "Standard",
      diffHard: "Hard",
      diffBrutal: "Brutal",
      weaponView: "Weapon position",
      view1: "Close",
      view2: "Three-quarter",
      view3: "Compact",
      quality: "Graphics quality",
      qualLow: "Low",
      qualMedium: "Med",
      qualHigh: "High",
      mouseSens: "Mouse sensitivity",
      invertY: "Invert Y",
      on: "On",
      off: "Off",
      masterVol: "Master volume",
      soundMute: "Audio mute",
      soundOn: "Sound On",
      soundMuted: "Muted",
      hudSoundOn: "SOUND [M]",
      hudSoundOff: "MUTED [M]",
      fov: "Field of view",
      display: "Display",
      enterFs: "Enter fullscreen",
      exitFs: "Exit fullscreen",
      fsUnavailable: "Fullscreen is not available here",
      close: "Close",
      qnoteAuto: "Quality was picked for this device ({q}). Lower it if the frame rate struggles.",
      qnoteManual: "Quality changes apply at once; shadows and reflections may take a moment to rebuild.",
      qnoteDiff: " Difficulty applies to machines that arrive from now on.",
      ctrlKbm: "Keyboard · Mouse",
      ctrlTouch: "Touch",
      ctrlPad: "Controller",
      ctrlKbmNote: "If the browser will not capture the mouse, hold a mouse button and drag to look (left also fires, right also aims). Arrow keys or IJKL turn, Enter fires, M mutes audio, G deploys EMP/Smoke decoy.",
      ctrlPadNote: "In menus the D-pad or left stick moves the selection, A accepts and B goes back. Browsers only start sound after a click or key press, so click once if a controller-only start is silent.",
      legendMove: "Move",
      legendLook: "Look",
      legendFire: "Fire",
      legendAim: "Aim",
      legendReload: "Reload",
      legendSidearm: "Sidearm",
      legendInteract: "Interact",
      legendGadget: "EMP Decoy",
      legendMute: "Mute",
      legendJump: "Jump",
      legendSprint: "Sprint",
      legendCrouch: "Crouch",
      legendPause: "Pause",
      legendPadNote: "Sticks move and look · RT Fire · LT Aim · X Reload / use · Y Sidearm · A Deploy",
      legendTouchNote: "Left thumb moves · Right thumb looks · Fire · Aim · Reload · Jump · EMP on screen",
      kMove: "Move",
      kLook: "Look",
      kFire: "Fire",
      kAim: "Aim",
      kReload: "Reload",
      kSwap: "Swap weapon",
      kInteract: "Tap · crack · loot",
      kGadget: "EMP / Smoke decoy",
      kMute: "Toggle mute",
      kJump: "Jump",
      kSprint: "Sprint",
      kCrouch: "Crouch",
      kMelee: "Melee",
      kPause: "Pause",
      vMouse: "Mouse",
      vLmb: "Left button",
      vRmb: "Right button",
      vSwapVal: "Q, wheel, or 1 / 2",
      vHoldE: "Hold E",
      vCrouchVal: "C or Ctrl",
      vPauseVal: "Esc or P",
      padMoveLook: "Move · Look",
      padMoveLookVal: "Left stick · Right stick",
      padFireAim: "Fire · Aim",
      padFireAimVal: "RT · LT",
      padUseVal: "Hold X",
      padSwapVal: "Y or D-pad",
      padCrouchVal: "B or LB",
      padSprintVal: "Click left stick",
      padMeleeVal: "RB or click right stick",
      padStartVal: "Start",
      tMoveVal: "Left thumb, anywhere",
      tLookVal: "Drag the right side",
      tFireVal: "Hold FIRE, drag to track",
      tAimVal: "AIM toggles",
      tReloadVal: "RLD",
      tJumpVal: "JUMP",
      tUseVal: "Hold USE",
      tGadgetVal: "EMP",
      tSprintVal: "Push stick fully forward",
      pausedK: "Operation on hold",
      pausedH: "Paused",
      resume: "Resume",
      restartMission: "Restart mission",
      deadK: "Tide down",
      deadH: "Overboard",
      timeSurvived: "Time survived",
      relaysTapped: "Relays tapped",
      wavesCleared: "Waves cleared",
      machinesDestroyed: "Machines destroyed",
      score: "Score",
      best: "Best",
      retry: "Retry",
      debriefK: "Tidecutters · Tactical Debrief",
      debriefH: "Clean getaway",
      ratingLabel: "Tactical Grade",
      stealthRatingLabel: "Stealth Rating",
      stealthGhost: "Ghost",
      stealthCovert: "Covert",
      stealthContested: "Contested",
      stealthLoud: "Loud",
      cratesVerifiedLabel: "Crates verified",
      timeLabel: "Time",
      accLabel: "Accuracy",
      killsLabel: "Machines destroyed",
      retriesLabel: "Retries",
      haulLabel: "Haul",
      plunderLabel: "Plunder",
      decoysLabel: "Decoys cracked",
      leaderboardTitle: "Heist Records",
      lbColRank: "#",
      lbColGrade: "Grade",
      lbColTime: "Time",
      lbColStealth: "Stealth",
      lbColAcc: "Acc",
      lbColCrates: "Crates",
      lbColDiff: "Diff",
      lbEmpty: "No completed runs recorded yet.",
      lbNewTag: "NEW",
      clearRecords: "Clear records",
      redeploy: "Redeploy",
      hudObjective: "Objective",
      hudVitals: "Vitals",
      hudManifest: "Manifest",
      hudHoldPrefix: "Hold {key} — {label}",
      hudReloading: "Reloading",
      hudLowAmmo: "Low ammo",
      hudReloadKey: "{key} — Reload",
      hudEmptySwap: "Empty — {key} swaps",
      hudEmptyTouch: "Empty — swap",
      hudEmpty: "Empty",
      hudWeakPoint: "Weak point",
      hudDestroyed: "{name} destroyed",
      enemyGull: "GULL",
      enemyHound: "HOUND",
      enemyMachine: "MACHINE",
      objHoldBerth: "Hold the berth",
      objCatchBreath: "Catch your breath",
      objMachinesInbound: "Machines inbound",
      objRunLaunch: "Get to the launch",
      objHoldLadder: "Hold the ladder until the launch arrives",
      objTapRelays: "Tap the relays — find the strongbox code",
      objTapLastRelay: "Tap the last relay · or gamble on a box",
      objTapMoreRelays: "Tap {n} more relays · or gamble on a box",
      objOpenStrongbox: "Open the strongbox on the Bonded Row",
      cluePrefix: "Manifest {pattern} · {n} match ({codes})",
      clueSingle: "Manifest {pattern} · Verified target: {code}",
      clueNone: "Manifest {pattern} · No open crates match",
      promptTapRelay: "Tap relay {id}",
      promptCrackBox: "Crack box {code}",
      promptTakePlunder: "Take plunder",
      markerStrongbox: "Strongbox",
      markerBondedRow: "Bonded Row",
      markerLaunch: "Launch",
      markerRelay: "Relay {id}",
      warnDecoy: "Decoy — alarm tripped",
      warnStrongbox: "Strongbox open",
      warnLaunchAlongside: "Launch alongside — go",
      warnContact: "Contact — {dir}",
      warnWave: "Wave {wave} — {dir}",
      warnEmpDeployed: "EMP / Smoke deployed — {n} stunned",
      warnEmpSmoke: "EMP / Smoke masking infiltration",
      msgHaul: "Haul ${val}",
      msgGlint: "Something glints nearby",
      msgNeedLoot: "Pike won't come back for an empty-handed crew",
      msgHoldLadder: "The launch won't come in unless you cover the ladder",
      msgRescued: "Hauled out of the water",
      msgWaveIn: "Wave {n} in {sec}",
      tallyStandBy: "Stand by",
      tallyWave: "Wave {wave} · {score}",
      tallyLaunch: "Launch {time}",
      tallyLaunchPaused: "Launch {time} · paused",
      tallyLaunchAlongside: "Launch alongside",
      feedPlunder: "Plunder +${val} · {done}/{total}",
      gadgetReady: "[G] EMP Decoy · Ready",
      gadgetActive: "[G] Smoke Mask · {sec}s",
      gadgetCooldown: "[G] EMP Recharging · {sec}s",
      lookTouch: "Touch controls active",
      lookPad: "Controller active",
      lookDrag: "Mouse capture unavailable — move the mouse to look, rest it at a screen edge to keep turning · click fires · arrows or IJKL also turn",
      lookLocked: "Mouse captured — Esc releases it",
      lookClick: "Click once to capture the mouse",
      lookResume: "Resume recaptures the mouse.",
      whoVell: "Vell",
      whoPike: "Pike",
      radioIntro: "Vell|Tide, Vell. You're over the fence. One of six boxes on the Bonded Row is the Kittiwake's strongbox. Tap the Harbormaster's relays and it'll read us the manifest.",
      radioContact: "Pike|You've been seen. Gulls in the air, Hounds on the deck. Sink them.",
      radioCut1: "Pike|Relay's ours. Manifest reads {code}… that leaves {n}.",
      radioCut2: "Pike|Second relay. {code} — down to {n}. Feeling lucky?",
      radioCut3: "Pike|Got the lot: {code}. Go crack it, Tide.",
      radioOpen1: "Pike|Doors are off… Vell, that's not bullion. It's a server core. The Harbormaster's spare brain.",
      radioOpen2: "Vell|Then we're holding the only thing in Saltline it can't replace. Every machine in the port is coming for it.",
      radioOpen3: "Vell|Pike, bring the launch in hot. Tide — hold the ladder.",
      radioHold1: "Pike|Launch is halfway in. Keep that ladder clear.",
      radioHold2: "Pike|Almost there. It's throwing everything it has.",
      radioAll: "Pike|Launch is alongside at the ladder. Jump, Tide!",
      radioAllLoot: "Vell|That's every cache on the berth. Pike owes you a drink.",
      radioLow: "Vell|You're bleeding, Tide. Get behind steel and breathe.",
      radioDone: "Vell|Tide's aboard with the core. Cut the lines — we're gone.",
      radioDecoy1: "Pike|Decoy. It's rigged — the yard just woke up.",
      radioDecoy2: "Pike|Empty, and wired to the alarm. Machines inbound.",
      radioDecoy3: "Pike|Another dummy. The Harbormaster is laughing at us.",
      radioDecoy4: "Pike|Ballast and a tripwire. Keep moving, Tide.",
      radioDecoy5: "Pike|Wrong box. Read the manifest before you crack the next one.",
      radioWaveDown: "Pike|Wave {wave} down. Resupply dropped — {sec} seconds.",
      radioEmpUsed: "Vell|EMP smoke out — sensors scrambled. Move while they're blind.",
      countOneBox: "one box",
      countNBoxes: "{n} boxes",
      dirN: "NORTH",
      dirNE: "NORTH-EAST",
      dirE: "EAST",
      dirSE: "SOUTH-EAST",
      dirS: "SOUTH",
      dirSW: "SOUTH-WEST",
      dirW: "WEST",
      dirNW: "NORTH-WEST"
    },
    zh: {
      bootSub: "静默潜入中",
      crewTag: "潮汐切口小队",
      terminalStamp: "盐线码头 · 03:10",
      locationTitle: "盐线码头 · 保税货柜区 · 03:10",
      premise: "六座封存货柜，唯有一座藏着保险箱。破译中继货单、锁定真箱、守住撤离舷梯。",
      deploy: "开始行动",
      settings: "系统设置",
      controls: "操作说明",
      language: "界面语言",
      langEn: "EN",
      langZh: "中文",
      mode: "行动模式",
      modeMission: "潜入劫案",
      modeHoldout: "波次坚守",
      modeNoteMission: "破解 3 座中继站读取货单，从 6 座货柜中锁定真保险箱并守住舷梯撤离。",
      modeNoteHoldout: "坚守盐线泊位，迎战不断升级的港务机械波次。",
      difficulty: "行动难度",
      diffStandard: "标准",
      diffHard: "困难",
      diffBrutal: "残酷",
      weaponView: "持枪视角",
      view1: "贴近",
      view2: "四分之三",
      view3: "紧凑",
      quality: "画质预设",
      qualLow: "低",
      qualMedium: "中",
      qualHigh: "高",
      mouseSens: "鼠标灵敏度",
      invertY: "反转 Y 轴",
      on: "开启",
      off: "关闭",
      masterVol: "主音量",
      soundMute: "静音开关",
      soundOn: "音效开启",
      soundMuted: "已静音",
      hudSoundOn: "音效 [M]",
      hudSoundOff: "静音 [M]",
      fov: "视野角度 (FOV)",
      display: "显示模式",
      enterFs: "进入全屏",
      exitFs: "退出全屏",
      fsUnavailable: "当前环境不支持全屏",
      close: "关闭",
      qnoteAuto: "已根据当前设备自动选择画质 ({q})；如帧率吃紧可手动下调。",
      qnoteManual: "画质更改会立即生效；阴影与水面反射重建可能需要片刻。",
      qnoteDiff: " 难度调整将作用于接下来抵达的机械单位。",
      ctrlKbm: "键盘 · 鼠标",
      ctrlTouch: "触控操作",
      ctrlPad: "手柄控制",
      ctrlKbmNote: "若浏览器未锁定鼠标，可按住鼠标键拖拽环顾（左键同时开火，右键同时瞄准）。方向键或 IJKL 可转向，Enter 开火，M 切换静音，G 投掷电磁烟雾诱饵。",
      ctrlPadNote: "菜单中可用十字键或左摇杆移动光标，A 确认，B 返回。浏览器需点击或按键后才激活音频，若仅手柄启动无声请点击画面一次。",
      legendMove: "移动",
      legendLook: "视角",
      legendFire: "开火",
      legendAim: "瞄准",
      legendReload: "换弹",
      legendSidearm: "副武器",
      legendInteract: "交互",
      legendGadget: "电磁诱饵",
      legendMute: "静音",
      legendJump: "跳跃",
      legendSprint: "冲刺",
      legendCrouch: "蹲伏",
      legendPause: "暂停",
      legendPadNote: "摇杆移动与瞄准 · RT 开火 · LT 瞄准 · X 换弹/交互 · Y 切枪 · A 开始",
      legendTouchNote: "左拇指移动 · 右侧滑屏瞄准 · 屏幕按钮开火 / 换弹 / 跳跃 / EMP",
      kMove: "移动",
      kLook: "环顾",
      kFire: "开火",
      kAim: "精密瞄准",
      kReload: "换弹",
      kSwap: "切换武器",
      kInteract: "破解 · 破拆 · 搜刮",
      kGadget: "电磁烟雾诱饵",
      kMute: "静音切换",
      kJump: "跳跃",
      kSprint: "冲刺",
      kCrouch: "蹲伏",
      kMelee: "近战",
      kPause: "暂停",
      vMouse: "鼠标",
      vLmb: "鼠标左键",
      vRmb: "鼠标右键",
      vSwapVal: "Q、滚轮或 1 / 2",
      vHoldE: "长按 E",
      vCrouchVal: "C 或 Ctrl",
      vPauseVal: "Esc 或 P",
      padMoveLook: "移动 · 视角",
      padMoveLookVal: "左摇杆 · 右摇杆",
      padFireAim: "开火 · 瞄准",
      padFireAimVal: "RT · LT",
      padUseVal: "长按 X",
      padSwapVal: "Y 或十字键",
      padCrouchVal: "B 或 LB",
      padSprintVal: "按下左摇杆",
      padMeleeVal: "RB 或按下右摇杆",
      padStartVal: "Start",
      tMoveVal: "左侧任意位置滑动",
      tLookVal: "右侧滑屏环顾",
      tFireVal: "按住开火并拖拽跟枪",
      tAimVal: "点按 AIM 切换",
      tReloadVal: "RLD 按钮",
      tJumpVal: "JUMP 按钮",
      tUseVal: "长按 USE",
      tGadgetVal: "EMP 按钮",
      tSprintVal: "摇杆推至最前",
      pausedK: "行动暂停",
      pausedH: "已暂停",
      resume: "继续行动",
      restartMission: "重新开始",
      deadK: "信号中断",
      deadH: "坠海失联",
      timeSurvived: "存活时间",
      relaysTapped: "已破中继站",
      wavesCleared: "击退波次",
      machinesDestroyed: "摧毁机械数",
      score: "总得分",
      best: "历史最高",
      retry: "重试",
      debriefK: "潮汐切口 · 战术结算",
      debriefH: "完美撤离",
      ratingLabel: "战术评级",
      stealthRatingLabel: "隐匿评分",
      stealthGhost: "幽灵潜行",
      stealthCovert: "隐蔽渗透",
      stealthContested: "交火突围",
      stealthLoud: "强攻硬闯",
      cratesVerifiedLabel: "货柜核验",
      timeLabel: "用时",
      accLabel: "命中率",
      killsLabel: "摧毁机械",
      retriesLabel: "重试次数",
      haulLabel: "战利品总额",
      plunderLabel: "额外搜刮",
      decoysLabel: "误开诱饵箱",
      leaderboardTitle: "行动纪录榜",
      lbColRank: "#",
      lbColGrade: "评级",
      lbColTime: "用时",
      lbColStealth: "隐匿",
      lbColAcc: "命中",
      lbColCrates: "核验",
      lbColDiff: "难度",
      lbEmpty: "暂无已完成的劫案纪录。",
      lbNewTag: "新纪录",
      clearRecords: "清空纪录",
      redeploy: "再次部署",
      hudObjective: "当前目标",
      hudVitals: "生命体征",
      hudManifest: "货单",
      hudHoldPrefix: "长按 {key} — {label}",
      hudReloading: "换弹中",
      hudLowAmmo: "弹药偏低",
      hudReloadKey: "{key} — 换弹",
      hudEmptySwap: "弹匣空 — {key} 切枪",
      hudEmptyTouch: "弹匣空 — 切枪",
      hudEmpty: "弹药耗尽",
      hudWeakPoint: "弱点命中",
      hudDestroyed: "{name} 已摧毁",
      enemyGull: "海鸥无人机",
      enemyHound: "猎犬机甲",
      enemyMachine: "机械单位",
      objHoldBerth: "坚守码头泊位",
      objCatchBreath: "短暂整备",
      objMachinesInbound: "敌方机械逼近",
      objRunLaunch: "前往舷梯登艇撤离",
      objHoldLadder: "守住舷梯直至接应快艇靠岸",
      objTapRelays: "破解中继站 — 获取保险箱货单代码",
      objTapLastRelay: "破解最后一座中继站 · 或直接开箱赌一把",
      objTapMoreRelays: "再破解 {n} 座中继站 · 或直接开箱赌一把",
      objOpenStrongbox: "前往保税货柜区开启真保险箱",
      cluePrefix: "货单 {pattern} · 匹配 {n} 项 ({codes})",
      clueSingle: "货单 {pattern} · 已锁定目标：{code}",
      clueNone: "货单 {pattern} · 无剩余匹配货柜",
      promptTapRelay: "破解中继站 {id}",
      promptCrackBox: "破拆货柜 {code}",
      promptTakePlunder: "搜刮战利品",
      markerStrongbox: "真保险箱",
      markerBondedRow: "保税货柜区",
      markerLaunch: "撤离快艇",
      markerRelay: "中继站 {id}",
      warnDecoy: "诱饵箱 — 警报已触发",
      warnStrongbox: "保险箱已开启",
      warnLaunchAlongside: "接应快艇已靠岸 — 立即撤离",
      warnContact: "接敌警报 — {dir}",
      warnWave: "第 {wave} 波 — {dir}",
      warnEmpDeployed: "电磁烟雾已部署 — 瘫痪 {n} 个单位",
      warnEmpSmoke: "电磁烟雾掩护生效中",
      msgHaul: "战利品总额 ${val}",
      msgGlint: "附近有金属反光……",
      msgNeedLoot: "空手而归派克可不会停船接应",
      msgHoldLadder: "必须守在舷梯附近掩护，快艇才敢靠岸",
      msgRescued: "已从海水中爬上码头",
      msgWaveIn: "第 {n} 波将在 {sec} 秒后抵达",
      tallyStandBy: "待命中",
      tallyWave: "第 {wave} 波 · {score}",
      tallyLaunch: "快艇抵达 {time}",
      tallyLaunchPaused: "快艇抵达 {time} · 暂停",
      tallyLaunchAlongside: "快艇已靠岸",
      feedPlunder: "战利品 +${val} · {done}/{total}",
      gadgetReady: "[G] 电磁烟雾诱饵 · 就绪",
      gadgetActive: "[G] 烟雾掩护 · {sec}s",
      gadgetCooldown: "[G] 电磁充能 · {sec}s",
      lookTouch: "触控模式已启用",
      lookPad: "手柄控制已启用",
      lookDrag: "鼠标锁定不可用 — 移动鼠标环顾，停靠屏幕边缘可连续转向 · 点击开火 · 方向键或 IJKL 亦可转向",
      lookLocked: "鼠标已锁定 — 按 Esc 释放",
      lookClick: "点击画面一次以锁定鼠标视角",
      lookResume: "继续行动将重新锁定鼠标。",
      whoVell: "维尔",
      whoPike: "派克",
      radioIntro: "维尔|听好，潮汐。你已翻过围栏。保税货柜区六座箱子里只有一座是三趾鸥号的保险箱。去黑掉港务长中继站读取货单。",
      radioContact: "派克|你暴露了！空中有海鸥无人机，甲板上有猎犬机甲。全数击毁！",
      radioCut1: "派克|首座中继拿下。货单显示 {code}……还剩 {n}。",
      radioCut2: "派克|第二座中继到手。{code} —— 缩小到 {n}。手气如何？",
      radioCut3: "派克|完整编号拿到了：{code}。去把真箱撬开，潮汐！",
      radioOpen1: "派克|门开了……维尔，这不是金条，是一颗服务器核心——港务长的备用大脑！",
      radioOpen2: "维尔|那我们手里攥着盐线港唯一不可替代的东西。全港机械都会冲这儿扑过来。",
      radioOpen3: "派克|我把快艇全速靠过去。潮汐——死守舷梯！",
      radioHold1: "派克|快艇已经过半航程，顶住舷梯别让机械靠近！",
      radioHold2: "派克|快到了！港务系统把压箱底的单位全放出来了！",
      radioAll: "派克|快艇已靠上舷梯！跳下来，潮汐！",
      radioAllLoot: "维尔|泊位上所有暗格战利品都被你扫光了，派克欠你一杯。",
      radioLow: "维尔|你在流血，潮汐！找钢铁掩体缓一口气。",
      radioDone: "维尔|潮汐带着核心登艇了。砍断缆绳——我们撤！",
      radioDecoy1: "派克|是诱饵箱！装了联动引信——整个货场都警醒了！",
      radioDecoy2: "派克|空的，还接了警报线。敌方增援正在逼近！",
      radioDecoy3: "派克|又是假箱。港务长在笑话我们呢。",
      radioDecoy4: "派克|压舱废铁加绊雷。继续移动，潮汐！",
      radioDecoy5: "派克|开错了！撬下一个之前先核对货单！",
      radioWaveDown: "派克|第 {wave} 波击退。补给已空投——喘息 {sec} 秒。",
      radioEmpUsed: "维尔|电磁烟雾弹已起爆——敌方传感器致盲，趁现在移动或开箱！",
      countOneBox: "1 座货柜",
      countNBoxes: "{n} 座货柜",
      dirN: "正北",
      dirNE: "东北",
      dirE: "正东",
      dirSE: "东南",
      dirS: "正南",
      dirSW: "西南",
      dirW: "正西",
      dirNW: "西北"
    }
  });

  function getText(lang, key, vars) {
    const dict = I18N[lang === "zh" ? "zh" : "en"] || I18N.en;
    let str = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : Object.prototype.hasOwnProperty.call(I18N.en, key)
      ? I18N.en[key]
      : key;
    if (vars && typeof vars === "object") {
      for (const k of Object.keys(vars)) {
        str = str.split("{" + k + "}").join(String(vars[k]));
      }
    }
    return str;
  }

  function validateI18nAlignment() {
    const enKeys = Object.keys(I18N.en).sort();
    const zhKeys = Object.keys(I18N.zh).sort();
    const missingInZh = enKeys.filter((k) => !Object.prototype.hasOwnProperty.call(I18N.zh, k));
    const missingInEn = zhKeys.filter((k) => !Object.prototype.hasOwnProperty.call(I18N.en, k));
    return {
      ok: missingInZh.length === 0 && missingInEn.length === 0,
      enCount: enKeys.length,
      zhCount: zhKeys.length,
      missingInZh,
      missingInEn
    };
  }

  return {
    STORAGE_KEYS,
    MAX_RAW_DT,
    FIXED_STEP,
    clampAndSplitDt,
    QUALITY_UI_KEYS,
    QUALITY_PRESETS,
    resolveQualityPreset,
    GADGET_CONFIG,
    createGadgetState,
    computeCrateClues,
    GRADE_ORDER,
    computeDebrief,
    sanitizeRecord,
    loadRecords,
    saveRecord,
    clearRecords,
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    I18N,
    getText,
    validateI18nAlignment
  };
});
