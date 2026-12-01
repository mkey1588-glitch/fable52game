// 计时赛（第八段）：开车模式里的一个入口。选一条路线 → 倒数三下 → 过一个个检查点 → 到终点出成绩；
// 本地记最好成绩和那一趟的「幽灵车」；连得上服务器就上全球排行榜（接口见 README「计时赛和排行榜」），连不上照样能玩。
// 名字不让打字：两套词各取一个加四位数（data/names.json），服务器只存序号。
import * as THREE from '../lib/three.module.js';
import { drawQR } from './qr.js?v=5b247503af';

const V = 1, LS = 'cq-race-v1';
const fmt = ms => { const m = Math.floor(ms / 60000), s = (ms % 60000) / 1000; return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(2); };
export { fmt as fmtTime };

export function makeRace({ scene, car, drive, $, toast, lang, snapCard, onState, makeGhost, siteUrl, isDark }) {
  const S = { routes: [], names: null, state: 'off', route: null, i: 0, t0: 0, ms: 0, cps: [], run: null, online: null, rec: [], ghost: null, gi: 0, result: null, cd: 0, board: {} };
  const store = (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } })(); store.best = store.best || {}; store.ghost = store.ghost || {}; store.cps = store.cps || {};
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) { /* 存不下（隐私模式、满了）：这一趟的最好成绩只留在这次打开里 */ } };
  const L = () => lang() === 'en' ? TX.en : TX.zh;
  const TX = {
    zh: { title: '计时赛', pick: '选一条路线', best: '我的最好', none: '还没跑过', go: '开始', top: '排行榜', offline: '排行榜暂时连不上，成绩只记在这台设备上', empty: '还没有人上榜，你来当第一个', me: '我的名字', reroll: '换一个', close: '关闭', cp: '检查点', fin: '完成', rank: (r, n) => `全球第 ${r} 名 · 共 ${n} 人次`, pb: '个人最好', newpb: '刷新了个人最好', again: '再来一次', card: '存成绩卡', quit: '退出计时赛', len: m => `${(m / 1000).toFixed(1)} 公里`, ready: '准备', start: '出发', hint: 'R 回到上一个检查点 · Esc 退出', next: m => `下一个门 ${m} 米`, scan: '扫码来开一圈', sub: '浏览器里的重庆 · 李子坝轻轨穿楼 · 洪崖洞夜景',
      why: { too_fast: '这个成绩快得不合常理，排行榜没有收', stale: '这一趟开了超过一小时，排行榜没有收', dup: '这一趟已经交过了，不能再交一次', rate: '这一小时跑得太勤了，过会儿再上榜', bad: '成绩没交上去（可能是页面太旧，刷新一下再跑）' }, wm: '重庆 · 计时赛', sending: '正在上传成绩…' },
    en: { title: 'Time Trial', pick: 'Pick a route', best: 'My best', none: 'No run yet', go: 'Start', top: 'Leaderboard', offline: 'Leaderboard unreachable. Times are kept on this device.', empty: 'No one on the board yet. Be the first.', me: 'My name', reroll: 'Shuffle', close: 'Close', cp: 'Checkpoint', fin: 'Finished', rank: (r, n) => `World #${r} of ${n} runs`, pb: 'Personal best', newpb: 'New personal best', again: 'Again', card: 'Save result card', quit: 'Leave time trial', len: m => `${(m / 1000).toFixed(1)} km`, ready: 'Ready', start: 'Go', hint: 'R back to last checkpoint · Esc to quit', next: m => `Next gate ${m} m`, scan: 'Scan to drive it', sub: 'Chongqing in your browser',
      why: { too_fast: 'Impossibly fast, so it was not recorded', stale: 'That run was open for over an hour and was not recorded', dup: 'That run was already submitted', rate: 'Too many runs this hour. Try again later', bad: 'Could not submit (the page may be out of date, reload and retry)' }, wm: 'Chongqing · Time Trial', sending: 'Submitting…' },
  };
  // ---------- 名字 ----------
  const rollName = () => { const N = S.names; store.name = [Math.floor(Math.random() * N.a.length), Math.floor(Math.random() * N.b.length), 1000 + Math.floor(Math.random() * 9000)]; save(); };
  const nameStr = n => { const N = S.names; if (!N || !n) return ''; const en = lang() === 'en', d = String(n[2]).padStart(4, '0'); return en ? `${N.a_en[n[0]] || '?'} ${N.b_en[n[1]] || '?'} ${d}` : `${N.a[n[0]] || '？'}${N.b[n[1]] || '？'} ${d}`; };
  // ---------- 服务器 ----------
  const api = async (path, body) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 6000); try { const r = await fetch('./api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, src: window.__src || 'direct' })      /* src：这个人从哪儿来的（js/boot.js），服务器愿意记就记，不认识的字段原来就是忽略的 */, signal: c.signal } : { signal: c.signal }); let j = null; try { j = await r.json(); } catch (e) { /* 不是 JSON：下面按连不上算 */ } if (r.status === 503 || !j || (!r.ok && j.ok !== false && !j.top)) throw new Error('http ' + r.status); return j; } finally { clearTimeout(t); } };      /* 服务端不收的成绩是 4xx 加 {ok:false, why}，照样读出来；503（why=busy）和读不出 JSON 的按连不上处理 */
  async function loadTop(id) { try { const r = await api('top?route=' + encodeURIComponent(id) + '&n=50'); S.board[id] = r; S.online = true; } catch (e) { S.online = false; } if (S.state === 'menu' || S.state === 'done') draw(); }
  // ---------- 检查点的标记：一道金色的光柱加地上一圈；下一个亮，再下一个淡 ----------
  const gate = (op) => { const g = new THREE.Group(), mk2 = o => new THREE.MeshBasicMaterial({ color: 0xffb21f, transparent: true, opacity: o, depthWrite: false, fog: false, side: THREE.DoubleSide });      /* 不用叠加发光：白天叠在亮的天上就洗白了，看不见 */
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 70, 28, 1, true), mk2(op)); col.position.y = 35; g.add(col);      /* 光柱七十米高：隔着楼、隔着弯也看得见下一个门在哪 */
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.84, 1, 48).rotateX(-Math.PI / 2), mk2(Math.min(1, op * 2.6))); ring.position.y = 0.12; g.add(ring);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 70, 8, 1, true), mk2(Math.min(1, op * 3.2))); core.position.y = 35; g.add(core);      /* 中间一根细的亮芯 */
    const mark = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: Math.min(1, op * 4), depthWrite: false, fog: false })); mark.scale.set(1, 1.5, 1); mark.position.y = 11; g.add(mark); g.userData = { col, ring, core, mark };
    g.visible = false; g.renderOrder = 5; scene.add(g); return g; };
  const g1 = gate(0.34), g2 = gate(0.1);
  const tint = (g, fin) => { const c = fin ? 0xffffff : 0xffc94a; for (const k of ['col', 'ring', 'core', 'mark']) g.userData[k].material.color.setHex(k === 'mark' && !fin ? 0xffd36a : c); };
  /* 幽灵车：主程序给一辆真的车（makeGhost，用游戏里同一个车模型），这里把它的材质都换成半透明的浅蓝；给不出来就用两个方块 */
  const ghostCar = (() => { let g = null; try { g = makeGhost && makeGhost(); } catch (e) { g = null; }
    if (g) { const m0 = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.32, depthWrite: false, fog: false }), m1 = new THREE.MeshBasicMaterial({ color: 0xe9fbff, transparent: true, opacity: 0.5, depthWrite: false, fog: false }); g.traverse(o => { if (o.isMesh) { const nm = (o.material && o.material.name) || ''; o.material = /glass|head|tail|rim/.test(nm) || (o.material && o.material.emissive && o.material.emissiveIntensity > 0.2) ? m1 : m0; o.castShadow = false; o.renderOrder = 5; } else if (o.isLight || o.isSprite || o.isPoints) o.visible = false; }); }
    else { g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.3, depthWrite: false, fog: false }); const b = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 4.5), m); b.position.y = 0.62; g.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 2.2), m); c.position.set(0, 1.15, -0.25); g.add(c); }
    g.visible = false; scene.add(g); return g; })();
  const putGates = () => { const R = S.route, a = R && S.state !== 'off' && S.state !== 'menu' && S.state !== 'done' ? R.cp[S.i] : null, b = a ? R.cp[S.i + 1] : null; for (const [g, c, k] of [[g1, a, S.i], [g2, b, S.i + 1]]) { g.visible = !!c; if (c) { g.position.set(c[0], c[1], c[2]); for (const q of ['col', 'ring']) g.userData[q].scale.set(c[3], 1, c[3]); tint(g, k === R.cp.length - 1); } } };
  // ---------- 界面 ----------
  const el = id => $(id), show = (id, on) => el(id).classList.toggle('on', !!on);
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  function boardList(id, mine) {
    const box = mk('div', 'rc-board'), b = S.board[id], T = L();
    if (S.online === false) { box.appendChild(mk('div', 'rc-note', T.offline)); return box; }
    if (!b) { box.appendChild(mk('div', 'rc-note', '…')); return box; }
    if (!b.top || !b.top.length) { box.appendChild(mk('div', 'rc-note', T.empty)); return box; }
    b.top.slice(0, 10).forEach(r => { const row = mk('div', 'rc-row' + (mine && r.r === mine ? ' me' : '')); row.appendChild(mk('span', 'r', String(r.r))); row.appendChild(mk('span', 'n', nameStr(r.name))); row.appendChild(mk('span', 't', fmt(r.ms))); box.appendChild(row); });
    return box;
  }
  function draw() {
    const T = L(), P = el('race-panel'); P.replaceChildren();
    if (S.state === 'menu') {
      P.appendChild(mk('div', 'rc-title', T.title));
      const tabs = mk('div', 'rc-tabs'); S.routes.forEach(r => { const b = mk('button', 'rc-tab' + (r === S.route ? ' on' : '')); b.type = 'button'; b.appendChild(mk('b', '', lang() === 'en' ? r.en : r.zh)); b.appendChild(mk('span', '', T.len(r.len) + ' · ' + T.best + ' ' + (store.best[r.id] ? fmt(store.best[r.id]) : T.none))); b.addEventListener('click', () => { S.route = r; draw(); if (!S.board[r.id]) loadTop(r.id); }); tabs.appendChild(b); }); P.appendChild(tabs);
      P.appendChild(mk('div', 'rc-sub', T.top)); P.appendChild(boardList(S.route.id));
      const nm = mk('div', 'rc-name'); nm.appendChild(mk('span', '', T.me + '：')); nm.appendChild(mk('b', '', nameStr(store.name))); const rr = mk('button', 'rc-link', T.reroll); rr.type = 'button'; rr.addEventListener('click', () => { rollName(); draw(); }); nm.appendChild(rr); P.appendChild(nm);
      const row = mk('div', 'rc-btns'), go = mk('button', 'rc-go', T.go), x = mk('button', 'rc-ghost', T.close); go.type = x.type = 'button'; go.id = 'race-go'; go.addEventListener('click', () => begin(S.route)); x.addEventListener('click', () => quit()); row.appendChild(go); row.appendChild(x); P.appendChild(row);
    } else if (S.state === 'done') {
      const r = S.result; P.appendChild(mk('div', 'rc-title', (lang() === 'en' ? S.route.en : S.route.zh) + ' · ' + T.fin));
      P.appendChild(mk('div', 'rc-time', fmt(r.ms)));
      if (r.pb || store.best[S.route.id]) P.appendChild(mk('div', 'rc-line' + (r.pb ? ' gold' : ''), r.pb ? T.newpb : T.pb + ' ' + fmt(store.best[S.route.id])));
      P.appendChild(mk('div', 'rc-line', r.sending ? T.sending : r.rank ? T.rank(r.rank, r.total) : r.why ? (T.why[r.why] || T.why.bad) : T.offline)); if (r.why) P.lastChild.classList.add('warn');
      if (r.rank) P.appendChild(boardList(S.route.id, r.rank));
      P.appendChild(mk('div', 'rc-name', nameStr(store.name)));
      const row = mk('div', 'rc-btns'), a = mk('button', 'rc-go', T.again), c = mk('button', 'rc-ghost', T.card), x = mk('button', 'rc-ghost', T.quit); a.type = c.type = x.type = 'button'; a.id = 'race-again'; c.id = 'race-card'; x.id = 'race-quit';
      a.addEventListener('click', () => begin(S.route)); x.addEventListener('click', () => quit()); c.addEventListener('click', () => snapCard(cardPaint)); row.appendChild(a); row.appendChild(c); row.appendChild(x); P.appendChild(row);
    }
    show('race-panel', S.state === 'menu' || S.state === 'done'); show('race-hud', S.state === 'count' || S.state === 'run'); document.body.classList.toggle('racing', S.state === 'count' || S.state === 'run'); document.body.classList.toggle('race-open', S.state !== 'off');
  }
  // 成绩卡：三比四的竖版（发朋友圈、发群不会被裁），上面是冲线这一刻的画面，下面是用时、名次、名字和指向线上地址的二维码。返回一张新画布，存图存的是它
  function cardPaint(g0, src) {
    const r = S.result, T = L(), en = lang() === 'en', W = 1080, H = 1440, IH = 880, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const F = '"Songti SC","Noto Serif SC","STSong","SimSun",serif', F2 = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif', gold = '#f2c24e';
    g.fillStyle = '#0b0d11'; g.fillRect(0, 0, W, H);
    { const k = Math.max(W / src.width, IH / src.height), sw = W / k, sh = IH / k; g.drawImage(src, (src.width - sw) / 2, Math.max(0, (src.height - sh) * 0.62), sw, sh, 0, 0, W, IH); }      // 画面铺满上面这一块，多出来的裁掉（车在画面中间偏下，裁的时候往下偏一点）
    let gr = g.createLinearGradient(0, IH - 300, 0, IH); gr.addColorStop(0, 'rgba(11,13,17,0)'); gr.addColorStop(1, 'rgba(11,13,17,1)'); g.fillStyle = gr; g.fillRect(0, IH - 300, W, 300);
    gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, 'rgba(6,8,12,0.55)'); gr.addColorStop(1, 'rgba(6,8,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 260);
    const ls = v => { if ('letterSpacing' in g) g.letterSpacing = v + 'px'; };
    g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 18;
    g.fillStyle = '#fff'; g.font = `700 104px ${F}`; ls(14); g.fillText(en ? 'Chongqing' : '重庆', 64, 150); g.font = `500 22px ${F2}`; ls(7); g.fillStyle = 'rgba(255,255,255,0.86)'; g.fillText(en ? 'TIME TRIAL' : 'CHONGQING · 计时赛', 70, 196);
    g.shadowBlur = 0; const x = 64; g.fillStyle = gold; g.fillRect(x, IH - 70, 7, 400);
    g.fillStyle = 'rgba(255,255,255,0.78)'; g.font = `500 30px ${F2}`; ls(6); g.fillText((en ? S.route.en : S.route.zh) + ' · ' + T.len(S.route.len), x + 36, IH - 36);
    g.fillStyle = '#fff'; g.font = `700 196px ${F}`; ls(0); g.fillText(fmt(r.ms), x + 26, IH + 150);
    g.fillStyle = gold; g.font = `600 38px ${F2}`; ls(3); g.fillText(r.rank ? T.rank(r.rank, r.total) : r.why ? (T.why[r.why] || T.why.bad) : (r.pb || !store.best[S.route.id] ? T.newpb : T.pb + ' ' + fmt(store.best[S.route.id])), x + 36, IH + 226, 600);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = `500 34px ${F2}`; ls(2); g.fillText(nameStr(store.name), x + 36, IH + 286, 600);
    if (r.rank && r.pb) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = `400 26px ${F2}`; g.fillText(T.newpb, x + 36, IH + 332); }
    const url = siteUrl || 'https://lab.ytdeepsea.com/games/chongqing/', Q = 236, qx = W - 64 - Q, qy = IH + 40; g.fillStyle = '#fff'; if (g.roundRect) { g.beginPath(); g.roundRect(qx - 10, qy - 10, Q + 20, Q + 20, 16); g.fill(); } else g.fillRect(qx - 10, qy - 10, Q + 20, Q + 20);
    drawQR(g, url, qx, qy, Q); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = `500 26px ${F2}`; ls(5); g.fillText(T.scan, qx + Q / 2, qy + Q + 52);
    g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,0.5)'; g.font = `400 22px ${F2}`; ls(2); g.fillText(T.sub, x, H - 72); g.fillText(url.replace(/^https:\/\//, '').replace(/\/$/, ''), x, H - 38);
    return c;
  }
  // ---------- 流程 ----------
  function open() { if (!S.routes.length) return; if (!store.name) rollName(); S.state = 'menu'; S.route = S.route || S.routes[0]; draw(); putGates(); if (!S.board[S.route.id]) loadTop(S.route.id); onState(S.state); }
  function quit() { S.state = 'off'; S.run = null; ghostCar.visible = false; draw(); putGates(); onState(S.state); }
  function begin(r) {
    S.route = r; S.state = 'count'; S.i = 0; S.cps = []; S.rec = []; S.result = null; S.run = null; S.cd = 3.2; S.gi = 0; S.ghost = store.ghost[r.id] || null; S.ghostCp = store.cps[r.id] ? store.cps[r.id].slice() : null;
    drive.place(r.start[0], r.start[2], r.start[3], r.start[1]); S.last = [r.start[0], r.start[2], r.start[3], r.start[1]]; draw(); putGates(); el('race-big').textContent = '3'; show('race-big', true); el('race-time').textContent = fmt(0); el('race-cp').textContent = `0 / ${r.cp.length}`; el('race-split').textContent = ''; onState(S.state);
  }
  function finish() {
    const r = S.route, ms = Math.round(S.ms), legit = ms >= r.minMs, pb = legit && (!store.best[r.id] || ms < store.best[r.id]); S.state = 'done';      /* 比「不可能更快」的下限还快的不记本地最好（服务器也不收） */
    if (pb) { store.best[r.id] = ms; store.ghost[r.id] = S.rec.slice(0, 12000); store.cps[r.id] = S.cps.slice(); save(); }
    S.result = { ms, pb, sending: !!S.run }; ghostCar.visible = false; draw(); putGates(); onState(S.state);
    const run = S.run; if (!run) { S.result.sending = false; if (S.runWhy) S.result.why = S.runWhy; draw(); return; }      // 开跑那一下服务器就没给号（比如跑得太勤被限了）：把原因写出来
    api('finish', { run: run.run, t: run.t, route: r.id, ms, cp: S.cps.slice(), name: store.name, v: V }).then(res => { if (S.result && S.result.ms === ms) { S.result.sending = false; S.online = true; if (res.ok) { S.result.rank = res.rank; S.result.total = res.total; S.result.best = res.best || null; if (typeof res.pb === 'boolean') S.result.pb = res.pb; S.board[r.id] = { route: r.id, total: res.total, top: res.top || [] }; } else S.result.why = res.why || 'bad'; draw(); } })      /* pb 以服务器说的为准（它认名字，换了设备也算）；没连上时才看本地 */.catch(() => { if (S.result) { S.result.sending = false; S.online = false; draw(); } });
  }
  const racing = () => S.state === 'count' || S.state === 'run';
  return {
    S, store, fmt, open, quit, begin, racing, nameStr,
    get state() { return S.state; }, get locked() { return S.state === 'count' || S.state === 'menu' || S.state === 'done'; },      // locked：这时候车不听油门方向（倒数、看菜单、看成绩）
    async load() { try { const [a, b] = await Promise.all([fetch('./data/routes.json?v=5b247503af').then(r => r.json()), fetch('./data/names.json?v=5b247503af').then(r => r.json())]); S.routes = a.routes; S.names = b; return true; } catch (e) { return false; } },
    toggle() { if (S.state === 'off') open(); else quit(); },
    reset() { if (S.state === 'run' && S.last) { drive.place(S.last[0], S.last[1], S.last[2], S.last[3]); return true; } return false; },      // R：回到上一个检查点（车头朝着当时的方向，表不停）
    redraw() { if (S.state !== 'off') draw(); },
    update(dt, now) {
      if (S.state === 'count') {
        S.cd -= dt; const n = Math.ceil(S.cd - 0.2); el('race-big').textContent = n >= 1 ? String(n) : L().start;
        if (S.cd <= 0.2 && !S.t0s) { S.t0s = true; S.state = 'run'; S.t0 = now; S.ms = 0; S.nextRec = 0; onState(S.state); draw(); setTimeout(() => show('race-big', false), 700);
          const r = S.route; S.runWhy = null; api('run', { route: r.id, v: V }).then(x => { S.online = true; if (S.route !== r || (S.state !== 'run' && S.state !== 'done')) return; if (x && x.run !== undefined && x.t) S.run = x; else S.runWhy = (x && x.why) || 'bad'; }).catch(() => { S.online = false; }); }
        return;
      }
      S.t0s = false; if (S.state !== 'run') return;
      S.ms = (now - S.t0) * 1000; const r = S.route, c = r.cp[S.i];
      if (S.ms >= S.nextRec) { S.nextRec += 100; S.rec.push(Math.round(car.x * 10), Math.round(car.y * 10), Math.round(car.z * 10), Math.round(car.th * 100)); }
      if (c && (car.x - c[0]) ** 2 + (car.z - c[2]) ** 2 < c[3] * c[3] && Math.abs(car.y - c[1]) < 5) {
        S.cps.push(Math.round(S.ms)); S.last = [car.x, car.z, car.th, car.y]; S.i++; el('race-cp').textContent = `${S.i} / ${r.cp.length}`;
        if (S.ghost && store.best[r.id]) { const gi = S.ghostCp && S.ghostCp[S.i - 1]; if (gi) { const d = (S.ms - gi) / 1000; el('race-split').textContent = (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(2); el('race-split').className = d <= 0 ? 'ahead' : 'behind'; } }
        if (S.i >= r.cp.length) { finish(); return; } putGates();
      }
      el('race-time').textContent = fmt(S.ms);
      // 幽灵车：上一次最好成绩那一趟，每 0.1 秒一个位置，中间插值
      if (S.ghost) { const f = S.ms / 100, i = Math.floor(f), k = f - i, G = S.ghost; if ((i + 1) * 4 + 3 < G.length) { const a = i * 4, b = a + 4; let dth = (G[b + 3] - G[a + 3]) / 100; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); ghostCar.position.set((G[a] + (G[b] - G[a]) * k) / 10, (G[a + 1] + (G[b + 1] - G[a + 1]) * k) / 10, (G[a + 2] + (G[b + 2] - G[a + 2]) * k) / 10); ghostCar.rotation.y = G[a + 3] / 100 + dth * k; ghostCar.visible = (ghostCar.position.x - car.x) ** 2 + (ghostCar.position.z - car.z) ** 2 > 30; } else ghostCar.visible = false; }
      const t = now * 2; { const dk = isDark && isDark(), k = dk ? 0.26 : 0.62; g1.userData.col.material.opacity = k + 0.08 * Math.sin(t * 2); g1.userData.core.material.opacity = dk ? 0.8 : 1; g1.userData.mark.material.opacity = 0.95; g2.userData.col.material.opacity = dk ? 0.08 : 0.2; }      /* 白天天亮，光柱要实一点才看得见；夜里和黄昏淡一点，不然泛光糊成一片 */ g1.userData.mark.rotation.y = t; g1.userData.mark.position.y = 11 + Math.sin(t * 1.3) * 0.8; g2.userData.mark.rotation.y = t;
      { const c2 = r.cp[S.i]; if (c2) { const d = Math.hypot(c2[0] - car.x, c2[2] - car.z), nk = Math.max(0, Math.min(1, (d - 22) / 60)); for (const q of ['col', 'core', 'mark']) g1.userData[q].material.opacity *= nk;      /* 开到门跟前光柱淡掉：原来穿过去的那一下整个画面一片黄 */ el('race-dist').textContent = d > 30 ? L().next(Math.round(d / 10) * 10) : ''; } }
    },
  };
}
