// The notebook: clues with small puzzles to work out, the inventory (with combining), and seen locks.
import * as THREE from 'three';
import { CATALOG } from './catalog.js';
import { SYMBOLS } from './symbols.js';
import { propById, thingsFor, feedback } from './levelops.js';
import { thingInfo, propName, logicLine } from './manifest.js';
import { World } from './world.js';
import { el, closeModal, thingIcon, symbolSVG, sfx, toast } from './ui.js';
import { t, getLang, locSymbolName, locPropName } from './i18n.js';

const list = (a) => (getLang() === 'zh'
  ? a.join('、')
  : (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''));

// ---------------------------------------------------------------- what still needs the player's attention
export function pending(game) {
  const L = game.level, known = (tItem) => game.prog.known.has(tItem.id), open = (pid) => game.prog.opened.has(pid);
  const clues = L.things.filter((tItem) => known(tItem) && tItem.kind === 'clue' && game.notes.includes(tItem.id) && !open(tItem.for));
  let notes = 0;
  for (const tItem of clues) {
    if (tItem.style === 'logic' && !game.worked.has(tItem.id)) notes++;
    if (tItem.style === 'tornA' && !game.pieced.has(tItem.for) && clues.some((o) => o.for === tItem.for && o.style === 'tornB')) notes++;
  }
  if (L.things.some((tItem) => tItem.kind === 'photo' && known(tItem)) && !game.photoDone) notes++;
  return { notes, items: game.items().filter((i) => i.partner).length };
}

// ---------------------------------------------------------------- photograph
function snap(game, scene, sepia) {
  const r = game.app.renderer, c = game.level.photo.cam;
  const cam = new THREE.PerspectiveCamera(74, 4 / 3, 0.05, 60);
  cam.position.set(c.x, c.y, c.z); cam.lookAt(0, 0.75, 0); cam.updateMatrixWorld();
  r.setSize(640, 480, false);
  r.render(scene, cam);
  const cv = el('canvas', { width: 640, height: 480 }), g = cv.getContext('2d');
  if (sepia) g.filter = 'sepia(0.9) contrast(1.08) brightness(0.96)';
  g.drawImage(r.domElement, 0, 0, 640, 480);
  game.app.resize();
  const at = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
  return { url: cv.toDataURL('image/jpeg', 0.86), at };
}
function photoShots(game) {
  const L = game.level;
  if (!game.thenShot) {
    const old = JSON.parse(JSON.stringify(L));
    for (const d of L.photo.diffs) {
      if (d.gone) old.props = old.props.filter((p) => p.id !== d.prop && p.on !== d.prop);
      else Object.assign(old.props.find((p) => p.id === d.prop), { x: d.x, z: d.z, rot: d.rot });
    }
    old.things = old.things.filter((tItem) => !tItem.at || old.props.some((p) => p.id === tItem.at.prop));
    const w = new World(old, game.app.qualityPreset);
    game.thenShot = snap(game, w.scene, true).url;
    w.dispose();
  }
  game.world.highlight(null);
  const now = snap(game, game.world.scene, false);
  const pts = L.photo.diffs.map((d) => { const p = propById(L, d.prop), h = CATALOG[p.type].h * 0.5; return { now: now.at(p.x, h, p.z), then: d.gone ? now.at(p.x, h, p.z) : now.at(d.x, h, d.z) }; });
  return { then: game.thenShot, now: now.url, pts };
}
function photoSection(game, redraw) {
  const L = game.level, shots = photoShots(game), n = L.photo.diffs.length;
  const names = L.photo.diffs.map((d) => propName(propById(L, d.prop)));
  const msg = el('p', { class: 'sub' });
  const say = () => {
    msg.textContent = game.photoDone
      ? t('nb.photoDone', { names: getLang() === 'zh' ? list(names) : `the ${list(names)} ${n > 1 ? 'have' : 'has'} been` })
      : t('nb.photoPrompt', { found: game.photoFound.size, total: n });
  };
  const pic = (key, title) => {
    const marks = el('div', { class: 'marks' });
    const paint = () => marks.replaceChildren(...[...game.photoFound].map((i) => { const [u, v] = shots.pts[i][key]; return el('i', { style: `left:${u * 100}%;top:${v * 100}%` }); }));
    const box = el('figure', { class: 'shot ' + key, onclick: (e) => {
      if (game.photoDone) return;
      const r = box.querySelector('img').getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      const i = shots.pts.findIndex((p, idx) => !game.photoFound.has(idx) && [p.now, p.then].some(([a, b]) => Math.hypot(a - u, (b - v) * 0.75) < 0.085));
      if (i < 0) { sfx('wrong'); const x = el('b', { style: `left:${u * 100}%;top:${v * 100}%` }, '×'); marks.append(x); setTimeout(() => x.remove(), 700); return; }
      game.photoFound.add(i); sfx('found');
      if (game.photoFound.size === n) {
        game.photoDone = true; game.refreshHud(); redraw();
        toast(getLang() === 'zh' ? `${list(names)}的位置被动过，去房间里仔细翻找吧。` : `The ${list(names)} ${n > 1 ? 'have' : 'has'} been disturbed. Go and take a closer look.`, 5000);
        return;
      }
      paints.forEach((f) => f()); say();
    } }, el('img', { src: shots[key], alt: title, draggable: 'false' }), marks, el('figcaption', {}, title));
    paints.push(paint); paint();
    return box;
  };
  const paints = [];
  say();
  return el('section', { class: game.photoDone ? 'done' : 'todo' }, el('h3', {}, t('nb.photoTitle'), game.photoDone ? el('em', {}, t('nb.workedOut')) : el('em', { class: 'todo' }, t('nb.todo'))),
    el('div', { class: 'shots' }, pic('then', t('nb.photoThen')), pic('now', t('nb.photoNow'))), msg);
}

// ---------------------------------------------------------------- clue worksheets
function logicSheet(game, tItem, lock, redraw) {
  const n = lock.code.length, st = (game.sheet[tItem.id] = game.sheet[tItem.id] || { v: Array(n).fill(0), tested: false });
  if (game.worked.has(tItem.id)) return el('p', { class: 'worked' }, t('nb.logicWorked', { code: lock.code.split('').join(' – ') }));
  const rows = lock.rows.map((r) => el('div', { class: 'lrow' }, el('code', {}, logicLine(r)), el('span', { class: 'verdict' })));
  const judge = () => {
    const g = st.v.join(''), distinct = new Set(g).size === n;
    let ok = distinct;
    lock.rows.forEach((r, i) => {
      const f = feedback(g, r.g), fits = f[0] === r.hit && f[1] === r.near;
      ok = ok && fits;
      rows[i].lastChild.textContent = st.tested ? (fits ? t('nb.fits') : t('nb.clashes')) : '';
      rows[i].lastChild.className = 'verdict ' + (fits ? 'yes' : 'no');
    });
    note.textContent = !st.tested ? t('nb.logicInit') : !distinct ? t('nb.logicDistinct') : ok ? '' : t('nb.logicClash');
    return ok;
  };
  const note = el('p', { class: 'tiny' });
  const cells = st.v.map((_, i) => { const num = el('b', {}, String(st.v[i])); const turn = (d) => { st.v[i] = (st.v[i] + d + 10) % 10; num.textContent = st.v[i]; st.tested = false; judge(); sfx('tick'); }; return el('span', { class: 'mini' }, el('button', { onclick: () => turn(1) }, '▲'), num, el('button', { onclick: () => turn(-1) }, '▼')); });
  const test = () => { st.tested = true; if (judge()) { game.worked.add(tItem.id); sfx('unlock'); game.refreshHud(); redraw(); } else sfx('wrong'); };
  judge();
  return el('div', { class: 'sheet' }, el('p', { class: 'tiny' }, t('nb.logicHelp')), ...rows, el('div', { class: 'guess' }, el('span', {}, t('nb.logicAnswer')), ...cells, el('button', { class: 'btn small', onclick: test }, t('nb.logicTest'))), note);
}
function wordSheet(game, pid, lock) {
  const struck = (game.struck[pid] = game.struck[pid] || new Set());
  const left = el('p', { class: 'tiny' });
  const say = () => { left.textContent = t('nb.wordsHelp', { left: lock.candidates.length - struck.size }); };
  say();
  return el('div', { class: 'sheet' }, el('div', { class: 'words' }, lock.candidates.map((w) => el('button', { class: 'word' + (struck.has(w) ? ' out' : ''), onclick: (e) => { struck.has(w) ? struck.delete(w) : struck.add(w); e.currentTarget.classList.toggle('out'); sfx('tick'); say(); } }, w))), left);
}

function cluesTab(game, redraw) {
  const L = game.level, out = [];
  const groups = new Map();
  for (const id of game.notes) { const tItem = game.thing(id); if (tItem.kind !== 'clue') continue; if (!groups.has(tItem.for)) groups.set(tItem.for, []); groups.get(tItem.for).push(tItem); }
  if (L.photo && L.things.some((tItem) => tItem.kind === 'photo' && game.prog.known.has(tItem.id))) out.push(photoSection(game, redraw));
  for (const [pid, things] of groups) {
    const owner = propById(L, pid), lock = owner.lock, solved = game.prog.opened.has(pid), kids = [];
    const where = (tItem) => (tItem.at.slot === 'shown' ? ` (${propName(propById(L, tItem.at.prop))})` : '');
    const a = things.find((tItem) => tItem.style === 'tornA'), b = things.find((tItem) => tItem.style === 'tornB');
    for (const tItem of things) {
      const info = thingInfo(L, tItem);
      if ((tItem === a || tItem === b) && a && b) {
        if (tItem === b) continue;
        if (game.pieced.has(pid)) { const whole = thingInfo(L, { ...tItem, style: 'plain' }); kids.push(el('div', { class: 'entry' }, el('b', {}, t('nb.tornWhole')), ...whole.lines.map((l) => el('p', {}, l)))); }
        else kids.push(el('div', { class: 'entry' }, el('b', {}, t('nb.tornHalves')), el('p', {}, thingInfo(L, a).lines[1]), el('p', {}, thingInfo(L, b).lines[1]), solved ? null : el('button', { class: 'btn small glow', onclick: () => { game.pieced.add(pid); sfx('found'); game.refreshHud(); redraw(); } }, t('nb.tornJoin'))));
        continue;
      }
      if (tItem.style === 'logic') { kids.push(el('div', { class: 'entry' }, el('b', {}, info.title + where(tItem)), solved ? el('p', {}, `${getLang() === 'zh' ? '密码：' : 'Combination: '}${lock.code.split('').join(' – ')}`) : logicSheet(game, tItem, lock, redraw))); continue; }
      kids.push(el('div', { class: 'entry' }, el('b', {}, info.title + where(tItem)), ...(tItem.style === 'codebook' ? [el('p', {}, info.lines[0])] : info.lines.map((l) => el('p', {}, l))), tItem.style === 'codebook' && !solved ? wordSheet(game, pid, lock) : null));
    }
    const todo = !solved && things.some((tItem) => (tItem.style === 'logic' && !game.worked.has(tItem.id)) || (tItem === a && b && !game.pieced.has(pid)));
    const symTitle = t('nb.cluesTitle', { sym: locSymbolName(lock.symbol) });
    out.push(el('section', { class: solved ? 'solved' : todo ? 'todo' : '' },
      el('h3', { svg: symbolSVG(lock.symbol, 26) }, ' ' + symTitle, solved ? el('em', {}, t('nb.lockOpened')) : todo ? el('em', { class: 'todo' }, t('nb.todo')) : null),
      ...kids));
  }
  // unsolved first, opened locks sink to the bottom
  out.sort((x, y) => x.classList.contains('solved') - y.classList.contains('solved'));
  return out.length ? out : [el('p', { class: 'sub' }, t('nb.noClues'))];
}

function itemsTab(game, redraw) {
  const items = game.items();
  if (!items.length) return [el('p', { class: 'sub' }, t('nb.noItems'))];
  return [
    el('p', { class: 'sub' }, t('nb.itemsIntro')),
    el('div', { class: 'items' }, items.map((it) => el('div', { class: 'item' + (it.partner ? ' can' : '') },
      el('span', { class: 'bigicon', svg: thingIcon(it.t, it.info, 56) }),
      el('h4', {}, it.info.symbol ? el('span', { svg: symbolSVG(it.info.symbol, 18) }) : null, it.info.symbol ? ' ' : '', it.info.name),
      el('p', {}, it.info.lines[0]),
      it.partner ? el('button', { class: 'btn small glow', onclick: () => { it.act(); redraw(); } }, it.verb || t('nb.joinWith', { name: it.partner.name.toLowerCase() }))
        : it.idle ? el('p', { class: 'tiny' }, it.idle)
          : it.t.half ? el('p', { class: 'tiny' }, t('nb.halfWait'))
            : it.t.kind === 'shape' ? el('p', { class: 'tiny' }, t('nb.shapeWait'))
              : el('p', { class: 'tiny' }, t('nb.autoUse'))))),
  ];
}

function locksTab(game) {
  const L = game.level, seen = L.props.filter((p) => p.lock && (game.lockState[p.id + '/seen'] || game.prog.opened.has(p.id)));
  if (!seen.length) return [el('p', { class: 'sub' }, t('nb.noLocks'))];
  return [el('section', {}, ...seen.map((p) => {
    const done = game.prog.opened.has(p.id);
    const need = thingsFor(L, p.id).filter((tItem) => tItem.kind === 'clue' && game.prog.known.has(tItem.id)).length;
    const pTitle = locPropName(p.type, CATALOG[p.type].name);
    const lockWord = t('lockType.' + p.lock.type);
    const extra = p.lock.type === 'digits' ? `, ${t('nb.digitsCount', { n: p.lock.code.length })}` : '';
    const rightText = done ? t('nb.lockOpenedTag') : need ? t('nb.lockCluesCount', { n: need }) : t('nb.lockNoClues');
    return el('div', { class: 'entry lockline' + (done ? ' solved' : '') },
      p.lock.symbol ? el('span', { svg: symbolSVG(p.lock.symbol, 22) }) : '🔧',
      el('b', {}, pTitle),
      el('span', {}, lockWord + extra),
      el('em', {}, rightText)
    );
  }))];
}

export function notebookUI(game, tab = 'clues') {
  const root = el('div', { class: 'notebook' });
  const draw = () => {
    const p = pending(game);
    const tabs = [['clues', t('nb.tab.clues'), p.notes], ['items', t('nb.tab.items'), p.items], ['locks', t('nb.tab.locks'), 0]];
    const body = tab === 'clues' ? cluesTab(game, draw) : tab === 'items' ? itemsTab(game, draw) : locksTab(game);
    root.replaceChildren(
      el('div', { class: 'tabs' }, tabs.map(([id, name, n]) => el('button', { class: 'tab' + (id === tab ? ' on' : ''), onclick: () => { tab = id; draw(); } }, name, n ? el('i', {}, String(n)) : null))),
      el('div', { class: 'tabbody' }, body),
      el('button', { class: 'btn primary', autofocus: true, onclick: () => closeModal() }, t('common.close'))
    );
  };
  draw();
  return root;
}
