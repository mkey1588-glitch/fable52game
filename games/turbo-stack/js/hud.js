'use strict';
// In-race overlay: position, laps, item slot, minimap, banners.

const PLACE_COL = ['#fee761', '#c0cbdc', '#e4a672', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'];
const ICON_SCALE = { nitro: 2, oil: 1.5, ball: 2.2, rocket: 2.3, bomb: 2, shield: 2, star: 2.5, bolt: 2.7, meteor: 1.5 };

function uiPanel(ctx, x, y, w, h, fill, edge) {
  ctx.fillStyle = fill || 'rgba(16,18,34,0.74)';
  ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
  if (edge !== null) {
    ctx.fillStyle = edge || 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 2, y, w - 4, 1); ctx.fillRect(x + 2, y + h - 1, w - 4, 1);
    ctx.fillRect(x, y + 2, 1, h - 4); ctx.fillRect(x + w - 1, y + 2, 1, h - 4);
    ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + w - 2, y + 1, 1, 1); ctx.fillRect(x + 1, y + h - 2, 1, 1); ctx.fillRect(x + w - 2, y + h - 2, 1, 1);
  }
}

// Spinning sprite-stack icon, centred on (cx, cy).
function drawIcon(ctx, modelName, cx, cy, time, scale) {
  const m = getModel(modelName);
  const k = scale || ICON_SCALE[modelName] || 2, hs = 0.8, sq = 0.72;
  const upright = modelName === 'star' || modelName === 'bolt';
  const rot = upright ? Math.sin(time * 2.4) * 0.9 : time * 2;
  drawStack(ctx, m, cx, cy + (m.h * hs * k) / 2 - (upright ? 0 : 1), rot, k, { squash: upright ? 0.5 : sq, hs });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

const HUD = {
  mini: null, miniTrack: null,
  lastItem: null, itemNameT: 0,

  draw(ctx, race, time, dt) {
    const p = race.player;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    if (!p) return;
    if (this.miniTrack !== race.track) { this.mini = makeMinimap(race.track, 92); this.miniTrack = race.track; }

    if (race.state === 'intro') { this.drawIntro(ctx, race); return; }

    // ---- item slot
    uiPanel(ctx, 12, 12, 46, 46, 'rgba(16,18,34,0.78)', 'rgba(255,255,255,0.5)');
    let shown = null;
    if (p.roulette > 0) shown = ITEM_ORDER[((time * 13) | 0) % ITEM_ORDER.length];
    else if (p.item) shown = p.item.type;
    if (shown) {
      drawIcon(ctx, ITEMS[shown].model, 35, 34, time);
      if (p.item && p.item.count > 1 && p.roulette <= 0) Font.draw(ctx, 'X' + p.item.count, 55, 48, { align: 'right', color: '#fee761', outline: '#181425' });
    }
    const cur = p.roulette > 0 ? null : (p.item ? p.item.type : null);
    if (cur !== this.lastItem) { this.lastItem = cur; this.itemNameT = cur ? 2.2 : 0; }
    if (this.itemNameT > 0 && cur) {
      this.itemNameT -= dt;
      Font.draw(ctx, ITEMS[cur].name, 12, 63, { color: '#fee761', outline: '#181425' });
    }

    // ---- lap + clock
    uiPanel(ctx, VIEW_W - 122, 12, 110, 44);
    Font.draw(ctx, 'LAP', VIEW_W - 114, 21, { color: '#8b9bb4' });
    Font.draw(ctx, p.lapShown + '/' + race.laps, VIEW_W - 92, 17, { scale: 2 });
    Font.draw(ctx, fmtTime(race.time), VIEW_W - 18, 34, { align: 'right', color: '#fee761' });
    Font.draw(ctx, 'BEST ' + (isFinite(p.bestLap) ? fmtTime(p.bestLap) : "-'--\"---"), VIEW_W - 18, 44, { align: 'right', color: '#8b9bb4' });
    const lt = race.state === 'racing' ? race.time - p.lapStart : 0;
    Font.draw(ctx, fmtTime(lt).slice(2), VIEW_W - 18, 21, { align: 'right', color: '#c0cbdc' });

    // ---- running order
    const oy = 64;
    for (let i = 0; i < race.order.length; i++) {
      const k = race.order[i], y = oy + i * 10;
      if (k.isPlayer) uiPanel(ctx, VIEW_W - 72, y - 2, 60, 11, 'rgba(254,231,97,0.28)', null);
      else uiPanel(ctx, VIEW_W - 72, y - 2, 60, 11, 'rgba(16,18,34,0.5)', null);
      Font.draw(ctx, String(i + 1), VIEW_W - 68, y, { color: PLACE_COL[i], shadow: null });
      ctx.fillStyle = k.racer.ui; ctx.fillRect(VIEW_W - 59, y + 1, 5, 5);
      Font.draw(ctx, k.racer.name, VIEW_W - 51, y, { color: k.isPlayer ? '#ffffff' : '#c0cbdc', shadow: null });
      if (k.finished) Font.draw(ctx, '*', VIEW_W - 16, y, { color: '#fee761', shadow: null });
    }

    // ---- place
    const place = p.place;
    Font.draw(ctx, String(place), 14, VIEW_H - 58, { scale: 6, color: PLACE_COL[place - 1], outline: '#181425' });
    Font.draw(ctx, ordinal(place).slice(-2), 48, VIEW_H - 30, { scale: 2, color: PLACE_COL[place - 1], outline: '#181425' });

    // ---- speed + drift charge
    const bx = 84, by = VIEW_H - 26;
    uiPanel(ctx, bx, by, 104, 14);
    const ratio = clamp(Math.abs(p.speed) / (p.stats.top * 1.45), 0, 1);
    ctx.fillStyle = p.boost > 0 ? '#f77622' : p.hyper > 0 ? cssCol(hslCol(time * 2, 1, 0.6)) : '#2ce8f5';
    ctx.fillRect(bx + 3, by + 3, Math.round(98 * ratio), 8);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(bx + 3 + Math.round(98 / 1.45), by + 2, 1, 10);
    Font.draw(ctx, String(Math.round(Math.abs(p.speed) * 0.46)).padStart(3, ' ') + ' KM/H', bx, by - 11, { color: '#ffffff', outline: '#181425' });
    const pips = ['#2ce8f5', '#feae34', '#ff6ad5'];
    for (let i = 0; i < 3; i++) {
      const on = p.driftDir && p.driftLevel > i;
      ctx.fillStyle = '#181425'; ctx.fillRect(bx + 68 + i * 12, by - 12, 10, 8);
      ctx.fillStyle = on ? pips[i] : (p.driftDir ? '#3a4466' : '#262b44');
      ctx.fillRect(bx + 69 + i * 12, by - 11, 8, 6);
    }

    // ---- minimap
    const mm = this.mini, mx = VIEW_W - mm.w - 10, my = VIEW_H - mm.h - 10;
    ctx.globalAlpha = 0.92;
    ctx.drawImage(mm.canvas, mx, my);
    ctx.globalAlpha = 1;
    for (let i = race.order.length - 1; i >= 0; i--) {
      const k = race.order[i];
      const [qx, qy] = mm.map(k.x, k.y);
      const x = Math.round(mx + qx), y = Math.round(my + qy);
      if (k.isPlayer) {
        ctx.fillStyle = '#181425'; ctx.fillRect(x - 3, y - 3, 7, 7);
        ctx.fillStyle = ((time * 6) | 0) % 2 ? '#ffffff' : k.racer.ui; ctx.fillRect(x - 2, y - 2, 5, 5);
      } else {
        ctx.fillStyle = '#181425'; ctx.fillRect(x - 2, y - 2, 5, 5);
        ctx.fillStyle = k.racer.ui; ctx.fillRect(x - 1, y - 1, 3, 3);
      }
    }
    for (const e of race.ents) {
      if (e.type !== 'meteor' && e.type !== 'rocket') continue;
      const [qx, qy] = mm.map(e.x, e.y);
      ctx.fillStyle = ((time * 10) | 0) % 2 ? '#ff3b30' : '#ffffff';
      ctx.fillRect(Math.round(mx + qx) - 1, Math.round(my + qy) - 1, 3, 3);
    }

    // ---- centre stage
    if (race.state === 'countdown') {
      const n = Math.ceil(race.countdown), u = n - race.countdown;
      const swing = Math.max(0, 1 - u * 3.2);
      this.standText(ctx, 'num', String(Math.max(1, n)), VIEW_W / 2, 150, 2, -swing * swing * 2.2 + Math.sin(u * 6) * 0.05);
      Font.draw(ctx, 'HIT THE GAS JUST BEFORE GO FOR A ROCKET START', VIEW_W / 2, 66, { align: 'center', color: '#ffffff', outline: '#181425' });
    } else if (race.state === 'racing' && race.stateT < 1.1) {
      const u = race.stateT, swing = Math.max(0, 1 - u * 5);
      if (u < 0.9 || ((time * 16) | 0) % 2) this.standText(ctx, 'go', 'GO!', VIEW_W / 2, 150, 2, swing * swing * 2 + Math.sin(u * 9) * 0.08);
    }
    if (race.banner) {
      const b = race.banner, age = b.max - b.t;
      const sc = age < 0.08 ? 5 : 4;
      if (b.t > 0.3 || ((time * 16) | 0) % 2) Font.draw(ctx, b.text, VIEW_W / 2, 84, { scale: sc, align: 'center', color: b.color, outline: '#181425' });
    }
    for (let i = 0; i < race.feed.length; i++) {
      const f = race.feed[i];
      if (f.t < 0.4 && ((time * 14) | 0) % 2) continue;
      Font.draw(ctx, f.text, VIEW_W / 2, 20 + i * 12, { align: 'center', color: f.color, outline: '#181425' });
    }
    if (p.wrongWay && ((time * 5) | 0) % 2) Font.draw(ctx, 'WRONG WAY!', VIEW_W / 2, 140, { scale: 3, align: 'center', color: '#ff3b30', outline: '#181425' });
    if (!p.finished && race.state === 'racing' && race.threatTo(p) && ((time * 9) | 0) % 2) {
      uiPanel(ctx, VIEW_W / 2 - 12, VIEW_H - 62, 24, 24, '#e43b44', '#ffffff');
      Font.draw(ctx, '!', VIEW_W / 2, VIEW_H - 59, { scale: 2, align: 'center', color: '#ffffff', shadow: null });
    }
    if (race.state === 'finished') {
      const u = race.stateT;
      this.standText(ctx, 'fin', 'FINISH!', VIEW_W / 2, 132, 2, Math.max(0, 1 - u * 2.5) * -2.4 + Math.sin(u * 2.4) * 0.12);
      if (u > 0.7) {
        Font.draw(ctx, ordinal(p.place) + ' PLACE', VIEW_W / 2, 152, { scale: 3, align: 'center', color: PLACE_COL[p.place - 1], outline: '#181425' });
        Font.draw(ctx, fmtTime(p.finishTime), VIEW_W / 2, 182, { scale: 2, align: 'center', color: '#ffffff', outline: '#181425' });
      }
      if (u > 1.8 && ((time * 2) | 0) % 2) Font.draw(ctx, 'PRESS ENTER', VIEW_W / 2, 214, { align: 'center', color: '#c0cbdc', outline: '#181425' });
    }
  },

  // Extruded voxel lettering, drawn as a sprite stack facing the screen.
  stackText(ctx, style, text, cx, cy, scale, rot) {
    const m = getModel('text:' + style + ':' + text);
    drawStack(ctx, m, cx, cy + m.h * scale * 0.5, rot || 0, scale, { squash: 1, hs: 1 });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  },

  // Upright voxel lettering standing on an imaginary floor at (cx, baseY).
  standText(ctx, style, text, cx, baseY, scale, rot) {
    const m = getModel('text:' + style + ':' + text);
    const o = { squash: 0.42, hs: 1, atlas: tintedAtlas(m, '#181425') };
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 3]]) drawStack(ctx, m, cx + dx, baseY + dy, rot || 0, scale, o);
    o.atlas = null;
    drawStack(ctx, m, cx, baseY, rot || 0, scale, o);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  },

  drawIntro(ctx, race) {
    const t = race.stateT, u = clamp(t / 0.5, 0, 1), out = clamp((race.introLen - t) / 0.4, 0, 1);
    const x = lerp(-320, 0, 1 - (1 - u) * (1 - u)) + lerp(320, 0, out);
    uiPanel(ctx, x + 60, 232, 520, 66, 'rgba(16,18,34,0.82)', 'rgba(255,255,255,0.4)');
    Font.draw(ctx, race.track.name, x + VIEW_W / 2, 242, { scale: 4, align: 'center', color: '#fee761', outline: '#181425' });
    Font.draw(ctx, race.track.def.blurb, x + VIEW_W / 2, 276, { align: 'center', color: '#ffffff' });
    Font.draw(ctx, race.laps + ' LAPS  -  CPU ' + race.diff.label, x + VIEW_W / 2, 287, { align: 'center', color: '#8b9bb4' });
  },
};
