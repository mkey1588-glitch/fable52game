(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LastReturnV2 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STORAGE_KEYS = {
    settings: 'lastreturn.v2.settings',
    stats: 'lastreturn.v2.stats',
    bestPrefix: 'lastreturn.v2.best.'
  };

  function clampFinite(value, min, max, fallback) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
  }

  function safeJsonParse(raw, fallback) {
    if (typeof raw !== 'string' || raw.length === 0) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function safeGetStorageItem(storage, key) {
    if (!storage || typeof storage.getItem !== 'function') return null;
    try {
      return storage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSetStorageItem(storage, key, value) {
    if (!storage || typeof storage.setItem !== 'function') return false;
    try {
      storage.setItem(key, String(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // LiDAR Palettes
  // ---------------------------------------------------------------------------
  var PALETTES = [
    { id: 'cold-white', index: 0, beamColor: [0.68, 0.88, 1.0], en: 'Cold White', zh: '冷白激光' },
    { id: 'phosphor-green', index: 1, beamColor: [0.32, 1.0, 0.54], en: 'Phosphor Green', zh: '荧光绿' },
    { id: 'thermal-amber', index: 2, beamColor: [1.0, 0.66, 0.22], en: 'Thermal Amber', zh: '热感琥珀' },
    { id: 'range-vivid', index: 3, beamColor: [0.55, 0.85, 1.0], en: 'Range Vivid', zh: '全彩光谱' },
    { id: 'height', index: 4, beamColor: [0.55, 0.85, 1.0], en: 'Height', zh: '高度着色' }
  ];

  function normalizePaletteIndex(value) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      var idx = Math.floor(value);
      if (idx >= 0 && idx < PALETTES.length) return idx;
    }
    if (typeof value === 'string') {
      var lowered = value.trim().toLowerCase();
      for (var i = 0; i < PALETTES.length; i++) {
        if (PALETTES[i].id === lowered || PALETTES[i].en.toLowerCase() === lowered || PALETTES[i].zh === value.trim()) {
          return PALETTES[i].index;
        }
      }
      var parsed = Number(lowered);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed < PALETTES.length) return Math.floor(parsed);
    }
    return 0;
  }

  function getPaletteInfo(index) {
    return PALETTES[normalizePaletteIndex(index)];
  }

  // ---------------------------------------------------------------------------
  // Adaptive LiDAR Point-Budget & Quality Presets
  // ---------------------------------------------------------------------------
  var QUALITY_CONFIGS = {
    auto: {
      key: 'auto',
      maximumPoints: 600000,
      initialDrawBudget: 240000,
      minDrawBudget: 48000,
      maxDrawBudget: 480000,
      raysPerSecond: 6500,
      sweepRays: 20000,
      renderScale: 0.9,
      minRenderScale: 0.65,
      maxRenderScale: 1.0,
      minPointSize: 1.5,
      maxPointSize: 3.0
    },
    low: {
      key: 'low',
      maximumPoints: 250000,
      initialDrawBudget: 120000,
      minDrawBudget: 120000,
      maxDrawBudget: 120000,
      raysPerSecond: 5000,
      sweepRays: 15000,
      renderScale: 0.72,
      minRenderScale: 0.72,
      maxRenderScale: 0.72,
      minPointSize: 1.4,
      maxPointSize: 2.5
    },
    medium: {
      key: 'medium',
      maximumPoints: 500000,
      initialDrawBudget: 250000,
      minDrawBudget: 250000,
      maxDrawBudget: 250000,
      raysPerSecond: 6000,
      sweepRays: 18000,
      renderScale: 0.82,
      minRenderScale: 0.82,
      maxRenderScale: 0.82,
      minPointSize: 1.5,
      maxPointSize: 3.1
    },
    high: {
      key: 'high',
      maximumPoints: 1000000,
      initialDrawBudget: 500000,
      minDrawBudget: 500000,
      maxDrawBudget: 500000,
      raysPerSecond: 6500,
      sweepRays: 20000,
      renderScale: 1.0,
      minRenderScale: 1.0,
      maxRenderScale: 1.0,
      minPointSize: 1.7,
      maxPointSize: 3.5
    },
    ultra: {
      key: 'ultra',
      maximumPoints: 2000000,
      initialDrawBudget: 1000000,
      minDrawBudget: 1000000,
      maxDrawBudget: 1000000,
      raysPerSecond: 6500,
      sweepRays: 20000,
      renderScale: 1.0,
      minRenderScale: 1.0,
      maxRenderScale: 1.0,
      minPointSize: 1.7,
      maxPointSize: 3.8
    }
  };

  function getQualityConfig(key) {
    return Object.prototype.hasOwnProperty.call(QUALITY_CONFIGS, key) ? QUALITY_CONFIGS[key] : QUALITY_CONFIGS.auto;
  }

  function createQualityGovernor(initialPreset) {
    var cfg = getQualityConfig(initialPreset);
    var state = {
      presetKey: cfg.key,
      drawBudget: cfg.initialDrawBudget,
      renderScale: cfg.renderScale,
      pointSizeScale: 1.0,
      ewmaFrameMs: 16.67,
      estimatedFps: 60,
      adjustCooldownMs: 0,
      stableGoodMs: 0
    };

    function setPreset(presetKey) {
      cfg = getQualityConfig(presetKey);
      state.presetKey = cfg.key;
      state.drawBudget = cfg.initialDrawBudget;
      state.renderScale = cfg.renderScale;
      state.pointSizeScale = 1.0;
      state.adjustCooldownMs = 400;
      state.stableGoodMs = 0;
    }

    function recordFrame(frameMs) {
      var clampedMs = clampFinite(frameMs, 1, 200, 16.67);
      state.ewmaFrameMs = state.ewmaFrameMs * 0.9 + clampedMs * 0.1;
      state.estimatedFps = Math.min(144, Math.max(5, Math.round(1000 / state.ewmaFrameMs)));

      if (state.presetKey !== 'auto') {
        state.drawBudget = cfg.initialDrawBudget;
        state.renderScale = cfg.renderScale;
        state.pointSizeScale = 1.0;
        return state;
      }

      if (state.adjustCooldownMs > 0) {
        state.adjustCooldownMs = Math.max(0, state.adjustCooldownMs - clampedMs);
        return state;
      }

      if (state.ewmaFrameMs > 18.2) {
        state.stableGoodMs = 0;
        state.drawBudget = Math.max(cfg.minDrawBudget, Math.round(state.drawBudget * 0.82));
        state.pointSizeScale = Math.max(0.76, Number((state.pointSizeScale - 0.06).toFixed(2)));
        state.renderScale = Math.max(cfg.minRenderScale, Number((state.renderScale - 0.05).toFixed(2)));
        state.adjustCooldownMs = 450;
      } else if (state.ewmaFrameMs < 16.9) {
        state.stableGoodMs += clampedMs;
        if (state.stableGoodMs >= 1400) {
          state.drawBudget = Math.min(cfg.maxDrawBudget, Math.round(state.drawBudget * 1.12));
          state.pointSizeScale = Math.min(1.0, Number((state.pointSizeScale + 0.04).toFixed(2)));
          state.renderScale = Math.min(cfg.maxRenderScale, Number((state.renderScale + 0.03).toFixed(2)));
          state.adjustCooldownMs = 600;
        }
      } else {
        state.stableGoodMs = 0;
      }
      return state;
    }

    function getState() {
      return {
        presetKey: state.presetKey,
        drawBudget: state.drawBudget,
        renderScale: state.renderScale,
        pointSizeScale: state.pointSizeScale,
        estimatedFps: state.estimatedFps,
        minPointSize: cfg.minPointSize * state.pointSizeScale,
        maxPointSize: cfg.maxPointSize * state.pointSizeScale
      };
    }

    return {
      setPreset: setPreset,
      recordFrame: recordFrame,
      getState: getState
    };
  }

  /**
   * Computes 1 or 2 contiguous vertex ranges to render the newest `budget` points
   * from a circular point-cloud buffer.
   */
  function computeRingBufferDrawRanges(storedCount, writeIndex, capacity, budget) {
    if (storedCount <= 0 || capacity <= 0 || budget <= 0) return [];
    var count = Math.min(storedCount, budget);
    if (storedCount < capacity || count >= storedCount) {
      if (count === storedCount) return [{ first: 0, count: storedCount }];
      var start = Math.max(0, writeIndex - count);
      return [{ first: start, count: count }];
    }
    if (writeIndex >= count) {
      return [{ first: writeIndex - count, count: count }];
    }
    var tailCount = count - writeIndex;
    var ranges = [{ first: capacity - tailCount, count: tailCount }];
    if (writeIndex > 0) ranges.push({ first: 0, count: writeIndex });
    return ranges;
  }

  // ---------------------------------------------------------------------------
  // Acoustic Decoy Lure System
  // ---------------------------------------------------------------------------
  var DECOY_DEFAULTS = {
    maxCharges: 3,
    throwSpeed: 10.5,
    upwardBoost: 2.2,
    gravity: 14.0,
    armDelay: 0.45,
    pingInterval: 1.45,
    pingCount: 4,
    noiseRadius: 26,
    distractionMinFactor: 0.85
  };

  function createDecoyState(maxCharges) {
    var charges = clampFinite(maxCharges, 1, 9, DECOY_DEFAULTS.maxCharges);
    return {
      charges: charges,
      maxCharges: charges,
      activeDecoys: [],
      nextId: 1
    };
  }

  function resetDecoyState(state, maxCharges) {
    var charges = clampFinite(maxCharges, 1, 9, state ? state.maxCharges : DECOY_DEFAULTS.maxCharges);
    state.charges = charges;
    state.maxCharges = charges;
    state.activeDecoys.length = 0;
    return state;
  }

  function deployDecoy(state, origin, dir, currentTime, options) {
    if (!state || state.charges <= 0) return null;
    var opts = options || DECOY_DEFAULTS;
    var speed = clampFinite(opts.throwSpeed, 2, 25, DECOY_DEFAULTS.throwSpeed);
    var upBoost = clampFinite(opts.upwardBoost, 0, 10, DECOY_DEFAULTS.upwardBoost);
    var dx = clampFinite(dir.x, -1, 1, 0);
    var dy = clampFinite(dir.y, -1, 1, 0);
    var dz = clampFinite(dir.z, -1, 1, -1);
    var len = Math.hypot(dx, dy, dz) || 1;
    dx /= len; dy /= len; dz /= len;

    state.charges--;
    var decoy = {
      id: state.nextId++,
      x: clampFinite(origin.x, -1000, 1000, 0),
      y: clampFinite(origin.y, -50, 50, 1.0),
      z: clampFinite(origin.z, -1000, 1000, 0),
      vx: dx * speed,
      vy: dy * speed + upBoost,
      vz: dz * speed,
      landed: false,
      armedAt: currentTime + (opts.armDelay || DECOY_DEFAULTS.armDelay),
      nextPingAt: currentTime + (opts.armDelay || DECOY_DEFAULTS.armDelay),
      pingsLeft: opts.pingCount || DECOY_DEFAULTS.pingCount,
      pingInterval: opts.pingInterval || DECOY_DEFAULTS.pingInterval,
      noiseRadius: opts.noiseRadius || DECOY_DEFAULTS.noiseRadius,
      pulseVisualTimer: 0
    };
    state.activeDecoys.push(decoy);
    return decoy;
  }

  function stepDecoys(state, dt, currentTime, callbacks) {
    if (!state || !state.activeDecoys || state.activeDecoys.length === 0) return;
    var stepDt = clampFinite(dt, 0, 0.1, 0.016);
    var cb = callbacks || {};
    var gravity = DECOY_DEFAULTS.gravity;

    for (var i = state.activeDecoys.length - 1; i >= 0; i--) {
      var d = state.activeDecoys[i];
      if (!d.landed) {
        d.vy -= gravity * stepDt;
        var speed = Math.hypot(d.vx, d.vy, d.vz);
        if (speed > 0.01 && typeof cb.raycast === 'function') {
          var travel = speed * stepDt;
          var hit = cb.raycast(d.x, d.y, d.z, d.vx / speed, d.vy / speed, d.vz / speed, travel + 0.08);
          if (hit && hit.distance <= travel + 0.08) {
            if (Math.abs(hit.normalY || 0) > 0.65 && (hit.normalY || 0) > 0) {
              d.x = hit.x;
              d.y = hit.y + 0.05;
              d.z = hit.z;
              d.vx *= 0.25;
              d.vz *= 0.25;
              d.vy = 0;
              d.landed = true;
            } else {
              var dot = d.vx * (hit.normalX || 0) + d.vy * (hit.normalY || 0) + d.vz * (hit.normalZ || 0);
              d.vx = (d.vx - 2 * dot * (hit.normalX || 0)) * 0.45;
              d.vy = (d.vy - 2 * dot * (hit.normalY || 0)) * 0.45;
              d.vz = (d.vz - 2 * dot * (hit.normalZ || 0)) * 0.45;
              d.x = hit.x + (hit.normalX || 0) * 0.08;
              d.y = hit.y + (hit.normalY || 0) * 0.08;
              d.z = hit.z + (hit.normalZ || 0) * 0.08;
            }
          } else {
            d.x += d.vx * stepDt;
            d.y += d.vy * stepDt;
            d.z += d.vz * stepDt;
          }
        } else {
          d.x += d.vx * stepDt;
          d.y += d.vy * stepDt;
          d.z += d.vz * stepDt;
        }
        var floorY = typeof cb.getFloorY === 'function' ? cb.getFloorY(d.x, d.z) : 0;
        if (d.y <= floorY + 0.05) {
          d.y = floorY + 0.05;
          d.vx = 0; d.vy = 0; d.vz = 0;
          d.landed = true;
        }
      }

      if (d.pingsLeft > 0 && currentTime >= d.nextPingAt) {
        d.pingsLeft--;
        d.nextPingAt = currentTime + d.pingInterval;
        d.pulseVisualTimer = 0.55;
        if (typeof cb.onPing === 'function') cb.onPing(d);
      }

      if (d.pulseVisualTimer > 0) d.pulseVisualTimer = Math.max(0, d.pulseVisualTimer - stepDt);

      if (d.pingsLeft <= 0 && d.pulseVisualTimer <= 0) {
        state.activeDecoys.splice(i, 1);
      }
    }
  }

  function evaluateHollowDecoyDistraction(hollowInfo, decoyPos, hearingRadius) {
    if (!hollowInfo || !hollowInfo.isActive || hollowInfo.graceTimer > 0 || hollowInfo.enragedTimer > 0) {
      return { distracted: false, reason: 'inactive_or_enraged' };
    }
    var distToDecoy = Math.hypot(decoyPos.x - hollowInfo.x, decoyPos.z - hollowInfo.z);
    if (distToDecoy > hearingRadius) {
      return { distracted: false, reason: 'out_of_range' };
    }
    return {
      distracted: true,
      targetX: decoyPos.x,
      targetZ: decoyPos.z,
      distance: distToDecoy
    };
  }

  // ---------------------------------------------------------------------------
  // Persistent Escape Run Statistics (lastreturn.v2.stats)
  // ---------------------------------------------------------------------------
  function createDefaultStats() {
    return {
      version: 2,
      totalRuns: 0,
      escapes: 0,
      deaths: 0,
      bestEscapeTimeSeconds: null,
      totalReturnsScanned: 0,
      totalDistanceMetres: 0,
      decoysDeployed: 0,
      hunterDistractions: 0,
      lastRun: null,
      recentRuns: []
    };
  }

  function sanitizeRunRecord(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var outcome = raw.outcome === 'escaped' ? 'escaped' : 'lost';
    return {
      outcome: outcome,
      elapsed: clampFinite(raw.elapsed, 0, 86400, 0),
      returns: Math.floor(clampFinite(raw.returns, 0, 1e9, 0)),
      distance: Math.round(clampFinite(raw.distance, 0, 1e7, 0)),
      deaths: Math.floor(clampFinite(raw.deaths, 0, 9999, 0)),
      station: typeof raw.station === 'string' ? raw.station.slice(0, 64) : 'classic',
      difficulty: typeof raw.difficulty === 'string' ? raw.difficulty.slice(0, 32) : 'standard',
      timestamp: clampFinite(raw.timestamp, 0, 9e15, 0)
    };
  }

  function sanitizeStats(raw) {
    var base = createDefaultStats();
    if (!raw || typeof raw !== 'object') return base;
    base.totalRuns = Math.floor(clampFinite(raw.totalRuns, 0, 1e7, 0));
    base.escapes = Math.floor(clampFinite(raw.escapes, 0, 1e7, 0));
    base.deaths = Math.floor(clampFinite(raw.deaths, 0, 1e7, 0));
    base.bestEscapeTimeSeconds = (typeof raw.bestEscapeTimeSeconds === 'number' && Number.isFinite(raw.bestEscapeTimeSeconds) && raw.bestEscapeTimeSeconds > 0)
      ? raw.bestEscapeTimeSeconds
      : null;
    base.totalReturnsScanned = Math.floor(clampFinite(raw.totalReturnsScanned, 0, 1e12, 0));
    base.totalDistanceMetres = Math.round(clampFinite(raw.totalDistanceMetres, 0, 1e9, 0));
    base.decoysDeployed = Math.floor(clampFinite(raw.decoysDeployed, 0, 1e7, 0));
    base.hunterDistractions = Math.floor(clampFinite(raw.hunterDistractions, 0, 1e7, 0));
    base.lastRun = sanitizeRunRecord(raw.lastRun);
    if (Array.isArray(raw.recentRuns)) {
      for (var i = 0; i < raw.recentRuns.length && base.recentRuns.length < 8; i++) {
        var rec = sanitizeRunRecord(raw.recentRuns[i]);
        if (rec) base.recentRuns.push(rec);
      }
    }
    return base;
  }

  function loadStats(storage) {
    var raw = safeGetStorageItem(storage, STORAGE_KEYS.stats);
    return sanitizeStats(safeJsonParse(raw, null));
  }

  function saveStats(storage, stats) {
    var clean = sanitizeStats(stats);
    safeSetStorageItem(storage, STORAGE_KEYS.stats, JSON.stringify(clean));
    return clean;
  }

  function recordRunStart(stats) {
    var clean = sanitizeStats(stats);
    clean.totalRuns++;
    return clean;
  }

  function recordRunDeath(stats, runInfo) {
    var clean = sanitizeStats(stats);
    clean.deaths++;
    if (runInfo && typeof runInfo === 'object') {
      var rec = sanitizeRunRecord({
        outcome: 'lost',
        elapsed: runInfo.elapsed || 0,
        returns: runInfo.returns || 0,
        distance: runInfo.distance || 0,
        deaths: runInfo.deaths || 1,
        station: runInfo.station || 'classic',
        difficulty: runInfo.difficulty || 'standard',
        timestamp: Date.now()
      });
      clean.lastRun = rec;
    }
    return clean;
  }

  function recordRunEscape(stats, summary) {
    var clean = sanitizeStats(stats);
    var elapsed = clampFinite(summary && summary.elapsed, 0.1, 86400, 0);
    var returns = Math.floor(clampFinite(summary && summary.returns, 0, 1e9, 0));
    var distance = Math.round(clampFinite(summary && summary.distance, 0, 1e7, 0));
    var deaths = Math.floor(clampFinite(summary && summary.deaths, 0, 9999, 0));
    var decoys = Math.floor(clampFinite(summary && summary.decoysUsed, 0, 999, 0));
    var distractions = Math.floor(clampFinite(summary && summary.hunterDistractions, 0, 999, 0));

    clean.escapes++;
    clean.totalReturnsScanned += returns;
    clean.totalDistanceMetres += distance;
    clean.decoysDeployed += decoys;
    clean.hunterDistractions += distractions;

    var isNewBest = false;
    if (elapsed > 0 && (clean.bestEscapeTimeSeconds === null || elapsed < clean.bestEscapeTimeSeconds)) {
      clean.bestEscapeTimeSeconds = elapsed;
      isNewBest = true;
    }

    var rec = sanitizeRunRecord({
      outcome: 'escaped',
      elapsed: elapsed,
      returns: returns,
      distance: distance,
      deaths: deaths,
      station: (summary && summary.station) || 'classic',
      difficulty: (summary && summary.difficulty) || 'standard',
      timestamp: Date.now()
    });
    clean.lastRun = rec;
    clean.recentRuns.unshift(rec);
    if (clean.recentRuns.length > 8) clean.recentRuns.length = 8;

    return { stats: clean, isNewBest: isNewBest };
  }

  function resetStats(storage) {
    var fresh = createDefaultStats();
    saveStats(storage, fresh);
    return fresh;
  }

  function formatDuration(seconds) {
    var safe = Math.max(0, Math.floor(clampFinite(seconds, 0, 864000, 0)));
    var mins = Math.floor(safe / 60);
    var secs = safe % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  // ---------------------------------------------------------------------------
  // Bilingual Dictionary (EN / 中文) — strictly key-aligned across languages
  // ---------------------------------------------------------------------------
  var I18N = {
    en: {
      ui: {
        pageTitle: 'Last Return',
        eyebrow: 'MARROW RIDGE GEODETIC · WORK ORDER 4471-B',
        gameTitle: 'LAST RETURN',
        titleRangeLabel: 'RANGE',
        titleReturnsLabel: 'RETURNS',
        lede: 'Kessel-9 pumping annex, 212 metres below grade, sealed in 1987. There is no lighting. A handheld LiDAR scanner is the only way to see, and the last survey crew did not come back up.',
        threatLegend: 'Threat level',
        diffSurvey: 'Survey only',
        diffStandard: 'Standard',
        diffNightmare: 'Nightmare',
        diffCustom: 'Custom',
        adjustBtn: 'Adjust',
        stationLegend: 'Station',
        stationClassic: 'Kessel-9',
        stationGenerated: 'Uncharted annex',
        placeLabel: 'Place',
        sizeLabel: 'Size',
        layoutLabel: 'Layout',
        levelsLabel: 'Levels',
        seedLabel: 'Seed',
        seedPlaceholder: 'random',
        sizeSmall: 'Small',
        sizeMedium: 'Medium',
        sizeLarge: 'Large',
        sizeMassive: 'Massive',
        layoutTight: 'Tight',
        layoutMixed: 'Mixed',
        layoutSprawling: 'Sprawling',
        layoutSparse: 'Sparse',
        levelsOne: 'One',
        levelsTwo: 'Two',
        workOrdersLegend: 'Work orders',
        beginDescent: 'Begin descent',
        headphonesNote: 'Headphones strongly recommended. Sound tells you where it is.',
        fieldCardTitle: 'Field card',
        ctrlMove: 'Move',
        ctrlLook: 'Look',
        ctrlLookVal: 'Mouse, or arrow keys',
        ctrlScan: 'Scan',
        ctrlScanVal: 'Hold Left mouse or Space',
        ctrlSweep: 'Full sweep',
        ctrlSweepVal: 'Wheel button or F (loud)',
        ctrlBeam: 'Beam width',
        ctrlBeamVal: 'Wheel or 1 / 2 / 3',
        ctrlSprint: 'Sprint',
        ctrlSprintVal: 'Shift (loud)',
        ctrlCrouch: 'Crouch',
        ctrlCrouchVal: 'Hold C (quiet)',
        ctrlUse: 'Use',
        ctrlDecoy: 'Acoustic decoy',
        ctrlDecoyVal: 'G (3 charges · draws hunter)',
        ctrlMap: 'Map',
        ctrlMapVal: 'Tab or M',
        ctrlColours: 'LiDAR palette',
        ctrlPause: 'Pause',
        ctrlWrite: 'Write',
        ctrlWriteVal: 'Enter or T (shared)',
        ctrlTalk: 'Talk',
        ctrlTalkVal: 'Hold B (shared, voice on)',
        touchNote: 'On a touch screen the controls appear on screen: left thumb moves, right thumb looks, hold SCAN to paint.',
        qualityLabel: 'LiDAR Budget',
        qualityAuto: 'Adaptive 60 FPS',
        qualityLow: 'Low (120K pts)',
        qualityMedium: 'Medium (250K pts)',
        qualityHigh: 'High (500K pts)',
        qualityUltra: 'Ultra (1M pts)',
        paletteLabel: 'LiDAR Palette',
        langLabel: 'Language',
        sensitivityLabel: 'Look speed',
        volumeLabel: 'Volume',
        hudLabel: 'Screen',
        hudQuiet: 'Quiet: only what matters right now',
        hudFull: 'Full instruments',
        hudQuietShort: 'Quiet',
        hudFullShort: 'Full instruments',
        captionsLabel: 'Captions',
        captionsOff: 'Off: go by your ears',
        captionsTells: 'Tells: when it finds you, loses you, moves off',
        captionsAll: 'Every sound, and where it comes from',
        captionsOffShort: 'Off',
        captionsTellsShort: 'Tells',
        captionsAllShort: 'Every sound',
        carryLabel: 'Right mouse button',
        carryHold: 'Hold: carries a thing while it is down',
        carryToggle: 'Click: takes a thing, click again to let go',
        carryHoldShort: 'Hold to carry',
        carryToggleShort: 'Click to carry',
        diagnosticsBtn: 'Local diagnostics',
        langToggleBtn: 'EN / 中文',
        statsHeading: 'ESCAPE LOG',
        statsEscapes: 'Escapes',
        statsRuns: 'Descents',
        statsBestTime: 'Best Escape',
        statsReturns: 'Total Returns',
        statsDistractions: 'Decoy Lures',
        statsDeaths: 'Signal Losses',
        statsResetBtn: 'Reset log',
        statsNone: '--:--',
        pauseEyebrow: 'SCANNER STANDBY',
        pauseTitle: 'Paused',
        resumeBtn: 'Resume',
        abandonBtn: 'Abandon survey',
        skipIntroBtn: 'Skip (Space or click)',
        putAwayBtn: 'Put it away',
        putAwayClickBtn: 'Put it away (E or click)',
        rotateTitle: 'Turn your phone sideways',
        rotateBody: 'The scanner view is wide. The game holds still until you do.',
        playUprightBtn: 'Play upright anyway',
        watchBtn: 'Watch the others',
        retryBtn: 'Resume from last checkpoint',
        startOverBtn: 'Start over',
        leaveDescentBtn: 'Leave the descent',
        endDescentBtn: 'End the descent for everyone',
        ascentEyebrow: 'LIFT CAR 2 · 212 m TO SURFACE',
        ascentTitle: 'ASCENT',
        goBackDownBtn: 'Go back down',
        goUnchartedBtn: 'Go down somewhere uncharted',
        fatalTitle: 'The scanner cannot start',
        fatalBody: 'This game needs WebGL 2. Open it in a current desktop or mobile browser with hardware acceleration switched on.',
        mapHeader: 'POINT CLOUD · PLAN VIEW · NORTH UP',
        mapCloseBtn: 'Close map',
        legendYou: 'You',
        legendUseful: 'Found, and of use to you now',
        legendLater: 'Found, not of use yet',
        legendDoors: 'Doors',
        legendScannedOnly: 'Only what the scanner has touched is drawn.',
        customEyebrow: 'THREAT LEVEL',
        customTitle: 'Custom',
        customIntro: 'Set each thing yourself. None of this changes what a station looks like: a seed builds the same station on every threat level. Best times are kept apart for every different set of values.',
        customStartFrom: 'Start from',
        customDone: 'Done',
        webglLostText: 'WebGL context lost — suspending scanner and awaiting GPU restore...',
        stationClassicDesc: 'The annex as it was built. The same every time.',
        stationGeneratedDesc: 'No drawings exist. Different on every descent; the same seed gives the same station.',
        diffDescSurvey: 'Nothing hunts you. Walk the station, map it, read what the last crew left.',
        diffDescStandard: 'It is blind. It hears running, sweeps and doors. The beam slows it, and angers it.',
        diffDescNightmare: 'It is faster, hears further, and comes sooner. The emitter overheats sooner.',
        dispatchSpeaker: 'DISPATCH · SURFACE',
        endingTimeBelow: 'Time below',
        endingReturns: 'Returns logged',
        endingDistance: 'Distance walked',
        endingSignalLosses: 'Signal losses',
        endingThreat: 'Threat level',
        endingCustom: 'Custom settings',
        endingStation: 'Station',
        endingWorkOrder: 'Work order',
        endingBuild: 'Build',
        endingBestTime: 'Best time',
        endingCareerEscapes: 'Career escapes',
        endingCareerBest: 'Career best escape',
        endingDecoysUsed: 'Decoys deployed',
        endingDistractions: 'Hunter distracted',
        endingNewBest: 'NEW RECORD'
      },
      hud: {
        workOrder: 'WORK ORDER 4471-B',
        spools: 'SPOOLS',
        loaded: 'LOADED',
        mainsOn: 'MAINS ON',
        mainsOff: 'MAINS OFF',
        noKeycard: 'NO KEYCARD',
        keycard: 'KEYCARD',
        keycards: 'KEYCARDS',
        carrying: 'CARRYING: ',
        empty: 'EMPTY',
        decoyChip: 'DECOY [G]',
        range: 'RANGE',
        flight: 'TIME OF FLIGHT',
        returns: 'RETURNS',
        heading: 'HEADING',
        noReturn: 'NO RETURN',
        heat: 'EMITTER HEAT',
        vitals: 'VITALS',
        stamina: 'STAMINA',
        interference: 'INTERFERENCE',
        agitation: 'AGITATION',
        perf: 'PERF',
        stanceVentMove: 'IN A VENT · LOUD',
        stanceVentStill: 'IN A VENT · STILL',
        stanceCrouchMove: 'CROUCHED · QUIET',
        stanceCrouchStill: 'CROUCHED · STILL · NEARLY SILENT',
        stanceSprint: 'SPRINTING · LOUD',
        clickControl: 'Click to take control of the scanner',
        pocketIt: '[R]  Pocket it',
        throwBar: 'THROW  ',
        liftCountdown: 'LIFT ',
        watching: 'Watching',
        touchMap: 'MAP',
        touchPause: 'PAUSE',
        touchCrouch: 'CROUCH',
        touchRun: 'RUN',
        touchBeam: 'BEAM',
        touchUse: 'USE',
        touchSweep: 'SWEEP',
        touchScan: 'SCAN',
        touchDecoy: 'DECOY'
      },
      captions: {
        hollowFound: '[it has found you]',
        hollowLost: '[it has lost you]',
        hollowEnraged: '[the beam no longer holds it]',
        hollowTurns: '[it turns toward the light]',
        hollowMovingOff: '[it is moving off]',
        hollowGrowl: '[a low, rattling growl]',
        hollowGrowlHunting: '[growling, loud and fast]',
        hollowShriek: '[it shrieks in the beam]',
        hollowRoar: '[it roars]',
        hollowSnarl: '[it snarls]',
        hollowKnowsScanner: '[it sniffs at the scanner, and loses interest]',
        hollowSniff: '[it sniffs the air]',
        hollowTrill: '[a short, rising trill]',
        looterSteps: '[small quick steps]',
        looterTakes: '[a chitter: something small has got hold of something]',
        looterTries: '[a chitter, cross: it cannot reach]',
        looterRobbed: '[a chitter, cross: it wants that back]',
        looterBites: '[a snap: it has bitten somebody]',
        looterStartled: '[a chirp: something small has heard that]',
        looterMad: '[a furious chitter: it wants you out of its vent]',
        looterScared: '[a squeal, and small feet running]',
        surveyorScans: '[a dry ticking, sweeping about]',
        surveyorSees: '[the ticking quickens: its light is on you]',
        surveyorLoses: '[the ticking slows: it has lost you]',
        surveyorDrawn: '[the ticking turns: it comes to look at what was lit]',
        surveyorMovingOff: '[the ticking moves off]',
        surveyorDazzled: '[a rising whine: it is dazzled]',
        surveyorRuns: '[long steps, running off]',
        surveyorSteps: '[long, light steps]',
        hollowSteps: '[heavy footsteps]',
        hollowStepsHunting: '[heavy footsteps, fast]',
        hollowVentSteps: '[sheet metal booms: something is in a vent]',
        hollowOverhead: '[something crawls overhead]',
        hollowOverheadListens: '[the crawling overhead stops]',
        hollowOnGlass: '[glass crunches under something]',
        hollowOnPlate: '[a floor plate clanks under something]',
        hatchRattle: '[a ceiling hatch rattles]',
        hatchForced: '[a ceiling hatch is forced open]',
        hatchBurst: '[a ceiling hatch bursts open]',
        doorPounded: '[it is at the door]',
        doorPoundedAgain: '[it is at the door again]',
        doorPoundedLast: '[it is at the door again. The door will not hold]',
        doorBreaks: '[the door gives way]',
        doorOpens: '[a door opens]',
        doorCloses: '[a door closes]',
        stillShifts: '[something shifts]',
        phantomBreath: '[a breath behind you]',
        ambientDrips: '[water drips]',
        ambientPipe: '[a pipe groans]',
        ambientMetal: '[metal ticks as it settles]',
        ambientKnocks: '[knocking, far below]',
        salvageBayPing: '[a salvage bay pings]',
        fuelPour: '[fuel glugs into a tank]',
        liftBell: '[the lift bell rings]',
        liftButtonPressed: '[a button clicks outside the lift door]',
        ownGlass: '[glass crunches under your boots]',
        ownPlate: '[a floor plate clanks under you]',
        hollowFling: '[something is thrown, hard, out of the dark]',
        ownObjectShatter: '[glass shatters at your feet]',
        objectShatter: '[glass shatters]',
        ownObjectBreak: '[something breaks apart at your feet]',
        objectBreak: '[something breaks apart]',
        ownObjectKicked: '[something skitters away from your feet]',
        intercomShriek: '[a shriek of feedback from every loudspeaker]',
        intercomVoice: '[a voice from the loudspeakers, thin and overdriven]',
        intercomHiss: '[the loudspeakers hiss: the intercom is on]',
        intercomOff: '[a click from the loudspeakers: the intercom is off]',
        tripodPulse: '[a tick, and a flash: a scanner left scanning]',
        scanGrenade: '[a rising whine, and a crack of light]',
        hollowStunned: '[it stands frozen in the light]',
        ownObjectKnock: '[it knocks against something]',
        ownObjectCrash: '[it hits hard. That carried]',
        objectKnock: '[something is knocked over]',
        objectCrash: '[something is sent clattering]',
        heartbeat: '[your heart is pounding]',
        decoyPing: '[sharp acoustic decoy ping]',
        hollowDistracted: '[it breaks off and stalks toward the decoy]',
        dirRightHere: 'right here',
        dirClose: 'close',
        dirNear: 'near',
        dirFar: 'far'
      },
      objectives: {
        leaveLift: 'Step out of the lift car.',
        findGenerator: 'Restore mains power. Generator 2 is off Pump Hall B.',
        collectSpools: 'Recover the three survey spools left by Crew 2.',
        collectSpoolsOfMany: 'Recover the {total} survey spools left by Crew 2.',
        returnToLift: 'Return to the lift lobby and upload the spools at the terminal.',
        returnToLiftWithManifest: 'That is the work order done. Return to the lift lobby and call the lift at the terminal.',
        findFuel: 'Generator 2 has no fuel. Find the fuel can on this level.',
        bringFuel: 'Carry the fuel can to Generator 2, off Pump Hall B, and hold it against the set.',
        startGeneratorFuelled: 'The day tank is full. Start Generator 2.',
        collectCores: 'Dispatch also wants the core samples.',
        startGenerators: 'The lift winch needs every generator running: {running} of {total} so far. They are marked on the map.',
        fuelForGenerator: 'You are carrying a fuel can. One of the generators has an empty tank: hold the can against it.',
        closeBreaker: 'The lift will not come. Close the winch breaker: it is marked on the map.',
        surviveLift: 'The lift is coming. Stay alive until it arrives.',
        boardLift: 'Board the lift.',
        surviveWinch: 'The winch is taking up the slack. Stay alive until it is ready.',
        boardLiftTogether: 'The winch is ready. Everyone into the lift car.'
      },
      radio: {
        leftLift: 'The car goes back up on its own when it is empty. Mains is dead on your level. Find Generator 2 and get it running. It is off Pump Hall B.',
        firstSpool: 'That is one. Crew 2 logged two more: one in the calibration store, one at the shaft.',
        firstSpoolOfMany: 'That is one. Crew 2 logged more of them. One is in the calibration store, one is at the shaft, and the rest are wherever they left them.',
        generatorStarted: 'We see the load up here. Powered doors should answer now.',
        generatorFollowUp: 'Odd. The motion sensor in the shaft chamber just tripped. Probably the mains coming back.',
        shaftSensorTripped: 'Odd. The motion sensor in the shaft chamber just tripped, and you are nowhere near it. Keep the noise down.',
        shaftSensorTrippedAgain: 'The shaft sensor again. That is not the same one. There are two of them down there with you now.',
        keycardTaken: 'That card opens the keycard doors. Shaft 9 is behind one of them.',
        lowerKeycardTaken: 'That card opens some of the doors. Not the way to Shaft 9. There is another card further in.',
        secondSpool: 'That is two. Do not stay in that room.',
        stillsWake: 'Do not stay in that room.',
        generatorNoFuel: 'Day tank reads empty from here. There will be a fuel can somewhere on your level. Bring it to the generator.',
        generatorsWanted: 'One set will not lift the car. There are more generators on your level, and the winch wants every one of them running before you call the lift. We have marked them for you. They are not quiet.',
        salvageWanted: 'This order is Salvage\'s. There are bays down there with their doors shut, the first not far from the lift. Open one, fill it with what is worth carrying, and it seals itself. Then find the next. The terminal keeps count.',
        badgesWanted: 'Personnel wants the badges of Crew 2 back. They will be with whatever the crew left lying about. Bring every one you find. The terminal will count them.',
        valvesWanted: 'One more for the list. The isolation valves on your level have to be shut before we bring you up. I have marked them. Those actuators have not turned in years. They will complain.',
        coresWanted: 'One more thing while you are down there. The lab wants the core samples Crew 2 pulled. Grey tubes. Bring them all.',
        winchBreakerOpen: 'Upload received. But the car is not answering. The winch breaker has tripped. I have marked the panel on your map. Close it.',
        breakerClosed: 'Breaker is in. The car is on its way down. Forty seconds. Get back to the lobby.',
        doorBroken: 'I just lost a door on the board. Those are rated for the whole shaft coming down. Do not count on the ones you have left.',
        allSpools: 'That is all of them. Go back to the lift lobby and upload them.',
        uploadStarted: 'Upload received. The car is on its way down. Forty seconds. It is not a quiet machine.',
        liftArrived: 'The car is at your level. Get in quick.',
        leftLiftCarStays: 'The car stays at your level this time, and its door has a button on either side. Mains is dead on your level. Find Generator 2 and get it running. It is off Pump Hall B.',
        uploadStartedCarStays: 'Upload received. The winch needs forty seconds before it can lift the car. It is not a quiet machine.',
        breakerClosedCarStays: 'Breaker is in. The winch needs forty seconds. Get back to the car.',
        liftArrivedCarStays: 'The winch is ready. Everyone into the car.',
        uploadStartedCarStaysReady: 'Upload received. The winch is ready. Everyone into the car.',
        breakerClosedCarStaysReady: 'Breaker is in. The winch is ready. Everyone into the car.',
        uploadStartedCarWaiting: 'Upload received. The car never left your level. The doors are opening. Get in.',
        breakerClosedCarWaiting: 'Breaker is in. The car never left your level. The doors are opening. Get back to the lobby.'
      },
      logs: {
        spoolBlank: {
          heading: 'Survey spool, unlabelled',
          source: 'Crew 2 · no entry',
          paragraphs: [
            'The reel turns and the counter runs. Nothing comes off it but the hiss of tape that was never recorded on.',
            'It is on the manifest all the same.'
          ]
        },
        spool1: {
          heading: 'Survey spool 1 of 3',
          source: 'Crew 2 · A. Ripley, survey lead · day 1',
          paragraphs: [
            'Fixtures are dead on every level, so we scan dark, as usual.',
            'Tomas ran the main corridor twice. The first pass has a cluster by the east door: upright, about 1.9 m tall, a few hundred returns. The second pass does not have it.',
            'We logged it as a moving-object artefact. That label is meant for people who walk through a scan. There are three of us, and all three were standing behind the tripod.'
          ]
        },
        spool2: {
          heading: 'Survey spool 2 of 3',
          source: 'Crew 2 · A. Ripley · day 3',
          paragraphs: [
            'They only move when nothing is scanning them.',
            'I walked backwards to the door with the beam on wide, sweeping across every one of them, and they stayed where they were.',
            'Tomas turned his scanner off to save the battery. I found his scanner.'
          ]
        },
        spool3: {
          heading: 'Survey spool 3 of 3',
          source: 'Crew 2 · A. Ripley · day 4',
          paragraphs: [
            'We aimed the tripod down Shaft 9 to close out the job. Returns stop at forty metres. It is not a floor. Past that depth the pulses go out and do not come back.',
            'On the last pass something at the bottom of the range was standing on the shaft wall, looking up the beam.',
            'I am leaving the spools where the next crew will find them. If that is you: it came up because we showed it the way. Do not call the lift until you are ready to leave. The lift is very loud.'
          ]
        },
        noteSecurity: {
          heading: 'Shift note',
          source: 'H. Marlow, site security · 14 November 1987',
          paragraphs: [
            'Night pump crew reports knocking from Shaft 9 again. I told them it is the water table.',
            'They have asked for the deep doors to be kept on the keycard. Fine. The card stays in {keycardRoom}, where Dr. Vance can keep an eye on it.',
            'They have also asked for the calibration dummies in C4 to be covered with sheets. I did not ask why.'
          ]
        },
        noteLocker: {
          heading: 'Note taped inside a locker',
          source: 'Crew 2 · N. Taylor',
          paragraphs: [
            'Dag, if you read this before I see you.',
            'I heard walking in the pump hall. Bare feet, slow, wet. I switched the scanner off and stood still, and it went past me close enough to touch.',
            'It does not see us. I am sure of that now. It listens. Walk, do not run. Crouch if it is close, and stop moving.'
          ]
        },
        noteLab: {
          heading: 'Bench notes',
          source: 'Crew 2 · A. Ripley',
          paragraphs: [
            'The beam does something to it. When I painted it from the lab door it almost stopped, like a man wading through tar.',
            'Then it turned its whole body toward the emitter. I counted four seconds before it stopped being slow.',
            'Light holds it. Light also tells it exactly where you are. Do not hold it longer than you have to.'
          ]
        },
        noteArchive: {
          heading: 'Inventory query',
          source: 'Crew 2 · C. Foster',
          paragraphs: [
            'The inventory for store C4 says nine calibration dummies.',
            'Monday\'s cloud has nine. Wednesday\'s has nine, but they are not standing where Monday\'s stood. Nobody has been in there.',
            'I checked today\'s pass twice. Eleven.'
          ]
        }
      },
      death: {
        hollowTitle: 'SIGNAL LOST',
        hollowLine1: 'Scanner 4471-B stopped reporting.',
        hollowLine2: 'Last frame: one return. Range 0.4 m.',
        stillLine2: 'Store C4 inventory, revised: twelve.',
        surveyorLine2: 'Last frame: a second scanner, not on the manifest.',
        oneLife: 'One life. This descent is over.',
        leftBehind: 'The car has gone up without you. Nobody carried your scanner back, and this descent is over for you.',
        descentLost: 'Nobody is left to carry anybody back. This descent is over.',
        fallenLit: 'Your scanner lies where you fell, still lit. If one of the others carries it into the lift car, it restarts.',
        untilThen: 'Until then you see the station through their scanners.'
      },
      messages: {
        colourMode: 'LiDAR palette: {name}',
        qualityMode: 'LiDAR budget: {name}',
        tooHotSweep: 'Scanner too hot for a full sweep.',
        overheated: 'Scanner overheated. Cooling.',
        scanPromptDesktop: 'Hold the left mouse button (or Space) to scan.',
        scanPromptTouch: 'Hold SCAN and drag to paint the dark with returns.',
        ventHintDesktop: 'A vent. Hold C to crawl in. It is not quiet in there.',
        ventHintTouch: 'A vent. Hold CROUCH to crawl in. It is not quiet in there.',
        decoyDeployed: 'Acoustic decoy deployed ({left} left).',
        decoyEmpty: 'No acoustic decoys remaining.',
        decoyDistracted: 'Decoy pinged — hunter drawn toward lure.',
        statsReset: 'Escape log cleared.',
        diagnosticsReady: 'Diagnostics: {summary}',
        checkpointRestored: 'Scanner restarted from the last checkpoint.',
        langSwitched: 'Language: English'
      },
      workOrders: {
        surveyLabel: 'Survey',
        surveyBlurb: 'Bring back the survey spools Crew 2 left. The deeper ones are behind keycard doors.',
        recoveryLabel: 'Recovery',
        recoveryBlurb: 'Bring back the badges of Crew 2 and the core samples they pulled.',
        salvageLabel: 'Salvage',
        salvageBlurb: 'Seal a sum\'s worth of what lies about into the salvage bays.',
        restartLabel: 'Restart',
        restartBlurb: 'Get every generator running and shut the isolation valves.'
      },
      locations: {
        random: 'Anywhere',
        annex: 'Pumping annex',
        mine: 'Mine',
        cave: 'Cave'
      },
      zones: {
        'UNSURVEYED': 'UNSURVEYED',
        'LIFT CAR': 'LIFT CAR',
        'LIFT LOBBY': 'LIFT LOBBY',
        'MAIN CORRIDOR A': 'MAIN CORRIDOR A',
        'SECURITY OFFICE': 'SECURITY OFFICE',
        'LOCKER ROOM': 'LOCKER ROOM',
        'MESS ROOM': 'MESS ROOM',
        'STORE CLOSET': 'STORE CLOSET',
        'ARCHIVE ACCESS': 'ARCHIVE ACCESS',
        'PUMP HALL VESTIBULE': 'PUMP HALL VESTIBULE',
        'PUMP HALL B': 'PUMP HALL B',
        'GENERATOR ROOM': 'GENERATOR ROOM',
        'CONTROL ROOM': 'CONTROL ROOM',
        'WEST SERVICE PASSAGE': 'WEST SERVICE PASSAGE',
        'ARCHIVE': 'ARCHIVE',
        'LABORATORY': 'LABORATORY',
        'COLD ROOM': 'COLD ROOM',
        'CALIBRATION STORE C4': 'CALIBRATION STORE C4',
        'DEEP CORRIDOR': 'DEEP CORRIDOR',
        'SHAFT 9': 'SHAFT 9'
      }
    },
    zh: {
      ui: {
        pageTitle: '最后回波 · Last Return',
        eyebrow: '髓脊地质勘测局 · 工单 4471-B',
        gameTitle: 'LAST RETURN',
        titleRangeLabel: '测距',
        titleReturnsLabel: '回波点数',
        lede: 'Kessel-9 泵站附井，地表以下 212 米，1987 年封存。井下无任何照明。手持激光雷达（LiDAR）是你唯一的视野——上一支勘测队再也没有上来。',
        threatLegend: '威胁等级',
        diffSurvey: '纯勘测',
        diffStandard: '标准',
        diffNightmare: '噩梦',
        diffCustom: '自定义',
        adjustBtn: '调整参数',
        stationLegend: '勘测站区',
        stationClassic: 'Kessel-9',
        stationGenerated: '未知附井',
        placeLabel: '地貌',
        sizeLabel: '规模',
        layoutLabel: '布局',
        levelsLabel: '层数',
        seedLabel: '种子',
        seedPlaceholder: '随机',
        sizeSmall: '小型',
        sizeMedium: '中型',
        sizeLarge: '大型',
        sizeMassive: '超大型',
        layoutTight: '紧凑',
        layoutMixed: '混合',
        layoutSprawling: '延展',
        layoutSparse: '稀疏',
        levelsOne: '单层',
        levelsTwo: '双层',
        workOrdersLegend: '任务工单',
        beginDescent: '开始下井',
        headphonesNote: '强烈建议佩戴耳机。声音会告诉你它在哪里。',
        fieldCardTitle: '外勤操作卡',
        ctrlMove: '移动',
        ctrlLook: '视角',
        ctrlLookVal: '鼠标或方向键',
        ctrlScan: '扫描',
        ctrlScanVal: '按住左键或空格键',
        ctrlSweep: '全向扫描',
        ctrlSweepVal: '鼠标中键或 F（极响）',
        ctrlBeam: '光束宽度',
        ctrlBeamVal: '滚轮或 1 / 2 / 3',
        ctrlSprint: '冲刺',
        ctrlSprintVal: 'Shift（极响）',
        ctrlCrouch: '蹲行',
        ctrlCrouchVal: '按住 C（静音）',
        ctrlUse: '交互',
        ctrlDecoy: '声学诱饵',
        ctrlDecoyVal: 'G（3 发 · 诱离盲眼猎手）',
        ctrlMap: '点云地图',
        ctrlMapVal: 'Tab 或 M',
        ctrlColours: '雷达色板',
        ctrlPause: '暂停',
        ctrlWrite: '文字通讯',
        ctrlWriteVal: 'Enter 或 T（联机）',
        ctrlTalk: '语音通话',
        ctrlTalkVal: '按住 B（联机开麦）',
        touchNote: '触屏设备将显示屏幕操控：左手移动，右手视角，按住「扫描」绘制点云。',
        qualityLabel: '点云预算',
        qualityAuto: '自适应 60 FPS',
        qualityLow: '低 (12万点)',
        qualityMedium: '中 (25万点)',
        qualityHigh: '高 (50万点)',
        qualityUltra: '极高 (100万点)',
        paletteLabel: '雷达色板',
        langLabel: '界面语言',
        sensitivityLabel: '视角灵敏度',
        volumeLabel: '音量',
        hudLabel: '仪器显示',
        hudQuiet: '极简：仅在关键时刻显现',
        hudFull: '完整仪器面板',
        hudQuietShort: '极简',
        hudFullShort: '完整仪器',
        captionsLabel: '声学字幕',
        captionsOff: '关闭：全凭双耳判断',
        captionsTells: '关键提示：发现、丢失、撤离',
        captionsAll: '全部声音及方位指示',
        captionsOffShort: '关闭',
        captionsTellsShort: '关键提示',
        captionsAllShort: '全部声源',
        carryLabel: '鼠标右键',
        carryHold: '按住搬运：松开即放下',
        carryToggle: '点击切换：抓起或松开',
        carryHoldShort: '按住搬运',
        carryToggleShort: '点击切换',
        diagnosticsBtn: '本地诊断信息',
        langToggleBtn: 'EN / 中文',
        statsHeading: '逃生战绩档案',
        statsEscapes: '成功升井',
        statsRuns: '下井次数',
        statsBestTime: '最快逃生',
        statsReturns: '累计点数',
        statsDistractions: '诱饵牵制',
        statsDeaths: '信号丢失',
        statsResetBtn: '清空记录',
        statsNone: '--:--',
        pauseEyebrow: '扫描仪待机',
        pauseTitle: '已暂停',
        resumeBtn: '继续勘测',
        abandonBtn: '放弃本次任务',
        skipIntroBtn: '跳过（空格或点击）',
        putAwayBtn: '收起记录',
        putAwayClickBtn: '收起记录（E 或点击）',
        rotateTitle: '请将手机横屏',
        rotateBody: '激光雷达视野较宽，横屏后将继续运行。',
        playUprightBtn: '仍要竖屏游玩',
        watchBtn: '观察队友视角',
        retryBtn: '从上一检查点继续',
        startOverBtn: '重新开始',
        leaveDescentBtn: '离开本次联机',
        endDescentBtn: '为所有人结束任务',
        ascentEyebrow: '2号升降梯 · 距地面 212 米',
        ascentTitle: '成功升井',
        goBackDownBtn: '再次下井',
        goUnchartedBtn: '前往未知附井',
        fatalTitle: '扫描仪无法启动',
        fatalBody: '本游戏需要 WebGL 2。请使用支持硬件加速的现代浏览器打开。',
        mapHeader: '点云平面图 · 正北朝上',
        mapCloseBtn: '关闭地图',
        legendYou: '当前位置',
        legendUseful: '已发现（当前可用）',
        legendLater: '已发现（暂不可用）',
        legendDoors: '门禁',
        legendScannedOnly: '仅绘制激光雷达扫描到的区域。',
        customEyebrow: '威胁等级',
        customTitle: '自定义规则',
        customIntro: '自由调整各项参数。不会改变站区地形结构：相同种子在任何威胁等级下均生成相同站区。',
        customStartFrom: '基于预设',
        customDone: '完成',
        webglLostText: 'WebGL 上下文丢失 —— 已暂停扫描并等待 GPU 自动恢复…',
        stationClassicDesc: '按原图纸建造的经典附井，每次结构固定。',
        stationGeneratedDesc: '无档案图纸。每次下井地形各异；输入相同种子可复现同一座站区。',
        diffDescSurvey: '没有任何猎手追击。自由测绘站区并阅读前任勘测队留下的记录。',
        diffDescStandard: '盲眼猎手只凭听觉追踪：奔跑、全向扫描与开门声都会引来它。激光束能减速但也激怒它。',
        diffDescNightmare: '移动更快、听觉更敏锐、苏醒更早，扫描仪也更容易过热。',
        dispatchSpeaker: '地面调度中心',
        endingTimeBelow: '井下用时',
        endingReturns: '本次回波点数',
        endingDistance: '步行距离',
        endingSignalLosses: '信号丢失次数',
        endingThreat: '威胁等级',
        endingCustom: '自定义参数',
        endingStation: '站区',
        endingWorkOrder: '任务工单',
        endingBuild: '版本构建',
        endingBestTime: '本站最佳',
        endingCareerEscapes: '历史逃生次数',
        endingCareerBest: '历史最快逃生',
        endingDecoysUsed: '投放诱饵数',
        endingDistractions: '成功引开猎手',
        endingNewBest: '新纪录'
      },
      hud: {
        workOrder: '工单 4471-B',
        spools: '磁带卷',
        loaded: '已上传',
        mainsOn: '主电源已通',
        mainsOff: '主电源断开',
        noKeycard: '无门禁卡',
        keycard: '门禁卡',
        keycards: '门禁卡',
        carrying: '光束携物：',
        empty: '空槽',
        decoyChip: '声学诱饵 [G]',
        range: '测距',
        flight: '飞行时间',
        returns: '回波点数',
        heading: '航向角',
        noReturn: '无回波',
        heat: '发射器温度',
        vitals: '生命体征',
        stamina: '体力',
        interference: '电磁干扰',
        agitation: '狂躁度',
        perf: '性能',
        stanceVentMove: '通风管中 · 响亮',
        stanceVentStill: '通风管中 · 静止',
        stanceCrouchMove: '蹲行 · 安静',
        stanceCrouchStill: '蹲伏静止 · 近乎无声',
        stanceSprint: '冲刺 · 极响',
        clickControl: '点击画面接管激光扫描仪',
        pocketIt: '[R]  收入随身袋',
        throwBar: '蓄力投掷  ',
        liftCountdown: '升降梯 ',
        watching: '正在观察',
        touchMap: '地图',
        touchPause: '暂停',
        touchCrouch: '蹲伏',
        touchRun: '奔跑',
        touchBeam: '光束',
        touchUse: '交互',
        touchSweep: '全扫',
        touchScan: '扫描',
        touchDecoy: '诱饵'
      },
      captions: {
        hollowFound: '[它发现你了]',
        hollowLost: '[它失去了你的踪迹]',
        hollowEnraged: '[激光束已经无法阻挡它]',
        hollowTurns: '[它朝光源转过头来]',
        hollowMovingOff: '[它正在远离]',
        hollowGrowl: '[低沉、沙哑的喉鸣]',
        hollowGrowlHunting: '[急促而响亮的嘶吼]',
        hollowShriek: '[它在激光束中尖啸]',
        hollowRoar: '[震耳的咆哮]',
        hollowSnarl: '[凶狠的呲牙低吼]',
        hollowKnowsScanner: '[它嗅了嗅无人扫描仪，失去兴趣]',
        hollowSniff: '[它在空气中抽动鼻息]',
        hollowTrill: '[一声短促上扬的颤鸣]',
        looterSteps: '[细碎快速的脚步声]',
        looterTakes: '[吱吱叫声：有小东西叼走了物品]',
        looterTries: '[焦躁的吱叫：它够不到]',
        looterRobbed: '[愤怒的吱叫：它想抢回去]',
        looterBites: '[咔嚓一声：有东西咬了人]',
        looterStartled: '[短促尖叫：小东西听到了动静]',
        looterMad: '[狂怒的吱叫：它想把你赶出通风管]',
        looterScared: '[一声惊叫，细碎脚步四散逃窜]',
        surveyorScans: '[干燥的滴答声，正在四处扫测]',
        surveyorSees: '[滴答声加快：它的探照灯锁定了你]',
        surveyorLoses: '[滴答声放缓：它跟丢了你]',
        surveyorDrawn: '[滴答声转向：它朝刚才被照亮的地方走来]',
        surveyorMovingOff: '[滴答声逐渐远去]',
        surveyorDazzled: '[尖锐的蜂鸣：它被强光致盲]',
        surveyorRuns: '[修长的脚步急奔而去]',
        surveyorSteps: '[修长而轻巧的脚步声]',
        hollowSteps: '[沉重的脚步声]',
        hollowStepsHunting: '[沉重而急促的追逐脚步]',
        hollowVentSteps: '[金属风管轰响：有东西钻进了通风道]',
        hollowOverhead: '[头顶上方有物体爬行]',
        hollowOverheadListens: '[头顶的爬行声戛然而止]',
        hollowOnGlass: '[什么东西踩碎了地上的玻璃]',
        hollowOnPlate: '[什么东西踩响了松动地板]',
        hatchRattle: '[天花板检修口发出颤响]',
        hatchForced: '[天花板检修口被强行顶开]',
        hatchBurst: '[天花板检修口被猛然撞破]',
        doorPounded: '[它正在撞门]',
        doorPoundedAgain: '[它又在猛砸门扇]',
        doorPoundedLast: '[撞击加剧：这扇门撑不住了]',
        doorBreaks: '[门被彻底撞碎]',
        doorOpens: '[一扇门滑开了]',
        doorCloses: '[一扇门关闭了]',
        stillShifts: '[有东西在暗处挪动了位置]',
        phantomBreath: '[你身后传来一声呼吸]',
        ambientDrips: '[水滴声]',
        ambientPipe: '[金属管道发出呻吟]',
        ambientMetal: '[金属结构热胀冷缩的轻响]',
        ambientKnocks: '[深处传来叩击声]',
        salvageBayPing: '[回收舱发出提示音]',
        fuelPour: '[燃料咕咚注入油箱]',
        liftBell: '[升降梯铃声响起]',
        liftButtonPressed: '[升降梯门外传来按键声]',
        ownGlass: '[你的靴底踩碎了玻璃]',
        ownPlate: '[脚下的铁板哐当一响]',
        hollowFling: '[黑暗中有重物被猛力掷出]',
        ownObjectShatter: '[玻璃在你脚边摔得粉碎]',
        objectShatter: '[远处传来玻璃碎裂声]',
        ownObjectBreak: '[你脚边的物体摔碎了]',
        objectBreak: '[有物体碎裂的声音]',
        ownObjectKicked: '[你踢飞了脚边的某样东西]',
        intercomShriek: '[广播喇叭集体爆出刺耳啸叫]',
        intercomVoice: '[广播里传来失真干瘪的人声]',
        intercomHiss: '[广播喇叭嘶嘶作响：对讲机已开启]',
        intercomOff: '[喇叭咔哒一响：对讲机关闭]',
        tripodPulse: '[滴答与闪光：架设的扫描仪仍在工作]',
        scanGrenade: '[高频啸声上升，随之强光爆裂]',
        hollowStunned: '[它在强光中僵直不动]',
        ownObjectKnock: '[手中物体撞上了障碍]',
        ownObjectCrash: '[重重撞击！声音传得很远]',
        objectKnock: '[有物体被撞倒了]',
        objectCrash: '[有什么东西哗啦散落一地]',
        heartbeat: '[你的心跳剧烈加速]',
        decoyPing: '[清脆的声学诱饵脉冲信标]',
        hollowDistracted: '[它放弃追踪并转向诱饵声源]',
        dirRightHere: '近在咫尺',
        dirClose: '很近',
        dirNear: '较近',
        dirFar: '较远'
      },
      objectives: {
        leaveLift: '走出升降梯轿厢。',
        findGenerator: '恢复主电源。2 号发电机位于 B 泵房旁。',
        collectSpools: '找回 2 号勘测队遗留的 3 卷测绘磁带。',
        collectSpoolsOfMany: '找回 2 号勘测队遗留的 {total} 卷测绘磁带。',
        returnToLift: '返回升降梯大厅，在终端上传磁带数据。',
        returnToLiftWithManifest: '工单已完成。返回升降梯大厅并在终端呼叫升降梯。',
        findFuel: '2 号发电机燃油耗尽。在本层寻找备用油桶。',
        bringFuel: '用光束将油桶运往 B 泵房旁的 2 号发电机并加注燃油。',
        startGeneratorFuelled: '油箱已满。启动 2 号发电机。',
        collectCores: '调度中心同时需要带回岩芯样本。',
        startGenerators: '升降梯绞车需要全部发电机运行：当前 {running}/{total}。已标注在地图上。',
        fuelForGenerator: '你正携带油桶。其中一台发电机油箱为空，将其靠近即可加注。',
        closeBreaker: '升降梯未响应。请闭合绞车断路器（已在地图标注）。',
        surviveLift: '升降梯正在下行。在它抵达前保持存活。',
        boardLift: '进入升降梯轿厢。',
        surviveWinch: '绞车正在收紧钢索。坚持到就绪。',
        boardLiftTogether: '绞车已就绪。全员进入升降梯。'
      },
      radio: {
        leftLift: '轿厢空载时会自动返回地面。本层主电源已断开。找到 B 泵房旁的 2 号发电机并启动它。',
        firstSpool: '收到第一卷。2 号队记录还有两卷：一卷在校准室，另一卷在深井边。',
        firstSpoolOfMany: '收到第一卷。2 号队留下了更多磁带，校准室和深井边各有线索，其余散落在各区。',
        generatorStarted: '地面监测到负载上升。电动门禁现在应当可以响应了。',
        generatorFollowUp: '奇怪……深井区的动作传感器刚刚触发了。可能是恢复供电导致的误报。',
        shaftSensorTripped: '奇怪，深井区的动作传感器触发了，但你并不在那里。尽量压低声音。',
        shaftSensorTrippedAgain: '深井传感器再次报警……不止一个东西。现在井下有两个存在。',
        keycardTaken: '那张门禁卡能打开深区锁闭门。9 号竖井就在其中一扇门后。',
        lowerKeycardTaken: '这张卡能打开部分区域，但还通不到 9 号竖井。更深处还有一张高权限卡。',
        secondSpool: '第二卷拿到了。不要在那个房间久留。',
        stillsWake: '不要在那个房间久留。',
        generatorNoFuel: '监测显示日用油箱为空。本层某处应该有燃油桶，把它带到发电机旁加注。',
        generatorsWanted: '单台机组带不动绞车。本层还有其他发电机，呼叫升降梯前必须全部启动。我已在地图标出位置，它们动静不小。',
        salvageWanted: '这是回收部门的工单。井下有几处封闭回收舱，把值钱设备塞进去它就会自动封存。终端会统计总额。',
        badgesWanted: '人事部要求收回 2 号勘测队的工牌。它们散落在各处的遗物堆里，找到全部后在终端清点。',
        valvesWanted: '工单加了一项：上井前必须关闭本层所有隔离阀。位置已标注在地图上，老阀门转动时会很响。',
        coresWanted: '实验室还要 2 号队采集的灰色岩芯样本管。请全部带回终端。',
        winchBreakerOpen: '数据上传完成，但轿厢没有反应——绞车断路器跳闸了。我已在地图标注电箱位置，去合上它。',
        breakerClosed: '断路器已合闸，轿厢正在下行，四十秒抵达。赶回大厅。',
        doorBroken: '面板上有一扇门失去信号了……那些门原本按抗竖井塌方标准设计。别再指望剩下的门能挡住它。',
        allSpools: '全部磁带已找齐。立刻返回升降梯大厅上传数据。',
        uploadStarted: '上传已接收，轿厢正在下行，四十秒后到达。机器运转声非常响，小心隐蔽。',
        liftArrived: '轿厢已到达本层！快进去！',
        leftLiftCarStays: '本次轿厢留在本层待命，门内外都有开关按钮。主电源已断开，先去 B 泵房旁启动 2 号发电机。',
        uploadStartedCarStays: '上传已接收。绞车需要四十秒预紧，噪声很大，坚持住。',
        breakerClosedCarStays: '断路器已合闸，绞车还要四十秒。退回轿厢附近。',
        liftArrivedCarStays: '绞车已就绪。全员进入轿厢。',
        uploadStartedCarStaysReady: '上传已接收，绞车已就绪。全员进入轿厢。',
        breakerClosedCarStaysReady: '断路器已合闸，绞车就绪。全员登梯。',
        uploadStartedCarWaiting: '上传已接收。轿厢一直停在本层，门已打开，快进去。',
        breakerClosedCarWaiting: '断路器已合闸，轿厢就在本层，门正开启，快回大厅。'
      },
      logs: {
        spoolBlank: {
          heading: '未标记的勘测磁带',
          source: '2 号勘测队 · 无日志',
          paragraphs: [
            '磁带轮转动着，计数器走过数字。磁头里只有空白底噪的沙沙声。',
            '但它依然在回收清单上。'
          ]
        },
        spool1: {
          heading: '勘测磁带 1 / 3',
          source: '2 号队 · 领队 A. Ripley · 第 1 天',
          paragraphs: [
            '各层照明全毁，我们照例摸黑扫描。',
            'Tomas 扫了两次主走廊。第一遍东门旁有个直立点云簇，高约 1.9 米，几百个回波；第二遍就消失了。',
            '我们把它登记成「移动物体伪影」。但那个标签是给走过激光束的人留的——可我们三个人当时全站在三脚架后面。'
          ]
        },
        spool2: {
          heading: '勘测磁带 2 / 3',
          source: '2 号队 · A. Ripley · 第 3 天',
          paragraphs: [
            '只有当没有任何光束扫到它们时，它们才会移动。',
            '我把光束调成广角，倒退着横扫每一具模型退到门口，它们就一动不动地站在原地。',
            'Tomas 关掉扫描仪想省电。我只找回了他的扫描仪。'
          ]
        },
        spool3: {
          heading: '勘测磁带 3 / 3',
          source: '2 号队 · A. Ripley · 第 4 天',
          paragraphs: [
            '我们把三脚架架在 9 号竖井口收尾。激光在四十米深处就断了——那不是井底，脉冲发射出去后就再也没有回来。',
            '最后一轮扫描时，量程尽头有个东西正贴在井壁上，顺着光束往上看。',
            '我把磁带留在下支队伍能找到的地方。如果你看到了这些：它是顺着我们的光爬上来的。准备好撤离前千万别叫升降梯，那机器太响了。'
          ]
        },
        noteSecurity: {
          heading: '值班交接条',
          source: '安保 H. Marlow · 1987 年 11 月 14 日',
          paragraphs: [
            '夜班泵房员工又报告 9 号竖井传来敲击声。我告诉他们那是地下水位波动。',
            '上面要求深区门禁全部上锁。行，门禁卡放在{keycardRoom}，由 Vance 博士保管。',
            '他们还要求把 C4 室里的校准人偶用布罩起来。我没多问为什么。'
          ]
        },
        noteLocker: {
          heading: '贴在储物柜内侧的字条',
          source: '2 号队 · N. Taylor',
          paragraphs: [
            'Dag，如果你比我先看到这张条：',
            '我在泵房听到赤脚踩水的慢脚步声。我立刻关掉扫描仪屏住呼吸站着，它贴着我身边走了过去。',
            '它看不见我们，我现在很确定。它靠听觉捕猎。走路，千万别跑。它靠近时就蹲下，完全静止。'
          ]
        },
        noteLab: {
          heading: '实验台笔记',
          source: '2 号队 · A. Ripley',
          paragraphs: [
            '激光束对它有某种抑制效果。我在实验室门口用光束扫住它时，它几乎动弹不得，像在焦油里跋涉。',
            '但随后它把整个身体转向了发射器方向。大概撑了四秒，它就挣脱了减速。',
            '光能拖住它，光也会暴露你的精确坐标。非必要别长时间照它。'
          ]
        },
        noteArchive: {
          heading: '库存核查单',
          source: '2 号队 · C. Foster',
          paragraphs: [
            'C4 储藏室账面登记有 9 具校准人偶。',
            '周一的点云里是 9 个。周三也是 9 个，但站位全变了。期间没人进过那间屋。',
            '今天我复核了两遍扫描结果。一共 11 个。'
          ]
        }
      },
      death: {
        hollowTitle: '信号丢失',
        hollowLine1: '扫描仪 4471-B 停止回传数据。',
        hollowLine2: '最后一帧：单个回波目标，距离 0.4 米。',
        stillLine2: 'C4 校准室最新清点：十二具。',
        surveyorLine2: '最后一帧：出现未登记的第二台扫描仪信号。',
        oneLife: '单命模式。本次下井已结束。',
        leftBehind: '升降梯已先一步升井。无人带回你的扫描仪，本次任务结束了。',
        descentLost: '无人幸存以带回同伴的扫描仪。本次下井覆没。',
        fallenLit: '你的扫描仪留在倒下的地方，仍在闪烁。若队友将它带回轿厢，你就能重启归队。',
        untilThen: '在此之前，你可以透过他们的扫描仪观察井下。'
      },
      messages: {
        colourMode: '雷达色板：{name}',
        qualityMode: '点云预算：{name}',
        tooHotSweep: '发射器温度过高，无法执行全向扫描。',
        overheated: '扫描仪过热！正在冷却。',
        scanPromptDesktop: '按住鼠标左键（或空格键）发射激光绘制黑暗。',
        scanPromptTouch: '按住「扫描」并拖动屏幕以绘制点云。',
        ventHintDesktop: '前方是通风口。按住 C 蹲下钻入——里面回声很大。',
        ventHintTouch: '前方是通风口。按住「蹲伏」钻入——里面回声很大。',
        decoyDeployed: '已投放声学诱饵（剩余 {left} 发）。',
        decoyEmpty: '声学诱饵已耗尽。',
        decoyDistracted: '诱饵发信成功——猎手已被引开！',
        statsReset: '逃生战绩档案已清空。',
        diagnosticsReady: '本地诊断：{summary}',
        checkpointRestored: '已从上一检查点重启扫描仪。',
        langSwitched: '语言已切换：中文'
      },
      workOrders: {
        surveyLabel: '勘测',
        surveyBlurb: '找回 2 号勘测队遗留的磁带卷。深处磁带在门禁卡之后。',
        recoveryLabel: '回收',
        recoveryBlurb: '找回 2 号队成员的工牌与采集的岩芯样本。',
        salvageLabel: '抢救物资',
        salvageBlurb: '搜罗井下高价值设备并封存入指定回收舱。',
        restartLabel: '重启设施',
        restartBlurb: '启动全部备用发电机并关闭管道隔离阀。'
      },
      locations: {
        random: '随机地貌',
        annex: '地下泵站附井',
        mine: '废弃矿井',
        cave: '天然溶洞工程'
      },
      zones: {
        'UNSURVEYED': '未勘测区域',
        'LIFT CAR': '升降梯轿厢',
        'LIFT LOBBY': '升降梯大厅',
        'MAIN CORRIDOR A': 'A 主走廊',
        'SECURITY OFFICE': '安保室',
        'LOCKER ROOM': '更衣室',
        'MESS ROOM': '值班休息室',
        'STORE CLOSET': '杂物储藏间',
        'ARCHIVE ACCESS': '档案通道',
        'PUMP HALL VESTIBULE': '泵房前厅',
        'PUMP HALL B': 'B 泵房',
        'GENERATOR ROOM': '发电机房',
        'CONTROL ROOM': '主控室',
        'WEST SERVICE PASSAGE': '西侧检修通道',
        'ARCHIVE': '档案室',
        'LABORATORY': '实验室',
        'COLD ROOM': '低温室',
        'CALIBRATION STORE C4': 'C4 校准室',
        'DEEP CORRIDOR': '深区走廊',
        'SHAFT 9': '9 号竖井'
      }
    }
  };

  function resolveLang(lang) {
    return lang === 'zh' ? 'zh' : 'en';
  }

  function t(lang, section, key, params) {
    var l = resolveLang(lang);
    var dict = I18N[l] && I18N[l][section];
    var fallback = I18N.en && I18N.en[section];
    var val = dict && dict[key] !== undefined ? dict[key] : (fallback ? fallback[key] : key);
    if (typeof val === 'string' && params && typeof params === 'object') {
      for (var p in params) {
        if (Object.prototype.hasOwnProperty.call(params, p)) {
          val = val.split('{' + p + '}').join(String(params[p]));
        }
      }
    }
    return val;
  }

  function translateZone(lang, zoneName) {
    var l = resolveLang(lang);
    if (l === 'en' || !zoneName) return zoneName || '';
    if (I18N.zh.zones[zoneName]) return I18N.zh.zones[zoneName];
    return zoneName
      .replace(/^CORRIDOR\b/, '走廊')
      .replace(/^DRIFT\b/, '矿道')
      .replace(/^PASSAGE\b/, '溶洞通道')
      .replace(/^SHIFT OFFICE$/, '值班室')
      .replace(/^CRIB ROOM$/, '工棚休息室')
      .replace(/^TOOL STORE$/, '工具库')
      .replace(/^FITTING SHOP$/, '机修间')
      .replace(/^FIRST AID STATION$/, '急救站')
      .replace(/^LAMP ROOM$/, '矿灯室');
  }

  return {
    STORAGE_KEYS: STORAGE_KEYS,
    PALETTES: PALETTES,
    QUALITY_CONFIGS: QUALITY_CONFIGS,
    DECOY_DEFAULTS: DECOY_DEFAULTS,
    I18N: I18N,
    clampFinite: clampFinite,
    safeJsonParse: safeJsonParse,
    safeGetStorageItem: safeGetStorageItem,
    safeSetStorageItem: safeSetStorageItem,
    normalizePaletteIndex: normalizePaletteIndex,
    getPaletteInfo: getPaletteInfo,
    getQualityConfig: getQualityConfig,
    createQualityGovernor: createQualityGovernor,
    computeRingBufferDrawRanges: computeRingBufferDrawRanges,
    createDecoyState: createDecoyState,
    resetDecoyState: resetDecoyState,
    deployDecoy: deployDecoy,
    stepDecoys: stepDecoys,
    evaluateHollowDecoyDistraction: evaluateHollowDecoyDistraction,
    createDefaultStats: createDefaultStats,
    sanitizeStats: sanitizeStats,
    loadStats: loadStats,
    saveStats: saveStats,
    recordRunStart: recordRunStart,
    recordRunDeath: recordRunDeath,
    recordRunEscape: recordRunEscape,
    resetStats: resetStats,
    formatDuration: formatDuration,
    resolveLang: resolveLang,
    t: t,
    translateZone: translateZone
  };
});
