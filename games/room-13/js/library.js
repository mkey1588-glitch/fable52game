/* 书库：按 data/books.js 的登记，按需把一本书的关卡数据 <script> 注入页面（file:// 下也能用，不靠 fetch）。
   - 关卡数据文件沿用 (window.GAME_CHAPTERS = window.GAME_CHAPTERS || []).push({...}) 的写法：这里把 GAME_CHAPTERS 换成一个只有 push 的对象，
     靠 document.currentScript 的 data-book 属性知道这一关属于哪本书，所以同一本书的各关可以并行加载。
   - 配音清单 data/<dir>/voice.js 是可选的：缺了/加载失败不影响游戏（静默）。
   - 校验脚本（tools/validate.js 等）用 vm 单独加载，不经过这里。 */
(function () {
  "use strict";
  var BOOKS = (window.GAME_BOOKS || []).slice();
  var byId = {}, chapters = {}, loads = {};
  BOOKS.forEach(function (b) { byId[b.id] = b; });

  window.GAME_CHAPTERS = {
    push: function (ch) {
      var s = document.currentScript, b = s && s.getAttribute("data-book");
      if (!b) return 0;
      (chapters[b] = chapters[b] || {})[ch.id] = ch;
      return 1;
    }
  };

  function dirOf(b) { return b.dir || b.id; }
  /* 能玩的关 = books.js 的 ready（没写 = chapters 全部）。chapters 里 ready 之外的是「制作中」，不加载、不可点 */
  function readyOf(b) { return Array.isArray(b.ready) ? b.ready : b.chapters; }
  var done = {}, LOAD_TIMEOUT_MS = 15000;
  var injected = {};      // src -> {state:"pending"|"ok"|"fail", el, p}：同一个 src 不重复插 <script>（404 重试时先移除旧的失败节点，DOM 里不会无限累积）
  function inject(src, bookId, optional) {
    var prev = injected[src];
    if (prev && prev.state === "ok") return Promise.resolve();
    if (prev && prev.state === "pending" && Date.now() - prev.t <= LOAD_TIMEOUT_MS) return prev.p.then(null, function (e) { if (optional) return; throw e; });      // 正在加载的同一个 src：等它，不重复插；卡死超过超时时间的当失败，下面重插
    if (prev && prev.el && prev.el.parentNode) prev.el.parentNode.removeChild(prev.el);
    var rec = injected[src] = { state: "pending", el: null, p: null, t: Date.now() };
    rec.p = new Promise(function (resolve, reject) {
      var el = document.createElement("script");
      el.src = src; el.async = true; el.setAttribute("data-book", bookId);
      rec.el = el;
      el.onload = function () { rec.state = "ok"; resolve(); };
      el.onerror = function () { rec.state = "fail"; reject(new Error("加载失败：" + src)); };
      document.head.appendChild(el);
    });
    return rec.p.then(null, function (e) { if (optional) return; throw e; });
  }
  /* 返回 Promise：这一本书的所有关卡都加载完（配音清单尽力而为）。失败时清掉缓存，可以重试。 */
  function load(id) {
    var b = byId[id];
    if (!b) return Promise.reject(new Error("没有这本书：" + id));
    if (loads[id]) return loads[id];
    var base = "data/" + dirOf(b) + "/";
    var work = Promise.all(readyOf(b).map(function (c) { return inject(base + c + ".js", id, false); }))
      .then(function () { return b.voice === false ? null : inject(base + "voice.js", id, true); })
      .then(function () { return (window.GAME_WORDS || b.voice === false) ? null : inject("data/words_voice.js", id, true); })      // 单词发音清单（跨书共享，可选；mp3 点了才请求）
      .then(function () {
        var got = chapters[id] || {};
        readyOf(b).forEach(function (c) { if (!got[c]) throw new Error("数据文件里没有 " + c); });
        done[id] = true;
        return list(id);
      });
    /* 超时（网络卡死不报错）也算失败：转「载入失败 + 重试」，别一直转圈 */
    var timer, timeout = new Promise(function (_, reject) { timer = setTimeout(function () { reject(new Error("加载超时：" + id)); }, window.__LOAD_TIMEOUT_MS || LOAD_TIMEOUT_MS); });
    var p = Promise.race([work, timeout]);
    p.then(function () { clearTimeout(timer); }, function () { clearTimeout(timer); });
    loads[id] = p;
    p.catch(function () { delete loads[id]; });
    return p;
  }
  /* 只载一本书的配音清单（生词表里听例句用，不用加载整本书）；已有就直接成功；失败静默 */
  var vloads = {}, wloads = null;
  function loadVoice(id) {
    var b = byId[id];
    if (!b || b.voice === false) return Promise.resolve();
    var pv = (window.GAME_VOICE && window.GAME_VOICE[id]) ? null : (vloads[id] || (vloads[id] = inject("data/" + dirOf(b) + "/voice.js", id, true).then(function () { if (!(window.GAME_VOICE && window.GAME_VOICE[id])) delete vloads[id]; })));      // 失败不缓存，下次打开生词表再试
    var pw = window.GAME_WORDS ? null : (wloads || (wloads = inject("data/words_voice.js", id, true).then(function () { if (!window.GAME_WORDS) wloads = null; })));      // GAME_VOICE 已有也要保证单词清单加载过
    return Promise.all([pv, pw]).then(function () {});
  }
  function list(id) {
    var b = byId[id], got = chapters[id] || {};
    return b ? readyOf(b).map(function (c) { return got[c]; }).filter(Boolean) : [];
  }

  window.GameLib = {
    books: BOOKS,
    book: function (id) { return byId[id] || null; },
    load: load,
    loadVoice: loadVoice,
    chapters: list,
    loaded: function (id) { return !!byId[id] && !!done[id]; },
    ready: function (id) { return byId[id] ? readyOf(byId[id]).slice() : []; },
    dir: function (id) { return byId[id] ? dirOf(byId[id]) : null; }
  };
})();
