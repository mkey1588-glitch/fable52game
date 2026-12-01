/* 游戏引擎。剧本与词表全部来自 data/<书>/chXX.js，书的登记（说话人/立绘/音乐/变量/过关线）来自 data/books.js，这里不含任何剧情文本。
   交互规则（没有任何基于定时器的猜测）：
   - 点在英文文字本身上：永远不翻页，只负责查词（双击词）和选句（拖选）。
   - 推进剧情只有这几个入口，全部走 goNext()：对话框里文字以外的空白处、背景画面、「下一句」按钮、空格/回车。
   - 选项和测验选项：点左边的圆形编号（或右边空白处）选择；点文字本身不选，只查词。
   触屏（按「这一次输入是触摸还是鼠标」分，看 pointerType，不看屏幕宽度/UA）：轻点英文单词 = 查词（鼠标是双击）；点文字仍然永远不翻页；
   触摸之后浏览器补发的模拟 mouse 事件（mousedown/mouseup/dblclick）一律忽略，只认触摸自己的那一套。 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var L = window.GameLookup, S = window.GameStore, Lib = window.GameLib;
  var META = window.GAME_META || { nameEn: "Room 13", nameZh: "13 号教室", subtitle: "用悬疑故事学英语" };
  /* 平台名只认 registry 的 GAME_META（书名/关卡标题不是平台名，不动） */
  document.title = META.nameZh + " · " + META.nameEn;
  document.querySelector("#game-title .t-zh").textContent = META.nameZh;
  document.querySelector("#game-title .t-en").textContent = META.nameEn;
  $("game-subtitle").textContent = META.subtitle;
  /* 当前这本书（进书时 setBook 换上）：登记信息 + 已加载的关卡 + 立绘表 + 说话人表 */
  var BOOK = null, CHAPTERS = [], ORDER = [], SPRITES = {}, SPEAKERS = {};
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function spk(who) { return SPEAKERS[who] || {}; }
  function spkKind(who) { return spk(who).kind || (who === "NARRATION" ? "narration" : ""); }
  function spkName(who) { return spk(who).name || ""; }

  /* ---------- 输入类型：最近一次「按下」是触摸（含手写笔）还是鼠标 ----------
     每次触摸都先发 pointerdown(pointerType=touch)，之后浏览器才补发没有 pointerType 的模拟 mouse 事件，所以 lastPtr==="touch" 时到来的 mouse 事件就是补发的。
     真鼠标（包括带触屏的笔记本用鼠标）总是先发 pointerdown(pointerType=mouse)，会把 lastPtr 改回 "mouse"。 */
  var lastPtr = "mouse";
  var root = document.documentElement;
  root.setAttribute("data-input", window.matchMedia && window.matchMedia("(pointer: coarse)").matches ? "touch" : "mouse");   // 只决定提示文字和按钮大小，行为只看 lastPtr
  function isTouchUI() { return root.getAttribute("data-input") === "touch"; }
  /* 刘海/底部横条：CSS 里用 --sat/--sar/--sab/--sal（来自 env(safe-area-inset-*)）；JS 摆浮层时从这里读，自测可以改这四个变量模拟刘海 */
  function safeInsets() {
    var cs = getComputedStyle(root), g = function (n) { return parseFloat(cs.getPropertyValue(n)) || 0; };
    var probe = $("safe-probe");
    if (probe) { var pc = getComputedStyle(probe); return { t: parseFloat(pc.paddingTop) || 0, r: parseFloat(pc.paddingRight) || 0, b: parseFloat(pc.paddingBottom) || 0, l: parseFloat(pc.paddingLeft) || 0 }; }
    return { t: g("--sat"), r: g("--sar"), b: g("--sab"), l: g("--sal") };
  }

  /* ---------- 语音：清单在 data/<书>/voice.js（window.GAME_VOICE[书][关][说话人|显示文本]）；缺清单/缺条目一律静默，不影响游戏 ---------- */
  var GA = window.GameAudio;
  /* 平台主题曲（data/registry.js 的 GAME_META.music）：书架页、书页一打开就放；每本书的音乐表 = 书自己的 + 平台的（同名以书为准），所以回书架总能切回主题曲。
     合并后的表按书缓存（GameAudio.useMusic 靠「同一个对象」判断「没换」，来回走不会重来） */
  var PM = (window.GAME_META && window.GAME_META.music) || { tracks: {} }, PM_THEME = (PM.theme && PM.tracks && PM.tracks[PM.theme]) ? PM.theme : "off";
  var musicCfgs = {};
  function musicCfgFor(b) {
    var k = b ? b.id : "";
    if (musicCfgs[k]) return musicCfgs[k];
    var own = (b && b.music) || {}, t = {};
    Object.keys(PM.tracks || {}).forEach(function (n) { t[n] = PM.tracks[n]; });
    Object.keys(own.tracks || {}).forEach(function (n) { t[n] = own.tracks[n]; });
    var cfg = { tracks: t, volume: typeof own.volume === "number" ? own.volume : (typeof PM.volume === "number" ? PM.volume : 0.25), fadeMs: own.fadeMs || PM.fadeMs || 800, sameAs: own.sameAs || {} };
    return (musicCfgs[k] = cfg);
  }
  function quizMusic() { return (BOOK && BOOK.music && BOOK.music.tracks && BOOK.music.tracks.day) ? "day" : PM_THEME; }
  function voicePath(who, text) { var v = window.GAME_VOICE && BOOK && window.GAME_VOICE[BOOK.id], c = v && st.ch && v[st.ch.id]; return (c && c[who + "|" + text]) || null; }
  function speak(who, text) { if (!$("vocab").hidden) return false; return GA.playVoice(voicePath(who, text)); }      // 生词表面板开着时不自动朗读（转场尾巴里打开生词表，旧流程仍会走到 showLine）
  var ICON_SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  function spkBtn(cls, label) { return '<button type="button" class="spk ' + cls + '" aria-label="' + label + '" title="' + label + '"' + (GA.voiceAvailable() ? "" : " disabled") + '>' + ICON_SPK + '</button>'; }

  /* ---------- 单词发音：清单 data/words_voice.js（window.GAME_WORDS：小写词形/短语 -> mp3）。没有文件 = 不显示喇叭；点了才请求那个 mp3 ---------- */
  var ICON_SPK_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6"/><path d="M22 9l-5 6"/></svg>';
  /* word = 玩家点到/生词表里遇到的词形；entry = [词性, 音标, 释义] 或 null（专名）。释义是「短语：解释」就念整个短语（L.speakInfo） */
  function wordBtn(word, entry, cls) {
    var file = L.wordFile(window.GAME_WORDS, word, entry);
    if (!file) return "";
    var info = L.speakInfo(word, entry), say = info.key === L.norm(word) ? word : info.text, label = "听发音：" + say;      // 单个词显示玩家点到的写法（Seattle），短语显示整个短语
    return '<button type="button" class="spk spk-word ' + cls + '" data-wf="' + esc(file) + '" data-say="' + esc(say) + '" aria-label="' + esc(label) + '" title="' + esc(label) + '" data-playing="0"' + (GA.voiceAvailable() ? "" : " disabled") + '>' + ICON_SPK + '</button>';
  }
  function paintWordBtn(b, st) {
    if (!b || !b.isConnected && st !== "end") return;
    var say = b.getAttribute("data-say") || "";
    if (st === "play") { b.classList.add("playing"); b.classList.remove("nosound"); b.setAttribute("data-playing", "1"); }
    else if (st === "end") { b.classList.remove("playing"); b.setAttribute("data-playing", "0"); }
    else if (st === "error") {
      b.classList.remove("playing"); b.classList.add("nosound"); b.setAttribute("data-playing", "0");
      b.innerHTML = ICON_SPK_OFF; b.setAttribute("aria-label", "没声音：" + say); b.title = "没声音（这个词的发音文件加载失败，点一下重试）";
    }
  }
  function onWordClick(e) {
    var b = e.target.closest && e.target.closest(".spk-word"); if (!b) return false;
    e.stopPropagation(); e.preventDefault();
    if (b.disabled) return true;
    if (b.classList.contains("nosound")) { b.classList.remove("nosound"); b.innerHTML = ICON_SPK; b.setAttribute("aria-label", "听发音：" + (b.getAttribute("data-say") || "")); b.title = "听发音：" + (b.getAttribute("data-say") || ""); }
    b.classList.add("playing"); b.setAttribute("data-playing", "1");      // 按下立刻有反馈（真的开始响之前也亮着）
    if (!GA.playWord(b.getAttribute("data-wf"), function (st) { paintWordBtn(b, st); })) paintWordBtn(b, "end");
    return true;
  }

  /* ---------- 上下文登记：每段可查词的英文挂一个 id，查词/选句时找得到它的分句释义和本句专用 gloss ---------- */
  var ctxStore = {}, ctxSeq = 0;
  function reg(info) { var id = "x" + (++ctxSeq); ctxStore[id] = info; return id; }
  function ctxElOf(node) {
    var el = node && (node.nodeType === 3 ? node.parentElement : node);
    return el && el.closest ? el.closest("[data-ctx]") : null;
  }
  function ctxOf(node) { var el = ctxElOf(node); return el ? ctxStore[el.getAttribute("data-ctx")] : null; }
  function infoOf(en, sents, gloss, who) { return { en: en, spans: L.sentenceSpans(en, sents), gloss: gloss, who: who || null }; }

  /* ---------- 状态 ---------- */
  var st = { idx: 0, ch: null, flat: [], i: 0, pending: [], lastIf: null, history: [], busy: false, typing: false, timer: null,
             mode: "idle", cur: null, bgName: null, slots: { left: null, right: null }, suppress: false, downUI: false, quizAnswers: [], quizDone: false,
             fb: false, ev: null, evSel: [], bookLoad: "idle", toastTimer: null,
             op: 0 };       // op = 「操作代号」：每次切屏/开新一关就 +1；章节启动、推进剧情的异步链在每个 await 之后核对代号，过期就停手

  var GT = window.GameTrack || { enabled: false, event: function () {}, notify: function () { return Promise.resolve(false); }, notified: function () { return false; }, markNotified: function () {} };

  /* ---------- 「这一下点击是否被吞」：全游戏唯一的一道闸 ----------
     浮层/音量面板开着时，按在它们外面那一下只负责关面板（press() 在按下时把 st.suppress 置 true）。
     这道闸在 document 的 capture 阶段、排在所有别的点击处理之前：只要这一下被吞，任何按钮/选项/小喇叭/「译」的处理函数都不会执行（stopImmediatePropagation）。
     以后新增的按钮自动受它管，不用每个处理函数各自记得去检查。 */
  document.addEventListener("click", function (e) {
    if (!st.suppress) return;
    st.suppress = false;
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);

  /* ---------- 转场 ---------- */
  var fadeEl = $("fade");
  function wait(ms) { return new Promise(function (r) { setTimeout(r, REDUCED ? 10 : ms); }); }
  var fadeSeq = 0;      // 遮罩只由「最新一次」fadeOut 对应的 fadeIn 撤掉，旧的 fadeIn 不会把新转场的遮罩提前撤掉
  async function fadeOut() { fadeSeq++; fadeEl.classList.add("on"); await wait(460); }
  async function fadeIn() { var my = fadeSeq; await wait(40); if (my === fadeSeq) fadeEl.classList.remove("on"); await wait(460); }
  /* 切屏。返回这次切屏的操作代号：调用方 await 之后用 `op === st.op` 判断自己是不是还有效（期间又切了屏就是过期，不许再往下走） */
  async function goScreen(name, before) {
    var op = ++st.op;
    st.busy = false;                // 在途的 advance() 已作废（它醒来后发现代号过期就退出，不再碰 busy）
    window.GameAudio.stopVoice();   // 离开当前页：语音立刻停
    closePop();
    await fadeOut();
    if (op !== st.op) return op;     // 淡出期间又有新的切屏：交给新的那次去换屏
    document.querySelectorAll(".screen").forEach(function (s) { s.classList.remove("active"); });
    if (before) before();
    $("screen-" + name).classList.add("active");
    await fadeIn();
    return op;
  }

  /* ---------- 变量（每本书自己的变量表，books.js 的 vars）----------
     存在每关的记录里：progress.vars[关][变量]。数字变量 = 各关记录相加（trust 一直是这样）；字符串变量 = 各关里最后一个非空值。
     重玩某一关时，这一关和之后各关的记录作废（S.clearChapterFrom），所以「读到哪一关，就只有这之前的变化」。 */
  function progress() { return S.book(BOOK.id); }
  function varDeclared(name) { return !!BOOK && !!BOOK.vars && Object.prototype.hasOwnProperty.call(BOOK.vars, name); }
  /* over = {ch, vars}：重放存档时，这一关的变量用重放出来的这份，不读存档里的 */
  function varNow(name, over) {
    if (!varDeclared(name)) return undefined;
    var def = BOOK.vars[name], numeric = typeof def === "number", p = progress(), res = def;
    ORDER.forEach(function (ch) {
      var rec = (over && over.ch === ch) ? over.vars : p.vars[ch];
      if (!rec || !Object.prototype.hasOwnProperty.call(rec, name)) return;
      var v = rec[name];
      if (numeric) { if (typeof v === "number") res += v; }
      else if (typeof v === "string" && v !== "") res = v;
    });
    return res;
  }
  function chVars() { var p = progress(); return (p.vars[st.ch.id] = p.vars[st.ch.id] || {}); }
  function addVar(name, n) { var r = chVars(); r[name] = (typeof r[name] === "number" ? r[name] : 0) + n; }
  function setVar(name, v) { chVars()[name] = v; }
  /* 选项的变量效果：trust:1（旧写法，song 一直在用）= vars:{trust:1}；vars = 加减；set = 赋值 */
  function applyEffects(o, add, set) {
    if (o.trust) add("trust", o.trust);
    if (o.vars) Object.keys(o.vars).forEach(function (n) { add(n, o.vars[n]); });
    if (o.set) Object.keys(o.set).forEach(function (n) { set(n, o.set[n]); });
  }
  /* 条件：变量 比较符 数字或标识符，如 trust>=2、kate_open >= 2、verdict == lived。标识符当字符串字面量比较（只支持 ==）。 */
  var COND_RE = /^([a-z_][a-z0-9_]*)\s*(>=|<=|==|>|<)\s*(-?\d+|[a-z_][a-z0-9_]*)$/i;
  function evalCond(expr, over) {
    var m = COND_RE.exec(String(expr).trim());
    if (!m || !varDeclared(m[1])) return false;
    var v = varNow(m[1], over), rhs = m[3], op = m[2];
    if (/^-?\d+$/.test(rhs)) {
      if (typeof v !== "number") return false;
      var n = +rhs;
      return { ">=": v >= n, "<=": v <= n, "==": v === n, ">": v > n, "<": v < n }[op];
    }
    return op === "==" && String(v) === rhs;
  }

  /* ---------- 脚本展平：[IF 条件] … [END IF] 块（数据里是 {ifblock:{cond, body:[…]}}）变成「条件不成立就跳到块尾」的跳转节点，
     这样「脚本位置」永远是一个整数，关内存档只要记它 ---------- */
  function flatOf(ch) {
    if (ch._flat) return ch._flat;
    var out = [];
    (function walk(list) {
      list.forEach(function (n) {
        if (n.ifblock) { var jz = { jz: n.ifblock.cond, to: 0 }; out.push(jz); walk(n.ifblock.body || []); jz.to = out.length; }
        else out.push(n);
      });
    })(ch.script || []);
    ch._flat = out;
    return out;
  }

  /* ---------- 背景 / 回忆滤镜 ---------- */
  function bgDef(name) { return name === "black" ? { gradient: "#000" } : (st.ch.bg[name] || {}); }      // black = 纯黑，不需要图片文件，也不用在关卡的 bg 表里定义
  function applyBg(name) {
    var def = bgDef(name);
    var layers = [];
    if (def.image) layers.push('url("' + def.image + '")');
    if (def.gradient) layers.push(def.gradient);
    $("bg").style.background = layers.join(", ");
    $("bg").style.backgroundSize = "cover";
    $("bg").style.backgroundPosition = "var(--bg-pos, center)";     // 竖屏手机在 CSS 里改 --bg-pos，横版背景图怎么裁不在 JS 里定
    st.bgName = name;
    st.slots = { left: null, right: null };
    renderSprites(null);
  }
  async function changeBg(name) {
    if (st.bgName === name) return;
    if (st.bgName === null) { applyBg(name); return; }
    await fadeOut(); applyBg(name); await fadeIn();
  }
  /* [FLASHBACK: on|off]：整个游戏画面（背景+立绘）加旧照片色调（CSS 滤镜/叠层），对话框加「回忆」小标识 */
  function setFlashback(on) {
    st.fb = !!on;
    $("screen-game").classList.toggle("flashback", st.fb);
    $("fb-badge").hidden = !st.fb;
  }

  /* ---------- 立绘：说话人亮，同场景里出现过但没在说话的暗，旁白 / Sam / 纸 / 无线电时全部变暗；没有立绘的说话人不出立绘 ---------- */
  function renderSprites(speaker) {
    ["left", "right"].forEach(function (side) {
      var img = $(side === "left" ? "spr-left" : "spr-right"), slot = st.slots[side];
      if (!slot) { img.classList.remove("show", "dim"); return; }
      var src = (SPRITES[slot.who] || {})[slot.mood];
      if (src && img.getAttribute("data-src") !== src) { img.setAttribute("data-src", src); img.src = src; img.alt = spkName(slot.who); }
      img.classList.toggle("show", speaker === slot.who);
      img.classList.toggle("dim", speaker !== slot.who);
    });
  }
  /* 背景表里写了 noSprites: true 的场景（如第 1 关的厨房：Walt 是电话里的声音，他不在这间屋里）不摆立绘，只有名牌 */
  function slotFor(line, bgName, ch) {
    var side = spk(line.who).side, bd = (((ch || st.ch || {}).bg) || {})[bgName === undefined ? st.bgName : bgName];
    if (bd && bd.noSprites) return null;
    if (side && SPRITES[line.who]) {
      var mood = line.mood && SPRITES[line.who][line.mood] ? line.mood : Object.keys(SPRITES[line.who])[0];
      return { side: side, slot: { who: line.who, mood: mood } };
    }
    return null;
  }
  function useSprite(line) {
    var s = slotFor(line);
    if (s) st.slots[s.side] = s.slot;
    renderSprites(line.who);
  }

  /* ---------- 对话框 ---------- */
  function setSpeaker(who, tag) {
    var el = $("speaker"), c = spk(who), kind = spkKind(who);
    el.className = "speaker " + who + (kind === "radio" ? " radio" : "");
    var name = c.name || "";
    if (tag) name = (name ? name + " · " : "") + tag;
    el.textContent = name;
    el.style.background = (c.bg && kind !== "radio") ? c.bg : ""; el.style.color = (c.fg && kind !== "radio") ? c.fg : "";
    $("dlg-body").classList.toggle("narration", kind === "narration");
    $("dlg-body").classList.toggle("paper", kind === "paper");        // PAPER = 纸上的字：纸张卡片样式
    $("dialog").classList.toggle("is-radio", kind === "radio");
  }
  function measureDialog() { document.documentElement.style.setProperty("--dlg-h", $("dialog").offsetHeight + 20 + "px"); }
  function setDlgText(s) {
    var el = $("dlg-text");
    if (el.firstChild) el.firstChild.nodeValue = s; else el.appendChild(document.createTextNode(s));
  }
  function showLine(l) {
    st.cur = l; st.mode = "line";
    $("dialog").classList.remove("choosing");
    setSpeaker(l.who, l.tag);
    useSprite(l);
    var id = reg(infoOf(l.en, l.sents, l.gloss, l.who));
    $("dlg-text").setAttribute("data-ctx", id);
    $("btn-tr").setAttribute("data-ctx-for", id);
    st.history.push({ who: l.who, en: l.en, ctx: id, tag: l.tag || "" });
    $("btn-spk").hidden = !voicePath(l.who, l.en);
    speak(l.who, l.en);              // 整行自动朗读；文字照旧逐字打出（两者互不等待，点一下补全文字也不打断语音）
    typeText(l.en);
    requestAnimationFrame(measureDialog);
  }
  function typeText(text) {
    clearTimeout(st.timer);
    var n = 0;
    if (REDUCED) { setDlgText(text); st.typing = false; return; }
    st.typing = true; setDlgText("");
    (function tick() {
      n += 1; setDlgText(text.slice(0, n));
      if (n >= text.length) { st.typing = false; return; }
      var ch = text[n - 1];
      st.timer = setTimeout(tick, /[.,!?…]/.test(ch) ? 110 : 20);
    })();
  }
  function finishTyping() {
    clearTimeout(st.timer); st.typing = false;
    if (st.cur) setDlgText(st.cur.en);
  }

  /* ---------- 选项（普通选择和 [VERDICT] 同一套界面；only = 只摆前 N 个选项，[VERDICT again, only the first two options]） ---------- */
  function showChoice(c, only) {
    st.mode = "choice"; st.cur = null;
    GA.stopVoice();                  // 选项摆出来等玩家选时不念
    $("dialog").classList.add("choosing");
    setSpeaker("SAM");
    renderSprites("SAM");
    var box = $("choices"); box.innerHTML = "";
    var hint = document.createElement("p");
    hint.className = "choice-hint";
    hint.textContent = isTouchUI() ? "点左边的数字选择 · 轻点单词查词 · 点「译」看整句" : "点左边的数字（或右边空白处）选择 · 双击单词查词 · 选中一句话看讲解";
    box.appendChild(hint);
    c.options.slice(0, only || c.options.length).forEach(function (o, k) {
      var d = document.createElement("div");
      d.className = "choice";
      var id = reg(infoOf(o.en, o.sents, o.gloss, "SAM"));
      d.innerHTML = '<button class="num" aria-label="选择第 ' + (k + 1) + ' 项">' + (k + 1) + '</button><span class="ctext" data-ctx="' + id + '"></span><button class="tr-btn" aria-label="整句中文和讲解" data-ctx-for="' + id + '">译</button>';
      d.querySelector(".ctext").textContent = o.en;
      d.addEventListener("click", function (e) {
        if (st.suppress) return;
        if (e.target.closest(".tr-btn")) return;
        if (e.target.closest(".ctext")) { if (lastPtr !== "touch" && noSelection()) pulse(d.querySelector(".num")); return; }     // 文字本身只查词；提醒点编号
        pick(c, k);
      });
      box.appendChild(d);
    });
    requestAnimationFrame(measureDialog);
  }
  /* 点了选项文字（没形成选区）：让左边的编号按钮脉冲一下，提醒「点这里选」。纯 CSS 动画，没有定时器 */
  function pulse(btn) {
    if (!btn) return;
    btn.classList.remove("pulse"); void btn.offsetWidth; btn.classList.add("pulse");
  }
  document.addEventListener("animationend", function (e) { if (e.target.classList && e.target.classList.contains("pulse")) e.target.classList.remove("pulse"); });
  function noSelection() { var s = window.getSelection(); return !s || s.isCollapsed || !s.toString().trim(); }
  function pick(c, k) {
    if (st.mode !== "choice" || st.dead) return;
    closePop();
    var o = c.options[k];
    st.mode = "idle";
    var p = progress(), cid = st.ch.id;
    (p.choices[cid] = p.choices[cid] || {})[c.id] = k;
    (p.picks[cid] = p.picks[cid] || []).push([c.id, k]);        // 选择记录（按顺序）：关内存档续玩时按它重放
    applyEffects(o, addVar, setVar);
    S.save();
    if (st.dead) return;             // S-2：这次 save 时发现这本书在别处被清档，onBookReset 已经把本局作废、正在退回书页：不许再往下推剧情
    st.pending = [{ who: "SAM", en: o.en, sents: o.sents, gloss: o.gloss }].concat(o.then || []);
    if (o.again) st.pending.push({ reask: c, only: o.again });      // 「再选一次，只摆前 N 个选项」
    advance();
  }

  /* ---------- 证据卡 [EVIDENCE pick=3]：卡片网格，选满 pick 张才出现确认按钮，可取消重选 ---------- */
  function cardKind(c, verdict) {
    var side = String(c.side || "");
    if (side === "both") return "BOTH";
    if (side === "lived" || side === "died") return side === verdict ? "MATCH" : "AGAINST";
    return side.toUpperCase();          // 其他 side（如 cowboy）直接对应同名回应块，不计分
  }
  /* 选好的卡（按选择顺序）-> 要播的台词（先把卡上的字当 Sam 的话摆一遍，再播这张卡对应的回应）+ score（MATCH 的张数） */
  function evidenceOutcome(ev, picked, verdict) {
    var score = 0, lines = [];
    picked.forEach(function (ci) {
      var c = ev.cards[ci], kind = cardKind(c, verdict);
      lines.push({ who: "SAM", en: c.en, sents: c.sents, gloss: c.gloss });
      if (kind === "MATCH") score++;
      ((c.responses || {})[kind] || []).forEach(function (l) { lines.push(l); });
    });
    return { score: score, lines: lines };
  }
  function showEvidence(ev) {
    st.mode = "evidence"; st.cur = null; st.ev = ev; st.evSel = [];
    GA.stopVoice(); closePop(); $("hint").classList.add("off");        // 「双击查词」提示不要叠在证据卡标题上
    $("dialog").style.visibility = "hidden";
    renderSprites(null);
    var grid = $("ev-grid"); grid.innerHTML = "";
    $("ev-title").textContent = "选出 " + ev.pick + " 张证据";
    ev.cards.forEach(function (c, i) {
      var d = document.createElement("div");
      d.className = "ev-card"; d.setAttribute("data-i", String(i));
      var id = reg(infoOf(c.en, c.sents, c.gloss, null));
      d.innerHTML = '<button type="button" class="num" aria-pressed="false" aria-label="选择第 ' + (i + 1) + ' 张证据">' + (i + 1) + '</button><span class="ctext" data-ctx="' + id + '"></span><button type="button" class="tr-btn" aria-label="整句中文和讲解" data-ctx-for="' + id + '">译</button>';
      d.querySelector(".ctext").textContent = c.en;
      d.addEventListener("click", function (e) {
        if (st.suppress) return;
        if (e.target.closest(".tr-btn")) return;
        if (e.target.closest(".ctext")) { if (lastPtr !== "touch" && noSelection()) pulse(d.querySelector(".num")); return; }     // 文字本身只查词；选卡点左边的圆钮（或卡片空白处）
        toggleCard(i);
      });
      grid.appendChild(d);
    });
    $("evidence").hidden = false; $("ev-scroll").scrollTop = 0;
    paintEvidence();
  }
  function paintEvidence() {
    var ev = st.ev, n = st.evSel.length;
    document.querySelectorAll("#ev-grid .ev-card").forEach(function (el) {
      var i = +el.getAttribute("data-i"), on = st.evSel.indexOf(i) >= 0, b = el.querySelector(".num");
      el.classList.toggle("sel", on);
      el.classList.toggle("full", !on && n >= ev.pick);
      b.textContent = on ? "✓" : String(i + 1);
      b.setAttribute("aria-pressed", String(on));
    });
    $("ev-count").textContent = "已选 " + n + " / " + ev.pick;
    $("btn-ev-confirm").hidden = n !== ev.pick;
    $("btn-ev-confirm").textContent = "确认这 " + ev.pick + " 张";
    $("btn-ev-clear").hidden = n === 0;
  }
  function toggleCard(i) {
    if (st.mode !== "evidence") return;
    var k = st.evSel.indexOf(i);
    if (k >= 0) st.evSel.splice(k, 1);
    else if (st.evSel.length < st.ev.pick) st.evSel.push(i);
    else { pulse($("ev-count")); return; }            // 已经选满：不能再加，先取消一张
    paintEvidence();
  }
  function confirmEvidence() {
    if (st.mode !== "evidence" || st.dead || !st.ev || st.evSel.length !== st.ev.pick) return;
    closePop();
    var ev = st.ev, picked = st.evSel.slice(), p = progress(), cid = st.ch.id;
    var out = evidenceOutcome(ev, picked, varNow(ev.verdictVar || "verdict"));
    (p.picks[cid] = p.picks[cid] || []).push([ev.id, picked]);
    setVar(ev.scoreVar || "score", out.score);
    S.save();
    if (st.dead) return;
    $("evidence").hidden = true; $("dialog").style.visibility = "visible";
    st.mode = "idle"; st.ev = null; st.evSel = [];
    st.pending = out.lines.slice();
    advance();
  }
  $("btn-ev-confirm").addEventListener("click", confirmEvidence);
  $("btn-ev-clear").addEventListener("click", function () { if (st.mode !== "evidence") return; st.evSel = []; paintEvidence(); });

  /* ---------- 关内存档 [SAVE: 场景名]：只记「位置 + 到此为止的选择记录」，续玩时从关首重放脚本到这个位置（replay），
     背景/音乐/回忆滤镜/立绘/变量/回看记录全都是重放出来的，不另存快照 ---------- */
  /* 场景名显示成「英文 · 中文」：中文来自数据里 save 节点的 sceneZh（没有就只显示英文） */
  function sceneLabel(chId, scene) {
    var ch = null; for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === chId) ch = CHAPTERS[i];
    if (!ch) return scene;
    var fl = flatOf(ch);
    for (var k = 0; k < fl.length; k++) if (fl[k].save === scene) return fl[k].sceneZh ? scene + " · " + fl[k].sceneZh : scene;
    return scene;
  }
  function saveCheckpoint(scene) {
    if (st.dead) return;
    var p = progress(), cid = st.ch.id;
    p.checkpoint = { chapter: cid, pos: st.i - 1, scene: scene, picks: (p.picks[cid] || []).slice() };
    S.save();
  }
  /* 返回 {i, vars, choices, bg, music, fb, history, slots, lastIf}；存档和脚本对不上（脚本改过/记录坏了）返回 null */
  function replay(ch, cp) {
    var flat = flatOf(ch), pos = cp.pos;
    if (!(flat[pos] && flat[pos].save === cp.scene)) {          // 位置对不上：按场景名找
      pos = -1;
      for (var q = 0; q < flat.length; q++) if (flat[q].save === cp.scene) { pos = q; break; }
      if (pos < 0) return null;
    }
    var sim = { i: pos + 1, vars: {}, choices: {}, bg: null, music: null, fb: false, history: [], slots: { left: null, right: null }, lastIf: null };
    var over = { ch: ch.id, vars: sim.vars }, queue = cp.picks.slice(), qi = 0;
    var addV = function (n, d) { sim.vars[n] = (typeof sim.vars[n] === "number" ? sim.vars[n] : 0) + d; };
    var setV = function (n, v) { sim.vars[n] = v; };
    var line = function (l) {
      sim.history.push({ who: l.who, en: l.en, ctx: reg(infoOf(l.en, l.sents, l.gloss, l.who)), tag: l.tag || "" });
      var s = slotFor(l, sim.bg, ch); if (s) sim.slots[s.side] = s.slot;
    };
    /* 选项后续/证据回应里的 {if}/{else}：和 advance() 走同一套判断（先 if、后 else 取反），重放才和活着玩一模一样 */
    var lines = function (arr) {
      (arr || []).forEach(function (l) {
        if (l.if) { sim.lastIf = evalCond(l.if, over); if (!sim.lastIf) return; }
        else if (l.else) { var sk2 = sim.lastIf; sim.lastIf = null; if (sk2) return; }
        line(l);
      });
    };
    var i = 0;
    while (i < pos) {
      var n = flat[i++];
      if (n.bg) { sim.bg = n.bg; sim.slots = { left: null, right: null }; }
      else if (n.music) sim.music = n.music;
      else if (n.flashback !== undefined) sim.fb = !!n.flashback;
      else if (n.jz !== undefined) { if (!evalCond(n.jz, over)) i = n.to; }
      else if (n.line) {
        var l = n.line;
        if (l.if) { sim.lastIf = evalCond(l.if, over); if (!sim.lastIf) continue; }
        else if (l.else) { var sk = sim.lastIf; sim.lastIf = null; if (sk) continue; }
        line(l);
      } else if (n.choice) {
        var c = n.choice, lim = c.options.length;
        while (true) {
          var pk = queue[qi++];
          if (!pk || pk[0] !== c.id || !Number.isInteger(pk[1]) || pk[1] >= lim || !c.options[pk[1]]) return null;       // 再选一次时只许选前 N 个
          var o = c.options[pk[1]];
          sim.choices[c.id] = pk[1];
          applyEffects(o, addV, setV);
          line({ who: "SAM", en: o.en, sents: o.sents, gloss: o.gloss });
          lines(o.then);
          if (!o.again) break;
          lim = o.again;
        }
      } else if (n.evidence) {
        var ev = n.evidence, pe = queue[qi++];
        if (!pe || pe[0] !== ev.id || !Array.isArray(pe[1]) || pe[1].length !== ev.pick || !pe[1].every(function (x, xi) { return ev.cards[x] && pe[1].indexOf(x) === xi; })) return null;
        var out = evidenceOutcome(ev, pe[1], varNow(ev.verdictVar || "verdict", over));
        setV(ev.scoreVar || "score", out.score);
        lines(out.lines);
      }
    }
    if (i !== pos || qi !== queue.length) return null;           // 位置没走到 / 选择记录没用完：对不上
    return sim;
  }

  /* ---------- 推进剧情 ---------- */
  async function advance() {
    if (st.busy) return;
    var op = st.op;                  // 本次推进属于哪个「操作」；每个 await 之后核对，过期（期间切了屏/开了新关）就直接停手
    GA.stopVoice();                  // 翻页/选了选项：上一句语音立刻停（不等转场）
    st.busy = true;
    try {
      while (true) {
        if (op !== st.op || st.dead) return;        // S-2：期间切了屏/本局被清档作废（保存时同步触发的通知也算）：不许再往下走、不许再写
        var item;
        if (st.pending.length) {
          var pi = st.pending.shift();
          if (pi.reask) { showChoice(pi.reask, pi.only); return; }
          item = { line: pi };
        } else {
          if (st.i >= st.flat.length) { showEnd(); return; }
          item = st.flat[st.i++];
        }
        if (item.bg) { await changeBg(item.bg); if (op !== st.op) return; continue; }
        if (item.music) { window.GameAudio.setMusic(item.music); continue; }
        if (item.sfx) { window.GameAudio.cue(item.sfx); continue; }
        if (item.flashback !== undefined) { setFlashback(item.flashback); continue; }
        if (item.save) { saveCheckpoint(item.save); continue; }
        if (item.jz !== undefined) { if (!evalCond(item.jz)) st.i = item.to; continue; }
        if (item.line) {
          var l = item.line;
          if (l.if) { st.lastIf = evalCond(l.if); if (!st.lastIf) continue; }
          else if (l.else) { var skip = st.lastIf; st.lastIf = null; if (skip) continue; }
          showLine(l); return;
        }
        if (item.choice) { showChoice(item.choice); return; }
        if (item.evidence) { showEvidence(item.evidence); return; }
      }
    } finally { if (op === st.op) st.busy = false; }
  }
  function showEnd() {
    if (st.dead) return;
    st.mode = "end"; st.cur = null;
    GA.stopVoice();
    var p = progress(); if (p.checkpoint) { p.checkpoint = null; S.save(); if (st.dead) return; }        // 读完了：关内存档作废（「继续」回到这一关开头）；L7
    $("end-card").hidden = false;
    $("dialog").style.visibility = "hidden";
    renderSprites(null);
  }
  /* 唯一的「下一句」入口：打字没打完就先补全，打完了才翻页。没有定时器。 */
  function goNext() {
    if (st.mode !== "line" || st.busy) return;
    closePop();
    if (st.typing) { finishTyping(); return; }
    advance();
  }

  /* 游戏页点击：文字上不翻页；其余（对话框空白、背景画面）翻页 */
  $("screen-game").addEventListener("click", function (e) {
    if (st.downUI) { st.downUI = false; return; }       // 按下在顶栏（比如拖音量滑条）、松开在别处：不算点击，不翻页
    if (st.suppress) return;
    var t = e.target;
    if (t.closest(".topbar,.history,.pop,.tr-btn,.spk,.choices,.end-card,.next-btn,.hint,.evidence,.toast")) return;
    var sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim()) return;       // 刚拖选完，不算点击
    if (t.closest(".dlg-text")) { if (st.mode === "line" && st.typing) finishTyping(); return; }
    goNext();
  });
  $("btn-next-line").addEventListener("click", function () { if (!st.suppress) goNext(); });

  /* ---------- 浮层 ---------- */
  var pop = $("pop");
  function closePop() { GA.stopWord(); popAnchor = null; if (!pop.hidden) { pop.hidden = true; pop.innerHTML = ""; pop.style.maxHeight = ""; } }
  var popAnchor = null;      // { get: () => 锚点此刻的矩形或 null, cls }；视口变化时据此重新定位
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* 摆浮层。getRect 是「锚点（被查的词/被选的句子/「译」所在的文字）此刻的矩形」的函数，不是一次性的数字：
     视口高度变了（地址栏伸缩、软键盘）要能用同一个锚点重新定位并限高；锚点不见了（元素被移走/隐藏）就关掉。 */
  function placePop(getRect, cls) {
    popAnchor = { get: getRect, cls: cls };
    pop.className = "pop " + cls; pop.hidden = false;
    layoutPop();
  }
  function anchorRect(a) {
    var r = null;
    try { r = a.get(); } catch (e) { r = null; }
    return (r && (r.width > 0 || r.height > 0) && isFinite(r.left) && isFinite(r.top)) ? r : null;
  }
  function layoutPop() {
    if (pop.hidden || !popAnchor) return;
    var rect = anchorRect(popAnchor);
    if (!rect) { closePop(); return; }      // 锚点失效：关掉，不留一个悬空的浮层
    pop.style.maxHeight = ""; pop.style.left = "0px"; pop.style.top = "0px";
    var vv = window.visualViewport;         // 可视视口（软键盘/双指缩放时和布局视口不同）；没有就退回 innerWidth/innerHeight
    var vx = vv ? vv.offsetLeft : 0, vy = vv ? vv.offsetTop : 0;
    var w = pop.offsetWidth, h = pop.offsetHeight, vw = vv ? vv.width : window.innerWidth, vh = vv ? vv.height : window.innerHeight, gap = 12;
    if (vw < 1 || vh < 1) { vx = 0; vy = 0; vw = window.innerWidth; vh = window.innerHeight; }
    var si = safeInsets(), mL = vx + 8 + si.l, mR = (window.innerWidth - vx - vw) + 8 + si.r, mT = vy + 8 + si.t, mB = (window.innerHeight - vy - vh) + 8 + si.b;      // 浮层不进刘海/底部横条/被键盘或缩放挤出去的区域
    vw = window.innerWidth; vh = window.innerHeight;
    var cx = rect.left + rect.width / 2;
    var left = Math.max(mL, Math.min(cx - w / 2, vw - w - mR));
    var spaceAbove = rect.top - gap - mT, spaceBelow = vh - rect.bottom - gap - mB;
    pop.classList.remove("above", "below");
    var above = spaceAbove >= h || spaceAbove >= spaceBelow;
    var avail = above ? spaceAbove : spaceBelow;
    if (h > avail) { pop.style.maxHeight = Math.max(avail, 40) + "px"; h = pop.offsetHeight; }   // 放不下就限高，内部滚动
    var top = above ? rect.top - gap - h : rect.bottom + gap;
    top = Math.max(mT, Math.min(top, vh - h - mB));          // 钳在视口内
    pop.classList.add(above ? "above" : "below");
    pop.style.left = left + "px"; pop.style.top = top + "px";
    pop.style.setProperty("--ax", Math.max(18, Math.min(cx - left, w - 18)) + "px");
  }
  var popEntry = null;
  function showWord(word, occ, getRect, ctx, pos) {
    var res = L.resolve(st.ch, ctx && ctx.gloss, word, occ);
    var html;
    popEntry = null;
    if (!res) html = '<div class="p-word">' + esc(word) + '</div><div class="p-zh">词表里没有这个词</div>';
    else if (res.kind === "name") html = '<div><span class="p-word">' + esc(word) + '</span>' + wordBtn(word, null, "spk-pw") + '</div><div class="p-zh">' + (res.note ? "人名 / 地名：" + esc(res.note) : "人名 / 地名，不用查") + '</div>';
    else {
      var e = res.entry;
      var pl = res.kind === "form" ? res.lemma : (res.kind === "gloss" && (st.ch.forms || {})[L.norm(word)] && (st.ch.dict || {})[(st.ch.forms || {})[L.norm(word)]] ? st.ch.forms[L.norm(word)] : null);      // 点到的是变形：音标是原形的，要标出来（和生词表「原形 + 遇到的是」一致）
      var ipaTxt = pl && pl !== L.norm(word) ? "原形 " + pl + " " + e[1] : e[1];
      html = '<div><span class="p-word">' + esc(word) + '</span><span class="p-ipa">' + esc(ipaTxt) + '</span>' + wordBtn(word, e, "spk-pw") + '</div>' +
             '<div><span class="p-pos">' + esc(e[0]) + '</span><span class="p-zh">' + esc(e[2]) + '</span></div>';
      if (res.kind === "form") html += '<div class="p-form">' + esc(word) + ' 是 ' + esc(res.lemma) + ' 的变形（上面的音标是原形 ' + esc(res.lemma) + ' 的，' + esc(word) + ' 本身的读音可能不同）</div>';
      if (res.kind === "gloss") html += '<div class="p-form">这里的意思（本句专用）</div>';
      popEntry = vocabEntryFor(res, word, ctx, pos);
      if (popEntry) html += '<div class="p-vocab"><button type="button" class="p-add" aria-pressed="false"></button></div>';
    }
    pop.innerHTML = html;
    S.vocab.sync(); renderVocabCount(); paintAddBtn();      // L3：打开浮层这一刻同步一次磁盘（别的页删/加了词，按钮状态才对）
    placePop(getRect, "pop-word");
  }
  /* ---------- 生词表 ---------- */
  /* 词条＝浮层里显示的那一条（原形 + 本句释义）+ 点的那个变形 + 这一句英文/中文 + 关卡 */
  function vocabEntryFor(res, word, ctx, pos) {
    if (!ctx || !st.ch) return null;
    var e = res.entry, w = L.norm(word), lemma = res.lemma, forms = st.ch.forms || {}, dict = st.ch.dict || {};
    if (res.kind === "gloss" && forms[w] && dict[forms[w]]) lemma = forms[w];      // 本句专用释义也记到原形下
    var spans = ctx.spans || [], sp = null;
    for (var i = 0; i < spans.length; i++) if (pos >= spans[i].start && pos < spans[i].end) { sp = spans[i]; break; }
    if (!sp && spans.length) sp = spans[spans.length - 1];
    return { word: lemma, form: w, pos: String(e[0]), ipa: String(e[1]), zh: String(e[2]),
             sent: sp ? sp.en : ctx.en, sentZh: sp ? sp.zh : "", chapter: st.ch.id, book: BOOK ? BOOK.id : S.LEGACY_BOOK, at: Date.now() };
  }
  function paintAddBtn() {
    var b = pop.querySelector(".p-add"); if (!b || !popEntry) return;
    var has = S.vocab.has(popEntry);
    b.textContent = has ? "已在生词表 ✓" : "＋生词";
    b.classList.toggle("on", has);
    b.setAttribute("aria-pressed", String(has));
    b.title = has ? "再点一下移除" : "加入生词表";
  }
  pop.addEventListener("click", function (e) {
    if (onWordClick(e)) return;
    var sp = e.target.closest(".spk-pop");
    if (sp) {                        // 只念这一句：不翻页、不关浮层
      e.stopPropagation(); sp.blur();
      var blk = sp.closest(".p-s"), en = blk && blk.getAttribute("data-en");
      if (popCtx && en) speak(popCtx.who, en);
      return;
    }
    var b = e.target.closest(".p-add"); if (!b || !popEntry) return;
    e.stopPropagation();
    S.vocab.sync();      // L3：点按钮这一刻同步一次磁盘
    if (S.vocab.has(popEntry)) S.vocab.remove(popEntry); else S.vocab.add(popEntry);
    paintAddBtn(); renderVocabCount();
    if (!$("vocab").hidden) renderVocab();
  });
  function renderVocabCount() {
    var n = S.vocab.count();
    $("btn-vocab").textContent = "生词 " + n;
    $("btn-vocab-title").textContent = "生词表（" + n + "）";
    $("btn-vocab-shelf").textContent = "生词表（" + n + "）";
  }
  /* 每条生词标出来自哪本书哪一关；没有 book 的旧条目（vsane 已归到 song）；书/关不在登记里就写「?」 */
  function vocabSource(it) {
    var b = Lib.book(it.book || S.LEGACY_BOOK), ci = b ? b.chapters.indexOf(it.chapter) : -1;
    return (b ? "《" + b.nameZh + "》" : "《?》") + "第 " + (ci >= 0 ? ci + 1 : "?") + " 关";
  }
  function hiSentence(sent, form) {
    var out = "", pos = 0;
    L.tokens(sent).forEach(function (t) {
      out += esc(sent.slice(pos, t.start));
      out += t.word === form ? "<mark>" + esc(t.text) + "</mark>" : esc(t.text);
      pos = t.end;
    });
    return out + esc(sent.slice(pos));
  }
  /* 例句可听：复用该句已有的句子配音（按「书/关/句子原文」在 GAME_VOICE 里找；测验题干/选项没配音 = 不显示） */
  var sentIdx = {};
  function sentVoice(it) {
    var bk = it.book || S.LEGACY_BOOK, ck = bk + "/" + it.chapter, v = window.GAME_VOICE && window.GAME_VOICE[bk], c = v && v[it.chapter];
    if (!c) return null;
    var idx = sentIdx[ck];
    if (!idx || idx.src !== c) { idx = { src: c, map: Object.create(null) }; Object.keys(c).forEach(function (k) { var i = k.indexOf("|"); var t = k.slice(i + 1); if (!idx.map[t]) idx.map[t] = c[k]; }); sentIdx[ck] = idx; }
    return idx.map[it.sent] || null;
  }
  function sentBtn(it) {
    var f = sentVoice(it); if (!f) return "";
    return '<button type="button" class="spk spk-sent" data-sf="' + esc(f) + '" aria-label="听这个例句" title="听这个例句"' + (GA.voiceAvailable() ? "" : " disabled") + '>' + ICON_SPK + '</button>';
  }
  $("vocab-list").addEventListener("click", function (e) {
    if (onWordClick(e)) return;
    var b = e.target.closest && e.target.closest(".spk-sent"); if (!b) return;
    e.stopPropagation(); if (!b.disabled) GA.playVoice(b.getAttribute("data-sf"));
  });
  function renderVocab() {
    var list = S.vocab.list().reverse(), box = $("vocab-list");      // 加入时间倒序
    $("vocab-title").textContent = "生词表（" + list.length + "）";
    box.innerHTML = "";
    $("btn-vocab-export").disabled = !list.length;
    resetClearBox();
    if (!list.length) {
      var p = document.createElement("p"); p.className = "v-empty";
      p.textContent = "还没有生词。读的时候双击一个单词，在弹出的浮层里点「＋生词」，它就会存到这里。";
      box.appendChild(p); return;
    }
    list.forEach(function (it) {
      var d = document.createElement("div"); d.className = "v-item";
      d.innerHTML = '<div class="v-top"><span class="v-word">' + esc(it.word) + '</span><span class="v-ipa">' + esc(it.ipa) + '</span>' + wordBtn(it.form || it.word, [it.pos, it.ipa, it.zh], "spk-vw") +
        (it.form && it.form !== it.word.toLowerCase() ? '<span class="v-form">遇到的是 ' + esc(it.form) + '</span>' : '') +
        '<button type="button" class="v-del" aria-label="删除 ' + esc(it.word) + '">删除</button></div>' +
        '<div class="v-mean"><span class="v-pos">' + esc(it.pos) + '</span><span class="v-zh">' + esc(it.zh) + '</span></div>' +
        '<div class="v-sent' + (sentVoice(it) ? ' has-spk' : '') + '"><span class="v-sent-t">' + hiSentence(it.sent, it.form) + '</span>' + sentBtn(it) + '</div><div class="v-sentzh">' + esc(it.sentZh) + '</div>' +
        '<div class="v-src">' + esc(vocabSource(it)) + '</div>';
      d.querySelector(".v-del").addEventListener("click", function () { S.vocab.remove(it); renderVocab(); renderVocabCount(); });
      box.appendChild(d);
    });
  }
  function resetClearBox() {
    var b = $("vocab-clear-box");
    b.innerHTML = '<button id="btn-vocab-clear" class="btn btn-ghost btn-sm">清空生词表</button>';
    $("btn-vocab-clear").disabled = !S.vocab.count();
    $("btn-vocab-clear").addEventListener("click", function () {
      b.innerHTML = '<span class="vocab-ask">确定清空全部 ' + S.vocab.count() + ' 个生词？</span> <button id="btn-vocab-clear-yes" class="btn btn-danger btn-sm">确定清空</button> <button id="btn-vocab-clear-no" class="btn btn-ghost btn-sm">取消</button>';
      $("btn-vocab-clear-yes").addEventListener("click", function () { S.vocab.clear(); renderVocab(); renderVocabCount(); });
      $("btn-vocab-clear-no").addEventListener("click", resetClearBox);
    });
  }
  function openVocab() {
    GA.stopVoice(); closePop(); closeVol(); renderVocab();
    var bks = {}; S.vocab.list().forEach(function (it) { bks[it.book || S.LEGACY_BOOK] = 1; });
    Object.keys(bks).forEach(function (id) { if (Lib.loadVoice) Lib.loadVoice(id).then(function () { if (!$("vocab").hidden) { var sc = $("vocab-list").scrollTop; renderVocab(); $("vocab-list").scrollTop = sc; } }); });
    $("vocab").hidden = false;
    $("vocab-list").scrollTop = 0;
    $("btn-vocab-close").focus();
  }
  function closeVocab() { if ($("vocab").hidden) return; GA.stopWord(); $("vocab").hidden = true; closePop(); var a = document.activeElement; if (a && a.blur) a.blur(); }
  /* Anki 导入文本：#separator:tab / #html:false 两行文件头，一行一词，字段 = 单词、音标、词性+释义、例句原文、例句中文 */
  function ankiClean(x) { return String(x).replace(/[\t\r\n\v\f\u2028\u2029]+/g, " ").trim(); }
  function vocabTsv() {
    var lines = ["#separator:tab", "#html:false"];
    S.vocab.list().forEach(function (it) {
      lines.push([it.word, it.ipa, it.pos + " " + it.zh, it.sent, it.sentZh].map(ankiClean).join("\t"));
    });
    return lines.join("\n") + "\n";
  }
  function exportVocab() {
    if (!S.vocab.count()) return;
    var d = new Date(), pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var name = "vocab-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + ".txt";
    if (lastPtr === "touch" && navigator.share && typeof File === "function") {      // 手机：a[download] 不可靠，能分享就走系统分享（可存到「文件」、发给 Anki 等）
      try {
        var f = new File([vocabTsv()], name, { type: "text/plain" });
        if (!navigator.canShare || navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: "生词表" }).catch(function (err) { if (!err || err.name !== "AbortError") downloadVocab(name); });
          return;
        }
      } catch (e) { /* 退回下载 */ }
    }
    downloadVocab(name);
  }
  function downloadVocab(name) {
    var url = URL.createObjectURL(new Blob([vocabTsv()], { type: "text/plain;charset=utf-8" }));
    var a = document.createElement("a"); a.href = url; a.download = name; a.style.display = "none";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  /* spans：选中的那几句（或「译」按钮给的整行）；每句有自己的中文，有讲解才显示「讲解」 */
  var popCtx = null;
  function showSentences(spans, getRect, ctx) {
    var html = "";
    popCtx = ctx && ctx.who ? ctx : null;
    if (!spans || !spans.length) html = '<div class="p-note">这一句没有单独的讲解，可以双击里面的词逐个查。</div>';
    spans.forEach(function (s, k) {
      html += '<div class="p-s' + (k ? " p-s-next" : "") + '" data-en="' + esc(s.en) + '">';
      if (spans.length > 1) html += '<div class="p-en">' + esc(s.en) + '</div>';
      if (popCtx && voicePath(popCtx.who, s.en)) html += '<div class="p-spk">' + spkBtn("spk-pop", "只听这一句") + '<span class="p-spk-t">只听这一句</span></div>';
      html += '<div class="p-label">整句意思</div><div class="p-zhs">' + esc(s.zh) + '</div>';
      if (s.note) html += '<div class="p-label">讲解</div><div class="p-note">' + esc(s.note) + '</div>';
      html += '</div>';
    });
    pop.innerHTML = html;
    placePop(getRect, "pop-sent");
  }
  /* 选区在其文字节点里的字符偏移（每段可查词文字只有一个文字节点） */
  function offsetIn(node, off) {
    if (node.nodeType === 3 && node.parentElement && node.parentElement.hasAttribute("data-ctx")) return off;
    return 0;
  }

  /* 双击：取被选中的那个词，按它在本句里「第几次出现」查本句专用释义。
     浏览器偶尔会把紧挨单个字母的逗号选成「词」（比如 C, A, G, E 里点 A 的右半边），这时改用鼠标位置找最近的词。 */
  document.addEventListener("dblclick", function (e) {
    if (lastPtr === "touch") return;             // 触摸补发/双击缩放产生的 dblclick：触屏的查词走轻点，不走这里
    if (pop.contains(e.target)) return;
    var sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    var ctx = ctxOf(sel.anchorNode);
    if (!ctx) return;
    var range = sel.getRangeAt(0), tok = null;
    if (/[A-Za-z]/.test(sel.toString())) tok = L.tokenAt(ctx.en, offsetIn(range.startContainer, range.startOffset));
    if (!tok) {
      var r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
      if (!r || r.startContainer.nodeType !== 3 || ctxOf(r.startContainer) !== ctx) return;
      tok = L.tokenAt(ctx.en, r.startOffset);
      if (!tok) return;
      range = document.createRange(); range.setStart(r.startContainer, tok.start); range.setEnd(r.startContainer, tok.end);
      sel.removeAllRanges(); sel.addRange(range);
    }
    var wr = range.cloneRange();
    showWord(tok.text, tok.occ, function () { return wr.getBoundingClientRect(); }, ctx, tok.start);
  });
  /* 选中一句话：显示选中的那几句各自的中文和讲解。
     单个词：双击（detail>=2）交给 dblclick 查词；拖选单个词时，只有它恰好是一个完整分句（Tick. / Sure.）才显示句子解释。 */
  function stripEnd(s) { return s.replace(/[.,!?"”:;…]+$/, "").trim(); }
  document.addEventListener("mouseup", function (e) {
    if (lastPtr === "touch") return;             // 触摸补发的 mouseup：忽略
    if (pop.contains(e.target) || e.target.closest(".tr-btn,.spk")) return;
    var detail = e.detail;
      var sel = window.getSelection();          // mouseup 时选区已经定稿，直接读，不用定时器
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
      var txt = sel.toString().trim();
      if (!txt) return;
      var oneWord = /^[A-Za-z'\u2019]+[.,!?"”:;]*$/.test(txt);
      if (oneWord && detail >= 2) return;
      var ctx = ctxOf(sel.anchorNode);
      if (!ctx || ctxOf(sel.focusNode) !== ctx) return;
      var range = sel.getRangeAt(0), spans = ctx.spans, picked;
      if (range.startContainer === range.endContainer && range.startContainer.nodeType === 3) {
        var a = range.startOffset, b = range.endOffset;
        picked = spans.filter(function (s) { return s.start < b && s.end > a && ctx.en.slice(Math.max(a, s.start), Math.min(b, s.end)).trim(); });
      } else picked = spans;
      if (oneWord && !(picked.length === 1 && stripEnd(picked[0].en) === stripEnd(txt))) return;
      var sr = range.cloneRange();
      showSentences(picked.length ? picked : spans, function () { return sr.getBoundingClientRect(); }, ctx);
  });
  /* 「译」按钮：整行翻译（手机替代；电脑也能用） */
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".tr-btn");
    if (!b) return;
    e.stopPropagation(); e.preventDefault(); b.blur();
    var id = b.getAttribute("data-ctx-for"), ctx = ctxStore[id];
    var host = document.querySelector('[data-ctx="' + id + '"]') || b;
    window.getSelection().removeAllRanges();
    showSentences(ctx ? ctx.spans : [], function () { return host.getBoundingClientRect(); }, ctx);
    st.suppress = false;
  }, true);
  /* 每次按下鼠标：弹层开着、这一下落在弹层外 → 关弹层、清选区，并且这次点击不触发翻页/选择。
     标记只管这一次点击：下一次 mousedown 重新判定，click 处理完也会清零，不靠定时器。 */
  /* 返回 true = 这一下按在弹层/面板外面，只用来关它们（触屏的轻点据此不再查词） */
  function press(e) {
    st.downUI = !!(e.target.closest && e.target.closest(".topbar"));
    var swallow = false;
    if (!$("vol-panel").hidden && !e.target.closest(".vol-wrap")) { closeVol(); swallow = true; }
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest(".tr-btn,.spk")) {
      closePop();
      var sl = window.getSelection(); if (sl) sl.removeAllRanges();
      swallow = true;
    }
    if (swallow) st.suppress = true;
    else if (pop.hidden) st.suppress = false;
    return swallow;
  }
  document.addEventListener("mousedown", function (e) { if (lastPtr !== "touch") press(e); }, true);       // 触摸补发的 mousedown 忽略：触摸在 pointerdown 里已经处理过
  document.addEventListener("click", function () { st.suppress = false; });
  /* ---------- 触屏：轻点英文单词 = 查词 ----------
     一次轻点 = pointerdown + pointerup（触摸，位移 < 10px）。浮层/音量面板开着时，这一下只负责关它们（和鼠标一样），不查词。
     查词在 pointerup 里做；之后浏览器补发的 mousedown/mouseup/click：mouse 两个被 lastPtr 挡掉，click 落在文字上本来就不翻页、不选择。
     不用长按（会和系统的拷贝/查询菜单打架），也不制造选区（iOS 上程序选中文字会弹系统菜单）。 */
  var tap = null;
  document.addEventListener("pointerdown", function (e) {
    var touchLike = e.pointerType === "touch" || e.pointerType === "pen";
    lastPtr = touchLike ? "touch" : "mouse";
    root.setAttribute("data-input", touchLike ? "touch" : "mouse");
    if (!touchLike) { tap = null; return; }
    var swallow = press(e);
    tap = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, swallow: swallow } : null;
  }, true);
  document.addEventListener("pointercancel", function (e) { if (tap && e.pointerId === tap.id) tap = null; }, true);
  /* 点中的是哪个词：在这段文字的每个词的矩形里找离手指最近的（词跨行折断时每一段都算），太远不算 */
  function wordAtPoint(el, x, y) {
    var ctx = ctxStore[el.getAttribute("data-ctx")], nd = el.firstChild;
    if (!ctx || !nd || nd.nodeType !== 3) return null;
    var len = nd.nodeValue.length, best = null, bd = 1e9;
    L.tokens(ctx.en).forEach(function (t) {
      if (t.end > len) return;                                         // 打字机还没打到这里
      var r = document.createRange(); r.setStart(nd, t.start); r.setEnd(nd, t.end);
      Array.prototype.forEach.call(r.getClientRects(), function (b, k) {
        var dx = x < b.left ? b.left - x : (x > b.right ? x - b.right : 0), dy = y < b.top ? b.top - y : (y > b.bottom ? y - b.bottom : 0), d = Math.sqrt(dx * dx + dy * dy);
        if (d < bd) {
          bd = d;
          best = { tok: t, rect: b, ctx: ctx, get: function () {       // 视口变了要重新量：用同一个词、同一段折行（第 k 个矩形）
            var rr = document.createRange(); rr.setStart(nd, t.start); rr.setEnd(nd, t.end);
            var rs = rr.getClientRects(); return rs[k] || rs[0] || null;
          } };
        }
      });
    });
    return best && bd <= 28 ? best : null;
  }
  document.addEventListener("pointerup", function (e) {
    var t0 = tap; tap = null;
    if (!t0 || e.pointerId !== t0.id || (e.pointerType !== "touch" && e.pointerType !== "pen")) return;
    if (t0.swallow) return;                                           // 这一下只是关弹层
    if (Math.abs(e.clientX - t0.x) > 10 || Math.abs(e.clientY - t0.y) > 10) return;      // 拖动/滚动，不是轻点
    if (pop.contains(e.target) || !e.target.closest) return;
    var el = e.target.closest("[data-ctx]"); if (!el) return;
    var hit = wordAtPoint(el, e.clientX, e.clientY); if (!hit) return;
    showWord(hit.tok.text, hit.tok.occ, hit.get, hit.ctx, hit.tok.start);
  }, true);

  /* ---------- 回看 ---------- */
  function histWho(h) {
    var k = spkKind(h.who), n = spkName(h.who);
    if (k === "paper") return "纸上的字";
    if (h.tag) n = (n ? n + " · " : "") + h.tag;
    return n || "旁白";
  }
  function openHistory() {
    closePop();
    var box = $("history-list"); box.innerHTML = "";
    st.history.forEach(function (h) {
      var d = document.createElement("div"); d.className = "h-item " + h.who + (spkKind(h.who) === "paper" ? " is-paper" : "");
      var hasV = !!voicePath(h.who, h.en);
      d.innerHTML = '<span class="h-who">' + esc(histWho(h)) + (hasV ? spkBtn("spk-hist", "听这一行") : "") + '</span><span class="h-text" data-ctx="' + h.ctx + '"></span>';
      d.querySelector(".h-text").textContent = h.en;
      var hb = d.querySelector(".spk-hist");
      if (hb) hb.addEventListener("click", function (e) { e.stopPropagation(); hb.blur(); speak(h.who, h.en); });
      box.appendChild(d);
    });
    $("history").hidden = false;
    box.scrollTop = box.scrollHeight;
  }
  function closeHistory() { GA.stopWord(); $("history").hidden = true; closePop(); }

  /* ---------- 书架（首页）：一本书一张封面卡 ---------- */
  var ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
  var HEX_RE = /^#[0-9a-fA-F]{3,8}$/;
  function themeColor(v, d) { return typeof v === "string" && HEX_RE.test(v) ? v : d; }
  /* 有效解锁数（第 20 轮）：max(存档 unlocked, 从第 1 关起连续已通过的关数 + 1)，钳到当前可玩关数；不再只信存档（老玩家通关时只有 1 关可玩，存档被钳在 1） */
  function effUnlocked(p, ids) {
    var chain = 0; while (chain < ids.length && p.passed[ids[chain]]) chain++;
    return Math.max(1, Math.min(Math.max(p.unlocked, chain + 1), ids.length));
  }
  /* 「继续」/进度指向哪一关（第 20 轮）：最后玩的关已通过、且下一关已可玩（ready 且已解锁，top = 最高可玩下标）→ 下一关；否则原样 */
  function advanceIdx(p, ids, li, top) { return (ids[li] && p.passed[ids[li]] && li + 1 <= top) ? li + 1 : li; }
  /* 「继续」指向哪一关（第 21 轮，书架进度文字与书页「继续」共用）：存档点所在关（在 ids 里且下标 < eff）优先，否则 advanceIdx */
  function continueIdx(p, ids, eff) {
    var top = eff - 1, cp = p.checkpoint, ci = cp ? ids.indexOf(cp.chapter) : -1;
    if (ci >= 0 && ci < eff) return ci;
    return advanceIdx(p, ids, (p.lastChapter !== null && p.lastChapter <= top) ? p.lastChapter : top, top);
  }
  function bookProgressText(b) {
    var p = S.peek(b.id), n = b.chapters.length;
    if (!p.started) return "未开始";
    var ids = Lib.ready(b.id), ci = continueIdx(p, ids, effUnlocked(p, ids));
    var done = b.chapters.every(function (c) { return p.passed[c]; });
    return "读到第 " + (ci + 1) + " 关 / 共 " + n + " 关" + (done ? " · 已通关" : "");
  }
  function renderShelf() {
    renderRoNote();
    GA.setMusic(PM_THEME);
    var ul = $("shelf-list"); ul.innerHTML = "";
    Lib.books.forEach(function (b) {
      var t = b.theme || {}, soon = b.status !== "open", li = document.createElement("li"), btn = document.createElement("button");
      li.className = "shelf-item";
      btn.type = "button"; btn.className = "book-card" + (soon ? " soon" : ""); btn.setAttribute("data-book", b.id);
      btn.disabled = soon;
      var cover = '<span class="book-cover motif-' + esc(t.motif || "moon") + '" style="--c1:' + themeColor(t.from, "#0b1a3a") + ';--c2:' + themeColor(t.to, "#3a2f56") + ';--ac:' + themeColor(t.accent, "#e8b84f") + '">' +
        '<span class="bc-art" aria-hidden="true"></span><span class="bc-title"><b>' + esc(b.nameZh) + '</b><i>' + esc(b.nameEn) + '</i></span>' +
        (soon ? '<span class="bc-q" aria-hidden="true">?</span><span class="bc-ribbon" aria-hidden="true">敬请期待</span>' : '') + '</span>';
      var tags = (b.tags || []).map(function (x) { return '<em class="bk-tag">' + esc(x) + '</em>'; }).join("");
      btn.innerHTML = cover + '<span class="book-info"><b class="bk-zh">' + esc(b.nameZh) + '</b><i class="bk-en">' + esc(b.nameEn) + '</i><span class="bk-tags">' + tags + '</span>' +
        '<span class="bk-blurb">' + esc(b.blurb || "") + '</span>' +
        (b.difficulty ? '<span class="bk-diff">' + esc(b.difficulty) + '</span>' : '') +
        '<span class="bk-prog">' + (soon ? "敬请期待" : esc(bookProgressText(b))) + '</span></span>';
      if (b.cover) {        // 有封面图就盖在 CSS 封面上面；加载失败就拿掉，露出 CSS 封面
        var im = new Image(), cv = btn.querySelector(".book-cover");
        im.className = "bc-img"; im.alt = ""; im.decoding = "async";
        im.onload = function () { cv.classList.add("has-img"); };
        im.onerror = function () { if (im.parentNode) im.parentNode.removeChild(im); };
        im.src = b.cover; cv.insertBefore(im, cv.firstChild);
      }
      if (!soon) btn.addEventListener("click", function () { openBook(b.id); });
      li.appendChild(btn); ul.appendChild(li);
    });
  }

  /* ---------- 书页（一本书的标题页） ---------- */
  function unlockedCount() { return effUnlocked(progress(), ORDER); }
  /* 「继续」进哪一关：有关内存档就回存档那一关；否则最后玩的那一关（必须在已解锁范围内），否则已解锁的最高一关 */
  function resumable() {
    var cp = progress().checkpoint;
    if (!cp || !CHAPTERS.length) return null;
    var ci = ORDER.indexOf(cp.chapter);
    return (ci >= 0 && ci < unlockedCount()) ? cp : null;
  }
  function continueIndex() {
    var cp = resumable();
    if (cp) return ORDER.indexOf(cp.chapter);
    return continueIdx(progress(), ORDER, unlockedCount());
  }
  function renderBookPage() {
    var b = BOOK; if (!b) return;
    renderRoNote();
    GA.setMusic(PM_THEME);
    var sv = progress(), ul = $("chapter-list"), unlocked = unlockedCount(), t = b.theme || {};
    $("book-eyebrow").textContent = "English Mystery Novel · 悬疑英语小说";
    document.querySelector("#book-title .t-zh").textContent = b.nameZh;
    document.querySelector("#book-title .t-en").textContent = b.nameEn;
    $("book-tags").innerHTML = (b.tags || []).map(function (x) { return '<em class="bk-tag">' + esc(x) + '</em>'; }).join("");
    $("book-tagline").textContent = b.tagline || b.blurb || "";
    $("book-diff").textContent = b.difficulty ? "难度：" + b.difficulty : "";
    var tb = document.querySelector("#screen-book .title-bg");
    tb.style.background = "linear-gradient(180deg, " + themeColor(t.from, "#0b1a3a") + " 0%, " + themeColor(t.to, "#3a2f56") + " 100%)";
    ul.innerHTML = "";
    if (st.bookLoad === "loading" || st.bookLoad === "error") {
      var msg = document.createElement("li");
      msg.className = "chapter-soon chapter-load";
      msg.innerHTML = st.bookLoad === "loading" ? '<span class="chapter-meta"><b>载入中…</b></span>' : '<span class="chapter-meta"><b>载入失败，检查一下网络</b></span><button type="button" id="btn-book-retry" class="btn btn-ghost btn-sm">重试</button>';
      ul.appendChild(msg);
      var rb = $("btn-book-retry"); if (rb) rb.addEventListener("click", function () { loadCurrentBook(); });
      $("btn-start").textContent = st.bookLoad === "loading" ? "载入中…" : "载入失败"; $("btn-start").disabled = true;
      return;
    }
    $("btn-start").disabled = false;
    var cp = resumable();
    CHAPTERS.forEach(function (ch, i) {
      var open = i < unlocked, passed = !!sv.passed[ch.id], hasCp = !!(cp && cp.chapter === ch.id);
      var li = document.createElement("li");
      var bt = document.createElement("button");
      bt.className = "chapter-item"; bt.disabled = !open;
      bt.innerHTML = '<span class="chapter-no">' + (i + 1) + '</span><span class="chapter-meta"><b>' + esc(ch.title) + '</b><span>' + esc(ch.titleZh) + '</span>' + (hasCp ? '<span class="chapter-cp">存档：' + esc(sceneLabel(cp.chapter, cp.scene)) + '</span>' : '') + '</span>' +
        '<span class="chapter-state ' + (passed && open ? "passed" : "") + '">' + (open ? (hasCp ? "从头开始" : (passed ? ICON_OK + "已通过" : "可以开始")) : ICON_LOCK + "未解锁") + '</span>';
      if (hasCp) bt.setAttribute("aria-label", "第 " + (i + 1) + " 关 " + ch.title + "，从头开始这一关");
      if (open) bt.addEventListener("click", function () { startChapter(i); });        // 点关卡列表 = 从这一关开头开始（续玩走「继续」按钮）
      li.appendChild(bt); ul.appendChild(li);
    });
    /* 连载中的书：末尾一格「第 N 关 · 敬请期待」：不是按钮（不可点、不进 Tab 顺序），N = 关卡数 + 1，加关自动变 */
    var pendingN = b.chapters.length - ORDER.length;
    for (var pi = ORDER.length; pi < b.chapters.length; pi++) {       // 还没做好的关：一格「制作中」，不是按钮（不可点、不进 Tab 顺序）
      var pl = document.createElement("li");
      pl.className = "chapter-soon chapter-wip";
      pl.innerHTML = '<span class="chapter-no" aria-hidden="true">' + (pi + 1) + '</span><span class="chapter-meta"><b>第 ' + (pi + 1) + ' 关 · 制作中</b></span>';
      ul.appendChild(pl);
    }
    if (b.ongoing && !pendingN) {
      var soon = document.createElement("li");
      soon.className = "chapter-soon";
      soon.innerHTML = '<span class="chapter-no" aria-hidden="true">' + (CHAPTERS.length + 1) + '</span><span class="chapter-meta"><b>第 ' + (CHAPTERS.length + 1) + ' 关 · 敬请期待</b></span>';
      ul.appendChild(soon);
    }
    $("btn-start").textContent = sv.started ? (cp ? "继续：第 " + (continueIndex() + 1) + " 关 · " + sceneLabel(cp.chapter, cp.scene) : "继续：第 " + (continueIndex() + 1) + " 关（从这一关开头开始）") : "开始";
    var first = CHAPTERS[0] && CHAPTERS[0].bg[Object.keys(CHAPTERS[0].bg)[1] || Object.keys(CHAPTERS[0].bg)[0]];
    if (first) tb.style.background = (first.image ? 'url("' + first.image + '") center/cover, ' : "") + first.gradient;
  }
  /* 载入回调：只改状态；只有「书页还是当前屏幕」才重画（离开书页后回调才到，不许再切音乐/重画） */
  function finishLoad(id, chs, failed) {
    if (!BOOK || BOOK.id !== id) return;
    if (failed) st.bookLoad = "error"; else { CHAPTERS = chs; ORDER = Lib.ready(id); st.bookLoad = "ok"; }
    if ($("screen-book").classList.contains("active") && !st.opening) renderBookPage();
  }
  function loadCurrentBook() {
    var b = BOOK; if (!b) return;
    if (Lib.loaded(b.id)) { finishLoad(b.id, Lib.chapters(b.id)); return; }
    st.bookLoad = "loading"; renderBookPage();
    Lib.load(b.id).then(function (chs) { finishLoad(b.id, chs); }, function () { finishLoad(b.id, null, true); });
  }
  /* 换上这本书：登记信息、立绘表、说话人表、音乐表。要在点击回调里同步调用（音频解锁）。 */
  function setBook(b) {
    BOOK = b; ORDER = Lib.ready(b.id);
    CHAPTERS = Lib.loaded(b.id) ? Lib.chapters(b.id) : [];
    SPRITES = b.sprites || {}; SPEAKERS = b.speakers || {};
    st.bookLoad = Lib.loaded(b.id) ? "ok" : "loading";
    GA.useMusic(musicCfgFor(b));
    var mv = S.settings().musicVol; if (mv !== null) GA.setVolume(mv);
    paintVol();
  }
  async function openBook(id) {
    var b = Lib.book(id);
    if (!b || b.status !== "open" || st.opening) return;
    st.opening = true;
    try {
      setBook(b);
      GT.event("book_open", b.id);
      var pr = Lib.loaded(id) ? null : Lib.load(id);
      var opened = false;
      if (pr) pr.then(function (chs) { if (opened) finishLoad(id, chs); else if (BOOK && BOOK.id === id) { CHAPTERS = chs; ORDER = Lib.ready(id); st.bookLoad = "ok"; } },
                      function () { if (opened) finishLoad(id, null, true); else if (BOOK && BOOK.id === id) st.bookLoad = "error"; });
      await goScreen("book", renderBookPage);
      opened = true;
    } finally { st.opening = false; }
  }

  /* ---------- 开一关（resume = 关内存档：从关首重放到存档位置，不是从头） ---------- */
  async function startChapter(idx, cp) {
    var ch = CHAPTERS[idx], ep0 = progress().epoch || "", gone = false;      // L5：记下开局时这本书的 epoch；转场里被别处清档了就放弃开局
    clearTimeout(st.timer);
    var sim = cp ? replay(ch, cp) : null;
    var p = progress();
    if (sim) { p.picks[ch.id] = cp.picks.slice(); p.vars[ch.id] = sim.vars; p.choices[ch.id] = sim.choices; }
    else S.clearChapterFrom(BOOK.id, ORDER, idx);   // 从关首重玩：这一关和之后各关留下的变量/选择作废，关内存档作废
    p.started = true; p.lastChapter = idx; S.save();
    var op = await goScreen("game", function () {
      if ((progress().epoch || "") !== ep0) { gone = true; st.dead = true; st.mode = "idle"; return; }
      st.idx = idx; st.ch = ch; st.flat = flatOf(ch); st.i = sim ? sim.i : 0; st.pending = []; st.lastIf = sim ? sim.lastIf : null; st.history = sim ? sim.history : []; st.bgName = null; st.mode = "idle"; st.busy = false; st.typing = false; st.ev = null; st.evSel = []; st.dead = false;
      setFlashback(sim ? sim.fb : false);
      $("end-card").hidden = true; $("dialog").style.visibility = "visible"; $("evidence").hidden = true; hideToast();
      $("chapter-name").textContent = "第 " + (idx + 1) + " 关 · " + ch.title;
      $("hint").classList.toggle("off", !!sim);       // 续玩时顶上是「已回到存档」，不再叠「双击查词」提示
      ["spr-left", "spr-right"].forEach(function (id) { $(id).removeAttribute("data-src"); $(id).className = "sprite " + (id === "spr-left" ? "left" : "right"); });
      $("history").hidden = true;
      renderSoundBtns();
      if (sim) {         // 续玩：背景/音乐/立绘都是重放出来的结果，直接摆上去（不淡入淡出）
        if (sim.bg) applyBg(sim.bg);
        st.slots = sim.slots; renderSprites(null);
        window.GameAudio.setMusic(sim.music || "off");
      }
    });
    if (gone) { if (op === st.op) goBook(); return; }      // L5
    if (op !== st.op) return;        // 转场尾巴里用户又去开生词表以外的东西（点「书页」等）：旧的启动流程不许再念、不许再翻
    if (!sim) GT.event("chapter_start", BOOK.id, ch.id);       // 续玩存档不算「开始」（不发事件，统计里开始次数只数真正从头开的）
    if (sim) showToast("已回到存档：" + sceneLabel(cp.chapter, cp.scene));
    setTimeout(function () { $("hint").classList.add("off"); }, 9000);
    await advance();
  }
  function showToast(t) {
    var el = $("toast"); el.textContent = t; el.hidden = false;
    clearTimeout(st.toastTimer); st.toastTimer = setTimeout(function () { el.hidden = true; }, 5000);
  }
  S.onBookReset(function (id) {      // ST-1：别的标签页清除了这本书的存档：本页内存已换成磁盘上的新版本；正在玩这本书就退回书页，别让新档混进半截记录
    if (BOOK && BOOK.id === id && ($("screen-game").classList.contains("active") || $("screen-quiz").classList.contains("active"))) {
      /* S-2：先把本局作废（局令牌 st.dead）：模式置 idle、清证据选择、作废在途的 advance/语音/打字，之后 460ms 转场里谁来点选项/键盘 1 2 3/交卷/存关内存档，都不许再写进新 epoch */
      st.dead = true; st.mode = "idle"; st.ev = null; st.evSel = []; st.quizDone = true; st.op++; st.busy = false; st.typing = false;
      clearTimeout(st.timer); window.GameAudio.stopVoice(); closePop();
      goBook(); showToast("这本书的存档已在别的页面清除，已退回书页。"); }
    else if (BOOK && BOOK.id === id && $("screen-book").classList.contains("active")) renderBookPage();
    else if ($("screen-shelf").classList.contains("active")) renderShelf();
  });
  S.vocab.onChange(function () { renderVocabCount(); if (!$("vocab").hidden) renderVocab(); if (popEntry && !$("pop").hidden) paintAddBtn(); });
  var lastSaveWarn = 0, RO_TEXT = "这台浏览器里的存档读取出错，本页暂时不会保存进度。原来的存档数据还在，请不要清除浏览器数据，可以先刷新页面试试。";
  function renderRoNote() { var ro = S.readOnly(); ["ro-note-shelf", "ro-note-book"].forEach(function (id) { var el = $(id); if (el) el.hidden = !ro; }); }      // M5：存档读取出错（只读态）时，书架页和书页顶部固定说明
  S.onSaveError(function () {        // 写 localStorage 失败：不打扰地提醒一次（30 秒内不重复），别假装存上了
    var now = Date.now(); if (now - lastSaveWarn < 30000) return; lastSaveWarn = now;
    showToast(S.readOnly() ? RO_TEXT : "这台设备存不下进度（浏览器存储被禁用或已满），刷新后可能回到之前的位置。");
  });
  function hideToast() { clearTimeout(st.toastTimer); $("toast").hidden = true; }

  /* ---------- 测验 ---------- */
  function passNeedOf(n, ratio) { return Math.ceil(n * (typeof ratio === "number" ? ratio : 0.5) - 1e-9); }
  function passNeed(ch) { return passNeedOf(ch.quiz.length, BOOK.passRatio); }
  function openQuiz() {
    if (st.dead) return;      // L6
    var ch = st.ch;
    st.quizAnswers = ch.quiz.map(function () { return -1; }); st.quizDone = false;
    GT.event("chapter_end", BOOK.id, ch.id);
    goScreen("quiz", function () {
      $("notify").hidden = true; $("to-be-continued").hidden = true; $("quiz-scroll").classList.remove("kb");
      window.GameAudio.setMusic(quizMusic());
      $("quiz-eyebrow").textContent = "第 " + (st.idx + 1) + " 关 · " + ch.title;
      $("quiz-rule").textContent = "共 " + ch.quiz.length + " 题，答对至少 " + passNeed(ch) + " 题进入下一关；不到的话这一关不算通过，可以重玩本关，或回看剧情后再答一次（已通过的关不受影响）。点字母（或选项右边空白处）选择，点单词查词。";
      renderQuiz();
      $("quiz-result").hidden = true; $("btn-replay").hidden = true; $("btn-retry").hidden = true; $("btn-quiz-shelf").hidden = true; $("btn-quiz-home").hidden = false; $("btn-next").hidden = true; $("btn-submit").hidden = false; $("btn-submit").disabled = true;
      document.querySelector(".quiz-scroll").scrollTop = 0;
    });
  }
  function renderQuiz() {
    var ch = st.ch, box = $("quiz-list"); box.innerHTML = "";
    box.classList.toggle("locked", st.quizDone);
    ch.quiz.forEach(function (q, qi) {
      var wrap = document.createElement("div"); wrap.className = "q";
      var sid = reg({ en: q.q, spans: [{ en: q.q, zh: q.qZh, note: "", start: 0, end: q.q.length }], gloss: L.quizGloss(q, -1) });
      var h = '<p class="q-stem"><span class="qn">' + (qi + 1) + '.</span><span class="q-stem-text" data-ctx="' + sid + '">' + esc(q.q) + '</span><button class="tr-btn q-tr" aria-label="整句中文" data-ctx-for="' + sid + '">译</button></p><div class="q-opts">';
      q.options.forEach(function (o, k) {
        var oid = reg({ en: o, spans: [{ en: o, zh: q.optionsZh[k], note: "", start: 0, end: o.length }], gloss: L.quizGloss(q, k) });
        var cls = "q-opt", mark = "";
        if (st.quizDone) {
          if (k === q.answer) { cls += " correct"; mark = k === st.quizAnswers[qi] ? "正确" : "正确答案"; }
          else if (k === st.quizAnswers[qi]) { cls += " wrong"; mark = "你选的"; }
        } else if (k === st.quizAnswers[qi]) cls += " selected";
        h += '<div class="' + cls + '" data-q="' + qi + '" data-k="' + k + '"><button class="ltr" aria-label="选 ' + "ABCD"[k] + '"' + (st.quizDone ? " disabled" : "") + '>' + "ABCD"[k] + '</button><span class="otext" data-ctx="' + oid + '">' + esc(o) + '</span><span class="mark">' + mark + '</span></div>';
      });
      h += "</div>";
      if (st.quizDone) {
        var ok = st.quizAnswers[qi] === q.answer;
        h += '<div class="q-why"><b>' + (ok ? "答对了。" : "答错了。") + "</b>" + esc(q.why) + '<div class="zh-stem">题目：' + esc(q.qZh) + "</div></div>";
      }
      wrap.innerHTML = h; box.appendChild(wrap);
    });
    box.querySelectorAll(".q-opt").forEach(function (el) {
      var qi = +el.getAttribute("data-q"), k = +el.getAttribute("data-k");
      el.addEventListener("click", function (e) {
        if (st.suppress || st.quizDone) return;
        if (e.target.closest(".otext")) { if (lastPtr !== "touch" && noSelection()) pulse(el.querySelector(".ltr")); return; }     // 文字本身只查词；提醒点字母
        st.quizAnswers[qi] = k; updateQuizSelection();
      });
    });
    paintQuizProgress();
  }
  /* 题多（10 题）时手机上要滚很久：顶部一条粘住的「已答 x / N」，答完出现「交卷」 */
  function paintQuizProgress() {
    var n = st.quizAnswers.length, done = st.quizAnswers.filter(function (a) { return a >= 0; }).length, bar = $("quiz-prog");
    bar.hidden = st.quizDone;
    $("quiz-prog-text").textContent = "已答 " + done + " / " + n;
    $("quiz-prog-fill").style.width = (n ? Math.round(done * 100 / n) : 0) + "%";
    $("btn-submit-top").hidden = done !== n;
  }
  function updateQuizSelection() {
    document.querySelectorAll(".q-opt").forEach(function (el) {
      el.classList.toggle("selected", st.quizAnswers[+el.getAttribute("data-q")] === +el.getAttribute("data-k"));
    });
    $("btn-submit").disabled = st.quizAnswers.some(function (a) { return a < 0; });
    paintQuizProgress();
  }
  function submitQuiz() {
    var ch = st.ch;
    if (st.dead || st.quizDone || st.quizAnswers.some(function (a) { return a < 0; })) return;
    var right = ch.quiz.filter(function (q, i) { return st.quizAnswers[i] === q.answer; }).length, need = passNeed(ch);
    var pass = right >= need;
    st.quizDone = true;
    var sv = progress();
    var last = st.idx >= CHAPTERS.length - 1;
    GT.event(pass ? "quiz_pass" : "quiz_fail", BOOK.id, ch.id);
    if (pass) { sv.passed[ch.id] = true; sv.unlocked = Math.max(sv.unlocked, st.idx + 2); S.save(); if (st.dead) return; }      // L7：save 时同步触发了清档通知
    /* 没过：只是这一关不算通过，别的什么都不动（已通过的关保持通过，进度不清零、不回第 1 关） */
    renderQuiz();
    var r = $("quiz-result");
    r.className = "quiz-result " + (pass ? "pass" : "fail");
    r.innerHTML = "<b>" + right + " / " + ch.quiz.length + "</b>" + (pass
      ? (last ? (hasWip() ? "过关了。第 " + (CHAPTERS.length + 1) + " 关制作中，目前开放的章节就到这里。" : BOOK.ongoing ? "过关了。目前开放的章节就到这里，后面的故事还在写。" : "过关了。这本书读完了。") : "过关了，下一关已解锁。")
      : "还差一点（要答对 " + need + " 题）。这一关先不算通过，已通过的关不受影响。可以重玩本关，或者回看剧情后再答一次。");
    r.hidden = false;
    $("btn-submit").hidden = true;
    var nb = $("btn-next"); nb.hidden = false;
    $("btn-retry").hidden = true; $("btn-replay").hidden = true; $("btn-quiz-shelf").hidden = true;
    if (pass && !last) { nb.textContent = "进入下一关"; nb.onclick = function () { startChapter(st.idx + 1); }; }
    else if (pass) {     // 最后一关过关：主按钮回书页（连载中）/回书架（完结），次按钮重玩本关
      $("btn-replay").hidden = false;
      if (BOOK.ongoing || hasWip()) { $("btn-quiz-home").hidden = true; nb.textContent = "回到书页"; nb.onclick = goBook; renderTbc(); renderNotify(); }
      else { nb.textContent = "回到书架"; nb.onclick = goShelf; }
    }
    else {
      nb.hidden = true;      // 没过：不放「进入下一关」；主按钮是「重玩本关」
      $("btn-replay").hidden = false; $("btn-retry").hidden = false;
    }
    document.querySelector(".quiz-scroll").scrollTop = 0;
  }
  /* 没过关：不重读，直接重做测验（回看抽屉同时打开，方便先翻翻剧情） */
  function retryQuiz() {
    if (st.dead) return;      // L6
    var ch = st.ch; if (!st.quizDone) return;
    st.quizAnswers = ch.quiz.map(function () { return -1; }); st.quizDone = false;
    renderQuiz();
    $("quiz-result").hidden = true; $("btn-replay").hidden = true; $("btn-retry").hidden = true; $("btn-next").hidden = true; $("btn-submit").hidden = false; $("btn-submit").disabled = true;
    document.querySelector(".quiz-scroll").scrollTop = 0;
    openHistory();
  }
  /* 「故事未完」：连载中的书、最后一关过关的结算页显示，不依赖网络（file:// 下也有）；N 从关卡数算 */
  function hasWip() { return !!BOOK && BOOK.chapters.length > ORDER.length; }
  function renderTbc() {
    $("tbc-desc").textContent = "第 " + (CHAPTERS.length + 1) + " 关正在写。" + (BOOK.comingText || "下一关见。");
    $("to-be-continued").hidden = false;
  }
  /* ---------- 留邮箱（只在 http/https 下出现；file:// 下整块隐藏、不发任何请求；按书记「已留」） ---------- */
  function renderNotify() {
    var box = $("notify");
    if (!GT.enabled) { box.hidden = true; return; }
    box.hidden = false;
    $("notify-title").textContent = "想看第 " + (CHAPTERS.length + 1) + " 关？";      // 关卡数从登记算，不写死
    var done = GT.notified(BOOK.id);
    $("notify-desc").hidden = done; $("notify-form").hidden = done; $("notify-done").hidden = !done;
    $("notify-msg").textContent = "";
  }
  function notifyMsg(t) { $("notify-msg").textContent = t; }
  $("notify-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("notify-email").value.trim();
    if (v.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { notifyMsg("这个邮箱格式好像不对，检查一下再点。"); return; }
    var btn = $("notify-btn"), bk = BOOK.id; btn.disabled = true; notifyMsg("提交中…");
    GT.notify(v, bk).then(function (ok) {
      btn.disabled = false;
      if (ok) { GT.markNotified(bk); GT.event("email_submit", bk); $("notify-email").value = ""; if (BOOK && BOOK.id === bk) renderNotify(); }
      else notifyMsg("没发出去，可能是网络不稳，再点一次试试。");
    });
  });
  /* 手机软键盘弹出：把输入框滚到可视区中间；键盘弹起会改变可视视口高度（visualViewport resize），那时再滚一次。
     quiz-scroll 加 kb 类 = 底部多留一屏空白，保证输入框和按钮都有地方可以滚上来，不被键盘盖住。 */
  function revealNotify() { var el = $("notify-email"); if (document.activeElement === el) { try { el.scrollIntoView({ block: "center" }); } catch (e) {} } }
  $("notify-email").addEventListener("focus", function () { $("quiz-scroll").classList.add("kb"); revealNotify(); });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", revealNotify);
  async function goBook() { clearTimeout(st.timer); closeHistory(); await goScreen("book", renderBookPage); }
  async function goShelf() { clearTimeout(st.timer); closeHistory(); await goScreen("shelf", renderShelf); }

  /* ---------- 绑定 ---------- */
  $("btn-start").addEventListener("click", function () {
    if (!CHAPTERS.length) return;
    var cp = resumable(), ci = continueIndex();
    startChapter(ci, cp);
  });
  $("btn-back-shelf").addEventListener("click", goShelf);
  $("btn-home").addEventListener("click", goBook);
  $("btn-quiz-home").addEventListener("click", goBook);
  $("btn-quiz-shelf").addEventListener("click", goShelf);
  $("btn-replay").addEventListener("click", function () { startChapter(st.idx); });
  $("btn-retry").addEventListener("click", retryQuiz);
  $("btn-history").addEventListener("click", openHistory);
  $("btn-quiz-history").addEventListener("click", openHistory);
  $("btn-history-close").addEventListener("click", closeHistory);
  $("btn-to-quiz").addEventListener("click", openQuiz);
  $("btn-submit").addEventListener("click", submitQuiz);
  $("btn-submit-top").addEventListener("click", submitQuiz);
  $("btn-reset").addEventListener("click", function () {
    if (!BOOK) return;
    if (window.confirm("清除《" + BOOK.nameZh + "》的全部进度，从第 1 关重新开始？（生词表和声音设置不受影响）")) { S.resetBook(BOOK.id); renderBookPage(); }
  });
  var SOUND_BTNS = ["btn-sound", "btn-sound-title", "btn-sound-shelf"], VOICE_BTNS = ["btn-voice-title", "btn-voice-game", "btn-voice-shelf"], VOL_IDS = ["vol-game", "vol-title", "vol-shelf"];
  function renderVoiceBtns() {
    var avail = GA.voiceAvailable(), vOn = GA.isVoiceOn(), sndOn = GA.isOn();
    VOICE_BTNS.forEach(function (id) { $(id).textContent = "语音：" + (vOn ? "开" : "关"); $(id).setAttribute("aria-pressed", String(vOn)); $(id).disabled = !sndOn; });
    document.querySelectorAll(".spk").forEach(function (b) { b.disabled = !avail; });
  }
  function toggleVoice() {
    var on = !GA.isVoiceOn(); GA.setVoiceOn(on);
    S.settings().voice = on; S.save();
    renderVoiceBtns();
  }
  VOICE_BTNS.forEach(function (id) { $(id).addEventListener("click", toggleVoice); });
  $("btn-spk").addEventListener("click", function (e) {      // 重听当前行：不翻页
    e.stopPropagation(); $("btn-spk").blur();
    if (st.cur) speak(st.cur.who, st.cur.en);
  });
  function renderSoundBtns() {
    var on = window.GameAudio.isOn();
    SOUND_BTNS.forEach(function (id) { $(id).textContent = "声音：" + (on ? "开" : "关"); $(id).setAttribute("aria-pressed", String(on)); });
    VOL_IDS.forEach(function (id) { $(id).disabled = !on; });       // 总开关关着：滑条置灰
    document.querySelectorAll(".vol-wrap,.vol-inline").forEach(function (w) { w.classList.toggle("off", !on); });
    renderVoiceBtns();
  }
  /* 音乐音量滑条（书架一条、书页一条、游戏页顶栏一条，同步）：只管背景音乐；值存进设置的 musicVol（0~1），全书共用 */
  function volPct() { var v = S.settings().musicVol; return Math.round((v === null ? window.GameAudio.defaultVolume() : v) * 100); }
  function paintVol() {
    var p = volPct();
    VOL_IDS.forEach(function (id) { $(id).value = p; $(id + "-val").textContent = p + "%"; $(id).setAttribute("aria-valuetext", p + "%"); });
    $("btn-vol").textContent = "♪ " + p + "%";
  }
  function onVolInput(e) {
    var p = Math.max(0, Math.min(100, Math.round(+e.target.value)));
    S.settings().musicVol = p / 100; S.save();
    window.GameAudio.setVolume(p / 100);
    paintVol();
  }
  VOL_IDS.forEach(function (id) { $(id).addEventListener("input", onVolInput); });
  function closeVol() { $("vol-panel").hidden = true; $("btn-vol").setAttribute("aria-expanded", "false"); }
  $("btn-vol").addEventListener("click", function () {
    var open = $("vol-panel").hidden;
    $("vol-panel").hidden = !open; $("btn-vol").setAttribute("aria-expanded", String(open));
  });
  $("btn-vocab").addEventListener("click", openVocab);
  $("btn-vocab-title").addEventListener("click", openVocab);
  $("btn-vocab-shelf").addEventListener("click", openVocab);
  $("btn-vocab-close").addEventListener("click", closeVocab);
  $("btn-vocab-export").addEventListener("click", exportVocab);
  function toggleSound() {
    var on = !window.GameAudio.isOn(); window.GameAudio.setOn(on);
    S.settings().audio = on; S.save();
    renderSoundBtns();
    if (on) window.GameAudio.cue("single piano note");
  }
  SOUND_BTNS.forEach(function (id) { $(id).addEventListener("click", toggleSound); });
  document.addEventListener("keydown", function (e) {
    st.suppress = false;             // 键盘触发的 click 前面没有鼠标按下，别被上一次没配上 click 的「吞」标记误吞
    if (e.key === "Escape") { if (!pop.hidden) closePop(); else if (!$("vol-panel").hidden) { closeVol(); $("btn-vol").focus(); } else if (!$("vocab").hidden) closeVocab(); else if (!$("history").hidden) closeHistory(); return; }
    if (!$("screen-game").classList.contains("active") || !$("history").hidden || !$("vocab").hidden) return;
    var inField = e.target.closest && e.target.closest("input,textarea,select");
    if (inField) return;
    if (st.mode === "choice" && /^[1-3]$/.test(e.key)) {        // 数字键不管焦点在哪个按钮上都能选
      var el = document.querySelectorAll(".choice")[+e.key - 1];
      if (el) { e.preventDefault(); el.querySelector(".num").click(); }
      return;
    }
    if (e.target.closest && e.target.closest("button")) return;       // 焦点在按钮上时，空格/回车归按钮自己
    if ((e.key === " " || e.key === "Enter") && st.mode === "line") { e.preventDefault(); goNext(); }
  });
  var lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    measureDialog();
    if (lastPtr === "touch" && window.innerWidth === lastW) { layoutPop(); return; }      // 手机地址栏伸缩只改高度：不关浮层，按锚点重新定位并限高
    lastW = window.innerWidth; closePop();
  });
  if (window.visualViewport) {        // 软键盘/地址栏/双指缩放改变可视视口：浮层跟着重摆（锚点失效才关）
    window.visualViewport.addEventListener("resize", layoutPop);
    window.visualViewport.addEventListener("scroll", layoutPop);
  }

  GA.useMusic(musicCfgFor(null));
  window.GameAudio.setOn(S.settings().audio);
  window.GameAudio.setVoiceOn(S.settings().voice);
  if (S.settings().musicVol !== null) window.GameAudio.setVolume(S.settings().musicVol);
  paintVol();
  renderSoundBtns();
  renderVocabCount();
  renderShelf();
  GA.tryAutoplay();       // 一打开就放主题曲；浏览器拦了就等第一次点击/按键/触摸（audio.js 接手）
  GT.event("open");
  window.__game = { state: st, get chapters() { return CHAPTERS; }, get book() { return BOOK; }, ctxStore: ctxStore, vocabTsv: vocabTsv, flatOf: flatOf, replay: replay, varNow: varNow, passNeedOf: passNeedOf };   // 自测脚本读取用
})();
