// EMBERDEEP V3 — menus (clipped scrollable Equip/Lamp/Pause), 3-pick Draft, Synergies UI, Maps, Title/Intro/End screens.
(function (root) {
  'use strict';
  const EMB = root.EMB = root.EMB || {};
  const TAU = Math.PI * 2;

  function init(cfg) {
    const ctx = cfg.ctx, W = cfg.W, H = cfg.H, FONT = cfg.FONT;
    const R = cfg.R, A = cfg.A, I18N = cfg.I18N, S = cfg.S, pressed = cfg.pressed, mouse = cfg.mouse;
    const actions = cfg.actions;
    function t(key, params) { return I18N.t(key, params); }

    // ------------------------------------------------------------ drawing primitives
    function rr(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function panel(x, y, w, h) {
      ctx.fillStyle = 'rgba(22,16,36,0.96)'; rr(x, y, w, h, 14); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,200,120,0.18)'; ctx.lineWidth = 1; rr(x + 6, y + 6, w - 12, h - 12, 10); ctx.stroke();
    }
    function wrap(text, x, y, w, lh) {
      if (!text) return y;
      let line = '', yy = y;
      if (I18N.getLang() === 'en') {
        const words = text.split(' ');
        for (let i = 0; i < words.length; i++) {
          const test = line ? line + ' ' + words[i] : words[i];
          if (ctx.measureText(test).width > w && line) { ctx.fillText(line, x, yy); line = words[i]; yy += lh; }
          else line = test;
        }
        if (line) ctx.fillText(line, x, yy);
        return yy;
      }
      for (const ch of text) {
        if (ctx.measureText(line + ch).width > w) { ctx.fillText(line, x, yy); line = ch; yy += lh; }
        else line += ch;
      }
      if (line) ctx.fillText(line, x, yy);
      return yy;
    }
    function icon(k, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
      if (k === 'sword') { ctx.rotate(-0.8); ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(20, 0); ctx.stroke(); ctx.strokeStyle = '#e0b040'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-14, -7); ctx.lineTo(-14, 7); ctx.stroke(); ctx.strokeStyle = '#6a4a2a'; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-15, 0); ctx.stroke(); }
      else if (k === 'spear') { ctx.rotate(-0.8); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(14, 0); ctx.stroke(); ctx.fillStyle = '#e8ecf4'; ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(28, 0); ctx.lineTo(12, 6); ctx.fill(); ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(8, 9); ctx.stroke(); }
      else if (k === 'hammer') { ctx.rotate(-0.8); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(12, 0); ctx.stroke(); ctx.fillStyle = '#9aa0b0'; ctx.fillRect(8, -14, 16, 28); ctx.strokeStyle = '#3a3e4a'; ctx.lineWidth = 2; ctx.strokeRect(8, -14, 16, 28); }
      else if (k === 'charm') { ctx.fillStyle = '#e8d8a8'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(14, -8); ctx.lineTo(14, 18); ctx.lineTo(-14, 18); ctx.lineTo(-14, -8); ctx.fill(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.arc(0, 4, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -30); ctx.stroke(); }
      else if (k === 'flask') { ctx.fillStyle = '#8dffb0'; ctx.beginPath(); ctx.arc(0, 6, 14, 0, TAU); ctx.fill(); ctx.fillStyle = '#d8ffe4'; ctx.fillRect(-5, -18, 10, 12); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-6, -23, 12, 6); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-5, 2, 4, 0, TAU); ctx.fill(); }
      else if (k === 'crystal') { ctx.fillStyle = '#5ad8ff'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(14, 0); ctx.lineTo(0, 20); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d6f8ff'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(6, -2); ctx.lineTo(0, 4); ctx.lineTo(-6, -2); ctx.closePath(); ctx.fill(); }
      else if (k === 'flare') { R.flame(ctx, 0, 16, 13, S.t); }
      ctx.restore();
    }
    function drawMiniTrapIcon(kind, x, y) {
      ctx.save(); ctx.translate(x, y);
      if (kind === 'barrel') {
        ctx.fillStyle = '#c9402e'; rr(-7, -9, 14, 17, 3); ctx.fill();
        ctx.fillStyle = '#2d2830'; ctx.fillRect(-7, -4, 14, 2.5); ctx.fillRect(-7, 2, 14, 2.5);
        ctx.fillStyle = '#ffcf6b'; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(3, 2); ctx.lineTo(-3, 2); ctx.closePath(); ctx.fill();
      } else if (kind === 'cart') {
        ctx.fillStyle = '#5e6478';
        ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(10, -5); ctx.lineTo(8, 5); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#ffb347'; ctx.fillRect(-4, -8, 4, 3); ctx.fillRect(1, -9, 4, 4);
        ctx.fillStyle = '#b0b4c4'; ctx.beginPath(); ctx.arc(-5, 7, 2.5, 0, TAU); ctx.arc(5, 7, 2.5, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    function synergyForCharm(cid) {
      if (!EMB.SYNERGIES) return null;
      for (const id in EMB.SYNERGIES) {
        if (EMB.SYNERGIES[id].pair.indexOf(cid) >= 0) return EMB.SYNERGIES[id];
      }
      return null;
    }

    // ------------------------------------------------------------ Clipped Scrollable Menus
    const MENU_X = 300, MENU_Y = 72, MENU_W = 680, ROW = 42, MAX_VIS_ROWS = 8;
    function menuMetrics(m) {
      const visCount = Math.min(m.items.length, MAX_VIS_ROWS);
      const listY = MENU_Y + 112;
      const listH = visCount * ROW;
      const totalH = m.items.length * ROW;
      const maxScroll = Math.max(0, totalH - listH);
      const panelH = (listY - MENU_Y) + listH + 114;
      return { listY: listY, listH: listH, totalH: totalH, maxScroll: maxScroll, panelH: panelH };
    }
    function scrollMenuBy(m, delta) {
      if (!m) return;
      const mt = menuMetrics(m);
      m.scroll = Math.max(0, Math.min(mt.maxScroll, (m.scroll || 0) + delta));
    }
    function ensureMenuVisible(m) {
      if (!m) return;
      const mt = menuMetrics(m);
      if (m.scroll === undefined) m.scroll = 0;
      const top = m.sel * ROW, bot = top + ROW;
      if (top < m.scroll) m.scroll = top;
      else if (bot > m.scroll + mt.listH) m.scroll = bot - mt.listH;
      m.scroll = Math.max(0, Math.min(mt.maxScroll, m.scroll));
    }

    function closeMenu() { S.menu = null; S.autoPaused = false; S.mode = 'play'; if (A.resume) A.resume(); }

    function openLamp() {
      const g = S.g, p = g.p;
      function build() {
        const items = [];
        for (const k of ['blade', 'cloak']) {
          const f = EMB.FORGE[k], lv = p.forge[k], max = lv >= f.cost.length, c = max ? 0 : f.cost[lv];
          items.push({
            label: t('forge.' + k + '.name') + '  ' + '◆'.repeat(lv) + '◇'.repeat(f.cost.length - lv),
            right: max ? t('menu.max') : t('menu.crystal', { n: c }),
            enabled: !max && p.cry >= c,
            desc: t('forge.' + k + '.desc') + (max ? '' : p.cry >= c ? '' : t('menu.lackCrystal')),
            act: () => { if (g.buy(k)) { actions.drain(); S.menu.items = build(); } }
          });
        }
        items.push({
          label: t('menu.equipBtn'), right: 'Tab', enabled: true,
          desc: t('menu.equipDesc', { max: g.maxCharms }),
          act: () => openEquip(true)
        });
        if (g.mode !== 'daily') {
          const lamps = EMB.LAMP_ORDER.filter(l => g.flags.lamps[l] && l !== p.lamp);
          for (const l of lamps) {
            const lp = g.lampPos(l);
            items.push({
              label: t('menu.warp', { name: I18N.lampName(l, lp.name) }), right: '', enabled: true,
              desc: t('menu.warpDesc'),
              act: () => { S.menu = null; S.mode = 'play'; g.warp(l); actions.drain(); S.pendingLamp = false; }
            });
          }
        }
        items.push({ label: t('menu.leave'), right: 'Esc', enabled: true, desc: '', act: closeMenu });
        return items;
      }
      S.menu = {
        title: t('menu.lampTitle', { name: I18N.lampName(p.lamp) }),
        sub: t('menu.lampSub'), items: build(), sel: 0, scroll: 0, kind: 'lamp'
      };
      S.mode = 'menu';
    }

    function openEquip(fromLamp) {
      const g = S.g, p = g.p; g.flags.hints.charm = 1;
      function build() {
        const items = [];
        p.weapons.forEach((w, i) => {
          items.push({
            label: (p.wi === i ? '● ' : '○ ') + I18N.weaponName(w),
            right: t('menu.weaponTag'), enabled: true, desc: I18N.weaponDesc(w),
            act: () => { if (g.selectWeapon) g.selectWeapon(i); else { p.wi = i; p.combo = 0; } S.menu.items = build(); }
          });
        });
        p.charms.forEach(c => {
          const on = p.equipped.indexOf(c) >= 0;
          const syn = synergyForCharm(c);
          const synActive = syn && g.hasSynergy(syn.id);
          let desc = I18N.charmDesc(c);
          if (syn) desc += '  ★ ' + I18N.synergyDesc(syn.id);
          if (!on && p.equipped.length >= g.maxCharms) desc += t('menu.unequipFirst');
          items.push({
            label: (on ? '■ ' : '□ ') + I18N.charmName(c),
            right: synActive ? ('★ ' + I18N.synergyName(syn.id)) : t('menu.charmTag'),
            rightCol: synActive ? syn.col : null,
            enabled: on || p.equipped.length < g.maxCharms,
            desc: desc,
            act: () => { g.toggleCharm(c); S.menu.items = build(); S.menu.sub = equipSub(); actions.save(); }
          });
        });
        if (!p.charms.length) items.push({ label: t('menu.noCharms'), right: '', enabled: false, desc: t('menu.noCharmsDesc'), act: () => { } });
        items.push({ label: t('menu.close'), right: 'Esc', enabled: true, desc: '', act: () => { if (fromLamp) openLamp(); else closeMenu(); } });
        return items;
      }
      function equipSub() {
        return t('menu.equipSub', { atk: g.atk(), hp: g.maxhp(), lvl: p.lvl, max: g.maxCharms });
      }
      S.menu = {
        title: t('menu.equipTitle'), sub: equipSub(),
        items: build(), sel: 0, scroll: 0, kind: 'equip', fromLamp: !!fromLamp,
        back: () => { if (fromLamp) openLamp(); else closeMenu(); }
      };
      S.mode = 'menu';
    }

    function openPause(auto) {
      S.autoPaused = !!auto;
      const isDaily = S.g && S.g.mode === 'daily';
      const nextTouchPref = () => {
        const order = ['auto', 'on', 'off'];
        S.touchPref = order[(order.indexOf(S.touchPref) + 1) % order.length];
        actions.updateTouchVisibility();
      };
      S.menu = {
        title: t('menu.pauseTitle'),
        sub: auto ? t('menu.pauseAutoSub') : '',
        kind: 'pause', sel: 0, scroll: 0,
        items: [
          { label: t('menu.resume'), right: 'Esc', enabled: true, desc: '', act: closeMenu },
          { label: t('menu.sfx', { v: A.sfx ? 'ON' : 'OFF' }), right: '', enabled: true, desc: '', act: () => { A.setSfx(!A.sfx); openPause(S.autoPaused); S.menu.sel = 1; } },
          { label: t('menu.bgm', { v: A.bgm ? 'ON' : 'OFF' }), right: '', enabled: true, desc: '', act: () => { A.setBgm(!A.bgm); openPause(S.autoPaused); S.menu.sel = 2; } },
          { label: t('menu.lang', { v: t('lang.self') }), right: 'U', enabled: true, desc: '', act: () => { I18N.nextLang(); openPause(S.autoPaused); S.menu.sel = 3; } },
          { label: t('menu.touch', { v: t('menu.touch.' + S.touchPref) }), right: '', enabled: true, desc: '', act: () => { nextTouchPref(); openPause(S.autoPaused); S.menu.sel = 4; } },
          {
            label: t('menu.toTitle'), right: '', enabled: true,
            desc: t(isDaily ? 'menu.toTitleDailyDesc' : 'menu.toTitleDesc'),
            act: () => { S.menu = null; S.autoPaused = false; S.mode = 'title'; S.titleSel = actions.hasSave() ? 1 : 0; if (A.resume) A.resume(); }
          }
        ]
      };
      S.mode = 'menu';
      actions.resetTouch();
    }

    function menuInput() {
      const m = S.menu; if (!m) return;
      if (m.scroll === undefined) m.scroll = 0;
      if (pressed.up) { m.sel = (m.sel + m.items.length - 1) % m.items.length; ensureMenuVisible(m); A.ev({ t: 'ui' }); }
      if (pressed.down) { m.sel = (m.sel + 1) % m.items.length; ensureMenuVisible(m); A.ev({ t: 'ui' }); }
      const mt = menuMetrics(m);
      if (mouse.moved > 0 || mouse.clicked) {
        if (mouse.x > MENU_X + 18 && mouse.x < MENU_X + MENU_W - 26 && mouse.y >= mt.listY && mouse.y <= mt.listY + mt.listH) {
          const idx = Math.floor((mouse.y - mt.listY + m.scroll) / ROW);
          if (idx >= 0 && idx < m.items.length) {
            m.sel = idx;
            if (mouse.clicked) pressed.interact = true;
          }
        }
      }
      if (pressed.interact || pressed.attack) { const it = m.items[m.sel]; if (it && it.enabled) { A.ev({ t: 'ui', ok: true }); it.act(); } else A.ev({ t: 'deny' }); }
      else if (pressed.pause || (pressed.equip && m.kind !== 'pause')) { if (m.back) m.back(); else closeMenu(); }
    }

    function drawMenu() {
      const m = S.menu, g = S.g, mt = menuMetrics(m);
      if (m.scroll === undefined) m.scroll = 0;
      m.scroll = Math.max(0, Math.min(mt.maxScroll, m.scroll));
      ctx.fillStyle = 'rgba(6,4,14,0.74)'; ctx.fillRect(0, 0, W, H);
      panel(MENU_X, MENU_Y, MENU_W, mt.panelH);
      ctx.textAlign = 'left'; ctx.fillStyle = '#ffe2a0'; ctx.font = '700 26px ' + FONT; ctx.fillText(m.title, MENU_X + 28, MENU_Y + 42);
      ctx.fillStyle = '#b8b0cc'; ctx.font = '500 14px ' + FONT; wrap(m.sub, MENU_X + 28, MENU_Y + 66, MENU_W - 56, 18);
      if (m.kind === 'lamp') { ctx.textAlign = 'right'; ctx.fillStyle = '#7ee0ff'; ctx.font = '700 20px ' + FONT; ctx.fillText('◆ ' + g.p.cry, MENU_X + MENU_W - 28, MENU_Y + 42); }
      if (m.kind === 'equip' && g) {
        const syns = g.activeSynergies();
        if (syns.length) {
          ctx.textAlign = 'right'; ctx.font = '700 13px ' + FONT;
          const badgeTxt = '★ ' + t('syn.label') + ': ' + syns.map(id => I18N.synergyName(id)).join(' · ');
          const bw = Math.min(370, Math.ceil(ctx.measureText(badgeTxt).width) + 20);
          ctx.fillStyle = 'rgba(255,190,80,0.18)'; rr(MENU_X + MENU_W - 26 - bw, MENU_Y + 18, bw, 26, 13); ctx.fill();
          ctx.strokeStyle = '#ffcf6b'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.fillStyle = '#ffe2a0'; ctx.fillText(badgeTxt, MENU_X + MENU_W - 36, MENU_Y + 35, bw - 16);
        }
      }

      const listRightPad = mt.maxScroll > 0 ? 34 : 20;
      ctx.save();
      ctx.beginPath();
      ctx.rect(MENU_X + 16, mt.listY, MENU_W - 32, mt.listH);
      ctx.clip();
      m.items.forEach((it, i) => {
        const y = mt.listY + i * ROW - m.scroll;
        if (y + ROW < mt.listY || y > mt.listY + mt.listH) return;
        const sel = i === m.sel;
        if (sel) {
          ctx.fillStyle = 'rgba(255,190,100,0.16)';
          rr(MENU_X + 20, y + 2, MENU_W - 20 - listRightPad, ROW - 4, 8); ctx.fill();
          ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.textAlign = 'left'; ctx.font = (sel ? '700 ' : '500 ') + '19px ' + FONT;
        ctx.fillStyle = it.enabled ? (sel ? '#fff4d8' : '#e0dcec') : '#6e6880';
        ctx.fillText(it.label, MENU_X + 36, y + 28, MENU_W - 210);
        ctx.textAlign = 'right'; ctx.font = (it.rightCol ? '700 ' : '500 ') + '14px ' + FONT;
        ctx.fillStyle = it.rightCol || (it.enabled ? '#9fe4ff' : '#6e6880');
        ctx.fillText(it.right || '', MENU_X + MENU_W - listRightPad - 12, y + 28);
      });
      ctx.restore();

      if (mt.maxScroll > 0) {
        const sbX = MENU_X + MENU_W - 22, sbY = mt.listY + 4, sbH = mt.listH - 8;
        ctx.fillStyle = 'rgba(255,210,140,0.12)'; rr(sbX, sbY, 6, sbH, 3); ctx.fill();
        const thumbH = Math.max(28, sbH * (mt.listH / mt.totalH));
        const thumbY = sbY + (sbH - thumbH) * (m.scroll / mt.maxScroll);
        ctx.fillStyle = '#ffb347'; rr(sbX, thumbY, 6, thumbH, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,210,140,0.65)'; ctx.font = '700 11px ' + FONT; ctx.textAlign = 'center';
        if (m.scroll > 2) ctx.fillText('▲', sbX + 3, mt.listY - 4);
        if (m.scroll < mt.maxScroll - 2) ctx.fillText('▼', sbX + 3, mt.listY + mt.listH + 12);
      }

      const sepY = mt.listY + mt.listH + 8;
      ctx.strokeStyle = 'rgba(255,200,120,0.22)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(MENU_X + 24, sepY); ctx.lineTo(MENU_X + MENU_W - 24, sepY); ctx.stroke();
      const curItem = m.items[m.sel];
      ctx.textAlign = 'left'; ctx.fillStyle = '#d8d0b8'; ctx.font = '500 14px ' + FONT;
      wrap((curItem && curItem.desc) || '', MENU_X + 28, sepY + 22, MENU_W - 56, 19);
      ctx.fillStyle = '#7e7892'; ctx.font = '500 13px ' + FONT; ctx.textAlign = 'right';
      ctx.fillText(t('menu.footer'), MENU_X + MENU_W - 24, MENU_Y + mt.panelH - 12);
    }

    // ------------------------------------------------------------ 3-pick build draft UI
    function draftCardInfo(c, g) {
      if (c.kind === 'weapon') return { tag: t('draft.kind.weapon'), tagCol: '#9fe4ff', name: I18N.weaponName(c.ref), desc: I18N.weaponDesc(c.ref), icon: c.ref, synBadge: null };
      if (c.kind === 'charm') {
        const syn = synergyForCharm(c.ref);
        let synBadge = null;
        if (syn && g) {
          const other = syn.pair.find(x => x !== c.ref);
          if (other && g.p.charms.indexOf(other) >= 0) synBadge = { text: '★ ' + I18N.synergyName(syn.id), col: syn.col };
        }
        return { tag: t('draft.kind.charm'), tagCol: '#ffb347', name: I18N.charmName(c.ref), desc: I18N.charmDesc(c.ref), icon: 'charm', synBadge: synBadge };
      }
      return { tag: t('draft.kind.boon'), tagCol: '#8dffb0', name: t('boon.' + c.ref + '.name'), desc: t('boon.' + c.ref + '.desc'), icon: EMB.BOONS[c.ref].icon, synBadge: null };
    }
    const DRAFT_W = 304, DRAFT_H = 344, DRAFT_GAP = 32;
    function draftRect(i, n) {
      const tot = n * DRAFT_W + (n - 1) * DRAFT_GAP;
      return { x: W / 2 - tot / 2 + i * (DRAFT_W + DRAFT_GAP), y: 194, w: DRAFT_W, h: DRAFT_H };
    }
    function draftInput() {
      const g = S.g; if (!g || !g.draft) { S.mode = 'play'; return; }
      const n = g.draft.choices.length;
      if (pressed.left || pressed.up) { S.draftSel = (S.draftSel + n - 1) % n; A.ev({ t: 'ui' }); }
      if (pressed.right || pressed.down) { S.draftSel = (S.draftSel + 1) % n; A.ev({ t: 'ui' }); }
      let pickIdx = -1;
      if (pressed.d1 && n >= 1) pickIdx = 0;
      else if (pressed.d2 && n >= 2) pickIdx = 1;
      else if (pressed.d3 && n >= 3) pickIdx = 2;
      if (mouse.moved > 0 || mouse.clicked) {
        for (let i = 0; i < n; i++) {
          const r = draftRect(i, n);
          if (mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= r.y && mouse.y <= r.y + r.h) {
            S.draftSel = i;
            if (mouse.clicked) pickIdx = i;
          }
        }
      }
      if (pressed.interact || pressed.attack || pressed.roll) pickIdx = S.draftSel;
      if (pickIdx >= 0 && g.chooseDraft(pickIdx)) { actions.drain(); S.mode = 'play'; }
    }
    function drawDraft() {
      const g = S.g; if (!g || !g.draft) return;
      const choices = g.draft.choices, n = choices.length;
      ctx.fillStyle = 'rgba(6,4,14,0.82)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe2a0'; ctx.font = '700 34px ' + FONT; ctx.fillText(t('draft.title'), W / 2, 110);
      ctx.fillStyle = '#c6bed8'; ctx.font = '500 17px ' + FONT; ctx.fillText(t('draft.sub'), W / 2, 144);
      if (g.mode === 'daily') {
        ctx.fillStyle = '#ffb347'; ctx.font = '600 15px ' + FONT;
        ctx.fillText(t('title.dailyBadge', { date: g.dailyDate, code: g.seedCode }) + '  ·  ' + I18N.mutatorName(g.mutator), W / 2, 170);
      }
      for (let i = 0; i < n; i++) {
        const r = draftRect(i, n), sel = i === S.draftSel, info = draftCardInfo(choices[i], g);
        const yOff = sel ? -8 : 0;
        panel(r.x, r.y + yOff, r.w, r.h);
        if (sel) {
          ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 3; rr(r.x, r.y + yOff, r.w, r.h, 14); ctx.stroke();
          ctx.fillStyle = 'rgba(255,195,90,0.09)'; rr(r.x + 2, r.y + yOff + 2, r.w - 4, r.h - 4, 12); ctx.fill();
        }
        ctx.fillStyle = sel ? '#ffd27a' : 'rgba(255,210,120,0.25)';
        rr(r.x + 14, r.y + yOff + 14, 28, 26, 7); ctx.fill();
        ctx.fillStyle = sel ? '#1a1020' : '#ffe2a0'; ctx.font = '700 15px ' + FONT; ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), r.x + 28, r.y + yOff + 32);
        ctx.textAlign = 'right'; ctx.fillStyle = info.tagCol; ctx.font = '700 14px ' + FONT;
        ctx.fillText(info.tag, r.x + r.w - 18, r.y + yOff + 32);
        const cx = r.x + r.w / 2, cy = r.y + yOff + 106;
        ctx.globalCompositeOperation = 'lighter';
        const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, 72);
        gr.addColorStop(0, sel ? 'rgba(255,205,110,0.5)' : 'rgba(255,180,90,0.24)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.fillRect(cx - 72, cy - 72, 144, 144);
        ctx.globalCompositeOperation = 'source-over';
        icon(info.icon, cx, cy, 1.5);
        ctx.textAlign = 'center'; ctx.fillStyle = '#fff4d8'; ctx.font = '700 22px ' + FONT;
        ctx.fillText(info.name, cx, r.y + yOff + 190);
        ctx.textAlign = 'left'; ctx.fillStyle = '#d8d0e8'; ctx.font = '500 16px ' + FONT;
        wrap(info.desc, r.x + 24, r.y + yOff + 224, r.w - 48, 22);
        if (info.synBadge) {
          ctx.textAlign = 'center'; ctx.fillStyle = info.synBadge.col; ctx.font = '700 14px ' + FONT;
          ctx.fillText(info.synBadge.text, cx, r.y + yOff + r.h - 18);
        }
      }
      ctx.textAlign = 'center'; ctx.fillStyle = '#a8a0be'; ctx.font = '500 16px ' + FONT;
      ctx.fillText(t('draft.footer'), W / 2, 588);
    }

    // ------------------------------------------------------------ item card
    function cardInfo(it) {
      const i = it.indexOf(':'), k = i < 0 ? it : it.slice(0, i), v = it.slice(i + 1);
      if (k === 'weapon') return { kind: t('card.weaponKind'), name: I18N.weaponName(v), desc: I18N.weaponDesc(v), foot: t('card.weaponFoot'), icon: v };
      if (k === 'charm') return { kind: t('card.charmKind'), name: I18N.charmName(v), desc: I18N.charmDesc(v), foot: S.g.p.equipped.indexOf(v) >= 0 ? t('card.charmEquipped') : t('card.charmBag', { max: S.g.maxCharms }), icon: 'charm' };
      return { kind: t(k === 'flare' ? 'card.flareKind' : 'card.itemKind'), name: t('item.' + k + '.name'), desc: t('item.' + k + '.desc'), foot: k === 'flare' ? t('card.flareFoot') : '', icon: k };
    }
    function drawCard() {
      const c = cardInfo(S.cards[0]), tt = S.cardT, k = Math.min(1, tt / 0.25), e = 1 - Math.pow(1 - k, 3);
      ctx.fillStyle = 'rgba(6,4,14,' + 0.7 * e + ')'; ctx.fillRect(0, 0, W, H);
      const w = 660, h = 344, x = W / 2 - w / 2, y = H / 2 - h / 2 + (1 - e) * 30;
      ctx.globalAlpha = e; panel(x, y, w, h);
      const cx = W / 2, cy = y + 96;
      ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, 110); gr.addColorStop(0, 'rgba(255,200,110,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(cx - 110, cy - 110, 220, 220);
      ctx.strokeStyle = 'rgba(255,220,150,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = S.t * 0.5 + i * TAU / 8; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46); ctx.lineTo(cx + Math.cos(a) * 78, cy + Math.sin(a) * 78); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      icon(c.icon, cx, cy, 1.6);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffb347'; ctx.font = '700 17px ' + FONT; ctx.fillText(c.kind, cx, y + 180);
      ctx.fillStyle = '#fff4d8'; ctx.font = '700 32px ' + FONT; ctx.fillText(c.name, cx, y + 218);
      ctx.fillStyle = '#d8d0e8'; ctx.font = '500 18px ' + FONT; ctx.fillText(c.desc, cx, y + 256, w - 52);
      ctx.fillStyle = '#9fe4ff'; ctx.font = '500 16px ' + FONT; ctx.fillText(c.foot, cx, y + 290);
      if (tt > 0.5) { ctx.fillStyle = 'rgba(200,190,220,' + (0.6 + 0.4 * Math.sin(S.t * 5)) + ')'; ctx.font = '500 15px ' + FONT; ctx.fillText(t('card.close'), cx, y + h - 16); }
      ctx.globalAlpha = 1;
    }

    // ------------------------------------------------------------ maps
    function drawMap(g, zi, ox, oy, s, allLit, showPlayer) {
      const def = g.defs[zi], seen = g.seen[zi], cur = g.z.i === zi; R.prep(def);
      for (let y = 0; y < def.h; y++) for (let x = 0; x < def.w; x++) {
        const i = y * def.w + x; if (!seen[i] && !allLit) continue; const t0 = def.tiles[i]; if (t0 === EMB.T.ROCK) continue;
        const ri = def._near[i], room = def.rooms[ri], lit = allLit || g.groupLit(room.group);
        ctx.fillStyle = t0 === EMB.T.PIT ? (lit ? '#5a4630' : '#23223a') : t0 === EMB.T.SHELF ? '#3a3040' : lit ? '#c9a66a' : '#525a82';
        ctx.fillRect(ox + x * s, oy + y * s, s + 0.5, s + 0.5);
      }
      for (const sp of def.spawns) {
        const i = sp.y * def.w + sp.x; if (!seen[i] && !allLit) continue; const x = ox + (sp.x + 0.5) * s, y = oy + (sp.y + 0.5) * s;
        if (sp.k === 'lamp') { const lit = allLit || sp.lit || g.flags.lamps[sp.lamp]; ctx.fillStyle = lit ? '#fff2b0' : '#8088a8'; ctx.beginPath(); ctx.arc(x, y, Math.max(2.5, s * 0.9), 0, TAU); ctx.fill(); if (lit) { ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 1.5; ctx.stroke(); } }
        else if (sp.k === 'stairs') { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - s * 0.6, y - s * 0.6, s * 1.2, s * 1.2); }
        else if (sp.k === 'shrine' && s >= 4 && !g.flags.shrines[sp.id] && !sp.hidden) { ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
        else if (sp.k === 'brazier' && s >= 5) { ctx.fillStyle = (allLit || g.flags.lit[sp.id]) ? '#ff9a3a' : '#39405e'; ctx.fillRect(x - 2, y - 2, 4, 4); }
        else if (sp.k === 'chest' && s >= 5 && !g.flags.chests[sp.id] && !sp.hidden) { ctx.fillStyle = '#ffe27a'; ctx.fillRect(x - 2.5, y - 2, 5, 4); }
        else if (sp.k === 'door' && cur && !allLit) { const o = g.z.objs.find(q => q.id === sp.id); if (o && !o.open) { ctx.fillStyle = '#ff6a8a'; for (const tl of sp.tiles) ctx.fillRect(ox + tl[0] * s, oy + tl[1] * s, s + 0.5, s + 0.5); } }
        else if (sp.k === 'crack' && s >= 5 && !g.flags.cracks[sp.id]) { ctx.fillStyle = '#9a8a94'; ctx.fillRect(ox + sp.x * s, oy + sp.y * s, s, s); }
      }
      if (cur && showPlayer) { ctx.fillStyle = Math.sin(S.t * 8) > 0 ? '#ffffff' : '#4ff0e0'; ctx.beginPath(); ctx.arc(ox + g.p.x * s, oy + g.p.y * s, Math.max(2.5, s * 0.6), 0, TAU); ctx.fill(); }
    }
    function drawMini(g) {
      const s = 2, vw = 190, vh = 112, x = W - vw - 20, y = 18;
      ctx.fillStyle = 'rgba(10,8,22,0.62)'; rr(x - 6, y - 6, vw + 12, vh + 12, 8); ctx.fill(); ctx.strokeStyle = 'rgba(180,150,100,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, vw, vh); ctx.clip();
      const ox = x + vw / 2 - g.p.x * s, oy = y + vh / 2 - g.p.y * s;
      drawMap(g, g.z.i, ox, oy, s, false, true); ctx.restore();
      ctx.textAlign = 'right'; ctx.fillStyle = '#b8b0cc'; ctx.font = '500 13px ' + FONT;
      ctx.fillText(I18N.zoneName(g.z.def) + '  ' + t('hud.mapKey'), W - 20, y + vh + 24);
      if (g.mode === 'daily') {
        ctx.fillStyle = '#ffcf6b'; ctx.font = '700 13px ' + FONT;
        ctx.fillText(t('hud.dailyFloor', { cur: g.z.i + 1, tot: g.defs.length }) + ' · #' + g.seedCode + ' · ' + t('hud.dailyScore', { n: g.score }), W - 20, y + vh + 44);
        ctx.fillStyle = '#9fe4ff'; ctx.font = '500 12px ' + FONT;
        ctx.fillText(I18N.mutatorName(g.mutator), W - 20, y + vh + 62);
      }
    }
    function drawFullMap(g) {
      ctx.fillStyle = 'rgba(6,4,14,0.88)'; ctx.fillRect(0, 0, W, H);
      const def = g.z.def, s = Math.min(11, (W - 120) / def.w, (H - 170) / def.h), ox = W / 2 - def.w * s / 2, oy = 90 + (H - 170 - def.h * s) / 2;
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffe2a0'; ctx.font = '700 28px ' + FONT; ctx.fillText(I18N.zoneName(def), W / 2, 56);
      drawMap(g, g.z.i, ox, oy, s, false, true);
      ctx.font = '500 14px ' + FONT; ctx.fillStyle = '#fff2b0';
      for (const sp of def.spawns) if (sp.k === 'lamp' && g.seen[g.z.i][sp.y * def.w + sp.x]) ctx.fillText(I18N.lampName(sp.lamp, sp.name), ox + (sp.x + 0.5) * s, oy + sp.y * s - 8);
      ctx.fillStyle = '#b8b0cc'; ctx.font = '500 14px ' + FONT;
      ctx.fillText(t('map.legend'), W / 2, H - 28, W - 40);
    }

    // ------------------------------------------------------------ title / intro / ending / daily_end
    const embers = [];
    for (let i = 0; i < 70; i++) embers.push({ x: Math.random() * W, y: Math.random() * H, s: 1 + Math.random() * 3, v: 12 + Math.random() * 40, p: Math.random() * 6 });
    function drawBackdrop(warm) {
      const gr = ctx.createRadialGradient(W / 2, H * 0.62, 20, W / 2, H * 0.62, 620);
      gr.addColorStop(0, warm ? '#6a3a20' : '#3a2030'); gr.addColorStop(0.45, warm ? '#2a1420' : '#181028'); gr.addColorStop(1, '#07050f');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const e of embers) { const y = (e.y - S.t * e.v) % H, yy = y < 0 ? y + H : y, x = e.x + Math.sin(S.t * 0.8 + e.p) * 20; ctx.globalAlpha = 0.25 + 0.5 * (yy / H); ctx.fillStyle = '#ffb347'; ctx.fillRect(x, yy, e.s, e.s); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    function drawTitle() {
      drawBackdrop(false);
      const cx = W / 2, cy = 248;
      ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(cx, cy + 54, 0, cx, cy + 54, 240);
      gr.addColorStop(0, 'rgba(255,170,80,' + (0.5 + 0.05 * Math.sin(S.t * 7)) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(cx - 240, cy - 186, 480, 480); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#3a2c20'; ctx.fillRect(cx - 26, cy + 16, 52, 74); ctx.fillStyle = '#ffd98a'; ctx.fillRect(cx - 19, cy + 24, 38, 58); ctx.fillStyle = '#3a2c20'; ctx.fillRect(cx - 2, cy + 24, 4, 58); ctx.fillRect(cx - 32, cy + 8, 64, 10); ctx.fillRect(cx - 32, cy + 88, 64, 10);
      ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy + 4, 20, Math.PI, 0); ctx.stroke();
      R.flame(ctx, cx, cy + 76, 13, S.t);

      ctx.textAlign = 'center'; ctx.fillStyle = '#ffe2a0'; ctx.font = '900 84px "Segoe UI",' + FONT; ctx.shadowColor = '#ff8a3a'; ctx.shadowBlur = 30; ctx.fillText('EMBERDEEP', cx, 152); ctx.shadowBlur = 0;
      ctx.fillStyle = '#d8d0e8'; ctx.font = '600 24px ' + FONT; ctx.fillText(t('title.sub'), cx, 194);

      // Accessible semantic DOM #title-actions renders the 4 interactive buttons cleanly in y=360..580
      const today = EMB.todayDateStr(), dailySeed = EMB.dailySeedFromDate(today), code = EMB.seedCode(dailySeed), best = actions.loadDailyBest(today);
      ctx.fillStyle = '#ffcf7a'; ctx.font = '600 14px ' + FONT;
      ctx.fillText(t('title.dailyBadge', { date: today, code: code }) + (best ? '   ·   ' + t('title.dailyBest', { floor: best.floor, score: best.score }) : ''), cx, 618);
      ctx.fillStyle = '#9a94ac'; ctx.font = '500 14px ' + FONT;
      ctx.fillText(t('title.controls'), cx, 652, W - 48);
      ctx.fillStyle = '#6e6880'; ctx.font = '500 14px ' + FONT;
      ctx.fillText(t('title.footer'), cx, 682);
    }

    function drawIntro() {
      drawBackdrop(false); ctx.textAlign = 'center';
      for (let i = 0; i < 6; i++) {
        const l = t('intro.' + i);
        const a = Math.max(0, Math.min(1, S.introT * 1.1 - i * 0.9));
        ctx.globalAlpha = a; ctx.fillStyle = i === 5 ? '#ffe2a0' : '#e0dcec';
        ctx.font = (i === 5 ? '700 26px ' : '500 22px ') + FONT;
        ctx.fillText(l, W / 2, 210 + i * 52, W - 120);
      }
      ctx.globalAlpha = 1;
      if (S.introT > 1.2) { ctx.fillStyle = 'rgba(200,190,220,' + (0.6 + 0.4 * Math.sin(S.t * 5)) + ')'; ctx.font = '500 17px ' + FONT; ctx.fillText(t('intro.start'), W / 2, 620); }
    }

    function drawEnding() {
      const g = S.g, tt = S.endT;
      if (tt < 3.2) { R.draw(ctx, g); const a = Math.min(1, tt / 2.6); ctx.fillStyle = 'rgba(255,225,160,' + a + ')'; ctx.fillRect(0, 0, W, H); return; }
      drawBackdrop(true);
      const a0 = Math.min(1, (tt - 3.2) / 1.5); ctx.fillStyle = 'rgba(255,225,160,' + (1 - a0) + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = a0;
      const s = 2.9; let my = 40;
      for (let zi = 0; zi < 3; zi++) {
        const def = g.defs[zi]; let y0 = def.h, y1 = 0, x0 = def.w, x1 = 0;
        for (let y = 0; y < def.h; y++) for (let x = 0; x < def.w; x++) if (def.tiles[y * def.w + x]) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
        drawMap(g, zi, 320 - (x0 + x1 + 1) / 2 * s, my - y0 * s, s, true, false); my += (y1 - y0 + 1) * s + 22;
      }
      ctx.textAlign = 'left'; const x = 650; ctx.fillStyle = '#ffe2a0'; ctx.font = '700 38px ' + FONT; ctx.fillText(t('end.title'), x, 146);
      ctx.fillStyle = '#f0e8d8'; ctx.font = '500 21px ' + FONT;
      for (let i = 0; i < 5; i++) {
        ctx.globalAlpha = a0 * Math.max(0, Math.min(1, (tt - 4.5) * 0.9 - i * 0.7));
        ctx.fillText(t('end.' + i), x, 200 + i * 38, 560);
      }
      const sa = Math.max(0, Math.min(1, (tt - 9) / 1)); ctx.globalAlpha = sa;
      panel(x - 10, 410, 550, 190); const st = g.stats, mm = Math.floor(st.time / 60), ss = Math.floor(st.time % 60);
      const rows = [
        [t('end.stat.time'), t('end.timeFmt', { m: mm, s: ss })],
        [t('end.stat.lvl'), 'Lv ' + g.p.lvl],
        [t('end.stat.kills'), t('end.killsFmt', { n: st.kills })],
        [t('end.stat.deaths'), t('end.deathsFmt', { n: st.deaths })],
        [t('end.stat.secrets'), st.secrets + ' / 5']
      ];
      rows.forEach((r, i) => { ctx.textAlign = 'left'; ctx.fillStyle = '#b8b0cc'; ctx.font = '500 18px ' + FONT; ctx.fillText(r[0], x + 20, 448 + i * 32); ctx.textAlign = 'right'; ctx.fillStyle = '#fff4d8'; ctx.font = '700 19px ' + FONT; ctx.fillText(r[1], x + 510, 448 + i * 32); });
      ctx.textAlign = 'center'; ctx.fillStyle = '#d8d0e8'; ctx.font = '500 15px ' + FONT; ctx.fillText(t(st.secrets < 5 ? 'end.secretMore' : 'end.secretAll'), x + 265, 632);
      if (tt > 10.5) { ctx.fillStyle = 'rgba(255,240,200,' + (0.6 + 0.4 * Math.sin(S.t * 5)) + ')'; ctx.font = '600 18px ' + FONT; ctx.fillText(t('end.back'), x + 265, 670); }
      ctx.globalAlpha = 1;
    }

    function drawDailyEnd() {
      const g = S.g;
      drawBackdrop(!!g.dailyVictory);
      const cx = W / 2;
      ctx.textAlign = 'center';
      ctx.fillStyle = g.dailyVictory ? '#ffe27a' : '#ff8aa0';
      ctx.font = '700 38px ' + FONT;
      ctx.fillText(g.dailyVictory ? t('end.dailyWinTitle') : t('end.dailyLoseTitle', { floor: g.z.i + 1 }), cx, 102);
      ctx.fillStyle = '#d8d0e8'; ctx.font = '600 16px ' + FONT;
      ctx.fillText(t('title.dailyBadge', { date: g.dailyDate, code: g.seedCode }) + '  ·  ' + I18N.mutatorName(g.mutator), cx, 134);

      panel(cx - 310, 154, 620, 366);
      const st = g.stats, mm = Math.floor(st.time / 60), ss = Math.floor(st.time % 60);
      const rows = [
        [t('end.stat.score'), String(g.score)],
        [t('end.stat.floor'), (g.dailyVictory ? g.defs.length : g.z.i + 1) + ' / ' + g.defs.length],
        [t('end.stat.time'), t('end.timeFmt', { m: mm, s: ss })],
        [t('end.stat.lvl'), 'Lv ' + g.p.lvl],
        [t('end.stat.kills'), t('end.killsFmt', { n: st.kills })],
        [t('end.stat.maxChain'), '×' + st.maxChain]
      ];
      rows.forEach((r, i) => {
        ctx.textAlign = 'left'; ctx.fillStyle = '#b8b0cc'; ctx.font = '500 18px ' + FONT; ctx.fillText(r[0], cx - 270, 198 + i * 35);
        ctx.textAlign = 'right'; ctx.fillStyle = i === 0 ? '#ffe27a' : '#fff4d8'; ctx.font = '700 19px ' + FONT; ctx.fillText(r[1], cx + 270, 198 + i * 35);
      });
      const trapY = 198 + rows.length * 35;
      ctx.textAlign = 'left'; ctx.fillStyle = '#b8b0cc'; ctx.font = '500 18px ' + FONT; ctx.fillText(t('end.stat.traps'), cx - 270, trapY);
      ctx.textAlign = 'right'; ctx.fillStyle = '#fff4d8'; ctx.font = '700 19px ' + FONT;
      ctx.fillText(String(st.carts), cx + 270, trapY);
      drawMiniTrapIcon('cart', cx + 234, trapY - 6);
      ctx.fillText(String(st.barrels), cx + 196, trapY);
      drawMiniTrapIcon('barrel', cx + 162, trapY - 6);

      const syns = g.activeSynergies();
      if (g.p.equipped.length) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#9fe4ff'; ctx.font = '500 14px ' + FONT;
        ctx.fillText(g.p.equipped.map(c => I18N.charmName(c)).join('  ·  '), cx, 478, 560);
      }
      if (syns.length) {
        ctx.textAlign = 'center'; ctx.fillStyle = '#ffe27a'; ctx.font = '700 14px ' + FONT;
        ctx.fillText('★ ' + t('syn.label') + ': ' + syns.map(id => I18N.synergyName(id)).join(' · '), cx, 502, 560);
      }
      ctx.textAlign = 'center'; ctx.fillStyle = '#c8c0d8'; ctx.font = '500 14px ' + FONT;
      ctx.fillText(t('end.dailyFoot'), cx, 550, W - 80);
      // Semantic DOM #daily-end-actions sits cleanly below y=570
    }

    return {
      rr: rr, panel: panel, wrap: wrap, icon: icon, drawMiniTrapIcon: drawMiniTrapIcon,
      MENU_X: MENU_X, MENU_Y: MENU_Y, MENU_W: MENU_W, ROW: ROW,
      menuMetrics: menuMetrics, scrollMenuBy: scrollMenuBy, ensureMenuVisible: ensureMenuVisible,
      openLamp: openLamp, openEquip: openEquip, openPause: openPause, closeMenu: closeMenu,
      menuInput: menuInput, drawMenu: drawMenu,
      draftInput: draftInput, drawDraft: drawDraft,
      drawCard: drawCard, drawMap: drawMap, drawMini: drawMini, drawFullMap: drawFullMap,
      drawTitle: drawTitle, drawIntro: drawIntro, drawEnding: drawEnding, drawDailyEnd: drawDailyEnd
    };
  }

  EMB.UI = { init: init };
})(window);
