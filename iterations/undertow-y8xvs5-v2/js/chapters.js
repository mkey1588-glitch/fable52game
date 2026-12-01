/* Undertow V3 — Story chapters, isolated gate buoy lifecycle (zero leak), and Ch5 rating flow. */
(() => {
  'use strict';

  const LIST = [
    { id: 'castoff', name: 'I', title: 'Cast Off' },
    { id: 'flotsam', name: 'II', title: 'Flotsam' },
    { id: 'knock', name: 'III', title: 'Knocking' },
    { id: 'channel', name: 'IV', title: 'The Channel' },
    { id: 'lee', name: 'V', title: 'Lee Shore' }
  ];

  function disposeGateBuoys(root, gateBuoys, gates) {
    for (const gb of gateBuoys) {
      if (gb.obj) {
        root.remove(gb.obj);
        gb.obj.traverse(ch => {
          if (ch.isMesh && ch.geometry) ch.geometry.dispose();
        });
      }
    }
    gateBuoys.length = 0;
    if (gates) gates.length = 0;
  }

  function laneCount(boxes, W) {
    return boxes.filter(b =>
      b.alive && b.state !== 'lift' &&
      b.z > W.lane.z0 - 1.5 && b.z < W.lane.z1 + 1.5 &&
      b.x > W.lane.x0 - 10 && b.x < W.lane.x1 + 10
    ).length;
  }

  function setupChapter(ctx, chIndex) {
    const { S, W, ferry, ferryObj, gates, placeTug, spawnBox, addGate, setObjective, say, snd, syncPrev, ferryLights, ferrySetDynamic, I18N } = ctx;
    const id = LIST[chIndex].id;

    if (id === 'castoff') {
      placeTug(W.berth.x - 1.8, W.berth.z, 0.0);
      S.storm = 0.25;
      addGate(58, 46, Math.PI / 2 - 0.4);
      addGate(80, 26, Math.PI / 2 + 0.6);
      addGate(108, 40, Math.PI / 2 - 0.2);
      gates.forEach(g => g.objs.forEach(o => { o.visible = true; }));
      setObjective('objGates', null, 'objProgress', { cur: 0, max: 3 });
      say('HARBOUR', I18N.LINES.castoffIntro1);
      say('HARBOUR', I18N.LINES.castoffIntro2);
      return null;
    }

    if (id === 'flotsam') {
      placeTug(110, 40, Math.PI / 2);
      S.storm = 0.4;
      spawnBox({ x: 128, z: 18, size: 20 });
      spawnBox({ x: 142, z: 44, size: 40 });
      spawnBox({ x: 150, z: 6, size: 20 });
      spawnBox({ x: 160, z: 30, size: 40 });
      setObjective('objFlotsam', null, 'objProgress', { cur: 0, max: 3 });
      say('HARBOUR', I18N.LINES.flotsamIntro1);
      say('HARBOUR', I18N.LINES.flotsamIntro2);
      return () => {
        if (!S.flags.hooked) { S.flags.hooked = 1; say('HARBOUR', I18N.LINES.flotsamHooked); }
      };
    }

    if (id === 'knock') {
      placeTug(104, 34, Math.PI / 2 + 0.3);
      S.storm = 0.55;
      const spots = [[140, -24], [158, -52], [126, -60], [150, 2]];
      const k = (Math.random() * spots.length) | 0;
      spots.forEach(([x, z], i) => {
        const b = spawnBox({
          x, z, size: i === k ? 20 : (i % 2 ? 40 : 20),
          knock: i === k, fragile: i === k, sink: i === k ? 1 / 230 : 1 / 400,
          color: i === k ? 'orange' : undefined
        });
        if (i === k) S.knockId = b;
      });
      setObjective('objFindKnock', null, 'objFollowPings');
      say('HARBOUR', I18N.LINES.knockIntro1);
      say('HARBOUR', I18N.LINES.knockIntro2);
      return b => {
        if (b === S.knockId && !S.flags.found) {
          S.flags.found = 1;
          say('NICO', I18N.LINES.knockNicoFound);
          say('HARBOUR', I18N.LINES.knockFoundHarbour);
          setObjective('objMedics', null, 'objSlack');
        } else if (b !== S.knockId && !S.flags.wrong) {
          S.flags.wrong = 1;
          say('HARBOUR', I18N.LINES.knockWrong);
        }
      };
    }

    if (id === 'channel') {
      placeTug(100, 82, Math.PI / 2 + 0.4);
      S.storm = 0.7;
      const xs = [92, 128, 166, 205, 240];
      xs.forEach((x, i) => spawnBox({
        x, z: ctx.rand(W.lane.z0 + 6, W.lane.z1 - 6), lane: true,
        size: i % 2 ? 40 : 20, a: ctx.rand(-0.5, 0.5), sink: 1 / 900
      }));
      S.timer = 240;
      setObjective('objChannel', null, 'objLaneBoxes', { n: 5 });
      say('ALBATROSS', I18N.LINES.channelAlbatross1);
      say('HARBOUR', I18N.LINES.channelHarbour1);
      return null;
    }

    if (id === 'lee') {
      placeTug(196, 74, -0.2);
      S.storm = 0.9;
      ferry.mode = 'blackout'; ferryObj.visible = true; ferry.ghost = false;
      ferrySetDynamic(true);
      ferry.x = 214; ferry.z = 104; ferry.a = -Math.PI / 2 - 0.08;
      ferry.vx = -1.6; ferry.vz = 0; ferry.w = 0;
      syncPrev(ferry);
      ferryLights(false);
      S.flags.restart = 0;
      setObjective('objLee', null, 'objLeeInit');
      say('ALBATROSS', I18N.LINES.leeAlbatross);
      say('HARBOUR', I18N.LINES.leeHarbour);
      snd('shipGroan');
      return null;
    }

    return null;
  }

  function endCineFixed(ctx, dt) {
    const { S, ferry, wrapA } = ctx;
    S.endT += dt;
    const ta = -Math.PI / 2;
    ferry.a += wrapA(ta - ferry.a) * dt * 0.3;
    ferry.vx = Math.sin(ferry.a) * 3.5;
    ferry.vz = Math.cos(ferry.a) * 3.5 + (103 - ferry.z) * 0.1;
    ferry.w = 0;
    if (S.endT > 4.5 && S.state === 'cine') {
      ctx.showLeeClear();
    }
  }

  function updateChapter(ctx, dt) {
    const { S, W, tug, ferry, ferryObj, gates, boxes, EM, snd, flash, say, fail, completeStoryChapter, setObjective, syncPrev, ferrySetDynamic, toLocal, corners, clamp, I18N } = ctx;
    const id = LIST[S.ch].id;

    if (id === 'castoff') {
      for (const g of gates) {
        if (g.done) continue;
        const [lx, lz] = toLocal({ x: g.x, z: g.z, a: g.a }, tug.x, tug.z);
        if (Math.abs(lx) < 7 && Math.abs(lz) < 3) {
          g.done = true;
          g.objs.forEach(o => { o.userData.lamp.material = EM(0x30ff70, 8); });
          snd('chime'); snd('success');
        }
      }
      const n = gates.filter(g => g.done).length;
      setObjective('objGates', null, 'objProgress', { cur: n, max: 3 });
      if (n === 3 && !S.flags.done) {
        S.flags.done = 1; S.flags.doneT = S.chT;
        say('HARBOUR', I18N.LINES.castoffDone);
      }
      if (S.flags.done && S.chT - S.flags.doneT > 3.2) completeStoryChapter();
      return;
    }

    if (id === 'flotsam') {
      if (S.delivered >= 3 && !S.flags.done) {
        S.flags.done = 1; S.flags.doneT = S.chT;
        say('HARBOUR', I18N.LINES.flotsamDone);
      }
      if (S.flags.done && S.chT - S.flags.doneT > 3.5) completeStoryChapter();
      return;
    }

    if (id === 'knock') {
      if (S.flags.rescued && !S.flags.done && S.chT - S.flags.doneT > 4.2) {
        S.flags.done = 1;
        completeStoryChapter();
      }
      return;
    }

    if (id === 'channel') {
      S.timer -= dt;
      const n = laneCount(boxes, W);
      if (n === 0) setObjective('objChannel', null, 'objLaneClear');
      else if (n === 1) setObjective('objChannel', null, 'objLaneBoxOne');
      else setObjective('objChannel', null, 'objLaneBoxes', { n });

      if (S.timer < 60 && !S.flags.warn60) {
        S.flags.warn60 = 1; say('ALBATROSS', I18N.LINES.channelWarn60); snd('ferryHorn', 0.9);
      }
      if (n === 1 && !S.flags.one) { S.flags.one = 1; say('HARBOUR', I18N.LINES.channelOneLeft); }
      if (S.timer < 35 && ferry.mode === 'hidden') {
        ferry.mode = 'inbound'; ferryObj.visible = true; ferry.ghost = false;
        ferry.x = 300; ferry.z = 103; ferry.a = -Math.PI / 2;
        syncPrev(ferry);
        ferrySetDynamic(false);
      }
      if (ferry.mode === 'inbound') { ferry.vx = -5; ferry.vz = 0; ferry.w = 0; }
      if (n === 0 && !S.flags.done) {
        S.flags.done = 1; S.flags.doneT = S.chT; snd('success'); flash('ut-good');
        say('HARBOUR', I18N.LINES.channelDoneHarbour);
        say('ALBATROSS', I18N.LINES.channelDoneFerry);
      }
      if (S.flags.done && S.chT - S.flags.doneT > 3.8) { completeStoryChapter(); return; }
      if (!S.flags.done && S.timer <= 0) {
        fail('failChannel');
        snd('ferryHorn', 0.3);
      }
      return;
    }

    if (id === 'lee') {
      if (S.state === 'cine') return;
      const southEdge = Math.min(...corners(ferry).map(c => c[1]));
      const clear = southEdge - (W.bw.z1 + 4);
      S.flags.pushing = Math.max(0, (S.flags.pushing || 0) - dt * 2);
      S.flags.restart = clamp(S.flags.restart + dt / 60 * (clear > 20 ? 1.4 : 1) * (S.flags.pushing > 0 ? 1.25 : 1), 0, 1);
      setObjective('objLee', null, 'objLeeSub', {
        p: Math.round(S.flags.restart * 100),
        d: Math.max(0, Math.round(clear))
      });
      if (S.flags.restart > 0.35 && !S.flags.r1) { S.flags.r1 = 1; say('ALBATROSS', I18N.LINES.leeR1); }
      if (S.flags.restart > 0.7 && !S.flags.r2) { S.flags.r2 = 1; say('HARBOUR', I18N.LINES.leeR2); S.gustT = 0; }
      const hit = S.flags.ferryHit || (ferry.x > W.bw.x - 40 && ferry.x < W.bw.x + 40 && southEdge < W.bw.z1 + 3);
      if (hit) { fail('failBreakwater'); snd('shipGroan'); return; }
      if (S.flags.restart >= 1 && !S.flags.done) {
        S.flags.done = 1;
        completeStoryChapter();
      }
    }
  }

  window.UTChapters = {
    LIST,
    disposeGateBuoys,
    setupChapter,
    updateChapter,
    endCineFixed
  };
})();
