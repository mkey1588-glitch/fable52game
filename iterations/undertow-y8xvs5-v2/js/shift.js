/* Undertow V3 — Storm Shift endless mode, Daily Storm Seed, & 5 dynamic harbour hazards. */
(() => {
  'use strict';

  const EVENT_TYPES = ['fog', 'blackout_buoys', 'twin_drift', 'fire_box', 'cross_current'];

  function randRange(ctx, a, b) {
    return a + ctx.shiftRng() * (b - a);
  }

  function nextQueuedEvent(ctx) {
    const S = ctx.S;
    if (!S.eventQueue.length) {
      const pool = EVENT_TYPES.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = (ctx.shiftRng() * (i + 1)) | 0;
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      S.eventQueue = pool;
    }
    return S.eventQueue.shift();
  }

  function startShift(ctx, opts = {}) {
    const { S, W, resetWorld, clearDeck, placeTug, setChapterLabel, card, setObjective, say, setState, I18N, UTDaily } = ctx;
    resetWorld();
    clearDeck();
    S.mode = 'shift';
    S.ch = -1;
    S.daily = !!opts.daily;
    S.dailyDate = UTDaily.todayKey();
    ctx.shiftRng = S.daily
      ? UTDaily.createRng(UTDaily.hashSeed('undertow-v3-' + S.dailyDate))
      : Math.random;
    S.score = 0; S.lives = 3; S.shiftT = 0; S.spawnT = 4; S.ferryT = 100; S.storm = 0.45;
    S.nextEventT = 20; S.eventQueue = []; S.eventsSurvived = 0; S.snaps = 0;
    S.currentX = 0; S.currentZ = 0; S.targetCurX = 0; S.targetCurZ = 0;
    placeTug(W.berth.x - 1.8, W.berth.z, 0);
    setChapterLabel(S.daily ? I18N.t('dailyShiftLabel', { d: S.dailyDate }) : I18N.t('shiftLabel'));
    card('', S.daily ? I18N.t('dailyShift') : I18N.t('shift'));
    for (let i = 0; i < 3; i++) spawnRandomBox(ctx);
    setObjective('objShift', { n: 0 }, 'objShiftLives', { n: 3 });
    say('HARBOUR', I18N.LINES.shiftIntro);
    setState('play');
  }

  function spawnRandomBox(ctx) {
    const { S, W, spawnBox } = ctx;
    const x = randRange(ctx, 120, 250);
    const z = randRange(ctx, -90, 150);
    spawnBox({
      x, z,
      sink: 1 / randRange(ctx, 130, 200) * (1 + S.shiftT / 600),
      lane: z > W.lane.z0 && z < W.lane.z1
    });
  }

  function triggerShiftEvent(ctx, forcedType) {
    const { S, W, spawnBox, addChain, snd, flash, say, I18N, axes } = ctx;
    if (S.mode !== 'shift') return null;
    const type = EVENT_TYPES.includes(forcedType) ? forcedType : nextQueuedEvent(ctx);

    if (S.shiftEvent) {
      if (S.shiftEvent.type === 'blackout_buoys') S.buoysDark = false;
      if (S.shiftEvent.type === 'cross_current') { S.targetCurX = 0; S.targetCurZ = 0; }
    }

    if (type === 'fog') {
      S.shiftEvent = { type: 'fog', duration: 26, timeLeft: 26, titleKey: 'evFogTitle', subKey: 'evFogSub' };
      snd('fogHorn'); snd('gust'); flash('ut-warn');
      say('HARBOUR', I18N.LINES.evFogStart);
    } else if (type === 'blackout_buoys') {
      S.shiftEvent = { type: 'blackout_buoys', duration: 24, timeLeft: 24, titleKey: 'evBuoysTitle', subKey: 'evBuoysSub' };
      S.buoysDark = true; S.buoyFlickerT = 1.6;
      snd('relayTrip', false); snd('shipGroan'); flash('ut-warn');
      say('HARBOUR', I18N.LINES.evBuoysStart);
    } else if (type === 'twin_drift') {
      S.shiftEvent = { type: 'twin_drift', duration: 30, timeLeft: 30, titleKey: 'evTwinTitle', subKey: 'evTwinSub' };
      const cx = ctx.shiftRng() < 0.5 ? randRange(ctx, 135, 162) : randRange(ctx, 205, 240);
      const cz = ctx.shiftRng() < 0.5 ? randRange(ctx, 65, 125) : randRange(ctx, 10, 62);
      const a = randRange(ctx, -0.6, 0.6);
      // Match axes(a): local X axis is (cos a, -sin a)
      const [ux, uxz] = axes({ a });
      const offset = 3.9;
      const boxA = spawnBox({
        x: cx - ux * offset, z: cz - uxz * offset, a,
        size: 20, color: 'orange', vx: -0.75, vz: -0.25, chained: true,
        sink: 1 / 195, lane: cz > W.lane.z0 && cz < W.lane.z1
      });
      const boxB = spawnBox({
        x: cx + ux * offset, z: cz + uxz * offset, a: a + randRange(ctx, -0.22, 0.22),
        size: 20, color: 'yellow', vx: -0.75, vz: -0.25, chained: true,
        sink: 1 / 195, lane: cz > W.lane.z0 && cz < W.lane.z1
      });
      addChain(boxA, boxB, 4.2);
      snd('shipGroan'); snd('thud', 0.6); flash('ut-warn');
      say('HARBOUR', I18N.LINES.evTwinStart);
    } else if (type === 'fire_box') {
      S.shiftEvent = { type: 'fire_box', duration: 28, timeLeft: 28, titleKey: 'evFireTitle', subKey: 'evFireSub' };
      const x = randRange(ctx, 118, 168), z = randRange(ctx, 16, 115);
      const fb = spawnBox({
        x, z, size: 20, color: 'red', fire: 1.0,
        sink: 1 / 145, lane: z > W.lane.z0 && z < W.lane.z1
      });
      S.fireBox = fb;
      snd('shipGroan'); flash('ut-warn');
      say('HARBOUR', I18N.LINES.evFireStart);
    } else if (type === 'cross_current') {
      S.shiftEvent = { type: 'cross_current', duration: 22, timeLeft: 22, titleKey: 'evCurrentTitle', subKey: 'evCurrentSub' };
      const ang = randRange(ctx, -Math.PI, Math.PI);
      const mag = 2.6;
      S.targetCurX = Math.sin(ang) * mag;
      S.targetCurZ = Math.cos(ang) * mag;
      snd('gust'); flash('ut-warn');
      say('HARBOUR', I18N.LINES.evCurrentStart);
    }
    return S.shiftEvent;
  }

  function onChainSevered(ctx) {
    const S = ctx.S;
    if (S.shiftEvent && S.shiftEvent.type === 'twin_drift' && ctx.chains.length === 0) {
      S.eventsSurvived++;
      S.shiftEvent = null;
      S.nextEventT = randRange(ctx, 20, 30);
    }
  }

  function updateFireBoxes(ctx, dt, t) {
    const { S, T, G, tug, boxes, SEA, toWorld, clamp, snd, flash, say, setObjective, I18N } = ctx;
    const hasCannon = ctx.getVessel().specs.hasWaterCannon && S.waterCannon && S.state === 'play';
    const [fx, fz] = toWorld(tug, 0, 1);
    const dirX = fx - tug.x, dirZ = fz - tug.z;
    const tugSpd = Math.hypot(tug.vx, tug.vz);

    for (const b of boxes) {
      if (!b.alive || b.state === 'lift' || !(b.fire > 0)) continue;
      if (b.fireObj) {
        b.fireObj.visible = true;
        const pulse = 0.8 + 0.35 * Math.sin(t * 16 + b.ph);
        b.fireObj.scale.setScalar(clamp(b.fire, 0.25, 1) * pulse);
      }
      b._fxT = (b._fxT || 0) - dt;
      if (b._fxT <= 0) {
        b._fxT = 0.16;
        try {
          const pos = new T.Vector3(b.x, SEA + 2.4, b.z);
          G.fx.smoke(pos, { size: 0.9 + b.fire, life: 1.6, rise: 2.0, color: 0x2a1810, count: 1 });
          G.fx.sparks(pos, new T.Vector3(0, 1, 0), 3);
        } catch (e) {}
      }

      if (S.state !== 'play') continue;
      const dx = b.x - tug.x, dz = b.z - tug.z;
      const d = Math.hypot(dx, dz) || 1e-3;

      let douseRate = 0;
      if (hasCannon && d < 27) {
        const dot = (dx * dirX + dz * dirZ) / d;
        if (dot > 0.72) douseRate = 0.55;
      } else if (d < 11.5 && tugSpd > 2.2) {
        douseRate = 0.2;
      }

      if (douseRate > 0) {
        b.fire = Math.max(0, b.fire - dt * douseRate);
        b._steamT = (b._steamT || 0) - dt;
        if (b._steamT <= 0) {
          b._steamT = 0.12;
          try {
            G.fx.splash(new T.Vector3(b.x, SEA + 1.5, b.z), 0.9);
          } catch (e) {}
        }
        if (b.fire <= 0) {
          b.fire = 0;
          if (b.fireObj) b.fireObj.visible = false;
          b.sink = 1 / 240;
          S.score += 2;
          S.hull = Math.min(100, S.hull + 15);
          snd('success'); flash('ut-good');
          say('HARBOUR', I18N.LINES.evFireOut);
          setObjective('objShift', { n: S.score }, 'objShiftLives', { n: S.lives });
          if (S.shiftEvent && S.shiftEvent.type === 'fire_box') {
            S.eventsSurvived++;
            S.shiftEvent = null;
            S.nextEventT = randRange(ctx, 20, 30);
          }
        }
      }
    }
  }

  function updateShiftEvents(ctx, dt) {
    const { S, scene, G, BASE_FOG_DENSITY, BASE_FOG_RGB, DENSE_FOG_RGB, baseVolAmbient, lerp, damp, clamp, snd, say, I18N } = ctx;
    if (S.buoyFlickerT > 0) S.buoyFlickerT = Math.max(0, S.buoyFlickerT - dt);
    if (S.hornPulseT > 0) S.hornPulseT = Math.max(0, S.hornPulseT - dt);

    if (!S.shiftEvent) {
      S.nextEventT -= dt;
      if (S.nextEventT <= 0 && S.state === 'play') triggerShiftEvent(ctx);
    } else {
      const ev = S.shiftEvent;
      ev.timeLeft -= dt;
      if (ev.timeLeft <= 0) {
        S.eventsSurvived++;
        if (ev.type === 'fog') {
          say('HARBOUR', I18N.LINES.evFogEnd);
        } else if (ev.type === 'blackout_buoys') {
          S.buoysDark = false;
          snd('relayTrip', true);
          say('HARBOUR', I18N.LINES.evBuoysEnd);
        } else if (ev.type === 'cross_current') {
          S.targetCurX = 0; S.targetCurZ = 0;
          say('HARBOUR', I18N.LINES.evCurrentEnd);
        }
        S.shiftEvent = null;
        S.nextEventT = randRange(ctx, 20, 30);
      }
    }

    S.currentX = damp(S.currentX || 0, S.targetCurX || 0, 1.4, dt);
    S.currentZ = damp(S.currentZ || 0, S.targetCurZ || 0, 1.4, dt);

    const wantFog = (S.shiftEvent && S.shiftEvent.type === 'fog')
      ? (S.shiftEvent.timeLeft < 3.5 ? clamp(S.shiftEvent.timeLeft / 3.5, 0, 1) : 1)
      : 0;
    S.fogIntensity = damp(S.fogIntensity, wantFog, wantFog > S.fogIntensity ? 1.4 : 1.1, dt);
    scene.fog.density = lerp(BASE_FOG_DENSITY, 0.036, S.fogIntensity);
    scene.fog.color.setRGB(
      lerp(BASE_FOG_RGB[0], DENSE_FOG_RGB[0], S.fogIntensity),
      lerp(BASE_FOG_RGB[1], DENSE_FOG_RGB[1], S.fogIntensity),
      lerp(BASE_FOG_RGB[2], DENSE_FOG_RGB[2], S.fogIntensity)
    );
    if (G.render && G.render.tune) {
      G.render.tune.volAmbient = lerp(baseVolAmbient, 0.72, S.fogIntensity);
    }
  }

  function shiftUpdate(ctx, dt) {
    const { S, T, G, SEA, tug, ferry, ferryObj, boxes, tow, clamp, dropLine, removeBox, inside, spawnBox, syncPrev, snd, flash, say, fail, setObjective, I18N } = ctx;
    S.shiftT += dt;
    S.storm = clamp(0.45 + S.shiftT / 600, 0.45, 1);
    S.spawnT -= dt;
    const alive = boxes.filter(b => b.state !== 'lift').length;
    if (S.spawnT <= 0 && alive < 9) {
      S.spawnT = clamp(22 - S.shiftT / 30, 9, 22);
      spawnRandomBox({ S, W: ctx.W, spawnBox, shiftRng: ctx.shiftRng });
    }
    updateShiftEvents(ctx, dt);

    S.ferryT -= dt;
    S.timer = S.ferryT;
    if (S.ferryT < 20 && ferry.mode === 'hidden') {
      ferry.mode = 'inbound'; ferryObj.visible = true; ferry.ghost = true;
      ferry.x = 330; ferry.z = 103; ferry.a = -Math.PI / 2;
      syncPrev(ferry);
      snd('ferryHorn', 0.8);
      say('ALBATROSS', I18N.LINES.shiftFerryIn);
    }
    if (ferry.mode === 'inbound') {
      ferry.vx = -8; ferry.vz = 0; ferry.w = 0;
      for (const b of boxes.slice()) {
        if (b.state !== 'lift' && inside(ferry, b.x, b.z, 1.5)) {
          if (tow.b === b) dropLine();
          removeBox(b); S.lives--; snd('thud', 1); snd('ferryHorn', 0.3); flash('ut-hit');
          try {
            G.fx.splash(new T.Vector3(b.x, SEA, b.z), 3);
            G.fx.debris && G.fx.debris(new T.Vector3(b.x, SEA + 1, b.z), { mat: 'paint_red', count: 12 });
          } catch (e) {}
          say('ALBATROSS', I18N.LINES.shiftFerryHit);
          setObjective('objShift', { n: S.score }, 'objShiftLives', { n: S.lives });
          if (S.lives <= 0) { fail('failFerryHit'); return; }
        }
      }
      if (inside(ferry, tug.x, tug.z, 2)) { S.hull -= 60 * dt; S.shake = 1; }
      if (ferry.x < 40) { ferry.mode = 'hidden'; ferryObj.visible = false; S.ferryT = 120; }
    }
    setObjective('objShift', { n: S.score }, 'objShiftLives', { n: S.lives });
  }

  window.UTShift = {
    EVENT_TYPES,
    startShift,
    triggerShiftEvent,
    onChainSevered,
    updateFireBoxes,
    updateShiftEvents,
    shiftUpdate
  };
})();
